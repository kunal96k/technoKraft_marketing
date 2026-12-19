import { useCallback, useMemo, useState } from 'react';
import {
  buildCampaignsDataset,
  buildChannelLogsDataset,
  buildSystemLogsDataset,
  buildTemplatesDataset,
  type ModuleDatasetConfig,
  type ModuleRecordRow,
} from '../utils/moduleRecords';
import {
  createDeliveryLogRowsFromDispatch,
  createDispatchedCampaignRow,
  createSystemLogRowFromDispatch,
  type OutreachChannel,
} from '../utils/channelWorkspace';

export interface ComposerPreselection {
  channel: OutreachChannel;
  studentIds: string[];
}

export function useCampaignsWorkspace() {
  const baseWaCampaigns = useMemo(
    () =>
      buildCampaignsDataset(
        36,
        'WhatsApp',
        'Sent, active, and scheduled WhatsApp student outreach campaigns.'
      ),
    []
  );
  const baseEmailCampaigns = useMemo(
    () =>
      buildCampaignsDataset(
        32,
        'Email',
        'Sent, active, and scheduled email student outreach campaigns.'
      ),
    []
  );
  const baseWaTemplates = useMemo(
    () =>
      buildTemplatesDataset(
        24,
        'WhatsApp',
        'Reusable WhatsApp message templates for batch reminders and admissions.'
      ),
    []
  );
  const baseEmailTemplates = useMemo(
    () =>
      buildTemplatesDataset(
        22,
        'Email',
        'Reusable institutional HTML email templates across batches.'
      ),
    []
  );
  const baseWaLogs = useMemo(
    () =>
      buildChannelLogsDataset(
        28,
        'WhatsApp',
        'Track delivery, read, and failed WhatsApp dispatch logs per student.'
      ),
    []
  );
  const baseEmailLogs = useMemo(
    () =>
      buildChannelLogsDataset(
        24,
        'Email',
        'Track delivered, opened, bounced, and failed email logs per student.'
      ),
    []
  );
  const baseSystemLogs = useMemo(
    () =>
      buildSystemLogsDataset(
        22,
        'Inspect backend API, database, gateway, and failed dispatch logs.'
      ),
    []
  );

  const [whatsappCampaignRows, setWhatsappCampaignRows] = useState<
    ModuleRecordRow[]
  >(() => baseWaCampaigns.rows);
  const [emailCampaignRows, setEmailCampaignRows] = useState<
    ModuleRecordRow[]
  >(() => baseEmailCampaigns.rows);
  const [whatsappTemplateRows, setWhatsappTemplateRows] = useState<
    ModuleRecordRow[]
  >(() => baseWaTemplates.rows);
  const [emailTemplateRows, setEmailTemplateRows] = useState<
    ModuleRecordRow[]
  >(() => baseEmailTemplates.rows);
  const [whatsappLogRows, setWhatsappLogRows] = useState<ModuleRecordRow[]>(
    () => baseWaLogs.rows
  );
  const [emailLogRows, setEmailLogRows] = useState<ModuleRecordRow[]>(
    () => baseEmailLogs.rows
  );
  const [systemLogRows, setSystemLogRows] = useState<ModuleRecordRow[]>(
    () => baseSystemLogs.rows
  );

  const [composerPreselection, setComposerPreselection] =
    useState<ComposerPreselection | null>(null);

  const whatsappCampaignsDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseWaCampaigns,
      title: 'WhatsApp Campaigns',
      rows: whatsappCampaignRows,
    }),
    [baseWaCampaigns, whatsappCampaignRows]
  );

  const emailCampaignsDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseEmailCampaigns,
      title: 'Email Campaigns',
      rows: emailCampaignRows,
    }),
    [baseEmailCampaigns, emailCampaignRows]
  );

  const whatsappTemplatesDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseWaTemplates,
      rows: whatsappTemplateRows,
    }),
    [baseWaTemplates, whatsappTemplateRows]
  );

  const emailTemplatesDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseEmailTemplates,
      rows: emailTemplateRows,
    }),
    [baseEmailTemplates, emailTemplateRows]
  );

  const whatsappLogsDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseWaLogs,
      rows: whatsappLogRows,
    }),
    [baseWaLogs, whatsappLogRows]
  );

  const emailLogsDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseEmailLogs,
      rows: emailLogRows,
    }),
    [baseEmailLogs, emailLogRows]
  );

  const systemLogsDataset: ModuleDatasetConfig = useMemo(
    () => ({
      ...baseSystemLogs,
      rows: systemLogRows,
    }),
    [baseSystemLogs, systemLogRows]
  );

  const stageRecipientsForChannel = useCallback(
    (channel: OutreachChannel, studentIds: string[]) => {
      setComposerPreselection({ channel, studentIds });
    },
    []
  );

  const clearPreselection = useCallback(() => {
    setComposerPreselection(null);
  }, []);

  const dispatchCampaign = useCallback(
    (input: {
      channel: OutreachChannel;
      campaignName: string;
      templateName: string;
      recipients: ModuleRecordRow[];
      scheduleMode: 'now' | 'later';
      scheduledDateTime?: string;
      createdBy: string;
    }): ModuleRecordRow => {
      const sequenceNumber =
        input.channel === 'WhatsApp'
          ? 800 + whatsappCampaignRows.length
          : 900 + emailCampaignRows.length;

      const created = createDispatchedCampaignRow({
        ...input,
        sequenceNumber,
      });

      if (input.channel === 'WhatsApp') {
        setWhatsappCampaignRows((prev) => [created, ...prev]);
        setWhatsappLogRows((prev) => [
          ...createDeliveryLogRowsFromDispatch({
            channel: 'WhatsApp',
            campaignId: created.id,
            campaignName: input.campaignName,
            templateName: input.templateName,
            recipients: input.recipients,
            scheduleMode: input.scheduleMode,
            scheduledDateTime: input.scheduledDateTime,
            createdBy: input.createdBy,
            sequenceStart: 5000 + prev.length,
          }),
          ...prev,
        ]);
      } else {
        setEmailCampaignRows((prev) => [created, ...prev]);
        setEmailLogRows((prev) => [
          ...createDeliveryLogRowsFromDispatch({
            channel: 'Email',
            campaignId: created.id,
            campaignName: input.campaignName,
            templateName: input.templateName,
            recipients: input.recipients,
            scheduleMode: input.scheduleMode,
            scheduledDateTime: input.scheduledDateTime,
            createdBy: input.createdBy,
            sequenceStart: 6000 + prev.length,
          }),
          ...prev,
        ]);
      }

      setSystemLogRows((prev) => [
        createSystemLogRowFromDispatch({
          channel: input.channel,
          campaignId: created.id,
          campaignName: input.campaignName,
          recipientCount: input.recipients.length,
          scheduleMode: input.scheduleMode,
          createdBy: input.createdBy,
          sequenceNumber: 3000 + prev.length,
        }),
        ...prev,
      ]);

      return created;
    },
    [whatsappCampaignRows.length, emailCampaignRows.length]
  );

  const retryFailedLogs = useCallback(
    (target?: OutreachChannel | 'All'): number => {
      const isFailure = (status: string) =>
        status === 'Failed' || status === 'Bounced' || status === 'Warning';

      let retriedCount = 0;

      if (!target || target === 'All' || target === 'WhatsApp') {
        retriedCount += whatsappLogRows.filter((r) => isFailure(r.status)).length;
        setWhatsappLogRows((prev) =>
          prev.map((row) =>
            isFailure(row.status)
              ? { ...row, status: 'Delivered', statusTone: 'emerald' as const, updatedAt: 'Dec 18, 2026' }
              : row
          )
        );
      }

      if (!target || target === 'All' || target === 'Email') {
        retriedCount += emailLogRows.filter((r) => isFailure(r.status)).length;
        setEmailLogRows((prev) =>
          prev.map((row) =>
            isFailure(row.status)
              ? { ...row, status: 'Delivered', statusTone: 'emerald' as const, updatedAt: 'Dec 18, 2026' }
              : row
          )
        );
      }

      if (!target || target === 'All') {
        retriedCount += systemLogRows.filter((r) => isFailure(r.status)).length;
        setSystemLogRows((prev) => [
          {
            id: `SYS-${3100 + prev.length}`,
            primary: 'Manual Failed Delivery Retry',
            secondary: `Re-queued and recovered ${retriedCount} failed delivery entries`,
            category: 'Worker Queue',
            channelOrScope: 'Spring Boot API',
            createdBy: 'System Monitor',
            metricValue: 128,
            metricDisplay: '128 ms',
            status: 'Completed',
            statusTone: 'emerald' as const,
            isoDate: '2026-12-18',
            updatedAt: 'Dec 18, 2026',
          },
          ...prev.map((row) =>
            isFailure(row.status)
              ? { ...row, status: 'Completed', statusTone: 'emerald' as const, updatedAt: 'Dec 18, 2026' }
              : row
          ),
        ]);
      }

      return retriedCount;
    },
    [whatsappLogRows, emailLogRows, systemLogRows]
  );

  return {
    whatsappCampaignRows,
    setWhatsappCampaignRows,
    emailCampaignRows,
    setEmailCampaignRows,
    whatsappTemplateRows,
    setWhatsappTemplateRows,
    emailTemplateRows,
    setEmailTemplateRows,
    whatsappLogRows,
    setWhatsappLogRows,
    emailLogRows,
    setEmailLogRows,
    systemLogRows,
    setSystemLogRows,
    whatsappCampaignsDataset,
    emailCampaignsDataset,
    whatsappTemplatesDataset,
    emailTemplatesDataset,
    whatsappLogsDataset,
    emailLogsDataset,
    systemLogsDataset,
    composerPreselection,
    stageRecipientsForChannel,
    clearPreselection,
    dispatchCampaign,
    retryFailedLogs,
  };
}

