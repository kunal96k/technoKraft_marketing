import React from 'react';
import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../../types';
import { Tooltip } from './Tooltip';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  theme,
  onToggle,
  showLabel = false,
}) => {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <Tooltip content={label} position="bottom">
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        data-testid="theme-toggle-btn"
        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer whitespace-nowrap shrink-0"
      >
        {isDark ? (
          <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
        )}
        {showLabel && (
          <span className="text-xs font-medium">
            {isDark ? 'Light' : 'Dark'}
          </span>
        )}
      </button>
    </Tooltip>
  );
};
