import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
  Save,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { DEFAULT_COURSE_NAME } from '../../utils/coursesCatalog';
import type { ModuleDatasetConfig, ModuleRecordRow } from '../../utils/moduleRecords';
import {
  computeStudentsSummary,
  parseStudentsCsv,
  SAMPLE_STUDENT_CSV,
  type CreateStudentInput,
  type ParsedStudentCsvRow,
  type StudentStatusLabel,
} from '../../utils/studentsWorkspace';
import {
  validateEmailFormat,
  validateMobileNumber,
  type ValidationErrors,
} from '../../utils/validation';
import { Button } from '../common/Button';
import { CourseTypeahead } from '../common/CourseTypeahead';
import { Input } from '../common/Input';
import { BaseModal } from '../modals/BaseModal';
import { ConfirmationModal } from '../modals/ConfirmationModal';
import { useToast } from '../notifications/useToast';
import { ModuleDataTable } from './ModuleDataTable';

const selectClass =
  'block w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus-visible:border-blue-500 cursor-pointer';

const LEAD_SOURCE_OPTIONS = [
  'Campus Admission',
  'Walk-in Enquiry',
  'Website Enquiry',
  'Referral',
  'Social Media',
  'Placement Drive',
];

const STUDENT_STATUS_OPTIONS: StudentStatusLabel[] = [
  'Admitted',
  'Active',
  'Enrolled',
  'New',
  'Pending',
  'Follow-up',
];

/* -------------------------------------------------------------------------- */
/* 1. ALL STUDENTS WORKSPACE                                                  */
/* -------------------------------------------------------------------------- */

interface AllStudentsWorkspaceProps {
  dataset: ModuleDatasetConfig;
  onRowsChange: (nextRows: ModuleRecordRow[]) => void;
  onUpdateStudent: (
    id: string,
    patch: {
      fullName: string;
      mobile: string;
      secondaryMobile?: string;
      email?: string;
      course: string;
      batch: string;
      city?: string;
      status: string;
      admissionDate?: string;
      leadSource?: string;
      assignedTo?: string;
      notes?: string;
    }
  ) => void;
  onSendToStudents: (
    channel: 'WhatsApp' | 'Email',
    studentIds: string[]
  ) => void;
  onNavigate: (routeId: string) => void;
}

export const AllStudentsWorkspace: React.FC<AllStudentsWorkspaceProps> = ({
  dataset,
  onRowsChange,
  onUpdateStudent,
  onSendToStudents,
  onNavigate,
}) => {
  const { showToast } = useToast();
  const summary = useMemo(
    () => computeStudentsSummary(dataset.rows),
    [dataset.rows]
  );

  // Any custom courses already present on students so typeahead also remembers them
  const existingCourses = useMemo(
    () => Array.from(new Set(dataset.rows.map((r) => r.category).filter(Boolean))),
    [dataset.rows]
  );

  // View / Edit Student Modal State
  const [inspectStudent, setInspectStudent] = useState<ModuleRecordRow | null>(null);
  const [modalMode, setModalMode] = useState<'view' | 'edit'>('view');
  const [editName, setEditName] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editSecondaryMobile, setEditSecondaryMobile] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCourse, setEditCourse] = useState(DEFAULT_COURSE_NAME);
  const [editBatch, setEditBatch] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editStatus, setEditStatus] = useState<StudentStatusLabel>('Admitted');
  const [editDate, setEditDate] = useState('2026-12-17');
  const [editLeadSource, setEditLeadSource] = useState(LEAD_SOURCE_OPTIONS[0]);
  const [editAssignedTo, setEditAssignedTo] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editErrors, setEditErrors] = useState<ValidationErrors>({});

  const openStudentModal = (
    row: ModuleRecordRow,
    initialMode: 'view' | 'edit' = 'view'
  ) => {
    const parts = row.secondary.split('·').map((p) => p.trim());
    const fallbackMobile =
      row.studentMeta?.mobile ??
      parts.find((p) => /\d{7,}/.test(p)) ??
      '';
    const fallbackEmail =
      row.studentMeta?.email ??
      parts.find((p) => p.includes('@')) ??
      '';

    setInspectStudent(row);
    setModalMode(initialMode);
    setEditName(row.primary);
    setEditMobile(fallbackMobile);
    setEditSecondaryMobile(row.studentMeta?.secondaryMobile ?? '');
    setEditEmail(fallbackEmail);
    setEditCourse(row.studentMeta?.course || row.category || DEFAULT_COURSE_NAME);
    setEditBatch(row.studentMeta?.batch || row.channelOrScope || '');
    setEditCity(row.studentMeta?.city ?? '');
    setEditStatus((row.status as StudentStatusLabel) || 'Active');
    setEditDate(row.studentMeta?.admissionDate || row.isoDate || '2026-12-17');
    setEditLeadSource(row.studentMeta?.leadSource || LEAD_SOURCE_OPTIONS[0]);
    setEditAssignedTo(row.studentMeta?.assignedTo || row.createdBy || '');
    setEditNotes(row.studentMeta?.notes ?? '');
    setEditErrors({});
  };

  const handleSaveStudentEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectStudent) return;

    const nextErrors: ValidationErrors = {};
    if (!editName.trim() || editName.trim().length < 2) {
      nextErrors.fullName = 'Student full name is required.';
    }
    const phoneErr = validateMobileNumber(editMobile);
    if (phoneErr) nextErrors.mobile = phoneErr;
    const emailErr = validateEmailFormat(editEmail, false);
    if (emailErr) nextErrors.email = emailErr;
    if (!editCourse.trim()) {
      nextErrors.course = 'Select or enter a course name.';
    }

    setEditErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onUpdateStudent(inspectStudent.id, {
      fullName: editName,
      mobile: editMobile,
      secondaryMobile: editSecondaryMobile,
      email: editEmail,
      course: editCourse,
      batch: editBatch,
      city: editCity,
      status: editStatus,
      admissionDate: editDate,
      leadSource: editLeadSource,
      assignedTo: editAssignedTo,
      notes: editNotes,
    });
    showToast({
      type: 'success',
      title: 'Student updated',
      message: `${editName.trim()} (${inspectStudent.id}) updated successfully.`,
    });
    setInspectStudent(null);
  };

  const canSendEmailToInspected = Boolean(editEmail.trim() && editEmail.includes('@'));

  return (
    <div data-testid="students-all-workspace" className="space-y-4">
      {/* Live Summary KPI Strip */}
      <section
        aria-label="Student directory summary"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Students</span>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.total.toLocaleString('en-US')}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            In active directory
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Admitted &amp; Active</span>
            <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.admittedOrEnrolled.toLocaleString('en-US')}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Confirmed learners
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>New &amp; Enquiries</span>
            <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.newOrPending.toLocaleString('en-US')}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Follow-ups &amp; pending
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>With Email</span>
            <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {summary.withEmail.toLocaleString('en-US')}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Email reachable (optional)
          </p>
        </article>
      </section>

      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          leftIcon={<UserPlus className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => onNavigate('students-add')}
        >
          Add Student
        </Button>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => onNavigate('students-import')}
        >
          Import CSV
        </Button>
      </div>

      {/* Standardized Student Directory Table */}
      <ModuleDataTable
        routeId="students-all"
        dataset={dataset}
        onRowsChange={onRowsChange}
        onInspectRow={(row) => openStudentModal(row, 'view')}
        onEditRow={(row) => openStudentModal(row, 'edit')}
        inspectLabel="View Student"
        editLabel="Edit Student"
        onBulkSendChannel={(channel, selectedIds, clearSelection) => {
          const ids = Array.from(selectedIds);
          clearSelection();
          onSendToStudents(channel, ids);
        }}
      />

      {/* Upgraded Student View & Edit Modal */}
      <BaseModal
        isOpen={Boolean(inspectStudent)}
        onClose={() => setInspectStudent(null)}
        title={inspectStudent ? editName || inspectStudent.primary : 'Student Details'}
        subtitle={
          inspectStudent
            ? `${inspectStudent.id} · ${editCourse || inspectStudent.category}`
            : undefined
        }
        headerIcon={<Users className="h-5 w-5" aria-hidden="true" />}
        size="xl"
        footer={
          modalMode === 'view' ? (
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {inspectStudent && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={
                        <MessageSquare className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      }
                      onClick={() => {
                        const targetId = inspectStudent.id;
                        setInspectStudent(null);
                        onSendToStudents('WhatsApp', [targetId]);
                      }}
                    >
                      Send WhatsApp
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!canSendEmailToInspected}
                      leftIcon={
                        <Mail className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                      }
                      onClick={() => {
                        const targetId = inspectStudent.id;
                        setInspectStudent(null);
                        onSendToStudents('Email', [targetId]);
                      }}
                    >
                      Send Email
                    </Button>
                  </>
                )}
              </div>
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInspectStudent(null)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  data-testid="student-modal-edit-toggle"
                  leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setModalMode('edit')}
                >
                  Edit Student
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditErrors({});
                  setModalMode('view');
                }}
              >
                Back to View
              </Button>
              <Button
                type="submit"
                form="tk-edit-student-form"
                variant="primary"
                size="sm"
                data-testid="student-modal-save-btn"
                leftIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Save Changes
              </Button>
            </div>
          )
        }
      >
        {inspectStudent && modalMode === 'view' ? (
          <div data-testid="student-view-modal-body" className="space-y-4">
            {/* Top Status & Mode Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                  ID: {inspectStudent.id}
                </span>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  Status:{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {editStatus}
                  </strong>
                </span>
                {editDate && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Date: {editDate}
                    </span>
                  </>
                )}
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {editBatch || 'General Batch'}
              </span>
            </div>

            {/* Structured Detail Sections */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3">
                <h3 className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  Contact Details
                </h3>
                <dl className="space-y-2.5 text-xs">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Full Name</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {editName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Mobile Number</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
                      {editMobile || '—'}
                    </dd>
                  </div>
                  {editSecondaryMobile && (
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">
                        Secondary Mobile
                      </dt>
                      <dd className="mt-0.5 font-mono text-sm text-slate-700 dark:text-slate-300">
                        {editSecondaryMobile}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">
                      Email Address (Optional)
                    </dt>
                    <dd className="mt-0.5 break-all text-sm text-slate-900 dark:text-slate-100">
                      {editEmail || (
                        <span className="text-slate-400 italic">Not provided</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">
                      City / Location
                    </dt>
                    <dd className="mt-0.5 text-sm text-slate-800 dark:text-slate-200">
                      {editCity || '—'}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3">
                <h3 className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Course &amp; Batch
                </h3>
                <dl className="space-y-2.5 text-xs">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Course</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {editCourse}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Batch</dt>
                    <dd className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                      {editBatch || '—'}
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Lead Source</dt>
                      <dd className="mt-0.5 text-sm text-slate-800 dark:text-slate-200">
                        {editLeadSource || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Assigned To</dt>
                      <dd className="mt-0.5 text-sm text-slate-800 dark:text-slate-200">
                        {editAssignedTo || '—'}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>
            </div>

            {editNotes && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/40">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Counselor / Admission Notes
                </p>
                <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                  {editNotes}
                </p>
              </div>
            )}
          </div>
        ) : (
          <form
            id="tk-edit-student-form"
            onSubmit={handleSaveStudentEdit}
            noValidate
            data-testid="student-edit-modal-form"
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                placeholder="Enter student full name"
                value={editName}
                error={editErrors.fullName}
                onChange={(e) => {
                  setEditName(e.target.value);
                  setEditErrors((prev) => ({ ...prev, fullName: '' }));
                }}
              />
              <Input
                label="Mobile Number"
                type="tel"
                required
                placeholder="Enter student mobile number"
                value={editMobile}
                error={editErrors.mobile}
                onChange={(e) => {
                  setEditMobile(e.target.value);
                  setEditErrors((prev) => ({ ...prev, mobile: '' }));
                }}
              />
              <Input
                label="Email Address (Optional)"
                type="email"
                placeholder="Enter student email address (optional)"
                value={editEmail}
                error={editErrors.email}
                onChange={(e) => {
                  setEditEmail(e.target.value);
                  setEditErrors((prev) => ({ ...prev, email: '' }));
                }}
              />
              <Input
                label="Secondary Mobile (Optional)"
                type="tel"
                placeholder="Enter alternate mobile number"
                value={editSecondaryMobile}
                onChange={(e) => setEditSecondaryMobile(e.target.value)}
              />

              <div className="sm:col-span-2">
                <CourseTypeahead
                  label="Course"
                  required
                  value={editCourse}
                  extraCourses={existingCourses}
                  error={editErrors.course}
                  onChange={(nextCourse) => {
                    setEditCourse(nextCourse);
                    setEditErrors((prev) => ({ ...prev, course: '' }));
                  }}
                  testId="edit-student-course"
                />
              </div>

              <Input
                label="Batch"
                type="text"
                placeholder="Enter batch name or timing"
                value={editBatch}
                onChange={(e) => setEditBatch(e.target.value)}
              />

              <div>
                <label
                  htmlFor="tk-edit-student-status"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Status
                </label>
                <select
                  id="tk-edit-student-status"
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as StudentStatusLabel)
                  }
                  className={selectClass}
                >
                  {STUDENT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="City / Location"
                placeholder="Enter city or campus location"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
              />
              <Input
                label="Admission / Enquiry Date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="dark:[color-scheme:dark]"
              />
              <div>
                <label
                  htmlFor="tk-edit-student-source"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Lead Source
                </label>
                <select
                  id="tk-edit-student-source"
                  value={editLeadSource}
                  onChange={(e) => setEditLeadSource(e.target.value)}
                  className={selectClass}
                >
                  {LEAD_SOURCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Assigned Counselor"
                placeholder="Enter counselor name"
                value={editAssignedTo}
                onChange={(e) => setEditAssignedTo(e.target.value)}
              />
              <div className="sm:col-span-2">
                <label
                  htmlFor="tk-edit-student-notes"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Notes
                </label>
                <textarea
                  id="tk-edit-student-notes"
                  rows={2}
                  placeholder="Enter optional counselor or admission notes"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
            </div>
          </form>
        )}
      </BaseModal>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. ADD STUDENT WORKSPACE                                                   */
/* -------------------------------------------------------------------------- */

interface AddStudentWorkspaceProps {
  onAddStudent: (input: CreateStudentInput) => ModuleRecordRow;
  onNavigateDirectory: () => void;
}

export const AddStudentWorkspace: React.FC<AddStudentWorkspaceProps> = ({
  onAddStudent,
  onNavigateDirectory,
}) => {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [course, setCourse] = useState(DEFAULT_COURSE_NAME);
  const [batch, setBatch] = useState('');
  const [leadSource, setLeadSource] = useState(LEAD_SOURCE_OPTIONS[0]);
  const [status, setStatus] = useState<StudentStatusLabel>('Admitted');
  const [admissionDate, setAdmissionDate] = useState('2026-12-17');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setMobile('');
    setCity('');
    setCourse(DEFAULT_COURSE_NAME);
    setBatch('');
    setLeadSource(LEAD_SOURCE_OPTIONS[0]);
    setStatus('Admitted');
    setAdmissionDate('2026-12-17');
    setNotes('');
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: ValidationErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Student full name is required.';
    }
    const phoneErr = validateMobileNumber(mobile);
    if (phoneErr) nextErrors.mobile = phoneErr;
    const emailErr = validateEmailFormat(email, false);
    if (emailErr) nextErrors.email = emailErr;
    if (!course.trim()) {
      nextErrors.course = 'Select or enter a course name.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const created = onAddStudent({
      fullName,
      email,
      mobile,
      course,
      batch: batch.trim() || 'General Batch',
      status,
      leadSource,
      city,
      admissionDate,
      notes,
    });

    showToast({
      type: 'success',
      title: 'Student added to directory',
      message: `${created.primary} (${created.id}) registered for ${course}.`,
      action: {
        label: 'View Directory',
        onClick: onNavigateDirectory,
      },
    });
    resetForm();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="add-student-panel"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <UserPlus className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Student Registration Details
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add a student with searchable course, custom course support, batch name, and optional email.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onNavigateDirectory}
        >
          View All Students
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          label="Full Name"
          required
          placeholder="Enter student full name"
          value={fullName}
          error={errors.fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            setErrors((prev) => ({ ...prev, fullName: '' }));
          }}
        />
        <Input
          label="Mobile Number"
          type="tel"
          required
          placeholder="Enter student mobile number"
          value={mobile}
          error={errors.mobile}
          onChange={(e) => {
            setMobile(e.target.value);
            setErrors((prev) => ({ ...prev, mobile: '' }));
          }}
        />
        <Input
          label="Email Address (Optional)"
          type="email"
          placeholder="Enter student email address (optional)"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((prev) => ({ ...prev, email: '' }));
          }}
        />
        <Input
          label="City / Campus Location"
          placeholder="Enter city or campus location"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <CourseTypeahead
          label="Course"
          required
          value={course}
          error={errors.course}
          onChange={(nextCourse) => {
            setCourse(nextCourse);
            setErrors((prev) => ({ ...prev, course: '' }));
          }}
          testId="add-student-course"
        />

        <Input
          label="Batch"
          type="text"
          placeholder="Enter batch name or timing"
          value={batch}
          onChange={(e) => setBatch(e.target.value)}
          data-testid="add-student-batch"
        />

        <div>
          <label
            htmlFor="tk-student-source"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Lead Source
          </label>
          <select
            id="tk-student-source"
            value={leadSource}
            onChange={(e) => setLeadSource(e.target.value)}
            className={selectClass}
          >
            {LEAD_SOURCE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tk-student-status"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Status
          </label>
          <select
            id="tk-student-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StudentStatusLabel)}
            className={selectClass}
          >
            {STUDENT_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <Input
            label="Admission / Enquiry Date"
            type="date"
            value={admissionDate}
            onChange={(e) => setAdmissionDate(e.target.value)}
            className="dark:[color-scheme:dark]"
          />
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="tk-student-notes"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Notes (Optional)
          </label>
          <textarea
            id="tk-student-notes"
            rows={2}
            placeholder="Enter optional counseling notes or batch timing remarks"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Button
          variant="outline"
          size="md"
          leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          onClick={resetForm}
        >
          Clear Form
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          data-testid="add-student-submit"
          leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
        >
          Save Student Record
        </Button>
      </div>
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. IMPORT STUDENTS WORKSPACE                                               */
/* -------------------------------------------------------------------------- */

interface ImportStudentsWorkspaceProps {
  importDataset: ModuleDatasetConfig;
  studentRows: ModuleRecordRow[];
  onImportRowsChange: (nextRows: ModuleRecordRow[]) => void;
  onImportValidStudents: (options: {
    fileName: string;
    targetCourse: string;
    targetBatch: string;
    csvFormatLabel: string;
    parsedRows: ParsedStudentCsvRow[];
    skippedCount: number;
  }) => void;
  onNavigateDirectory: () => void;
}

export const ImportStudentsWorkspace: React.FC<
  ImportStudentsWorkspaceProps
> = ({
  importDataset,
  studentRows,
  onImportRowsChange,
  onImportValidStudents,
  onNavigateDirectory,
}) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [targetCourse, setTargetCourse] = useState(DEFAULT_COURSE_NAME);
  const [targetBatch, setTargetBatch] = useState('');
  const [fileName, setFileName] = useState('');
  const [rawCsv, setRawCsv] = useState('');
  const [loadingPreset, setLoadingPreset] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<
    'all' | 'valid' | 'duplicate' | 'invalid'
  >('all');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const parsedSummary = useMemo(() => {
    if (!rawCsv.trim()) return null;
    return parseStudentsCsv(rawCsv, {
      defaultCourse: targetCourse || DEFAULT_COURSE_NAME,
      defaultBatch: targetBatch.trim() || 'General Batch',
      existingStudents: studentRows,
    });
  }, [rawCsv, targetCourse, targetBatch, studentRows]);

  const previewRows = useMemo(() => {
    if (!parsedSummary) return [];
    const filtered =
      previewTab === 'valid'
        ? parsedSummary.rows.filter((r) => r.isValid)
        : previewTab === 'duplicate'
        ? parsedSummary.rows.filter((r) => r.isDuplicate)
        : previewTab === 'invalid'
        ? parsedSummary.rows.filter((r) => !r.isValid && !r.isDuplicate)
        : parsedSummary.rows;
    return filtered.slice(0, 100);
  }, [parsedSummary, previewTab]);

  const formatLabel =
    parsedSummary?.detectedFormat === 'admissions'
      ? 'Admissions CSV'
      : parsedSummary?.detectedFormat === 'enquiries'
      ? 'Enquiries CSV'
      : 'Roster CSV';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setPreviewTab('all');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawCsv(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSystemCsv = async (
    url: string,
    labelName: string,
    presetKey: string
  ) => {
    setLoadingPreset(presetKey);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Unable to load CSV file');
      const text = await response.text();
      setFileName(labelName);
      setPreviewTab('all');
      setRawCsv(text);
    } catch {
      showToast({
        type: 'error',
        title: 'CSV load failed',
        message: `Could not read ${labelName} from workspace assets.`,
      });
    } finally {
      setLoadingPreset(null);
    }
  };

  const handleLoadSample = () => {
    setFileName('sample_students_roster.csv');
    setPreviewTab('all');
    setRawCsv(SAMPLE_STUDENT_CSV);
  };

  const handleDownloadTemplate = () => {
    if (
      typeof document !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      const blob = new Blob([SAMPLE_STUDENT_CSV], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'technokraft_students_template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
    showToast({
      type: 'info',
      title: 'Sample CSV template downloaded',
      message: 'Columns: Full Name, Mobile, Email (Optional), Course, Batch, Status.',
    });
  };

  const handleConfirmImport = () => {
    if (!parsedSummary || parsedSummary.validCount === 0) return;
    const skippedCount =
      parsedSummary.invalidCount + parsedSummary.duplicateCount;
    onImportValidStudents({
      fileName: fileName || 'manual_student_import.csv',
      targetCourse: targetCourse || DEFAULT_COURSE_NAME,
      targetBatch: targetBatch.trim() || 'General Batch',
      csvFormatLabel: formatLabel,
      parsedRows: parsedSummary.rows,
      skippedCount,
    });
    showToast({
      type: 'success',
      title: 'Students imported',
      message: `Added ${parsedSummary.validCount.toLocaleString('en-US')} validated students from ${formatLabel}.`,
      action: {
        label: 'View All Students',
        onClick: onNavigateDirectory,
      },
    });
    setRawCsv('');
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div data-testid="students-import-workspace" className="space-y-4">
      {/* Interactive CSV Import Card */}
      <section
        aria-label="Import students from CSV"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <FileSpreadsheet className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Upload &amp; Validate Student CSV
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Supports Admissions CSV, Enquiries CSV, and standard student spreadsheets. Email is optional.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              loading={loadingPreset === 'admissions'}
              onClick={() =>
                handleLoadSystemCsv(
                  '/assets/aistudio/Admissions_2026-12-18_1a0e15a3.csv',
                  'Admissions_2026-12-18.csv',
                  'admissions'
                )
              }
              data-testid="load-admissions-csv"
            >
              Load Admissions CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={loadingPreset === 'enquiries'}
              onClick={() =>
                handleLoadSystemCsv(
                  '/assets/aistudio/enquiries_1797578715709_24b2f3ab.csv',
                  'enquiries_1797578715709.csv',
                  'enquiries'
                )
              }
              data-testid="load-enquiries-csv"
            >
              Load Enquiries CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadSample}
              data-testid="load-sample-csv"
            >
              Load Sample
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleDownloadTemplate}
            >
              Template CSV
            </Button>
          </div>
        </div>

        {/* Fallback Course & Batch Mapping */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <CourseTypeahead
            label="Fallback Course (if missing in CSV)"
            value={targetCourse}
            onChange={setTargetCourse}
            testId="import-fallback-course"
          />

          <Input
            label="Batch"
            type="text"
            placeholder="Enter batch name for imported students"
            value={targetBatch}
            onChange={(e) => setTargetBatch(e.target.value)}
            data-testid="import-target-batch"
          />
        </div>

        {/* File Picker Zone */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-950/40">
          <Upload
            className="h-7 w-7 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
            {fileName
              ? `Loaded: ${fileName}`
              : 'Select an Admissions, Enquiries, or Student CSV file'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Required: Student Name and Mobile Number. Optional: Email, Course, Batch, Status.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleFileChange}
            aria-label="Upload student CSV file"
            className="hidden"
          />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Choose CSV File
            </Button>
            {parsedSummary && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setRawCsv('');
                  setFileName('');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
              >
                Clear Preview
              </Button>
            )}
          </div>
        </div>

        {/* Validation Preview Table */}
        {parsedSummary && (
          <div
            data-testid="csv-validation-preview"
            className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                  {formatLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewTab('all')}
                  className={`font-semibold tabular-nums cursor-pointer ${
                    previewTab === 'all'
                      ? 'text-slate-900 underline dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {parsedSummary.rows.length.toLocaleString('en-US')} total
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('valid')}
                  className={`font-medium tabular-nums cursor-pointer ${
                    previewTab === 'valid'
                      ? 'text-emerald-700 underline dark:text-emerald-400'
                      : 'text-emerald-700/80 dark:text-emerald-400/80'
                  }`}
                >
                  {parsedSummary.validCount.toLocaleString('en-US')} valid
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('duplicate')}
                  className={`font-medium tabular-nums cursor-pointer ${
                    previewTab === 'duplicate'
                      ? 'text-amber-700 underline dark:text-amber-400'
                      : 'text-amber-700/80 dark:text-amber-400/80'
                  }`}
                >
                  {parsedSummary.duplicateCount.toLocaleString('en-US')} duplicates
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('invalid')}
                  className={`font-medium tabular-nums cursor-pointer ${
                    previewTab === 'invalid'
                      ? 'text-rose-600 underline dark:text-rose-400'
                      : 'text-rose-600/80 dark:text-rose-400/80'
                  }`}
                >
                  {parsedSummary.invalidCount.toLocaleString('en-US')} invalid
                </button>
              </div>

              <Button
                variant="primary"
                size="sm"
                disabled={parsedSummary.validCount === 0}
                onClick={() => setConfirmOpen(true)}
                data-testid="confirm-import-valid-btn"
              >
                Import {parsedSummary.validCount.toLocaleString('en-US')} Valid Students
              </Button>
            </div>

            <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="px-3 py-2 font-semibold">Line</th>
                    <th className="px-3 py-2 font-semibold">Student Name</th>
                    <th className="px-3 py-2 font-semibold">Mobile</th>
                    <th className="px-3 py-2 font-semibold">Email</th>
                    <th className="px-3 py-2 font-semibold">Course</th>
                    <th className="px-3 py-2 font-semibold">Batch</th>
                    <th className="px-3 py-2 font-semibold">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {previewRows.map((row) => (
                    <tr key={row.lineNumber}>
                      <td className="px-3 py-2 font-mono text-slate-500 tabular-nums">
                        {row.lineNumber}
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                        {row.fullName || '—'}
                      </td>
                      <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                        {row.mobile || '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                        {row.email || <span className="text-slate-400">Optional</span>}
                      </td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300 max-w-[220px] truncate">
                        {row.course}
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                        {row.batch}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {row.isValid ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Valid
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            {row.errorReason}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {parsedSummary.rows.length > 100 && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Showing first {previewRows.length} rows of{' '}
                {parsedSummary.rows.length.toLocaleString('en-US')} parsed rows for fast preview. All{' '}
                {parsedSummary.validCount.toLocaleString('en-US')} valid students will be imported.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Import Batch History Table */}
      <ModuleDataTable
        routeId="students-import"
        dataset={importDataset}
        onRowsChange={onImportRowsChange}
      />

      {parsedSummary && (
        <ConfirmationModal
          isOpen={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleConfirmImport}
          variant="info"
          title={`Import ${parsedSummary.validCount.toLocaleString('en-US')} Validated Students?`}
          description="Valid rows will be added to the All Students directory. Duplicate or invalid rows will be skipped."
          confirmLabel={`Import ${parsedSummary.validCount.toLocaleString('en-US')} Students`}
          affectedCount={parsedSummary.validCount}
          details={[
            { label: 'Source File', value: fileName || 'manual_student_import.csv' },
            { label: 'Detected Format', value: formatLabel },
            { label: 'Fallback Course', value: targetCourse || DEFAULT_COURSE_NAME },
            { label: 'Batch', value: targetBatch.trim() || 'General Batch' },
          ]}
        />
      )}
    </div>
  );
};
