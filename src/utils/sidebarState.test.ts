import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collapseAllExpandedGroups,
  focusSingleExpandedGroup,
  toggleSingleExpandedGroup,
  type ExpandedGroupsMap,
} from './sidebarState';

test('toggleSingleExpandedGroup enforces mutual exclusivity across sidebar submenus', () => {
  let state: ExpandedGroupsMap = toggleSingleExpandedGroup({}, 'students');
  assert.deepEqual(state, { students: true });

  // Opening a second submenu closes the previously opened submenu
  state = toggleSingleExpandedGroup(state, 'whatsapp-marketing');
  assert.deepEqual(state, { 'whatsapp-marketing': true });
  assert.deepEqual(Object.keys(state), ['whatsapp-marketing']);

  // Clicking the currently open submenu closes it cleanly
  state = toggleSingleExpandedGroup(state, 'whatsapp-marketing');
  assert.deepEqual(state, {});
});

test('focusSingleExpandedGroup and collapseAllExpandedGroups produce valid single-open states', () => {
  const focused = focusSingleExpandedGroup('administration');
  assert.deepEqual(focused, { administration: true });
  assert.deepEqual(collapseAllExpandedGroups(), {});
});
