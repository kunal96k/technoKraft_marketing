import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useOptionalDropdownContext } from '../../contexts/DropdownContext';
import { Tooltip } from '../common/Tooltip';

export interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerIcon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  mobileSheet?: boolean;
  closeDisabled?: boolean;
}

export const BaseModal: React.FC<BaseModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  headerIcon,
  children,
  footer,
  size = 'lg',
  mobileSheet = true,
  closeDisabled = false,
}) => {
  const dropdownCtx = useOptionalDropdownContext();
  const closeAllDropdowns = dropdownCtx?.closeAllDropdowns;
  const [rendered, setRendered] = useState(isOpen);
  const [exiting, setExiting] = useState(false);
  const titleId = useId();
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      closeAllDropdowns?.();
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setRendered(true);
      setExiting(false);
    } else if (rendered) {
      setExiting(true);
      const timer = window.setTimeout(() => {
        setRendered(false);
        setExiting(false);
        previousFocusRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, rendered, closeAllDropdowns]);

  useEffect(() => {
    if (!rendered) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !closeDisabled) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rendered, closeDisabled, onClose]);

  useEffect(() => {
    if (isOpen && rendered) {
      panelRef.current?.focus();
    }
  }, [isOpen, rendered]);

  if (!rendered || typeof document === 'undefined') return null;

  const sizeClass =
    size === 'sm'
      ? 'sm:max-w-sm'
      : size === 'md'
      ? 'sm:max-w-md'
      : size === 'xl'
      ? 'sm:max-w-2xl'
      : size === '2xl'
      ? 'sm:max-w-3xl'
      : 'sm:max-w-xl';

  return createPortal(
    <div
      data-testid="modal-backdrop-container"
      className={`fixed inset-0 z-50 flex justify-center ${
        mobileSheet
          ? 'items-end sm:items-center sm:p-4'
          : 'items-center p-3 sm:p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-[3px] ${
          exiting ? 'animate-tk-fade-out' : 'animate-tk-fade'
        }`}
        onClick={() => {
          if (!closeDisabled) onClose();
        }}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        data-testid="modal-panel"
        className={`relative z-10 mx-auto flex w-full flex-col border border-slate-200/90 bg-white shadow-2xl focus:outline-none dark:border-slate-800 dark:bg-slate-900 ${sizeClass} ${
          mobileSheet
            ? `max-h-[92dvh] rounded-t-2xl sm:rounded-2xl safe-pb ${
                exiting
                  ? 'animate-tk-sheet-out sm:animate-tk-scale-out'
                  : 'animate-tk-sheet sm:animate-tk-scale'
              }`
            : `max-h-[92dvh] rounded-2xl ${
                exiting ? 'animate-tk-scale-out' : 'animate-tk-scale'
              }`
        }`}
      >
        {mobileSheet && (
          <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
            <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
          </div>
        )}

        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
          <div className="flex min-w-0 items-start gap-3">
            {headerIcon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                {headerIcon}
              </div>
            )}
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 truncate"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <Tooltip content="Close modal" position="left" wrapDisabled={closeDisabled}>
            <button
              type="button"
              disabled={closeDisabled}
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-45 disabled:cursor-not-allowed dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </Tooltip>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-slate-950/60 sm:rounded-b-2xl">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
