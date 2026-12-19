import type {
  CustomDateRange,
  DashboardDataset,
  DateRangePreset,
  NotificationItem,
  RecentCampaignItem,
  StatMetric,
  UserProfile,
} from '../types';

export const DEMO_CREDENTIALS = {
  username: 'aarav.sharma',
  password: 'TechnoKraft@2026',
  otp: '123456',
};

export const INITIAL_USER_PROFILE: UserProfile = {
  fullName: 'Aarav Sharma',
  username: 'aarav.sharma',
  email: 'aarav.sharma@technokraft.edu',
  mobile: '+91 98230 45120',
  role: 'Marketing Operations Lead',
  status: 'Active',
  memberSince: 'March 14, 2024',
  avatarUrl: '/src/assets/images/avatar_marketing_director_1797514704206.jpg',
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Batch 2026 Enrollment Reminder completed',
    description: '4,820 WhatsApp messages processed with 98.4% delivery rate.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'WhatsApp template approved',
    description: 'Template "scholarship_deadline_v2" is now ready for campaigns.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Bounced emails detected',
    description: '38 invalid student email addresses flagged in Autumn Newsletter.',
    time: '3h ago',
    unread: false,
  },
];

export function calculateChangePercent(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercent(part: number, total: number): string {
  if (total <= 0) return '0.0%';
  return `${((part / total) * 100).toFixed(1)}%`;
}

const RECENT_CAMPAIGNS_BASE: RecentCampaignItem[] = [
  {
    id: 'cmp-101',
    name: 'Full-Stack Bootcamp Intake Reminder',
    channel: 'WhatsApp',
    audience: '2026 Prospective Leads',
    sent: 4820,
    delivered: 4743,
    failed: 77,
    status: 'Completed',
    date: 'Dec 17, 2026',
  },
  {
    id: 'cmp-102',
    name: 'Winter Scholarship Dispatch',
    channel: 'Email',
    audience: 'Merit Applicants',
    sent: 6340,
    delivered: 6188,
    failed: 152,
    status: 'Completed',
    date: 'Dec 16, 2026',
  },
  {
    id: 'cmp-103',
    name: 'Campus Open House Slot Confirmation',
    channel: 'WhatsApp',
    audience: 'Registered Visitors',
    sent: 1950,
    delivered: 1924,
    failed: 26,
    status: 'Sending',
    date: 'Dec 15, 2026',
  },
  {
    id: 'cmp-104',
    name: 'Cloud Engineering Curriculum Guide',
    channel: 'Email',
    audience: 'CS & IT Graduates',
    sent: 5120,
    delivered: 4990,
    failed: 130,
    status: 'Completed',
    date: 'Dec 13, 2026',
  },
  {
    id: 'cmp-105',
    name: 'Fee Waiver Deadline Alert',
    channel: 'WhatsApp',
    audience: 'Pending Enrollments',
    sent: 1240,
    delivered: 1185,
    failed: 55,
    status: 'Attention',
    date: 'Dec 11, 2026',
  },
];

function buildStats(params: {
  students: [number, number];
  whatsapp: [number, number];
  email: [number, number];
  campaigns: [number, number];
  delivered: [number, number];
  failed: [number, number];
  comparisonLabel: string;
}): StatMetric[] {
  const entries: Array<{
    id: StatMetric['id'];
    label: string;
    pair: [number, number];
    positiveIsGood: boolean;
  }> = [
    {
      id: 'total-students',
      label: 'Total Students',
      pair: params.students,
      positiveIsGood: true,
    },
    {
      id: 'whatsapp-sent',
      label: 'WhatsApp Messages Sent',
      pair: params.whatsapp,
      positiveIsGood: true,
    },
    {
      id: 'emails-sent',
      label: 'Emails Sent',
      pair: params.email,
      positiveIsGood: true,
    },
    {
      id: 'total-campaigns',
      label: 'Total Campaigns',
      pair: params.campaigns,
      positiveIsGood: true,
    },
    {
      id: 'delivered-messages',
      label: 'Delivered Messages',
      pair: params.delivered,
      positiveIsGood: true,
    },
    {
      id: 'failed-messages',
      label: 'Failed Messages',
      pair: params.failed,
      positiveIsGood: false,
    },
  ];

  return entries.map((entry) => {
    const [current, previous] = entry.pair;
    const changePercent = calculateChangePercent(current, previous);
    const trend: StatMetric['trend'] =
      changePercent > 0 ? 'up' : changePercent < 0 ? 'down' : 'neutral';
    return {
      id: entry.id,
      label: entry.label,
      value: current,
      previousValue: previous,
      changePercent,
      trend,
      positiveIsGood: entry.positiveIsGood,
      comparisonLabel: params.comparisonLabel,
    };
  });
}

export function getDashboardDataset(
  preset: DateRangePreset,
  customRange?: CustomDateRange
): DashboardDataset {
  const baseActivities = [
    {
      id: 'act-1',
      type: 'campaign_created' as const,
      title: 'Campaign created',
      detail: 'Full-Stack Bootcamp Intake Reminder scheduled for 4,820 contacts',
      timestamp: '18 mins ago',
      actor: 'Aarav Sharma',
    },
    {
      id: 'act-2',
      type: 'template_synced' as const,
      title: 'WhatsApp template synchronized',
      detail: 'Meta Business template "scholarship_deadline_v2" approved',
      timestamp: '1 hour ago',
      actor: 'System Sync',
    },
    {
      id: 'act-3',
      type: 'email_completed' as const,
      title: 'Email campaign completed',
      detail: 'Winter Scholarship Dispatch finished sending to 6,340 students',
      timestamp: '3 hours ago',
      actor: 'Campaign Runner',
    },
    {
      id: 'act-4',
      type: 'failed_detected' as const,
      title: 'Failed message detected',
      detail: '55 WhatsApp numbers unreachable in Fee Waiver Deadline Alert',
      timestamp: '5 hours ago',
      actor: 'Delivery Monitor',
    },
    {
      id: 'act-5',
      type: 'csv_imported' as const,
      title: 'Student CSV import completed',
      detail: '1,280 new prospective student records added to Cohort Q1',
      timestamp: 'Yesterday, 4:40 PM',
      actor: 'Priya Deshmukh',
    },
  ];

  const baseSystemStatus = [
    {
      id: 'sys-wa',
      service: 'WhatsApp API',
      statusLabel: 'Connected' as const,
      healthy: true,
      detail: 'Meta Cloud Gateway',
    },
    {
      id: 'sys-email',
      service: 'Email Service',
      statusLabel: 'Connected' as const,
      healthy: true,
      detail: 'SMTP Relay Pool',
    },
    {
      id: 'sys-queue',
      service: 'Campaign Queue',
      statusLabel: 'Running' as const,
      healthy: true,
      detail: '4 active workers',
    },
    {
      id: 'sys-scheduler',
      service: 'Scheduler',
      statusLabel: 'Active' as const,
      healthy: true,
      detail: 'Next dispatch in 14m',
    },
  ];

  if (preset === 'today') {
    return {
      rangeLabel: 'Today · Dec 17, 2026',
      stats: buildStats({
        students: [18420, 18290],
        whatsapp: [3420, 2980],
        email: [4180, 3890],
        campaigns: [4, 3],
        delivered: [7448, 6712],
        failed: [152, 158],
        comparisonLabel: 'vs. yesterday',
      }),
      whatsappPerformance: {
        sent: 3420,
        delivered: 3364,
        read: 2790,
        failed: 56,
      },
      emailPerformance: {
        sent: 4180,
        delivered: 4084,
        opened: 2368,
        bounced: 96,
      },
      series: [
        { label: '08:00', whatsapp: 420, email: 610, deliveredRate: 98.1 },
        { label: '10:00', whatsapp: 780, email: 920, deliveredRate: 98.4 },
        { label: '12:00', whatsapp: 640, email: 850, deliveredRate: 97.9 },
        { label: '14:00', whatsapp: 890, email: 960, deliveredRate: 98.2 },
        { label: '16:00', whatsapp: 470, email: 540, deliveredRate: 97.6 },
        { label: '18:00', whatsapp: 220, email: 300, deliveredRate: 98.0 },
      ],
      recentCampaigns: RECENT_CAMPAIGNS_BASE.slice(0, 4),
      recentActivities: baseActivities,
      systemStatus: baseSystemStatus,
    };
  }

  if (preset === '7d') {
    return {
      rangeLabel: 'Last 7 Days · Dec 11 – Dec 17, 2026',
      stats: buildStats({
        students: [18420, 17840],
        whatsapp: [19470, 17210],
        email: [24830, 22650],
        campaigns: [18, 15],
        delivered: [43390, 38920],
        failed: [910, 940],
        comparisonLabel: 'vs. prior 7 days',
      }),
      whatsappPerformance: {
        sent: 19470,
        delivered: 19112,
        read: 15840,
        failed: 358,
      },
      emailPerformance: {
        sent: 24830,
        delivered: 24278,
        opened: 14560,
        bounced: 552,
      },
      series: [
        { label: 'Dec 11', whatsapp: 2180, email: 3120, deliveredRate: 97.8 },
        { label: 'Dec 12', whatsapp: 2640, email: 3450, deliveredRate: 98.0 },
        { label: 'Dec 13', whatsapp: 2910, email: 4120, deliveredRate: 98.2 },
        { label: 'Dec 14', whatsapp: 1980, email: 2690, deliveredRate: 97.5 },
        { label: 'Dec 15', whatsapp: 3140, email: 3820, deliveredRate: 98.4 },
        { label: 'Dec 16', whatsapp: 3200, email: 4450, deliveredRate: 98.1 },
        { label: 'Dec 17', whatsapp: 3420, email: 3180, deliveredRate: 98.0 },
      ],
      recentCampaigns: RECENT_CAMPAIGNS_BASE,
      recentActivities: baseActivities,
      systemStatus: baseSystemStatus,
    };
  }

  if (preset === 'month') {
    return {
      rangeLabel: 'This Month · Dec 1 – Dec 17, 2026',
      stats: buildStats({
        students: [18420, 16980],
        whatsapp: [46240, 41900],
        email: [58620, 54120],
        campaigns: [42, 38],
        delivered: [102680, 93840],
        failed: [2180, 2180],
        comparisonLabel: 'vs. Nov 1–17',
      }),
      whatsappPerformance: {
        sent: 46240,
        delivered: 45390,
        read: 37410,
        failed: 850,
      },
      emailPerformance: {
        sent: 58620,
        delivered: 57290,
        opened: 34210,
        bounced: 1330,
      },
      series: [
        { label: 'Dec 1–3', whatsapp: 7820, email: 9640, deliveredRate: 97.9 },
        { label: 'Dec 4–6', whatsapp: 8420, email: 10920, deliveredRate: 98.0 },
        { label: 'Dec 7–9', whatsapp: 6910, email: 9240, deliveredRate: 97.7 },
        { label: 'Dec 10–12', whatsapp: 9120, email: 11840, deliveredRate: 98.2 },
        { label: 'Dec 13–15', whatsapp: 8240, email: 10120, deliveredRate: 98.1 },
        { label: 'Dec 16–17', whatsapp: 5730, email: 6860, deliveredRate: 98.0 },
      ],
      recentCampaigns: RECENT_CAMPAIGNS_BASE,
      recentActivities: baseActivities,
      systemStatus: baseSystemStatus,
    };
  }

  if (preset === 'custom') {
    const start = customRange?.start || '2026-12-01';
    const end = customRange?.end || '2026-12-17';
    const dayDiff = Math.max(
      1,
      Math.round(
        (new Date(end).getTime() - new Date(start).getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1
    );
    const clampedDays = Number.isFinite(dayDiff)
      ? Math.min(Math.max(dayDiff, 1), 90)
      : 14;
    const waSent = clampedDays * 2650;
    const emSent = clampedDays * 3340;
    const waFailed = Math.round(waSent * 0.018);
    const emBounced = Math.round(emSent * 0.022);
    const deliveredTotal = waSent - waFailed + (emSent - emBounced);
    const failedTotal = waFailed + emBounced;

    return {
      rangeLabel: `Custom Range · ${start} to ${end}`,
      stats: buildStats({
        students: [18420, 17410],
        whatsapp: [waSent, Math.round(waSent * 0.89)],
        email: [emSent, Math.round(emSent * 0.91)],
        campaigns: [Math.max(2, Math.round(clampedDays * 2.2)), Math.max(2, Math.round(clampedDays * 1.9))],
        delivered: [deliveredTotal, Math.round(deliveredTotal * 0.9)],
        failed: [failedTotal, Math.round(failedTotal * 1.05)],
        comparisonLabel: `vs. previous ${clampedDays}d`,
      }),
      whatsappPerformance: {
        sent: waSent,
        delivered: waSent - waFailed,
        read: Math.round((waSent - waFailed) * 0.82),
        failed: waFailed,
      },
      emailPerformance: {
        sent: emSent,
        delivered: emSent - emBounced,
        opened: Math.round((emSent - emBounced) * 0.59),
        bounced: emBounced,
      },
      series: [
        { label: 'Phase 1', whatsapp: Math.round(waSent * 0.14), email: Math.round(emSent * 0.15), deliveredRate: 97.6 },
        { label: 'Phase 2', whatsapp: Math.round(waSent * 0.18), email: Math.round(emSent * 0.17), deliveredRate: 97.9 },
        { label: 'Phase 3', whatsapp: Math.round(waSent * 0.16), email: Math.round(emSent * 0.18), deliveredRate: 98.1 },
        { label: 'Phase 4', whatsapp: Math.round(waSent * 0.19), email: Math.round(emSent * 0.16), deliveredRate: 98.2 },
        { label: 'Phase 5', whatsapp: Math.round(waSent * 0.17), email: Math.round(emSent * 0.18), deliveredRate: 98.0 },
        { label: 'Phase 6', whatsapp: Math.round(waSent * 0.16), email: Math.round(emSent * 0.16), deliveredRate: 98.3 },
      ],
      recentCampaigns: RECENT_CAMPAIGNS_BASE,
      recentActivities: baseActivities,
      systemStatus: baseSystemStatus,
    };
  }

  // Default: '30d'
  return {
    rangeLabel: 'Last 30 Days · Nov 18 – Dec 17, 2026',
    stats: buildStats({
      students: [18420, 16210],
      whatsapp: [84650, 74820],
      email: [108420, 96340],
      campaigns: [68, 59],
      delivered: [189140, 167280],
      failed: [3930, 3880],
      comparisonLabel: 'vs. prior 30 days',
    }),
    whatsappPerformance: {
      sent: 84650,
      delivered: 83140,
      read: 68920,
      failed: 1510,
    },
    emailPerformance: {
      sent: 108420,
      delivered: 106000,
      opened: 63480,
      bounced: 2420,
    },
    series: [
      { label: 'Nov 18–22', whatsapp: 11840, email: 15120, deliveredRate: 97.6 },
      { label: 'Nov 23–27', whatsapp: 13420, email: 17490, deliveredRate: 97.9 },
      { label: 'Nov 28–Dec 2', whatsapp: 14190, email: 18120, deliveredRate: 98.0 },
      { label: 'Dec 3–7', whatsapp: 13850, email: 17640, deliveredRate: 97.8 },
      { label: 'Dec 8–12', whatsapp: 15420, email: 19840, deliveredRate: 98.2 },
      { label: 'Dec 13–17', whatsapp: 15930, email: 20210, deliveredRate: 98.3 },
    ],
    recentCampaigns: RECENT_CAMPAIGNS_BASE,
    recentActivities: baseActivities,
    systemStatus: baseSystemStatus,
  };
}
