import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Mail,
  MessageSquare,
  Search,
  Send,
  Square,
  Users,
  X,
} from 'lucide-react';
import type { ModuleRecordRow } from '../../utils/moduleRecords';
import {
  EMAIL_COMPOSER_TEMPLATES,
  extractStudentContactDetail,
  filterStudentsForComposer,
  isStudentEligibleForChannel,
  renderPersonalizedPreview,
  summarizeRecipientAudience,
  WHATSAPP_COMPOSER_TEMPLATES,
  type OutreachChannel,
} from '../../utils/channelWorkspace';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { ConfirmationModal } from '../modals/ConfirmationModal';
import { useToast } from '../notifications/useToast';

const selectClass =
  'block w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:border-blue-500 cursor-pointer';

interface SendCampaignComposerProps {
  channel: OutreachChannel;
  students: ModuleRecordRow[];
  preselectedStudentIds: string[] | null;
  onClearPreselection: () => void;
  onDispatchCampaign: (input: {
    channel: OutreachChannel;
    campaignName: string;
    templateName: string;
    recipients: ModuleRecordRow[];
    scheduleMode: 'now' | 'later';
    scheduledDateTime?: string;
    createdBy: string;
  }) => ModuleRecordRow;
  onNavigate: (routeId: string) => void;
  operatorName: string;
}

export const SendCampaignComposer: React.FC<SendCampaignComposerProps> = ({
  channel,
  students,
  preselectedStudentIds,
  onClearPreselection,
  onDispatchCampaign,
  onNavigate,
  operatorName,
}) => {
  const { showToast } = useToast();
  const isWhatsApp = channel === 'WhatsApp';
  const templates = isWhatsApp
    ? WHATSAPP_COMPOSER_TEMPLATES
    : EMAIL_COMPOSER_TEMPLATES;

  // Student Filter Controls (Course + Batch + Status + Reachable)
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [onlyReachable, setOnlyReachable] = useState(true);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => {
    if (preselectedStudentIds && preselectedStudentIds.length > 0) {
      return new Set(preselectedStudentIds);
    }
    return new Set();
  });

  useEffect(() => {
    if (preselectedStudentIds && preselectedStudentIds.length > 0) {
      setSelectedIds(new Set(preselectedStudentIds));
      setOnlyReachable(false);
    }
  }, [preselectedStudentIds]);

  const [campaignName, setCampaignName] = useState(
    isWhatsApp
      ? 'Course Fee & Batch Update'
      : 'Course Schedule & Placement Notice'
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[1].id);
  const [subject, setSubject] = useState(
    templates[1].subject ?? 'Important Update from TechnoKraft'
  );
  const [messageBody, setMessageBody] = useState(templates[1].body);
  const [scheduleMode, setScheduleMode] = useState<'now' | 'later'>('now');
  const [scheduledDateTime, setScheduledDateTime] = useState('2026-12-18T10:00');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const courseOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.category))).sort(),
    [students]
  );

  const batchOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.channelOrScope))).sort(),
    [students]
  );

  const statusOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.status))),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const base = filterStudentsForComposer({
      students,
      channel,
      query: searchQuery,
      courseFilter,
      batchFilter,
      statusFilter,
      onlyReachable,
    });
    const list = showSelectedOnly
      ? base.filter((s) => selectedIds.has(s.id))
      : base;
    if (selectedIds.size === 0) return list;
    return [...list].sort((a, b) => {
      const aSelected = selectedIds.has(a.id) ? 0 : 1;
      const bSelected = selectedIds.has(b.id) ? 0 : 1;
      return aSelected - bSelected;
    });
  }, [
    students,
    channel,
    searchQuery,
    courseFilter,
    batchFilter,
    statusFilter,
    onlyReachable,
    showSelectedOnly,
    selectedIds,
  ]);

  const selectedStudents = useMemo(
    () => students.filter((s) => selectedIds.has(s.id)),
    [students, selectedIds]
  );

  const eligibleSelectedStudents = useMemo(
    () =>
      selectedStudents.filter((s) =>
        isStudentEligibleForChannel(s, channel)
      ),
    [selectedStudents, channel]
  );

  const skippedCount = selectedStudents.length - eligibleSelectedStudents.length;

  const allFilteredSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((s) => selectedIds.has(s.id));

  const previewStudent =
    eligibleSelectedStudents[0] ?? selectedStudents[0] ?? filteredStudents[0];

  const handleToggleStudent = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        for (const s of filteredStudents) next.delete(s.id);
      } else {
        for (const s of filteredStudents) next.add(s.id);
      }
      return next;
    });
  };

  const handleSelectAllEligible = () => {
    const eligibleIds = students
      .filter((s) => isStudentEligibleForChannel(s, channel))
      .map((s) => s.id);
    setSelectedIds(new Set(eligibleIds));
    showToast({
      type: 'info',
      title: 'All reachable students selected',
      message: isWhatsApp
        ? `Selected all ${eligibleIds.length} students with valid mobile numbers.`
        : `Selected all ${eligibleIds.length} students with valid email addresses.`,
    });
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
    setShowSelectedOnly(false);
    onClearPreselection();
  };

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = templates.find((t) => t.id === templateId);
    if (tpl) {
      setMessageBody(tpl.body);
      if (!isWhatsApp && tpl.subject) {
        setSubject(tpl.subject);
      }
    }
  };

  const handleInsertVariable = (token: string) => {
    setMessageBody((prev) =>
      prev.endsWith(' ') || prev.length === 0 ? `${prev}${token}` : `${prev} ${token}`
    );
  };

  const handleOpenSendConfirmation = () => {
    if (!campaignName.trim()) {
      showToast({
        type: 'error',
        title: 'Campaign title required',
        message: 'Enter a clear campaign name before sending.',
      });
      return;
    }
    if (eligibleSelectedStudents.length === 0) {
      showToast({
        type: 'error',
        title: 'No reachable students selected',
        message: isWhatsApp
          ? 'Select at least one student with a valid mobile number.'
          : 'Select at least one student with a valid email address.',
      });
      return;
    }
    if (!messageBody.trim()) {
      showToast({
        type: 'error',
        title: 'Message body required',
        message: 'Write a message or choose a template to send.',
      });
      return;
    }
    if (!isWhatsApp && !subject.trim()) {
      showToast({
        type: 'error',
        title: 'Email subject required',
        message: 'Enter a subject line for this email campaign.',
      });
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSend = () => {
    const activeTemplate =
      templates.find((t) => t.id === selectedTemplateId)?.name ?? 'custom';
    const created = onDispatchCampaign({
      channel,
      campaignName: campaignName.trim(),
      templateName: activeTemplate,
      recipients: eligibleSelectedStudents,
      scheduleMode,
      scheduledDateTime,
      createdBy: operatorName,
    });

    onClearPreselection();
    setSelectedIds(new Set());
    setShowSelectedOnly(false);

    const campaignsRoute = isWhatsApp ? 'whatsapp-campaigns' : 'email-campaigns';
    showToast({
      type: 'success',
      title:
        scheduleMode === 'later'
          ? `${channel} campaign scheduled`
          : `${channel} sent to ${eligibleSelectedStudents.length} students`,
      message: `${created.primary} (${created.id}) saved to ${channel} Campaigns.`,
      action: {
        label: 'View Campaigns',
        onClick: () => onNavigate(campaignsRoute),
      },
    });
  };

  return (
    <div
      data-testid={isWhatsApp ? 'whatsapp-send-composer' : 'email-send-composer'}
      className="grid grid-cols-1 gap-5 xl:grid-cols-12"
    >
      {/* Left Column: Filter & Select Students */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs xl:col-span-7 dark:border-slate-800 dark:bg-slate-900 flex flex-col">
        <div className="border-b border-slate-200 p-4 sm:px-5 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  isWhatsApp
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                    : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
                }`}
              >
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
                  1. Filter &amp; Select Target Students
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Filter by course, batch, or status and pick specific or all students
                </p>
              </div>
            </div>

            <span
              data-testid="composer-selected-badge"
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums ${
                eligibleSelectedStudents.length > 0
                  ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {eligibleSelectedStudents.length} ready to send
            </span>
          </div>

          {preselectedStudentIds && preselectedStudentIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
              <span>
                Loaded <strong>{preselectedStudentIds.length}</strong> student
                {preselectedStudentIds.length === 1 ? '' : 's'} from your selection
                {skippedCount > 0
                  ? ` (${skippedCount} skipped because missing ${isWhatsApp ? 'mobile number' : 'email address'})`
                  : '.'}
              </span>
              <button
                type="button"
                onClick={handleClearSelection}
                className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>
          )}

          {/* Filter Row */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, ID..."
                aria-label="Filter students in composer"
                className="block w-full min-h-[38px] rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <select
                aria-label="Filter by course"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Courses</option>
                {courseOptions.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                aria-label="Filter by batch"
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Batches</option>
                {batchOptions.map((batch) => (
                  <option key={batch} value={batch}>
                    {batch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                aria-label="Filter by student status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={selectClass}
              >
                <option value="ALL">All Statuses</option>
                {statusOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selection & Filter Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyReachable}
                  onChange={(e) => setOnlyReachable(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>
                  {isWhatsApp ? 'Has mobile number' : 'Has email address'}
                </span>
              </label>

              {selectedIds.size > 0 && (
                <label className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSelectedOnly}
                    onChange={(e) => setShowSelectedOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>Selected only ({selectedIds.size})</span>
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="composer-select-all-filtered"
                onClick={handleSelectAllFiltered}
                disabled={filteredStudents.length === 0}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                {allFilteredSelected ? (
                  <CheckSquare className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                ) : (
                  <Square className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                )}
                {allFilteredSelected
                  ? `Unselect Filtered (${filteredStudents.length})`
                  : `Select Filtered (${filteredStudents.length})`}
              </button>

              <button
                type="button"
                data-testid="composer-select-all-eligible"
                onClick={handleSelectAllEligible}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-blue-950/40 cursor-pointer"
              >
                Select All Reachable
              </button>

              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Student Picker List */}
        <div className="max-h-[430px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filteredStudents.length === 0 ? (
            <div className="px-5 py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              No students match your current search or filters.
            </div>
          ) : (
            filteredStudents.slice(0, 100).map((student) => {
              const isChecked = selectedIds.has(student.id);
              const eligible = isStudentEligibleForChannel(student, channel);
              const contactDetail = extractStudentContactDetail(student, channel);
              return (
                <label
                  key={student.id}
                  className={`flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5 transition-colors cursor-pointer ${
                    isChecked
                      ? 'bg-blue-50/50 dark:bg-blue-950/25'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleStudent(student.id)}
                      aria-label={`Select ${student.primary}`}
                      className="h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                          {student.primary}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {student.id}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {contactDetail} · {student.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-0.5 text-right">
                    <span
                      className={`text-[11px] font-medium ${
                        eligible
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {student.channelOrScope}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {student.status}
                    </span>
                  </div>
                </label>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 text-[11px] text-slate-500 sm:px-5 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            Showing {Math.min(100, filteredStudents.length)} of{' '}
            {filteredStudents.length} matching students
            {filteredStudents.length > 100
              ? ' (use Select Filtered to select all matching)'
              : ''}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('students-all')}
            className="font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
          >
            Open Full Student Directory
          </button>
        </div>
      </section>

      {/* Right Column: Compose Message & Preview */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-3.5 dark:border-slate-800">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isWhatsApp
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
            }`}
          >
            {isWhatsApp ? (
              <MessageSquare className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Mail className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              2. Compose {channel} &amp; Send
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose a template or write a personalized message for selected students
            </p>
          </div>
        </div>

        <div className="space-y-3.5">
          <Input
            label="Campaign Title"
            required
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            placeholder="Enter campaign title"
          />

          <div>
            <label
              htmlFor="tk-composer-template"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Message Template
            </label>
            <select
              id="tk-composer-template"
              value={selectedTemplateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className={selectClass}
            >
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name} ({tpl.category})
                </option>
              ))}
            </select>
          </div>

          {!isWhatsApp && (
            <Input
              label="Email Subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter email subject line"
            />
          )}

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
              <label
                htmlFor="tk-composer-body"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Message Content
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleInsertVariable('{{student_name}}')}
                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                >
                  + Name
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertVariable('{{course}}')}
                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                >
                  + Course
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertVariable('{{batch}}')}
                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                >
                  + Batch
                </button>
              </div>
            </div>
            <textarea
              id="tk-composer-body"
              rows={isWhatsApp ? 4 : 5}
              value={messageBody}
              onChange={(e) => setMessageBody(e.target.value)}
              placeholder={`Enter ${channel} message content`}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tk-composer-schedule"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Send Timing
              </label>
              <select
                id="tk-composer-schedule"
                value={scheduleMode}
                onChange={(e) =>
                  setScheduleMode(e.target.value as 'now' | 'later')
                }
                className={selectClass}
              >
                <option value="now">Send Immediately</option>
                <option value="later">Schedule for Later</option>
              </select>
            </div>

            {scheduleMode === 'later' && (
              <Input
                label="Schedule Date & Time"
                type="datetime-local"
                value={scheduledDateTime}
                onChange={(e) => setScheduledDateTime(e.target.value)}
                className="dark:[color-scheme:dark]"
              />
            )}
          </div>

          {/* Live Personalized Preview */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/60 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold uppercase tracking-wide">
                Live Preview
              </span>
              {previewStudent && (
                <span className="truncate">
                  Sample: {previewStudent.primary} ({previewStudent.category})
                </span>
              )}
            </div>
            {!isWhatsApp && (
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Subject: {renderPersonalizedPreview(subject, previewStudent)}
              </p>
            )}
            <p className="whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-300">
              {renderPersonalizedPreview(messageBody, previewStudent)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {eligibleSelectedStudents.length === 0
              ? 'Select 1 or more students on the left'
              : `Ready: ${summarizeRecipientAudience(eligibleSelectedStudents)}`}
          </span>
          <Button
            variant="primary"
            size="md"
            disabled={eligibleSelectedStudents.length === 0}
            data-testid="composer-send-submit"
            leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
            onClick={handleOpenSendConfirmation}
          >
            {scheduleMode === 'later'
              ? `Schedule ${channel} (${eligibleSelectedStudents.length})`
              : `Send ${channel} (${eligibleSelectedStudents.length})`}
          </Button>
        </div>
      </section>

      <ConfirmationModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSend}
        variant="info"
        title={
          scheduleMode === 'later'
            ? `Schedule ${channel} Campaign?`
            : `Send ${channel} to ${eligibleSelectedStudents.length} Student${
                eligibleSelectedStudents.length === 1 ? '' : 's'
              }?`
        }
        description={
          scheduleMode === 'later'
            ? `This campaign will be scheduled for ${scheduledDateTime.replace('T', ' ')} and saved to ${channel} Campaigns.`
            : `Messages will be dispatched immediately to all selected students and recorded in ${channel} Campaigns.`
        }
        confirmLabel={
          scheduleMode === 'later'
            ? 'Confirm Schedule'
            : `Send ${channel} Now`
        }
        affectedCount={eligibleSelectedStudents.length}
        details={[
          { label: 'Campaign', value: campaignName },
          { label: 'Channel', value: channel },
          {
            label: 'Target Audience',
            value: summarizeRecipientAudience(eligibleSelectedStudents),
          },
          {
            label: 'Sample Recipients',
            value: eligibleSelectedStudents
              .slice(0, 3)
              .map((s) => s.primary)
              .join(', '),
          },
        ]}
      />
    </div>
  );
};
