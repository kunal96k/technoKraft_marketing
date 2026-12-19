import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Edit3,
  FileText,
  Mail,
  MessageSquare,
  Save,
  Send,
  Users,
} from 'lucide-react';
import {
  formatIsoDateDisplay,
  type ModuleRecordRow,
  type RecordTone,
} from '../../utils/moduleRecords';
import type { ValidationErrors } from '../../utils/validation';
import { Button } from '../common/Button';
import { CourseTypeahead } from '../common/CourseTypeahead';
import { Input } from '../common/Input';
import { BaseModal } from '../modals/BaseModal';

const selectClass =
  'block w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:border-blue-500 cursor-pointer';

const TEMPLATE_CATEGORIES = ['Utility', 'Marketing', 'Academic Notice'] as const;
const TEMPLATE_LANGUAGES = ['en_IN', 'en_US', 'hi_IN'] as const;
const TEMPLATE_STATUSES: Array<{ label: string; tone: RecordTone }> = [
  { label: 'Approved', tone: 'emerald' },
  { label: 'In Review', tone: 'blue' },
  { label: 'Pending', tone: 'amber' },
  { label: 'Rejected', tone: 'rose' },
];

const CAMPAIGN_STATUSES: Array<{ label: string; tone: RecordTone }> = [
  { label: 'Completed', tone: 'emerald' },
  { label: 'Sending', tone: 'blue' },
  { label: 'Scheduled', tone: 'slate' },
  { label: 'Paused', tone: 'amber' },
  { label: 'Queued', tone: 'blue' },
];

function extractTemplateLanguage(row: ModuleRecordRow): string {
  if (row.templateMeta?.language) return row.templateMeta.language;
  const parts = row.secondary.split('·').map((s) => s.trim());
  const found = parts.find((p) => TEMPLATE_LANGUAGES.includes(p as 'en_IN'));
  return found ?? 'en_IN';
}

function getDefaultTemplateBody(row: ModuleRecordRow, channel: 'WhatsApp' | 'Email'): string {
  if (row.templateMeta?.body) return row.templateMeta.body;
  if (channel === 'Email') {
    return `Hello {{student_name}},\n\nGreetings from TechnoKraft Institute. Please review the latest update regarding your {{course_name}} enrollment.\n\nRegards,\nTechnoKraft Admissions Team`;
  }
  return `Hi {{student_name}}, thank you for connecting with TechnoKraft. Here is an update for your {{course_name}} batch ({{batch_name}}).`;
}

/* -------------------------------------------------------------------------- */
/* 1. TEMPLATE VIEW / EDIT / CREATE MODAL                                     */
/* -------------------------------------------------------------------------- */

interface TemplateViewEditModalProps {
  isOpen: boolean;
  mode: 'view' | 'edit' | 'create';
  channel: 'WhatsApp' | 'Email';
  row: ModuleRecordRow | null;
  operatorName: string;
  onClose: () => void;
  onSwitchMode: (mode: 'view' | 'edit') => void;
  onSaveTemplate: (updatedRow: ModuleRecordRow, isCreate: boolean) => void;
}

export const TemplateViewEditModal: React.FC<TemplateViewEditModalProps> = ({
  isOpen,
  mode,
  channel,
  row,
  operatorName,
  onClose,
  onSwitchMode,
  onSaveTemplate,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(TEMPLATE_CATEGORIES[0]);
  const [language, setLanguage] = useState<string>(TEMPLATE_LANGUAGES[0]);
  const [status, setStatus] = useState('Approved');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (mode === 'create' || !row) {
      setName('');
      setCategory(TEMPLATE_CATEGORIES[0]);
      setLanguage(TEMPLATE_LANGUAGES[0]);
      setStatus('Approved');
      setSubject(channel === 'Email' ? 'TechnoKraft Course & Batch Update' : '');
      setBody(
        channel === 'Email'
          ? 'Hello {{student_name}},\n\nPlease find your updated batch schedule and fee details attached.\n\nRegards,\nTechnoKraft Team'
          : 'Hello {{student_name}}, your {{course_name}} batch update from TechnoKraft is ready.'
      );
      return;
    }

    setName(row.primary);
    setCategory(row.category || TEMPLATE_CATEGORIES[0]);
    setLanguage(extractTemplateLanguage(row));
    setStatus(row.status || 'Approved');
    setSubject(
      row.templateMeta?.subject ??
        (channel === 'Email' ? `${row.primary.replace(/_/g, ' ')} — TechnoKraft Update` : '')
    );
    setBody(getDefaultTemplateBody(row, channel));
  }, [isOpen, mode, row, channel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: ValidationErrors = {};
    if (!name.trim() || name.trim().length < 3) {
      nextErrors.name = 'Template name must be at least 3 characters.';
    }
    if (channel === 'Email' && !subject.trim()) {
      nextErrors.subject = 'Email subject line is required.';
    }
    if (!body.trim() || body.trim().length < 10) {
      nextErrors.body = 'Template message content must be at least 10 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const statusObj =
      TEMPLATE_STATUSES.find((s) => s.label === status) ?? TEMPLATE_STATUSES[0];
    const isoDate = '2026-12-18';
    const updatedAt = formatIsoDateDisplay(isoDate);
    const cleanName = name.trim();

    if (mode === 'create' || !row) {
      const created: ModuleRecordRow = {
        id: `TPL-${Math.floor(400 + Math.random() * 500)}`,
        primary: cleanName,
        secondary: `${channel} Template · ${language}`,
        category,
        channelOrScope: channel,
        createdBy: operatorName,
        metricValue: 0,
        metricDisplay: '0 runs',
        status: statusObj.label,
        statusTone: statusObj.tone,
        isoDate,
        updatedAt,
        templateMeta: {
          language,
          subject: channel === 'Email' ? subject.trim() : undefined,
          body: body.trim(),
        },
      };
      onSaveTemplate(created, true);
      return;
    }

    const updated: ModuleRecordRow = {
      ...row,
      primary: cleanName,
      secondary: `${channel} Template · ${language}`,
      category,
      status: statusObj.label,
      statusTone: statusObj.tone,
      isoDate,
      updatedAt,
      templateMeta: {
        language,
        subject: channel === 'Email' ? subject.trim() : undefined,
        body: body.trim(),
      },
    };
    onSaveTemplate(updated, false);
  };

  const isView = mode === 'view' && Boolean(row);

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        mode === 'create'
          ? `Create ${channel} Template`
          : isView
          ? row?.primary ?? `${channel} Template`
          : `Edit Template: ${row?.primary ?? ''}`
      }
      subtitle={
        mode === 'create'
          ? `Configure reusable ${channel} message template variables and approval status`
          : `${row?.id ?? ''} · ${channel} · ${language}`
      }
      headerIcon={
        channel === 'WhatsApp' ? (
          <MessageSquare className="h-5 w-5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Mail className="h-5 w-5 text-blue-600" aria-hidden="true" />
        )
      }
      size="lg"
      footer={
        isView ? (
          <div className="flex w-full items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              data-testid="template-modal-edit-toggle"
              leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => onSwitchMode('edit')}
            >
              Edit Template
            </Button>
          </div>
        ) : (
          <div className="flex w-full items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (mode === 'edit' && row) {
                  onSwitchMode('view');
                } else {
                  onClose();
                }
              }}
            >
              {mode === 'edit' && row ? 'Back to View' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              form="tk-template-edit-form"
              variant="primary"
              size="sm"
              data-testid="template-modal-save-btn"
              leftIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {mode === 'create' ? 'Create Template' : 'Save Template'}
            </Button>
          </div>
        )
      }
    >
      {isView && row ? (
        <div data-testid="template-view-modal-body" className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Approval
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {row.status}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Category
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {row.category}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Language
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {language}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Usage Count
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {row.metricDisplay}
              </p>
            </div>
          </div>

          {channel === 'Email' && subject && (
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Email Subject Line
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {subject}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Template Body Preview
            </p>
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {body}
            </pre>
          </div>
        </div>
      ) : (
        <form
          id="tk-template-edit-form"
          data-testid="template-edit-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Input
              label="Template Name"
              required
              placeholder="Enter template identifier name"
              value={name}
              error={errors.name}
              data-testid="template-input-name"
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({ ...prev, name: '' }));
              }}
            />

            <div>
              <label
                htmlFor="tk-template-category"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Category
              </label>
              <select
                id="tk-template-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={selectClass}
              >
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tk-template-language"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Language
              </label>
              <select
                id="tk-template-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={selectClass}
              >
                {TEMPLATE_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tk-template-status"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Approval Status
              </label>
              <select
                id="tk-template-status"
                data-testid="template-select-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={selectClass}
              >
                {TEMPLATE_STATUSES.map((st) => (
                  <option key={st.label} value={st.label}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {channel === 'Email' && (
            <Input
              label="Email Subject Line"
              required
              placeholder="Enter email subject line"
              value={subject}
              error={errors.subject}
              data-testid="template-input-subject"
              onChange={(e) => {
                setSubject(e.target.value);
                setErrors((prev) => ({ ...prev, subject: '' }));
              }}
            />
          )}

          <div>
            <label
              htmlFor="tk-template-body"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Message Content <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="tk-template-body"
              rows={5}
              data-testid="template-input-body"
              placeholder="Enter message template text using variables like {{student_name}} and {{course_name}}"
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setErrors((prev) => ({ ...prev, body: '' }));
              }}
              className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                errors.body
                  ? 'border-rose-500 focus-visible:border-rose-500'
                  : 'border-slate-300 focus-visible:border-blue-600 dark:border-slate-700'
              }`}
            />
            {errors.body && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.body}
              </p>
            )}
          </div>
        </form>
      )}
    </BaseModal>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. CAMPAIGN VIEW & EDIT MODAL                                              */
/* -------------------------------------------------------------------------- */

interface CampaignViewEditModalProps {
  isOpen: boolean;
  mode: 'view' | 'edit';
  channel: 'WhatsApp' | 'Email';
  row: ModuleRecordRow | null;
  onClose: () => void;
  onSwitchMode: (mode: 'view' | 'edit') => void;
  onSaveCampaign: (updatedRow: ModuleRecordRow) => void;
}

export const CampaignViewEditModal: React.FC<CampaignViewEditModalProps> = ({
  isOpen,
  mode,
  channel,
  row,
  onClose,
  onSwitchMode,
  onSaveCampaign,
}) => {
  const [campaignName, setCampaignName] = useState('');
  const [courseAudience, setCourseAudience] = useState('');
  const [status, setStatus] = useState('Completed');
  const [dispatchDate, setDispatchDate] = useState('2026-12-18');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (!isOpen || !row) return;
    setErrors({});
    setCampaignName(row.primary);
    setCourseAudience(row.category);
    setStatus(row.status);
    setDispatchDate(row.isoDate || '2026-12-18');
    setNotes(row.campaignMeta?.notes ?? '');
  }, [isOpen, row]);

  if (!row) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: ValidationErrors = {};
    if (!campaignName.trim() || campaignName.trim().length < 3) {
      nextErrors.campaignName = 'Campaign title must be at least 3 characters.';
    }
    if (!courseAudience.trim()) {
      nextErrors.courseAudience = 'Select or enter a target course or audience.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const statusObj =
      CAMPAIGN_STATUSES.find((s) => s.label === status) ?? CAMPAIGN_STATUSES[0];
    const cleanDate = dispatchDate || row.isoDate;

    onSaveCampaign({
      ...row,
      primary: campaignName.trim(),
      category: courseAudience.trim(),
      status: statusObj.label,
      statusTone: statusObj.tone,
      isoDate: cleanDate,
      updatedAt: formatIsoDateDisplay(cleanDate),
      campaignMeta: {
        ...row.campaignMeta,
        notes: notes.trim() || undefined,
      },
    });
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'view' ? row.primary : `Edit Campaign: ${row.primary}`}
      subtitle={`${row.id} · ${channel} Outreach · ${row.metricDisplay} recipients`}
      headerIcon={<Send className="h-5 w-5" aria-hidden="true" />}
      size="lg"
      footer={
        mode === 'view' ? (
          <div className="flex w-full items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              data-testid="campaign-modal-edit-toggle"
              leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => onSwitchMode('edit')}
            >
              Edit Campaign
            </Button>
          </div>
        ) : (
          <div className="flex w-full items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSwitchMode('view')}
            >
              Back to View
            </Button>
            <Button
              type="submit"
              form="tk-campaign-edit-form"
              variant="primary"
              size="sm"
              data-testid="campaign-modal-save-btn"
              leftIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Save Campaign
            </Button>
          </div>
        )
      }
    >
      {mode === 'view' ? (
        <div data-testid="campaign-view-modal-body" className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
            {row.secondary}
          </div>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <dt className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <FileText className="h-3 w-3" aria-hidden="true" /> Target Course / Audience
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {row.category}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <dt className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Users className="h-3 w-3" aria-hidden="true" /> Recipients Count
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {row.metricDisplay} students
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Campaign Status
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {row.status}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <dt className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Calendar className="h-3 w-3" aria-hidden="true" /> Dispatch Date
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {row.updatedAt}
              </dd>
            </div>
          </dl>
          {row.campaignMeta?.notes && (
            <div className="rounded-xl border border-slate-200 p-3.5 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
              <p className="mb-1 font-semibold text-slate-500 dark:text-slate-400">
                Operator Notes
              </p>
              <p>{row.campaignMeta.notes}</p>
            </div>
          )}
        </div>
      ) : (
        <form
          id="tk-campaign-edit-form"
          data-testid="campaign-edit-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <Input
            label="Campaign Title"
            required
            placeholder="Enter campaign title"
            value={campaignName}
            error={errors.campaignName}
            data-testid="campaign-input-name"
            onChange={(e) => {
              setCampaignName(e.target.value);
              setErrors((prev) => ({ ...prev, campaignName: '' }));
            }}
          />

          <CourseTypeahead
            label="Course / Target Audience"
            required
            value={courseAudience}
            error={errors.courseAudience}
            onChange={(val) => {
              setCourseAudience(val);
              setErrors((prev) => ({ ...prev, courseAudience: '' }));
            }}
            testId="campaign-edit-course"
          />

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tk-campaign-status"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Status
              </label>
              <select
                id="tk-campaign-status"
                data-testid="campaign-select-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={selectClass}
              >
                {CAMPAIGN_STATUSES.map((st) => (
                  <option key={st.label} value={st.label}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Dispatch Date"
              type="date"
              value={dispatchDate}
              onChange={(e) => setDispatchDate(e.target.value)}
              className="dark:[color-scheme:dark]"
            />
          </div>

          <div>
            <label
              htmlFor="tk-campaign-notes"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Campaign Notes (Optional)
            </label>
            <textarea
              id="tk-campaign-notes"
              rows={3}
              placeholder="Enter optional campaign remarks or target batch notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </form>
      )}
    </BaseModal>
  );
};
