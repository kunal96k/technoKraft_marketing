import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  Save,
  Send,
  Sliders,
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { ToggleSwitch } from '../common/ToggleSwitch';
import { ConfirmationModal } from '../modals/ConfirmationModal';
import { useToast } from '../notifications/useToast';

const selectClass =
  'block w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:border-blue-500 cursor-pointer';

export const CreateCampaignPanel: React.FC<{
  channel: 'WhatsApp' | 'Email';
  onLaunchReview: () => void;
}> = ({ channel, onLaunchReview }) => {
  const { showToast } = useToast();
  const [name, setName] = useState(
    channel === 'WhatsApp'
      ? 'Winter Full-Stack Batch Fee Reminder'
      : 'Spring 2027 Placement Readiness Digest'
  );
  const [audience, setAudience] = useState('Enrolled Full-Stack Batch (2,500)');
  const [template, setTemplate] = useState(
    channel === 'WhatsApp'
      ? 'fee_reminder_final_en_IN'
      : 'placement_drive_newsletter_v2'
  );
  const [subject, setSubject] = useState(
    'Important Update: Upcoming Batch Schedule & Placement Workshop'
  );
  const [scheduleMode, setScheduleMode] = useState<'now' | 'later'>('now');
  const [scheduledDateTime, setScheduledDateTime] = useState('2026-12-18T10:00');

  return (
    <div
      data-testid="create-campaign-panel"
      className="grid grid-cols-1 gap-5 lg:grid-cols-3"
    >
      <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              channel === 'WhatsApp'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
            }`}
          >
            {channel === 'WhatsApp' ? (
              <MessageSquare className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Mail className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Configure {channel} Campaign
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select target student cohort, approved template, and dispatch schedule.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Campaign Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="tk-campaign-audience"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Target Student Cohort
            </label>
            <select
              id="tk-campaign-audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className={selectClass}
            >
              <option value="Enrolled Full-Stack Batch (2,500)">
                Enrolled Full-Stack Batch (2,500)
              </option>
              <option value="2026 Prospective Leads (3,420)">
                2026 Prospective Leads (3,420)
              </option>
              <option value="CS Final-Year Students (1,840)">
                CS Final-Year Students (1,840)
              </option>
              <option value="Alumni Referral Network (980)">
                Alumni Referral Network (980)
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="tk-campaign-template"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Approved {channel} Template
            </label>
            <select
              id="tk-campaign-template"
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className={selectClass}
            >
              {channel === 'WhatsApp' ? (
                <>
                  <option value="fee_reminder_final_en_IN">
                    fee_reminder_final_en_IN
                  </option>
                  <option value="admission_welcome_v2_en_IN">
                    admission_welcome_v2_en_IN
                  </option>
                  <option value="placement_drive_invite_en_IN">
                    placement_drive_invite_en_IN
                  </option>
                </>
              ) : (
                <>
                  <option value="placement_drive_newsletter_v2">
                    placement_drive_newsletter_v2
                  </option>
                  <option value="batch_orientation_welcome">
                    batch_orientation_welcome
                  </option>
                  <option value="scholarship_cutoff_alert">
                    scholarship_cutoff_alert
                  </option>
                </>
              )}
            </select>
          </div>

          {channel === 'Email' && (
            <div className="sm:col-span-2">
              <Input
                label="Email Subject Line"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="tk-dispatch-timing"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Dispatch Schedule
            </label>
            <select
              id="tk-dispatch-timing"
              value={scheduleMode}
              onChange={(e) =>
                setScheduleMode(e.target.value as 'now' | 'later')
              }
              className={selectClass}
            >
              <option value="now">Send Immediately After Review</option>
              <option value="later">Schedule Date &amp; Time</option>
            </select>
          </div>

          {scheduleMode === 'later' && (
            <Input
              label="Scheduled Timestamp"
              type="datetime-local"
              value={scheduledDateTime}
              onChange={(e) => setScheduledDateTime(e.target.value)}
              className="dark:[color-scheme:dark]"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Button
            variant="outline"
            size="md"
            leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            onClick={() =>
              showToast({
                type: 'info',
                title: 'Campaign draft saved',
                message: `${name} stored in drafts for coordinator review.`,
              })
            }
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
            onClick={onLaunchReview}
          >
            Review &amp; Launch
          </Button>
        </div>
      </div>

      {/* Live Preview */}
      <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
          Message Preview
        </h3>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 space-y-2">
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {channel === 'Email' ? subject : 'TechnoKraft Training & Solution'}
          </p>
          <p>
            Hello {'{{student_name}}'}, your {channel} dispatch using template{' '}
            <span className="font-mono text-blue-600 dark:text-blue-400">
              {template}
            </span>{' '}
            is ready for <span className="font-medium">{audience}</span>.
          </p>
          <p className="pt-1 text-[11px] text-slate-500 dark:text-slate-400">
            TechnoKraft Training &amp; Solution · tts.net.in
          </p>
        </div>
      </aside>
    </div>
  );
};

export const ChannelSettingsPanel: React.FC<{
  channel: 'WhatsApp' | 'Email';
}> = ({ channel }) => {
  const { showToast } = useToast();
  const [confirmSave, setConfirmSave] = useState(false);

  // WhatsApp settings state
  const [phoneNumberId, setPhoneNumberId] = useState('109482756392014');
  const [wabaId, setWabaId] = useState('391048275190332');
  const [rateLimit, setRateLimit] = useState('80');
  const [webhookEnabled, setWebhookEnabled] = useState(true);

  // Email settings state
  const [senderName, setSenderName] = useState('TechnoKraft Admissions');
  const [senderEmail, setSenderEmail] = useState('outreach@tts.net.in');
  const [smtpHost, setSmtpHost] = useState('smtp.tts.net.in');
  const [smtpPort, setSmtpPort] = useState('587');
  const [tlsEnabled, setTlsEnabled] = useState(true);

  const webhookUrl = 'https://hub.tts.net.in/webhooks/meta-cloud-v21';

  return (
    <div
      data-testid="channel-settings-panel"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Sliders className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              {channel === 'WhatsApp'
                ? 'WhatsApp Cloud API Configuration'
                : 'Institutional SMTP & Sender Configuration'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {channel === 'WhatsApp'
                ? 'Verify Meta Business identifiers, webhook callback, and throughput guardrails.'
                : 'Manage verified sender identity, SMTP relay settings, and bounce safeguards.'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Gateway Ready
        </span>
      </div>

      {channel === 'WhatsApp' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Phone Number ID"
            placeholder="Enter phone number ID"
            value={phoneNumberId}
            onChange={(e) => setPhoneNumberId(e.target.value)}
          />
          <Input
            label="WhatsApp Business Account ID"
            placeholder="Enter business account ID"
            value={wabaId}
            onChange={(e) => setWabaId(e.target.value)}
          />
          <Input
            label="Max Throughput (Msgs / Second)"
            type="number"
            placeholder="Enter messages per second limit"
            value={rateLimit}
            onChange={(e) => setRateLimit(e.target.value)}
          />
          <Input
            label="Webhook Callback Endpoint"
            value={webhookUrl}
            readOnly
            rightAdornment={
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(webhookUrl).catch(() => {});
                  showToast({
                    type: 'success',
                    title: 'Webhook URL copied',
                    message: 'Callback URL copied to clipboard.',
                  });
                }}
                className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
              >
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy
              </button>
            }
          />
          <div className="md:col-span-2 border-t border-slate-100 pt-2 dark:border-slate-800">
            <ToggleSwitch
              label="Verify Meta Webhook Signatures (X-Hub-Signature-256)"
              description="Reject unverified delivery receipt payloads before logging."
              checked={webhookEnabled}
              onChange={setWebhookEnabled}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Verified Sender Name"
            placeholder="Enter verified sender name"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
          />
          <Input
            label="From Email Address"
            type="email"
            placeholder="Enter sender email address"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
          />
          <Input
            label="SMTP Relay Host"
            placeholder="Enter SMTP host"
            value={smtpHost}
            onChange={(e) => setSmtpHost(e.target.value)}
          />
          <Input
            label="SMTP Port"
            type="number"
            placeholder="Enter SMTP port"
            value={smtpPort}
            onChange={(e) => setSmtpPort(e.target.value)}
          />
          <div className="md:col-span-2 border-t border-slate-100 pt-2 dark:border-slate-800">
            <ToggleSwitch
              label="Require STARTTLS Encryption & DKIM Signing"
              description="Ensure all institutional outreach emails use authenticated TLS transport."
              checked={tlsEnabled}
              onChange={setTlsEnabled}
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Button
          variant="outline"
          size="md"
          onClick={() =>
            showToast({
              type: 'success',
              title: `${channel} connection verified`,
              message: `Test handshake succeeded in 142 ms.`,
            })
          }
        >
          Test Connection
        </Button>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setConfirmSave(true)}
        >
          Save Configuration
        </Button>
      </div>

      <ConfirmationModal
        isOpen={confirmSave}
        onClose={() => setConfirmSave(false)}
        onConfirm={() => {
          showToast({
            type: 'success',
            title: `${channel} configuration saved`,
            message: 'Channel gateway preferences updated for this session.',
          });
        }}
        variant="info"
        title={`Save ${channel} Gateway Settings?`}
        description="Updated sender credentials and throughput rules will apply to new outbound dispatches."
        confirmLabel="Save Settings"
      />
    </div>
  );
};
