import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
}

const toneClasses: Record<StatusTone, { text: string; icon: React.ReactNode }> = {
  success: {
    text: 'text-emerald-700 dark:text-emerald-400',
    icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  warning: {
    text: 'text-amber-700 dark:text-amber-400',
    icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  danger: {
    text: 'text-rose-600 dark:text-rose-400',
    icon: <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  info: {
    text: 'text-blue-700 dark:text-blue-400',
    icon: <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  neutral: {
    text: 'text-slate-600 dark:text-slate-300',
    icon: <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
}) => {
  const cfg = toneClasses[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${cfg.text}`}
    >
      {cfg.icon}
      <span>{label}</span>
    </span>
  );
};
