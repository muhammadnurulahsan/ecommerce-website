'use client';
import { useEditor } from '@craftjs/core';
import { useCallback, useEffect, useState } from 'react';
import { cloneTree } from './utils';
import { useFrame } from 'react-frame-component';

const KeyboardEvents = () => {
  const { actions, selected, query } = useEditor((state, query) => ({
    canUndo: query.history.canUndo(),
    canRedo: query.history.canRedo(),
    selected: state.events.selected,
  }));

  const [toCopy, setToCopy] = useState<{
    id: string;
    parent: string | null;
  } | null>(null);

  const getIdAndParent = useCallback(
    (actual: typeof selected) => {
      const id = Array.from(actual)[0];
      return {
        id,
        parent: query.node(id).get().data.parent,
      };
    },
    [query],
  );
  const { window: frameWindow } = useFrame();

  const clone = useCallback(
    (toCopy: { id: string; parent: string | null }) => {
      // it allows to paste if it selects the same item or it selects another one of the same parent
      // but it doesn't allow to paste if it selects another item from another parent
      const actualId = Array.from(selected)[0];
      const isCloneable = query.node(actualId).isDeletable(); // same as isDeletable
      const parentOfActual = query.node(actualId).get().data.parent;
      if (parentOfActual === toCopy?.id) return;
      if (parentOfActual !== toCopy?.parent) return;
      if (!isCloneable) return;

      parentOfActual &&
        cloneTree(
          {
            id: toCopy?.id,
            parent: parentOfActual,
          },
          query,
          actions,
        );
    },
    [actions, query, selected],
  );
  const handleKeyDown = useCallback(
    (e: KeyboardEvent, document: Document) => {
      // Undo / Redo keyboard shortcuts
      if (e.ctrlKey && e.key === 'z') return actions.history.undo();
      if (e.ctrlKey && e.key === 'y') return actions.history.redo();
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'z')
        return actions.history.redo();

      // Copy / Paste keyboard shortcuts
      if (e.ctrlKey && e.key === 'c' && selected.size) {
        return setToCopy(getIdAndParent(selected));
      }

      if (e.ctrlKey && e.key === 'v') {
        if (!toCopy) return;
        return clone(toCopy);
      }

      // Duplicate as figma
      if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        return clone(getIdAndParent(selected));
      }

      // Delete
      if (e.key === 'Backspace' && selected) {
        const values = Array.from(selected);

        const inputs = ['input', 'select', 'button', 'textarea'];
        const activeElement = document.activeElement;

        if (
          Boolean(
            activeElement &&
              inputs.includes(activeElement?.tagName.toLowerCase()),
          ) ||
          activeElement?.getAttribute('contenteditable') === 'true'
        ) {
          return;
        }

        values.forEach((v) => {
          const selected = query.node(v).get();

          if (query.node(v).isDeletable() === false) return;

          actions.delete(selected.id);
        });
        return;
      }
    },
    [actions, clone, getIdAndParent, query, selected, toCopy],
  );

  useEffect(() => {
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      handleKeyDown(e, window.document);
    };
    const handleFrameWindowKeyDown = (e: KeyboardEvent) => {
      frameWindow?.document && handleKeyDown(e, frameWindow?.document);
    };

    document.addEventListener('keydown', handleWindowKeyDown);
    frameWindow?.document?.addEventListener(
      'keydown',
      handleFrameWindowKeyDown,
    );

    return () => {
      document.removeEventListener('keydown', handleWindowKeyDown);
      frameWindow?.document?.removeEventListener(
        'keydown',
        handleFrameWindowKeyDown,
      );
    };
  }, [frameWindow?.document, handleKeyDown]);

  return null;
};

export default KeyboardEvents;
