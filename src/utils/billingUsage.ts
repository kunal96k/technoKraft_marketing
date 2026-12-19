import type { ModuleRecordRow } from './moduleRecords';
import type { OutreachChannel } from './channelWorkspace';

export type BillingBasis = 'requests_sent' | 'delivered_only';

export interface MarketRatePreset {
  id: string;
  label: string;
  rate: number;
  note: string;
}

// Current standard Indian API market rates (INR per API request)
export const DEFAULT_API_RATE_INR: Record<OutreachChannel, number> = {
  WhatsApp: 0.78,
  Email: 0.05,
};

export const MARKET_RATE_PRESETS: Record<OutreachChannel, MarketRatePreset[]> = {
  WhatsApp: [
    {
      id: 'wa-marketing',
      label: 'Market Default (Marketing)',
      rate: 0.78,
      note: 'Standard Meta India marketing conversation rate',
    },
    {
      id: 'wa-utility',
      label: 'Utility / Fee Reminder',
      rate: 0.12,
      note: 'Meta India utility notification rate',
    },
    {
      id: 'wa-auth',
      label: 'Authentication / OTP',
      rate: 0.11,
      note: 'Meta India authentication template rate',
    },
  ],
  Email: [
    {
      id: 'email-standard',
      label: 'Market Default (SMTP API)',
      rate: 0.05,
      note: 'Standard transactional SMTP / API relay rate',
    },
    {
      id: 'email-dedicated',
      label: 'Dedicated IP Bulk',
      rate: 0.08,
      note: 'High-deliverability dedicated IP email relay',
    },
    {
      id: 'email-volume',
      label: 'High-Volume Plan',
      rate: 0.03,
      note: 'Discounted bulk institutional mail plan',
    },
  ],
};

export interface BillingDatePreset {
  id: '7d' | '30d' | 'month' | 'all';
  label: string;
  fromDate: string;
  toDate: string;
}

export const BILLING_DATE_PRESETS: BillingDatePreset[] = [
  { id: '7d', label: 'Last 7 Days', fromDate: '2026-12-11', toDate: '2026-12-18' },
  { id: '30d', label: 'Last 30 Days', fromDate: '2026-11-18', toDate: '2026-12-18' },
  { id: 'month', label: 'This Month', fromDate: '2026-12-01', toDate: '2026-12-18' },
  { id: 'all', label: 'All Dates', fromDate: '', toDate: '' },
];

export interface BillingLineItem {
  id: string;
  campaignName: string;
  referenceText: string;
  courseAudience: string;
  createdBy: string;
  isoDate: string;
  updatedAt: string;
  status: string;
  requestsSent: number;
  deliveredRequests: number;
  failedRequests: number;
  billableRequests: number;
  unitCost: number;
  lineCost: number;
}

export interface ChannelBillingSummary {
  channel: OutreachChannel;
  fromDate: string;
  toDate: string;
  unitCost: number;
  defaultUnitCost: number;
  isCustomRate: boolean;
  billingBasis: BillingBasis;
  campaignCount: number;
  totalRequestsSent: number;
  deliveredRequests: number;
  failedRequests: number;
  billableRequests: number;
  totalCost: number;
  deliveredCost: number;
  lineItems: BillingLineItem[];
}

const STORAGE_KEYS: Record<OutreachChannel, string> = {
  WhatsApp: 'tk_billing_rate_whatsapp_v1',
  Email: 'tk_billing_rate_email_v1',
};

export function sanitizeUnitCost(rawValue: number | string, fallback: number): number {
  const parsed = typeof rawValue === 'number' ? rawValue : Number(rawValue);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return fallback;
  }
  return Number(parsed.toFixed(4));
}

export function loadSavedUnitCost(channel: OutreachChannel): number {
  const fallback = DEFAULT_API_RATE_INR[channel];
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[channel]);
    if (raw === null) return fallback;
    return sanitizeUnitCost(raw, fallback);
  } catch {
    return fallback;
  }
}

export function saveUnitCost(channel: OutreachChannel, rate: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS[channel], String(rate));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function formatInrCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatRateInr(rate: number): string {
  const decimals = rate > 0 && rate < 0.1 ? 3 : 2;
  return `₹${rate.toFixed(decimals)}`;
}

export function computeChannelBillingSummary(options: {
  channel: OutreachChannel;
  campaigns: ModuleRecordRow[];
  fromDate: string;
  toDate: string;
  unitCost: number;
  billingBasis?: BillingBasis;
  searchQuery?: string;
}): ChannelBillingSummary {
  const defaultUnitCost = DEFAULT_API_RATE_INR[options.channel];
  const unitCost = sanitizeUnitCost(options.unitCost, defaultUnitCost);
  const billingBasis = options.billingBasis ?? 'requests_sent';
  const query = (options.searchQuery ?? '').trim().toLowerCase();
  const deliveryRatio = options.channel === 'WhatsApp' ? 0.974 : 0.962;

  const billableCampaigns = options.campaigns.filter((row) => {
    // Only count campaigns that actually dispatched requests (exclude future Scheduled or Paused)
    if (row.status === 'Scheduled' || row.status === 'Paused') {
      return false;
    }
    if (options.fromDate && row.isoDate < options.fromDate) {
      return false;
    }
    if (options.toDate && row.isoDate > options.toDate) {
      return false;
    }
    if (query) {
      const haystack = `${row.id} ${row.primary} ${row.secondary} ${row.category} ${row.createdBy}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const lineItems: BillingLineItem[] = billableCampaigns
    .map((row) => {
      const requestsSent = Math.max(0, row.metricValue);
      const deliveredRequests = Math.min(
        requestsSent,
        Math.max(0, Math.round(requestsSent * deliveryRatio))
      );
      const failedRequests = Math.max(0, requestsSent - deliveredRequests);
      const billableRequests =
        billingBasis === 'delivered_only' ? deliveredRequests : requestsSent;
      const lineCost = Number((billableRequests * unitCost).toFixed(2));

      return {
        id: row.id,
        campaignName: row.primary,
        referenceText: row.secondary,
        courseAudience: row.category,
        createdBy: row.createdBy,
        isoDate: row.isoDate,
        updatedAt: row.updatedAt,
        status: row.status,
        requestsSent,
        deliveredRequests,
        failedRequests,
        billableRequests,
        unitCost,
        lineCost,
      };
    })
    .sort((a, b) => b.isoDate.localeCompare(a.isoDate));

  const totalRequestsSent = lineItems.reduce((sum, item) => sum + item.requestsSent, 0);
  const deliveredRequests = lineItems.reduce((sum, item) => sum + item.deliveredRequests, 0);
  const failedRequests = lineItems.reduce((sum, item) => sum + item.failedRequests, 0);
  const billableRequests = lineItems.reduce((sum, item) => sum + item.billableRequests, 0);
  const totalCost = Number((billableRequests * unitCost).toFixed(2));
  const deliveredCost = Number((deliveredRequests * unitCost).toFixed(2));

  return {
    channel: options.channel,
    fromDate: options.fromDate,
    toDate: options.toDate,
    unitCost,
    defaultUnitCost,
    isCustomRate: Math.abs(unitCost - defaultUnitCost) > 0.0001,
    billingBasis,
    campaignCount: lineItems.length,
    totalRequestsSent,
    deliveredRequests,
    failedRequests,
    billableRequests,
    totalCost,
    deliveredCost,
    lineItems,
  };
}

export function formatBillingStatementCsv(summary: ChannelBillingSummary): string {
  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rangeLabel =
    summary.fromDate || summary.toDate
      ? `${summary.fromDate || 'Start'} to ${summary.toDate || 'Today'}`
      : 'All Dates';

  const header = [
    'Campaign ID',
    'Date',
    'Campaign Name',
    'Course / Audience',
    'Sent By',
    'API Requests Sent',
    'Delivered',
    'Failed',
    'Billable Requests',
    'Rate Per Request (INR)',
    'Total Cost (INR)',
  ].join(',');

  const rows = summary.lineItems.map((item) =>
    [
      item.id,
      item.isoDate,
      item.campaignName,
      item.courseAudience,
      item.createdBy,
      item.requestsSent,
      item.deliveredRequests,
      item.failedRequests,
      item.billableRequests,
      item.unitCost.toFixed(3),
      item.lineCost.toFixed(2),
    ]
      .map(escapeCell)
      .join(',')
  );

  const totalRow = [
    'TOTAL',
    rangeLabel,
    `${summary.channel} Usage Reconciliation (${summary.campaignCount} campaigns)`,
    '',
    '',
    summary.totalRequestsSent,
    summary.deliveredRequests,
    summary.failedRequests,
    summary.billableRequests,
    summary.unitCost.toFixed(3),
    summary.totalCost.toFixed(2),
  ]
    .map(escapeCell)
    .join(',');

  return [header, ...rows, totalRow].join('\n');
}
