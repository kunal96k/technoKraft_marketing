import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react';
import type { RecentCampaignItem } from '../../types';
import { formatNumber } from '../../utils/dashboardData';
import type { TableSortDirection } from '../../utils/tableUtils';
import { Skeleton } from '../common/Skeleton';
import { SortableTableHeader } from '../tables/SortableTableHeader';

const TOP_RECENT_LIMIT = 5;

interface RecentCampaignsProps {
  campaigns: RecentCampaignItem[];
  loading?: boolean;
}

type DashboardSortField = 'name' | 'channel' | 'sent' | 'status' | 'date';

const StatusDisplay: React.FC<{ status: RecentCampaignItem['status'] }> = ({
  status,
}) => {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'Sending') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400">
        <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Sending
      </span>
    );
  }
  if (status === 'Attention') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Attention
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Scheduled
    </span>
  );
};

export const RecentCampaigns: React.FC<RecentCampaignsProps> = ({
  campaigns,
  loading = false,
}) => {
  const [sortField, setSortField] = useState<DashboardSortField>('date');
  const [sortDirection, setSortDirection] = useState<TableSortDirection>('desc');

  const topCampaigns = useMemo(() => {
    const sorted = [...campaigns].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'sent') cmp = a.sent - b.sent;
      else if (sortField === 'channel') cmp = a.channel.localeCompare(b.channel);
      else if (sortField === 'status') cmp = a.status.localeCompare(b.status);
      else if (sortField === 'date') cmp = a.date.localeCompare(b.date);
      else cmp = a.name.localeCompare(b.name);
      return sortDirection === 'asc' ? cmp : -cmp;
    });
    return sorted.slice(0, TOP_RECENT_LIMIT);
  }, [campaigns, sortField, sortDirection]);

  const handleSort = (field: DashboardSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <Skeleton className="h-5 w-40" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-10 w-full" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Recent campaigns"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Recent Campaigns
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Latest WhatsApp and email dispatches
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Top {topCampaigns.length}
        </span>
      </div>

      {campaigns.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No campaigns found for the selected date range.
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Compact Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300">
                  <th className="w-16 py-3 pl-5 pr-2 text-center whitespace-nowrap">
                    Sr. No.
                  </th>
                  <SortableTableHeader
                    label="Campaign Name"
                    field="name"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableTableHeader
                    label="Channel"
                    field="channel"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <th className="px-3 py-3">Audience</th>
                  <SortableTableHeader
                    label="Sent"
                    field="sent"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                  />
                  <th className="px-3 py-3 text-right">Delivered</th>
                  <th className="px-3 py-3 text-right">Failed</th>
                  <SortableTableHeader
                    label="Status"
                    field="status"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <SortableTableHeader
                    label="Date"
                    field="date"
                    activeField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                    className="pr-5"
                  />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {topCampaigns.map((item, idx) => {
                  const serial = idx + 1;
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3 pl-5 pr-2 text-center font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {serial}
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {item.name}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-700 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          {item.channel === 'WhatsApp' ? (
                            <MessageSquare
                              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Mail
                              className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
                              aria-hidden="true"
                            />
                          )}
                          {item.channel}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {item.audience}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs font-medium text-slate-900 tabular-nums dark:text-slate-100">
                        {formatNumber(item.sent)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-emerald-700 tabular-nums dark:text-emerald-400">
                        {formatNumber(item.delivered)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-rose-600 tabular-nums dark:text-rose-400">
                        {formatNumber(item.failed)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <StatusDisplay status={item.status} />
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right text-xs text-slate-500 whitespace-nowrap dark:text-slate-400">
                        {item.date}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Tap-Friendly List */}
          <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
            {topCampaigns.map((item, idx) => {
              const serial = idx + 1;
              return (
                <div key={item.id} className="space-y-2 px-4 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <span className="mr-1.5 font-mono text-xs font-medium text-slate-400 tabular-nums">
                        #{serial}
                      </span>
                      {item.name}
                    </p>
                    <StatusDisplay status={item.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                      {item.channel === 'WhatsApp' ? (
                        <MessageSquare
                          className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <Mail
                          className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
                          aria-hidden="true"
                        />
                      )}
                      {item.channel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.date}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-xs tabular-nums">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Sent</span>
                      <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {formatNumber(item.sent)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">
                        Delivered
                      </span>
                      <p className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatNumber(item.delivered)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">
                        Failed
                      </span>
                      <p className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                        {formatNumber(item.failed)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};
