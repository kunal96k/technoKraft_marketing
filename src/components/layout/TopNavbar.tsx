import React from 'react';
import { Bell, Check, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { NotificationItem, ThemeMode, UserProfile } from '../../types';
import { useDropdown } from '../../contexts/DropdownContext';
import { BrandLogo } from '../common/BrandLogo';
import { Dropdown } from '../common/Dropdown';
import { ThemeToggle } from '../common/ThemeToggle';
import { Tooltip } from '../common/Tooltip';
import { UserProfileDropdown } from '../profile/UserProfileDropdown';

interface TopNavbarProps {
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  activeSectionLabel?: string;
  user: UserProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onOpenProfile: () => void;
  onOpenAccountSettings: () => void;
  onLogout: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  isSidebarCollapsed,
  onToggleSidebar,
  activeSectionLabel,
  user,
  theme,
  onToggleTheme,
  notifications,
  onMarkAllNotificationsRead,
  onOpenProfile,
  onOpenAccountSettings,
  onLogout,
}) => {
  const { isOpen: notifOpen, toggle: toggleNotif } = useDropdown(
    'navbar-notifications'
  );
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header
      data-testid="top-navbar"
      className="relative z-30 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 safe-p-top-header"
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left Zone */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Tooltip
            content={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            position="bottom"
          >
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isSidebarCollapsed}
              data-testid="desktop-sidebar-toggle"
              className="hidden xl:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </Tooltip>

          <div className="min-w-0 xl:hidden">
            <BrandLogo />
          </div>

          <div className="hidden xl:flex items-center gap-2 min-w-0">
            <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              TechnoKraft Marketing Hub
            </span>
            {activeSectionLabel && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  /
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {activeSectionLabel}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Zone */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          {/* Notification Dropdown */}
          <Dropdown
            id="navbar-notifications"
            widthClass="w-80 sm:w-88"
            trigger={
              <Tooltip
                content={
                  unreadCount > 0
                    ? `Notifications (${unreadCount} unread)`
                    : 'Notifications'
                }
                position="bottom"
              >
                <button
                  type="button"
                  onClick={toggleNotif}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </button>
              </Tooltip>
            }
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400 tabular-nums">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={`px-4 py-3 text-left transition-colors ${
                    item.unread
                      ? 'bg-blue-50/50 dark:bg-blue-950/25'
                      : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </p>
                    <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </Dropdown>

          <UserProfileDropdown
            user={user}
            onOpenProfile={onOpenProfile}
            onOpenAccountSettings={onOpenAccountSettings}
            onLogout={onLogout}
          />
        </div>
      </div>
    </header>
  );
};
