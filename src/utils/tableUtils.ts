import type { ModuleRecordRow } from './moduleRecords';
import { clampPage, getTotalPages } from './pagination';

export type TableSortField =
  | 'primary'
  | 'category'
  | 'channelOrScope'
  | 'createdBy'
  | 'metric'
  | 'status'
  | 'date';

export type TableSortDirection = 'asc' | 'desc';

export interface TableFilterCriteria {
  searchQuery: string;
  statusFilter: string;
  channelFilter: string;
  createdByFilter: string;
  dateFrom: string;
  dateTo: string;
}

export interface DatePresetRange {
  id: 'today' | 'yesterday' | '7d' | '30d' | 'month';
  label: string;
  from: string;
  to: string;
}

export const WORKSPACE_TODAY_ISO = '2026-12-17';

export const DATE_RANGE_PRESETS: readonly DatePresetRange[] = [
  { id: 'today', label: 'Today', from: '2026-12-17', to: '2026-12-17' },
  { id: 'yesterday', label: 'Yesterday', from: '2026-12-16', to: '2026-12-16' },
  { id: '7d', label: 'Last 7 Days', from: '2026-12-11', to: '2026-12-17' },
  { id: '30d', label: 'Last 30 Days', from: '2026-11-18', to: '2026-12-17' },
  { id: 'month', label: 'This Month', from: '2026-12-01', to: '2026-12-17' },
];

export function isValidDateRange(from: string, to: string): boolean {
  if (!from || !to) return true;
  return to >= from;
}

export function filterModuleRows(
  rows: readonly ModuleRecordRow[],
  criteria: TableFilterCriteria
): ModuleRecordRow[] {
  const q = criteria.searchQuery.trim().toLowerCase();
  const hasFrom = Boolean(criteria.dateFrom);
  const hasTo = Boolean(criteria.dateTo);

  return rows.filter((row) => {
    if (criteria.statusFilter !== 'All' && row.status !== criteria.statusFilter) {
      return false;
    }
    if (
      criteria.channelFilter !== 'All' &&
      row.channelOrScope !== criteria.channelFilter
    ) {
      return false;
    }
    if (
      criteria.createdByFilter !== 'All' &&
      row.createdBy !== criteria.createdByFilter
    ) {
      return false;
    }
    if (hasFrom && row.isoDate < criteria.dateFrom) {
      return false;
    }
    if (hasTo && row.isoDate > criteria.dateTo) {
      return false;
    }
    if (!q) return true;
    return (
      row.id.toLowerCase().includes(q) ||
      row.primary.toLowerCase().includes(q) ||
      row.secondary.toLowerCase().includes(q) ||
      row.category.toLowerCase().includes(q) ||
      row.channelOrScope.toLowerCase().includes(q) ||
      row.createdBy.toLowerCase().includes(q) ||
      row.status.toLowerCase().includes(q)
    );
  });
}

export function sortModuleRows(
  rows: readonly ModuleRecordRow[],
  sortField: TableSortField,
  sortDirection: TableSortDirection
): ModuleRecordRow[] {
  return [...rows].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'metric') {
      cmp = a.metricValue - b.metricValue;
    } else if (sortField === 'status') {
      cmp = a.status.localeCompare(b.status);
    } else if (sortField === 'category') {
      cmp = a.category.localeCompare(b.category);
    } else if (sortField === 'channelOrScope') {
      cmp = a.channelOrScope.localeCompare(b.channelOrScope);
    } else if (sortField === 'createdBy') {
      cmp = a.createdBy.localeCompare(b.createdBy);
    } else if (sortField === 'date') {
      cmp = a.isoDate.localeCompare(b.isoDate);
    } else {
      cmp = a.primary.localeCompare(b.primary);
    }
    return sortDirection === 'asc' ? cmp : -cmp;
  });
}

export function getSerialNumber(
  currentPage: number,
  pageSize: number,
  indexOnPage: number,
  totalItems = Infinity
): number {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const safePage =
    Number.isFinite(totalItems) && totalItems > 0
      ? clampPage(currentPage, getTotalPages(totalItems, safeSize))
      : Math.max(1, Math.floor(currentPage));
  return (safePage - 1) * safeSize + indexOnPage + 1;
}

export function getPageSelectionState(
  pageRowIds: readonly string[],
  selectedIds: ReadonlySet<string>
): {
  allPageSelected: boolean;
  somePageSelected: boolean;
  selectedOnPageCount: number;
} {
  if (pageRowIds.length === 0) {
    return {
      allPageSelected: false,
      somePageSelected: false,
      selectedOnPageCount: 0,
    };
  }
  let selectedOnPageCount = 0;
  for (const id of pageRowIds) {
    if (selectedIds.has(id)) {
      selectedOnPageCount += 1;
    }
  }
  return {
    allPageSelected: selectedOnPageCount === pageRowIds.length,
    somePageSelected:
      selectedOnPageCount > 0 && selectedOnPageCount < pageRowIds.length,
    selectedOnPageCount,
  };
}

export function toggleSelectAllOnPage(
  currentSelected: ReadonlySet<string>,
  pageRowIds: readonly string[]
): Set<string> {
  const next = new Set(currentSelected);
  const { allPageSelected } = getPageSelectionState(pageRowIds, currentSelected);
  if (allPageSelected) {
    for (const id of pageRowIds) {
      next.delete(id);
    }
  } else {
    for (const id of pageRowIds) {
      next.add(id);
    }
  }
  return next;
}

export function toggleSingleRowSelection(
  currentSelected: ReadonlySet<string>,
  rowId: string
): Set<string> {
  const next = new Set(currentSelected);
  if (next.has(rowId)) {
    next.delete(rowId);
  } else {
    next.add(rowId);
  }
  return next;
}
