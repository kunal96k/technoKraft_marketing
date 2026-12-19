import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: string;
  position?: TooltipPosition;
  enabled?: boolean;
  wrapDisabled?: boolean;
  className?: string;
  children: React.ReactElement;
}

interface TooltipCoords {
  top: number;
  left: number;
  resolvedPosition: TooltipPosition;
  arrowOffsetX: number;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  position = 'top',
  enabled = true,
  wrapDisabled = false,
  className = '',
  children,
}) => {
  const tooltipId = useId();
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const showTimerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (showTimerRef.current !== null) {
      window.clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    setAnchorRect(null);
    setCoords(null);
  }, [clearTimer]);

  const showFromElement = useCallback(
    (el: HTMLElement | null) => {
      if (!enabled || !content || !el) return;
      clearTimer();
      const rect = el.getBoundingClientRect();
      showTimerRef.current = window.setTimeout(() => {
        setAnchorRect(rect);
      }, 90);
    },
    [enabled, content, clearTimer]
  );

  useEffect(() => {
    if (!enabled) {
      hide();
    }
  }, [enabled, hide]);

  useEffect(() => {
    if (!anchorRect) return;
    const handleScrollOrResize = () => hide();
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [anchorRect, hide]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  useLayoutEffect(() => {
    if (!anchorRect || !tooltipRef.current) return;

    const tipRect = tooltipRef.current.getBoundingClientRect();
    const gap = 8;
    const margin = 10;
    let resolved: TooltipPosition = position;

    if (position === 'top' && anchorRect.top - tipRect.height - gap < margin) {
      resolved = 'bottom';
    } else if (
      position === 'bottom' &&
      anchorRect.bottom + tipRect.height + gap > window.innerHeight - margin
    ) {
      resolved = 'top';
    } else if (
      position === 'right' &&
      anchorRect.right + tipRect.width + gap > window.innerWidth - margin
    ) {
      resolved = 'left';
    } else if (
      position === 'left' &&
      anchorRect.left - tipRect.width - gap < margin
    ) {
      resolved = 'right';
    }

    let top = 0;
    let left = 0;
    let arrowOffsetX = 0;

    if (resolved === 'top' || resolved === 'bottom') {
      const triggerCenter = anchorRect.left + anchorRect.width / 2;
      const idealLeft = triggerCenter - tipRect.width / 2;
      const clampedLeft = Math.max(
        margin,
        Math.min(window.innerWidth - tipRect.width - margin, idealLeft)
      );
      left = clampedLeft;
      arrowOffsetX = triggerCenter - (clampedLeft + tipRect.width / 2);
      top =
        resolved === 'top'
          ? anchorRect.top - tipRect.height - gap
          : anchorRect.bottom + gap;
    } else if (resolved === 'right') {
      left = Math.min(
        window.innerWidth - tipRect.width - margin,
        anchorRect.right + gap
      );
      top = Math.max(
        margin,
        Math.min(
          window.innerHeight - tipRect.height - margin,
          anchorRect.top + anchorRect.height / 2 - tipRect.height / 2
        )
      );
    } else {
      left = Math.max(margin, anchorRect.left - tipRect.width - gap);
      top = Math.max(
        margin,
        Math.min(
          window.innerHeight - tipRect.height - margin,
          anchorRect.top + anchorRect.height / 2 - tipRect.height / 2
        )
      );
    }

    setCoords({ top, left, resolvedPosition: resolved, arrowOffsetX });
  }, [anchorRect, position, content]);

  const triggerProps = children.props as {
    onMouseEnter?: (e: React.MouseEvent<HTMLElement>) => void;
    onMouseLeave?: (e: React.MouseEvent<HTMLElement>) => void;
    onFocus?: (e: React.FocusEvent<HTMLElement>) => void;
    onBlur?: (e: React.FocusEvent<HTMLElement>) => void;
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
    disabled?: boolean;
  };

  const isChildDisabled = Boolean(triggerProps.disabled);
  const shouldWrap = wrapDisabled || isChildDisabled;

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    triggerProps.onMouseEnter?.(e);
    showFromElement(e.currentTarget);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    triggerProps.onMouseLeave?.(e);
    hide();
  };

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    triggerProps.onFocus?.(e);
    showFromElement(e.currentTarget);
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    triggerProps.onBlur?.(e);
    hide();
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    hide();
    triggerProps.onClick?.(e);
  };

  const renderedTrigger = shouldWrap ? (
    <span
      onMouseEnter={(e) => showFromElement(e.currentTarget)}
      onMouseLeave={hide}
      onFocus={(e) => showFromElement(e.currentTarget)}
      onBlur={hide}
      className={`inline-flex ${className}`}
    >
      {children}
    </span>
  ) : (
    React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onFocus: handleFocus,
      onBlur: handleBlur,
      onClick: handleClick,
      'aria-describedby': enabled && anchorRect ? tooltipId : undefined,
    })
  );

  const resolvedPos = coords?.resolvedPosition ?? position;

  const arrowClass =
    resolvedPos === 'top'
      ? 'bottom-[-4px] border-r border-b'
      : resolvedPos === 'bottom'
      ? 'top-[-4px] border-l border-t'
      : resolvedPos === 'right'
      ? 'left-[-4px] top-1/2 -translate-y-1/2 border-l border-b'
      : 'right-[-4px] top-1/2 -translate-y-1/2 border-r border-t';

  const tooltipNode =
    enabled && anchorRect && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            style={
              coords
                ? { top: `${coords.top}px`, left: `${coords.left}px` }
                : { top: '-9999px', left: '-9999px', opacity: 0 }
            }
            className="pointer-events-none fixed z-[90] max-w-[240px] rounded-md border border-slate-700/90 bg-slate-900 px-2.5 py-1 text-[11px] font-medium leading-snug text-white shadow-lg dark:border-slate-600/80 dark:bg-slate-800 dark:text-slate-100 animate-tk-fade whitespace-nowrap"
          >
            <span>{content}</span>
            {coords && (
              <span
                aria-hidden="true"
                style={
                  resolvedPos === 'top' || resolvedPos === 'bottom'
                    ? {
                        left: `calc(50% + ${coords.arrowOffsetX}px)`,
                        transform: 'translateX(-50%) rotate(45deg)',
                      }
                    : {
                        transform: 'translateY(-50%) rotate(45deg)',
                      }
                }
                className={`absolute h-2 w-2 border-slate-700/90 bg-slate-900 dark:border-slate-600/80 dark:bg-slate-800 ${arrowClass}`}
              />
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {renderedTrigger}
      {tooltipNode}
    </>
  );
};
