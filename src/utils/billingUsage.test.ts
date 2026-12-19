import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCampaignsDataset } from './moduleRecords';
import {
  computeChannelBillingSummary,
  DEFAULT_API_RATE_INR,
  formatBillingStatementCsv,
  formatInrCurrency,
  sanitizeUnitCost,
} from './billingUsage';

test('computeChannelBillingSummary uses current market defaults and matches From-To date range totals', () => {
  const waCampaigns = buildCampaignsDataset(12, 'WhatsApp', 'test').rows;
  const summary = computeChannelBillingSummary({
    channel: 'WhatsApp',
    campaigns: waCampaigns,
    fromDate: '2026-12-01',
    toDate: '2026-12-18',
    unitCost: DEFAULT_API_RATE_INR.WhatsApp,
  });

  assert.equal(summary.unitCost, 0.78);
  assert.equal(summary.isCustomRate, false);
  assert.ok(summary.campaignCount > 0);
  for (const item of summary.lineItems) {
    assert.ok(item.isoDate >= '2026-12-01' && item.isoDate <= '2026-12-18');
    assert.notEqual(item.status, 'Scheduled');
    assert.notEqual(item.status, 'Paused');
  }

  const summedLineCost = Number(
    summary.lineItems.reduce((sum, item) => sum + item.lineCost, 0).toFixed(2)
  );
  // Allow tiny rounding variance across individual rows vs aggregate
  assert.ok(Math.abs(summary.totalCost - summedLineCost) <= summary.lineItems.length * 0.01);
});

test('computeChannelBillingSummary reflects custom per-request API cost and delivered-only basis for Email', () => {
  const emailCampaigns = buildCampaignsDataset(10, 'Email', 'test').rows;

  const customAll = computeChannelBillingSummary({
    channel: 'Email',
    campaigns: emailCampaigns,
    fromDate: '',
    toDate: '',
    unitCost: 0.15,
    billingBasis: 'requests_sent',
  });

  assert.equal(customAll.unitCost, 0.15);
  assert.equal(customAll.isCustomRate, true);
  assert.equal(
    customAll.totalCost,
    Number((customAll.totalRequestsSent * 0.15).toFixed(2))
  );

  const customDelivered = computeChannelBillingSummary({
    channel: 'Email',
    campaigns: emailCampaigns,
    fromDate: '',
    toDate: '',
    unitCost: 0.15,
    billingBasis: 'delivered_only',
  });

  assert.ok(customDelivered.billableRequests <= customAll.billableRequests);
  assert.equal(
    customDelivered.totalCost,
    Number((customDelivered.deliveredRequests * 0.15).toFixed(2))
  );
});

test('sanitizeUnitCost, formatInrCurrency, and formatBillingStatementCsv handle inputs and export reconciliation row', () => {
  assert.equal(sanitizeUnitCost('-5', 0.78), 0.78);
  assert.equal(sanitizeUnitCost('1.25', 0.78), 1.25);
  assert.equal(formatInrCurrency(1250.5), '₹1,250.50');

  const campaigns = buildCampaignsDataset(6, 'WhatsApp', 'test').rows;
  const summary = computeChannelBillingSummary({
    channel: 'WhatsApp',
    campaigns,
    fromDate: '2026-11-18',
    toDate: '2026-12-18',
    unitCost: 0.5,
  });

  const csv = formatBillingStatementCsv(summary);
  assert.equal(csv.includes('API Requests Sent'), true);
  assert.equal(csv.includes('TOTAL'), true);
  assert.equal(csv.includes(summary.totalCost.toFixed(2)), true);
});
