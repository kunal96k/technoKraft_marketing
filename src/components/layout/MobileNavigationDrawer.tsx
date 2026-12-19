import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { SIDEBAR_NAVIGATION } from '../../utils/navigationConfig';
import { BrandLogo } from '../common/BrandLogo';
import { SidebarMenuItem } from './SidebarMenuItem';

interface MobileNavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeRoute: string;
  expandedGroups: Record<string, boolean>;
  onSelectRoute: (routeId: string) => void;
  onToggleGroup: (groupId: string) => void;
}

const DRAWER_TRANSITION_MS = 250;

export const MobileNavigationDrawer: React.FC<MobileNavigationDrawerProps> = ({
  isOpen,
  onClose,
  activeRoute,
  expandedGroups,
  onSelectRoute,
  onToggleGroup,
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isEntered, setIsEntered] = useState(isOpen);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const dragStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setDragOffsetY(0);
      let frame2 = 0;
      const frame1 = window.requestAnimationFrame(() => {
        frame2 = window.requestAnimationFrame(() => {
          setIsEntered(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(frame1);
        window.cancelAnimationFrame(frame2);
      };
    }

    setIsEntered(false);
    setDragOffsetY(0);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, DRAWER_TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSelectRoute = (routeId: string) => {
    onSelectRoute(routeId);
    onClose();
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    dragStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const currentY = e.touches[0]?.clientY ?? dragStartYRef.current;
    const delta = Math.max(0, currentY - dragStartYRef.current);
    setDragOffsetY(delta);
  };

  const handleTouchEnd = () => {
    if (dragOffsetY > 72) {
      onClose();
    } else {
      setDragOffsetY(0);
    }
    dragStartYRef.current = null;
  };

  if (!shouldRender) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 xl:hidden"
      aria-hidden={!isOpen}
    >
      {/* Translucent Backdrop */}
      <div
        data-testid="mobile-drawer-backdrop"
        onClick={onClose}
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-250 ease-out ${
          isEntered ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Native-Style Bottom App Drawer Sheet */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation drawer"
        data-testid="mobile-navigation-drawer"
        style={
          dragOffsetY > 0
            ? {
                transform: `translateY(${dragOffsetY}px)`,
                transition: 'none',
              }
            : undefined
        }
        className={`fixed inset-x-0 bottom-0 mx-auto flex max-h-[86dvh] w-full max-w-3xl flex-col rounded-t-2xl sm:rounded-t-3xl border-t border-x border-slate-200 bg-white shadow-[0_-18px_42px_-12px_rgba(15,23,42,0.24)] transition-transform duration-250 ease-out dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_-18px_42px_-12px_rgba(0,0,0,0.65)] safe-pb ${
          isEntered ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Drag Handle & Sheet Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="shrink-0 border-b border-slate-200/90 px-4 pt-2.5 pb-3 sm:px-5 dark:border-slate-800"
        >
          <div className="mx-auto mb-2.5 flex justify-center">
            <span
              aria-hidden="true"
              className="h-1.5 w-11 rounded-full bg-slate-300 dark:bg-slate-700"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleSelectRoute('dashboard')}
              aria-label="Go to Dashboard"
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
            >
              <BrandLogo />
            </button>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-xs font-medium text-slate-500 dark:text-slate-400">
                All Modules
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Structured Scrollable Modules Grid */}
        <nav
          aria-label="Mobile navigation modules"
          className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3.5 sm:px-5 sm:py-4"
        >
          <div className="grid grid-cols-1 items-start gap-2.5 sm:grid-cols-2 sm:gap-3">
            {SIDEBAR_NAVIGATION.map((entry, idx) => (
              <SidebarMenuItem
                key={entry.kind === 'leaf' ? entry.item.id : entry.group.id}
                entry={entry}
                isFirst={idx === 0}
                activeRoute={activeRoute}
                isCollapsed={false}
                expandedGroups={expandedGroups}
                onSelectRoute={handleSelectRoute}
                onToggleGroup={onToggleGroup}
                onExpandAndFocusGroup={onToggleGroup}
                touchFriendly={true}
                inCard={true}
              />
            ))}
          </div>
        </nav>

        {/* Compact Organization Footer */}
        <div className="shrink-0 border-t border-slate-200/90 bg-slate-50/70 px-4 py-2.5 sm:px-5 dark:border-slate-800 dark:bg-slate-900/80">
          <a
            href="https://tts.net.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <span className="truncate font-medium">
              TechnoKraft Training &amp; Solution Pvt. Ltd.
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </aside>
    </div>
  );
};
