import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  XCircle,
} from 'lucide-react';
import type { SystemHealthItem } from '../../types';
import { Skeleton } from '../common/Skeleton';

interface SystemStatusProps {
  items: SystemHealthItem[];
  loading?: boolean;
}

const serviceIcon = (id: string) => {
  if (id === 'sys-wa') return <MessageSquare className="h-4 w-4" aria-hidden="true" />;
  if (id === 'sys-email') return <Mail className="h-4 w-4" aria-hidden="true" />;
  if (id === 'sys-queue') return <Activity className="h-4 w-4" aria-hidden="true" />;
  return <Clock className="h-4 w-4" aria-hidden="true" />;
};

export const SystemStatus: React.FC<SystemStatusProps> = ({
  items,
  loading = false,
}) => {
  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <Skeleton className="h-5 w-36" />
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
      aria-label="System status"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            System Status
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Gateway and worker health
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 px-5 py-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {serviceIcon(item.id)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.service}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            </div>

            <div
              className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${
                item.healthy
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {item.healthy ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{item.statusLabel}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
