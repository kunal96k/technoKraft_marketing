import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateChangePercent,
  formatNumber,
  formatPercent,
  getDashboardDataset,
} from './dashboardData';

test('percentage change and formatting helpers calculate accurately', () => {
  assert.equal(calculateChangePercent(110, 100), 10);
  assert.equal(calculateChangePercent(90, 100), -10);
  assert.equal(formatNumber(18420), '18,420');
  assert.equal(formatPercent(984, 1000), '98.4%');
  assert.equal(formatPercent(0, 0), '0.0%');
});

test('dashboard dataset produces all 6 KPIs and consistent channel totals across presets', () => {
  const presets = ['today', '7d', '30d', 'month', 'custom'] as const;

  for (const preset of presets) {
    const data = getDashboardDataset(preset, {
      start: '2026-12-01',
      end: '2026-12-10',
    });
    assert.equal(data.stats.length, 6);
    assert.ok(data.series.length >= 6);
    assert.ok(data.recentCampaigns.length >= 4);
    assert.ok(data.recentActivities.length >= 4);
    assert.equal(data.systemStatus.length, 4);

    assert.equal(
      data.whatsappPerformance.delivered + data.whatsappPerformance.failed,
      data.whatsappPerformance.sent
    );
    assert.equal(
      data.emailPerformance.delivered + data.emailPerformance.bounced,
      data.emailPerformance.sent
    );
  }
});
