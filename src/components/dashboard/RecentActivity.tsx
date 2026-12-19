import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import type { ActivityLogItem } from '../../types';
import { Skeleton } from '../common/Skeleton';

interface RecentActivityProps {
  activities: ActivityLogItem[];
  loading?: boolean;
}

const activityIcons: Record<ActivityLogItem['type'], React.ReactNode> = {
  campaign_created: (
    <PlusCircle
      className="h-4 w-4 text-blue-600 dark:text-blue-400"
      aria-hidden="true"
    />
  ),
  template_synced: (
    <RefreshCw
      className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
      aria-hidden="true"
    />
  ),
  email_completed: (
    <CheckCircle2
      className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
      aria-hidden="true"
    />
  ),
  failed_detected: (
    <AlertTriangle
      className="h-4 w-4 text-amber-600 dark:text-amber-400"
      aria-hidden="true"
    />
  ),
  csv_imported: (
    <FileSpreadsheet
      className="h-4 w-4 text-teal-600 dark:text-teal-400"
      aria-hidden="true"
    />
  ),
};

const TOP_ACTIVITY_LIMIT = 5;

export const RecentActivity: React.FC<RecentActivityProps> = ({
  activities,
  loading = false,
}) => {
  const topActivities = activities.slice(0, TOP_ACTIVITY_LIMIT);

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <Skeleton className="h-5 w-36" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-12 w-full" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Recent activity"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Recent Activity
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Latest workspace and campaign events
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Top {topActivities.length}
        </span>
      </div>

      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {topActivities.map((item) => (
          <li key={item.id} className="flex items-start gap-3 px-5 py-3.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              {activityIcons[item.type]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.title}
                </p>
                <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                  {item.timestamp}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {item.detail}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                By {item.actor}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
