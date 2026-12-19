import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Edit3,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Save,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  User,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import type { ModuleRecordRow, UserModuleKey } from '../../utils/moduleRecords';
import type { useUsersWorkspace } from '../../hooks/useUsersWorkspace';
import {
  computeUsersSecuritySummary,
  countGrantedModules,
  DEPARTMENT_OPTIONS,
  DESIGNATION_OPTIONS,
  generateStrongTemporaryPassword,
  getDefaultModuleAccessForRole,
  USER_MODULE_DEFINITIONS,
  validateUserAccountForm,
  type UserAccountFormInput,
  type UserAccountStatus,
} from '../../utils/usersWorkspace';
import {
  evaluatePasswordStrength,
  type ValidationErrors,
} from '../../utils/validation';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { BaseModal } from '../modals/BaseModal';
import { useToast } from '../notifications/useToast';
import { ModuleDataTable } from './ModuleDataTable';

const selectClass =
  'block w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:border-blue-500 cursor-pointer';

const ACCOUNT_STATUS_OPTIONS: UserAccountStatus[] = [
  'Active',
  'Pending',
  'Locked',
  'Inactive',
];

const STATUS_BADGE_CLASSES: Record<string, string> = {
  Active:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
  Locked:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
  Pending:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
  Inactive:
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const STRENGTH_BAR_COLORS: Record<number, string> = {
  0: 'bg-slate-200 dark:bg-slate-700',
  1: 'bg-rose-500',
  2: 'bg-amber-500',
  3: 'bg-blue-500',
  4: 'bg-emerald-500',
};

function createEmptyUserForm(): UserAccountFormInput & {
  resetFailedAttempts: boolean;
} {
  const defaultRole = DESIGNATION_OPTIONS[2]; // Admissions Lead
  return {
    fullName: '',
    username: '',
    email: '',
    mobile: '',
    designation: defaultRole,
    department: DEPARTMENT_OPTIONS[0],
    accountStatus: 'Active',
    isLocked: false,
    lockReason: '',
    twoFactorEnabled: true,
    forcePasswordReset: true,
    password: '',
    confirmPassword: '',
    moduleAccess: getDefaultModuleAccessForRole(defaultRole),
    resetFailedAttempts: false,
  };
}

function rowToUserForm(
  row: ModuleRecordRow
): UserAccountFormInput & { resetFailedAttempts: boolean } {
  const meta = row.userMeta;
  const fallbackUsername =
    meta?.username ??
    row.primary.toLowerCase().replace(/[^a-z0-9]+/g, '.');
  const fallbackEmail =
    meta?.email ??
    (row.secondary.split('·').find((p) => p.includes('@'))?.trim() || '');

  return {
    fullName: meta?.fullName ?? row.primary,
    username: fallbackUsername,
    email: fallbackEmail,
    mobile: meta?.mobile ?? '',
    designation: meta?.designation ?? row.category ?? DESIGNATION_OPTIONS[1],
    department: meta?.department ?? row.channelOrScope ?? DEPARTMENT_OPTIONS[0],
    accountStatus: meta?.accountStatus ?? (row.status as UserAccountStatus) ?? 'Active',
    isLocked: meta?.isLocked ?? row.status === 'Locked',
    lockReason: meta?.lockReason ?? '',
    twoFactorEnabled: meta?.twoFactorEnabled ?? false,
    forcePasswordReset: meta?.forcePasswordReset ?? false,
    password: '',
    confirmPassword: '',
    moduleAccess: meta?.moduleAccess
      ? { ...meta.moduleAccess }
      : getDefaultModuleAccessForRole(row.category),
    resetFailedAttempts: false,
  };
}

interface UsersManagementWorkspaceProps {
  usersWorkspace: ReturnType<typeof useUsersWorkspace>;
}

export const UsersManagementWorkspace: React.FC<
  UsersManagementWorkspaceProps
> = ({ usersWorkspace }) => {
  const { showToast } = useToast();

  const summary = useMemo(
    () => computeUsersSecuritySummary(usersWorkspace.userRows),
    [usersWorkspace.userRows]
  );

  // View Modal state (kept synced via ID so security mutations update live)
  const [viewUserId, setViewUserId] = useState<string | null>(null);
  const viewUser = useMemo(
    () => usersWorkspace.userRows.find((r) => r.id === viewUserId) ?? null,
    [usersWorkspace.userRows, viewUserId]
  );

  // Create / Edit Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [formState, setFormState] = useState(createEmptyUserForm);
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});

  // Dedicated Reset Password Modal state
  const [resetPwdUserId, setResetPwdUserId] = useState<string | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState('');
  const [resetPwdConfirm, setResetPwdConfirm] = useState('');
  const [resetForceChange, setResetForceChange] = useState(true);
  const [resetPwdErrors, setResetPwdErrors] = useState<ValidationErrors>({});

  // Dedicated Lock Account Modal state
  const [lockModalUserId, setLockModalUserId] = useState<string | null>(null);
  const [lockReasonInput, setLockReasonInput] = useState('');

  const editingUser = useMemo(
    () => usersWorkspace.userRows.find((r) => r.id === editingUserId) ?? null,
    [usersWorkspace.userRows, editingUserId]
  );

  const resetPwdUser = useMemo(
    () => usersWorkspace.userRows.find((r) => r.id === resetPwdUserId) ?? null,
    [usersWorkspace.userRows, resetPwdUserId]
  );

  const lockModalUser = useMemo(
    () => usersWorkspace.userRows.find((r) => r.id === lockModalUserId) ?? null,
    [usersWorkspace.userRows, lockModalUserId]
  );

  const formPasswordStrength = useMemo(
    () => evaluatePasswordStrength(formState.password ?? ''),
    [formState.password]
  );

  const resetModalStrength = useMemo(
    () => evaluatePasswordStrength(resetPwdValue),
    [resetPwdValue]
  );

  const openCreateModal = () => {
    setEditingUserId(null);
    setFormState(createEmptyUserForm());
    setFormErrors({});
    setFormOpen(true);
  };

  const openViewModal = (row: ModuleRecordRow) => {
    setViewUserId(row.id);
  };

  const openEditModal = (row: ModuleRecordRow) => {
    setViewUserId(null);
    setEditingUserId(row.id);
    setFormState(rowToUserForm(row));
    setFormErrors({});
    setFormOpen(true);
  };

  const openResetPasswordModal = (row: ModuleRecordRow) => {
    setResetPwdUserId(row.id);
    setResetPwdValue('');
    setResetPwdConfirm('');
    setResetForceChange(true);
    setResetPwdErrors({});
  };

  const handleToggleLockFromView = (row: ModuleRecordRow) => {
    const currentlyLocked = row.userMeta?.isLocked ?? row.status === 'Locked';
    if (currentlyLocked) {
      usersWorkspace.lockUnlockUser(row.id, false);
      showToast({
        type: 'success',
        title: 'Account unlocked',
        message: `@${row.userMeta?.username ?? row.primary} can now sign in again.`,
      });
    } else {
      setLockReasonInput('');
      setLockModalUserId(row.id);
    }
  };

  const handleConfirmLock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lockModalUser) return;
    usersWorkspace.lockUnlockUser(
      lockModalUser.id,
      true,
      lockReasonInput.trim() || 'Locked by administrator'
    );
    showToast({
      type: 'warning',
      title: 'Account locked',
      message: `@${lockModalUser.userMeta?.username ?? lockModalUser.primary} has been locked and active sessions revoked.`,
    });
    setLockModalUserId(null);
    setLockReasonInput('');
  };

  const handleToggleActiveFromView = (row: ModuleRecordRow) => {
    const isInactiveOrPending =
      row.status === 'Inactive' || row.status === 'Pending';
    usersWorkspace.activateDeactivateUser(row.id, isInactiveOrPending);
    showToast({
      type: isInactiveOrPending ? 'success' : 'info',
      title: isInactiveOrPending ? 'Account activated' : 'Account deactivated',
      message: `@${row.userMeta?.username ?? row.primary} status updated to ${
        isInactiveOrPending ? 'Active' : 'Inactive'
      }.`,
    });
  };

  const handleRevokeSessionsFromView = (row: ModuleRecordRow) => {
    usersWorkspace.revokeSessions(row.id);
    showToast({
      type: 'success',
      title: 'Sessions revoked',
      message: `All active browser sessions for @${
        row.userMeta?.username ?? row.primary
      } were signed out.`,
    });
  };

  const handleSubmitResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdUser) return;
    const errors: ValidationErrors = {};
    if (!resetPwdValue) {
      errors.password = 'Enter or generate a new password.';
    } else if (resetModalStrength.score < 2) {
      errors.password =
        'Use at least 8 characters with uppercase, lowercase, and numbers.';
    }
    if (resetPwdConfirm !== resetPwdValue) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    setResetPwdErrors(errors);
    if (Object.keys(errors).length > 0) return;

    usersWorkspace.resetUserPassword(resetPwdUser.id, resetForceChange);
    showToast({
      type: 'success',
      title: 'Password reset updated',
      message: `New credentials saved for @${
        resetPwdUser.userMeta?.username ?? resetPwdUser.primary
      }${resetForceChange ? ' (reset required on next login).' : '.'}`,
    });
    setResetPwdUserId(null);
  };

  const handleSubmitUserForm = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateUserAccountForm(
      formState,
      usersWorkspace.userRows,
      editingUserId ?? undefined
    );
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (editingUserId) {
      usersWorkspace.updateUser(editingUserId, formState);
      showToast({
        type: 'success',
        title: 'User credentials updated',
        message: `${formState.fullName.trim()} (@${formState.username
          .trim()
          .toLowerCase()}) saved with ${countGrantedModules(
          formState.moduleAccess
        )} module permissions.`,
      });
    } else {
      const created = usersWorkspace.addUser(formState);
      showToast({
        type: 'success',
        title: 'Operator account created',
        message: `${created.primary} (@${
          created.userMeta?.username ?? formState.username
        }) added to User Management.`,
      });
    }
    setFormOpen(false);
    setEditingUserId(null);
  };

  const applyAccessPreset = (preset: 'full' | 'outreach' | 'readonly') => {
    const next: Record<UserModuleKey, boolean> =
      preset === 'full'
        ? {
            dashboard: true,
            students: true,
            whatsapp: true,
            email: true,
            reports: true,
            billing: true,
            monitoring: true,
            administration: true,
          }
        : preset === 'outreach'
        ? {
            dashboard: true,
            students: true,
            whatsapp: true,
            email: true,
            reports: true,
            billing: false,
            monitoring: false,
            administration: false,
          }
        : {
            dashboard: true,
            students: true,
            whatsapp: false,
            email: false,
            reports: true,
            billing: false,
            monitoring: false,
            administration: false,
          };

    setFormState((prev) => ({ ...prev, moduleAccess: next }));
    setFormErrors((prev) => ({ ...prev, moduleAccess: '' }));
  };

  const toggleModulePermission = (key: UserModuleKey) => {
    setFormState((prev) => ({
      ...prev,
      moduleAccess: {
        ...prev.moduleAccess,
        [key]: !prev.moduleAccess[key],
      },
    }));
    setFormErrors((prev) => ({ ...prev, moduleAccess: '' }));
  };

  return (
    <div data-testid="users-management-workspace" className="space-y-4">
      {/* Security & Account Summary Strip */}
      <section
        aria-label="User security summary"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Operators</span>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.totalUsers}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Configured logins
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Active</span>
            <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.activeUsers}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Cleared for sign-in
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Locked</span>
            <Lock className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.lockedUsers}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Blocked / security lock
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Inactive / Pending</span>
            <UserX className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.inactiveUsers}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Deactivated or awaiting setup
          </p>
        </article>

        <article className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>2FA Enforced</span>
            <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.twoFactorCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {summary.forceResetCount} pending password reset
          </p>
        </article>
      </section>

      {/* Primary Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <Shield className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>
            Assign login usernames, passwords, module access, 2FA, account locks, and deactivation controls per operator.
          </span>
        </div>
        <Button
          variant="primary"
          size="sm"
          data-testid="add-operator-btn"
          leftIcon={<UserPlus className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={openCreateModal}
        >
          Add Operator
        </Button>
      </div>

      {/* Operator Table with both View & Edit Actions */}
      <ModuleDataTable
        routeId="admin-users"
        dataset={usersWorkspace.usersDataset}
        onRowsChange={usersWorkspace.setUserRows}
        onInspectRow={openViewModal}
        onEditRow={openEditModal}
        inspectLabel="View User & Security"
        editLabel="Edit Credentials & Access"
      />

      {/* 1. VIEW USER & SECURITY MODAL */}
      <BaseModal
        isOpen={Boolean(viewUser)}
        onClose={() => setViewUserId(null)}
        title={viewUser ? viewUser.userMeta?.fullName ?? viewUser.primary : 'Operator Details'}
        subtitle={
          viewUser
            ? `${viewUser.id} · @${viewUser.userMeta?.username ?? ''} · ${viewUser.category}`
            : undefined
        }
        headerIcon={<Shield className="h-5 w-5" aria-hidden="true" />}
        size="xl"
        footer={
          viewUser && (
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  data-testid="user-view-reset-pwd-btn"
                  leftIcon={<KeyRound className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />}
                  onClick={() => openResetPasswordModal(viewUser)}
                >
                  Reset Password
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  data-testid="user-view-lock-btn"
                  leftIcon={
                    viewUser.userMeta?.isLocked || viewUser.status === 'Locked' ? (
                      <Unlock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                    )
                  }
                  onClick={() => handleToggleLockFromView(viewUser)}
                >
                  {viewUser.userMeta?.isLocked || viewUser.status === 'Locked'
                    ? 'Unlock Account'
                    : 'Lock Account'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  data-testid="user-view-active-btn"
                  leftIcon={
                    viewUser.status === 'Inactive' || viewUser.status === 'Pending' ? (
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <UserMinus className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    )
                  }
                  onClick={() => handleToggleActiveFromView(viewUser)}
                >
                  {viewUser.status === 'Inactive' || viewUser.status === 'Pending'
                    ? 'Activate Account'
                    : 'Deactivate Account'}
                </Button>
              </div>
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewUserId(null)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  data-testid="user-modal-edit-toggle"
                  leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => openEditModal(viewUser)}
                >
                  Edit Credentials &amp; Access
                </Button>
              </div>
            </div>
          )
        }
      >
        {viewUser && (
          <div data-testid="user-view-modal-body" className="space-y-4">
            {/* Top Status & Security Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  data-testid="user-view-status-badge"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    STATUS_BADGE_CLASSES[viewUser.status] ??
                    STATUS_BADGE_CLASSES.Inactive
                  }`}
                >
                  {viewUser.status}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <ShieldCheck
                    className={`h-3.5 w-3.5 ${
                      viewUser.userMeta?.twoFactorEnabled
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  {viewUser.userMeta?.twoFactorEnabled ? '2FA Required' : '2FA Off'}
                </span>
                {viewUser.userMeta?.forcePasswordReset && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                    <KeyRound className="h-3 w-3" aria-hidden="true" />
                    Reset required on next login
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {viewUser.userMeta?.sessionActive ? 'Session active' : 'Signed out'}
                </span>
                {viewUser.userMeta?.sessionActive && (
                  <Button
                    variant="outline"
                    size="sm"
                    data-testid="user-view-revoke-btn"
                    leftIcon={<LogOut className="h-3 w-3" aria-hidden="true" />}
                    onClick={() => handleRevokeSessionsFromView(viewUser)}
                  >
                    Revoke Session
                  </Button>
                )}
              </div>
            </div>

            {/* Lock Reason Banner */}
            {(viewUser.userMeta?.isLocked || viewUser.status === 'Locked') && (
              <div
                data-testid="user-view-lock-alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Account Security Lock Active</p>
                  <p className="mt-0.5">
                    {viewUser.userMeta?.lockReason ||
                      'Locked by administrator. Operator cannot authenticate until unlocked.'}
                  </p>
                </div>
              </div>
            )}

            {/* Two-column Credentials & Security Audit Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Login Credentials &amp; Profile
                </h3>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Login Username
                    </dt>
                    <dd className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      @{viewUser.userMeta?.username ?? '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Mail className="h-3 w-3" aria-hidden="true" /> Official Email
                    </dt>
                    <dd className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                      {viewUser.userMeta?.email ?? '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Phone className="h-3 w-3" aria-hidden="true" /> Mobile
                    </dt>
                    <dd className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                      {viewUser.userMeta?.mobile ?? '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Role / Designation
                    </dt>
                    <dd className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {viewUser.userMeta?.designation ?? viewUser.category}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Department
                    </dt>
                    <dd className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {viewUser.userMeta?.department ?? viewUser.channelOrScope}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Security &amp; Session Checks
                </h3>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Password Updated
                    </dt>
                    <dd className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {viewUser.userMeta?.passwordUpdatedAt ?? viewUser.updatedAt}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Failed Login Attempts
                    </dt>
                    <dd
                      className={`font-mono text-xs font-semibold ${
                        (viewUser.userMeta?.failedLoginAttempts ?? 0) > 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {viewUser.userMeta?.failedLoginAttempts ?? 0} attempts
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Last Login Time
                    </dt>
                    <dd className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {viewUser.userMeta?.lastLoginAt ?? '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Last Login IP
                    </dt>
                    <dd className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                      {viewUser.userMeta?.lastLoginIp ?? '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Campaigns Dispatched
                    </dt>
                    <dd className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {viewUser.metricDisplay}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            {/* Module Access Permissions Grid */}
            <section className="space-y-2.5 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Module Access Permissions
                </h3>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {viewUser.userMeta
                    ? `${countGrantedModules(viewUser.userMeta.moduleAccess)} of ${
                        USER_MODULE_DEFINITIONS.length
                      } granted`
                    : 'Configured'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {USER_MODULE_DEFINITIONS.map((mod) => {
                  const granted = Boolean(viewUser.userMeta?.moduleAccess?.[mod.key]);
                  return (
                    <div
                      key={mod.key}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        granted
                          ? 'border-emerald-200/80 bg-emerald-50/50 text-slate-900 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-slate-100'
                          : 'border-slate-200 bg-slate-50/50 text-slate-500 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400'
                      }`}
                    >
                      <span className="font-medium truncate">{mod.label}</span>
                      {granted ? (
                        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Granted
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 text-slate-400 dark:text-slate-500">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Restricted
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </BaseModal>

      {/* 2. CREATE / EDIT USER & CREDENTIALS MODAL */}
      <BaseModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingUserId(null);
        }}
        title={
          editingUser
            ? `Edit User: ${editingUser.userMeta?.fullName ?? editingUser.primary}`
            : 'Add New Operator Account'
        }
        subtitle={
          editingUser
            ? `${editingUser.id} · Update login credentials, password, lock/deactivation controls, and module access`
            : 'Provide login username, password, role, module access permissions, and security settings'
        }
        headerIcon={
          editingUser ? (
            <Edit3 className="h-5 w-5" aria-hidden="true" />
          ) : (
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          )
        }
        size="xl"
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFormOpen(false);
                setEditingUserId(null);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="tk-user-form"
              variant="primary"
              size="sm"
              data-testid="user-modal-save-btn"
              leftIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {editingUser ? 'Save Changes' : 'Create Operator'}
            </Button>
          </div>
        }
      >
        <form
          id="tk-user-form"
          data-testid="user-edit-form"
          onSubmit={handleSubmitUserForm}
          noValidate
          className="space-y-5"
        >
          {/* Section 1: Login Credentials & Profile */}
          <section className="space-y-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              1. Login Credentials &amp; Role
            </h3>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                placeholder="Enter full name"
                value={formState.fullName}
                error={formErrors.fullName}
                data-testid="user-input-fullname"
                onChange={(e) => {
                  setFormState((prev) => ({ ...prev, fullName: e.target.value }));
                  setFormErrors((prev) => ({ ...prev, fullName: '' }));
                }}
              />
              <Input
                label="Login Username"
                required
                placeholder="Enter login username"
                helperText="Unique login ID (4–24 characters)"
                value={formState.username}
                error={formErrors.username}
                data-testid="user-input-username"
                onChange={(e) => {
                  setFormState((prev) => ({ ...prev, username: e.target.value }));
                  setFormErrors((prev) => ({ ...prev, username: '' }));
                }}
              />
              <Input
                label="Official Email"
                type="email"
                required
                placeholder="Enter official email address"
                value={formState.email}
                error={formErrors.email}
                data-testid="user-input-email"
                onChange={(e) => {
                  setFormState((prev) => ({ ...prev, email: e.target.value }));
                  setFormErrors((prev) => ({ ...prev, email: '' }));
                }}
              />
              <Input
                label="Mobile Number"
                type="tel"
                required
                placeholder="Enter mobile number"
                value={formState.mobile}
                error={formErrors.mobile}
                data-testid="user-input-mobile"
                onChange={(e) => {
                  setFormState((prev) => ({ ...prev, mobile: e.target.value }));
                  setFormErrors((prev) => ({ ...prev, mobile: '' }));
                }}
              />
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="tk-user-designation"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Role / Designation
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({
                        ...prev,
                        moduleAccess: getDefaultModuleAccessForRole(
                          prev.designation
                        ),
                      }))
                    }
                    className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
                  >
                    Apply role defaults
                  </button>
                </div>
                <select
                  id="tk-user-designation"
                  data-testid="user-select-designation"
                  value={formState.designation}
                  onChange={(e) => {
                    const nextRole = e.target.value;
                    setFormState((prev) => ({
                      ...prev,
                      designation: nextRole,
                    }));
                  }}
                  className={selectClass}
                >
                  {DESIGNATION_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="tk-user-department"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Department
                </label>
                <select
                  id="tk-user-department"
                  data-testid="user-select-department"
                  value={formState.department}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, department: e.target.value }))
                  }
                  className={selectClass}
                >
                  {DEPARTMENT_OPTIONS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Section 2: Password & Credential Reset */}
          <section className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                2. Login Password &amp; Reset Policy
              </h3>
              <Button
                variant="outline"
                size="sm"
                data-testid="user-generate-pwd-btn"
                leftIcon={<RefreshCw className="h-3 w-3" aria-hidden="true" />}
                onClick={() => {
                  const generated = generateStrongTemporaryPassword(12);
                  setFormState((prev) => ({
                    ...prev,
                    password: generated,
                    confirmPassword: generated,
                  }));
                  setFormErrors((prev) => ({
                    ...prev,
                    password: '',
                    confirmPassword: '',
                  }));
                }}
              >
                Generate Strong Password
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <Input
                  label={editingUser ? 'New Password (Optional)' : 'Initial Password'}
                  type="password"
                  required={!editingUser}
                  enablePasswordToggle
                  placeholder={
                    editingUser
                      ? 'Enter new password to reset'
                      : 'Enter initial login password'
                  }
                  value={formState.password ?? ''}
                  error={formErrors.password}
                  data-testid="user-input-password"
                  onChange={(e) => {
                    setFormState((prev) => ({ ...prev, password: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, password: '' }));
                  }}
                />
                {(formState.password ?? '').length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-colors ${
                            formPasswordStrength.score >= step
                              ? STRENGTH_BAR_COLORS[formPasswordStrength.score]
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      Strength: {formPasswordStrength.label}
                    </p>
                  </div>
                )}
              </div>

              <Input
                label="Confirm Password"
                type="password"
                required={!editingUser || Boolean(formState.password)}
                enablePasswordToggle
                placeholder="Re-enter password"
                value={formState.confirmPassword ?? ''}
                error={formErrors.confirmPassword}
                data-testid="user-input-confirm-password"
                onChange={(e) => {
                  setFormState((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }));
                  setFormErrors((prev) => ({ ...prev, confirmPassword: '' }));
                }}
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.forcePasswordReset}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    forcePasswordReset: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Force password reset on next login</span>
            </label>
          </section>

          {/* Section 3: Account Status & Security Checks */}
          <section className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              3. Account Status &amp; Security Controls
            </h3>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tk-user-status"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Account Status
                </label>
                <select
                  id="tk-user-status"
                  data-testid="user-select-status"
                  value={formState.isLocked ? 'Locked' : formState.accountStatus}
                  onChange={(e) => {
                    const nextStatus = e.target.value as UserAccountStatus;
                    setFormState((prev) => ({
                      ...prev,
                      accountStatus: nextStatus,
                      isLocked: nextStatus === 'Locked',
                    }));
                  }}
                  className={selectClass}
                >
                  {ACCOUNT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col justify-end gap-2">
                <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    Require Two-Factor OTP (2FA)
                  </span>
                  <input
                    type="checkbox"
                    data-testid="user-toggle-2fa"
                    checked={formState.twoFactorEnabled}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        twoFactorEnabled: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer">
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  Lock Account Access
                </span>
                <input
                  type="checkbox"
                  data-testid="user-toggle-lock"
                  checked={formState.isLocked}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setFormState((prev) => ({
                      ...prev,
                      isLocked: checked,
                      accountStatus: checked
                        ? 'Locked'
                        : prev.accountStatus === 'Locked'
                        ? 'Active'
                        : prev.accountStatus,
                    }));
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
              </label>

              {editingUser && (editingUser.userMeta?.failedLoginAttempts ?? 0) > 0 && (
                <label className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/50 px-3 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200 cursor-pointer">
                  <span>
                    Clear failed login counter (
                    {editingUser.userMeta?.failedLoginAttempts} attempts)
                  </span>
                  <input
                    type="checkbox"
                    checked={formState.resetFailedAttempts}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        resetFailedAttempts: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              )}
            </div>

            {formState.isLocked && (
              <Input
                label="Lock Reason"
                placeholder="Enter reason for locking account"
                value={formState.lockReason ?? ''}
                data-testid="user-input-lock-reason"
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, lockReason: e.target.value }))
                }
              />
            )}
          </section>

          {/* Section 4: Granular Module Access Permissions */}
          <section className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  4. Module Access Permissions ({countGrantedModules(formState.moduleAccess)}/{USER_MODULE_DEFINITIONS.length})
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyAccessPreset('full')}
                  className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Full Admin
                </button>
                <button
                  type="button"
                  onClick={() => applyAccessPreset('outreach')}
                  className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Outreach Operator
                </button>
                <button
                  type="button"
                  onClick={() => applyAccessPreset('readonly')}
                  className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Read-Only
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {USER_MODULE_DEFINITIONS.map((mod) => {
                const checked = Boolean(formState.moduleAccess[mod.key]);
                return (
                  <label
                    key={mod.key}
                    data-testid={`user-module-label-${mod.key}`}
                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                      checked
                        ? 'border-blue-300 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/30'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      data-testid={`user-module-${mod.key}`}
                      checked={checked}
                      onChange={() => toggleModulePermission(mod.key)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {mod.label}
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        {mod.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            {formErrors.moduleAccess && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {formErrors.moduleAccess}
              </p>
            )}
          </section>
        </form>
      </BaseModal>

      {/* 3. DEDICATED RESET PASSWORD MODAL */}
      <BaseModal
        isOpen={Boolean(resetPwdUser)}
        onClose={() => setResetPwdUserId(null)}
        title="Reset Operator Password"
        subtitle={
          resetPwdUser
            ? `${resetPwdUser.userMeta?.fullName ?? resetPwdUser.primary} (@${
                resetPwdUser.userMeta?.username ?? ''
              })`
            : undefined
        }
        headerIcon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setResetPwdUserId(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="tk-reset-operator-password-form"
              variant="primary"
              size="sm"
              data-testid="confirm-reset-pwd-btn"
              leftIcon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Update Password
            </Button>
          </>
        }
      >
        <form
          id="tk-reset-operator-password-form"
          onSubmit={handleSubmitResetPassword}
          noValidate
          className="space-y-4"
        >
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
            <span>Revokes active sessions and resets failed attempts counter.</span>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="h-3 w-3" aria-hidden="true" />}
              onClick={() => {
                const pwd = generateStrongTemporaryPassword(12);
                setResetPwdValue(pwd);
                setResetPwdConfirm(pwd);
                setResetPwdErrors({});
              }}
            >
              Generate
            </Button>
          </div>

          <div>
            <Input
              label="New Password"
              type="password"
              required
              enablePasswordToggle
              placeholder="Enter new temporary password"
              value={resetPwdValue}
              error={resetPwdErrors.password}
              data-testid="reset-pwd-input"
              onChange={(e) => {
                setResetPwdValue(e.target.value);
                setResetPwdErrors((prev) => ({ ...prev, password: '' }));
              }}
            />
            {resetPwdValue.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        resetModalStrength.score >= step
                          ? STRENGTH_BAR_COLORS[resetModalStrength.score]
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Strength: {resetModalStrength.label}
                </p>
              </div>
            )}
          </div>

          <Input
            label="Confirm New Password"
            type="password"
            required
            enablePasswordToggle
            placeholder="Re-enter new password"
            value={resetPwdConfirm}
            error={resetPwdErrors.confirmPassword}
            data-testid="reset-pwd-confirm-input"
            onChange={(e) => {
              setResetPwdConfirm(e.target.value);
              setResetPwdErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }}
          />

          <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={resetForceChange}
              onChange={(e) => setResetForceChange(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Force operator to change password on next login</span>
          </label>
        </form>
      </BaseModal>

      {/* 4. LOCK ACCOUNT CONFIRMATION MODAL */}
      <BaseModal
        isOpen={Boolean(lockModalUser)}
        onClose={() => setLockModalUserId(null)}
        title="Lock Operator Account"
        subtitle={
          lockModalUser
            ? `@${lockModalUser.userMeta?.username ?? lockModalUser.primary}`
            : undefined
        }
        headerIcon={<AlertTriangle className="h-5 w-5 text-rose-600" aria-hidden="true" />}
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLockModalUserId(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="tk-lock-user-form"
              variant="danger"
              size="sm"
              data-testid="confirm-lock-user-btn"
              leftIcon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Lock Account
            </Button>
          </>
        }
      >
        <form id="tk-lock-user-form" onSubmit={handleConfirmLock} className="space-y-3.5">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Locking immediately blocks login access and terminates any active sessions until an administrator unlocks the account.
          </p>
          <Input
            label="Lock Reason (Optional)"
            placeholder="Enter reason for locking account"
            value={lockReasonInput}
            data-testid="lock-reason-input"
            onChange={(e) => setLockReasonInput(e.target.value)}
          />
        </form>
      </BaseModal>
    </div>
  );
};
