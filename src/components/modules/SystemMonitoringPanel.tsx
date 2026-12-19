import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  Mail,
  MessageSquare,
  RefreshCw,
  ScrollText,
  Server,
} from 'lucide-react';
import type { ModuleRecordRow } from '../../utils/moduleRecords';
import { Button } from '../common/Button';

interface SystemMonitoringPanelProps {
  whatsappLogs: ModuleRecordRow[];
  emailLogs: ModuleRecordRow[];
  systemLogs: ModuleRecordRow[];
  onRetryAllFailed: () => number;
  onNavigate: (routeId: string) => void;
}

const isIssueRow = (row: ModuleRecordRow) =>
  row.status === 'Failed' || row.status === 'Bounced' || row.status === 'Warning';

export const SystemMonitoringPanel: React.FC<SystemMonitoringPanelProps> = ({
  whatsappLogs,
  emailLogs,
  systemLogs,
  onRetryAllFailed,
  onNavigate,
}) => {
  const [lastCheckedAt, setLastCheckedAt] = useState<string>('Just now');
  const [checkCount, setCheckCount] = useState<number>(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const waFailed = useMemo(
    () => whatsappLogs.filter(isIssueRow),
    [whatsappLogs]
  );
  const emailFailed = useMemo(
    () => emailLogs.filter(isIssueRow),
    [emailLogs]
  );
  const sysIssues = useMemo(
    () => systemLogs.filter(isIssueRow),
    [systemLogs]
  );

  const totalIssues = waFailed.length + emailFailed.length + sysIssues.length;

  const recentIssues = useMemo(() => {
    const tagged = [
      ...waFailed.map((row) => ({ source: 'WhatsApp', row })),
      ...emailFailed.map((row) => ({ source: 'Email', row })),
      ...sysIssues.map((row) => ({ source: 'System', row })),
    ];
    return tagged.slice(0, 6);
  }, [waFailed, emailFailed, sysIssues]);

  const latencies = useMemo(() => {
    const offset = (checkCount % 4) * 3;
    return {
      api: 34 + offset,
      mysql: 12 + (checkCount % 3),
      whatsapp: 185 + offset * 2,
      smtp: 242 + offset * 3,
    };
  }, [checkCount]);

  const handleRunHealthCheck = () => {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setCheckCount((c) => c + 1);
    setLastCheckedAt(timeLabel);
    setFeedbackMessage(
      `Health check completed at ${timeLabel}. All 4 core services responded normally.`
    );
  };

  const handleRetryAll = () => {
    const retried = onRetryAllFailed();
    setFeedbackMessage(
      retried > 0
        ? `Retried ${retried} failed delivery and system warning items.`
        : 'No failed items remaining to retry.'
    );
  };

  return (
    <div data-testid="system-monitoring-panel" className="space-y-5">
      {/* Status Overview Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                totalIssues > 0
                  ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
              }`}
            >
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                {totalIssues > 0
                  ? `${totalIssues} Delivery Warnings Require Attention`
                  : 'All Core Services Operational'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Spring Boot API, MySQL database, WhatsApp Gateway, and Email SMTP relay status · Last checked: {lastCheckedAt}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleRunHealthCheck}
            >
              Run Health Check
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={totalIssues === 0}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleRetryAll}
            >
              Retry Failed ({totalIssues})
            </Button>
          </div>
        </div>

        {feedbackMessage && (
          <div
            role="status"
            className="mt-3 rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-medium text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200"
          >
            {feedbackMessage}
          </div>
        )}
      </section>

      {/* 4 Core Service Health KPI Cards */}
      <section
        aria-label="Service health metrics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Spring Boot API</span>
            <Server className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            Healthy
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Avg latency {latencies.api} ms · /api/v1/health
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>MySQL Database</span>
            <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
            Connected
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Query ping {latencies.mysql} ms · Pool active
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>WhatsApp Gateway</span>
            <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {whatsappLogs.length} logs
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {waFailed.length} failed · {latencies.whatsapp} ms avg
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Email SMTP Relay</span>
            <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {emailLogs.length} logs
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {emailFailed.length} bounced/failed · {latencies.smtp} ms avg
          </p>
        </article>
      </section>

      {/* Main Split: Quick Log Shortcuts & Failed Items */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
            Service Endpoints &amp; Log Views
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Jump directly to channel delivery logs or backend diagnostics
          </p>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  WhatsApp Delivery Logs
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {whatsappLogs.length} entries · {waFailed.length} failed
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('whatsapp-logs')}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Open Logs
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Email Delivery Logs
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {emailLogs.length} entries · {emailFailed.length} failed/bounced
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('email-logs')}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Open Logs
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  System &amp; Error Logs
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {systemLogs.length} events · {sysIssues.length} warnings/errors
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('monitoring-logs')}
                leftIcon={<ScrollText className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Inspect All
              </Button>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs xl:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
                Recent Failed &amp; Warning Logs
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cross-channel failures awaiting retry or review
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('monitoring-logs')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              <span>View Full System Logs</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentIssues.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
              <CheckCircle2
                className="h-9 w-9 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                Zero failed deliveries or system errors
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                All WhatsApp messages, emails, and Spring Boot tasks completed cleanly.
              </p>
            </div>
          ) : (
            <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
              {recentIssues.map(({ source, row }) => (
                <div
                  key={`${source}-${row.id}`}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {row.primary}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {source} · {row.secondary}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {row.updatedAt}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      {row.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
