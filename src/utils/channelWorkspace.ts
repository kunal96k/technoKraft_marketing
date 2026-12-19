import type { ModuleRecordRow } from './moduleRecords';

export type OutreachChannel = 'WhatsApp' | 'Email';

export interface ChannelTemplatePreset {
  id: string;
  name: string;
  category: string;
  subject?: string;
  body: string;
}

export const WHATSAPP_COMPOSER_TEMPLATES: ChannelTemplatePreset[] = [
  {
    id: 'custom',
    name: 'Custom WhatsApp Message',
    category: 'Custom',
    body: 'Hello {{student_name}}, warm greetings from TechnoKraft Training & Solution. Here is an important update regarding your {{course}} ({{batch}}) program.',
  },
  {
    id: 'fee_reminder_final_en_IN',
    name: 'fee_reminder_final_en_IN',
    category: 'Utility',
    body: 'Hi {{student_name}}, this is a friendly reminder for your {{course}} fee installment due this week. Contact our office for assistance.',
  },
  {
    id: 'admission_welcome_v2_en_IN',
    name: 'admission_welcome_v2_en_IN',
    category: 'Onboarding',
    body: 'Welcome to TechnoKraft, {{student_name}}! Your seat for {{course}} ({{batch}}) is confirmed. Class schedule will be shared shortly.',
  },
  {
    id: 'placement_drive_invite_en_IN',
    name: 'placement_drive_invite_en_IN',
    category: 'Placement',
    body: 'Hello {{student_name}}, upcoming campus placement drive registrations are now open for {{course}} students. Confirm your attendance before Friday.',
  },
];

export const EMAIL_COMPOSER_TEMPLATES: ChannelTemplatePreset[] = [
  {
    id: 'custom',
    name: 'Custom Email Message',
    category: 'Custom',
    subject: 'Update from TechnoKraft Training & Solution',
    body: 'Dear {{student_name}},\n\nPlease find the latest update for your {{course}} ({{batch}}) program at TechnoKraft Training & Solution.\n\nRegards,\nTechnoKraft Team',
  },
  {
    id: 'placement_drive_newsletter_v2',
    name: 'placement_drive_newsletter_v2',
    category: 'Placement',
    subject: 'Placement Readiness & Drive Schedule — {{course}}',
    body: 'Dear {{student_name}},\n\nWe invite {{course}} students to the upcoming Placement Readiness Workshop and mock technical interviews.\n\nPlease keep your updated resume ready.\n\nBest regards,\nTechnoKraft Placement Cell',
  },
  {
    id: 'batch_orientation_welcome',
    name: 'batch_orientation_welcome',
    category: 'Onboarding',
    subject: 'Welcome to TechnoKraft — {{course}} Orientation',
    body: 'Dear {{student_name}},\n\nWelcome to {{course}} ({{batch}}) at TechnoKraft Training & Solution. Your lab schedule and syllabus calendar are ready.\n\nWarm regards,\nAcademic Admissions Team',
  },
  {
    id: 'scholarship_cutoff_alert',
    name: 'scholarship_cutoff_alert',
    category: 'Admissions',
    subject: 'Fee & Scholarship Notice — {{course}}',
    body: 'Dear {{student_name}},\n\nHere is an important administrative update regarding your {{course}} registration.\n\nRegards,\nTechnoKraft Administration',
  },
];

export function extractStudentContactDetail(
  student: ModuleRecordRow,
  channel: OutreachChannel
): string {
  if (student.studentMeta) {
    if (channel === 'WhatsApp') {
      return student.studentMeta.mobile || 'No mobile';
    }
    return student.studentMeta.email || 'No email';
  }
  const parts = student.secondary.split('·').map((part) => part.trim());
  if (channel === 'WhatsApp') {
    return parts.find((p) => /\d{7,}/.test(p)) || parts[0] || 'No mobile';
  }
  return parts.find((p) => p.includes('@')) || 'No email';
}

export function isStudentEligibleForChannel(
  student: ModuleRecordRow,
  channel: OutreachChannel
): boolean {
  if (student.status === 'Paused' || student.status === 'Inactive') {
    return false;
  }
  const contact = extractStudentContactDetail(student, channel);
  if (channel === 'WhatsApp') {
    return contact.replace(/\D/g, '').length >= 10;
  }
  return contact.includes('@');
}

export function filterStudentsForComposer(options: {
  students: ModuleRecordRow[];
  channel: OutreachChannel;
  query: string;
  courseFilter: string;
  batchFilter: string;
  statusFilter: string;
  onlyReachable?: boolean;
}): ModuleRecordRow[] {
  const q = options.query.trim().toLowerCase();
  const batchQuery = options.batchFilter.trim().toLowerCase();

  return options.students.filter((student) => {
    if (
      options.onlyReachable &&
      !isStudentEligibleForChannel(student, options.channel)
    ) {
      return false;
    }

    if (
      options.courseFilter !== 'ALL' &&
      !student.category.toLowerCase().includes(options.courseFilter.toLowerCase())
    ) {
      return false;
    }

    if (
      batchQuery &&
      batchQuery !== 'all' &&
      !student.channelOrScope.toLowerCase().includes(batchQuery)
    ) {
      return false;
    }

    if (
      options.statusFilter !== 'ALL' &&
      student.status !== options.statusFilter
    ) {
      return false;
    }

    if (q) {
      const haystack = `${student.id} ${student.primary} ${student.secondary} ${student.category} ${student.channelOrScope}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function renderPersonalizedPreview(
  templateText: string,
  student?: ModuleRecordRow
): string {
  const name = student?.primary ?? 'Student Name';
  const course = student?.category ?? 'Course Name';
  const batch = student?.channelOrScope ?? 'Batch Name';
  const studentId = student?.id ?? 'REG-001';

  return templateText
    .replaceAll('{{student_name}}', name)
    .replaceAll('{{course}}', course)
    .replaceAll('{{batch}}', batch)
    .replaceAll('{{student_id}}', studentId);
}

export function summarizeRecipientAudience(
  recipients: ModuleRecordRow[]
): string {
  if (recipients.length === 0) return '0 Students';
  if (recipients.length === 1) {
    return `${recipients[0].primary} (${recipients[0].category})`;
  }
  const uniqueCourses = Array.from(
    new Set(recipients.map((student) => student.category))
  );
  if (uniqueCourses.length === 1) {
    return `${uniqueCourses[0]} (${recipients.length} selected)`;
  }
  return `${recipients.length} Selected Students (${uniqueCourses.length} courses)`;
}

export function createDispatchedCampaignRow(input: {
  channel: OutreachChannel;
  campaignName: string;
  templateName: string;
  recipients: ModuleRecordRow[];
  scheduleMode: 'now' | 'later';
  scheduledDateTime?: string;
  createdBy: string;
  sequenceNumber: number;
}): ModuleRecordRow {
  const count = input.recipients.length;
  const isoDate =
    input.scheduleMode === 'later' && input.scheduledDateTime
      ? input.scheduledDateTime.slice(0, 10)
      : '2026-12-17';

  const status = input.scheduleMode === 'later' ? 'Scheduled' : 'Completed';
  const statusTone = input.scheduleMode === 'later' ? 'slate' : 'emerald';

  return {
    id: `CMP-${input.sequenceNumber}`,
    primary: input.campaignName.trim(),
    secondary: `Campaign ID: CMP-${input.sequenceNumber} · ${input.templateName}`,
    category: summarizeRecipientAudience(input.recipients),
    channelOrScope: input.channel,
    createdBy: input.createdBy,
    metricValue: count,
    metricDisplay: count.toLocaleString('en-US'),
    status,
    statusTone,
    isoDate,
    updatedAt: isoDate === '2026-12-17' ? 'Dec 17, 2026' : isoDate,
  };
}

export interface ChannelDashboardMetrics {
  reachableStudents: number;
  totalCampaigns: number;
  completedCampaigns: number;
  scheduledCampaigns: number;
  totalMessagesSent: number;
  deliveredMessages: number;
  engagedMessages: number;
  failedMessages: number;
  deliveryRatePct: number;
  engagementRatePct: number;
  approvedTemplates: number;
  recentDispatches: ModuleRecordRow[];
}

export function computeChannelDashboardMetrics(
  channel: OutreachChannel,
  campaigns: ModuleRecordRow[],
  students: ModuleRecordRow[],
  templates: ModuleRecordRow[]
): ChannelDashboardMetrics {
  const reachableStudents = students.filter((s) =>
    isStudentEligibleForChannel(s, channel)
  ).length;

  const totalCampaigns = campaigns.length;
  const completedCampaigns = campaigns.filter(
    (c) => c.status === 'Completed' || c.status === 'Sending'
  ).length;
  const scheduledCampaigns = campaigns.filter(
    (c) => c.status === 'Scheduled'
  ).length;

  const sentCampaigns = campaigns.filter((c) => c.status !== 'Scheduled');
  const totalMessagesSent = sentCampaigns.reduce(
    (sum, row) => sum + row.metricValue,
    0
  );

  const deliveryRatio = channel === 'WhatsApp' ? 0.974 : 0.962;
  const engagementRatio = channel === 'WhatsApp' ? 0.846 : 0.618;
  const deliveredMessages = Math.round(totalMessagesSent * deliveryRatio);
  const engagedMessages = Math.round(deliveredMessages * engagementRatio);
  const failedMessages = Math.max(0, totalMessagesSent - deliveredMessages);

  const deliveryRatePct =
    totalMessagesSent > 0
      ? Number(((deliveredMessages / totalMessagesSent) * 100).toFixed(1))
      : 0;
  const engagementRatePct =
    deliveredMessages > 0
      ? Number(((engagedMessages / deliveredMessages) * 100).toFixed(1))
      : 0;

  const approvedTemplates = templates.filter(
    (t) => t.status === 'Approved'
  ).length;

  return {
    reachableStudents,
    totalCampaigns,
    completedCampaigns,
    scheduledCampaigns,
    totalMessagesSent,
    deliveredMessages,
    engagedMessages,
    failedMessages,
    deliveryRatePct,
    engagementRatePct,
    approvedTemplates,
    recentDispatches: campaigns.slice(0, 5),
  };
}

export function createDeliveryLogRowsFromDispatch(input: {
  channel: OutreachChannel;
  campaignId: string;
  campaignName: string;
  templateName: string;
  recipients: ModuleRecordRow[];
  scheduleMode: 'now' | 'later';
  scheduledDateTime?: string;
  createdBy: string;
  sequenceStart: number;
}): ModuleRecordRow[] {
  const isoDate =
    input.scheduleMode === 'later' && input.scheduledDateTime
      ? input.scheduledDateTime.slice(0, 10)
      : '2026-12-18';
  const updatedAt = isoDate === '2026-12-18' ? 'Dec 18, 2026' : isoDate;
  const prefix = input.channel === 'WhatsApp' ? 'WLOG' : 'ELOG';

  return input.recipients.map((student, idx) => {
    const contact = extractStudentContactDetail(student, input.channel);
    const hasMissingContact =
      input.channel === 'WhatsApp'
        ? contact.replace(/\D/g, '').length < 10
        : !contact.includes('@');

    const status =
      input.scheduleMode === 'later'
        ? 'Scheduled'
        : hasMissingContact
        ? 'Failed'
        : 'Delivered';
    const statusTone =
      status === 'Delivered'
        ? 'emerald'
        : status === 'Failed'
        ? 'rose'
        : 'slate';
    const latencyMs = input.channel === 'WhatsApp' ? 230 + ((idx * 29) % 190) : 360 + ((idx * 41) % 240);

    return {
      id: `${prefix}-${input.sequenceStart + idx}`,
      primary: student.primary,
      secondary: `${contact} · ${input.templateName} · ${input.campaignName.trim()}`,
      category: student.category,
      channelOrScope:
        status === 'Failed'
          ? `${input.channel} Contact Missing`
          : student.channelOrScope,
      createdBy: input.createdBy,
      metricValue: latencyMs,
      metricDisplay: input.scheduleMode === 'later' ? 'Queued' : `${latencyMs} ms`,
      status,
      statusTone,
      isoDate,
      updatedAt,
    };
  });
}

export function createSystemLogRowFromDispatch(input: {
  channel: OutreachChannel;
  campaignId: string;
  campaignName: string;
  recipientCount: number;
  scheduleMode: 'now' | 'later';
  createdBy: string;
  sequenceNumber: number;
}): ModuleRecordRow {
  const source = input.channel === 'WhatsApp' ? 'WhatsApp Gateway' : 'Email SMTP';
  const status = input.scheduleMode === 'later' ? 'Completed' : 'Completed';
  const latencyMs = input.channel === 'WhatsApp' ? 142 : 218;

  return {
    id: `SYS-${input.sequenceNumber}`,
    primary:
      input.scheduleMode === 'later'
        ? `${input.channel} Campaign Scheduled`
        : `${input.channel} Batch Dispatch`,
    secondary: `${input.campaignName.trim()} (${input.recipientCount} recipients) · ${input.campaignId}`,
    category: source,
    channelOrScope: 'Spring Boot API',
    createdBy: input.createdBy,
    metricValue: latencyMs,
    metricDisplay: `${latencyMs} ms`,
    status,
    statusTone: input.scheduleMode === 'later' ? 'blue' : 'emerald',
    isoDate: '2026-12-18',
    updatedAt: 'Dec 18, 2026',
  };
}

