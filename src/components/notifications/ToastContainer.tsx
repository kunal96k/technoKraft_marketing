import React from 'react';
import type { ToastItem as ToastItemData } from '../../types';
import { ToastItem } from './ToastItem';

interface ToastContainerProps {
  toasts: ToastItemData[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Application notifications"
      className="pointer-events-none fixed left-3 right-3 z-[70] flex flex-col gap-2.5 top-[calc(env(safe-area-inset-top,0px)+3.85rem)] sm:left-auto sm:right-6 sm:top-[4.25rem] sm:w-96"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};
