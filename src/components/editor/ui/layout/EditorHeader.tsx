import { useEditor } from '@craftjs/core';
import { IconButton } from '@mui/material';
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  Eye,
  EyeClosed,
} from '@phosphor-icons/react';
import { createElement, useCallback, useEffect, useState } from 'react';
import {
  devices,
  useDeviceManagerContext,
} from '../../context/deviceManagerContext';
import { compressEditor, decompressEditor } from '../../utils';
import { saveAndPublishEditorPage } from '@/services/API/editor';
import { useActualEditorPageData } from '../../hooks/useActualEditorPage';
import { ContainedButton } from '@/ui-kit/buttons';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { handleRequestError } from '@/lib/request-error';
import { Tooltip } from '@/ui-kit/tooltips';

const PublishButton = () => {
  const { json } = useEditor((_, query) => ({
    json: query.serialize(),
  }));
  const { page, isLoading, mutate } = useActualEditorPageData();
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const isDraft = page?.status === 'draft';
  const isLoadingBtn = loading || isLoading;

  const handlePublish = async () => {
    if (!page) return;
    if (!json || Object.keys(JSON.parse(json)).length === 0) return;

    try {
      setLoading(true);

      await saveAndPublishEditorPage(page.id, await compressEditor(json));
      showSuccessSnackbar(
        isDraft
          ? 'Page published successfully'
          : 'Changes published successfully',
      );

      await mutate();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setLoading(false);
    }
  };

  const checkHasChanges = useCallback(async () => {
    const decompressedContent = page?.content
      ? await decompressEditor(page?.content)
      : undefined;

    if (!decompressedContent) return setHasChanges(false);
    return setHasChanges(decompressedContent !== json);
  }, [json, page?.content]);

  useEffect(() => {
    checkHasChanges();
  }, [checkHasChanges]);

  return (
    <ContainedButton
      loading={isLoadingBtn}
      color={isDraft ? 'success' : 'primary'}
      disabled={!hasChanges}
      onClick={handlePublish}
      className="min-h-0 py-1 text-sm"
    >
      {isDraft ? 'Publish Page' : 'Publish Changes'}
    </ContainedButton>
  );
};

const EditorHeader = () => {
  const { canUndo, canRedo, actions, enabled } = useEditor((state, query) => ({
    canUndo: query.history.canUndo(),
    canRedo: query.history.canRedo(),
    enabled: state.options.enabled,
  }));
  const { device: contextDevice, setDevice } = useDeviceManagerContext();

  return (
    <div className="z-20 flex justify-between border-b border-solid border-b-[#EAECF4] px-2 py-2">
      <div className="flex gap-2">
        {enabled && (
          <>
            <Tooltip title="Undo">
              <span>
                <IconButton
                  disabled={!canUndo}
                  onClick={() => actions.history.undo()}
                >
                  <ArrowUUpLeft size={16} />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Redo">
              <span>
                <IconButton
                  disabled={!canRedo}
                  onClick={() => actions.history.redo()}
                >
                  <ArrowUUpRight size={16} />
                </IconButton>
              </span>
            </Tooltip>
          </>
        )}
      </div>
      <div className="flex gap-4">
        {devices.map((device) => {
          let title = '';

          if (!device.breakpoint.isDefault) {
            title = `${device.label} - ${device.breakpoint.min}px to ${device.breakpoint.max}px`;
          } else {
            title = `${device.label} - ${device.breakpoint.min}px and up`;
          }

          return (
            <Tooltip title={title} key={device.value}>
              <IconButton
                {...(contextDevice === device.value && {
                  color: 'primary',
                })}
                onClick={() => setDevice(device.value)}
              >
                {createElement(device.icon, {
                  size: 18,
                })}
              </IconButton>
            </Tooltip>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <Tooltip title="Preview">
          <IconButton
            onClick={() =>
              actions.setOptions(
                (options) => (options.enabled = !options.enabled),
              )
            }
          >
            {enabled ? <Eye size={16} /> : <EyeClosed size={16} />}
          </IconButton>
        </Tooltip>

        <PublishButton />
      </div>
    </div>
  );
};

export default EditorHeader;
