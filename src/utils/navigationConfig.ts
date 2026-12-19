export type NavIconName =
  | 'LayoutDashboard'
  | 'Users'
  | 'UserPlus'
  | 'FileUp'
  | 'FolderKanban'
  | 'MessageSquare'
  | 'Send'
  | 'PlusSquare'
  | 'FileText'
  | 'Sliders'
  | 'Mail'
  | 'Inbox'
  | 'BarChart3'
  | 'PieChart'
  | 'Shield'
  | 'Settings'
  | 'Bell'
  | 'Activity'
  | 'ScrollText'
  | 'ReceiptIndianRupee'
  | 'IndianRupee';

export interface NavLeafItem {
  id: string;
  label: string;
  icon: NavIconName;
  description: string;
}

export interface NavGroupItem {
  id: string;
  sectionLabel: string;
  label: string;
  icon: NavIconName;
  children: NavLeafItem[];
}

export type SidebarEntry =
  | { kind: 'leaf'; sectionLabel: string; item: NavLeafItem }
  | { kind: 'group'; group: NavGroupItem };

export const SIDEBAR_NAVIGATION: SidebarEntry[] = [
  {
    kind: 'leaf',
    sectionLabel: 'OVERVIEW',
    item: {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'LayoutDashboard',
      description:
        'Monitor your WhatsApp and email outreach activities from one place.',
    },
  },
  {
    kind: 'group',
    group: {
      id: 'students',
      sectionLabel: 'STUDENTS',
      label: 'Students',
      icon: 'Users',
      children: [
        {
          id: 'students-all',
          label: 'All Students',
          icon: 'Users',
          description:
            'Filter by course or batch, view student records, and send WhatsApp or Email messages.',
        },
        {
          id: 'students-add',
          label: 'Add Student',
          icon: 'UserPlus',
          description:
            'Register a student with course, batch, mobile number, and optional email.',
        },
        {
          id: 'students-import',
          label: 'Import Students',
          icon: 'FileUp',
          description:
            'Bulk import student admissions and enquiries from CSV spreadsheets.',
        },
      ],
    },
  },
  {
    kind: 'group',
    group: {
      id: 'whatsapp-marketing',
      sectionLabel: 'WHATSAPP MARKETING',
      label: 'WhatsApp Marketing',
      icon: 'MessageSquare',
      children: [
        {
          id: 'whatsapp-dashboard',
          label: 'WhatsApp Dashboard',
          icon: 'BarChart3',
          description:
            'Review WhatsApp student reach, read engagement, and recent dispatches.',
        },
        {
          id: 'whatsapp-campaigns',
          label: 'WhatsApp Campaigns',
          icon: 'Send',
          description:
            'Browse, filter, and manage sent and scheduled WhatsApp student campaigns.',
        },
        {
          id: 'whatsapp-create',
          label: 'Send WhatsApp',
          icon: 'PlusSquare',
          description:
            'Filter and select students to send a WhatsApp message or template broadcast.',
        },
        {
          id: 'whatsapp-templates',
          label: 'WhatsApp Templates',
          icon: 'FileText',
          description:
            'Manage reusable WhatsApp message templates for student updates.',
        },
        {
          id: 'whatsapp-logs',
          label: 'WhatsApp Logs',
          icon: 'ScrollText',
          description:
            'View delivery, read, and failed status logs for sent WhatsApp messages.',
        },
        {
          id: 'whatsapp-settings',
          label: 'WhatsApp Settings',
          icon: 'Sliders',
          description:
            'Configure WhatsApp Cloud API phone number ID and Spring Boot gateway settings.',
        },
      ],
    },
  },
  {
    kind: 'group',
    group: {
      id: 'email-marketing',
      sectionLabel: 'EMAIL MARKETING',
      label: 'Email Marketing',
      icon: 'Mail',
      children: [
        {
          id: 'email-dashboard',
          label: 'Email Dashboard',
          icon: 'Inbox',
          description:
            'Track reachable student emails, open rates, and recent dispatches.',
        },
        {
          id: 'email-campaigns',
          label: 'Email Campaigns',
          icon: 'Send',
          description:
            'Browse, filter, and manage sent and scheduled email outreach campaigns.',
        },
        {
          id: 'email-create',
          label: 'Send Email',
          icon: 'PlusSquare',
          description:
            'Filter and select students to compose and send an email campaign.',
        },
        {
          id: 'email-templates',
          label: 'Email Templates',
          icon: 'FileText',
          description:
            'Create and maintain reusable institutional HTML email templates.',
        },
        {
          id: 'email-logs',
          label: 'Email Logs',
          icon: 'ScrollText',
          description:
            'Track sent, delivered, opened, and bounced email delivery logs.',
        },
        {
          id: 'email-settings',
          label: 'Email Settings',
          icon: 'Sliders',
          description:
            'Configure verified sender address and Spring Boot SMTP mail settings.',
        },
      ],
    },
  },
  {
    kind: 'group',
    group: {
      id: 'reports-analytics',
      sectionLabel: 'REPORTS',
      label: 'Reports',
      icon: 'PieChart',
      children: [
        {
          id: 'reports-whatsapp',
          label: 'WhatsApp Reports',
          icon: 'MessageSquare',
          description:
            'WhatsApp delivery rates, template engagement, and student reach summaries.',
        },
        {
          id: 'reports-email',
          label: 'Email Reports',
          icon: 'Mail',
          description:
            'Email open rates, click engagement, and batch outreach summaries.',
        },
      ],
    },
  },
  {
    kind: 'group',
    group: {
      id: 'billing',
      sectionLabel: 'BILLING & USAGE',
      label: 'Billing & Usage',
      icon: 'ReceiptIndianRupee',
      children: [
        {
          id: 'billing-whatsapp',
          label: 'WhatsApp Billing & Usage',
          icon: 'IndianRupee',
          description:
            'Track WhatsApp API requests, customize per-request cost, and match total costing across From–To dates.',
        },
        {
          id: 'billing-email',
          label: 'Email Billing & Usage',
          icon: 'IndianRupee',
          description:
            'Track Email API requests, customize per-request cost, and match total costing across From–To dates.',
        },
      ],
    },
  },
  {
    kind: 'group',
    group: {
      id: 'monitoring',
      sectionLabel: 'MONITORING',
      label: 'Monitoring',
      icon: 'Activity',
      children: [
        {
          id: 'monitoring-system',
          label: 'System Monitoring',
          icon: 'Activity',
          description:
            'Monitor Spring Boot API, MySQL database, WhatsApp/Email gateways, and retry failed deliveries.',
        },
        {
          id: 'monitoring-logs',
          label: 'System & Error Logs',
          icon: 'ScrollText',
          description:
            'Inspect API, gateway, CSV import, and error event logs across the platform.',
        },
      ],
    },
  },
  {
    kind: 'group',
    group: {
      id: 'administration',
      sectionLabel: 'ADMINISTRATION',
      label: 'Administration',
      icon: 'Shield',
      children: [
        {
          id: 'admin-users',
          label: 'User Management',
          icon: 'Users',
          description:
            'Manage TechnoKraft staff operator accounts and active access.',
        },
        {
          id: 'admin-general',
          label: 'General Settings',
          icon: 'Settings',
          description:
            'Manage institute branding, timezone, and default outreach settings.',
        },
        {
          id: 'admin-notifications',
          label: 'Notification Settings',
          icon: 'Bell',
          description:
            'Configure email summary alerts and campaign reminder preferences.',
        },
      ],
    },
  },
];

export interface ResolvedNavRoute {
  item: NavLeafItem;
  sectionLabel: string;
  parentGroup: NavGroupItem | null;
}

export function resolveNavRoute(routeId: string): ResolvedNavRoute {
  for (const entry of SIDEBAR_NAVIGATION) {
    if (entry.kind === 'leaf') {
      if (entry.item.id === routeId) {
        return {
          item: entry.item,
          sectionLabel: entry.sectionLabel,
          parentGroup: null,
        };
      }
    } else {
      const match = entry.group.children.find((child) => child.id === routeId);
      if (match) {
        return {
          item: match,
          sectionLabel: entry.group.sectionLabel,
          parentGroup: entry.group,
        };
      }
    }
  }

  // Fallback to Dashboard
  const fallback = SIDEBAR_NAVIGATION[0];
  if (fallback.kind === 'leaf') {
    return {
      item: fallback.item,
      sectionLabel: fallback.sectionLabel,
      parentGroup: null,
    };
  }
  throw new Error('Dashboard route missing from SIDEBAR_NAVIGATION');
}

export function getAllNavLeafItems(): NavLeafItem[] {
  const result: NavLeafItem[] = [];
  for (const entry of SIDEBAR_NAVIGATION) {
    if (entry.kind === 'leaf') {
      result.push(entry.item);
    } else {
      result.push(...entry.group.children);
    }
  }
  return result;
}
