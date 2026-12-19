import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { SidebarEntry } from '../../utils/navigationConfig';
import { NavIcon } from '../common/NavIcon';
import { Tooltip } from '../common/Tooltip';
import { SidebarSubmenu } from './SidebarSubmenu';

interface SidebarMenuItemProps {
  entry: SidebarEntry;
  isFirst?: boolean;
  activeRoute: string;
  isCollapsed: boolean;
  expandedGroups: Record<string, boolean>;
  onSelectRoute: (routeId: string) => void;
  onToggleGroup: (groupId: string) => void;
  onExpandAndFocusGroup: (groupId: string) => void;
  touchFriendly?: boolean;
  inCard?: boolean;
}

export const SidebarMenuItem: React.FC<SidebarMenuItemProps> = ({
  entry,
  isFirst = false,
  activeRoute,
  isCollapsed,
  expandedGroups,
  onSelectRoute,
  onToggleGroup,
  onExpandAndFocusGroup,
  touchFriendly = false,
  inCard = false,
}) => {
  const sectionTitle =
    entry.kind === 'leaf' ? entry.sectionLabel : entry.group.sectionLabel;

  const sectionHeader = isCollapsed ? (
    !isFirst ? (
      <div
        className="mx-2 my-2 h-px bg-slate-200 dark:bg-slate-800"
        aria-hidden="true"
      />
    ) : null
  ) : inCard ? (
    <div className="px-2 pt-0.5 pb-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
      {sectionTitle}
    </div>
  ) : (
    <div
      className={`px-2.5 pb-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500 ${
        isFirst ? 'pt-0.5' : 'pt-4'
      }`}
    >
      {sectionTitle}
    </div>
  );

  if (entry.kind === 'leaf') {
    const isActive = activeRoute === entry.item.id;
    const button = (
      <button
        type="button"
        aria-current={isActive ? 'page' : undefined}
        aria-label={isCollapsed ? entry.item.label : undefined}
        onClick={() => onSelectRoute(entry.item.id)}
        className={`group relative flex w-full items-center rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
          isCollapsed ? 'justify-center px-0' : 'gap-3 px-2.5'
        } ${touchFriendly ? 'min-h-[44px] py-2' : 'min-h-[40px] py-2'} ${
          isActive
            ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
            : 'font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
        }`}
      >
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-blue-600 dark:bg-blue-400"
          />
        )}
        <NavIcon
          name={entry.item.icon}
          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
            isActive
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200'
          }`}
        />
        {!isCollapsed && (
          <span className="truncate whitespace-nowrap">{entry.item.label}</span>
        )}
      </button>
    );

    return (
      <div
        className={
          inCard
            ? `sm:col-span-2 rounded-xl border p-2 transition-colors ${
                isActive
                  ? 'border-blue-200/90 bg-blue-50/40 dark:border-blue-900/60 dark:bg-blue-950/25'
                  : 'border-slate-200/90 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/35'
              }`
            : undefined
        }
      >
        {sectionHeader}
        <Tooltip content={entry.item.label} position="right" enabled={isCollapsed}>
          {button}
        </Tooltip>
      </div>
    );
  }

  const { group } = entry;
  const hasActiveChild = group.children.some((c) => c.id === activeRoute);
  const isGroupExpanded = Boolean(expandedGroups[group.id]);

  const groupTrigger = (
    <button
      type="button"
      aria-expanded={!isCollapsed ? isGroupExpanded : undefined}
      aria-label={isCollapsed ? `${group.label} (${group.children.length} pages)` : undefined}
      onClick={() => {
        if (isCollapsed) {
          onExpandAndFocusGroup(group.id);
        } else {
          onToggleGroup(group.id);
        }
      }}
      className={`group relative flex w-full items-center rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
        isCollapsed ? 'justify-center px-0' : 'justify-between gap-2 px-2.5'
      } ${touchFriendly ? 'min-h-[44px] py-2' : 'min-h-[40px] py-2'} ${
        hasActiveChild
          ? 'bg-blue-50/75 font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
          : 'font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
      }`}
    >
      {hasActiveChild && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-blue-600 dark:bg-blue-400"
        />
      )}
      <span
        className={`flex min-w-0 items-center ${
          isCollapsed ? 'justify-center' : 'gap-3'
        }`}
      >
        <NavIcon
          name={group.icon}
          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
            hasActiveChild
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200'
          }`}
        />
        {!isCollapsed && (
          <span className="truncate whitespace-nowrap">{group.label}</span>
        )}
      </span>

      {!isCollapsed && (
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 dark:text-slate-500 ${
            isGroupExpanded ? 'rotate-180 text-slate-600 dark:text-slate-300' : ''
          }`}
          aria-hidden="true"
        />
      )}
    </button>
  );

  return (
    <div
      className={
        inCard
          ? `rounded-xl border p-2 transition-colors ${
              hasActiveChild
                ? 'border-blue-200/90 bg-blue-50/35 dark:border-blue-900/60 dark:bg-blue-950/20'
                : 'border-slate-200/90 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/35'
            }`
          : undefined
      }
    >
      {sectionHeader}
      <Tooltip content={group.label} position="right" enabled={isCollapsed}>
        {groupTrigger}
      </Tooltip>
      {!isCollapsed && (
        <SidebarSubmenu
          items={group.children}
          activeRoute={activeRoute}
          isExpanded={isGroupExpanded}
          onSelectRoute={onSelectRoute}
          touchFriendly={touchFriendly}
        />
      )}
    </div>
  );
};
