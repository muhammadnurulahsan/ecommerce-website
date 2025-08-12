'use client';
import { createPortal } from 'react-dom';
import { useEffect, useMemo, useState } from 'react';
import EditorHeader from './EditorHeader';
import EditorSidebarLeft from './EditorSidebarLeft';
import EditorSidebarRight from './EditorSidebarRight';

const Sections = () => {
  const [isMounted, setIsMounted] = useState(false);
  const sides = useMemo(() => {
    if (isMounted) {
      const right = document.getElementById('editor-sidebar-right');
      const left = document.getElementById('editor-sidebar-left');
      const header = document.getElementById('editor-header');

      return {
        right,
        left,
        header,
      };
    }
  }, [isMounted]);

  useEffect(() => {
    if (typeof window === 'object') {
      setIsMounted(true);
    }
  }, []);

  // useEffect(() => {
  //   const content = frameDocument?.getElementById('content');
  //
  //   if (!content) return console.error('Content element not found');
  //   if (enabled) {
  //     content && ((content.style as CssWithZoom).zoom = '90%');
  //   } else {
  //     content && ((content.style as CssWithZoom).zoom = '');
  //   }
  //
  //   const body = document.body;
  //   if (!body) return console.error('Body element not found');
  //
  //   document.body.style.overflow = 'hidden';
  // }, [enabled, frameDocument]);

  return (
    isMounted && (
      <>
        {sides?.left && createPortal(<EditorSidebarLeft />, sides?.left)}
        {sides?.header && createPortal(<EditorHeader />, sides.header)}
        {sides?.right && createPortal(<EditorSidebarRight />, sides.right)}
      </>
    )
  );
};

export default Sections;
