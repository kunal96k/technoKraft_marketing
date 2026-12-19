import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white dark:bg-blue-500"
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 6.5C4 5.39543 4.89543 4.5 6 4.5H18C19.1046 4.5 20 5.39543 20 6.5V14.5C20 15.6046 19.1046 16.5 18 16.5H10.5L6.2 19.6C5.53 20.08 4.6 19.6 4.6 18.78V16.5H6C4.89543 16.5 4 15.6046 4 14.5V6.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 9.5L12 12L15.5 9.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
            TechnoKraft
          </span>
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Marketing Hub
          </span>
        </div>
      )}
    </div>
  );
};
