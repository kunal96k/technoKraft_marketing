import React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { useOptionalDropdownContext } from '../../contexts/DropdownContext';
import {
  clampPage,
  getDisplayRange,
  getPaginationTokens,
  getTotalPages,
  PAGE_SIZE_OPTIONS,
} from '../../utils/pagination';
import { Tooltip } from './Tooltip';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  itemLabel?: string;
  pageSizeOptions?: readonly number[];
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'records',
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  className = '',
}) => {
  const dropdownCtx = useOptionalDropdownContext();

  if (totalItems <= 0) {
    return null;
  }

  const totalPages = getTotalPages(totalItems, pageSize);
  const safePage = clampPage(currentPage, totalPages);
  const range = getDisplayRange(safePage, pageSize, totalItems);
  const tokens = getPaginationTokens(safePage, totalPages, 1);

  const canGoPrev = safePage > 1;
  const canGoNext = safePage < totalPages;

  return (
    <div
      data-testid="pagination-bar"
      className={`flex flex-col gap-3 rounded-b-xl border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${className}`}
    >
      {/* Left: Record range & rows-per-page selector */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:justify-start">
        <p data-testid="pagination-summary" className="tabular-nums">
          Showing{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {range.start.toLocaleString('en-US')}–{range.end.toLocaleString('en-US')}
          </span>{' '}
          of{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {range.total.toLocaleString('en-US')}
          </span>{' '}
          {itemLabel}
        </p>

        <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="whitespace-nowrap">Rows per page</span>
          <select
            aria-label="Rows per page"
            data-testid="pagination-page-size"
            value={pageSize}
            onMouseDown={() => dropdownCtx?.closeAllDropdowns()}
            onFocus={() => dropdownCtx?.closeAllDropdowns()}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-slate-600 cursor-pointer tabular-nums"
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Right: Page info & navigation buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        <span
          data-testid="pagination-page-info"
          className="text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap"
        >
          Page{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {safePage}
          </span>{' '}
          of{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {totalPages}
          </span>
        </span>

        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center gap-1"
        >
          <Tooltip
            content={canGoPrev ? 'Go to previous page' : 'Already on first page'}
            position="top"
            wrapDisabled={!canGoPrev}
          >
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={() => onPageChange(safePage - 1)}
              aria-label="Previous page"
              data-testid="pagination-prev"
              className="inline-flex h-8 min-w-[32px] items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </button>
          </Tooltip>

          {tokens.map((token) => {
            if (token === 'ellipsis-left' || token === 'ellipsis-right') {
              return (
                <span
                  key={token}
                  aria-hidden="true"
                  className="inline-flex h-8 w-7 items-center justify-center text-slate-400 dark:text-slate-500 select-none"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </span>
              );
            }

            const isActive = token === safePage;
            return (
              <button
                key={token}
                type="button"
                onClick={() => onPageChange(token)}
                aria-label={`Page ${token}`}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`pagination-page-${token}`}
                className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg border px-2 text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
                  isActive
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {token}
              </button>
            );
          })}

          <Tooltip
            content={canGoNext ? 'Go to next page' : 'Already on last page'}
            position="top"
            wrapDisabled={!canGoNext}
          >
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => onPageChange(safePage + 1)}
              aria-label="Next page"
              data-testid="pagination-next"
              className="inline-flex h-8 min-w-[32px] items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </Tooltip>
        </nav>
      </div>
    </div>
  );
};
