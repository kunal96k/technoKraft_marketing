import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SIDEBAR_NAVIGATION } from '../../utils/navigationConfig';
import { BrandLogo } from '../common/BrandLogo';
import { Tooltip } from '../common/Tooltip';
import { SidebarMenuItem } from './SidebarMenuItem';

interface DesktopSidebarProps {
  isCollapsed: boolean;
  activeRoute: string;
  expandedGroups: Record<string, boolean>;
  onSelectRoute: (routeId: string) => void;
  onToggleGroup: (groupId: string) => void;
  onExpandAndFocusGroup: (groupId: string) => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  isCollapsed,
  activeRoute,
  expandedGroups,
  onSelectRoute,
  onToggleGroup,
  onExpandAndFocusGroup,
}) => {
  return (
    <aside
      data-testid="desktop-sidebar"
      aria-label="Desktop sidebar navigation"
      className={`hidden xl:flex xl:flex-col h-full shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 transition-[width] duration-200 ease-out overflow-hidden ${
        isCollapsed ? 'w-[76px]' : 'w-[260px]'
      }`}
    >
      {/* Sidebar Header */}
      <div
        className={`flex h-14 shrink-0 items-center border-b border-slate-200 dark:border-slate-800 safe-pt ${
          isCollapsed ? 'justify-center px-2' : 'justify-start px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectRoute('dashboard')}
          aria-label="Go to Dashboard"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
        >
          <BrandLogo compact={isCollapsed} />
        </button>
      </div>

      {/* Navigation Modules */}
      <nav
        aria-label="Main modules"
        className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-3 space-y-0.5"
      >
        {SIDEBAR_NAVIGATION.map((entry, idx) => (
          <SidebarMenuItem
            key={entry.kind === 'leaf' ? entry.item.id : entry.group.id}
            entry={entry}
            isFirst={idx === 0}
            activeRoute={activeRoute}
            isCollapsed={isCollapsed}
            expandedGroups={expandedGroups}
            onSelectRoute={onSelectRoute}
            onToggleGroup={onToggleGroup}
            onExpandAndFocusGroup={onExpandAndFocusGroup}
          />
        ))}
      </nav>

      {/* Compact Organization Footer */}
      <div className="shrink-0 border-t border-slate-200 px-3 py-2.5 dark:border-slate-800">
        {isCollapsed ? (
          <Tooltip
            content="TechnoKraft Training & Solution (tts.net.in)"
            position="right"
            enabled={true}
          >
            <a
              href="https://tts.net.in/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TechnoKraft Training and Solution website"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </Tooltip>
        ) : (
          <a
            href="https://tts.net.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/70"
          >
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                TechnoKraft Training &amp; Solution
              </p>
              <p className="truncate text-[10.5px] text-slate-500 dark:text-slate-400">
                tts.net.in
              </p>
            </div>
            <ExternalLink
              className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-blue-400"
              aria-hidden="true"
            />
          </a>
        )}
      </div>
    </aside>
  );
};
