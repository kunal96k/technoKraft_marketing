import React from 'react';
import { Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import type { ThemeMode } from '../../types';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';

interface AuthLayoutProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  cardMaxWidthClass?: string;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  theme,
  onToggleTheme,
  cardMaxWidthClass = 'max-w-md',
  children,
}) => {
  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 lg:grid lg:grid-cols-12">
      {/* Left Brand Panel (Desktop) */}
      <aside className="hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between border-r border-slate-200 bg-white p-10 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <BrandLogo />
          <div className="mt-14 max-w-md">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Campaign Operations Platform
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
              Centralized WhatsApp and Email campaign control.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Manage student outreach cohorts, monitor delivery throughput, and
              coordinate multi-channel academic announcements from one unified
              workspace.
            </p>
          </div>

          <div className="mt-10 space-y-5 border-t border-slate-200 pt-8 dark:border-slate-800">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  WhatsApp Business Broadcasts
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Track sent, delivered, read, and failed counts across every
                  student batch.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Institutional Email Dispatches
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Monitor open rates, bounce diagnostics, and campaign delivery
                  timelines.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Verified Operator Access
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Username-based login protected with mandatory email OTP
                  verification.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          TechnoKraft Marketing Hub · © 2026
        </p>
      </aside>

      {/* Right Auth Workspace */}
      <div className="flex min-h-dvh flex-col lg:col-span-7 safe-pt safe-pb">
        <div className="flex items-center justify-between px-4 py-4 sm:px-8">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <div className="ml-auto">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} showLabel />
          </div>
        </div>

        <main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8">
          <div
            className={`w-full ${cardMaxWidthClass} rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 animate-tk-enter`}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
