import { DEFAULT_COURSE_NAME } from './coursesCatalog';
import {
  formatIsoDateDisplay,
  type ModuleRecordRow,
  type RecordTone,
} from './moduleRecords';
import { validateEmailFormat, validateMobileNumber } from './validation';

export type StudentStatusLabel =
  | 'Admitted'
  | 'Active'
  | 'Enrolled'
  | 'New'
  | 'Pending'
  | 'Follow-up';

export interface CreateStudentInput {
  regNo?: string;
  fullName: string;
  email?: string;
  mobile: string;
  secondaryMobile?: string;
  course: string;
  batch: string;
  status: StudentStatusLabel;
  leadSource?: string;
  city?: string;
  admissionDate?: string;
  assignedTo?: string;
  notes?: string;
  createdBy?: string;
}

export interface ParsedStudentCsvRow {
  lineNumber: number;
  regNo?: string;
  fullName: string;
  email: string;
  mobile: string;
  secondaryMobile?: string;
  course: string;
  batch: string;
  status: StudentStatusLabel;
  admissionDate?: string;
  leadSource?: string;
  assignedTo?: string;
  notes?: string;
  isValid: boolean;
  isDuplicate: boolean;
  errorReason: string | null;
}

export interface CsvParseSummary {
  detectedFormat: 'admissions' | 'enquiries' | 'standard';
  rows: ParsedStudentCsvRow[];
  validCount: number;
  duplicateCount: number;
  invalidCount: number;
}

export const SAMPLE_STUDENT_CSV = [
  'Full Name,Mobile,Email,Course,Batch,Status',
  'Aarav Deshmukh,9823011223,aarav.deshmukh@gmail.com,FULL STACK JAVA DEVELOPMENT,Morning 9 AM,Active',
  'Riya Kulkarni,9823022334,riya.kulkarni@gmail.com,DATA ANALYTICS,Afternoon 2 PM,Enrolled',
  'Siddharth Joshi,9823033445,,DEVOPS,Evening 6 PM,New',
  'Ananya Patil,9823044556,ananya.patil@gmail.com,DATA SCIENCE,Weekend Batch,Admitted',
  'Pranav More,9823099001,invalid-email-format,SPRING BOOT,Morning 9 AM,Active',
  'Tanvi Shinde,12345,,PYTHON,Evening 6 PM,Pending',
].join('\n');

export function getStatusTone(status: string): RecordTone {
  if (
    status === 'Admitted' ||
    status === 'Active' ||
    status === 'Completed' ||
    status === 'Approved'
  ) {
    return 'emerald';
  }
  if (
    status === 'Enrolled' ||
    status === 'Syncing' ||
    status === 'Scheduled' ||
    status === 'Follow-up'
  ) {
    return 'blue';
  }
  if (
    status === 'New' ||
    status === 'Pending' ||
    status === 'Paused' ||
    status === 'Partial'
  ) {
    return 'amber';
  }
  if (
    status === 'Inactive' ||
    status === 'Failed' ||
    status === 'Rejected'
  ) {
    return 'rose';
  }
  return 'slate';
}

export function formatStudentSecondary(
  mobile: string,
  email?: string,
  city?: string
): string {
  const parts: string[] = [];
  if (mobile.trim()) parts.push(mobile.trim());
  if (email?.trim()) {
    parts.push(email.trim());
  } else {
    parts.push('No email');
  }
  if (city?.trim()) parts.push(city.trim());
  return parts.join(' · ');
}

export function createStudentRow(
  input: CreateStudentInput,
  sequenceNumber: number
): ModuleRecordRow {
  const cleanName = input.fullName.trim();
  const cleanEmail = (input.email ?? '').trim();
  const cleanPhone = input.mobile.trim();
  const cleanCourse = input.course.trim() || DEFAULT_COURSE_NAME;
  const cleanBatch = input.batch.trim() || 'General Batch';
  const regNo = input.regNo?.trim() || `STU-${sequenceNumber}`;
  const isoDate = input.admissionDate?.trim() || '2026-12-17';

  return {
    id: regNo,
    primary: cleanName,
    secondary: formatStudentSecondary(cleanPhone, cleanEmail, input.city),
    category: cleanCourse,
    channelOrScope: cleanBatch,
    createdBy: input.assignedTo?.trim() || input.createdBy?.trim() || 'Aarav Sharma',
    metricValue: 0,
    metricDisplay: '',
    status: input.status,
    statusTone: getStatusTone(input.status),
    isoDate,
    updatedAt: formatIsoDateDisplay(isoDate),
    studentMeta: {
      regNo,
      mobile: cleanPhone,
      secondaryMobile: input.secondaryMobile?.trim() || undefined,
      email: cleanEmail || undefined,
      course: cleanCourse,
      batch: cleanBatch,
      city: input.city?.trim() || undefined,
      admissionDate: isoDate,
      leadSource: input.leadSource?.trim() || undefined,
      assignedTo: input.assignedTo?.trim() || input.createdBy?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
    },
  };
}

export function createImportBatchRow(input: {
  sequenceNumber: number;
  fileName: string;
  targetCourse: string;
  csvFormat: string;
  importedCount: number;
  skippedCount: number;
  uploadedBy?: string;
}): ModuleRecordRow {
  const id = `IMP-${input.sequenceNumber}`;
  const status = input.skippedCount > 0 ? 'Partial' : 'Completed';
  return {
    id,
    primary: input.fileName,
    secondary: `Import ID: ${id} · ${input.importedCount} imported${
      input.skippedCount > 0 ? `, ${input.skippedCount} skipped` : ''
    }`,
    category: input.targetCourse || DEFAULT_COURSE_NAME,
    channelOrScope: input.csvFormat,
    createdBy: input.uploadedBy ?? 'Aarav Sharma',
    metricValue: input.importedCount,
    metricDisplay: `${input.importedCount} rows`,
    status,
    statusTone: getStatusTone(status),
    isoDate: '2026-12-17',
    updatedAt: 'Dec 17, 2026',
  };
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function isPlaceholderToken(value: string | undefined): boolean {
  const clean = (value ?? '').trim().toUpperCase();
  return !clean || clean === 'N/A' || clean === 'NA' || clean === '-' || clean === '#' || clean === '+3';
}

function cleanNameParts(...parts: Array<string | undefined>): string {
  return parts
    .map((p) => (p ?? '').trim())
    .filter((p) => !isPlaceholderToken(p))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeMobileCandidate(
  primaryRaw: string | undefined,
  secondaryRaw?: string
): string {
  const tryExtract = (raw: string | undefined): string => {
    if (!raw || isPlaceholderToken(raw)) return '';
    const segments = raw.split(/[\/,;|]/);
    for (const seg of segments) {
      const cleaned = seg.replace(/_\d+$/g, '').replace(/\s+/g, ' ').trim();
      const digits = cleaned.replace(/\D/g, '');
      if (digits.length >= 10 && digits.length <= 15) {
        return cleaned.startsWith('+') ? `+${digits}` : digits;
      }
    }
    return '';
  };

  return tryExtract(primaryRaw) || tryExtract(secondaryRaw);
}

function getLast10Digits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function mapCsvStatus(
  rawStatus: string | undefined,
  fallback: StudentStatusLabel
): StudentStatusLabel {
  const s = (rawStatus ?? '').trim().toLowerCase();
  if (!s) return fallback;
  if (s.includes('admit')) return 'Admitted';
  if (s.includes('enroll')) return 'Enrolled';
  if (s.includes('follow') || s.includes('process')) return 'Follow-up';
  if (s === 'new') return 'New';
  if (s.includes('pend')) return 'Pending';
  if (s.includes('active')) return 'Active';
  return fallback;
}

export function parseStudentsCsv(
  csvText: string,
  options: {
    defaultCourse: string;
    defaultBatch: string;
    existingStudents?: readonly ModuleRecordRow[];
  }
): CsvParseSummary {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      detectedFormat: 'standard',
      rows: [],
      validCount: 0,
      duplicateCount: 0,
      invalidCount: 0,
    };
  }

  const existingPhoneKeys = new Set<string>();
  const existingEmailKeys = new Set<string>();
  const existingRegNos = new Set<string>();

  for (const existing of options.existingStudents ?? []) {
    if (existing.id) existingRegNos.add(existing.id.trim().toLowerCase());
    if (existing.studentMeta?.mobile) {
      const k = getLast10Digits(existing.studentMeta.mobile);
      if (k) existingPhoneKeys.add(k);
    }
    if (existing.studentMeta?.email) {
      existingEmailKeys.add(existing.studentMeta.email.trim().toLowerCase());
    }
    const parts = existing.secondary.split('·').map((p) => p.trim());
    for (const part of parts) {
      if (!part || part.toLowerCase() === 'no email') continue;
      if (part.includes('@')) {
        existingEmailKeys.add(part.toLowerCase());
      } else {
        const k = getLast10Digits(part);
        if (k.length === 10) existingPhoneKeys.add(k);
      }
    }
  }

  const firstCellsRaw = splitCsvLine(lines[0]);
  const headerLower = firstCellsRaw.map((c) => c.toLowerCase().trim());

  const isAdmissions =
    headerLower.includes('reg no') && headerLower.includes('student name');
  const isEnquiries =
    headerLower.includes('first name') && headerLower.includes('mobile primary');
  const hasHeader =
    isAdmissions ||
    isEnquiries ||
    headerLower.some(
      (c) =>
        c.includes('name') ||
        c.includes('email') ||
        c.includes('phone') ||
        c.includes('mobile')
    );

  const detectedFormat: CsvParseSummary['detectedFormat'] = isAdmissions
    ? 'admissions'
    : isEnquiries
    ? 'enquiries'
    : 'standard';

  // Build flexible column index map for standard CSV headers
  const colIndex = (candidates: string[]): number => {
    for (const candidate of candidates) {
      const idx = headerLower.findIndex((h) => h === candidate || h.includes(candidate));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const stdCols = {
    regNo: colIndex(['reg no', 'id']),
    name: colIndex(['full name', 'student name', 'name']),
    mobile: colIndex(['mobile', 'phone']),
    email: colIndex(['email']),
    course: colIndex(['course batch', 'course']),
    batch: colIndex(['batch']),
    status: colIndex(['status']),
  };

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const seenPhoneKeys = new Set<string>();
  const seenEmailKeys = new Set<string>();
  const seenRegNos = new Set<string>();

  const rows: ParsedStudentCsvRow[] = dataLines.map((line, index) => {
    const lineNumber = hasHeader ? index + 2 : index + 1;
    const cells = splitCsvLine(line);

    let regNo: string | undefined;
    let fullName = '';
    let email = '';
    let mobile = '';
    let secondaryMobile: string | undefined;
    let course = options.defaultCourse;
    let batch = options.defaultBatch || 'General Batch';
    let status: StudentStatusLabel = 'Active';
    let admissionDate: string | undefined;
    let leadSource: string | undefined;
    let assignedTo: string | undefined;
    let notes: string | undefined;

    if (isAdmissions) {
      // "Reg No","Student Name","Mobile","Email","Course","Total Fees","Receivable","Admission Date"
      regNo = cells[0] || undefined;
      fullName = cleanNameParts(cells[1]);
      mobile = normalizeMobileCandidate(cells[2]);
      email = isPlaceholderToken(cells[3]) ? '' : (cells[3] ?? '').trim();
      course = (cells[4] ?? '').trim() || options.defaultCourse;
      batch = options.defaultBatch || 'Admitted Batch';
      admissionDate = (cells[7] ?? '').trim() || undefined;
      status = 'Admitted';
      leadSource = 'Campus Admission';
    } else if (isEnquiries) {
      // "First Name","Middle Name","Last Name","Mobile Primary","Mobile Secondary","Email Primary",...,"Course(s)"[13],...,"Enquiry Source"[17],"Reference Name"[18],"Enquiry Date"[19],"Followup Date"[20],"Assigned To"[21],"Status"[22],"Note"[23]
      fullName = cleanNameParts(cells[0], cells[1], cells[2]);
      mobile = normalizeMobileCandidate(cells[3], cells[4]);
      secondaryMobile = normalizeMobileCandidate(cells[4]) || undefined;
      email = isPlaceholderToken(cells[5]) ? '' : (cells[5] ?? '').trim();
      const rawCourses = (cells[13] ?? '').replace(/\s{2,}/g, ', ').trim();
      course = rawCourses || options.defaultCourse;
      batch = options.defaultBatch || 'Enquiry Batch';
      leadSource = (cells[17] ?? '').trim() || 'Enquiry Import';
      admissionDate = (cells[19] ?? '').trim() || undefined;
      assignedTo = (cells[21] ?? '').trim() || undefined;
      status = mapCsvStatus(cells[22], 'New');
      notes = (cells[23] ?? '').trim() || undefined;
    } else if (hasHeader) {
      regNo = stdCols.regNo >= 0 ? cells[stdCols.regNo] || undefined : undefined;
      fullName = cleanNameParts(
        stdCols.name >= 0 ? cells[stdCols.name] : cells[0]
      );
      // Support both "Full Name,Mobile,Email,Course,Batch,Status" and legacy "Full Name,Email,Phone,Course Batch,..."
      const emailIdx = stdCols.email >= 0 ? stdCols.email : 1;
      const mobileIdx = stdCols.mobile >= 0 ? stdCols.mobile : 2;
      email = isPlaceholderToken(cells[emailIdx]) ? '' : (cells[emailIdx] ?? '').trim();
      mobile = normalizeMobileCandidate(cells[mobileIdx]);
      course =
        (stdCols.course >= 0 ? cells[stdCols.course] : cells[3])?.trim() ||
        options.defaultCourse;
      batch =
        (stdCols.batch >= 0 ? cells[stdCols.batch] : '')?.trim() ||
        options.defaultBatch ||
        'General Batch';
      status = mapCsvStatus(
        stdCols.status >= 0 ? cells[stdCols.status] : undefined,
        'Active'
      );
    } else {
      fullName = cleanNameParts(cells[0]);
      mobile = normalizeMobileCandidate(cells[1]);
      email = isPlaceholderToken(cells[2]) ? '' : (cells[2] ?? '').trim();
      course = (cells[3] ?? '').trim() || options.defaultCourse;
      batch = (cells[4] ?? '').trim() || options.defaultBatch || 'General Batch';
      status = mapCsvStatus(cells[5], 'Active');
    }

    let errorReason: string | null = null;
    if (!fullName || fullName.length < 2) {
      errorReason = 'Student name missing';
    } else {
      const phoneErr = validateMobileNumber(mobile);
      if (phoneErr) {
        errorReason = 'Invalid or missing mobile number';
      } else if (email) {
        const emailErr = validateEmailFormat(email, false);
        if (emailErr) {
          errorReason = 'Invalid email format';
        }
      }
    }

    const phoneKey = mobile ? getLast10Digits(mobile) : '';
    const emailKey = email ? email.toLowerCase() : '';
    const regKey = regNo ? regNo.toLowerCase() : '';

    const isDuplicate =
      !errorReason &&
      ((regKey !== '' && (seenRegNos.has(regKey) || existingRegNos.has(regKey))) ||
        (phoneKey !== '' &&
          (seenPhoneKeys.has(phoneKey) || existingPhoneKeys.has(phoneKey))) ||
        (emailKey !== '' &&
          (seenEmailKeys.has(emailKey) || existingEmailKeys.has(emailKey))));

    if (!errorReason && !isDuplicate) {
      if (phoneKey) seenPhoneKeys.add(phoneKey);
      if (emailKey) seenEmailKeys.add(emailKey);
      if (regKey) seenRegNos.add(regKey);
    }

    const isValid = errorReason === null && !isDuplicate;
    if (isDuplicate && !errorReason) {
      errorReason = 'Duplicate contact in directory';
    }

    return {
      lineNumber,
      regNo,
      fullName,
      email,
      mobile,
      secondaryMobile,
      course,
      batch,
      status,
      admissionDate,
      leadSource,
      assignedTo,
      notes,
      isValid,
      isDuplicate,
      errorReason,
    };
  });

  return {
    detectedFormat,
    rows,
    validCount: rows.filter((r) => r.isValid).length,
    duplicateCount: rows.filter((r) => r.isDuplicate).length,
    invalidCount: rows.filter((r) => !r.isValid && !r.isDuplicate).length,
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function formatRecordsAsCsv(
  rows: readonly ModuleRecordRow[],
  headers: {
    primary: string;
    category: string;
    channelOrScope: string;
    createdBy: string;
    metric: string;
    status: string;
    updatedAt: string;
  }
): string {
  const includeMetric = Boolean(headers.metric.trim());
  const headerCells = [
    'ID',
    headers.primary,
    'Details',
    headers.category,
    headers.channelOrScope,
    headers.createdBy,
    ...(includeMetric ? [headers.metric] : []),
    headers.status,
    headers.updatedAt,
  ];
  const headerRow = headerCells.map(escapeCsvCell).join(',');

  const bodyRows = rows.map((row) =>
    [
      row.id,
      row.primary,
      row.secondary,
      row.category,
      row.channelOrScope,
      row.createdBy,
      ...(includeMetric ? [row.metricDisplay] : []),
      row.status,
      row.updatedAt,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headerRow, ...bodyRows].join('\n');
}

export function computeStudentsSummary(rows: readonly ModuleRecordRow[]) {
  const total = rows.length;
  const admittedOrEnrolled = rows.filter(
    (r) =>
      r.status === 'Admitted' ||
      r.status === 'Enrolled' ||
      r.status === 'Active'
  ).length;
  const newOrPending = rows.filter(
    (r) =>
      r.status === 'New' ||
      r.status === 'Pending' ||
      r.status === 'Follow-up'
  ).length;
  const withEmail = rows.filter((r) => {
    const email = r.studentMeta?.email?.trim();
    if (email) return email.includes('@');
    return r.secondary.includes('@');
  }).length;

  return {
    total,
    admittedOrEnrolled,
    newOrPending,
    withEmail,
  };
}
