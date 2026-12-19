import React, { useEffect, useState } from 'react';
import { Calendar, Check, RotateCcw } from 'lucide-react';
import {
  DATE_RANGE_PRESETS,
  isValidDateRange,
} from '../../utils/tableUtils';
import { useDropdown } from '../../contexts/DropdownContext';
import { Dropdown } from './Dropdown';
import { Tooltip } from './Tooltip';

interface DateRangeFilterProps {
  id: string;
  dateFrom: string;
  dateTo: string;
  onApply: (from: string, to: string) => void;
  onReset: () => void;
}

function formatShortDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthIdx = Number(parts[1]) - 1;
  const month = monthNames[monthIdx] ?? parts[1];
  return `${month} ${Number(parts[2])}, ${parts[0]}`;
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  id,
  dateFrom,
  dateTo,
  onApply,
  onReset,
}) => {
  const { isOpen, toggle, close } = useDropdown(id);
  const [draftFrom, setDraftFrom] = useState(dateFrom);
  const [draftTo, setDraftTo] = useState(dateTo);
  const [rangeError, setRangeError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDraftFrom(dateFrom);
      setDraftTo(dateTo);
      setRangeError('');
    }
  }, [isOpen, dateFrom, dateTo]);

  const hasActiveRange = Boolean(dateFrom || dateTo);

  const summaryLabel = hasActiveRange
    ? `${dateFrom ? formatShortDate(dateFrom) : 'Start'} – ${
        dateTo ? formatShortDate(dateTo) : 'Now'
      }`
    : 'Date Range';

  const handleApply = () => {
    if (!isValidDateRange(draftFrom, draftTo)) {
      setRangeError('To Date cannot be earlier than From Date.');
      return;
    }
    setRangeError('');
    onApply(draftFrom, draftTo);
    close();
  };

  const handlePresetClick = (from: string, to: string) => {
    setDraftFrom(from);
    setDraftTo(to);
    setRangeError('');
    onApply(from, to);
    close();
  };

  const handleClear = () => {
    setDraftFrom('');
    setDraftTo('');
    setRangeError('');
    onReset();
    close();
  };

  return (
    <Dropdown
      id={id}
      portal={true}
      align="right"
      widthClass="w-[310px] sm:w-[340px]"
      trigger={
        <Tooltip content="Filter records by From–To date range" position="top">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={isOpen}
            aria-label="Filter by date range"
            data-testid="date-range-trigger"
            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer whitespace-nowrap ${
              hasActiveRange
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500/70 dark:bg-blue-950/50 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[175px]">{summaryLabel}</span>
          </button>
        </Tooltip>
      }
    >
      <div className="p-3.5 space-y-3" data-testid="date-range-popover">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
            Custom Date Range
          </span>
          {hasActiveRange && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-1.5">
          {DATE_RANGE_PRESETS.map((preset) => {
            const active =
              dateFrom === preset.from && dateTo === preset.to;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset.from, preset.to)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* From - To Inputs */}
        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span>From Date</span>
            <input
              type="date"
              aria-label="From Date"
              data-testid="date-range-from"
              value={draftFrom}
              max={draftTo || undefined}
              onChange={(e) => {
                const nextFrom = e.target.value;
                setDraftFrom(nextFrom);
                if (draftTo && nextFrom && draftTo < nextFrom) {
                  setDraftTo(nextFrom);
                }
                setRangeError('');
              }}
              className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:[color-scheme:dark]"
            />
          </label>

          <label className="block space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span>To Date</span>
            <input
              type="date"
              aria-label="To Date"
              data-testid="date-range-to"
              value={draftTo}
              min={draftFrom || undefined}
              onChange={(e) => {
                const nextTo = e.target.value;
                setDraftTo(nextTo);
                if (draftFrom && nextTo && nextTo < draftFrom) {
                  setRangeError('To Date cannot be earlier than From Date.');
                } else {
                  setRangeError('');
                }
              }}
              className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:[color-scheme:dark]"
            />
          </label>
        </div>

        {rangeError && (
          <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
            {rangeError}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-2.5 dark:border-slate-800">
          <button
            type="button"
            onClick={handleClear}
            className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            data-testid="date-range-apply"
            onClick={handleApply}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-blue-600 px-3 text-xs font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Apply Filter
          </button>
        </div>
      </div>
    </Dropdown>
  );
};
