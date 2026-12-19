import React, { useState } from 'react';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';
import type { UserProfile } from '../../types';
import { useDropdown } from '../../contexts/DropdownContext';
import { Dropdown } from '../common/Dropdown';

interface UserProfileDropdownProps {
  user: UserProfile;
  onOpenProfile: () => void;
  onOpenAccountSettings: () => void;
  onLogout: () => void;
}

export const UserProfileAvatar: React.FC<{
  user: UserProfile;
  sizeClass?: string;
}> = ({ user, sizeClass = 'h-8 w-8' }) => {
  const [imgError, setImgError] = useState(false);
  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (!user.avatarUrl || imgError) {
    return (
      <div
        className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white dark:bg-blue-500`}
        aria-hidden="true"
      >
        {initials || 'TK'}
      </div>
    );
  }

  return (
    <img
      src={user.avatarUrl}
      alt={user.fullName}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${sizeClass} shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700`}
    />
  );
};

export const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({
  user,
  onOpenProfile,
  onOpenAccountSettings,
  onLogout,
}) => {
  const { isOpen, toggle, close } = useDropdown('navbar-user-profile');

  return (
    <Dropdown
      id="navbar-user-profile"
      widthClass="w-72"
      trigger={
        <button
          type="button"
          onClick={toggle}
          aria-label="User profile menu"
          aria-expanded={isOpen}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800 cursor-pointer"
        >
          <UserProfileAvatar user={user} sizeClass="h-7 w-7" />
          <span className="hidden md:inline-block max-w-[140px] truncate text-sm font-medium text-slate-800 dark:text-slate-100">
            {user.fullName}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 dark:text-slate-400 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      }
    >
      <div className="border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <UserProfileAvatar user={user} sizeClass="h-10 w-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              @{user.username}
            </p>
          </div>
        </div>
        <div className="mt-2.5 space-y-0.5 text-xs text-slate-600 dark:text-slate-300">
          <p className="truncate">{user.email}</p>
          <p className="font-medium text-blue-600 dark:text-blue-400">
            {user.role}
          </p>
        </div>
      </div>

      <div className="p-1.5">
        <button
          type="button"
          onClick={() => {
            close();
            onOpenProfile();
          }}
          className="flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
        >
          <User className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>My Profile</span>
        </button>

        <button
          type="button"
          onClick={() => {
            close();
            onOpenAccountSettings();
          }}
          className="flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
        >
          <Settings className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>Account Settings</span>
        </button>
      </div>

      <div className="border-t border-slate-200 p-1.5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            close();
            onLogout();
          }}
          className="flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </Dropdown>
  );
};
