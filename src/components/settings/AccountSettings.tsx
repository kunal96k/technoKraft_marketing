import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  KeyRound,
  Laptop,
  LogOut,
  Monitor,
  Moon,
  Save,
  Sun,
  UserCheck,
} from 'lucide-react';
import type { ThemePreference, UserProfile } from '../../types';
import {
  evaluatePasswordStrength,
  validateProfileEditForm,
  type ValidationErrors,
} from '../../utils/validation';
import { PageHeader } from '../layout/PageHeader';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { ToggleSwitch } from '../common/ToggleSwitch';
import { UserProfileAvatar } from '../profile/UserProfileDropdown';
import { ConfirmationModal } from '../modals/ConfirmationModal';
import { useToast } from '../notifications/useToast';

interface AccountSettingsProps {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  themePreference: ThemePreference;
  onChangeThemePreference: (pref: ThemePreference) => void;
}

export const AccountSettings: React.FC<AccountSettingsProps> = ({
  user,
  onUpdateUser,
  themePreference,
  onChangeThemePreference,
}) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile Form State
  const [profileForm, setProfileForm] = useState<UserProfile>(user);
  const [profileErrors, setProfileErrors] = useState<ValidationErrors>({});

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<ValidationErrors>({});
  const [confirmPasswordModal, setConfirmPasswordModal] = useState(false);

  // Session Management State
  const [otherSessionsCount, setOtherSessionsCount] = useState(2);
  const [logoutSessionsModal, setLogoutSessionsModal] = useState(false);

  // Workspace Preferences State
  const [defaultLanding, setDefaultLanding] = useState('dashboard');
  const [weeklySummaryEmail, setWeeklySummaryEmail] = useState(true);
  const [compactDensity, setCompactDensity] = useState(false);

  const strength = evaluatePasswordStrength(newPassword);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileForm((prev) => ({
          ...prev,
          avatarUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateProfileEditForm({
      fullName: profileForm.fullName,
      username: profileForm.username,
      email: profileForm.email,
      mobile: profileForm.mobile,
    });
    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    const sanitized: UserProfile = {
      ...profileForm,
      fullName: profileForm.fullName.trim(),
      username: profileForm.username.trim(),
      email: profileForm.email.trim(),
      mobile: profileForm.mobile.trim(),
    };
    onUpdateUser(sanitized);
    showToast({
      type: 'success',
      title: 'Profile updated',
      message: `Account details updated for ${sanitized.fullName}.`,
    });
  };

  const handleRequestPasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: ValidationErrors = {};
    if (!currentPassword) {
      errs.currentPassword = 'Enter your current password.';
    }
    if (!newPassword) {
      errs.newPassword = 'Enter a new password.';
    } else if (strength.score < 2) {
      errs.newPassword =
        'Use at least 8 characters with uppercase, lowercase, and numbers.';
    } else if (newPassword === currentPassword) {
      errs.newPassword = 'New password must be different from your current password.';
    }
    if (!confirmPassword) {
      errs.confirmPassword = 'Confirm your new password.';
    } else if (confirmPassword !== newPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setPasswordErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setConfirmPasswordModal(true);
  };

  const handleConfirmPasswordChange = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordErrors({});
    showToast({
      type: 'success',
      title: 'Password updated',
      message: 'Your operator password was updated in this session.',
    });
  };

  const handleConfirmLogoutOtherSessions = () => {
    setOtherSessionsCount(0);
    showToast({
      type: 'success',
      title: 'Other sessions signed out',
      message: 'Only your current browser session remains active.',
    });
  };

  const strengthBarColors: Record<number, string> = {
    0: 'bg-slate-200 dark:bg-slate-800',
    1: 'bg-rose-500',
    2: 'bg-amber-500',
    3: 'bg-blue-600 dark:bg-blue-500',
    4: 'bg-emerald-500',
  };

  return (
    <div data-testid="account-settings-page" className="animate-tk-enter space-y-5">
      <PageHeader
        title="Account Settings"
        description="Manage your operator profile, password security, active sessions, and theme preferences."
        breadcrumbs={[
          { label: 'TechnoKraft Hub' },
          { label: 'Account Settings' },
        ]}
      />

      {/* Profile Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <UserCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Profile Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personal operator identity, contact information, and workspace role.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} noValidate className="mt-5 space-y-5">
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-4 min-w-0">
              <UserProfileAvatar user={profileForm} sizeClass="h-16 w-16" />
              <div className="min-w-0">
                <p className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  {profileForm.fullName || user.fullName}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  @{profileForm.username} · {user.role}
                </p>
                <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Status: {user.status} · Member since {user.memberSince}
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
                aria-label="Upload profile avatar"
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Camera className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => fileInputRef.current?.click()}
              >
                Change Photo
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              placeholder="Enter your full name"
              value={profileForm.fullName}
              error={profileErrors.fullName}
              onChange={(e) => {
                setProfileForm((prev) => ({ ...prev, fullName: e.target.value }));
                setProfileErrors((prev) => ({ ...prev, fullName: '' }));
              }}
            />
            <Input
              label="Username"
              required
              placeholder="Enter your username"
              value={profileForm.username}
              error={profileErrors.username}
              onChange={(e) => {
                setProfileForm((prev) => ({ ...prev, username: e.target.value }));
                setProfileErrors((prev) => ({ ...prev, username: '' }));
              }}
            />
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="Enter your email address"
              value={profileForm.email}
              error={profileErrors.email}
              onChange={(e) => {
                setProfileForm((prev) => ({ ...prev, email: e.target.value }));
                setProfileErrors((prev) => ({ ...prev, email: '' }));
              }}
            />
            <Input
              label="Mobile Number"
              type="tel"
              required
              placeholder="Enter your mobile number"
              value={profileForm.mobile}
              error={profileErrors.mobile}
              onChange={(e) => {
                setProfileForm((prev) => ({ ...prev, mobile: e.target.value }));
                setProfileErrors((prev) => ({ ...prev, mobile: '' }));
              }}
            />
            <Input label="Assigned Role" value={user.role} disabled />
            <Input label="Account Status" value={user.status} disabled />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              data-testid="account-save-profile"
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              Save Profile Changes
            </Button>
          </div>
        </form>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Security & Change Password */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Security &amp; Password
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your sign-in password with real-time strength validation.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleRequestPasswordChange}
            noValidate
            className="mt-4 space-y-4"
          >
            <Input
              label="Current Password"
              type="password"
              required
              enablePasswordToggle
              value={currentPassword}
              error={passwordErrors.currentPassword}
              placeholder="Enter your current password"
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setPasswordErrors((prev) => ({ ...prev, currentPassword: '' }));
              }}
            />

            <div>
              <Input
                label="New Password"
                type="password"
                required
                enablePasswordToggle
                value={newPassword}
                error={passwordErrors.newPassword}
                placeholder="Enter your new password"
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordErrors((prev) => ({ ...prev, newPassword: '' }));
                }}
              />

              {/* Password Strength Meter */}
              <div className="mt-2.5 space-y-2" data-testid="password-strength-meter">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Password strength
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= step
                          ? strengthBarColors[strength.score]
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className={strength.checks.minLength ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                    {strength.checks.minLength ? '✓' : '•'} 8+ characters
                  </span>
                  <span className={strength.checks.hasUppercase ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                    {strength.checks.hasUppercase ? '✓' : '•'} Uppercase letter
                  </span>
                  <span className={strength.checks.hasNumber ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                    {strength.checks.hasNumber ? '✓' : '•'} Numeric digit
                  </span>
                  <span className={strength.checks.hasSpecial ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                    {strength.checks.hasSpecial ? '✓' : '•'} Special character
                  </span>
                </div>
              </div>
            </div>

            <Input
              label="Confirm New Password"
              type="password"
              required
              enablePasswordToggle
              value={confirmPassword}
              error={passwordErrors.confirmPassword}
              placeholder="Re-enter new password"
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }}
            />

            <div className="flex justify-end pt-1">
              <Button
                type="submit"
                variant="primary"
                size="md"
                data-testid="account-change-password"
              >
                Update Password
              </Button>
            </div>
          </form>
        </section>

        {/* Session Management & Account Preferences */}
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Laptop className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Session Management
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Inspect your current active session, last sign-in, and connected devices.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Current Browser Session (This Device)
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Active Now
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Nashik Campus Office · Last verified Dec 17, 2026 at 09:42 AM IST
                </p>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Other Active Sessions: {otherSessionsCount}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Last sign-in from Android Mobile App on Dec 16, 2026 at 06:15 PM IST.
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={otherSessionsCount === 0}
                  data-testid="logout-other-sessions-btn"
                  leftIcon={<LogOut className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />}
                  onClick={() => setLogoutSessionsModal(true)}
                >
                  {otherSessionsCount === 0
                    ? 'No Other Sessions'
                    : 'Logout Other Sessions'}
                </Button>
              </div>
            </div>
          </section>

          {/* Theme & Account Preferences */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Account Preferences
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose interface appearance mode and workspace defaults.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Theme Appearance
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'light', label: 'Light', icon: Sun },
                      { id: 'dark', label: 'Dark', icon: Moon },
                      { id: 'system', label: 'System', icon: Monitor },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = themePreference === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`theme-pref-${opt.id}`}
                        onClick={() => {
                          onChangeThemePreference(opt.id);
                          showToast({
                            type: 'info',
                            title: `Theme set to ${opt.label}`,
                            message:
                              opt.id === 'system'
                                ? 'Interface now follows your OS appearance automatically.'
                                : `Switched workspace appearance to ${opt.label} mode.`,
                          });
                        }}
                        className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{opt.label}</span>
                        {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="tk-default-landing"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Default Landing View
                </label>
                <select
                  id="tk-default-landing"
                  value={defaultLanding}
                  onChange={(e) => setDefaultLanding(e.target.value)}
                  className="block w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 cursor-pointer"
                >
                  <option value="dashboard">Marketing Overview Dashboard</option>
                  <option value="students-all">Student Directory</option>
                  <option value="whatsapp-dashboard">WhatsApp Dashboard</option>
                  <option value="email-dashboard">Email Dashboard</option>
                </select>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <ToggleSwitch
                  label="Weekly performance digest"
                  description="Receive a Monday summary of WhatsApp & email campaign conversions."
                  checked={weeklySummaryEmail}
                  onChange={setWeeklySummaryEmail}
                />
                <ToggleSwitch
                  label="Compact table row density"
                  description="Show tighter vertical spacing across module tables."
                  checked={compactDensity}
                  onChange={setCompactDensity}
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      <ConfirmationModal
        isOpen={confirmPasswordModal}
        onClose={() => setConfirmPasswordModal(false)}
        onConfirm={handleConfirmPasswordChange}
        variant="warning"
        title="Update Account Password?"
        description="Your operator password will be updated and active immediately for this workspace."
        confirmLabel="Update Password"
      />

      <ConfirmationModal
        isOpen={logoutSessionsModal}
        onClose={() => setLogoutSessionsModal(false)}
        onConfirm={handleConfirmLogoutOtherSessions}
        variant="warning"
        title="Logout from All Other Sessions?"
        description="All other desktop and mobile sessions signed into your operator account will be terminated."
        confirmLabel={`Sign Out ${otherSessionsCount} Sessions`}
        affectedCount={otherSessionsCount}
      />
    </div>
  );
};
