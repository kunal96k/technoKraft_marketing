import {
  formatIsoDateDisplay,
  type ModuleRecordRow,
  type RecordTone,
  type UserAccountMeta,
  type UserModuleKey,
} from './moduleRecords';
import {
  evaluatePasswordStrength,
  validateEmailFormat,
  validateMobileNumber,
  validateUsernameFormat,
  type ValidationErrors,
} from './validation';

export interface UserModuleDefinition {
  key: UserModuleKey;
  label: string;
  description: string;
}

export const USER_MODULE_DEFINITIONS: UserModuleDefinition[] = [
  {
    key: 'dashboard',
    label: 'Dashboard Overview',
    description: 'View KPI analytics and outreach summary.',
  },
  {
    key: 'students',
    label: 'Students Directory & CSV Import',
    description: 'Add, edit, filter, and import student records.',
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp Marketing',
    description: 'Send WhatsApp campaigns, edit templates, and view logs.',
  },
  {
    key: 'email',
    label: 'Email Marketing',
    description: 'Send email campaigns, edit templates, and view logs.',
  },
  {
    key: 'reports',
    label: 'Reports & Analytics',
    description: 'View WhatsApp and Email outreach reports.',
  },
  {
    key: 'billing',
    label: 'Billing & API Usage',
    description: 'Check usage counts, rates, and From–To cost statements.',
  },
  {
    key: 'monitoring',
    label: 'System Monitoring & Logs',
    description: 'Inspect API/MySQL health checks and retry failed logs.',
  },
  {
    key: 'administration',
    label: 'User Management & Settings',
    description: 'Manage operator credentials, security checks, and settings.',
  },
];

export const DESIGNATION_OPTIONS = [
  'Super Admin',
  'Campaign Manager',
  'Admissions Lead',
  'Counselor',
] as const;

export const DEPARTMENT_OPTIONS = [
  'Admissions',
  'Digital Outreach',
  'Counseling',
  'Placement Cell',
] as const;

export type UserAccountStatus = UserAccountMeta['accountStatus'];

export function getUserStatusTone(status: string): RecordTone {
  if (status === 'Active') return 'emerald';
  if (status === 'Locked') return 'rose';
  if (status === 'Pending') return 'amber';
  return 'slate';
}

export function getDefaultModuleAccessForRole(
  designation: string
): Record<UserModuleKey, boolean> {
  if (designation === 'Super Admin') {
    return {
      dashboard: true,
      students: true,
      whatsapp: true,
      email: true,
      reports: true,
      billing: true,
      monitoring: true,
      administration: true,
    };
  }
  if (designation === 'Campaign Manager') {
    return {
      dashboard: true,
      students: true,
      whatsapp: true,
      email: true,
      reports: true,
      billing: true,
      monitoring: false,
      administration: false,
    };
  }
  if (designation === 'Admissions Lead') {
    return {
      dashboard: true,
      students: true,
      whatsapp: true,
      email: true,
      reports: true,
      billing: false,
      monitoring: false,
      administration: false,
    };
  }
  return {
    dashboard: true,
    students: true,
    whatsapp: true,
    email: false,
    reports: false,
    billing: false,
    monitoring: false,
    administration: false,
  };
}

export function countGrantedModules(
  moduleAccess: Record<UserModuleKey, boolean>
): number {
  return Object.values(moduleAccess).filter(Boolean).length;
}

export function generateStrongTemporaryPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const special = '@#$%&*!';
  const all = upper + lower + digits + special;

  const chars = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    special[Math.floor(Math.random() * special.length)],
  ];

  while (chars.length < length) {
    chars.push(all[Math.floor(Math.random() * all.length)]);
  }

  // Shuffle deterministically with Fisher-Yates
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

export interface UserAccountFormInput {
  fullName: string;
  username: string;
  email: string;
  mobile: string;
  designation: string;
  department: string;
  accountStatus: UserAccountStatus;
  isLocked: boolean;
  lockReason?: string;
  twoFactorEnabled: boolean;
  forcePasswordReset: boolean;
  password?: string;
  confirmPassword?: string;
  moduleAccess: Record<UserModuleKey, boolean>;
}

export function validateUserAccountForm(
  input: UserAccountFormInput,
  existingUsers: ModuleRecordRow[],
  editingUserId?: string
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const usernameErr = validateUsernameFormat(input.username);
  if (usernameErr) {
    errors.username = usernameErr;
  } else {
    const normalized = input.username.trim().toLowerCase();
    const duplicate = existingUsers.find(
      (u) =>
        u.id !== editingUserId &&
        (u.userMeta?.username ?? '').toLowerCase() === normalized
    );
    if (duplicate) {
      errors.username = `Username "@${normalized}" is already assigned to ${duplicate.primary}.`;
    }
  }

  const emailErr = validateEmailFormat(input.email, true);
  if (emailErr) {
    errors.email = emailErr;
  }

  const mobileErr = validateMobileNumber(input.mobile);
  if (mobileErr) {
    errors.mobile = mobileErr;
  }

  const isCreating = !editingUserId;
  const pwd = input.password ?? '';
  const confirmPwd = input.confirmPassword ?? '';

  if (isCreating && !pwd) {
    errors.password = 'Initial login password is required for new accounts.';
  } else if (pwd) {
    const strength = evaluatePasswordStrength(pwd);
    if (strength.score < 2) {
      errors.password =
        'Use at least 8 characters with uppercase, lowercase, and numbers.';
    }
    if (confirmPwd !== pwd) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  if (countGrantedModules(input.moduleAccess) === 0) {
    errors.moduleAccess = 'Select at least 1 module access permission.';
  }

  return errors;
}

export function createUserRecordRow(
  input: UserAccountFormInput,
  sequenceNumber: number,
  createdBy: string
): ModuleRecordRow {
  const cleanName = input.fullName.trim();
  const cleanUsername = input.username.trim().toLowerCase();
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanMobile = input.mobile.trim();
  const isoDate = '2026-12-18';
  const updatedAt = formatIsoDateDisplay(isoDate);
  const effectiveStatus: UserAccountStatus = input.isLocked
    ? 'Locked'
    : input.accountStatus;

  const userMeta: UserAccountMeta = {
    fullName: cleanName,
    username: cleanUsername,
    email: cleanEmail,
    mobile: cleanMobile,
    designation: input.designation,
    department: input.department,
    accountStatus: effectiveStatus,
    isLocked: effectiveStatus === 'Locked',
    lockReason:
      effectiveStatus === 'Locked'
        ? input.lockReason?.trim() || 'Locked by administrator'
        : undefined,
    failedLoginAttempts: 0,
    twoFactorEnabled: input.twoFactorEnabled,
    forcePasswordReset: input.forcePasswordReset,
    sessionActive: false,
    passwordUpdatedAt: updatedAt,
    lastLoginAt: 'Never logged in',
    lastLoginIp: '—',
    moduleAccess: { ...input.moduleAccess },
  };

  return {
    id: `USR-${sequenceNumber}`,
    primary: cleanName,
    secondary: `@${cleanUsername} · ${cleanEmail}`,
    category: input.designation,
    channelOrScope: input.department,
    createdBy,
    metricValue: 0,
    metricDisplay: '0 runs',
    status: effectiveStatus,
    statusTone: getUserStatusTone(effectiveStatus),
    isoDate,
    updatedAt,
    userMeta,
  };
}

export function applyUserAccountPatch(
  row: ModuleRecordRow,
  patch: UserAccountFormInput & { resetFailedAttempts?: boolean }
): ModuleRecordRow {
  const cleanName = patch.fullName.trim();
  const cleanUsername = patch.username.trim().toLowerCase();
  const cleanEmail = patch.email.trim().toLowerCase();
  const cleanMobile = patch.mobile.trim();
  const todayIso = '2026-12-18';
  const todayDisplay = formatIsoDateDisplay(todayIso);

  const effectiveStatus: UserAccountStatus = patch.isLocked
    ? 'Locked'
    : patch.accountStatus === 'Locked'
    ? 'Active'
    : patch.accountStatus;

  const prevMeta = row.userMeta;
  const passwordChanged = Boolean(patch.password && patch.password.trim().length > 0);

  const nextMeta: UserAccountMeta = {
    fullName: cleanName,
    username: cleanUsername,
    email: cleanEmail,
    mobile: cleanMobile,
    designation: patch.designation,
    department: patch.department,
    accountStatus: effectiveStatus,
    isLocked: effectiveStatus === 'Locked',
    lockReason:
      effectiveStatus === 'Locked'
        ? patch.lockReason?.trim() || prevMeta?.lockReason || 'Locked by administrator'
        : undefined,
    failedLoginAttempts:
      patch.resetFailedAttempts || effectiveStatus === 'Active'
        ? 0
        : prevMeta?.failedLoginAttempts ?? 0,
    twoFactorEnabled: patch.twoFactorEnabled,
    forcePasswordReset: patch.forcePasswordReset,
    sessionActive:
      effectiveStatus === 'Active' ? (prevMeta?.sessionActive ?? true) : false,
    passwordUpdatedAt: passwordChanged
      ? todayDisplay
      : prevMeta?.passwordUpdatedAt ?? row.updatedAt,
    lastLoginAt: prevMeta?.lastLoginAt ?? row.updatedAt,
    lastLoginIp: prevMeta?.lastLoginIp ?? '103.42.12.40',
    moduleAccess: { ...patch.moduleAccess },
  };

  return {
    ...row,
    primary: cleanName,
    secondary: `@${cleanUsername} · ${cleanEmail}`,
    category: patch.designation,
    channelOrScope: patch.department,
    status: effectiveStatus,
    statusTone: getUserStatusTone(effectiveStatus),
    userMeta: nextMeta,
  };
}

export function toggleUserLockState(
  row: ModuleRecordRow,
  lock: boolean,
  reason?: string
): ModuleRecordRow {
  const nextStatus: UserAccountStatus = lock ? 'Locked' : 'Active';
  const prevMeta = row.userMeta;
  const nextMeta: UserAccountMeta | undefined = prevMeta
    ? {
        ...prevMeta,
        accountStatus: nextStatus,
        isLocked: lock,
        lockReason: lock
          ? reason?.trim() || 'Manually locked by administrator'
          : undefined,
        failedLoginAttempts: lock ? prevMeta.failedLoginAttempts : 0,
        sessionActive: lock ? false : prevMeta.sessionActive,
      }
    : undefined;

  return {
    ...row,
    status: nextStatus,
    statusTone: getUserStatusTone(nextStatus),
    userMeta: nextMeta,
  };
}

export function toggleUserActiveState(
  row: ModuleRecordRow,
  active: boolean
): ModuleRecordRow {
  const nextStatus: UserAccountStatus = active ? 'Active' : 'Inactive';
  const prevMeta = row.userMeta;
  const nextMeta: UserAccountMeta | undefined = prevMeta
    ? {
        ...prevMeta,
        accountStatus: nextStatus,
        isLocked: false,
        lockReason: undefined,
        failedLoginAttempts: active ? 0 : prevMeta.failedLoginAttempts,
        sessionActive: active,
      }
    : undefined;

  return {
    ...row,
    status: nextStatus,
    statusTone: getUserStatusTone(nextStatus),
    userMeta: nextMeta,
  };
}

export function applyUserPasswordReset(
  row: ModuleRecordRow,
  options: { forceChangeOnNextLogin: boolean }
): ModuleRecordRow {
  const todayDisplay = formatIsoDateDisplay('2026-12-18');
  const prevMeta = row.userMeta;
  const nextMeta: UserAccountMeta | undefined = prevMeta
    ? {
        ...prevMeta,
        passwordUpdatedAt: todayDisplay,
        forcePasswordReset: options.forceChangeOnNextLogin,
        failedLoginAttempts: 0,
        sessionActive: false,
      }
    : undefined;

  return {
    ...row,
    userMeta: nextMeta,
  };
}

export function revokeUserSession(row: ModuleRecordRow): ModuleRecordRow {
  if (!row.userMeta) return row;
  return {
    ...row,
    userMeta: {
      ...row.userMeta,
      sessionActive: false,
    },
  };
}

export interface UsersSecuritySummary {
  totalUsers: number;
  activeUsers: number;
  lockedUsers: number;
  inactiveUsers: number;
  twoFactorCount: number;
  forceResetCount: number;
}

export function computeUsersSecuritySummary(
  rows: ModuleRecordRow[]
): UsersSecuritySummary {
  let activeUsers = 0;
  let lockedUsers = 0;
  let inactiveUsers = 0;
  let twoFactorCount = 0;
  let forceResetCount = 0;

  for (const row of rows) {
    if (row.status === 'Active') activeUsers += 1;
    else if (row.status === 'Locked') lockedUsers += 1;
    else inactiveUsers += 1;

    if (row.userMeta?.twoFactorEnabled) twoFactorCount += 1;
    if (row.userMeta?.forcePasswordReset) forceResetCount += 1;
  }

  return {
    totalUsers: rows.length,
    activeUsers,
    lockedUsers,
    inactiveUsers,
    twoFactorCount,
    forceResetCount,
  };
}
