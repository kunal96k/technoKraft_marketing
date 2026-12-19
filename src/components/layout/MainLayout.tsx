import React, { useEffect, useRef, useState } from 'react';
import type { NotificationItem, ThemeMode, UserProfile } from '../../types';
import { DesktopSidebar } from './DesktopSidebar';
import { MobileNavigationDrawer } from './MobileNavigationDrawer';
import { MobileBottomNav } from './MobileBottomNav';
import { TopNavbar } from './TopNavbar';
import { MainContent } from './MainContent';
import { UserProfileModal } from '../profile/UserProfileModal';
import { LegalInfoModal, type InfoModalTopic } from '../common/LegalInfoModal';
import { ConfirmationModal } from '../modals/ConfirmationModal';
import { useToast } from '../notifications/useToast';

interface MainLayoutProps {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onOpenAccountSettings: () => void;
  onLogout: () => void;
  activeRoute: string;
  activeSectionLabel?: string;
  isSidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  expandedGroups: Record<string, boolean>;
  onSelectRoute: (routeId: string) => void;
  onToggleGroup: (groupId: string) => void;
  onExpandAndFocusGroup: (groupId: string) => void;
  mobileDrawerOpen: boolean;
  onSetMobileDrawerOpen: (open: boolean) => void;
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  user,
  onUpdateUser,
  theme,
  onToggleTheme,
  notifications,
  onMarkAllNotificationsRead,
  onOpenAccountSettings,
  onLogout,
  activeRoute,
  activeSectionLabel,
  isSidebarCollapsed,
  onToggleSidebarCollapse,
  expandedGroups,
  onSelectRoute,
  onToggleGroup,
  onExpandAndFocusGroup,
  mobileDrawerOpen,
  onSetMobileDrawerOpen,
  children,
}) => {
  const { showToast } = useToast();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [infoModalTopic, setInfoModalTopic] = useState<InfoModalTopic>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [activeRoute]);

  return (
    <div
      data-testid="app-shell"
      className="flex h-dvh w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100"
    >
      <DesktopSidebar
        isCollapsed={isSidebarCollapsed}
        activeRoute={activeRoute}
        expandedGroups={expandedGroups}
        onSelectRoute={onSelectRoute}
        onToggleGroup={onToggleGroup}
        onExpandAndFocusGroup={onExpandAndFocusGroup}
      />

      <MobileNavigationDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => onSetMobileDrawerOpen(false)}
        activeRoute={activeRoute}
        expandedGroups={expandedGroups}
        onSelectRoute={onSelectRoute}
        onToggleGroup={onToggleGroup}
      />

      <div className="flex min-w-0 flex-1 flex-col h-full overflow-hidden">
        <TopNavbar
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={onToggleSidebarCollapse}
          activeSectionLabel={activeSectionLabel}
          user={user}
          theme={theme}
          onToggleTheme={onToggleTheme}
          notifications={notifications}
          onMarkAllNotificationsRead={onMarkAllNotificationsRead}
          onOpenProfile={() => setProfileModalOpen(true)}
          onOpenAccountSettings={onOpenAccountSettings}
          onLogout={() => setLogoutModalOpen(true)}
        />

        <div
          ref={scrollContainerRef}
          data-testid="main-scroll-container"
          className="flex flex-1 flex-col overflow-y-auto overscroll-contain"
        >
          <MainContent>{children}</MainContent>
        </div>

        <MobileBottomNav
          activeRoute={activeRoute}
          isDrawerOpen={mobileDrawerOpen}
          onSelectRoute={onSelectRoute}
          onOpenDrawer={() => onSetMobileDrawerOpen(true)}
        />
      </div>

      <UserProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        user={user}
        onSave={(updated) => {
          onUpdateUser(updated);
          showToast({
            type: 'success',
            title: 'Profile updated',
            message: 'Your profile changes have been saved.',
          });
        }}
      />

      <LegalInfoModal
        topic={infoModalTopic}
        onClose={() => setInfoModalTopic(null)}
      />

      <ConfirmationModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={onLogout}
        variant="warning"
        title="Sign out of TechnoKraft Marketing Hub?"
        description="Your active session will end and you will return to the sign-in screen."
        confirmLabel="Sign Out"
        cancelLabel="Stay Signed In"
        details={[
          { label: 'Signed-in Operator', value: user.fullName },
          { label: 'Role', value: user.role },
        ]}
      />
    </div>
  );
};
