import React from 'react';
import {
  LayoutDashboard,
  LayoutGrid,
  Mail,
  MessageSquare,
  Users,
} from 'lucide-react';

interface MobileBottomNavProps {
  activeRoute: string;
  isDrawerOpen: boolean;
  onSelectRoute: (routeId: string) => void;
  onOpenDrawer: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeRoute,
  isDrawerOpen,
  onSelectRoute,
  onOpenDrawer,
}) => {
  const isDashboardActive = !isDrawerOpen && activeRoute === 'dashboard';
  const isStudentsActive = !isDrawerOpen && activeRoute.startsWith('students-');
  const isWhatsAppActive = !isDrawerOpen && activeRoute.startsWith('whatsapp-');
  const isEmailActive = !isDrawerOpen && activeRoute.startsWith('email-');
  const isMoreActive =
    isDrawerOpen ||
    (!isDashboardActive &&
      !isStudentsActive &&
      !isWhatsAppActive &&
      !isEmailActive);

  const items = [
    {
      id: 'dashboard',
      label: 'Home',
      icon: LayoutDashboard,
      active: isDashboardActive,
      onClick: () => onSelectRoute('dashboard'),
      testId: 'bottom-nav-home',
    },
    {
      id: 'students-all',
      label: 'Students',
      icon: Users,
      active: isStudentsActive,
      onClick: () => onSelectRoute('students-all'),
      testId: 'bottom-nav-students',
    },
    {
      id: 'whatsapp-dashboard',
      label: 'WhatsApp',
      icon: MessageSquare,
      active: isWhatsAppActive,
      onClick: () => onSelectRoute('whatsapp-dashboard'),
      testId: 'bottom-nav-whatsapp',
    },
    {
      id: 'email-dashboard',
      label: 'Email',
      icon: Mail,
      active: isEmailActive,
      onClick: () => onSelectRoute('email-dashboard'),
      testId: 'bottom-nav-email',
    },
    {
      id: 'drawer-menu',
      label: 'Menu',
      icon: LayoutGrid,
      active: isMoreActive,
      onClick: onOpenDrawer,
      testId: 'bottom-nav-menu',
      ariaExpanded: isDrawerOpen,
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      data-testid="mobile-bottom-nav"
      className="relative z-30 shrink-0 border-t border-slate-200 bg-white/95 backdrop-blur-md xl:hidden dark:border-slate-800 dark:bg-slate-900/95 safe-pb"
    >
      <div className="mx-auto grid h-[60px] max-w-2xl grid-cols-5 items-center px-1 sm:px-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={item.testId}
              aria-current={item.active && item.id !== 'drawer-menu' ? 'page' : undefined}
              aria-expanded={item.ariaExpanded}
              onClick={item.onClick}
              className={`relative flex h-full min-h-[48px] flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
                item.active
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-8 rounded-b-full bg-blue-600 dark:bg-blue-400"
                />
              )}
              <Icon
                className={`h-5 w-5 transition-transform duration-150 ${
                  item.active ? 'scale-105' : ''
                }`}
                aria-hidden="true"
              />
              <span
                className={`text-[11px] leading-none truncate max-w-full ${
                  item.active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
