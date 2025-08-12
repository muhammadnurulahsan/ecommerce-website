import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  AccordionItem,
} from '@/ui-kit/accordions';
import { useEditor } from '@craftjs/core';
import {
  ReactNode,
  createElement,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Layers, useLayer } from '@craftjs/layers';
import { cx } from 'cva';
import { IconButton, Typography } from '@mui/material';
import {
  CaretDown,
  CaretRight,
  Eye,
  EyeSlash,
  PencilSimple,
  Stack,
} from '@phosphor-icons/react';
import ContentEditable from 'react-contenteditable';
import { useOnClickOutside } from '@/hooks/useOnClickOutside';
import { removeContentEditableSpecialChars } from '../../utils';
import { getComponentIcon } from '../../constants/icons';

type AccordionValue = 'customize' | 'layers';

const EditableLayerName = () => {
  const { id } = useLayer();

  const { displayName, actions } = useEditor((state) => ({
    displayName:
      state.nodes?.[id]?.data?.custom?.displayName ||
      state?.nodes?.[id]?.data?.displayName,
    hidden: state.nodes[id] && state.nodes[id].data.hidden,
  }));

  const [editingName, setEditingName] = useState(false);
  const nameDOM = useRef<HTMLElement | null>(null);

  useOnClickOutside(nameDOM, () => {
    setEditingName(false);
  });

  return (
    <ContentEditable
      html={displayName}
      disabled={!editingName}
      innerRef={nameDOM}
      onChange={(e) => {
        actions.setCustom(
          id,
          (custom) =>
            (custom.displayName = removeContentEditableSpecialChars(
              e.target.value,
            )),
        );
      }}
      tagName="h2"
      className="m-0 w-full p-0 text-xs font-semibold"
      onDoubleClick={() => {
        if (!editingName) setEditingName(true);
      }}
    />
  );
};

const LayerHeader = () => {
  const {
    id,
    depth,
    expanded,
    children,
    connectors: { drag, layerHeader },
    actions: { toggleLayer },
  } = useLayer((layer) => {
    return {
      expanded: layer.expanded,
    };
  });
  const {
    hidden,
    actions: { setHidden },
    selected,
    hovered,
    topLevel,
    name,
  } = useEditor((state, query) => {
    // TODO: handle multiple selected elements
    const selected = query.getEvent('selected').first() === id;
    const hovered = query.getEvent('hovered').first() === id;

    return {
      hidden: state.nodes?.[id]?.data?.hidden,
      name: state.nodes?.[id]?.data.name,
      selected,
      hovered,
      topLevel: query.node(id).isTopLevelCanvas(),
    };
  });

  const icon = getComponentIcon(name);

  return (
    <div
      className={cx(
        'group flex items-center border border-solid p-1',
        selected && 'bg-primary-main text-white',
        hovered ? 'border-primary-main' : 'border-transparent',
      )}
      style={{
        ...(depth && {
          paddingLeft: `${depth * 10}px`,
        }),
      }}
      ref={(ref) => ref && drag(ref)}
    >
      <IconButton
        color="inherit"
        onClick={(e) => {
          e.stopPropagation();
          toggleLayer();
        }}
        size="small"
        className={children.length ? '' : 'invisible'}
      >
        {expanded ? <CaretDown size={14} /> : <CaretRight size={14} />}
      </IconButton>

      <div
        ref={(ref) => ref && layerHeader(ref)}
        className="flex w-full items-center"
      >
        {topLevel && <div>Top</div>}
        <div className="flex flex-1 items-center gap-1">
          {icon &&
            createElement(icon, {
              size: 14,
            })}

          <EditableLayerName />
        </div>
        <IconButton
          size="small"
          color="inherit"
          onClick={() => setHidden(id, !hidden)}
          className={cx('hidden group-hover:flex')}
        >
          {hidden ? (
            <EyeSlash weight="fill" size={12} />
          ) : (
            <Eye weight="fill" size={12} />
          )}
        </IconButton>
      </div>
    </div>
  );
};

const Layer = ({ children }: { children: ReactNode }) => {
  const {
    id,
    connectors: { layer },
  } = useLayer();
  const { hidden, selected } = useEditor((state, query) => {
    // TODO: handle multiple selected elements
    const selected = query.getEvent('selected').first() === id;

    return {
      hidden: state.nodes?.[id]?.data?.hidden,
      selected,
    };
  });

  return (
    <div ref={(ref) => ref && layer(ref)}>
      <div
        className={cx(selected && 'bg-primary-main/10', hidden && 'opacity-50')}
      >
        <LayerHeader />
        {children ? <div>{children}</div> : null}
      </div>
    </div>
  );
};

const CustomizeContent = () => {
  const { active, related } = useEditor((state, query) => {
    const currentNodeId = query.getEvent('selected').first();

    return {
      active: currentNodeId,
      related: currentNodeId && state.nodes[currentNodeId].related,
    };
  });

  return (
    <>
      {!active && (
        <div className="flex h-full items-center justify-center px-2 text-center">
          <Typography>
            Cick on a component to start editing. <br />
            You could also drag a component from the{' '}
            <strong>left sidebar</strong>.
          </Typography>
        </div>
      )}
      {active && related?.settings && createElement(related.settings)}
    </>
  );
};

const EditorSidebarRight = () => {
  const [open, setOpen] = useState<AccordionValue[]>(['customize', 'layers']);
  const { enabled } = useEditor((state, query) => {
    const currentNodeId = query.getEvent('selected').first();

    return { enabled: state.options.enabled, active: currentNodeId };
  });
  const layersRef = useRef<HTMLButtonElement | null>(null);

  const { isCustomizeOpen, isLayersOpen } = useMemo(() => {
    return {
      isCustomizeOpen: open.includes('customize'),
      isLayersOpen: open.includes('layers'),
    };
  }, [open]);

  const getCustomizeMaxHeight = useCallback(() => {
    if (!layersRef.current) return '100%';
    if (isLayersOpen) {
      return '45%';
    }
    return `calc(100% - ${layersRef.current.clientHeight}px)`;
  }, [isLayersOpen]);

  if (!enabled) return null;

  return (
    <div className="flex h-full max-h-screen w-[250px] flex-1 flex-col border-l border-solid border-l-[#EAECF4]">
      <Accordion
        type="multiple"
        value={open}
        onValueChange={(value) => setOpen(value as AccordionValue[])}
        className="flex h-full flex-1 flex-col justify-between"
      >
        <AccordionItem
          value="customize"
          className={cx(isCustomizeOpen && 'flex-1', 'flex flex-col')}
          style={{
            maxHeight: getCustomizeMaxHeight(),
          }}
        >
          <AccordionSummary className="border-b  border-solid border-[#EAECF4] px-2">
            <div className="flex items-center gap-2">
              <PencilSimple size={14} />
              Customize
            </div>
          </AccordionSummary>
          <AccordionDetails className="flex-1 !animate-none overflow-auto transition-none">
            <CustomizeContent />
          </AccordionDetails>
        </AccordionItem>

        <AccordionItem
          value="layers"
          className={cx(
            isLayersOpen && 'flex-1',
            isCustomizeOpen ? 'max-h-[55%]' : '',
            'flex flex-col',
          )}
        >
          <AccordionSummary className="px-2" ref={layersRef}>
            <div className="flex items-center gap-2">
              <Stack size={14} />
              Layers
            </div>
          </AccordionSummary>
          <AccordionDetails
            className="flex-1 !animate-none overflow-auto transition-none"
            disablePadding
            forceMount
            hidden={!isLayersOpen}
          >
            <div className="h-full [&>.ROOT>div]:h-full [&>.ROOT]:h-full">
              <Layers renderLayer={Layer} />
            </div>
          </AccordionDetails>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default EditorSidebarRight;
