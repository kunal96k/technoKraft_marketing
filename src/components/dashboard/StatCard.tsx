import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  Megaphone,
  MessageSquare,
  Minus,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { StatMetric } from '../../types';
import { formatNumber } from '../../utils/dashboardData';
import { Skeleton } from '../common/Skeleton';

interface StatCardProps {
  metric: StatMetric;
  loading?: boolean;
}

const iconConfig: Record<
  StatMetric['id'],
  { icon: React.ReactNode; wrapClass: string }
> = {
  'total-students': {
    icon: <Users className="h-4 w-4" aria-hidden="true" />,
    wrapClass:
      'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  'whatsapp-sent': {
    icon: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
    wrapClass:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  'emails-sent': {
    icon: <Mail className="h-4 w-4" aria-hidden="true" />,
    wrapClass:
      'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
  },
  'total-campaigns': {
    icon: <Megaphone className="h-4 w-4" aria-hidden="true" />,
    wrapClass:
      'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  },
  'delivered-messages': {
    icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
    wrapClass:
      'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400',
  },
  'failed-messages': {
    icon: <AlertTriangle className="h-4 w-4" aria-hidden="true" />,
    wrapClass:
      'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  metric,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
        <Skeleton className="mt-3 h-7 w-24" />
        <Skeleton className="mt-2.5 h-3.5 w-36" />
      </div>
    );
  }

  const iconInfo = iconConfig[metric.id];
  const isPositiveDelta = metric.changePercent > 0;
  const isZeroDelta = metric.changePercent === 0;
  const isGoodChange = isZeroDelta
    ? null
    : metric.positiveIsGood
    ? isPositiveDelta
    : !isPositiveDelta;

  const trendTextClass =
    isGoodChange === null
      ? 'text-slate-500 dark:text-slate-400'
      : isGoodChange
      ? 'text-emerald-600 dark:text-emerald-400'
      : 'text-rose-600 dark:text-rose-400';

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
          {metric.label}
        </span>
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconInfo.wrapClass}`}
        >
          {iconInfo.icon}
        </div>
      </div>

      <p className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
        {formatNumber(metric.value)}
      </p>

      <div className="mt-2 flex items-center gap-1.5 text-xs">
        <span
          className={`inline-flex items-center gap-1 font-semibold tabular-nums ${trendTextClass}`}
        >
          {metric.trend === 'up' ? (
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : metric.trend === 'down' ? (
            <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {metric.changePercent > 0
            ? `+${metric.changePercent}%`
            : `${metric.changePercent}%`}
        </span>
        <span className="text-slate-500 dark:text-slate-400 truncate">
          {metric.comparisonLabel}
        </span>
      </div>
    </article>
  );
};
