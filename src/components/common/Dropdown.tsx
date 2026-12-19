import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOptionalDropdownContext } from '../../contexts/DropdownContext';

interface DropdownProps {
  id: string;
  isOpen?: boolean;
  onClose?: () => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
  widthClass?: string;
  portal?: boolean;
}

export const Dropdown: React.FC<DropdownProps> = ({
  id,
  isOpen: controlledOpen,
  onClose: controlledClose,
  trigger,
  children,
  align = 'right',
  widthClass = 'w-72',
  portal = false,
}) => {
  const ctx = useOptionalDropdownContext();
  const isOpen =
    controlledOpen !== undefined
      ? controlledOpen
      : ctx?.activeDropdownId === id;

  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left?: number;
    right?: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!isOpen || !controlledClose) return;

    const handleOutsideClick = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (
        target?.closest(`[data-dropdown-id="${id}"]`)
      ) {
        return;
      }
      controlledClose();
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        controlledClose();
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick, true);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick, true);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, controlledClose, id]);

  useLayoutEffect(() => {
    if (!isOpen || !portal) {
      setCoords(null);
      return;
    }

    const updatePosition = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const estimatedMenuHeight = menuRef.current?.offsetHeight || 160;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < estimatedMenuHeight + 12 && rect.top > estimatedMenuHeight + 12;

      const top = openUp
        ? Math.max(8, rect.top - estimatedMenuHeight - 6)
        : Math.min(window.innerHeight - 16, rect.bottom + 6);

      if (align === 'right') {
        setCoords({
          top,
          right: Math.max(12, window.innerWidth - rect.right),
          openUp,
        });
      } else {
        setCoords({
          top,
          left: Math.max(12, rect.left),
          openUp,
        });
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, portal, align]);

  const menuPanel = isOpen ? (
    <div
      ref={menuRef}
      data-dropdown-id={id}
      style={
        portal && coords
          ? {
              position: 'fixed',
              top: `${coords.top}px`,
              left: coords.left !== undefined ? `${coords.left}px` : undefined,
              right: coords.right !== undefined ? `${coords.right}px` : undefined,
              zIndex: 60,
            }
          : undefined
      }
      className={`${
        portal
          ? 'fixed z-[60]'
          : `absolute top-full z-40 mt-2 ${
              align === 'right'
                ? 'right-0 origin-top-right'
                : 'left-0 origin-top-left'
            }`
      } max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-tk-scale ${widthClass} ${
        portal && coords?.openUp ? 'origin-bottom-right' : ''
      }`}
    >
      {children}
    </div>
  ) : null;

  return (
    <div ref={containerRef} data-dropdown-id={id} className="relative inline-block">
      {trigger}
      {portal && typeof document !== 'undefined' && menuPanel
        ? createPortal(menuPanel, document.body)
        : menuPanel}
    </div>
  );
};
