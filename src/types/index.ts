export type ThemeMode = 'light' | 'dark';
export type ThemePreference = 'light' | 'dark' | 'system';

export type AuthScreen =
  | 'login'
  | 'signup'
  | 'verify-signup-otp'
  | 'forgot-password'
  | 'verify-reset-otp'
  | 'reset-password';

export type DateRangePreset = 'today' | '7d' | '30d' | 'month' | 'custom';

export interface CustomDateRange {
  start: string;
  end: string;
}

export interface UserProfile {
  fullName: string;
  username: string;
  email: string;
  mobile: string;
  role: string;
  status: 'Active' | 'Pending' | 'Suspended';
  memberSince: string;
  avatarUrl: string;
}

export interface StatMetric {
  id:
    | 'total-students'
    | 'whatsapp-sent'
    | 'emails-sent'
    | 'total-campaigns'
    | 'delivered-messages'
    | 'failed-messages';
  label: string;
  value: number;
  previousValue: number;
  changePercent: number;
  trend: 'up' | 'down' | 'neutral';
  positiveIsGood: boolean;
  comparisonLabel: string;
}

export interface WhatsAppPerformanceData {
  sent: number;
  delivered: number;
  read: number;
  failed: number;
}

export interface EmailPerformanceData {
  sent: number;
  delivered: number;
  opened: number;
  bounced: number;
}

export interface CampaignTimePoint {
  label: string;
  whatsapp: number;
  email: number;
  deliveredRate: number;
}

export interface RecentCampaignItem {
  id: string;
  name: string;
  channel: 'WhatsApp' | 'Email';
  audience: string;
  sent: number;
  delivered: number;
  failed: number;
  status: 'Completed' | 'Sending' | 'Scheduled' | 'Attention';
  date: string;
}

export interface ActivityLogItem {
  id: string;
  type:
    | 'campaign_created'
    | 'template_synced'
    | 'email_completed'
    | 'failed_detected'
    | 'csv_imported';
  title: string;
  detail: string;
  timestamp: string;
  actor: string;
}

export interface SystemHealthItem {
  id: string;
  service: string;
  statusLabel: 'Connected' | 'Disconnected' | 'Running' | 'Stopped' | 'Active' | 'Inactive';
  healthy: boolean;
  detail: string;
}

export interface DashboardDataset {
  rangeLabel: string;
  stats: StatMetric[];
  whatsappPerformance: WhatsAppPerformanceData;
  emailPerformance: EmailPerformanceData;
  series: CampaignTimePoint[];
  recentCampaigns: RecentCampaignItem[];
  recentActivities: ActivityLogItem[];
  systemStatus: SystemHealthItem[];
}

export type ToastVariant = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: string;
  type: ToastVariant;
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  action?: ToastAction;
  exiting?: boolean;
}

export type ConfirmationModalVariant =
  | 'default'
  | 'warning'
  | 'destructive'
  | 'info';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
}
