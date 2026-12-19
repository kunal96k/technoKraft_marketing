import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { TableSortDirection } from '../../utils/tableUtils';
import { Tooltip } from '../common/Tooltip';

interface SortableTableHeaderProps<T extends string> {
  label: string;
  field: T;
  activeField: T;
  direction: TableSortDirection;
  onSort: (field: T) => void;
  align?: 'left' | 'right';
  className?: string;
}

export function SortableTableHeader<T extends string>({
  label,
  field,
  activeField,
  direction,
  onSort,
  align = 'left',
  className = '',
}: SortableTableHeaderProps<T>) {
  const isActive = activeField === field;
  const nextDir = isActive && direction === 'asc' ? 'descending' : 'ascending';

  return (
    <th
      className={`py-2.5 px-3 ${
        align === 'right' ? 'text-right' : 'text-left'
      } ${className}`}
      aria-sort={
        isActive
          ? direction === 'asc'
            ? 'ascending'
            : 'descending'
          : 'none'
      }
    >
      <Tooltip content={`Sort by ${label} (${nextDir})`} position="top">
        <button
          type="button"
          onClick={() => onSort(field)}
          data-testid={`sort-header-${field}`}
          className={`inline-flex items-center gap-1 font-semibold transition-colors hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap ${
            isActive
              ? 'text-blue-700 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <span>{label}</span>
          {!isActive ? (
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          ) : direction === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          )}
        </button>
      </Tooltip>
    </th>
  );
}
