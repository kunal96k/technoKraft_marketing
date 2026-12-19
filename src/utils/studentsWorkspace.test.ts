import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COURSES_CATALOG,
  filterCoursesCatalog,
  formatCourseFees,
} from './coursesCatalog';
import { REAL_ADMISSIONS_RECORDS } from './realAdmissionsData';
import { buildStudentsDataset } from './moduleRecords';
import {
  computeStudentsSummary,
  createImportBatchRow,
  createStudentRow,
  formatRecordsAsCsv,
  normalizeMobileCandidate,
  parseStudentsCsv,
  SAMPLE_STUDENT_CSV,
} from './studentsWorkspace';

test('coursesCatalog contains all 116 courses from uploaded CSV and supports custom search fallback', () => {
  assert.equal(COURSES_CATALOG.length, 116);
  assert.equal(COURSES_CATALOG[0].name, 'SPRING BOOT');
  assert.equal(COURSES_CATALOG[115].name, 'Data Analytics with GenAI');
  assert.equal(formatCourseFees(40000).includes('40,000'), true);

  const springMatches = filterCoursesCatalog('spring');
  assert.equal(springMatches.length > 0, true);
  assert.equal(springMatches[0].name, 'SPRING BOOT');

  const withExtra = filterCoursesCatalog('Custom Robotics', [
    'Custom Robotics Bootcamp',
  ]);
  assert.equal(withExtra.length, 1);
  assert.equal(withExtra[0].name, 'Custom Robotics Bootcamp');
});

test('realAdmissionsData holds all 26 campus admission rows from uploaded CSV', () => {
  assert.equal(REAL_ADMISSIONS_RECORDS.length, 26);
  assert.equal(REAL_ADMISSIONS_RECORDS[0].regNo, 'REG8673');
  assert.equal(REAL_ADMISSIONS_RECORDS[25].regNo, 'REG8647');
});

test('createStudentRow produces valid ModuleRecordRow with optional email, separate course and batch', () => {
  const withoutEmail = createStudentRow(
    {
      fullName: 'Aarav Deshmukh',
      email: '',
      mobile: '9823012345',
      course: 'FULL STACK JAVA DEVELOPMENT',
      batch: 'Morning 9 AM',
      status: 'Enrolled',
      city: 'Nashik',
    },
    1999
  );
  assert.equal(withoutEmail.id, 'STU-1999');
  assert.equal(withoutEmail.primary, 'Aarav Deshmukh');
  assert.equal(withoutEmail.category, 'FULL STACK JAVA DEVELOPMENT');
  assert.equal(withoutEmail.channelOrScope, 'Morning 9 AM');
  assert.equal(withoutEmail.statusTone, 'blue');
  assert.equal(withoutEmail.secondary.includes('No email'), true);
  assert.equal(withoutEmail.studentMeta?.email, undefined);
});

test('normalizeMobileCandidate cleans _2 suffixes, slash dual numbers, and spaces', () => {
  assert.equal(normalizeMobileCandidate('8600956791_2'), '8600956791');
  assert.equal(normalizeMobileCandidate('80102 47196'), '8010247196');
  assert.equal(normalizeMobileCandidate('N/A', '9511970704/8999741597'), '9511970704');
  assert.equal(normalizeMobileCandidate('N/A', 'AUGUST'), '');
});

test('parseStudentsCsv validates standard CSV with optional email, invalid formats, and duplicate detection', () => {
  const existing = [
    createStudentRow(
      {
        fullName: 'Existing Learner',
        email: 'aarav.deshmukh@gmail.com',
        mobile: '9823011223',
        course: 'FULL STACK JAVA DEVELOPMENT',
        batch: 'Morning 9 AM',
        status: 'Active',
      },
      1001
    ),
  ];

  const summary = parseStudentsCsv(SAMPLE_STUDENT_CSV, {
    defaultCourse: 'SPRING BOOT',
    defaultBatch: 'Morning 9 AM',
    existingStudents: existing,
  });

  assert.equal(summary.detectedFormat, 'standard');
  assert.equal(summary.rows.length, 6);
  // 1 duplicate (Aarav), 2 invalid (bad email + short phone), 3 valid (Riya, Siddharth without email, Ananya)
  assert.equal(summary.duplicateCount, 1);
  assert.equal(summary.invalidCount, 2);
  assert.equal(summary.validCount, 3);
});

test('parseStudentsCsv auto-detects Admissions and Enquiries CSV formats with optional empty email', () => {
  const admissionsCsv = [
    '"Reg No","Student Name","Mobile","Email","Course","Total Fees","Receivable","Admission Date"',
    '"REG8673","SUJAY BHALERAO","8010247196","","JAVA CORE & ADV + JAVA MVC","20000.00","15000.00","2026-12-17"',
  ].join('\n');

  const admSummary = parseStudentsCsv(admissionsCsv, {
    defaultCourse: 'SPRING BOOT',
    defaultBatch: 'Morning 9 AM',
  });
  assert.equal(admSummary.detectedFormat, 'admissions');
  assert.equal(admSummary.validCount, 1);
  assert.equal(admSummary.rows[0].regNo, 'REG8673');
  assert.equal(admSummary.rows[0].course, 'JAVA CORE & ADV + JAVA MVC');
  assert.equal(admSummary.rows[0].status, 'Admitted');

  const enquiriesCsv = [
    '"First Name","Middle Name","Last Name","Mobile Primary","Mobile Secondary","Email Primary","Email Secondary","Address","City","State","Country","Qualification","Stream","Course(s)","Demo Lectures","Fees","Branch","Enquiry Source","Reference Name","Enquiry Date","Followup Date","Assigned To","Status","Note"',
    '"Pranjal","N/A","Gargote","8600956791_2","","N/A","","","","","","","N/A","CYBER SECURITY  DATA SCIENCE","","","","Walk-in","","2026-12-08","","Kalyani S","New","Follow up tomorrow"',
  ].join('\n');

  const enqSummary = parseStudentsCsv(enquiriesCsv, {
    defaultCourse: 'SPRING BOOT',
    defaultBatch: 'Enquiry Batch',
  });
  assert.equal(enqSummary.detectedFormat, 'enquiries');
  assert.equal(enqSummary.validCount, 1);
  assert.equal(enqSummary.rows[0].fullName, 'Pranjal Gargote');
  assert.equal(enqSummary.rows[0].mobile, '8600956791');
  assert.equal(enqSummary.rows[0].email, '');
  assert.equal(enqSummary.rows[0].course, 'CYBER SECURITY, DATA SCIENCE');
  assert.equal(enqSummary.rows[0].status, 'New');
});

test('createImportBatchRow, formatRecordsAsCsv, and computeStudentsSummary compute accurately', () => {
  const batch = createImportBatchRow({
    sequenceNumber: 400,
    fileName: 'Admissions_2026-12-18.csv',
    targetCourse: 'DATA ANALYTICS',
    csvFormat: 'Admissions CSV',
    importedCount: 24,
    skippedCount: 2,
  });
  assert.equal(batch.status, 'Partial');
  assert.equal(batch.metricDisplay, '24 rows');

  const r1 = createStudentRow(
    {
      fullName: 'Student One',
      email: 'one@gmail.com',
      mobile: '9823011111',
      course: 'FULL STACK JAVA DEVELOPMENT',
      batch: 'Morning 9 AM',
      status: 'Admitted',
    },
    10
  );
  const r2 = createStudentRow(
    {
      fullName: 'Student Two',
      email: '',
      mobile: '9823022222',
      course: 'PYTHON',
      batch: 'Evening 6 PM',
      status: 'New',
    },
    11
  );

  const summary = computeStudentsSummary([r1, r2]);
  assert.deepEqual(summary, {
    total: 2,
    admittedOrEnrolled: 1,
    newOrPending: 1,
    withEmail: 1,
  });

  const dataset = buildStudentsDataset(10, 'Test directory');
  assert.equal(dataset.columns.metric, '');
  assert.equal(dataset.rows[0].metricDisplay, '');

  const csv = formatRecordsAsCsv([r1], {
    primary: 'Student',
    category: 'Course',
    channelOrScope: 'Batch',
    createdBy: 'Counselor',
    metric: '',
    status: 'Status',
    updatedAt: 'Updated',
  });
  assert.equal(csv.includes('STU-10'), true);
  assert.equal(csv.includes('Student One'), true);
  assert.equal(csv.includes('Fees'), false);
});
