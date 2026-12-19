import React, { useState } from 'react';
import { AlertTriangle, Mail, MessageSquare } from 'lucide-react';
import { BaseModal } from './BaseModal';
import { Button } from '../common/Button';

export interface CampaignConfirmationPayload {
  channel: 'WhatsApp' | 'Email';
  campaignName: string;
  eligibleRecipients: number;
  estimatedCost: string;
  warningText?: string;
}

interface CampaignConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSend: () => Promise<void> | void;
  campaign: CampaignConfirmationPayload;
}

export const CampaignConfirmationModal: React.FC<
  CampaignConfirmationModalProps
> = ({ isOpen, onClose, onConfirmSend, campaign }) => {
  const [isSending, setIsSending] = useState(false);

  const handleConfirm = async () => {
    if (isSending) return;
    setIsSending(true);
    try {
      await onConfirmSend();
      onClose();
    } finally {
      setIsSending(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Launch Marketing Campaign?"
      subtitle="Verify recipient scope and cost estimate before queuing"
      headerIcon={
        campaign.channel === 'WhatsApp' ? (
          <MessageSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <Mail className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        )
      }
      size="md"
      mobileSheet={true}
      closeDisabled={isSending}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={isSending}
          >
            Review Campaign
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={isSending}
            disabled={isSending}
            onClick={handleConfirm}
          >
            Confirm & Send
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          You are about to queue a{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {campaign.channel}
          </span>{' '}
          marketing campaign to{' '}
          <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {campaign.eligibleRecipients.toLocaleString('en-US')}
          </span>{' '}
          eligible students.
        </p>

        <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Channel
            </dt>
            <dd className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
              {campaign.channel === 'WhatsApp' ? (
                <MessageSquare
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : (
                <Mail
                  className="h-4 w-4 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
              )}
              {campaign.channel}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Campaign Name
            </dt>
            <dd className="text-right font-medium text-slate-900 dark:text-slate-100">
              {campaign.campaignName}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Eligible Recipients
            </dt>
            <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {campaign.eligibleRecipients.toLocaleString('en-US')}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Estimated Marketing Cost
            </dt>
            <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {campaign.estimatedCost}
            </dd>
          </div>
        </dl>

        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {campaign.warningText ??
              'Once queued, outbound dispatches cannot be recalled. Verify recipient scope before proceeding.'}
          </span>
        </div>
      </div>
    </BaseModal>
  );
};
