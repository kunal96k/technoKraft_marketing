import React, { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Edit3,
  Eye,
  FileText,
  Flag,
  Inbox,
  MoreHorizontal,
  RotateCcw,
} from 'lucide-react';
import type { ConfirmationModalVariant } from '../../types';
import type {
  BulkActionType,
  ModuleDatasetConfig,
  ModuleRecordRow,
  RecordTone,
} from '../../utils/moduleRecords';
import { formatRecordsAsCsv } from '../../utils/studentsWorkspace';
import {
  clampPage,
  DEFAULT_PAGE_SIZE,
  getTotalPages,
  paginateItems,
} from '../../utils/pagination';
import {
  filterModuleRows,
  getPageSelectionState,
  getSerialNumber,
  sortModuleRows,
  toggleSelectAllOnPage,
  toggleSingleRowSelection,
  type TableSortDirection,
  type TableSortField,
} from '../../utils/tableUtils';
import { useOptionalDropdownContext } from '../../contexts/DropdownContext';
import { useToast } from '../notifications/useToast';
import { Dropdown } from '../common/Dropdown';
import { Pagination } from '../common/Pagination';
import { Tooltip } from '../common/Tooltip';
import { Button } from '../common/Button';
import { BaseModal } from '../modals/BaseModal';
import { ConfirmationModal } from '../modals/ConfirmationModal';
import { TableSearch } from '../tables/TableSearch';
import { TableFilters } from '../tables/TableFilters';
import { SortableTableHeader } from '../tables/SortableTableHeader';
import {
  RowSelectionCheckbox,
  SelectAllCheckbox,
} from '../tables/TableSelection';
import { BulkActionToolbar } from '../tables/BulkActionToolbar';

interface ModuleDataTableProps {
  routeId: string;
  dataset: ModuleDatasetConfig;
  onRowsChange?: (nextRows: ModuleRecordRow[]) => void;
  onInspectRow?: (row: ModuleRecordRow) => void;
  onEditRow?: (row: ModuleRecordRow) => void;
  onBulkSendChannel?: (
    channel: 'WhatsApp' | 'Email',
    selectedIds: Set<string>,
    clearSelection: () => void
  ) => void;
  inspectLabel?: string;
  editLabel?: string;
}

interface PendingBulkConfirm {
  action: BulkActionType;
  variant: ConfirmationModalVariant;
  title: string;
  description: string;
  confirmLabel: string;
  affectedCount: number;
}

const TONE_CLASSES: Record<RecordTone, string> = {
  emerald: 'text-emerald-700 dark:text-emerald-400',
  blue: 'text-blue-700 dark:text-blue-400',
  amber: 'text-amber-700 dark:text-amber-400',
  rose: 'text-rose-600 dark:text-rose-400',
  slate: 'text-slate-600 dark:text-slate-300',
};

const DOT_CLASSES: Record<RecordTone, string> = {
  emerald: 'bg-emerald-500',
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  slate: 'bg-slate-400',
};

export const ModuleDataTable: React.FC<ModuleDataTableProps> = ({
  routeId,
  dataset,
  onRowsChange,
  onInspectRow,
  onEditRow,
  onBulkSendChannel,
  inspectLabel = 'View Details',
  editLabel = 'Edit',
}) => {
  const dropdownCtx = useOptionalDropdownContext();
  const closeAllDropdowns = dropdownCtx?.closeAllDropdowns;
  const { showToast } = useToast();

  const [rowsState, setRowsState] = useState<ModuleRecordRow[]>(dataset.rows);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [createdByFilter, setCreatedByFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortField, setSortField] = useState<TableSortField>('date');
  const [sortDirection, setSortDirection] = useState<TableSortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [pendingBulkConfirm, setPendingBulkConfirm] =
    useState<PendingBulkConfirm | null>(null);
  const [fallbackInspectRow, setFallbackInspectRow] =
    useState<ModuleRecordRow | null>(null);
  const showMetricColumn = Boolean(dataset.columns.metric.trim());

  // Sync external rows when dataset updates
  useEffect(() => {
    setRowsState(dataset.rows);
  }, [dataset.rows]);

  // Reset table filters, sorting, and selection only when switching module routes
  useEffect(() => {
    setSearchQuery('');
    setStatusFilter('All');
    setChannelFilter('All');
    setCreatedByFilter('All');
    setDateFrom('');
    setDateTo('');
    setSortField('date');
    setSortDirection('desc');
    setCurrentPage(1);
    setSelectedIds(new Set());
    setPendingBulkConfirm(null);
  }, [routeId]);

  const commitRowsUpdate = (
    updater: (prev: ModuleRecordRow[]) => ModuleRecordRow[]
  ) => {
    setRowsState((prev) => {
      const next = updater(prev);
      onRowsChange?.(next);
      return next;
    });
  };

  const statusOptions = useMemo(() => {
    const unique = Array.from(new Set(rowsState.map((r) => r.status)));
    return ['All', ...unique];
  }, [rowsState]);

  const channelOptions = useMemo(() => {
    const unique = Array.from(new Set(rowsState.map((r) => r.channelOrScope)));
    return ['All', ...unique];
  }, [rowsState]);

  const createdByOptions = useMemo(() => {
    const unique = Array.from(new Set(rowsState.map((r) => r.createdBy)));
    return ['All', ...unique];
  }, [rowsState]);

  const filteredAndSortedRows = useMemo(() => {
    const filtered = filterModuleRows(rowsState, {
      searchQuery,
      statusFilter,
      channelFilter,
      createdByFilter,
      dateFrom,
      dateTo,
    });
    return sortModuleRows(filtered, sortField, sortDirection);
  }, [
    rowsState,
    searchQuery,
    statusFilter,
    channelFilter,
    createdByFilter,
    dateFrom,
    dateTo,
    sortField,
    sortDirection,
  ]);

  const totalPages = getTotalPages(filteredAndSortedRows.length, pageSize);
  const safePage = clampPage(currentPage, totalPages);

  const paginatedRows = useMemo(
    () => paginateItems(filteredAndSortedRows, safePage, pageSize),
    [filteredAndSortedRows, safePage, pageSize]
  );

  const pageRowIds = useMemo(
    () => paginatedRows.map((row) => row.id),
    [paginatedRows]
  );

  const { allPageSelected, somePageSelected } = useMemo(
    () => getPageSelectionState(pageRowIds, selectedIds),
    [pageRowIds, selectedIds]
  );

  const allMatchingSelected =
    filteredAndSortedRows.length > 0 &&
    filteredAndSortedRows.every((row) => selectedIds.has(row.id));

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      statusFilter !== 'All' ||
      channelFilter !== 'All' ||
      createdByFilter !== 'All' ||
      dateFrom ||
      dateTo
  );

  const handleSort = (field: TableSortField) => {
    closeAllDropdowns?.();
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    closeAllDropdowns?.();
    setSearchQuery('');
    setStatusFilter('All');
    setChannelFilter('All');
    setCreatedByFilter('All');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };

  const handleSelectAllMatching = () => {
    setSelectedIds(new Set(filteredAndSortedRows.map((r) => r.id)));
  };

  const applyBulkMutation = (action: BulkActionType) => {
    const count = selectedIds.size;
    if (count === 0) return;

    if (action === 'sendWhatsApp' || action === 'sendEmail') {
      const targetChannel = action === 'sendWhatsApp' ? 'WhatsApp' : 'Email';
      if (onBulkSendChannel) {
        onBulkSendChannel(targetChannel, new Set(selectedIds), () =>
          setSelectedIds(new Set())
        );
      }
      return;
    }

    if (action === 'delete') {
      commitRowsUpdate((prev) => prev.filter((row) => !selectedIds.has(row.id)));
      setSelectedIds(new Set());
      showToast({
        type: 'success',
        title: 'Selected records deleted',
        message: `Removed ${count} selected ${dataset.itemLabel} from the current view.`,
      });
      return;
    }

    if (action === 'deactivate') {
      const targetStatus = routeId === 'admin-users' ? 'Inactive' : 'Paused';
      const targetTone: RecordTone = routeId === 'admin-users' ? 'slate' : 'amber';
      commitRowsUpdate((prev) =>
        prev.map((row) =>
          selectedIds.has(row.id)
            ? {
                ...row,
                status: targetStatus,
                statusTone: targetTone,
                userMeta: row.userMeta
                  ? {
                      ...row.userMeta,
                      accountStatus: 'Inactive',
                      isLocked: false,
                      lockReason: undefined,
                      sessionActive: false,
                    }
                  : undefined,
              }
            : row
        )
      );
      setSelectedIds(new Set());
      showToast({
        type: 'success',
        title: 'Records deactivated',
        message: `Updated ${count} ${dataset.itemLabel} to ${targetStatus} status.`,
      });
      return;
    }

    if (action === 'activate') {
      commitRowsUpdate((prev) =>
        prev.map((row) =>
          selectedIds.has(row.id)
            ? {
                ...row,
                status: 'Active',
                statusTone: 'emerald',
                userMeta: row.userMeta
                  ? {
                      ...row.userMeta,
                      accountStatus: 'Active',
                      isLocked: false,
                      lockReason: undefined,
                      failedLoginAttempts: 0,
                      sessionActive: true,
                    }
                  : undefined,
              }
            : row
        )
      );
      setSelectedIds(new Set());
      showToast({
        type: 'success',
        title: 'Records activated',
        message: `Updated ${count} ${dataset.itemLabel} to Active status.`,
      });
      return;
    }

    if (action === 'changeStatus') {
      commitRowsUpdate((prev) =>
        prev.map((row) =>
          selectedIds.has(row.id)
            ? { ...row, status: 'Scheduled', statusTone: 'blue' }
            : row
        )
      );
      setSelectedIds(new Set());
      showToast({
        type: 'success',
        title: 'Status updated',
        message: `Changed status for ${count} selected ${dataset.itemLabel}.`,
      });
      return;
    }

    if (action === 'retry') {
      commitRowsUpdate((prev) =>
        prev.map((row) =>
          selectedIds.has(row.id)
            ? { ...row, status: 'Retrying', statusTone: 'amber' }
            : row
        )
      );
      setSelectedIds(new Set());
      showToast({
        type: 'success',
        title: 'Retry queued',
        message: `Re-queued ${count} selected ${dataset.itemLabel} for delivery.`,
      });
      return;
    }

    if (action === 'export') {
      const selectedRows = rowsState.filter((row) => selectedIds.has(row.id));
      const csvContent = formatRecordsAsCsv(selectedRows, dataset.columns);
      if (typeof document !== 'undefined' && typeof URL.createObjectURL === 'function') {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `technokraft_${routeId}_export.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      showToast({
        type: 'success',
        title: 'CSV exported',
        message: `Downloaded ${count} selected ${dataset.itemLabel} as CSV.`,
      });
    }
  };

  const handleBulkActionClick = (action: BulkActionType) => {
    const count = selectedIds.size;
    if (count === 0) return;

    if (action === 'delete') {
      setPendingBulkConfirm({
        action,
        variant: 'destructive',
        title: `Delete ${count} Selected ${dataset.itemLabel}?`,
        description:
          'Selected rows will be removed from this listing view. You can reload the page anytime to restore sample records.',
        confirmLabel: `Delete ${count} Selected`,
        affectedCount: count,
      });
      return;
    }

    if (action === 'deactivate') {
      setPendingBulkConfirm({
        action,
        variant: 'warning',
        title: `Deactivate ${count} Selected ${dataset.itemLabel}?`,
        description:
          routeId === 'admin-users'
            ? 'Selected accounts will be marked as Inactive and signed out of active sessions.'
            : 'Selected records will be marked as Paused and excluded from automated runs.',
        confirmLabel: `Deactivate ${count}`,
        affectedCount: count,
      });
      return;
    }

    if (action === 'changeStatus' || action === 'retry') {
      setPendingBulkConfirm({
        action,
        variant: 'info',
        title:
          action === 'retry'
            ? `Retry ${count} Selected ${dataset.itemLabel}?`
            : `Change Status for ${count} Selected ${dataset.itemLabel}?`,
        description:
          action === 'retry'
            ? 'Eligible failed items will be flagged as Retrying in this session.'
            : 'Selected records will transition to Scheduled status.',
        confirmLabel: action === 'retry' ? `Retry ${count}` : `Update ${count}`,
        affectedCount: count,
      });
      return;
    }

    applyBulkMutation(action);
  };

  const handleRowAction = (
    actionType: 'view' | 'edit' | 'copy' | 'flag',
    row: ModuleRecordRow,
    menuId: string
  ) => {
    dropdownCtx?.closeDropdown(menuId);
    if (actionType === 'copy') {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(row.id).catch(() => {});
      }
      showToast({
        type: 'success',
        title: 'Reference ID copied',
        message: `${row.id} (${row.primary}) copied to clipboard.`,
      });
      return;
    }

    if (actionType === 'flag') {
      showToast({
        type: 'info',
        title: 'Record flagged for follow-up',
        message: `${row.primary} (${row.id}) marked for coordinator review.`,
      });
      return;
    }

    if (actionType === 'edit' && onEditRow) {
      onEditRow(row);
      return;
    }

    if (onInspectRow) {
      onInspectRow(row);
      return;
    }

    setFallbackInspectRow(row);
  };

  const renderRowActionMenu = (
    row: ModuleRecordRow,
    menuId: string,
    testId: string
  ) => {
    const isMenuOpen = dropdownCtx?.activeDropdownId === menuId;
    return (
      <Dropdown
        id={menuId}
        portal={true}
        align="right"
        widthClass="w-48"
        trigger={
          <Tooltip content={`Actions for ${row.primary}`} position="left">
            <button
              type="button"
              onClick={() => dropdownCtx?.toggleDropdown(menuId)}
              aria-label={`Actions for ${row.primary}`}
              aria-expanded={isMenuOpen}
              data-testid={testId}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </Tooltip>
        }
      >
        <div className="p-1">
          <button
            type="button"
            onClick={() => handleRowAction('view', row, menuId)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>{inspectLabel}</span>
          </button>
          {onEditRow && (
            <button
              type="button"
              onClick={() => handleRowAction('edit', row, menuId)}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleRowAction('copy', row, menuId)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>Copy ID ({row.id})</span>
          </button>
          <button
            type="button"
            onClick={() => handleRowAction('flag', row, menuId)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-amber-700 transition-colors hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40 cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Flag for Review</span>
          </button>
        </div>
      </Dropdown>
    );
  };

  return (
    <section
      aria-label={dataset.title}
      data-testid="module-data-table"
      className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header & Search/Filter Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 dark:border-slate-800">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              {dataset.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {dataset.subtitle}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {filteredAndSortedRows.length.toLocaleString('en-US')} {dataset.itemLabel}
          </span>
        </div>

        <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
          <TableSearch
            value={searchQuery}
            onFocus={() => closeAllDropdowns?.()}
            onChange={(val) => {
              setSearchQuery(val);
              setCurrentPage(1);
            }}
            placeholder={`Search ${dataset.itemLabel} by name, email, phone, or ID...`}
            ariaLabel={`Search ${dataset.itemLabel}`}
          />

          <TableFilters
            routeId={routeId}
            filterConfig={dataset.filterConfig}
            statusFilter={statusFilter}
            statusOptions={statusOptions}
            onStatusChange={(next) => {
              setStatusFilter(next);
              setCurrentPage(1);
            }}
            channelFilter={channelFilter}
            channelOptions={channelOptions}
            onChannelChange={(next) => {
              setChannelFilter(next);
              setCurrentPage(1);
            }}
            createdByFilter={createdByFilter}
            createdByOptions={createdByOptions}
            onCreatedByChange={(next) => {
              setCreatedByFilter(next);
              setCurrentPage(1);
            }}
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateApply={(from, to) => {
              setDateFrom(from);
              setDateTo(to);
              setCurrentPage(1);
            }}
            onDateReset={() => {
              setDateFrom('');
              setDateTo('');
              setCurrentPage(1);
            }}
            hasActiveFilters={hasActiveFilters}
            onResetAll={handleResetFilters}
          />
        </div>
      </div>

      {/* Contextual Bulk Action Toolbar */}
      <BulkActionToolbar
        selectedCount={selectedIds.size}
        totalFilteredCount={filteredAndSortedRows.length}
        allPageSelected={allPageSelected}
        allMatchingSelected={allMatchingSelected}
        itemLabel={dataset.itemLabel}
        allowedActions={dataset.bulkActions}
        onClearSelection={() => setSelectedIds(new Set())}
        onSelectAllMatching={handleSelectAllMatching}
        onRunAction={handleBulkActionClick}
      />

      {/* Empty State or Table + Pagination */}
      {filteredAndSortedRows.length === 0 ? (
        <div
          data-testid="module-table-empty"
          className="flex flex-col items-center justify-center px-4 py-12 text-center"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-500">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            No matching {dataset.itemLabel} found
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Adjust your search keywords, channel, creator, or date range filters to view records again.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset all filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table: (1) Checkbox, (2) Sr. No., (3) Data columns, (4) Actions */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300">
                  <th className="w-11 py-2.5 pl-4 pr-2 text-center">
                    <SelectAllCheckbox
                      checked={allPageSelected}
                      indeterminate={somePageSelected}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          toggleSelectAllOnPage(prev, pageRowIds)
                        )
                      }
                    />
                  </th>
                  <th className="w-16 px-2.5 py-2.5 text-center font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    Sr. No.
                  </th>
                  <SortableTableHeader
                    label={dataset.columns.primary}
                    field="primary"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableTableHeader
                    label={dataset.columns.category}
                    field="category"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableTableHeader
                    label={dataset.columns.channelOrScope}
                    field="channelOrScope"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableTableHeader
                    label={dataset.columns.createdBy}
                    field="createdBy"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  {showMetricColumn && (
                    <SortableTableHeader
                      label={dataset.columns.metric}
                      field="metric"
                      activeField={sortField}
                      direction={sortDirection}
                      onSort={handleSort}
                      align="right"
                    />
                  )}
                  <SortableTableHeader
                    label={dataset.columns.status}
                    field="status"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableTableHeader
                    label={dataset.columns.updatedAt}
                    field="date"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                  />
                  <th className="py-2.5 pl-2 pr-4 text-right w-14">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedRows.map((row, indexOnPage) => {
                  const isSelected = selectedIds.has(row.id);
                  const serial = getSerialNumber(
                    safePage,
                    pageSize,
                    indexOnPage,
                    filteredAndSortedRows.length
                  );
                  return (
                    <tr
                      key={row.id}
                      data-selected={isSelected ? 'true' : 'false'}
                      className={`transition-colors ${
                        isSelected
                          ? 'bg-blue-50/60 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-2 text-center">
                        <RowSelectionCheckbox
                          rowId={row.id}
                          rowLabel={row.primary}
                          checked={isSelected}
                          onChange={(id) =>
                            setSelectedIds((prev) =>
                              toggleSingleRowSelection(prev, id)
                            )
                          }
                        />
                      </td>
                      <td
                        data-testid={`row-sr-no-${row.id}`}
                        className="px-2.5 py-2.5 text-center font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400"
                      >
                        {serial}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {row.primary}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {row.secondary}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300">
                        {row.category}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                        {row.channelOrScope}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                        {row.createdBy}
                      </td>
                      {showMetricColumn && (
                        <td className="px-3 py-2.5 text-right font-mono text-xs font-medium text-slate-900 tabular-nums dark:text-slate-100">
                          {row.metricDisplay}
                        </td>
                      )}
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${TONE_CLASSES[row.statusTone]}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[row.statusTone]}`}
                          />
                          {row.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs text-slate-500 whitespace-nowrap dark:text-slate-400">
                        {row.updatedAt}
                      </td>
                      <td className="py-2.5 pl-2 pr-4 text-right">
                        {renderRowActionMenu(
                          row,
                          `table-row-action-${row.id}`,
                          `row-action-trigger-${row.id}`
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact Cards */}
          <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
            {paginatedRows.map((row, indexOnPage) => {
              const isSelected = selectedIds.has(row.id);
              const serial = getSerialNumber(
                safePage,
                pageSize,
                indexOnPage,
                filteredAndSortedRows.length
              );
              return (
                <div
                  key={row.id}
                  className={`space-y-2 px-4 py-3 transition-colors ${
                    isSelected ? 'bg-blue-50/50 dark:bg-blue-950/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <div className="pt-0.5">
                        <RowSelectionCheckbox
                          rowId={row.id}
                          rowLabel={row.primary}
                          checked={isSelected}
                          onChange={(id) =>
                            setSelectedIds((prev) =>
                              toggleSingleRowSelection(prev, id)
                            )
                          }
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                            #{serial}
                          </span>
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {row.primary}
                          </p>
                        </div>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {row.secondary}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${TONE_CLASSES[row.statusTone]}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[row.statusTone]}`}
                        />
                        {row.status}
                      </span>
                      {renderRowActionMenu(
                        row,
                        `mobile-row-action-${row.id}`,
                        `mobile-row-action-trigger-${row.id}`
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pl-6 pt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {row.category} · {row.channelOrScope} · {row.updatedAt}
                    </span>
                    {showMetricColumn && (
                      <span className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                        {row.metricDisplay}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={filteredAndSortedRows.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCurrentPage(1);
            }}
            itemLabel={dataset.itemLabel}
          />
        </>
      )}

      {pendingBulkConfirm && (
        <ConfirmationModal
          isOpen={Boolean(pendingBulkConfirm)}
          onClose={() => setPendingBulkConfirm(null)}
          onConfirm={() => applyBulkMutation(pendingBulkConfirm.action)}
          variant={pendingBulkConfirm.variant}
          title={pendingBulkConfirm.title}
          description={pendingBulkConfirm.description}
          confirmLabel={pendingBulkConfirm.confirmLabel}
          affectedCount={pendingBulkConfirm.affectedCount}
        />
      )}

      {fallbackInspectRow && (
        <BaseModal
          isOpen={Boolean(fallbackInspectRow)}
          onClose={() => setFallbackInspectRow(null)}
          title={fallbackInspectRow.primary}
          subtitle={`${fallbackInspectRow.id} · ${dataset.title}`}
          headerIcon={<FileText className="h-5 w-5" aria-hidden="true" />}
          size="md"
          footer={
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => {
                  navigator.clipboard?.writeText(fallbackInspectRow.id).catch(() => {});
                  showToast({
                    type: 'success',
                    title: 'ID copied',
                    message: `${fallbackInspectRow.id} copied to clipboard.`,
                  });
                }}
              >
                Copy ID
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setFallbackInspectRow(null)}
              >
                Done
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
              {fallbackInspectRow.secondary}
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {dataset.columns.category}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {fallbackInspectRow.category}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {dataset.columns.channelOrScope}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {fallbackInspectRow.channelOrScope}
                </dd>
              </div>
              {showMetricColumn && (
                <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {dataset.columns.metric}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {fallbackInspectRow.metricDisplay}
                  </dd>
                </div>
              )}
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {dataset.columns.status}
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold">
                  <span
                    className={`h-2 w-2 rounded-full ${DOT_CLASSES[fallbackInspectRow.statusTone]}`}
                    aria-hidden="true"
                  />
                  <span className={TONE_CLASSES[fallbackInspectRow.statusTone]}>
                    {fallbackInspectRow.status}
                  </span>
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {dataset.columns.createdBy}
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {fallbackInspectRow.createdBy}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {dataset.columns.updatedAt}
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {fallbackInspectRow.updatedAt}
                </dd>
              </div>
            </dl>
          </div>
        </BaseModal>
      )}
    </section>
  );
};
