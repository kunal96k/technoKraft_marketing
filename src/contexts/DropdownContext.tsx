import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

type DropdownOpenListener = (openedId: string) => void;

interface DropdownContextValue {
  activeDropdownId: string | null;
  openDropdown: (id: string) => void;
  closeDropdown: (id?: string) => void;
  closeAllDropdowns: () => void;
  toggleDropdown: (id: string) => void;
  registerDropdownOpenListener: (listener: DropdownOpenListener) => () => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

export const DropdownProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  activeIdRef.current = activeDropdownId;
  const listenersRef = useRef<Set<DropdownOpenListener>>(new Set());

  const notifyListeners = useCallback((openedId: string) => {
    listenersRef.current.forEach((listener) => listener(openedId));
  }, []);

  const openDropdown = useCallback(
    (id: string) => {
      setActiveDropdownId(id);
      notifyListeners(id);
    },
    [notifyListeners]
  );

  const closeDropdown = useCallback((id?: string) => {
    setActiveDropdownId((prev) => {
      if (!prev) return null;
      if (id && prev !== id) return prev;
      return null;
    });
  }, []);

  const closeAllDropdowns = useCallback(() => {
    setActiveDropdownId(null);
  }, []);

  const toggleDropdown = useCallback(
    (id: string) => {
      if (activeIdRef.current === id) {
        setActiveDropdownId(null);
      } else {
        setActiveDropdownId(id);
        notifyListeners(id);
      }
    },
    [notifyListeners]
  );

  const registerDropdownOpenListener = useCallback(
    (listener: DropdownOpenListener) => {
      listenersRef.current.add(listener);
      return () => {
        listenersRef.current.delete(listener);
      };
    },
    []
  );

  useEffect(() => {
    if (!activeDropdownId) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target) {
        setActiveDropdownId(null);
        return;
      }

      const matchingRoot = target.closest('[data-dropdown-id]');
      if (
        matchingRoot &&
        matchingRoot.getAttribute('data-dropdown-id') === activeDropdownId
      ) {
        return;
      }

      setActiveDropdownId(null);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveDropdownId(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeDropdownId]);

  const contextValue = React.useMemo(
    () => ({
      activeDropdownId,
      openDropdown,
      closeDropdown,
      closeAllDropdowns,
      toggleDropdown,
      registerDropdownOpenListener,
    }),
    [
      activeDropdownId,
      openDropdown,
      closeDropdown,
      closeAllDropdowns,
      toggleDropdown,
      registerDropdownOpenListener,
    ]
  );

  return (
    <DropdownContext.Provider value={contextValue}>
      {children}
    </DropdownContext.Provider>
  );
};

export function useDropdownContext(): DropdownContextValue {
  const ctx = useContext(DropdownContext);
  if (!ctx) {
    throw new Error('useDropdownContext must be used inside DropdownProvider');
  }
  return ctx;
}

export function useOptionalDropdownContext(): DropdownContextValue | null {
  return useContext(DropdownContext);
}

export function useDropdown(id: string) {
  const { activeDropdownId, openDropdown, closeDropdown, toggleDropdown } =
    useDropdownContext();

  const isOpen = activeDropdownId === id;

  const open = useCallback(() => openDropdown(id), [openDropdown, id]);
  const close = useCallback(() => closeDropdown(id), [closeDropdown, id]);
  const toggle = useCallback(() => toggleDropdown(id), [toggleDropdown, id]);

  return {
    isOpen,
    open,
    close,
    toggle,
  };
}
