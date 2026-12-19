import React, { useRef, useState } from 'react';
import {
  Building2,
  RotateCcw,
  Save,
  Sliders,
  Upload,
} from 'lucide-react';
import { validateEmailFormat, validateMobileNumber } from '../../utils/validation';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { useToast } from '../notifications/useToast';

interface GeneralSettingsState {
  instituteName: string;
  instituteEmail: string;
  contactNumber: string;
  website: string;
  address: string;
  logoUrl: string;
  applicationName: string;
  timezone: string;
  defaultCountryCode: string;
  defaultChannel: 'whatsapp_email' | 'whatsapp_only' | 'email_only';
}

const DEFAULT_GENERAL_SETTINGS: GeneralSettingsState = {
  instituteName: 'TechnoKraft Training & Solution Pvt. Ltd.',
  instituteEmail: 'admissions@tts.net.in',
  contactNumber: '+91 98230 11220',
  website: 'https://tts.net.in/',
  address: 'College Road, Nashik, Maharashtra 422005, India',
  logoUrl: '',
  applicationName: 'TechnoKraft Marketing Hub',
  timezone: 'Asia/Kolkata (IST, UTC+05:30)',
  defaultCountryCode: '+91',
  defaultChannel: 'whatsapp_email',
};

const selectClass =
  'block w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:border-blue-500 cursor-pointer';

export const GeneralSettings: React.FC = () => {
  const { showToast } = useToast();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<GeneralSettingsState>(DEFAULT_GENERAL_SETTINGS);
  const [savedSnapshot, setSavedSnapshot] = useState<GeneralSettingsState>(
    DEFAULT_GENERAL_SETTINGS
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!form.instituteName.trim()) {
      nextErrors.instituteName = 'Institute name is required.';
    }
    const emailErr = validateEmailFormat(form.instituteEmail);
    if (emailErr) {
      nextErrors.instituteEmail = emailErr;
    }
    const phoneErr = validateMobileNumber(form.contactNumber);
    if (phoneErr) {
      nextErrors.contactNumber = phoneErr;
    }
    if (!form.applicationName.trim()) {
      nextErrors.applicationName = 'Application title is required.';
    }
    if (form.website.trim() && !form.website.trim().startsWith('http')) {
      nextErrors.website = 'Website URL must start with http:// or https://.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast({
        type: 'error',
        title: 'Check required fields',
        message: 'Please fix the highlighted fields before saving.',
      });
      return;
    }
    setSavedSnapshot(form);
    showToast({
      type: 'success',
      title: 'General settings saved',
      message: `${form.instituteName} settings updated.`,
    });
  };

  const handleReset = () => {
    setForm(DEFAULT_GENERAL_SETTINGS);
    setSavedSnapshot(DEFAULT_GENERAL_SETTINGS);
    setErrors({});
    showToast({
      type: 'info',
      title: 'General settings reset',
      message: 'Restored default institute and outreach settings.',
    });
  };

  const isDirty = JSON.stringify(form) !== JSON.stringify(savedSnapshot);

  return (
    <form
      onSubmit={handleSave}
      noValidate
      data-testid="general-settings-page"
      className="space-y-5"
    >
      {/* Institute Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Institute Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Basic institute details used in campaign headers and email footers.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-3.5">
              {form.logoUrl ? (
                <img
                  src={form.logoUrl}
                  alt="Institute logo preview"
                  className="h-12 w-12 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 font-display text-sm font-bold text-white dark:bg-blue-500">
                  TK
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Institute Logo
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  PNG, JPG, or SVG image.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
                aria-label="Upload institute logo"
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => logoInputRef.current?.click()}
              >
                Upload Logo
              </Button>
              {form.logoUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>

          <Input
            label="Institute Name"
            required
            placeholder="Enter institute name"
            value={form.instituteName}
            error={errors.instituteName}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, instituteName: e.target.value }));
              setErrors((prev) => ({ ...prev, instituteName: '' }));
            }}
          />

          <Input
            label="Official Email"
            type="email"
            required
            placeholder="Enter official email address"
            value={form.instituteEmail}
            error={errors.instituteEmail}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, instituteEmail: e.target.value }));
              setErrors((prev) => ({ ...prev, instituteEmail: '' }));
            }}
          />

          <Input
            label="Contact Number"
            type="tel"
            required
            placeholder="Enter contact number"
            value={form.contactNumber}
            error={errors.contactNumber}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, contactNumber: e.target.value }));
              setErrors((prev) => ({ ...prev, contactNumber: '' }));
            }}
          />

          <Input
            label="Website URL"
            type="url"
            placeholder="Enter website URL"
            value={form.website}
            error={errors.website}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, website: e.target.value }));
              setErrors((prev) => ({ ...prev, website: '' }));
            }}
          />

          <div className="md:col-span-2">
            <label
              htmlFor="tk-institute-address"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Campus / Office Address
            </label>
            <textarea
              id="tk-institute-address"
              rows={2}
              placeholder="Enter campus or office address"
              value={form.address}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, address: e.target.value }))
              }
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus-visible:border-blue-500"
            />
          </div>
        </div>
      </section>

      {/* Workspace & Outreach Defaults */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Sliders className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Workspace &amp; Outreach Defaults
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              App title, default timezone, and default WhatsApp/Email outreach preferences.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Application Title"
            required
            placeholder="Enter application title"
            value={form.applicationName}
            error={errors.applicationName}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                applicationName: e.target.value,
              }));
              setErrors((prev) => ({ ...prev, applicationName: '' }));
            }}
          />

          <div>
            <label
              htmlFor="tk-timezone"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Timezone
            </label>
            <select
              id="tk-timezone"
              value={form.timezone}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, timezone: e.target.value }))
              }
              className={selectClass}
            >
              <option value="Asia/Kolkata (IST, UTC+05:30)">
                Asia/Kolkata (IST, UTC+05:30)
              </option>
              <option value="Asia/Dubai (GST, UTC+04:00)">
                Asia/Dubai (GST, UTC+04:00)
              </option>
              <option value="Europe/London (GMT, UTC+00:00)">
                Europe/London (GMT, UTC+00:00)
              </option>
              <option value="America/New_York (EST, UTC-05:00)">
                America/New_York (EST, UTC-05:00)
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="tk-country-code"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Default Country Code
            </label>
            <select
              id="tk-country-code"
              value={form.defaultCountryCode}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  defaultCountryCode: e.target.value,
                }))
              }
              className={selectClass}
            >
              <option value="+91">+91 (India)</option>
              <option value="+971">+971 (UAE)</option>
              <option value="+44">+44 (UK)</option>
              <option value="+1">+1 (US / Canada)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="tk-default-channel"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Default Outreach Channel
            </label>
            <select
              id="tk-default-channel"
              value={form.defaultChannel}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  defaultChannel: e.target
                    .value as GeneralSettingsState['defaultChannel'],
                }))
              }
              className={selectClass}
            >
              <option value="whatsapp_email">WhatsApp + Email</option>
              <option value="whatsapp_only">WhatsApp Only</option>
              <option value="email_only">Email Only</option>
            </select>
          </div>
        </div>
      </section>

      {/* Save & Reset Bar */}
      <div className="flex flex-col-reverse gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isDirty
            ? 'You have unsaved changes to general settings.'
            : 'General settings are up to date.'}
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
            type="submit"
            variant="primary"
            size="md"
            data-testid="general-settings-save"
            leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </form>
  );
};

