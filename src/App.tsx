import { useState } from 'react';
import type {
  AuthScreen,
  CustomDateRange,
  DateRangePreset,
  NotificationItem,
  UserProfile,
} from './types';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_USER_PROFILE,
} from './utils/dashboardData';
import { resolveNavRoute } from './utils/navigationConfig';
import { useTheme } from './hooks/useTheme';
import { useSidebar } from './hooks/useSidebar';
import { useStudentsWorkspace } from './hooks/useStudentsWorkspace';
import { useCampaignsWorkspace } from './hooks/useCampaignsWorkspace';
import { useUsersWorkspace } from './hooks/useUsersWorkspace';
import { useToast } from './components/notifications/useToast';
import { AuthLayout } from './components/layout/AuthLayout';
import { MainLayout } from './components/layout/MainLayout';
import { Login } from './pages/auth/Login';
import { Signup } from './pages/auth/Signup';
import { VerifySignupOTP } from './pages/auth/VerifySignupOTP';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { VerifyResetOTP } from './pages/auth/VerifyResetOTP';
import { ResetPassword } from './pages/auth/ResetPassword';
import { Dashboard } from './pages/Dashboard';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { AccountSettings } from './components/settings/AccountSettings';

function getInitialAuthState(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const { theme, themePreference, setThemePreference, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const {
    isCollapsed,
    toggleCollapse,
    activeRoute,
    navigateTo,
    expandedGroups,
    toggleGroup,
    expandAndFocusGroup,
    mobileDrawerOpen,
    setMobileDrawerOpen,
  } = useSidebar();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    getInitialAuthState
  );
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [user, setUser] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  // Dashboard date filter state (kept lifted so fixed PageHeader syncs with scrolling Dashboard body)
  const [datePreset, setDatePreset] = useState<DateRangePreset>('30d');
  const [customRange, setCustomRange] = useState<CustomDateRange>({
    start: '2026-12-01',
    end: '2026-12-17',
  });
  const [dashboardLoading, setDashboardLoading] = useState(false);

  const studentsWorkspace = useStudentsWorkspace();
  const campaignsWorkspace = useCampaignsWorkspace();
  const usersWorkspace = useUsersWorkspace(user.fullName);

  const [pendingSignup, setPendingSignup] = useState<{
    fullName: string;
    username: string;
    email: string;
  } | null>(null);

  const [pendingReset, setPendingReset] = useState<{
    username: string;
    email: string;
  } | null>(null);

  const [lastRegisteredUsername, setLastRegisteredUsername] = useState<
    string | undefined
  >();

  const handleSelectDatePreset = (nextPreset: DateRangePreset) => {
    if (nextPreset === datePreset) return;
    setDatePreset(nextPreset);
    setDashboardLoading(true);
    window.setTimeout(() => {
      setDashboardLoading(false);
    }, 180);
  };

  const handleLoginSuccess = (username: string) => {
    setUser((prev) => ({
      ...prev,
      username,
      fullName:
        pendingSignup && pendingSignup.username === username
          ? pendingSignup.fullName
          : prev.fullName,
      email:
        pendingSignup && pendingSignup.username === username
          ? pendingSignup.email
          : prev.email,
    }));
    setIsAuthenticated(true);
    showToast({
      type: 'success',
      title: 'Signed in',
      message: `Welcome back, @${username}.`,
    });
  };

  const handleSignupSubmitted = (payload: {
    fullName: string;
    username: string;
    email: string;
  }) => {
    setPendingSignup(payload);
    setAuthScreen('verify-signup-otp');
    showToast({
      type: 'info',
      title: 'Verification code sent',
      message: `A 6-digit OTP was sent to ${payload.email}.`,
    });
  };

  const handleSignupVerifiedToDashboard = () => {
    if (pendingSignup) {
      setUser((prev) => ({
        ...prev,
        fullName: pendingSignup.fullName,
        username: pendingSignup.username,
        email: pendingSignup.email,
      }));
      setLastRegisteredUsername(pendingSignup.username);
    }
    setIsAuthenticated(true);
    showToast({
      type: 'success',
      title: 'Account verified',
      message: 'Welcome to TechnoKraft Marketing Hub.',
    });
  };

  const handleSignupVerifiedToLogin = () => {
    if (pendingSignup) {
      setLastRegisteredUsername(pendingSignup.username);
    }
    setAuthScreen('login');
  };

  const handleForgotPasswordSent = (payload: {
    username: string;
    email: string;
  }) => {
    setPendingReset(payload);
    setAuthScreen('verify-reset-otp');
    showToast({
      type: 'info',
      title: 'Reset OTP sent',
      message: `Check ${payload.email} for your 6-digit verification code.`,
    });
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthScreen('login');
    showToast({
      type: 'info',
      title: 'Signed out',
      message: 'You have been logged out of TechnoKraft Marketing Hub.',
    });
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast({
      type: 'success',
      title: 'Notifications cleared',
      message: 'All notifications marked as read.',
    });
  };

  const isAccountSettings = activeRoute === 'account-settings';
  const resolvedRoute = resolveNavRoute(activeRoute);

  if (!isAuthenticated) {
    return (
      <AuthLayout
        theme={theme}
        onToggleTheme={toggleTheme}
        cardMaxWidthClass={
          authScreen === 'signup' ? 'max-w-md md:max-w-2xl' : 'max-w-md'
        }
      >
        {authScreen === 'login' && (
          <Login
            registeredUsername={lastRegisteredUsername}
            onLoginSuccess={handleLoginSuccess}
            onNavigateSignup={() => setAuthScreen('signup')}
            onNavigateForgotPassword={() => setAuthScreen('forgot-password')}
          />
        )}

        {authScreen === 'signup' && (
          <Signup
            onSubmitSignup={handleSignupSubmitted}
            onNavigateLogin={() => setAuthScreen('login')}
          />
        )}

          {authScreen === 'verify-signup-otp' && pendingSignup && (
            <VerifySignupOTP
              email={pendingSignup.email}
              username={pendingSignup.username}
              fullName={pendingSignup.fullName}
              onVerifiedProceedDashboard={handleSignupVerifiedToDashboard}
              onNavigateLogin={handleSignupVerifiedToLogin}
              onBackToSignup={() => setAuthScreen('signup')}
              onResendToast={() =>
                showToast({
                  type: 'info',
                  title: 'OTP resent',
                  message: `A new 6-digit code was sent to ${pendingSignup.email}.`,
                })
              }
            />
          )}

          {authScreen === 'forgot-password' && (
            <ForgotPassword
              onSendOtp={handleForgotPasswordSent}
              onNavigateLogin={() => setAuthScreen('login')}
            />
          )}

          {authScreen === 'verify-reset-otp' && pendingReset && (
            <VerifyResetOTP
              username={pendingReset.username}
              email={pendingReset.email}
              onOtpVerified={() => setAuthScreen('reset-password')}
              onBack={() => setAuthScreen('forgot-password')}
              onResendToast={() =>
                showToast({
                  type: 'info',
                  title: 'Reset OTP resent',
                  message: `A new 6-digit code was sent to ${pendingReset.email}.`,
                })
              }
            />
          )}

          {authScreen === 'reset-password' && pendingReset && (
            <ResetPassword
              username={pendingReset.username}
              onResetComplete={() => {
                setLastRegisteredUsername(pendingReset.username);
                setAuthScreen('login');
                showToast({
                  type: 'success',
                  title: 'Password updated',
                  message: 'You can now sign in with your new password.',
                });
              }}
            />
          )}
      </AuthLayout>
    );
  }

  return (
    <MainLayout
      user={user}
      onUpdateUser={setUser}
      theme={theme}
      onToggleTheme={toggleTheme}
      notifications={notifications}
      onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
      onOpenAccountSettings={() => {
        navigateTo('account-settings');
      }}
      onLogout={handleLogout}
      activeRoute={isAccountSettings ? 'account-settings' : resolvedRoute.item.id}
      activeSectionLabel={
        isAccountSettings ? 'ACCOUNT SETTINGS' : resolvedRoute.sectionLabel
      }
      isSidebarCollapsed={isCollapsed}
      onToggleSidebarCollapse={toggleCollapse}
      expandedGroups={expandedGroups}
      onSelectRoute={(routeId) => {
        navigateTo(routeId);
      }}
      onToggleGroup={toggleGroup}
      onExpandAndFocusGroup={expandAndFocusGroup}
      mobileDrawerOpen={mobileDrawerOpen}
      onSetMobileDrawerOpen={setMobileDrawerOpen}
    >
      {isAccountSettings ? (
        <AccountSettings
          user={user}
          onUpdateUser={setUser}
          themePreference={themePreference}
          onChangeThemePreference={setThemePreference}
        />
      ) : resolvedRoute.item.id === 'dashboard' ? (
        <Dashboard
          preset={datePreset}
          customRange={customRange}
          onSelectPreset={handleSelectDatePreset}
          onChangeCustomRange={setCustomRange}
          isLoading={dashboardLoading}
        />
      ) : (
        <ModulePlaceholderPage
          route={resolvedRoute}
          onNavigate={navigateTo}
          studentsWorkspace={studentsWorkspace}
          campaignsWorkspace={campaignsWorkspace}
          usersWorkspace={usersWorkspace}
          operatorName={user.fullName}
        />
      )}
    </MainLayout>
  );
}
