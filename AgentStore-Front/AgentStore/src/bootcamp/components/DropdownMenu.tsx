'use client';

import { createPortal } from 'react-dom';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

type DropdownMenuProps = {
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
  align?: 'left' | 'right';
};

const MENU_GAP_PX = 8;

export default function DropdownMenu({
  onEdit,
  onDelete,
  disabled,
  align = 'right',
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left?: number;
    right?: number;
  } | null>(null);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const buttonId = useId();
  const menuId = useId();

  const closeDelayMs = 120;

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    if (align === 'right') {
      setMenuPos({
        top: r.bottom + MENU_GAP_PX,
        right: Math.max(8, window.innerWidth - r.right),
      });
    } else {
      setMenuPos({
        top: r.bottom + MENU_GAP_PX,
        left: Math.max(8, r.left),
      });
    }
  }, [align]);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onDocMouseDown = (e: MouseEvent) => {
      const t = e.target;
      if (!(t instanceof Node)) return;
      if (buttonRef.current?.contains(t)) return;
      if (menuRef.current?.contains(t)) return;
      setOpen(false);
    };

    const onDocKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onDocKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onDocKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => setMenuMounted(true), 0);
      const id = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(id);
    }

    window.setTimeout(() => setVisible(false), 0);
    const t = window.setTimeout(() => setMenuMounted(false), closeDelayMs);
    return () => window.clearTimeout(t);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !menuMounted) return;
    updatePosition();
  }, [open, menuMounted, updatePosition]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition]);

  const iconClass = useMemo(() => 'h-4 w-4 shrink-0', []);

  const menuPanel = menuMounted ? (
    <div
      ref={menuRef}
      id={menuId}
      role="menu"
      aria-labelledby={buttonId}
      style={{
        position: 'fixed',
        zIndex: 300,
        ...(menuPos
          ? align === 'right'
            ? { top: menuPos.top, right: menuPos.right }
            : { top: menuPos.top, left: menuPos.left }
          : { top: '-9999px', left: '-9999px' }),
        transformOrigin: align === 'right' ? 'top right' : 'top left',
      }}
      className={[
        'w-44 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl shadow-zinc-950/5 ring-1 ring-zinc-950/5',
        'transition duration-150 ease-out',
        visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
        visible ? 'pointer-events-auto' : 'pointer-events-none',
      ].join(' ')}
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setOpen(false);
          onEdit();
        }}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 hover:text-zinc-950"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className={iconClass}
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
        </svg>
        Edit
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setOpen(false);
          onDelete();
        }}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50 hover:text-red-800"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className={iconClass}
        >
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="M19 6l-1 14H6L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
        </svg>
        Delete
      </button>
    </div>
  ) : null;

  return (
    <div className="relative inline-flex">
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 shadow-sm transition hover:bg-zinc-50 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="sr-only">Open menu</span>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>

      {portalReady && menuPanel ? createPortal(menuPanel, document.body) : null}
    </div>
  );
}
