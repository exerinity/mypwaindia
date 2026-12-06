import { useCallback, useEffect, useRef } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';

const DEFAULT_DRAG_SLOP = 8;

interface UseMouseDragMenuOptions {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSelect: (item: HTMLElement) => void;
  itemSelector: string;
  dragSlop?: number;
}

export function useMouseDragMenu({
  open,
  setOpen,
  onSelect,
  itemSelector,
  dragSlop = DEFAULT_DRAG_SLOP,
}: UseMouseDragMenuOptions) {
  const menuRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const suppressTriggerClick = useRef(false);
  const optionsRef = useRef({ open, setOpen, onSelect, itemSelector, dragSlop });
  optionsRef.current = { open, setOpen, onSelect, itemSelector, dragSlop };

  const onTriggerMouseDown = useCallback((event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    if (optionsRef.current.open) {
      dragStart.current = null;
      suppressTriggerClick.current = false;
      return;
    }

    dragStart.current = { x: event.clientX, y: event.clientY };
    suppressTriggerClick.current = true;
    optionsRef.current.setOpen(true);
  }, []);

  const onTriggerClick = useCallback(() => {
    if (suppressTriggerClick.current) {
      suppressTriggerClick.current = false;
      return;
    }
    optionsRef.current.setOpen(!optionsRef.current.open);
  }, []);

  useEffect(() => {
    function onMouseUp(event: MouseEvent) {
      const start = dragStart.current;
      if (!start) return;
      dragStart.current = null;
      window.setTimeout(() => { suppressTriggerClick.current = false; }, 0);
      if (event.button !== 0) return;

      const { setOpen, onSelect, itemSelector, dragSlop } = optionsRef.current;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= dragSlop) return;

      const target = event.target instanceof Element ? event.target : null;
      const item = target?.closest<HTMLElement>(itemSelector);
      if (item && menuRef.current?.contains(item) && !item.matches(':disabled')) {
        setOpen(false);
        onSelect(item);
      } else if (!target || !menuRef.current?.contains(target)) {
        setOpen(false);
      }
    }

    document.addEventListener('mouseup', onMouseUp, true);
    return () => document.removeEventListener('mouseup', onMouseUp, true);
  }, []);

  return { menuRef, onTriggerMouseDown, onTriggerClick };
}
