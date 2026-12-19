import { useCallback, useEffect, useState } from 'react';
import { resolveNavRoute } from '../utils/navigationConfig';
import {
  collapseAllExpandedGroups,
  focusSingleExpandedGroup,
  toggleSingleExpandedGroup,
} from '../utils/sidebarState';
import { useOptionalDropdownContext } from '../contexts/DropdownContext';

const SIDEBAR_COLLAPSED_KEY = 'tk_sidebar_collapsed';
const SIDEBAR_ACTIVE_ROUTE_KEY = 'tk_active_route';

function getInitialCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
  } catch {
    return false;
  }
}

const VIRTUAL_ROUTES = new Set(['account-settings']);

function getInitialActiveRoute(): string {
  if (typeof window === 'undefined') return 'dashboard';
  try {
    const saved = window.localStorage.getItem(SIDEBAR_ACTIVE_ROUTE_KEY);
    if (saved) {
      if (VIRTUAL_ROUTES.has(saved)) return saved;
      return resolveNavRoute(saved).item.id;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'dashboard';
}

export function useSidebar() {
  const dropdownCtx = useOptionalDropdownContext();
  const closeAllDropdowns = dropdownCtx?.closeAllDropdowns;
  const registerDropdownOpenListener = dropdownCtx?.registerDropdownOpenListener;
  const [isCollapsed, setIsCollapsed] = useState<boolean>(getInitialCollapsed);
  const [activeRoute, setActiveRouteState] = useState<string>(
    getInitialActiveRoute
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    () => {
      const initial = getInitialActiveRoute();
      if (VIRTUAL_ROUTES.has(initial)) {
        return collapseAllExpandedGroups();
      }
      const resolved = resolveNavRoute(initial);
      return resolved.parentGroup
        ? focusSingleExpandedGroup(resolved.parentGroup.id)
        : collapseAllExpandedGroups();
    }
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
    } catch {
      // Ignore storage write errors
    }
  }, [isCollapsed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_ACTIVE_ROUTE_KEY, activeRoute);
    } catch {
      // Ignore storage write errors
    }
  }, [activeRoute]);

  useEffect(() => {
    if (!registerDropdownOpenListener) return;
    return registerDropdownOpenListener(() => {
      setExpandedGroups(collapseAllExpandedGroups());
    });
  }, [registerDropdownOpenListener]);

  const toggleCollapse = useCallback(() => {
    closeAllDropdowns?.();
    setIsCollapsed((prev) => !prev);
  }, [closeAllDropdowns]);

  const toggleGroup = useCallback(
    (groupId: string) => {
      closeAllDropdowns?.();
      setExpandedGroups((prev) => toggleSingleExpandedGroup(prev, groupId));
    },
    [closeAllDropdowns]
  );

  const expandAndFocusGroup = useCallback(
    (groupId: string) => {
      closeAllDropdowns?.();
      setIsCollapsed(false);
      setExpandedGroups(focusSingleExpandedGroup(groupId));
    },
    [closeAllDropdowns]
  );

  const navigateTo = useCallback(
    (routeId: string) => {
      closeAllDropdowns?.();
      if (VIRTUAL_ROUTES.has(routeId)) {
        setActiveRouteState(routeId);
        setExpandedGroups(collapseAllExpandedGroups());
        setMobileDrawerOpen(false);
        return;
      }
      const resolved = resolveNavRoute(routeId);
      setActiveRouteState(resolved.item.id);
      if (resolved.parentGroup) {
        setExpandedGroups(focusSingleExpandedGroup(resolved.parentGroup.id));
      } else {
        setExpandedGroups(collapseAllExpandedGroups());
      }
      setMobileDrawerOpen(false);
    },
    [closeAllDropdowns]
  );

  return {
    isCollapsed,
    setIsCollapsed,
    toggleCollapse,
    activeRoute,
    navigateTo,
    expandedGroups,
    toggleGroup,
    expandAndFocusGroup,
    mobileDrawerOpen,
    setMobileDrawerOpen,
  };
}
