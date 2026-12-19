export type ExpandedGroupsMap = Record<string, boolean>;

export function toggleSingleExpandedGroup(
  current: ExpandedGroupsMap,
  groupId: string
): ExpandedGroupsMap {
  const isCurrentlyOpen = Boolean(current[groupId]);
  return isCurrentlyOpen ? {} : { [groupId]: true };
}

export function focusSingleExpandedGroup(groupId: string): ExpandedGroupsMap {
  return { [groupId]: true };
}

export function collapseAllExpandedGroups(): ExpandedGroupsMap {
  return {};
}
