import React from 'react';
import { Search, X } from 'lucide-react';
import { Tooltip } from '../common/Tooltip';

interface TableSearchProps {
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  testId?: string;
}

export const TableSearch: React.FC<TableSearchProps> = ({
  value,
  onChange,
  onFocus,
  placeholder = 'Search by name, email, mobile, or ID...',
  ariaLabel = 'Search table records',
  testId = 'module-table-search',
}) => {
  return (
    <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onFocus={onFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        data-testid={testId}
        className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
      />
      {value && (
        <Tooltip content="Clear search query" position="top">
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            data-testid="module-table-search-clear"
            className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </Tooltip>
      )}
    </div>
  );
};
