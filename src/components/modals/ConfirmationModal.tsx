import React, { useState } from 'react';
import {
  AlertTriangle,
  HelpCircle,
  Info,
  Trash2,
} from 'lucide-react';
import type { ConfirmationModalVariant } from '../../types';
import { BaseModal } from './BaseModal';
import { Button } from '../common/Button';

export interface ConfirmationDetail {
  label: string;
  value: string;
}

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  variant?: ConfirmationModalVariant;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  details?: ConfirmationDetail[];
  affectedCount?: number;
}

const variantConfig: Record<
  ConfirmationModalVariant,
  {
    icon: React.ReactNode;
    iconBgClass: string;
    buttonVariant: 'primary' | 'danger';
  }
> = {
  default: {
    icon: (
      <HelpCircle
        className="h-5 w-5 text-blue-600 dark:text-blue-400"
        aria-hidden="true"
      />
    ),
    iconBgClass: 'bg-blue-50 dark:bg-blue-950/60',
    buttonVariant: 'primary',
  },
  warning: {
    icon: (
      <AlertTriangle
        className="h-5 w-5 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
    ),
    iconBgClass: 'bg-amber-50 dark:bg-amber-950/60',
    buttonVariant: 'primary',
  },
  destructive: {
    icon: (
      <Trash2
        className="h-5 w-5 text-rose-600 dark:text-rose-400"
        aria-hidden="true"
      />
    ),
    iconBgClass: 'bg-rose-50 dark:bg-rose-950/60',
    buttonVariant: 'danger',
  },
  info: {
    icon: (
      <Info
        className="h-5 w-5 text-blue-600 dark:text-blue-400"
        aria-hidden="true"
      />
    ),
    iconBgClass: 'bg-blue-50 dark:bg-blue-950/60',
    buttonVariant: 'primary',
  },
};

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  variant = 'default',
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  details,
  affectedCount,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const config = variantConfig[variant];

  const handleConfirm = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="md"
      mobileSheet={true}
      closeDisabled={isProcessing}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={isProcessing}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={config.buttonVariant}
            size="md"
            loading={isProcessing}
            disabled={isProcessing}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${config.iconBgClass}`}
        >
          {config.icon}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {description}
          </p>

          {affectedCount !== undefined && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
              Affected records:{' '}
              <span className="font-mono font-semibold tabular-nums">
                {affectedCount.toLocaleString('en-US')}
              </span>
            </div>
          )}

          {details && details.length > 0 && (
            <dl className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 text-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-800/40">
              {details.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <dt className="text-slate-500 dark:text-slate-400">
                    {item.label}
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </BaseModal>
  );
};
