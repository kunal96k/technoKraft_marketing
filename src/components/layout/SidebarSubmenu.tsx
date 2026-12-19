import React from 'react';
import type { NavLeafItem } from '../../utils/navigationConfig';
import { NavIcon } from '../common/NavIcon';

interface SidebarSubmenuProps {
  items: NavLeafItem[];
  activeRoute: string;
  isExpanded: boolean;
  onSelectRoute: (routeId: string) => void;
  touchFriendly?: boolean;
}

export const SidebarSubmenu: React.FC<SidebarSubmenuProps> = ({
  items,
  activeRoute,
  isExpanded,
  onSelectRoute,
  touchFriendly = false,
}) => {
  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
        isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
      aria-hidden={!isExpanded}
    >
      <div className="overflow-hidden">
        <ul className="mt-1 ml-4 space-y-0.5 border-l border-slate-200 pl-2.5 py-0.5 dark:border-slate-800">
          {items.map((child) => {
            const isActive = activeRoute === child.id;
            return (
              <li key={child.id}>
                <button
                  type="button"
                  tabIndex={isExpanded ? undefined : -1}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectRoute(child.id)}
                  className={`group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
                    touchFriendly ? 'min-h-[44px] py-2' : 'min-h-[36px] py-1.5'
                  } ${
                    isActive
                      ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -left-[11px] top-1.5 bottom-1.5 w-0.5 rounded-full bg-blue-600 dark:bg-blue-400"
                    />
                  )}
                  <NavIcon
                    name={child.icon}
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                    }`}
                  />
                  <span className="truncate">{child.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
