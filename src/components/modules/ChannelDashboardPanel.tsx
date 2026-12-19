import React, { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MessageSquare,
  Send,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { ModuleRecordRow } from '../../utils/moduleRecords';
import {
  computeChannelDashboardMetrics,
  isStudentEligibleForChannel,
  type OutreachChannel,
} from '../../utils/channelWorkspace';
import { Button } from '../common/Button';

interface ChannelDashboardPanelProps {
  channel: OutreachChannel;
  campaigns: ModuleRecordRow[];
  students: ModuleRecordRow[];
  templates: ModuleRecordRow[];
  onNavigate: (routeId: string) => void;
  onQuickSendBatch: (channel: OutreachChannel, studentIds: string[]) => void;
}

export const ChannelDashboardPanel: React.FC<ChannelDashboardPanelProps> = ({
  channel,
  campaigns,
  students,
  templates,
  onNavigate,
  onQuickSendBatch,
}) => {
  const isWhatsApp = channel === 'WhatsApp';
  const metrics = useMemo(
    () =>
      computeChannelDashboardMetrics(channel, campaigns, students, templates),
    [channel, campaigns, students, templates]
  );

  // Dynamically summarize top active courses from student directory
  const courseBreakdown = useMemo(() => {
    const counts = new Map<string, { total: number; eligibleIds: string[] }>();
    for (const student of students) {
      const course = student.category || 'General';
      const entry = counts.get(course) ?? { total: 0, eligibleIds: [] };
      entry.total += 1;
      if (isStudentEligibleForChannel(student, channel)) {
        entry.eligibleIds.push(student.id);
      }
      counts.set(course, entry);
    }
    return Array.from(counts.entries())
      .map(([course, data]) => ({
        course,
        totalCount: data.total,
        eligibleCount: data.eligibleIds.length,
        eligibleIds: data.eligibleIds,
      }))
      .sort((a, b) => b.totalCount - a.totalCount)
      .slice(0, 5);
  }, [students, channel]);

  const composeRoute = isWhatsApp ? 'whatsapp-create' : 'email-create';
  const campaignsRoute = isWhatsApp ? 'whatsapp-campaigns' : 'email-campaigns';
  const templatesRoute = isWhatsApp ? 'whatsapp-templates' : 'email-templates';

  const engagementTitle = isWhatsApp ? 'Read Rate' : 'Open Rate';
  const engagedLabel = isWhatsApp ? 'Messages Read' : 'Emails Opened';
  const sentLabel = isWhatsApp ? 'Messages Sent' : 'Emails Sent';
  const failedLabel = isWhatsApp ? 'Undelivered' : 'Bounced';

  const deliveredWidth =
    metrics.totalMessagesSent > 0
      ? Math.min(100, Math.round((metrics.deliveredMessages / metrics.totalMessagesSent) * 100))
      : 0;
  const engagedWidth =
    metrics.totalMessagesSent > 0
      ? Math.min(100, Math.round((metrics.engagedMessages / metrics.totalMessagesSent) * 100))
      : 0;

  return (
    <div
      data-testid={isWhatsApp ? 'whatsapp-dashboard-panel' : 'email-dashboard-panel'}
      className="space-y-5"
    >
      {/* Quick Student Outreach Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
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
                {isWhatsApp
                  ? 'WhatsApp Student Outreach Overview'
                  : 'Email Student Outreach Overview'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isWhatsApp
                  ? `${metrics.reachableStudents.toLocaleString('en-US')} students have valid mobile numbers across ${metrics.totalCampaigns} campaigns.`
                  : `${metrics.reachableStudents.toLocaleString('en-US')} students have email addresses on file across ${metrics.totalCampaigns} campaigns.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => onNavigate(composeRoute)}
            >
              {isWhatsApp ? 'Send WhatsApp Message' : 'Send Email Message'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Users className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => onNavigate('students-all')}
            >
              Filter &amp; Select Students
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<FileText className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => onNavigate(templatesRoute)}
            >
              Templates ({metrics.approvedTemplates})
            </Button>
          </div>
        </div>
      </section>

      {/* 4 Channel-Specific KPI Cards */}
      <section
        aria-label={`${channel} key metrics`}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{isWhatsApp ? 'Students with Mobile' : 'Students with Email'}</span>
            <Users
              className={`h-4 w-4 ${
                isWhatsApp
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-blue-600 dark:text-blue-400'
              }`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {metrics.reachableStudents.toLocaleString('en-US')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ready for {channel} outreach
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total {sentLabel}</span>
            <Send className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {metrics.totalMessagesSent.toLocaleString('en-US')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {metrics.completedCampaigns} sent · {metrics.scheduledCampaigns} scheduled
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Delivery Rate</span>
            <CheckCircle2
              className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
            {metrics.deliveryRatePct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {metrics.deliveredMessages.toLocaleString('en-US')} delivered · {metrics.failedMessages.toLocaleString('en-US')} {failedLabel.toLowerCase()}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Avg {engagementTitle}</span>
            <TrendingUp
              className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {metrics.engagementRatePct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {metrics.engagedMessages.toLocaleString('en-US')} {engagedLabel.toLowerCase()}
          </p>
        </article>
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Delivery Funnel & Send by Course */}
        <div className="space-y-5 xl:col-span-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              {isWhatsApp ? 'WhatsApp Delivery Funnel' : 'Email Engagement Funnel'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              End-to-end delivery breakdown for student outreach
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{sentLabel}</span>
                  <span className="font-mono tabular-nums">
                    {metrics.totalMessagesSent.toLocaleString('en-US')} (100%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-2 rounded-full w-full ${
                      isWhatsApp ? 'bg-emerald-500' : 'bg-blue-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Delivered to Students</span>
                  <span className="font-mono tabular-nums">
                    {metrics.deliveredMessages.toLocaleString('en-US')} ({metrics.deliveryRatePct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-2 rounded-full bg-emerald-600 dark:bg-emerald-500"
                    style={{ width: `${deliveredWidth}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{engagedLabel}</span>
                  <span className="font-mono tabular-nums">
                    {metrics.engagedMessages.toLocaleString('en-US')} ({metrics.engagementRatePct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-2 rounded-full bg-indigo-600 dark:bg-indigo-500"
                    style={{ width: `${engagedWidth}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Send by Course
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Jump directly into the composer with course students pre-selected
                </p>
              </div>
            </div>

            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {courseBreakdown.map((item) => (
                <div
                  key={item.course}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {item.course}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.eligibleCount} of {item.totalCount} reachable
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={item.eligibleCount === 0}
                    onClick={() => onQuickSendBatch(channel, item.eligibleIds)}
                  >
                    Select &amp; Send
                  </Button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Recent Channel Dispatches */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-xs xl:col-span-7 dark:border-slate-800 dark:bg-slate-900 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
                Recent {channel} Dispatches
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest 5 {channel.toLowerCase()} broadcasts sent to students
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(campaignsRoute)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              <span>View All {channel} Campaigns</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
            {metrics.recentDispatches.map((row) => (
              <div
                key={row.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {row.primary}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {row.category} · {row.updatedAt} · By {row.createdBy}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                    {row.metricDisplay} recipients
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      row.status === 'Completed'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : row.status === 'Scheduled'
                        ? 'text-slate-600 dark:text-slate-300'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    {row.status === 'Scheduled' ? (
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {row.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/30 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Showing {metrics.recentDispatches.length} of {metrics.totalCampaigns} campaigns
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate(campaignsRoute)}
            >
              Open Full Campaign List
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};
