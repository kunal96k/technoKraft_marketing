import React, { useState } from 'react';
import {
  Bell,
  Mail,
  RotateCcw,
  Save,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../common/Button';
import { ToggleSwitch } from '../common/ToggleSwitch';
import { useToast } from '../notifications/useToast';

interface NotificationPreferencesState {
  masterEnabled: boolean;
  emailEnabled: boolean;
  campaignStatusAlerts: boolean;
  campaignFailureAlerts: boolean;
  scheduledReminders: boolean;
}

const DEFAULT_NOTIFICATIONS: NotificationPreferencesState = {
  masterEnabled: true,
  emailEnabled: true,
  campaignStatusAlerts: true,
  campaignFailureAlerts: true,
  scheduledReminders: true,
};

export const NotificationSettings: React.FC = () => {
  const { showToast } = useToast();
  const [prefs, setPrefs] = useState<NotificationPreferencesState>(
    DEFAULT_NOTIFICATIONS
  );
  const [savedSnapshot, setSavedSnapshot] =
    useState<NotificationPreferencesState>(DEFAULT_NOTIFICATIONS);

  const isDirty = JSON.stringify(prefs) !== JSON.stringify(savedSnapshot);
  const controlsDisabled = !prefs.masterEnabled;

  const handleSave = () => {
    setSavedSnapshot(prefs);
    showToast({
      type: 'success',
      title: 'Notification settings saved',
      message: prefs.masterEnabled
        ? 'Your email and campaign alert preferences are updated.'
        : 'All notifications are currently paused.',
    });
  };

  const handleReset = () => {
    setPrefs(DEFAULT_NOTIFICATIONS);
    setSavedSnapshot(DEFAULT_NOTIFICATIONS);
    showToast({
      type: 'info',
      title: 'Notification settings reset',
      message: 'Restored default notification preferences.',
    });
  };

  return (
    <div data-testid="notification-settings-page" className="space-y-5">
      {/* Master Toggle */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Enable Notifications
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Turn campaign email summaries and delivery alerts on or off.
              </p>
            </div>
          </div>

          <div className="shrink-0 sm:min-w-[210px]">
            <ToggleSwitch
              label={prefs.masterEnabled ? 'Notifications Active' : 'Notifications Paused'}
              checked={prefs.masterEnabled}
              onChange={(checked) =>
                setPrefs((prev) => ({ ...prev, masterEnabled: checked }))
              }
              testId="master-notifications-toggle"
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Email Delivery Channel */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Mail className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Email Summary Alerts
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Receive campaign delivery reports in your operator inbox.
              </p>
            </div>
          </div>

          <div className="mt-3">
            <ToggleSwitch
              label="Email Notifications"
              description="Send campaign completion summaries and alerts to your email."
              checked={prefs.emailEnabled}
              disabled={controlsDisabled}
              onChange={(checked) =>
                setPrefs((prev) => ({ ...prev, emailEnabled: checked }))
              }
              testId="toggle-email-notifications"
            />
          </div>
        </section>

        {/* Alert Types */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <ShieldAlert className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Alert Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pick which campaign events trigger a notification.
              </p>
            </div>
          </div>

          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            <ToggleSwitch
              label="Campaign completion alerts"
              description="Notify when a WhatsApp or email campaign finishes sending."
              checked={prefs.campaignStatusAlerts}
              disabled={controlsDisabled}
              onChange={(checked) =>
                setPrefs((prev) => ({ ...prev, campaignStatusAlerts: checked }))
              }
              testId="toggle-event-campaign-status"
            />
            <ToggleSwitch
              label="Failed delivery alerts"
              description="Notify when a message fails to send to a student."
              checked={prefs.campaignFailureAlerts}
              disabled={controlsDisabled}
              onChange={(checked) =>
                setPrefs((prev) => ({ ...prev, campaignFailureAlerts: checked }))
              }
              testId="toggle-event-campaign-failure"
            />
            <ToggleSwitch
              label="Scheduled campaign reminders"
              description="Remind before a scheduled campaign starts sending."
              checked={prefs.scheduledReminders}
              disabled={controlsDisabled}
              onChange={(checked) =>
                setPrefs((prev) => ({ ...prev, scheduledReminders: checked }))
              }
            />
          </div>
        </section>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col-reverse gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isDirty
            ? 'You have unsaved notification changes.'
            : 'Notification settings are up to date.'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="md"
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={handleReset}
          >
            Reset Defaults
          </Button>
          <Button
            variant="primary"
            size="md"
            data-testid="notification-settings-save"
            leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            onClick={handleSave}
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );
};
