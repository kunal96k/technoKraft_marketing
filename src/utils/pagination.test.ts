import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPage,
  DEFAULT_PAGE_SIZE,
  getDisplayRange,
  getPaginationTokens,
  getTotalPages,
  PAGE_SIZE_OPTIONS,
  paginateItems,
} from './pagination.ts';

test('PAGE_SIZE_OPTIONS exposes standardized options 25, 50, 100, 200, 500 with default 25', () => {
  assert.deepEqual([...PAGE_SIZE_OPTIONS], [25, 50, 100, 200, 500]);
  assert.equal(DEFAULT_PAGE_SIZE, 25);
});

test('getTotalPages and clampPage handle empty and multi-page totals', () => {
  assert.equal(getTotalPages(0, 25), 0);
  assert.equal(getTotalPages(250, 25), 10);
  assert.equal(getTotalPages(251, 25), 11);
  assert.equal(getTotalPages(600, 200), 3);
  assert.equal(getTotalPages(600, 500), 2);
  assert.equal(clampPage(0, 25), 1);
  assert.equal(clampPage(99, 25), 25);
  assert.equal(clampPage(3, 0), 1);
});

test('getDisplayRange calculates dynamic start and end record numbers', () => {
  assert.deepEqual(getDisplayRange(1, 10, 250), {
    start: 1,
    end: 10,
    total: 250,
  });
  assert.deepEqual(getDisplayRange(3, 25, 250), {
    start: 51,
    end: 75,
    total: 250,
  });
  assert.deepEqual(getDisplayRange(11, 25, 255), {
    start: 251,
    end: 255,
    total: 255,
  });
  assert.deepEqual(getDisplayRange(1, 10, 0), {
    start: 0,
    end: 0,
    total: 0,
  });
});

test('paginateItems slices records accurately and clamps out-of-range pages', () => {
  const sample = Array.from({ length: 23 }, (_, i) => i + 1);
  assert.deepEqual(paginateItems(sample, 1, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(paginateItems(sample, 3, 10), [21, 22, 23]);
  assert.deepEqual(paginateItems(sample, 99, 10), [21, 22, 23]);
  assert.deepEqual(paginateItems([], 1, 10), []);
});

test('getPaginationTokens generates compact ellipsis tokens for many pages', () => {
  assert.deepEqual(getPaginationTokens(2, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(getPaginationTokens(1, 25), [
    1,
    2,
    3,
    4,
    5,
    'ellipsis-right',
    25,
  ]);
  assert.deepEqual(getPaginationTokens(12, 25), [
    1,
    'ellipsis-left',
    11,
    12,
    13,
    'ellipsis-right',
    25,
  ]);
  assert.deepEqual(getPaginationTokens(24, 25), [
    1,
    'ellipsis-left',
    21,
    22,
    23,
    24,
    25,
  ]);
});
