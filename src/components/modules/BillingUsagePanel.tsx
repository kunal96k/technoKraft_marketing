import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  IndianRupee,
  Mail,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
} from 'lucide-react';
import type { ModuleRecordRow } from '../../utils/moduleRecords';
import type { OutreachChannel } from '../../utils/channelWorkspace';
import {
  BILLING_DATE_PRESETS,
  computeChannelBillingSummary,
  DEFAULT_API_RATE_INR,
  formatBillingStatementCsv,
  formatInrCurrency,
  formatRateInr,
  loadSavedUnitCost,
  MARKET_RATE_PRESETS,
  sanitizeUnitCost,
  saveUnitCost,
  type BillingBasis,
} from '../../utils/billingUsage';
import { isValidDateRange } from '../../utils/tableUtils';
import {
  clampPage,
  DEFAULT_PAGE_SIZE,
  getTotalPages,
  paginateItems,
} from '../../utils/pagination';
import { Button } from '../common/Button';
import { Pagination } from '../common/Pagination';
import { useToast } from '../notifications/useToast';

interface BillingUsagePanelProps {
  channel: OutreachChannel;
  campaigns: ModuleRecordRow[];
  onNavigate: (routeId: string) => void;
}

const selectClass =
  'block w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:border-blue-500 cursor-pointer';

const inputClass =
  'block w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

export const BillingUsagePanel: React.FC<BillingUsagePanelProps> = ({
  channel,
  campaigns,
  onNavigate,
}) => {
  const { showToast } = useToast();
  const isWhatsApp = channel === 'WhatsApp';
  const defaultRate = DEFAULT_API_RATE_INR[channel];
  const ratePresets = MARKET_RATE_PRESETS[channel];

  const [rateInput, setRateInput] = useState<string>(() =>
    String(loadSavedUnitCost(channel))
  );
  const [fromDate, setFromDate] = useState<string>('2026-11-18');
  const [toDate, setToDate] = useState<string>('2026-12-18');
  const [billingBasis, setBillingBasis] =
    useState<BillingBasis>('requests_sent');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);

  // Sync saved rate cleanly if switching between WhatsApp Billing and Email Billing
  useEffect(() => {
    setRateInput(String(loadSavedUnitCost(channel)));
    setCurrentPage(1);
    setSearchQuery('');
  }, [channel]);

  const numericRate = useMemo(
    () => sanitizeUnitCost(rateInput === '' ? 0 : rateInput, defaultRate),
    [rateInput, defaultRate]
  );

  const dateRangeValid = isValidDateRange(fromDate, toDate);

  const summary = useMemo(
    () =>
      computeChannelBillingSummary({
        channel,
        campaigns,
        fromDate: dateRangeValid ? fromDate : '',
        toDate: dateRangeValid ? toDate : '',
        unitCost: numericRate,
        billingBasis,
        searchQuery,
      }),
    [
      channel,
      campaigns,
      fromDate,
      toDate,
      dateRangeValid,
      numericRate,
      billingBasis,
      searchQuery,
    ]
  );

  const totalPages = getTotalPages(summary.lineItems.length, pageSize);
  const safePage = clampPage(currentPage, totalPages);
  const paginatedItems = useMemo(
    () => paginateItems(summary.lineItems, safePage, pageSize),
    [summary.lineItems, safePage, pageSize]
  );

  const handleRateChange = (nextVal: string) => {
    setRateInput(nextVal);
    if (nextVal !== '') {
      const parsed = sanitizeUnitCost(nextVal, defaultRate);
      saveUnitCost(channel, parsed);
    }
  };

  const handleApplyPresetRate = (presetRate: number, presetLabel: string) => {
    setRateInput(String(presetRate));
    saveUnitCost(channel, presetRate);
    showToast({
      type: 'info',
      title: `${channel} API rate updated`,
      message: `${presetLabel} (${formatRateInr(presetRate)}/req) applied to usage calculations.`,
    });
  };

  const handleResetDefaultRate = () => {
    setRateInput(String(defaultRate));
    saveUnitCost(channel, defaultRate);
    showToast({
      type: 'info',
      title: 'Market default restored',
      message: `Reset ${channel} API cost to ${formatRateInr(defaultRate)} per request.`,
    });
  };

  const handleApplyDatePreset = (from: string, to: string) => {
    setFromDate(from);
    setToDate(to);
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const csv = formatBillingStatementCsv(summary);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${channel.toLowerCase()}-billing-usage-${fromDate || 'all'}-to-${toDate || 'today'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      title: 'Statement exported',
      message: `Downloaded ${summary.lineItems.length} ${channel} billing entries (${formatInrCurrency(summary.totalCost)}).`,
    });
  };

  const activeDatePresetId = useMemo(() => {
    const match = BILLING_DATE_PRESETS.find(
      (p) => p.fromDate === fromDate && p.toDate === toDate
    );
    return match?.id ?? null;
  }, [fromDate, toDate]);

  return (
    <div
      data-testid={isWhatsApp ? 'whatsapp-billing-panel' : 'email-billing-panel'}
      className="space-y-5"
    >
      {/* Rate & From-To Date Filter Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isWhatsApp
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                  : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
              }`}
            >
              {isWhatsApp ? (
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Mail className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                {channel} API Cost &amp; Date Range Reconciliation
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Enter your per-request API cost (or use the current market default) and match total usage across From–To dates.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleResetDefaultRate}
            >
              Reset Default ({formatRateInr(defaultRate)})
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleExportCsv}
              disabled={summary.lineItems.length === 0}
            >
              Export Statement CSV
            </Button>
          </div>
        </div>

        {/* Inputs Row: Per-Request Cost + Billing Basis + From Date + To Date */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label
              htmlFor="tk-billing-unit-cost"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Per-Request API Cost (₹)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-semibold text-slate-500">
                ₹
              </span>
              <input
                id="tk-billing-unit-cost"
                type="number"
                min="0"
                step="0.01"
                value={rateInput}
                onChange={(e) => handleRateChange(e.target.value)}
                placeholder="Enter per-request API cost"
                className={`${inputClass} pl-7 font-mono`}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {summary.isCustomRate
                ? `Custom rate active · Default is ${formatRateInr(defaultRate)}`
                : `Current market default: ${formatRateInr(defaultRate)} / request`}
            </p>
          </div>

          <div>
            <label
              htmlFor="tk-billing-basis"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Costing Basis
            </label>
            <select
              id="tk-billing-basis"
              value={billingBasis}
              onChange={(e) =>
                setBillingBasis(e.target.value as BillingBasis)
              }
              className={selectClass}
            >
              <option value="requests_sent">All API Requests Sent</option>
              <option value="delivered_only">Delivered Requests Only</option>
            </select>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Choose whether failed/bounced requests are billed
            </p>
          </div>

          <div>
            <label
              htmlFor="tk-billing-from-date"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              From Date
            </label>
            <input
              id="tk-billing-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setCurrentPage(1);
              }}
              className={`${inputClass} dark:[color-scheme:dark]`}
            />
          </div>

          <div>
            <label
              htmlFor="tk-billing-to-date"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              To Date
            </label>
            <input
              id="tk-billing-to-date"
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setCurrentPage(1);
              }}
              className={`${inputClass} dark:[color-scheme:dark]`}
            />
          </div>
        </div>

        {!dateRangeValid && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            From Date cannot be later than To Date. Adjust the dates to reconcile usage.
          </div>
        )}

        {/* Quick Market Rate Presets & Quick Date Presets */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Market rates:
            </span>
            {ratePresets.map((preset) => {
              const isSelected = Math.abs(numericRate - preset.rate) < 0.0001;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.note}
                  onClick={() => handleApplyPresetRate(preset.rate, preset.label)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset.label} · {formatRateInr(preset.rate)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              Range:
            </span>
            {BILLING_DATE_PRESETS.map((preset) => {
              const active = activeDatePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    handleApplyDatePreset(preset.fromDate, preset.toDate)
                  }
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 Usage & Cost Summary KPI Cards */}
      <section
        aria-label={`${channel} billing summary`}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total API Requests</span>
            <Send className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p
            data-testid="billing-total-requests"
            className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50"
          >
            {summary.totalRequestsSent.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {summary.campaignCount} dispatched campaigns
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Delivered / Failed</span>
            <CheckCircle2
              className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.deliveredRequests.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.failedRequests.toLocaleString('en-IN')} failed · Billable: {summary.billableRequests.toLocaleString('en-IN')}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Rate Per API Request</span>
            <IndianRupee
              className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
          </div>
          <p
            data-testid="billing-unit-rate"
            className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50"
          >
            {formatRateInr(summary.unitCost)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.isCustomRate ? 'Custom rate applied' : 'Current market default'}
          </p>
        </article>

        <article className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 shadow-xs dark:border-blue-900/60 dark:bg-blue-950/25">
          <div className="flex items-center justify-between text-xs font-medium text-blue-700 dark:text-blue-300">
            <span>Total Costing (From – To)</span>
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
          </div>
          <p
            data-testid="billing-total-cost"
            className="mt-2 font-display text-2xl font-bold text-blue-700 tabular-nums dark:text-blue-300"
          >
            {formatInrCurrency(summary.totalCost)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-blue-700/80 dark:text-blue-300/80">
            {summary.billableRequests.toLocaleString('en-IN')} × {formatRateInr(summary.unitCost)}
          </p>
        </article>
      </section>

      {/* Usage & Cost Breakdown Table */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              {channel} Usage &amp; Cost Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {fromDate || toDate
                ? `Showing usage from ${fromDate || 'start'} to ${toDate || 'today'} · ${summary.lineItems.length} campaigns`
                : `Showing all dates · ${summary.lineItems.length} campaigns`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search campaign, course, or sender"
                aria-label="Search billing usage records"
                className={`${inputClass} pl-8`}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                onNavigate(isWhatsApp ? 'whatsapp-logs' : 'email-logs')
              }
            >
              View {channel} Logs
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                <th className="px-4 py-3">Sr. No.</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Course / Audience</th>
                <th className="px-4 py-3 text-right">Requests Sent</th>
                <th className="px-4 py-3 text-right">Delivered</th>
                <th className="px-4 py-3 text-right">Rate / Req</th>
                <th className="px-4 py-3 text-right">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    No {channel} usage records found for the selected From–To date range.
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {item.updatedAt}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {item.campaignName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.id} · By {item.createdBy}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                      {item.courseAudience}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                      {item.requestsSent.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600 tabular-nums dark:text-slate-300">
                      {item.deliveredRequests.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600 tabular-nums dark:text-slate-300">
                      {formatRateInr(item.unitCost)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {formatInrCurrency(item.lineCost)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {summary.lineItems.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-50">
                  <td colSpan={4} className="px-4 py-3 text-xs">
                    Matched Total ({summary.campaignCount} campaigns ·{' '}
                    {billingBasis === 'delivered_only'
                      ? 'Billed on Delivered'
                      : 'Billed on All Requests'}
                    )
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {summary.totalRequestsSent.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {summary.deliveredRequests.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {formatRateInr(summary.unitCost)}
                  </td>
                  <td
                    data-testid="billing-footer-total"
                    className="px-4 py-3 text-right font-mono text-blue-700 tabular-nums dark:text-blue-300"
                  >
                    {formatInrCurrency(summary.totalCost)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={summary.lineItems.length}
          pageSize={pageSize}
          itemLabel="campaigns"
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      </section>
    </div>
  );
};
