import React, { createContext, useCallback, useRef, useState } from 'react';
import type { ToastAction, ToastItem, ToastVariant } from '../../types';
import { ToastContainer } from './ToastContainer';

export interface ShowToastOptions {
  type?: ToastVariant;
  variant?: Exclude<ToastVariant, 'loading'>;
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  action?: ToastAction;
}

export interface UpdateToastOptions {
  type?: ToastVariant;
  title?: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  action?: ToastAction;
}

export interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (options: ShowToastOptions) => string;
  updateToast: (id: string, options: UpdateToastOptions) => void;
  dismissToast: (id: string) => void;
  clearAllToasts: () => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

function getDefaultDuration(type: ToastVariant, persistent?: boolean): number {
  if (persistent) return 0;
  if (type === 'loading' || type === 'error') return 0;
  if (type === 'warning') return 5500;
  return 4000;
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, exiting: true } : item
        )
      );
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 170);
    },
    [clearTimer]
  );

  const scheduleAutoDismiss = useCallback(
    (id: string, durationMs: number) => {
      clearTimer(id);
      if (durationMs > 0) {
        const timer = window.setTimeout(() => {
          dismissToast(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }
    },
    [clearTimer, dismissToast]
  );

  const showToast = useCallback(
    (options: ShowToastOptions) => {
      const resolvedType: ToastVariant =
        options.type ?? options.variant ?? 'info';
      const id = `toast-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;

      const durationMs =
        options.duration !== undefined
          ? options.duration
          : getDefaultDuration(resolvedType, options.persistent);

      const newToast: ToastItem = {
        id,
        type: resolvedType,
        title: options.title,
        message: options.message,
        duration: durationMs,
        persistent: options.persistent,
        action: options.action,
        exiting: false,
      };

      setToasts((prev) => [...prev.slice(-3), newToast]);
      scheduleAutoDismiss(id, durationMs);
      return id;
    },
    [scheduleAutoDismiss]
  );

  const updateToast = useCallback(
    (id: string, options: UpdateToastOptions) => {
      setToasts((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextType = options.type ?? item.type;
          const nextDuration =
            options.duration !== undefined
              ? options.duration
              : getDefaultDuration(nextType, options.persistent);
          scheduleAutoDismiss(id, nextDuration);
          return {
            ...item,
            type: nextType,
            title: options.title ?? item.title,
            message:
              options.message !== undefined ? options.message : item.message,
            action: options.action !== undefined ? options.action : item.action,
            persistent: options.persistent,
            exiting: false,
          };
        })
      );
    },
    [scheduleAutoDismiss]
  );

  const clearAllToasts = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider
      value={{
        toasts,
        showToast,
        updateToast,
        dismissToast,
        clearAllToasts,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
};
