import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

export type InfoModalTopic =
  | 'privacy'
  | 'terms'
  | 'account-settings'
  | null;

interface LegalInfoModalProps {
  topic: InfoModalTopic;
  onClose: () => void;
}

export const LegalInfoModal: React.FC<LegalInfoModalProps> = ({
  topic,
  onClose,
}) => {
  const contentMap: Record<
    Exclude<InfoModalTopic, null>,
    { title: string; subtitle: string; body: React.ReactNode }
  > = {
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'TechnoKraft Marketing Hub · Effective 2026',
      body: (
        <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            TechnoKraft Marketing Hub handles student contact records, campaign
            delivery logs, and staff operator profiles strictly for authorized
            institutional communication via WhatsApp Business and Email relays.
          </p>
          <p>
            All message delivery metrics and audit logs are retained according
            to institutional data governance and compliance rules.
          </p>
        </div>
      ),
    },
    terms: {
      title: 'Terms of Service',
      subtitle: 'TechnoKraft Marketing Hub · Institutional Usage',
      body: (
        <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            Authorized marketing staff must only dispatch WhatsApp templates and
            email campaigns to opted-in students and prospective learners.
          </p>
          <p>
            Account credentials are personal to each operator. Email OTP
            verification is required during registration and password recovery
            to protect student audience records.
          </p>
        </div>
      ),
    },
    'account-settings': {
      title: 'Account Settings',
      subtitle: 'Workspace preferences and session options',
      body: (
        <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            Notification digests, display preferences, and operator security
            options are managed from your workspace account.
          </p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            Open <span className="font-semibold text-slate-900 dark:text-slate-100">My Profile</span> from the user menu to view or update your contact details.
          </div>
        </div>
      ),
    },
  };

  if (!topic) return null;
  const active = contentMap[topic];

  return (
    <Modal
      isOpen={Boolean(topic)}
      onClose={onClose}
      title={active.title}
      subtitle={active.subtitle}
      size="md"
      footer={
        <div className="flex justify-end">
          <Button variant="primary" size="md" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {active.body}
    </Modal>
  );
};
