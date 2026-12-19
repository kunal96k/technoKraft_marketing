import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudentsDataset,
  buildCampaignsDataset,
  buildChannelLogsDataset,
  buildSystemLogsDataset,
  buildTemplatesDataset,
} from './moduleRecords';
import {
  computeChannelDashboardMetrics,
  createDeliveryLogRowsFromDispatch,
  createDispatchedCampaignRow,
  createSystemLogRowFromDispatch,
  extractStudentContactDetail,
  filterStudentsForComposer,
  isStudentEligibleForChannel,
  renderPersonalizedPreview,
  summarizeRecipientAudience,
} from './channelWorkspace';

test('isStudentEligibleForChannel checks mobile/email reachability and non-paused status', () => {
  const { rows } = buildStudentsDataset(12, 'test');
  const mobileOnlyStudent = {
    ...rows[0],
    secondary: '9823011223 · No email · Nashik',
    studentMeta: {
      mobile: '9823011223',
      course: rows[0].category,
      batch: rows[0].channelOrScope,
    },
    status: 'Admitted',
  };
  const pausedStudent = {
    ...rows[1],
    status: 'Paused',
  };

  assert.equal(isStudentEligibleForChannel(mobileOnlyStudent, 'WhatsApp'), true);
  assert.equal(isStudentEligibleForChannel(mobileOnlyStudent, 'Email'), false);
  assert.equal(isStudentEligibleForChannel(pausedStudent, 'Email'), false);
  assert.equal(isStudentEligibleForChannel(pausedStudent, 'WhatsApp'), false);
});

test('filterStudentsForComposer supports search, course, batch, status, and contact reachability filters', () => {
  const { rows } = buildStudentsDataset(40, 'test');
  const sampleCourse = rows[0].category;
  const sampleStatus = rows[0].status;

  const filtered = filterStudentsForComposer({
    students: rows,
    channel: 'WhatsApp',
    query: '',
    courseFilter: sampleCourse,
    batchFilter: '',
    statusFilter: sampleStatus,
    onlyReachable: true,
  });

  assert.ok(filtered.length > 0);
  for (const s of filtered) {
    assert.equal(s.category.toLowerCase().includes(sampleCourse.toLowerCase()), true);
    assert.equal(s.status, sampleStatus);
    assert.equal(isStudentEligibleForChannel(s, 'WhatsApp'), true);
  }

  const byId = filterStudentsForComposer({
    students: rows,
    channel: 'Email',
    query: rows[0].id,
    courseFilter: 'ALL',
    batchFilter: '',
    statusFilter: 'ALL',
    onlyReachable: false,
  });
  assert.equal(byId.length, 1);
  assert.equal(byId[0].id, rows[0].id);
});

test('renderPersonalizedPreview substitutes student name, course, batch, and id', () => {
  const { rows } = buildStudentsDataset(2, 'test');
  const out = renderPersonalizedPreview(
    'Hi {{student_name}} ({{student_id}}) in {{course}} - {{batch}}',
    rows[0]
  );
  assert.equal(out.includes(rows[0].primary), true);
  assert.equal(out.includes(rows[0].category), true);
  assert.equal(out.includes(rows[0].channelOrScope), true);
  assert.equal(out.includes(rows[0].id), true);
});

test('extractStudentContactDetail extracts mobile for WhatsApp and email or No email for Email', () => {
  const { rows } = buildStudentsDataset(5, 'test');
  const waContact = extractStudentContactDetail(rows[0], 'WhatsApp');
  assert.equal(waContact.replace(/\D/g, '').length >= 10, true);

  const rowWithEmail = rows.find((r) => r.studentMeta?.email);
  assert.ok(rowWithEmail);
  assert.equal(extractStudentContactDetail(rowWithEmail, 'Email').includes('@'), true);
});

test('createDispatchedCampaignRow produces completed or scheduled campaign rows from selected students', () => {
  const { rows } = buildStudentsDataset(5, 'test');
  const singleSummary = summarizeRecipientAudience([rows[0]]);
  assert.equal(singleSummary.includes(rows[0].primary), true);

  const createdNow = createDispatchedCampaignRow({
    channel: 'WhatsApp',
    campaignName: 'Selected Java Batch Reminder',
    templateName: 'fee_reminder_final_en_IN',
    recipients: rows.slice(0, 3),
    scheduleMode: 'now',
    createdBy: 'Aarav Sharma',
    sequenceNumber: 901,
  });

  assert.equal(createdNow.id, 'CMP-901');
  assert.equal(createdNow.status, 'Completed');
  assert.equal(createdNow.metricValue, 3);
  assert.equal(createdNow.channelOrScope, 'WhatsApp');

  const createdScheduled = createDispatchedCampaignRow({
    channel: 'Email',
    campaignName: 'Placement Digest',
    templateName: 'placement_drive_newsletter_v2',
    recipients: rows,
    scheduleMode: 'later',
    scheduledDateTime: '2026-12-20T09:30',
    createdBy: 'Aarav Sharma',
    sequenceNumber: 902,
  });

  assert.equal(createdScheduled.status, 'Scheduled');
  assert.equal(createdScheduled.isoDate, '2026-12-20');
  assert.equal(createdScheduled.metricValue, 5);
});

test('computeChannelDashboardMetrics aggregates reachable students, campaign totals, and recent dispatches', () => {
  const students = buildStudentsDataset(30, 'test').rows;
  const waCampaigns = buildCampaignsDataset(10, 'WhatsApp', 'test').rows;
  const waTemplates = buildTemplatesDataset(6, 'WhatsApp', 'test').rows;

  const metrics = computeChannelDashboardMetrics(
    'WhatsApp',
    waCampaigns,
    students,
    waTemplates
  );

  assert.equal(metrics.totalCampaigns, 10);
  assert.ok(metrics.reachableStudents > 0);
  assert.ok(metrics.totalMessagesSent > 0);
  assert.equal(metrics.recentDispatches.length, 5);
  assert.ok(metrics.deliveryRatePct > 90);
});

test('createDeliveryLogRowsFromDispatch and createSystemLogRowFromDispatch build live delivery and monitoring logs', () => {
  const { rows } = buildStudentsDataset(4, 'test');

  const waLogs = createDeliveryLogRowsFromDispatch({
    channel: 'WhatsApp',
    campaignId: 'CMP-801',
    campaignName: 'Java Evening Batch Alert',
    templateName: 'fee_reminder_final_en_IN',
    recipients: rows.slice(0, 2),
    scheduleMode: 'now',
    createdBy: 'Aarav Sharma',
    sequenceStart: 5000,
  });

  assert.equal(waLogs.length, 2);
  assert.equal(waLogs[0].id, 'WLOG-5000');
  assert.equal(waLogs[0].primary, rows[0].primary);
  assert.equal(waLogs[0].status, 'Delivered');

  const sysLog = createSystemLogRowFromDispatch({
    channel: 'WhatsApp',
    campaignId: 'CMP-801',
    campaignName: 'Java Evening Batch Alert',
    recipientCount: 2,
    scheduleMode: 'now',
    createdBy: 'Aarav Sharma',
    sequenceNumber: 3001,
  });

  assert.equal(sysLog.id, 'SYS-3001');
  assert.equal(sysLog.category, 'WhatsApp Gateway');
  assert.equal(sysLog.status, 'Completed');
});

test('buildChannelLogsDataset and buildSystemLogsDataset produce valid log tables with retry bulk action', () => {
  const waLogs = buildChannelLogsDataset(10, 'WhatsApp', 'wa logs');
  const emailLogs = buildChannelLogsDataset(10, 'Email', 'email logs');
  const sysLogs = buildSystemLogsDataset(10, 'system logs');

  assert.equal(waLogs.rows.length, 10);
  assert.equal(emailLogs.rows.length, 10);
  assert.equal(sysLogs.rows.length, 10);
  assert.ok(waLogs.bulkActions.includes('retry'));
  assert.ok(emailLogs.bulkActions.includes('retry'));
  assert.ok(sysLogs.bulkActions.includes('retry'));
});

