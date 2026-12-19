import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
} from 'lucide-react';
import type { ToastItem as ToastItemData, ToastVariant } from '../../types';
import { Tooltip } from '../common/Tooltip';

interface ToastItemProps {
  toast: ToastItemData;
  onDismiss: (id: string) => void;
}

const variantStyles: Record<
  ToastVariant,
  { icon: React.ReactNode; containerClass: string; titleClass: string }
> = {
  success: {
    icon: (
      <CheckCircle2
        className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
        aria-hidden="true"
      />
    ),
    containerClass:
      'border-emerald-200 bg-white dark:border-emerald-900/70 dark:bg-slate-900',
    titleClass: 'text-slate-900 dark:text-slate-50',
  },
  error: {
    icon: (
      <AlertCircle
        className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
        aria-hidden="true"
      />
    ),
    containerClass:
      'border-rose-200 bg-white dark:border-rose-900/70 dark:bg-slate-900',
    titleClass: 'text-slate-900 dark:text-slate-50',
  },
  warning: {
    icon: (
      <AlertTriangle
        className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
    ),
    containerClass:
      'border-amber-200 bg-white dark:border-amber-900/70 dark:bg-slate-900',
    titleClass: 'text-slate-900 dark:text-slate-50',
  },
  info: {
    icon: (
      <Info
        className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400"
        aria-hidden="true"
      />
    ),
    containerClass:
      'border-blue-200 bg-white dark:border-blue-900/70 dark:bg-slate-900',
    titleClass: 'text-slate-900 dark:text-slate-50',
  },
  loading: {
    icon: (
      <Loader2
        className="h-5 w-5 shrink-0 animate-spin text-blue-600 dark:text-blue-400"
        aria-hidden="true"
      />
    ),
    containerClass:
      'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900',
    titleClass: 'text-slate-900 dark:text-slate-50',
  },
};

export const ToastItem: React.FC<ToastItemProps> = ({ toast, onDismiss }) => {
  const style = variantStyles[toast.type];

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${
        style.containerClass
      } ${toast.exiting ? 'animate-tk-toast-out' : 'animate-tk-toast-in'}`}
    >
      <div className="mt-0.5">{style.icon}</div>

      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${style.titleClass}`}>
          {toast.title}
        </p>
        {toast.message && (
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {toast.message}
          </p>
        )}
        {toast.action && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick();
                onDismiss(toast.id);
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
            >
              {toast.action.label}
            </button>
          </div>
        )}
      </div>

      <Tooltip content="Dismiss notification" position="left">
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label={`Dismiss ${toast.title}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </Tooltip>
    </div>
  );
};
