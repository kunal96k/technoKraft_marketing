import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { ModuleFilterConfig } from '../../utils/moduleRecords';
import { useOptionalDropdownContext } from '../../contexts/DropdownContext';
import { DateRangeFilter } from '../common/DateRangeFilter';
import { Tooltip } from '../common/Tooltip';

interface TableFiltersProps {
  routeId: string;
  filterConfig: ModuleFilterConfig;
  statusFilter: string;
  statusOptions: string[];
  onStatusChange: (status: string) => void;
  channelFilter: string;
  channelOptions: string[];
  onChannelChange: (channel: string) => void;
  createdByFilter: string;
  createdByOptions: string[];
  onCreatedByChange: (creator: string) => void;
  dateFrom: string;
  dateTo: string;
  onDateApply: (from: string, to: string) => void;
  onDateReset: () => void;
  hasActiveFilters: boolean;
  onResetAll: () => void;
}

const selectClass =
  'h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-600 cursor-pointer';

export const TableFilters: React.FC<TableFiltersProps> = ({
  routeId,
  filterConfig,
  statusFilter,
  statusOptions,
  onStatusChange,
  channelFilter,
  channelOptions,
  onChannelChange,
  createdByFilter,
  createdByOptions,
  onCreatedByChange,
  dateFrom,
  dateTo,
  onDateApply,
  onDateReset,
  hasActiveFilters,
  onResetAll,
}) => {
  const dropdownCtx = useOptionalDropdownContext();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Status Filter */}
      <select
        aria-label="Filter by status"
        data-testid="module-table-status-filter"
        value={statusFilter}
        onMouseDown={() => dropdownCtx?.closeAllDropdowns()}
        onFocus={() => dropdownCtx?.closeAllDropdowns()}
        onChange={(e) => onStatusChange(e.target.value)}
        className={selectClass}
      >
        {statusOptions.map((opt) => (
          <option key={opt} value={opt}>
            {opt === 'All' ? 'All Statuses' : opt}
          </option>
        ))}
      </select>

      {/* Channel / Scope Filter */}
      {filterConfig.showChannelFilter && channelOptions.length > 2 && (
        <select
          aria-label={`Filter by ${filterConfig.channelFilterLabel}`}
          data-testid="module-table-channel-filter"
          value={channelFilter}
          onMouseDown={() => dropdownCtx?.closeAllDropdowns()}
          onFocus={() => dropdownCtx?.closeAllDropdowns()}
          onChange={(e) => onChannelChange(e.target.value)}
          className={selectClass}
        >
          {channelOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? `All ${filterConfig.channelFilterLabel}s` : opt}
            </option>
          ))}
        </select>
      )}

      {/* Created By Filter */}
      {filterConfig.showCreatedByFilter && createdByOptions.length > 2 && (
        <select
          aria-label="Filter by creator"
          data-testid="module-table-creator-filter"
          value={createdByFilter}
          onMouseDown={() => dropdownCtx?.closeAllDropdowns()}
          onFocus={() => dropdownCtx?.closeAllDropdowns()}
          onChange={(e) => onCreatedByChange(e.target.value)}
          className={selectClass}
        >
          {createdByOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? 'All Operators' : opt}
            </option>
          ))}
        </select>
      )}

      {/* Reusable Date Range Filter */}
      {filterConfig.showDateFilter && (
        <DateRangeFilter
          id={`table-date-range-${routeId}`}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onApply={onDateApply}
          onReset={onDateReset}
        />
      )}

      {/* Reset All Filters Button */}
      {hasActiveFilters && (
        <Tooltip content="Reset all active search and filter criteria">
          <button
            type="button"
            onClick={onResetAll}
            data-testid="module-table-reset-filters"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </Tooltip>
      )}
    </div>
  );
};
