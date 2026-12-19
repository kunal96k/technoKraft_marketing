import test from 'node:test';
import assert from 'node:assert/strict';
import type { ModuleRecordRow } from './moduleRecords';
import {
  DATE_RANGE_PRESETS,
  filterModuleRows,
  getPageSelectionState,
  getSerialNumber,
  isValidDateRange,
  sortModuleRows,
  toggleSelectAllOnPage,
  toggleSingleRowSelection,
} from './tableUtils';

const SAMPLE_ROWS: ModuleRecordRow[] = [
  {
    id: 'REC-101',
    primary: 'Beta Cohort',
    secondary: 'beta@student.tts.net.in',
    category: 'Java Full Stack',
    channelOrScope: 'WhatsApp',
    createdBy: 'Aarav Sharma',
    metricValue: 120,
    metricDisplay: '120',
    status: 'Active',
    statusTone: 'emerald',
    isoDate: '2026-12-15',
    updatedAt: 'Dec 15, 2026',
  },
  {
    id: 'REC-102',
    primary: 'Alpha Cohort',
    secondary: 'alpha@student.tts.net.in',
    category: 'Cloud & DevOps',
    channelOrScope: 'Email',
    createdBy: 'Priya Deshmukh',
    metricValue: 450,
    metricDisplay: '450',
    status: 'Pending',
    statusTone: 'amber',
    isoDate: '2026-12-17',
    updatedAt: 'Dec 17, 2026',
  },
  {
    id: 'REC-103',
    primary: 'Gamma Cohort',
    secondary: 'gamma@student.tts.net.in',
    category: 'React & Node.js',
    channelOrScope: 'WhatsApp',
    createdBy: 'Aarav Sharma',
    metricValue: 85,
    metricDisplay: '85',
    status: 'Paused',
    statusTone: 'rose',
    isoDate: '2026-12-10',
    updatedAt: 'Dec 10, 2026',
  },
];

test('filterModuleRows combines search, status, channel, createdBy, and From-To dates', () => {
  const byCreatorAndDate = filterModuleRows(SAMPLE_ROWS, {
    searchQuery: '',
    statusFilter: 'All',
    channelFilter: 'WhatsApp',
    createdByFilter: 'Aarav Sharma',
    dateFrom: '2026-12-12',
    dateTo: '2026-12-17',
  });
  assert.deepEqual(
    byCreatorAndDate.map((r) => r.id),
    ['REC-101']
  );

  const byIdSearch = filterModuleRows(SAMPLE_ROWS, {
    searchQuery: 'rec-102',
    statusFilter: 'All',
    channelFilter: 'All',
    createdByFilter: 'All',
    dateFrom: '',
    dateTo: '',
  });
  assert.deepEqual(
    byIdSearch.map((r) => r.id),
    ['REC-102']
  );
});

test('sortModuleRows sorts accurately by name, metric, date, and status', () => {
  assert.deepEqual(
    sortModuleRows(SAMPLE_ROWS, 'primary', 'asc').map((r) => r.id),
    ['REC-102', 'REC-101', 'REC-103']
  );
  assert.deepEqual(
    sortModuleRows(SAMPLE_ROWS, 'metric', 'desc').map((r) => r.id),
    ['REC-102', 'REC-101', 'REC-103']
  );
  assert.deepEqual(
    sortModuleRows(SAMPLE_ROWS, 'date', 'asc').map((r) => r.id),
    ['REC-103', 'REC-101', 'REC-102']
  );
});

test('getSerialNumber continues sequential numbering across pagination pages', () => {
  assert.equal(getSerialNumber(1, 10, 0, 250), 1);
  assert.equal(getSerialNumber(1, 10, 9, 250), 10);
  assert.equal(getSerialNumber(2, 10, 0, 250), 11);
  assert.equal(getSerialNumber(2, 10, 9, 250), 20);
  assert.equal(getSerialNumber(3, 25, 4, 250), 55);
});

test('selection helpers track individual, select-all, and indeterminate states cleanly', () => {
  const page1Ids = ['REC-101', 'REC-102', 'REC-103'];
  let selected = new Set<string>();

  assert.deepEqual(getPageSelectionState(page1Ids, selected), {
    allPageSelected: false,
    somePageSelected: false,
    selectedOnPageCount: 0,
  });

  selected = toggleSingleRowSelection(selected, 'REC-102');
  assert.deepEqual(getPageSelectionState(page1Ids, selected), {
    allPageSelected: false,
    somePageSelected: true,
    selectedOnPageCount: 1,
  });

  // Select all completes current page selection
  selected = toggleSelectAllOnPage(selected, page1Ids);
  assert.deepEqual(getPageSelectionState(page1Ids, selected), {
    allPageSelected: true,
    somePageSelected: false,
    selectedOnPageCount: 3,
  });

  // Toggling select-all again clears current page selection without wiping other pages
  selected.add('REC-999');
  selected = toggleSelectAllOnPage(selected, page1Ids);
  assert.equal(selected.has('REC-101'), false);
  assert.equal(selected.has('REC-999'), true);
});

test('isValidDateRange and DATE_RANGE_PRESETS enforce chronological validity', () => {
  assert.equal(isValidDateRange('2026-12-10', '2026-12-17'), true);
  assert.equal(isValidDateRange('2026-12-17', '2026-12-10'), false);
  assert.equal(DATE_RANGE_PRESETS.length, 5);
  for (const preset of DATE_RANGE_PRESETS) {
    assert.equal(isValidDateRange(preset.from, preset.to), true);
  }
});
