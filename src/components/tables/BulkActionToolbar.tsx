import React from 'react';
import {
  CheckCircle2,
  Download,
  Mail,
  MessageSquare,
  PauseCircle,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { BulkActionType } from '../../utils/moduleRecords';
import { Tooltip } from '../common/Tooltip';

interface BulkActionToolbarProps {
  selectedCount: number;
  totalFilteredCount: number;
  allPageSelected: boolean;
  allMatchingSelected: boolean;
  itemLabel: string;
  allowedActions: BulkActionType[];
  onClearSelection: () => void;
  onSelectAllMatching: () => void;
  onRunAction: (action: BulkActionType) => void;
}

interface ActionMeta {
  label: string;
  icon: React.ReactNode;
  danger?: boolean;
  accent?: 'emerald' | 'blue';
}

const ACTION_META: Record<BulkActionType, ActionMeta> = {
  sendWhatsApp: {
    label: 'Send WhatsApp',
    icon: <MessageSquare className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
    accent: 'emerald',
  },
  sendEmail: {
    label: 'Send Email',
    icon: <Mail className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
    accent: 'blue',
  },
  export: {
    label: 'Export Selected',
    icon: <Download className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  activate: {
    label: 'Activate Selected',
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
  },
  deactivate: {
    label: 'Deactivate Selected',
    icon: <PauseCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
  },
  changeStatus: {
    label: 'Change Status',
    icon: <RefreshCw className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
  },
  retry: {
    label: 'Retry Selected',
    icon: <RefreshCw className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
  },
  delete: {
    label: 'Delete Selected',
    icon: <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />,
    danger: true,
  },
};

export const BulkActionToolbar: React.FC<BulkActionToolbarProps> = ({
  selectedCount,
  totalFilteredCount,
  allPageSelected: _allPageSelected,
  allMatchingSelected,
  itemLabel,
  allowedActions,
  onClearSelection,
  onSelectAllMatching,
  onRunAction,
}) => {
  const hasSelection = selectedCount > 0;

  return (
    <div
      data-testid="bulk-action-toolbar"
      className={`flex flex-col gap-2.5 border-b border-slate-200 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-slate-800 ${
        hasSelection
          ? 'bg-blue-50/70 dark:bg-blue-950/25'
          : 'bg-slate-50/50 dark:bg-slate-950/30'
      }`}
    >
      {/* Selection Status & Clear */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          data-testid="bulk-selection-count"
          className={`font-semibold tabular-nums ${
            hasSelection
              ? 'text-blue-700 dark:text-blue-300'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {hasSelection
            ? `${selectedCount.toLocaleString('en-US')} ${itemLabel} selected`
            : `0 ${itemLabel} selected`}
        </span>

        {hasSelection && (
          <Tooltip content="Clear all selected rows">
            <button
              type="button"
              onClick={onClearSelection}
              data-testid="bulk-clear-selection"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Clear Selection
            </button>
          </Tooltip>
        )}

        {hasSelection &&
          !allMatchingSelected &&
          totalFilteredCount > selectedCount && (
            <button
              type="button"
              onClick={onSelectAllMatching}
              data-testid="bulk-select-all-matching"
              className="text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              Select all {totalFilteredCount.toLocaleString('en-US')} matching {itemLabel}
            </button>
          )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        {allowedActions.map((action) => {
          const meta = ACTION_META[action];
          const tip = hasSelection
            ? `${meta.label} (${selectedCount})`
            : `Select at least one record to ${meta.label.toLowerCase()}`;

          return (
            <Tooltip key={action} content={tip} wrapDisabled={!hasSelection}>
              <button
                type="button"
                disabled={!hasSelection}
                data-testid={`bulk-action-${action}`}
                onClick={() => {
                  if (hasSelection) onRunAction(action);
                }}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  !hasSelection
                    ? 'border-slate-200 bg-slate-100/70 text-slate-400 opacity-60 cursor-not-allowed dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500'
                    : meta.danger
                    ? 'border-rose-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer'
                }`}
              >
                {meta.icon}
                <span>{meta.label}</span>
              </button>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
};
