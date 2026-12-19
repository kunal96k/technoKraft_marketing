import React from 'react';
import { Mail, MessageSquare } from 'lucide-react';
import type { EmailPerformanceData, WhatsAppPerformanceData } from '../../types';
import { formatNumber, formatPercent } from '../../utils/dashboardData';
import { Skeleton } from '../common/Skeleton';

interface ChannelPerformanceProps {
  whatsapp: WhatsAppPerformanceData;
  email: EmailPerformanceData;
  loading?: boolean;
}

interface MetricRowProps {
  label: string;
  value: number;
  rate: string;
  dotColorClass: string;
}

const MetricBreakdownRow: React.FC<MetricRowProps> = ({
  label,
  value,
  rate,
  dotColorClass,
}) => (
  <div className="flex items-center justify-between py-2 text-sm">
    <div className="flex items-center gap-2.5">
      <span
        className={`h-2.5 w-2.5 shrink-0 rounded-sm ${dotColorClass}`}
        aria-hidden="true"
      />
      <span className="text-slate-600 dark:text-slate-300">{label}</span>
    </div>
    <div className="flex items-center gap-3 tabular-nums">
      <span className="font-semibold text-slate-900 dark:text-slate-100">
        {formatNumber(value)}
      </span>
      <span className="w-12 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
        {rate}
      </span>
    </div>
  </div>
);

export const ChannelPerformance: React.FC<ChannelPerformanceProps> = ({
  whatsapp,
  email,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <Skeleton className="h-5 w-44" />
            <Skeleton className="mt-4 h-3 w-full rounded-full" />
            <div className="mt-5 space-y-3">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const waReadPct = whatsapp.sent > 0 ? (whatsapp.read / whatsapp.sent) * 100 : 0;
  const waDeliveredOnlyPct =
    whatsapp.sent > 0
      ? ((whatsapp.delivered - whatsapp.read) / whatsapp.sent) * 100
      : 0;
  const waFailedPct =
    whatsapp.sent > 0 ? (whatsapp.failed / whatsapp.sent) * 100 : 0;

  const emOpenedPct = email.sent > 0 ? (email.opened / email.sent) * 100 : 0;
  const emDeliveredOnlyPct =
    email.sent > 0 ? ((email.delivered - email.opened) / email.sent) * 100 : 0;
  const emBouncedPct =
    email.sent > 0 ? (email.bounced / email.sent) * 100 : 0;

  return (
    <section
      aria-label="Channel performance breakdown"
      className="grid grid-cols-1 gap-5 lg:grid-cols-2"
    >
      {/* WhatsApp Performance */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                WhatsApp Performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Delivery and read funnel
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-display text-lg font-bold text-slate-900 tabular-nums dark:text-slate-50">
              {formatPercent(whatsapp.delivered, whatsapp.sent)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Delivery rate
            </p>
          </div>
        </div>

        {/* Visual Segmented Progress Bar */}
        <div
          className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="img"
          aria-label={`WhatsApp funnel: ${formatPercent(
            whatsapp.read,
            whatsapp.sent
          )} read, ${formatPercent(
            whatsapp.delivered - whatsapp.read,
            whatsapp.sent
          )} delivered unread, ${formatPercent(
            whatsapp.failed,
            whatsapp.sent
          )} failed`}
        >
          <div
            style={{ width: `${waReadPct}%` }}
            className="bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
          />
          <div
            style={{ width: `${waDeliveredOnlyPct}%` }}
            className="bg-emerald-300 dark:bg-emerald-700 transition-all duration-300"
          />
          <div
            style={{ width: `${waFailedPct}%` }}
            className="bg-rose-500 dark:bg-rose-500 transition-all duration-300"
          />
        </div>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          <MetricBreakdownRow
            label="Messages Sent"
            value={whatsapp.sent}
            rate="100%"
            dotColorClass="bg-slate-400 dark:bg-slate-500"
          />
          <MetricBreakdownRow
            label="Delivered"
            value={whatsapp.delivered}
            rate={formatPercent(whatsapp.delivered, whatsapp.sent)}
            dotColorClass="bg-emerald-300 dark:bg-emerald-700"
          />
          <MetricBreakdownRow
            label="Read"
            value={whatsapp.read}
            rate={formatPercent(whatsapp.read, whatsapp.sent)}
            dotColorClass="bg-emerald-600 dark:bg-emerald-500"
          />
          <MetricBreakdownRow
            label="Failed"
            value={whatsapp.failed}
            rate={formatPercent(whatsapp.failed, whatsapp.sent)}
            dotColorClass="bg-rose-500"
          />
        </div>
      </div>

      {/* Email Performance */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Mail className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Email Performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Delivery, opens, and bounce ratio
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-display text-lg font-bold text-slate-900 tabular-nums dark:text-slate-50">
              {formatPercent(email.opened, email.sent)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Open rate
            </p>
          </div>
        </div>

        {/* Visual Segmented Progress Bar */}
        <div
          className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="img"
          aria-label={`Email funnel: ${formatPercent(
            email.opened,
            email.sent
          )} opened, ${formatPercent(
            email.delivered - email.opened,
            email.sent
          )} delivered unopened, ${formatPercent(
            email.bounced,
            email.sent
          )} bounced`}
        >
          <div
            style={{ width: `${emOpenedPct}%` }}
            className="bg-blue-600 dark:bg-blue-500 transition-all duration-300"
          />
          <div
            style={{ width: `${emDeliveredOnlyPct}%` }}
            className="bg-blue-200 dark:bg-blue-800 transition-all duration-300"
          />
          <div
            style={{ width: `${emBouncedPct}%` }}
            className="bg-rose-500 dark:bg-rose-500 transition-all duration-300"
          />
        </div>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          <MetricBreakdownRow
            label="Emails Sent"
            value={email.sent}
            rate="100%"
            dotColorClass="bg-slate-400 dark:bg-slate-500"
          />
          <MetricBreakdownRow
            label="Delivered"
            value={email.delivered}
            rate={formatPercent(email.delivered, email.sent)}
            dotColorClass="bg-blue-200 dark:bg-blue-800"
          />
          <MetricBreakdownRow
            label="Opened"
            value={email.opened}
            rate={formatPercent(email.opened, email.sent)}
            dotColorClass="bg-blue-600 dark:bg-blue-500"
          />
          <MetricBreakdownRow
            label="Bounced"
            value={email.bounced}
            rate={formatPercent(email.bounced, email.sent)}
            dotColorClass="bg-rose-500"
          />
        </div>
      </div>
    </section>
  );
};
