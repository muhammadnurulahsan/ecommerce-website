'use client';
import { Editor, Element, Frame, useEditor } from '@craftjs/core';
import Sections from './ui/layout';
import RenderNode from './RenderNode';
import KeyboardEvents from './KeyboardEvents';

// Basic
import Button from './components/basic/Button';
import Text from './components/basic/Text';
import Container from './components/basic/Container';
import Box from './components/basic/Box';

// Sections
import ProductSection from './components/sections/ProductSection';
import SectionContainer from './components/sections/SectionContainer';

// Banners
import PromotionBanner from './components/banners/PromotionBanner';

import { COMPONENT_IDENTIFIERS } from './constants/identifiers';
import {
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import {
  compressEditor,
  deleteEditorFromLocalStorage,
  getEditorFromLocalStorage,
} from './utils';
import Image from './components/basic/Image';
import RFrame, { FrameContextConsumer, useFrame } from 'react-frame-component';
import MainLayout from '@/layouts/MainLayout';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { theme as defaultTheme } from '@/lib/theme';
import CssBaseline from '@mui/material/CssBaseline';
import { AssetsManagerProvider } from './context/assetsManagerContext';
import {
  DeviceManagerProvider,
  useDeviceManagerContext,
} from './context/deviceManagerContext';
import LinkBox from './components/basic/LinkBox';
import CategoriesSection from './components/sections/CategoriesSection';
import { LoadingBackdrop } from '@/ui-kit/backdrops';
import { updateEditorPage } from '@/services/API/editor';
import { useActualEditorPageData } from './hooks/useActualEditorPage';
import BrandsSection from './components/sections/BrandsSection';
import { handleRequestError } from '@/lib/request-error';

const saveUnpublishedContent = async (id: number, json: string) => {
  return await updateEditorPage(id, {
    unpublishedContent: await compressEditor(json),
  });
};

const SaveOnEdit = () => {
  const { json } = useEditor((_, query) => ({
    json: query.serialize(),
  }));
  const { page } = useActualEditorPageData();

  const debouncedJson = useDebounce(json, 1000);

  useEffect(() => {
    if (!debouncedJson || !page) {
      return;
    }

    const parsedJson = JSON.parse(debouncedJson);

    if (
      typeof parsedJson === 'object' &&
      Object.keys(parsedJson).length === 0
    ) {
      return;
    }

    saveUnpublishedContent(page.id, debouncedJson);
  }, [debouncedJson, page]);

  return null;
};

const FrameContainer = ({ children }: { children: ReactNode }) => {
  const { breakpoint } = useDeviceManagerContext();
  return (
    <div className="flex h-full w-full justify-center overflow-hidden">
      <div
        className="h-full overflow-hidden transition-[width]"
        style={{
          width: breakpoint.previewWidth
            ? `${breakpoint.previewWidth}px`
            : '100%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

const FrameStyles = ({ onFinish }: { onFinish: () => void }) => {
  const { document: doc } = useFrame();

  useLayoutEffect(() => {
    if (typeof document === 'undefined') return;

    // this covers development case as well as part of production
    document.head.querySelectorAll('style').forEach((style) => {
      const frameStyles = style.cloneNode(true);
      doc?.head.append(frameStyles);
    });

    document.head.querySelectorAll('link[as="style"]').forEach((ele) => {
      doc?.head.append(ele.cloneNode(true));
    });
    document.head.querySelectorAll('link[rel="stylesheet"]').forEach((ele) => {
      doc?.head.append(ele.cloneNode(true));
    });

    setTimeout(() => {
      onFinish?.();
    }, 500);
  }, [doc, onFinish]);

  return null;
};

const PageEditor = () => {
  const [json, setJson] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false); // don't set true by default
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const { page, isLoading, mutate } = useActualEditorPageData();

  const startEditor = useCallback(async () => {
    if (isLoading || enabled || error) return;

    if (page?.unpublishedContent) {
      setJson(page.decompressedUnpublishedContent);
      setEnabled(true);
      return;
    }

    // take from localstorage and save it to db
    // when the page is empty
    // and there is no content in db
    // but there is content in localstorage
    if (page?.id && !page?.unpublishedContent) {
      const json = await getEditorFromLocalStorage();

      if (!json) {
        return setEnabled(true);
      }

      try {
        await saveUnpublishedContent(page.id, json);

        mutate(); // setEnabled is not needed because we're checking for page.unpublishedContent
        deleteEditorFromLocalStorage();
      } catch (error) {
        setError(true);
        handleRequestError(error);
      }
    }
  }, [isLoading, page, enabled, error, mutate]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    startEditor();
  }, [startEditor]);

  // INFO: using this avoids rendering the default editor
  // without this, the editor won't render anything (a white screen)
  if (!enabled || isLoading) {
    return <LoadingBackdrop open />;
  }

  return (
    <>
      <Editor
        resolver={{
          [COMPONENT_IDENTIFIERS.Button]: Button,
          [COMPONENT_IDENTIFIERS.Container]: Container,
          [COMPONENT_IDENTIFIERS.Box]: Box,
          [COMPONENT_IDENTIFIERS.Text]: Text,
          [COMPONENT_IDENTIFIERS.Image]: Image,
          [COMPONENT_IDENTIFIERS.LinkBox]: LinkBox,

          [COMPONENT_IDENTIFIERS.ProductSection]: ProductSection,
          [COMPONENT_IDENTIFIERS.SectionContainer]: SectionContainer,
          [COMPONENT_IDENTIFIERS.CategoriesSection]: CategoriesSection,
          [COMPONENT_IDENTIFIERS.BrandsSection]: BrandsSection,

          [COMPONENT_IDENTIFIERS.PromotionBanner]: PromotionBanner,
        }}
        onRender={RenderNode}
        indicator={{
          success: '#00D000',
          error: '#F45351',
          thickness: 1,
        }}
      >
        <AssetsManagerProvider>
          <DeviceManagerProvider>
            <FrameContainer>
              <RFrame
                className="h-full max-h-screen min-h-screen w-full overflow-hidden border-none"
                initialContent={`<!DOCTYPE html><html><head></head><body id="__next"><div id="content"></div></body></html>`}
              >
                <FrameContextConsumer>
                  {({ document }) => {
                    const cache = createCache({
                      key: 'iframe',
                      container: document?.head,
                      prepend: true,
                    });

                    // we set container so the dialogs, modals and more
                    // will be rendered inside iframe and no in main window
                    // avoiding loosing styles
                    const theme = createTheme({
                      ...defaultTheme,
                      components: {
                        ...defaultTheme.components,
                        MuiPopover: {
                          ...defaultTheme.components?.MuiPopover,
                          defaultProps: {
                            ...defaultTheme.components?.MuiPopover
                              ?.defaultProps,
                            container: document?.body,
                          },
                        },
                        MuiPopper: {
                          ...defaultTheme.components?.MuiPopper,
                          defaultProps: {
                            ...defaultTheme.components?.MuiPopper?.defaultProps,
                            container: document?.body,
                          },
                        },
                        MuiDialog: {
                          ...defaultTheme.components?.MuiDialog,
                          defaultProps: {
                            ...defaultTheme.components?.MuiDialog?.defaultProps,
                            container: document?.body,
                          },
                        },
                        MuiModal: {
                          ...defaultTheme.components?.MuiModal,
                          defaultProps: {
                            ...defaultTheme.components?.MuiModal?.defaultProps,
                            container: document?.body,
                          },
                        },
                      },
                    });

                    return (
                      <CacheProvider value={cache}>
                        <ThemeProvider theme={theme}>
                          <CssBaseline />
                          <SaveOnEdit />
                          <FrameStyles
                            onFinish={() => {
                              setLoaded(true);
                            }}
                          />

                          {loaded && (
                            <MainLayout>
                              <Frame data={json || undefined}>
                                <Element
                                  is={Box}
                                  canvas
                                  custom={{
                                    displayName: 'Content',
                                  }}
                                ></Element>
                              </Frame>
                            </MainLayout>
                          )}
                        </ThemeProvider>
                      </CacheProvider>
                    );
                  }}
                </FrameContextConsumer>
                <KeyboardEvents />
              </RFrame>
            </FrameContainer>

            <Sections />
          </DeviceManagerProvider>
        </AssetsManagerProvider>
      </Editor>
    </>
  );
};

export default PageEditor;
