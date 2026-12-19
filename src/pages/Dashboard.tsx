import React from 'react';
import { Calendar } from 'lucide-react';
import type { CustomDateRange, DateRangePreset } from '../types';
import { PageHeader } from '../components/layout/PageHeader';
import { StatCard } from '../components/dashboard/StatCard';
import { ChannelPerformance } from '../components/dashboard/ChannelPerformance';
import { CampaignChart } from '../components/dashboard/CampaignChart';
import { RecentCampaigns } from '../components/dashboard/RecentCampaigns';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { SystemStatus } from '../components/dashboard/SystemStatus';
import { getDashboardDataset } from '../utils/dashboardData';

const DATE_PRESETS: Array<{ key: DateRangePreset; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: 'month', label: 'This Month' },
  { key: 'custom', label: 'Custom Range' },
];

interface DashboardPageHeaderProps {
  preset: DateRangePreset;
  customRange: CustomDateRange;
  onSelectPreset: (nextPreset: DateRangePreset) => void;
  onChangeCustomRange: (nextRange: CustomDateRange) => void;
}

export const DashboardPageHeader: React.FC<DashboardPageHeaderProps> = ({
  preset,
  customRange,
  onSelectPreset,
  onChangeCustomRange,
}) => {
  return (
    <PageHeader
      title="Dashboard"
      description="Monitor your WhatsApp and email marketing activities from one place."
      breadcrumbs={[
        { label: 'TechnoKraft Hub' },
        { label: 'Dashboard' },
      ]}
      actions={
        <div className="flex max-w-full flex-col items-stretch gap-2 sm:items-end">
          <div
            role="group"
            aria-label="Date range filter"
            className="flex max-w-full flex-nowrap sm:flex-wrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            {DATE_PRESETS.map((item) => {
              const active = preset === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectPreset(item.key)}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white dark:bg-blue-500'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {preset === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
              <Calendar
                className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span>From</span>
                <input
                  type="date"
                  value={customRange.start}
                  max={customRange.end}
                  onChange={(e) =>
                    onChangeCustomRange({
                      ...customRange,
                      start: e.target.value,
                    })
                  }
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span>To</span>
                <input
                  type="date"
                  value={customRange.end}
                  min={customRange.start}
                  onChange={(e) =>
                    onChangeCustomRange({
                      ...customRange,
                      end: e.target.value,
                    })
                  }
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
            </div>
          )}
        </div>
      }
    />
  );
};

interface DashboardProps {
  preset: DateRangePreset;
  customRange: CustomDateRange;
  onSelectPreset: (nextPreset: DateRangePreset) => void;
  onChangeCustomRange: (nextRange: CustomDateRange) => void;
  isLoading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  preset,
  customRange,
  onSelectPreset,
  onChangeCustomRange,
  isLoading,
}) => {
  const dataset = React.useMemo(
    () => getDashboardDataset(preset, customRange),
    [preset, customRange]
  );

  return (
    <div className="animate-tk-enter space-y-6">
      <DashboardPageHeader
        preset={preset}
        customRange={customRange}
        onSelectPreset={onSelectPreset}
        onChangeCustomRange={onChangeCustomRange}
      />

      {/* 6 Statistics Cards */}
      <section
        aria-label="Key performance statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {dataset.stats.map((metric) => (
          <StatCard key={metric.id} metric={metric} loading={isLoading} />
        ))}
      </section>

      {/* Channel Performance */}
      <ChannelPerformance
        whatsapp={dataset.whatsappPerformance}
        email={dataset.emailPerformance}
        loading={isLoading}
      />

      {/* Campaign Activity Chart */}
      <CampaignChart
        data={dataset.series}
        rangeLabel={dataset.rangeLabel}
        loading={isLoading}
      />

      {/* Bottom Workspace Grid: Recent Campaigns + Activity & System Status */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <RecentCampaigns
            campaigns={dataset.recentCampaigns}
            loading={isLoading}
          />
        </div>
        <div className="space-y-6 xl:col-span-4">
          <SystemStatus items={dataset.systemStatus} loading={isLoading} />
          <RecentActivity
            activities={dataset.recentActivities}
            loading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};
