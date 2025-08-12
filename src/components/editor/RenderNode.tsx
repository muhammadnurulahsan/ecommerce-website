'use client';
import { ROOT_NODE, useEditor, useNode } from '@craftjs/core';
import { IconButton } from '@mui/material';
import { ArrowUp, ArrowsOutCardinal, Copy, Trash } from '@phosphor-icons/react';
import { cx } from 'cva';
import {
  ReactElement,
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';
import { cloneTree } from './utils';
import { getComponentIcon } from './constants/icons';
import { useFrame } from 'react-frame-component';

const RenderNode = ({ render }: { render: ReactElement }) => {
  const { id } = useNode();
  const { actions, query, isActive } = useEditor((_, query) => ({
    isActive: query.getEvent('selected').contains(id),
  }));

  const {
    isHover,
    dom,
    name,
    moveable,
    deletable,
    connectors: { drag },
    parent,
  } = useNode((node) => {
    return {
      isHover: node.events.hovered,
      dom: node.dom,
      name: node.data.custom.displayName || node.data.displayName,
      moveable: query.node(node.id).isDraggable(),
      deletable: query.node(node.id).isDeletable(),
      parent: node.data.parent,
      props: node.data.props,
    };
  });

  const currentLeft = useRef<HTMLDivElement>(null);
  const currentRight = useRef<HTMLDivElement>(null);
  const currentBorder = useRef<HTMLDivElement>(null);
  const currentMargin = useRef<HTMLDivElement>(null);
  const currentPadding = useRef<HTMLDivElement>(null);
  const currentGap = useRef<HTMLDivElement>(null);

  const getPos = useCallback((dom: HTMLElement) => {
    const { top, left, bottom, right, width, height } = dom
      ? dom.getBoundingClientRect()
      : { top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 };
    return {
      top: `${top}px`,
      smartTop: `${top > 0 ? top : bottom}px`,
      bottom: `${bottom}px`,
      left: `${left}px`,
      right: `${right}px`,
      width: `${width}px`,
      height: `${height}px`,
    };
  }, []);

  const updatePos = useCallback(() => {
    const { current: currentDOMLeft } = currentLeft;
    const { current: currentDOMRight } = currentRight;
    const { current: currentDOMBorder } = currentBorder;
    const { current: currentDOMMargin } = currentMargin;
    const { current: currentDOMPadding } = currentPadding;
    const { current: currentDOMGap } = currentGap;

    // dom needs to exist
    if (!dom) {
      return;
    }

    const { smartTop, top, left, right, height, width } = getPos(dom);
    const style = window.getComputedStyle(dom);

    // Left
    if (currentDOMLeft) {
      currentDOMLeft.style.top = smartTop;
      currentDOMLeft.style.left = left;
    }
    // Right
    if (currentDOMRight) {
      currentDOMRight.style.top = smartTop;
      currentDOMRight.style.left = `calc(${right} - ${
        currentDOMRight?.getBoundingClientRect().width ?? 0
      }px)`;
    }

    // Border
    if (currentDOMBorder) {
      currentDOMBorder.style.top = top;
      currentDOMBorder.style.left = left;
      currentDOMBorder.style.height = height;
      currentDOMBorder.style.width = width;
    }
    const marginColor = `hsla(37.7,92.1%,50.2%, 0.2)`;
    const paddingColor = `hsla(142, 71%, 45%, 0.2)`;

    // Margin
    if (currentDOMMargin) {
      currentDOMMargin.style.top = top;
      currentDOMMargin.style.left = `calc(${left} - ${style.marginLeft})`;
      currentDOMMargin.style.height = height;
      currentDOMMargin.style.width = `calc(${width} + ${
        style.marginRight || '0px'
      } + ${style.marginLeft || '0px'})`;
      currentDOMMargin.style.boxShadow = `0px calc(${style.marginTop} * -1) 0px 0px ${marginColor}, calc(${style.marginRight} * -1) 0px 0px 0px ${marginColor} inset, 0px ${style.marginBottom} 0px 0px ${marginColor}, ${style.marginLeft} 0px 0px 0px ${marginColor} inset`;
    }

    // Padding
    if (currentDOMPadding) {
      currentDOMPadding.style.top = top;
      currentDOMPadding.style.left = left;
      currentDOMPadding.style.height = height;
      currentDOMPadding.style.width = width;
      currentDOMPadding.style.boxShadow = `0px calc(${style.paddingTop}) 0px 0px ${paddingColor}
      inset,
    calc(${style.paddingRight} * -1) 0px 0px 0px
     ${paddingColor} inset,
    0px calc(${style.paddingBottom} * -1) 0px 0px
      ${paddingColor} inset,
    ${style.paddingLeft} 0px 0px 0px ${paddingColor} inset`;
    }

    // Gap
    if (currentDOMGap) {
      currentDOMGap.style.top = `calc(${top} + ${style.paddingTop})`;
      currentDOMGap.style.left = left;
      currentDOMGap.style.height = height;
      currentDOMGap.style.width = width;

      if (style.columnGap.includes('px') || style.rowGap.includes('px')) {
        if (currentDOMGap.children.length) return;
        currentDOMGap.style.display = style.display;
        currentDOMGap.style.flexDirection = style.flexDirection;
        currentDOMGap.style.flexWrap = style.flexWrap;
        currentDOMGap.style.justifyContent = style.justifyContent;
        currentDOMGap.style.alignItems = style.alignItems;
        currentDOMGap.style.alignContent = style.alignContent;
        currentDOMGap.style.gap = style.gap;
        currentDOMGap.style.columnGap = style.columnGap;
        currentDOMGap.style.rowGap = style.rowGap;

        const isColumn = style.flexDirection === 'column';
        const shadowColor = `hsla(242, 100%, 67%, 0.2)`;
        const rowShadow = `${style.columnGap} 0 0 0px ${shadowColor}`;
        const columnShadow = `0 ${style.rowGap} 0 0px ${shadowColor}`;

        Array.from(dom.children).forEach((v, i) => {
          if (i === dom.children.length - 1) return; // avoid last child

          const child = document.createElement('div');
          const vStyle = window.getComputedStyle(v);

          child.style.backgroundColor = 'transparent';

          child.style.width = vStyle.width;
          child.style.height = vStyle.height;
          child.style.boxShadow = isColumn ? columnShadow : rowShadow;
          currentDOMGap.appendChild(child);
        });
      } else {
        currentDOMGap.innerHTML = '';
      }
    }
  }, [dom, getPos]);
  const { document: frameDocument, window: frameWindow } = useFrame();

  const contentContainer = useMemo(() => {
    if (!frameDocument) return;
    return frameDocument.getElementById('content');
  }, [frameDocument]);

  useEffect(() => {
    if (!frameWindow) return;

    const handleScrollOrResize = () => {
      updatePos();
    };

    frameWindow?.addEventListener('scroll', handleScrollOrResize);
    frameWindow?.addEventListener('resize', handleScrollOrResize);

    return () => {
      frameWindow?.removeEventListener('scroll', handleScrollOrResize);
      frameWindow?.removeEventListener('resize', handleScrollOrResize);
    };
  }, [updatePos, frameWindow, dom, isActive, isHover]);

  useEffect(() => {
    if (isHover || isActive) updatePos();
  }, [updatePos, dom?.style.margin, isHover, isActive]);

  const icon = getComponentIcon(name);

  return (
    <>
      {(isHover || isActive) &&
        contentContainer &&
        createPortal(
          <>
            <div
              ref={currentLeft}
              className="fixed z-[5] -mt-[30px] flex h-[30px] items-center justify-between text-[12px]/normal text-white"
            >
              <div
                className={cx(
                  'flex h-full items-center gap-2 bg-primary-dark/90 px-1 font-semibold',
                  !isHover && 'invisible',
                )}
              >
                {icon &&
                  createElement(icon, {
                    size: 14,
                  })}
                {name}
              </div>
            </div>

            <div
              ref={currentBorder}
              className="pointer-events-none fixed z-10 border border-dashed border-primary-main/50"
            ></div>

            {isHover && (
              <>
                <div
                  ref={currentMargin}
                  className="pointer-events-none fixed z-[5]"
                ></div>
                <div
                  className="pointer-events-none fixed z-[5]"
                  ref={currentPadding}
                ></div>
                <div
                  className="pointer-events-none fixed z-[5]"
                  ref={currentGap}
                ></div>
              </>
            )}

            {isActive && (
              <div
                ref={currentRight}
                className="fixed z-10 -mt-[30px] flex h-[30px] items-center justify-between text-[12px]/normal text-white"
              >
                <div
                  className={cx(
                    'flex h-full items-center gap-1 bg-primary-dark/90',
                    !isActive && 'invisible',
                  )}
                >
                  {moveable && (
                    <IconButton
                      color="inherit"
                      size="small"
                      ref={(ref) => ref && drag(ref)}
                    >
                      <ArrowsOutCardinal size={14} />
                    </IconButton>
                  )}
                  {id !== ROOT_NODE && (
                    <>
                      <IconButton
                        color="inherit"
                        size="small"
                        onClick={() => {
                          parent && actions.selectNode(parent);
                        }}
                      >
                        <ArrowUp size={14} />
                      </IconButton>
                    </>
                  )}
                  {deletable && (
                    <>
                      <IconButton
                        color="inherit"
                        size="small"
                        onClick={() => {
                          if (!parent) return;

                          cloneTree(
                            {
                              id,
                              parent,
                            },
                            query,
                            actions,
                          );
                        }}
                      >
                        <Copy size={14} />
                      </IconButton>

                      <IconButton
                        color="inherit"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          actions.delete(id);
                        }}
                      >
                        <Trash size={14} />
                      </IconButton>
                    </>
                  )}
                </div>
              </div>
            )}
          </>,
          contentContainer,
        )}
      {render}
    </>
  );
};

export default RenderNode;
