import { COURSES_CATALOG } from './coursesCatalog';
import { REAL_ADMISSIONS_RECORDS } from './realAdmissionsData';

export type RecordTone = 'emerald' | 'blue' | 'amber' | 'rose' | 'slate';

export type BulkActionType =
  | 'sendWhatsApp'
  | 'sendEmail'
  | 'export'
  | 'activate'
  | 'deactivate'
  | 'changeStatus'
  | 'retry'
  | 'delete';

export interface StudentDetailsMeta {
  regNo?: string;
  mobile: string;
  secondaryMobile?: string;
  email?: string;
  course: string;
  batch: string;
  city?: string;
  admissionDate?: string;
  leadSource?: string;
  assignedTo?: string;
  notes?: string;
}

export type UserModuleKey =
  | 'dashboard'
  | 'students'
  | 'whatsapp'
  | 'email'
  | 'reports'
  | 'billing'
  | 'monitoring'
  | 'administration';

export interface UserAccountMeta {
  fullName: string;
  username: string;
  email: string;
  mobile: string;
  designation: string;
  department: string;
  accountStatus: 'Active' | 'Locked' | 'Inactive' | 'Pending';
  isLocked: boolean;
  lockReason?: string;
  failedLoginAttempts: number;
  twoFactorEnabled: boolean;
  forcePasswordReset: boolean;
  sessionActive: boolean;
  passwordUpdatedAt: string;
  lastLoginAt: string;
  lastLoginIp: string;
  moduleAccess: Record<UserModuleKey, boolean>;
}

export interface TemplateDetailsMeta {
  language: string;
  subject?: string;
  body: string;
}

export interface CampaignDetailsMeta {
  templateName?: string;
  notes?: string;
}

export interface ModuleRecordRow {
  id: string;
  primary: string;
  secondary: string;
  category: string;
  channelOrScope: string;
  createdBy: string;
  metricValue: number;
  metricDisplay: string;
  status: string;
  statusTone: RecordTone;
  isoDate: string;
  updatedAt: string;
  studentMeta?: StudentDetailsMeta;
  userMeta?: UserAccountMeta;
  templateMeta?: TemplateDetailsMeta;
  campaignMeta?: CampaignDetailsMeta;
}

export interface ModuleFilterConfig {
  showChannelFilter: boolean;
  channelFilterLabel: string;
  showCreatedByFilter: boolean;
  showDateFilter: boolean;
}

export interface ModuleDatasetConfig {
  title: string;
  subtitle: string;
  itemLabel: string;
  columns: {
    primary: string;
    category: string;
    channelOrScope: string;
    createdBy: string;
    metric: string;
    status: string;
    updatedAt: string;
  };
  filterConfig: ModuleFilterConfig;
  bulkActions: BulkActionType[];
  rows: ModuleRecordRow[];
}

const FIRST_NAMES = [
  'Aarav',
  'Ananya',
  'Rohan',
  'Priya',
  'Siddharth',
  'Sneha',
  'Karan',
  'Meera',
  'Vikram',
  'Neha',
  'Aditya',
  'Pooja',
  'Omkar',
  'Tanvi',
  'Pranav',
];

const LAST_NAMES = [
  'Kulkarni',
  'Deshmukh',
  'Patil',
  'Joshi',
  'Sharma',
  'Sawant',
  'Chavan',
  'More',
  'Bhosale',
  'Nair',
];

const OPERATORS = [
  'Aarav Sharma',
  'Sneha Deshmukh',
  'Rohan Patil',
  'Charushila Wankhede',
];

const BATCH_COHORTS = [
  'Morning 9 AM',
  'Afternoon 2 PM',
  'Evening 6 PM',
  'Weekend Batch',
];

const MONTHS = ['Nov', 'Dec'] as const;

function makeDate(offsetDays: number): { isoDate: string; updatedAt: string } {
  const baseDay = 17 - offsetDays;
  if (baseDay >= 1) {
    const dayStr = String(baseDay).padStart(2, '0');
    return {
      isoDate: `2026-12-${dayStr}`,
      updatedAt: `${MONTHS[1]} ${dayStr}, 2026`,
    };
  }
  const novDay = 30 + baseDay;
  const dayStr = String(Math.max(1, novDay)).padStart(2, '0');
  return {
    isoDate: `2026-11-${dayStr}`,
    updatedAt: `${MONTHS[0]} ${dayStr}, 2026`,
  };
}

export function formatIsoDateDisplay(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate || 'Dec 17, 2026';
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const monthIdx = Number(match[2]) - 1;
  const monthLabel = monthNames[monthIdx] ?? match[2];
  return `${monthLabel} ${match[3]}, ${match[1]}`;
}

export function buildStudentsDataset(count: number, subtitle: string): ModuleDatasetConfig {
  const realRows: ModuleRecordRow[] = REAL_ADMISSIONS_RECORDS.slice(0, count).map(
    (item, idx) => {
      const batch = BATCH_COHORTS[idx % BATCH_COHORTS.length];
      return {
        id: item.regNo,
        primary: item.studentName,
        secondary: item.email
          ? `${item.mobile} · ${item.email}`
          : `${item.mobile} · No email`,
        category: item.course,
        channelOrScope: batch,
        createdBy: 'Admissions Desk',
        metricValue: 0,
        metricDisplay: '',
        status: 'Admitted',
        statusTone: 'emerald',
        isoDate: item.admissionDate,
        updatedAt: formatIsoDateDisplay(item.admissionDate),
        studentMeta: {
          regNo: item.regNo,
          mobile: item.mobile,
          email: item.email,
          course: item.course,
          batch,
          city: 'Nashik',
          admissionDate: item.admissionDate,
          leadSource: 'Campus Admission',
          assignedTo: 'Admissions Desk',
        },
      };
    }
  );

  const remainingCount = Math.max(0, count - realRows.length);
  const statuses: Array<{ label: string; tone: RecordTone }> = [
    { label: 'Active', tone: 'emerald' },
    { label: 'Enrolled', tone: 'blue' },
    { label: 'New', tone: 'amber' },
    { label: 'Pending', tone: 'slate' },
  ];

  const generatedRows: ModuleRecordRow[] = Array.from(
    { length: remainingCount },
    (_, idx) => {
      const first = FIRST_NAMES[idx % FIRST_NAMES.length];
      const last = LAST_NAMES[(idx * 3) % LAST_NAMES.length];
      const catalogCourse = COURSES_CATALOG[(idx * 5) % COURSES_CATALOG.length];
      const batch = BATCH_COHORTS[idx % BATCH_COHORTS.length];
      const status = statuses[idx % statuses.length];
      const { isoDate, updatedAt } = makeDate(idx % 28);
      const phoneSuffix = String(1000 + ((idx * 37) % 8999)).padStart(4, '0');
      const mobile = `98230${phoneSuffix}`;
      // Leave ~20% without email so optional email flows are well-represented
      const email =
        idx % 5 === 0
          ? ''
          : `${first.toLowerCase()}.${last.toLowerCase()}${idx + 1}@gmail.com`;

      return {
        id: `STU-${1001 + idx}`,
        primary: `${first} ${last}`,
        secondary: email ? `${mobile} · ${email}` : `${mobile} · No email`,
        category: catalogCourse.name,
        channelOrScope: batch,
        createdBy: OPERATORS[idx % OPERATORS.length],
        metricValue: 0,
        metricDisplay: '',
        status: status.label,
        statusTone: status.tone,
        isoDate,
        updatedAt,
        studentMeta: {
          regNo: `STU-${1001 + idx}`,
          mobile,
          email,
          course: catalogCourse.name,
          batch,
          city: idx % 2 === 0 ? 'Nashik' : 'Pune',
          admissionDate: isoDate,
          leadSource: idx % 2 === 0 ? 'Walk-in Enquiry' : 'Website Enquiry',
          assignedTo: OPERATORS[idx % OPERATORS.length],
        },
      };
    }
  );

  return {
    title: 'Student Directory',
    subtitle,
    itemLabel: 'students',
    columns: {
      primary: 'Student',
      category: 'Course',
      channelOrScope: 'Batch',
      createdBy: 'Added By',
      metric: '',
      status: 'Status',
      updatedAt: 'Date',
    },
    filterConfig: {
      showChannelFilter: true,
      channelFilterLabel: 'Batch',
      showCreatedByFilter: true,
      showDateFilter: true,
    },
    bulkActions: [
      'sendWhatsApp',
      'sendEmail',
      'export',
      'activate',
      'deactivate',
      'delete',
    ],
    rows: [...realRows, ...generatedRows],
  };
}

export function buildImportHistoryDataset(): ModuleDatasetConfig {
  const files = [
    { name: 'Admissions_2026-12-18.csv', format: 'Admissions CSV', course: 'FULL STACK JAVA DEVELOPMENT', rows: 26 },
    { name: 'nashik_winter_enquiries.csv', format: 'Enquiries CSV', course: 'DATA ANALYTICS', rows: 145 },
    { name: 'campus_drive_registrations.csv', format: 'Roster CSV', course: 'FULL STACK PYTHON DEVELOPMENT', rows: 92 },
  ];

  const rows: ModuleRecordRow[] = files.map((item, idx) => {
    const { isoDate, updatedAt } = makeDate(idx * 2);
    return {
      id: `IMP-${301 + idx}`,
      primary: item.name,
      secondary: `Import ID: IMP-${301 + idx} · ${item.rows} imported`,
      category: item.course,
      channelOrScope: item.format,
      createdBy: OPERATORS[idx % OPERATORS.length],
      metricValue: item.rows,
      metricDisplay: `${item.rows} rows`,
      status: 'Completed',
      statusTone: 'emerald',
      isoDate,
      updatedAt,
    };
  });

  return {
    title: 'Import History',
    subtitle: 'Review uploaded Admissions and Enquiries CSV files imported into the student directory.',
    itemLabel: 'imports',
    columns: {
      primary: 'Source File',
      category: 'Course',
      channelOrScope: 'CSV Format',
      createdBy: 'Imported By',
      metric: 'Records',
      status: 'Status',
      updatedAt: 'Imported On',
    },
    filterConfig: {
      showChannelFilter: true,
      channelFilterLabel: 'Format',
      showCreatedByFilter: true,
      showDateFilter: true,
    },
    bulkActions: ['export', 'delete'],
    rows,
  };
}

export function buildCampaignsDataset(
  count: number,
  channelFilter: 'All' | 'WhatsApp' | 'Email',
  subtitle: string,
  scheduledOnly = false
): ModuleDatasetConfig {
  const titles = [
    'Full Stack Java Batch Reminder',
    'Fee Installment Reminder',
    'Campus Placement Drive',
    'Data Analytics Workshop',
    'Weekend Demo Registration',
    'New Batch Schedule Notice',
  ];
  const cohorts = [
    'FULL STACK JAVA DEVELOPMENT',
    'DATA ANALYTICS',
    'FULL STACK PYTHON DEVELOPMENT',
    'DATA SCIENCE',
  ];
  const statuses: Array<{ label: string; tone: RecordTone }> = scheduledOnly
    ? [
        { label: 'Scheduled', tone: 'blue' },
        { label: 'Queued', tone: 'emerald' },
        { label: 'Paused', tone: 'amber' },
      ]
    : [
        { label: 'Completed', tone: 'emerald' },
        { label: 'Sending', tone: 'blue' },
        { label: 'Scheduled', tone: 'slate' },
        { label: 'Paused', tone: 'amber' },
      ];

  const rows: ModuleRecordRow[] = Array.from({ length: count }, (_, idx) => {
    const channel =
      channelFilter === 'All'
        ? idx % 2 === 0
          ? 'WhatsApp'
          : 'Email'
        : channelFilter;
    const recipients = 35 + ((idx * 29) % 420);
    const status = statuses[idx % statuses.length];
    const { isoDate, updatedAt } = makeDate(idx % 26);
    return {
      id: `CMP-${201 + idx}`,
      primary: `${titles[idx % titles.length]} #${idx + 1}`,
      secondary: `Campaign ID: CMP-${201 + idx}`,
      category: cohorts[idx % cohorts.length],
      channelOrScope: channel,
      createdBy: OPERATORS[idx % OPERATORS.length],
      metricValue: recipients,
      metricDisplay: recipients.toLocaleString('en-US'),
      status: status.label,
      statusTone: status.tone,
      isoDate,
      updatedAt,
    };
  });

  return {
    title: scheduledOnly ? 'Scheduled Campaigns' : 'Campaigns Directory',
    subtitle,
    itemLabel: 'campaigns',
    columns: {
      primary: 'Campaign',
      category: 'Course / Audience',
      channelOrScope: 'Channel',
      createdBy: 'Created By',
      metric: 'Recipients',
      status: 'Status',
      updatedAt: 'Dispatch Date',
    },
    filterConfig: {
      showChannelFilter: channelFilter === 'All',
      channelFilterLabel: 'Channel',
      showCreatedByFilter: true,
      showDateFilter: true,
    },
    bulkActions: ['export', 'activate', 'deactivate', 'changeStatus', 'delete'],
    rows,
  };
}

export function buildTemplatesDataset(
  count: number,
  channelLabel: 'WhatsApp' | 'Email',
  subtitle: string
): ModuleDatasetConfig {
  const names = [
    'admission_welcome_v2',
    'fee_reminder_final',
    'webinar_seat_confirm',
    'placement_drive_invite',
    'syllabus_brochure_dl',
    'holiday_schedule_notice',
  ];
  const categories = ['Utility', 'Marketing', 'Academic Notice'];
  const languages = ['en_IN', 'en_US', 'hi_IN'];
  const statuses: Array<{ label: string; tone: RecordTone }> = [
    { label: 'Approved', tone: 'emerald' },
    { label: 'In Review', tone: 'blue' },
    { label: 'Pending', tone: 'amber' },
    { label: 'Rejected', tone: 'rose' },
  ];

  const rows: ModuleRecordRow[] = Array.from({ length: count }, (_, idx) => {
    const status = statuses[idx % statuses.length];
    const usages = 12 + ((idx * 19) % 140);
    const { isoDate, updatedAt } = makeDate(idx % 22);
    return {
      id: `TPL-${301 + idx}`,
      primary: `${names[idx % names.length]}_${idx + 1}`,
      secondary: `${channelLabel} Template · ${languages[idx % languages.length]}`,
      category: categories[idx % categories.length],
      channelOrScope: channelLabel,
      createdBy: OPERATORS[idx % OPERATORS.length],
      metricValue: usages,
      metricDisplay: `${usages} runs`,
      status: status.label,
      statusTone: status.tone,
      isoDate,
      updatedAt,
    };
  });

  return {
    title: `${channelLabel} Templates`,
    subtitle,
    itemLabel: 'templates',
    columns: {
      primary: 'Template Name',
      category: 'Category',
      channelOrScope: 'Channel',
      createdBy: 'Author',
      metric: 'Campaign Uses',
      status: 'Approval',
      updatedAt: 'Synced On',
    },
    filterConfig: {
      showChannelFilter: false,
      channelFilterLabel: 'Channel',
      showCreatedByFilter: true,
      showDateFilter: true,
    },
    bulkActions: ['export', 'activate', 'deactivate', 'delete'],
    rows,
  };
}

function buildReportsDataset(
  count: number,
  title: string,
  subtitle: string
): ModuleDatasetConfig {
  const reportNames = [
    'Course Outreach Attribution',
    'WhatsApp Read Rate Audit',
    'Email Deliverability Digest',
    'Student Enquiry Conversion Summary',
  ];
  const statuses: Array<{ label: string; tone: RecordTone }> = [
    { label: 'Ready', tone: 'emerald' },
    { label: 'Scheduled', tone: 'blue' },
    { label: 'Archived', tone: 'slate' },
  ];

  const rows: ModuleRecordRow[] = Array.from({ length: count }, (_, idx) => {
    const status = statuses[idx % statuses.length];
    const value = 48 + ((idx * 17) % 320);
    const { isoDate, updatedAt } = makeDate(idx % 28);
    const course = COURSES_CATALOG[(idx * 7) % COURSES_CATALOG.length].name;
    return {
      id: `RPT-${501 + idx}`,
      primary: `${reportNames[idx % reportNames.length]} (${2026 - (idx % 2)} Q${(idx % 4) + 1})`,
      secondary: `Report ID: RPT-${501 + idx} · Summary`,
      category: course,
      channelOrScope:
        idx % 3 === 0 ? 'All Channels' : idx % 3 === 1 ? 'WhatsApp' : 'Email',
      createdBy: OPERATORS[idx % OPERATORS.length],
      metricValue: value,
      metricDisplay: `${value} leads`,
      status: status.label,
      statusTone: status.tone,
      isoDate,
      updatedAt,
    };
  });

  return {
    title,
    subtitle,
    itemLabel: 'reports',
    columns: {
      primary: 'Report Name',
      category: 'Course',
      channelOrScope: 'Channel',
      createdBy: 'Prepared By',
      metric: 'Conversions',
      status: 'Status',
      updatedAt: 'Generated',
    },
    filterConfig: {
      showChannelFilter: true,
      channelFilterLabel: 'Channel',
      showCreatedByFilter: true,
      showDateFilter: true,
    },
    bulkActions: ['export', 'delete'],
    rows,
  };
}

export function buildUsersDataset(
  count: number,
  subtitle: string
): ModuleDatasetConfig {
  const designations = [
    'Super Admin',
    'Campaign Manager',
    'Counselor',
    'Admissions Lead',
  ];
  const departments = ['Admissions', 'Digital Outreach', 'Counseling', 'Placement Cell'];
  const statuses: Array<{ label: 'Active' | 'Pending' | 'Inactive' | 'Locked'; tone: RecordTone }> = [
    { label: 'Active', tone: 'emerald' },
    { label: 'Active', tone: 'emerald' },
    { label: 'Pending', tone: 'amber' },
    { label: 'Locked', tone: 'rose' },
    { label: 'Inactive', tone: 'slate' },
  ];

  const usedUsernames = new Set<string>();

  const rows: ModuleRecordRow[] = Array.from({ length: count }, (_, idx) => {
    const first = idx === 0 ? 'Aarav' : FIRST_NAMES[(idx + 2) % FIRST_NAMES.length];
    const last = idx === 0 ? 'Sharma' : LAST_NAMES[(idx * 7) % LAST_NAMES.length];
    const fullName = `${first} ${last}`;
    let baseUsername = `${first.toLowerCase()}.${last.toLowerCase()}`;
    if (usedUsernames.has(baseUsername)) {
      baseUsername = `${baseUsername}${idx + 1}`;
    }
    usedUsernames.add(baseUsername);

    const email = `${baseUsername}@tts.net.in`;
    const mobile = `98231${String(10400 + idx * 137).slice(-5)}`;
    const designation = idx === 0 ? 'Super Admin' : designations[idx % designations.length];
    const department = departments[idx % departments.length];
    const status = idx === 0 ? statuses[0] : statuses[idx % statuses.length];
    const isLocked = status.label === 'Locked';
    const campaignsManaged = 2 + ((idx * 5) % 34);
    const { isoDate, updatedAt } = makeDate(idx % 24);
    const isAdmin = designation === 'Super Admin';
    const isManager = designation === 'Campaign Manager';

    const moduleAccess: Record<UserModuleKey, boolean> = {
      dashboard: true,
      students: true,
      whatsapp: isAdmin || isManager || designation === 'Counselor' || designation === 'Admissions Lead',
      email: isAdmin || isManager || designation === 'Admissions Lead',
      reports: isAdmin || isManager,
      billing: isAdmin || isManager,
      monitoring: isAdmin,
      administration: isAdmin,
    };

    return {
      id: `USR-${101 + idx}`,
      primary: fullName,
      secondary: `@${baseUsername} · ${email}`,
      category: designation,
      channelOrScope: department,
      createdBy: 'Aarav Sharma',
      metricValue: campaignsManaged,
      metricDisplay: `${campaignsManaged} runs`,
      status: status.label,
      statusTone: status.tone,
      isoDate,
      updatedAt,
      userMeta: {
        fullName,
        username: baseUsername,
        email,
        mobile,
        designation,
        department,
        accountStatus: status.label,
        isLocked,
        lockReason: isLocked ? 'Exceeded 5 failed login attempts' : undefined,
        failedLoginAttempts: isLocked ? 5 : idx % 2,
        twoFactorEnabled: isAdmin || idx % 3 === 0,
        forcePasswordReset: status.label === 'Pending',
        sessionActive: status.label === 'Active',
        passwordUpdatedAt: updatedAt,
        lastLoginAt: status.label === 'Pending' ? 'Never logged in' : `${updatedAt}, 10:${String(15 + (idx % 40)).padStart(2, '0')} AM`,
        lastLoginIp: `103.42.${12 + (idx % 8)}.${40 + idx}`,
        moduleAccess,
      },
    };
  });

  return {
    title: 'Operator Directory',
    subtitle,
    itemLabel: 'users',
    columns: {
      primary: 'Operator & Username',
      category: 'Designation',
      channelOrScope: 'Department',
      createdBy: 'Added By',
      metric: 'Campaigns',
      status: 'Account Status',
      updatedAt: 'Last Active',
    },
    filterConfig: {
      showChannelFilter: true,
      channelFilterLabel: 'Department',
      showCreatedByFilter: false,
      showDateFilter: true,
    },
    bulkActions: ['export', 'activate', 'deactivate', 'delete'],
    rows,
  };
}

export function buildChannelLogsDataset(
  count: number,
  channel: 'WhatsApp' | 'Email',
  subtitle: string
): ModuleDatasetConfig {
  const waTemplates = [
    'fee_reminder_final_en_IN',
    'admission_welcome_v2_en_IN',
    'placement_drive_invite_en_IN',
    'batch_schedule_update_en_IN',
  ];
  const emailTemplates = [
    'placement_drive_newsletter_v2',
    'batch_orientation_welcome',
    'scholarship_cutoff_alert',
    'fee_receipt_confirmation',
  ];
  const statuses: Array<{ label: string; tone: RecordTone }> =
    channel === 'WhatsApp'
      ? [
          { label: 'Delivered', tone: 'emerald' },
          { label: 'Read', tone: 'blue' },
          { label: 'Sent', tone: 'slate' },
          { label: 'Failed', tone: 'rose' },
        ]
      : [
          { label: 'Delivered', tone: 'emerald' },
          { label: 'Opened', tone: 'blue' },
          { label: 'Bounced', tone: 'amber' },
          { label: 'Failed', tone: 'rose' },
        ];

  const rows: ModuleRecordRow[] = Array.from({ length: count }, (_, idx) => {
    const admission = REAL_ADMISSIONS_RECORDS[idx % REAL_ADMISSIONS_RECORDS.length];
    const hasRealEmail = admission.email && admission.email.includes('@');
    const studentName = admission.studentName;
    const contact =
      channel === 'WhatsApp'
        ? admission.mobile
        : hasRealEmail
        ? admission.email
        : `${admission.studentName.split(' ')[0].toLowerCase()}${idx + 1}@gmail.com`;
    const templateList = channel === 'WhatsApp' ? waTemplates : emailTemplates;
    const templateName = templateList[idx % templateList.length];
    const status = statuses[idx % statuses.length];
    const latencyMs = channel === 'WhatsApp' ? 210 + ((idx * 47) % 480) : 340 + ((idx * 63) % 690);
    const { isoDate, updatedAt } = makeDate(idx % 18);

    return {
      id: `${channel === 'WhatsApp' ? 'WLOG' : 'ELOG'}-${1001 + idx}`,
      primary: `${studentName}`,
      secondary: `${contact} · ${templateName}`,
      category: admission.course,
      channelOrScope: status.label === 'Failed' || status.label === 'Bounced'
        ? `${channel} Error`
        : BATCH_COHORTS[idx % BATCH_COHORTS.length],
      createdBy: OPERATORS[idx % OPERATORS.length],
      metricValue: latencyMs,
      metricDisplay: `${latencyMs} ms`,
      status: status.label,
      statusTone: status.tone,
      isoDate,
      updatedAt,
    };
  });

  return {
    title: `${channel} Delivery Logs`,
    subtitle,
    itemLabel: `${channel.toLowerCase()} logs`,
    columns: {
      primary: 'Student & Template',
      category: 'Course',
      channelOrScope: 'Batch / Error',
      createdBy: 'Sent By',
      metric: 'Latency',
      status: 'Status',
      updatedAt: 'Logged On',
    },
    filterConfig: {
      showChannelFilter: false,
      channelFilterLabel: 'Channel',
      showCreatedByFilter: true,
      showDateFilter: true,
    },
    bulkActions: ['export', 'retry', 'delete'],
    rows,
  };
}

export function buildSystemLogsDataset(
  count: number,
  subtitle: string
): ModuleDatasetConfig {
  const events = [
    {
      title: 'WhatsApp Cloud API Dispatch',
      detail: 'Batch delivery completed via Meta Graph API',
      source: 'WhatsApp Gateway',
      status: 'Completed',
      tone: 'emerald' as RecordTone,
    },
    {
      title: 'SMTP Mail Relay Handshake',
      detail: 'TLS session verified on smtp.tts.net.in:587',
      source: 'Email SMTP',
      status: 'Healthy',
      tone: 'emerald' as RecordTone,
    },
    {
      title: 'MySQL Student Sync',
      detail: 'Spring Boot JPA repository synchronized student records',
      source: 'MySQL DB',
      status: 'Completed',
      tone: 'blue' as RecordTone,
    },
    {
      title: 'Gateway Timeout Warning',
      detail: 'Retrying 2 failed recipient numbers on backoff schedule',
      source: 'WhatsApp Gateway',
      status: 'Warning',
      tone: 'amber' as RecordTone,
    },
    {
      title: 'SMTP Soft Bounce Detected',
      detail: 'Recipient mailbox temporarily unavailable',
      source: 'Email SMTP',
      status: 'Failed',
      tone: 'rose' as RecordTone,
    },
  ];

  const rows: ModuleRecordRow[] = Array.from({ length: count }, (_, idx) => {
    const evt = events[idx % events.length];
    const latencyMs = 45 + ((idx * 37) % 420);
    const { isoDate, updatedAt } = makeDate(idx % 16);
    return {
      id: `SYS-${2001 + idx}`,
      primary: evt.title,
      secondary: `${evt.detail} · ID: SYS-${2001 + idx}`,
      category: evt.source,
      channelOrScope: idx % 2 === 0 ? 'Spring Boot API' : 'Worker Queue',
      createdBy: idx % 3 === 0 ? 'System Monitor' : OPERATORS[idx % OPERATORS.length],
      metricValue: latencyMs,
      metricDisplay: `${latencyMs} ms`,
      status: evt.status,
      statusTone: evt.tone,
      isoDate,
      updatedAt,
    };
  });

  return {
    title: 'System & Error Logs',
    subtitle,
    itemLabel: 'system logs',
    columns: {
      primary: 'Event',
      category: 'Service',
      channelOrScope: 'Component',
      createdBy: 'Triggered By',
      metric: 'Response',
      status: 'Status',
      updatedAt: 'Logged On',
    },
    filterConfig: {
      showChannelFilter: true,
      channelFilterLabel: 'Component',
      showCreatedByFilter: false,
      showDateFilter: true,
    },
    bulkActions: ['export', 'retry', 'delete'],
    rows,
  };
}

export function resolveModuleDataset(routeId: string): ModuleDatasetConfig | null {
  if (routeId === 'students-all') {
    return buildStudentsDataset(
      60,
      'Filter by course, batch, or status and select students for WhatsApp or Email outreach.'
    );
  }
  if (routeId === 'students-import') {
    return buildImportHistoryDataset();
  }

  if (routeId === 'whatsapp-campaigns') {
    return buildCampaignsDataset(
      24,
      'WhatsApp',
      'Sent, active, and scheduled WhatsApp student outreach campaigns.'
    );
  }

  if (routeId === 'email-campaigns') {
    return buildCampaignsDataset(
      22,
      'Email',
      'Sent, active, and scheduled email student outreach campaigns.'
    );
  }

  if (routeId === 'whatsapp-templates') {
    return buildTemplatesDataset(
      18,
      'WhatsApp',
      'Reusable WhatsApp message templates for batch reminders and admissions.'
    );
  }

  if (routeId === 'email-templates') {
    return buildTemplatesDataset(
      16,
      'Email',
      'Reusable institutional HTML email templates across courses and batches.'
    );
  }

  if (routeId === 'whatsapp-logs') {
    return buildChannelLogsDataset(
      28,
      'WhatsApp',
      'Track delivery, read, and failed WhatsApp dispatch logs per student.'
    );
  }

  if (routeId === 'email-logs') {
    return buildChannelLogsDataset(
      24,
      'Email',
      'Track delivered, opened, bounced, and failed email logs per student.'
    );
  }

  if (routeId === 'monitoring-logs') {
    return buildSystemLogsDataset(
      22,
      'Inspect backend API, database, gateway, and failed dispatch logs.'
    );
  }

  if (routeId === 'reports-whatsapp') {
    return buildReportsDataset(
      16,
      'WhatsApp Outreach Reports',
      'Delivery rate summaries, template engagement, and student reach.'
    );
  }

  if (routeId === 'reports-email') {
    return buildReportsDataset(
      16,
      'Email Outreach Reports',
      'Open rates, click engagement, and course email summaries.'
    );
  }

  if (routeId === 'admin-users') {
    return buildUsersDataset(
      16,
      'TechnoKraft staff operator accounts, departments, and recent activity.'
    );
  }

  return null;
}
