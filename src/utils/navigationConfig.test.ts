import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAllNavLeafItems,
  resolveNavRoute,
  SIDEBAR_NAVIGATION,
} from './navigationConfig';

test('sidebar navigation contains streamlined sections including billing, logs & monitoring with unique route IDs', () => {
  assert.equal(SIDEBAR_NAVIGATION.length, 8);
  const leaves = getAllNavLeafItems();
  // 1 (Dashboard) + 3 (Students) + 6 (WhatsApp) + 6 (Email) + 2 (Reports) + 2 (Billing) + 2 (Monitoring) + 3 (Admin) = 25
  assert.equal(leaves.length, 25);

  const uniqueIds = new Set(leaves.map((item) => item.id));
  assert.equal(uniqueIds.size, leaves.length);

  for (const activeId of [
    'whatsapp-logs',
    'email-logs',
    'billing-whatsapp',
    'billing-email',
    'monitoring-system',
    'monitoring-logs',
  ]) {
    assert.equal(uniqueIds.has(activeId), true);
  }

  // Removed bloated/redundant sections stay absent
  for (const removedId of [
    'students-groups',
    'students-tags',
    'admin-roles',
    'admin-audit',
    'monitoring-api',
    'monitoring-webhooks',
    'monitoring-queue',
    'monitoring-failed',
    'campaigns-all',
    'campaigns-scheduled',
    'campaigns-reports',
    'reports-billing',
    'reports-marketing',
  ]) {
    assert.equal(uniqueIds.has(removedId), false);
    assert.equal(resolveNavRoute(removedId).item.id, 'dashboard');
  }
});

test('resolveNavRoute returns accurate parent group and fallback', () => {
  const dash = resolveNavRoute('dashboard');
  assert.equal(dash.item.label, 'Dashboard');
  assert.equal(dash.parentGroup, null);

  const billingWa = resolveNavRoute('billing-whatsapp');
  assert.equal(billingWa.item.label, 'WhatsApp Billing & Usage');
  assert.equal(billingWa.parentGroup?.id, 'billing');
  assert.equal(billingWa.sectionLabel, 'BILLING & USAGE');

  const billingEmail = resolveNavRoute('billing-email');
  assert.equal(billingEmail.item.label, 'Email Billing & Usage');
  assert.equal(billingEmail.parentGroup?.id, 'billing');

  const waLogs = resolveNavRoute('whatsapp-logs');
  assert.equal(waLogs.item.label, 'WhatsApp Logs');
  assert.equal(waLogs.parentGroup?.id, 'whatsapp-marketing');

  const emailLogs = resolveNavRoute('email-logs');
  assert.equal(emailLogs.item.label, 'Email Logs');
  assert.equal(emailLogs.parentGroup?.id, 'email-marketing');

  const monitoringSystem = resolveNavRoute('monitoring-system');
  assert.equal(monitoringSystem.item.label, 'System Monitoring');
  assert.equal(monitoringSystem.parentGroup?.id, 'monitoring');
  assert.equal(monitoringSystem.sectionLabel, 'MONITORING');

  const monitoringLogs = resolveNavRoute('monitoring-logs');
  assert.equal(monitoringLogs.item.label, 'System & Error Logs');
  assert.equal(monitoringLogs.parentGroup?.id, 'monitoring');

  const waTemplates = resolveNavRoute('whatsapp-templates');
  assert.equal(waTemplates.item.label, 'WhatsApp Templates');
  assert.equal(waTemplates.parentGroup?.id, 'whatsapp-marketing');
  assert.equal(waTemplates.sectionLabel, 'WHATSAPP MARKETING');

  const waSend = resolveNavRoute('whatsapp-create');
  assert.equal(waSend.item.label, 'Send WhatsApp');

  const emailSend = resolveNavRoute('email-create');
  assert.equal(emailSend.item.label, 'Send Email');

  const unknown = resolveNavRoute('non-existent');
  assert.equal(unknown.item.id, 'dashboard');
});

