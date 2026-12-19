import React, { useMemo, useState } from 'react';
import { Plus, Send } from 'lucide-react';
import type { ResolvedNavRoute } from '../utils/navigationConfig';
import {
  resolveModuleDataset,
  type ModuleRecordRow,
} from '../utils/moduleRecords';
import type { OutreachChannel } from '../utils/channelWorkspace';
import type { useStudentsWorkspace } from '../hooks/useStudentsWorkspace';
import type { useCampaignsWorkspace } from '../hooks/useCampaignsWorkspace';
import type { useUsersWorkspace } from '../hooks/useUsersWorkspace';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { ModuleDataTable } from '../components/modules/ModuleDataTable';
import { ChannelSettingsPanel } from '../components/modules/PendingModulePanels';
import { ChannelDashboardPanel } from '../components/modules/ChannelDashboardPanel';
import { SendCampaignComposer } from '../components/modules/SendCampaignComposer';
import { SystemMonitoringPanel } from '../components/modules/SystemMonitoringPanel';
import { BillingUsagePanel } from '../components/modules/BillingUsagePanel';
import { UsersManagementWorkspace } from '../components/modules/UsersManagementWorkspace';
import {
  CampaignViewEditModal,
  TemplateViewEditModal,
} from '../components/modules/CampaignsAndTemplatesModals';
import {
  AddStudentWorkspace,
  AllStudentsWorkspace,
  ImportStudentsWorkspace,
} from '../components/modules/StudentsModules';
import { GeneralSettings } from '../components/settings/GeneralSettings';
import { NotificationSettings } from '../components/settings/NotificationSettings';
import { useToast } from '../components/notifications/useToast';

interface ModulePlaceholderHeaderProps {
  route: ResolvedNavRoute;
  onNavigate: (routeId: string) => void;
  onCreateTemplate?: () => void;
}

export const ModulePlaceholderHeader: React.FC<ModulePlaceholderHeaderProps> = ({
  route,
  onNavigate,
  onCreateTemplate,
}) => {
  const breadcrumbs = [
    { label: 'TechnoKraft Hub' },
    ...(route.parentGroup ? [{ label: route.parentGroup.label }] : []),
    { label: route.item.label },
  ];

  const routeId = route.item.id;
  const isTemplateList =
    routeId === 'whatsapp-templates' || routeId === 'email-templates';
  const isWhatsAppList =
    routeId === 'whatsapp-campaigns' ||
    routeId === 'whatsapp-templates' ||
    routeId === 'whatsapp-logs';
  const isEmailList =
    routeId === 'email-campaigns' ||
    routeId === 'email-templates' ||
    routeId === 'email-logs';

  return (
    <PageHeader
      title={route.item.label}
      description={route.item.description}
      breadcrumbs={breadcrumbs}
      actions={
        isWhatsAppList || isEmailList ? (
          <div className="flex flex-wrap items-center gap-2">
            {isTemplateList && onCreateTemplate && (
              <Button
                variant="outline"
                size="sm"
                data-testid="create-template-btn"
                onClick={onCreateTemplate}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Create Template
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                onNavigate(isWhatsAppList ? 'whatsapp-create' : 'email-create')
              }
              leftIcon={<Send className="h-3.5 w-3.5" />}
            >
              {isWhatsAppList ? 'Send WhatsApp' : 'Send Email'}
            </Button>
          </div>
        ) : undefined
      }
    />
  );
};

interface ModulePlaceholderPageProps {
  route: ResolvedNavRoute;
  onNavigate: (routeId: string) => void;
  studentsWorkspace: ReturnType<typeof useStudentsWorkspace>;
  campaignsWorkspace: ReturnType<typeof useCampaignsWorkspace>;
  usersWorkspace: ReturnType<typeof useUsersWorkspace>;
  operatorName: string;
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({
  route,
  onNavigate,
  studentsWorkspace,
  campaignsWorkspace,
  usersWorkspace,
  operatorName,
}) => {
  const { showToast } = useToast();
  const routeId = route.item.id;

  // Template View / Edit / Create Modal state
  const [templateModalState, setTemplateModalState] = useState<{
    open: boolean;
    mode: 'view' | 'edit' | 'create';
    channel: 'WhatsApp' | 'Email';
    row: ModuleRecordRow | null;
  }>({
    open: false,
    mode: 'view',
    channel: 'WhatsApp',
    row: null,
  });

  // Campaign View / Edit Modal state
  const [campaignModalState, setCampaignModalState] = useState<{
    open: boolean;
    mode: 'view' | 'edit';
    channel: 'WhatsApp' | 'Email';
    row: ModuleRecordRow | null;
  }>({
    open: false,
    mode: 'view',
    channel: 'WhatsApp',
    row: null,
  });

  const handleSendToStudents = (
    channel: OutreachChannel,
    studentIds: string[]
  ) => {
    campaignsWorkspace.stageRecipientsForChannel(channel, studentIds);
    onNavigate(channel === 'WhatsApp' ? 'whatsapp-create' : 'email-create');
  };

  const listingDataset = useMemo(() => {
    if (routeId === 'whatsapp-campaigns') {
      return campaignsWorkspace.whatsappCampaignsDataset;
    }
    if (routeId === 'email-campaigns') {
      return campaignsWorkspace.emailCampaignsDataset;
    }
    if (routeId === 'whatsapp-templates') {
      return campaignsWorkspace.whatsappTemplatesDataset;
    }
    if (routeId === 'email-templates') {
      return campaignsWorkspace.emailTemplatesDataset;
    }
    if (routeId === 'whatsapp-logs') {
      return campaignsWorkspace.whatsappLogsDataset;
    }
    if (routeId === 'email-logs') {
      return campaignsWorkspace.emailLogsDataset;
    }
    if (routeId === 'monitoring-logs') {
      return campaignsWorkspace.systemLogsDataset;
    }
    return resolveModuleDataset(routeId);
  }, [
    routeId,
    campaignsWorkspace.whatsappCampaignsDataset,
    campaignsWorkspace.emailCampaignsDataset,
    campaignsWorkspace.whatsappTemplatesDataset,
    campaignsWorkspace.emailTemplatesDataset,
    campaignsWorkspace.whatsappLogsDataset,
    campaignsWorkspace.emailLogsDataset,
    campaignsWorkspace.systemLogsDataset,
  ]);

  const handleSaveTemplate = (updatedRow: ModuleRecordRow, isCreate: boolean) => {
    const updater = (prev: ModuleRecordRow[]) =>
      isCreate
        ? [updatedRow, ...prev]
        : prev.map((r) => (r.id === updatedRow.id ? updatedRow : r));

    if (templateModalState.channel === 'WhatsApp') {
      campaignsWorkspace.setWhatsappTemplateRows(updater);
    } else {
      campaignsWorkspace.setEmailTemplateRows(updater);
    }

    showToast({
      type: 'success',
      title: isCreate ? 'Template created' : 'Template updated',
      message: `${updatedRow.primary} saved in ${templateModalState.channel} Templates.`,
    });
    setTemplateModalState((prev) => ({ ...prev, open: false, row: null }));
  };

  const handleSaveCampaign = (updatedRow: ModuleRecordRow) => {
    const updater = (prev: ModuleRecordRow[]) =>
      prev.map((r) => (r.id === updatedRow.id ? updatedRow : r));

    if (campaignModalState.channel === 'WhatsApp') {
      campaignsWorkspace.setWhatsappCampaignRows(updater);
    } else {
      campaignsWorkspace.setEmailCampaignRows(updater);
    }

    showToast({
      type: 'success',
      title: 'Campaign updated',
      message: `${updatedRow.primary} (${updatedRow.id}) saved successfully.`,
    });
    setCampaignModalState((prev) => ({ ...prev, open: false, row: null }));
  };

  const renderModuleBody = () => {
    if (routeId === 'admin-users') {
      return <UsersManagementWorkspace usersWorkspace={usersWorkspace} />;
    }
    if (routeId === 'admin-general') {
      return <GeneralSettings />;
    }
    if (routeId === 'admin-notifications') {
      return <NotificationSettings />;
    }
    if (routeId === 'students-all') {
      return (
        <AllStudentsWorkspace
          dataset={studentsWorkspace.studentsDataset}
          onRowsChange={studentsWorkspace.setStudentRows}
          onUpdateStudent={studentsWorkspace.updateStudent}
          onSendToStudents={handleSendToStudents}
          onNavigate={onNavigate}
        />
      );
    }
    if (routeId === 'students-add') {
      return (
        <AddStudentWorkspace
          onAddStudent={studentsWorkspace.addStudent}
          onNavigateDirectory={() => onNavigate('students-all')}
        />
      );
    }
    if (routeId === 'students-import') {
      return (
        <ImportStudentsWorkspace
          importDataset={studentsWorkspace.importDataset}
          studentRows={studentsWorkspace.studentRows}
          onImportRowsChange={studentsWorkspace.setImportBatchRows}
          onImportValidStudents={studentsWorkspace.importValidStudents}
          onNavigateDirectory={() => onNavigate('students-all')}
        />
      );
    }
    if (routeId === 'whatsapp-dashboard') {
      return (
        <ChannelDashboardPanel
          channel="WhatsApp"
          campaigns={campaignsWorkspace.whatsappCampaignRows}
          students={studentsWorkspace.studentRows}
          templates={campaignsWorkspace.whatsappTemplateRows}
          onNavigate={onNavigate}
          onQuickSendBatch={handleSendToStudents}
        />
      );
    }
    if (routeId === 'email-dashboard') {
      return (
        <ChannelDashboardPanel
          channel="Email"
          campaigns={campaignsWorkspace.emailCampaignRows}
          students={studentsWorkspace.studentRows}
          templates={campaignsWorkspace.emailTemplateRows}
          onNavigate={onNavigate}
          onQuickSendBatch={handleSendToStudents}
        />
      );
    }
    if (routeId === 'whatsapp-create') {
      const preselected =
        campaignsWorkspace.composerPreselection?.channel === 'WhatsApp'
          ? campaignsWorkspace.composerPreselection.studentIds
          : null;
      return (
        <SendCampaignComposer
          key="WhatsApp"
          channel="WhatsApp"
          students={studentsWorkspace.studentRows}
          preselectedStudentIds={preselected}
          onClearPreselection={campaignsWorkspace.clearPreselection}
          onDispatchCampaign={campaignsWorkspace.dispatchCampaign}
          onNavigate={onNavigate}
          operatorName={operatorName}
        />
      );
    }
    if (routeId === 'email-create') {
      const preselected =
        campaignsWorkspace.composerPreselection?.channel === 'Email'
          ? campaignsWorkspace.composerPreselection.studentIds
          : null;
      return (
        <SendCampaignComposer
          key="Email"
          channel="Email"
          students={studentsWorkspace.studentRows}
          preselectedStudentIds={preselected}
          onClearPreselection={campaignsWorkspace.clearPreselection}
          onDispatchCampaign={campaignsWorkspace.dispatchCampaign}
          onNavigate={onNavigate}
          operatorName={operatorName}
        />
      );
    }
    if (routeId === 'whatsapp-settings') {
      return <ChannelSettingsPanel channel="WhatsApp" />;
    }
    if (routeId === 'email-settings') {
      return <ChannelSettingsPanel channel="Email" />;
    }
    if (routeId === 'monitoring-system') {
      return (
        <SystemMonitoringPanel
          whatsappLogs={campaignsWorkspace.whatsappLogRows}
          emailLogs={campaignsWorkspace.emailLogRows}
          systemLogs={campaignsWorkspace.systemLogRows}
          onRetryAllFailed={() => campaignsWorkspace.retryFailedLogs('All')}
          onNavigate={onNavigate}
        />
      );
    }
    if (routeId === 'billing-whatsapp') {
      return (
        <BillingUsagePanel
          key="WhatsApp"
          channel="WhatsApp"
          campaigns={campaignsWorkspace.whatsappCampaignRows}
          onNavigate={onNavigate}
        />
      );
    }
    if (routeId === 'billing-email') {
      return (
        <BillingUsagePanel
          key="Email"
          channel="Email"
          campaigns={campaignsWorkspace.emailCampaignRows}
          onNavigate={onNavigate}
        />
      );
    }

    if (listingDataset) {
      const onRowsChange =
        routeId === 'whatsapp-campaigns'
          ? campaignsWorkspace.setWhatsappCampaignRows
          : routeId === 'email-campaigns'
          ? campaignsWorkspace.setEmailCampaignRows
          : routeId === 'whatsapp-templates'
          ? campaignsWorkspace.setWhatsappTemplateRows
          : routeId === 'email-templates'
          ? campaignsWorkspace.setEmailTemplateRows
          : routeId === 'whatsapp-logs'
          ? campaignsWorkspace.setWhatsappLogRows
          : routeId === 'email-logs'
          ? campaignsWorkspace.setEmailLogRows
          : routeId === 'monitoring-logs'
          ? campaignsWorkspace.setSystemLogRows
          : undefined;

      const isTemplateRoute =
        routeId === 'whatsapp-templates' || routeId === 'email-templates';
      const isCampaignRoute =
        routeId === 'whatsapp-campaigns' || routeId === 'email-campaigns';

      const activeChannel: 'WhatsApp' | 'Email' = routeId.startsWith('email')
        ? 'Email'
        : 'WhatsApp';

      return (
        <ModuleDataTable
          key={routeId}
          routeId={routeId}
          dataset={listingDataset}
          onRowsChange={onRowsChange}
          onInspectRow={
            isTemplateRoute
              ? (row) =>
                  setTemplateModalState({
                    open: true,
                    mode: 'view',
                    channel: activeChannel,
                    row,
                  })
              : isCampaignRoute
              ? (row) =>
                  setCampaignModalState({
                    open: true,
                    mode: 'view',
                    channel: activeChannel,
                    row,
                  })
              : undefined
          }
          onEditRow={
            isTemplateRoute
              ? (row) =>
                  setTemplateModalState({
                    open: true,
                    mode: 'edit',
                    channel: activeChannel,
                    row,
                  })
              : isCampaignRoute
              ? (row) =>
                  setCampaignModalState({
                    open: true,
                    mode: 'edit',
                    channel: activeChannel,
                    row,
                  })
              : undefined
          }
          inspectLabel={
            isTemplateRoute
              ? 'View Template'
              : isCampaignRoute
              ? 'View Campaign'
              : 'View Details'
          }
          editLabel={
            isTemplateRoute
              ? 'Edit Template'
              : isCampaignRoute
              ? 'Edit Campaign'
              : 'Edit'
          }
        />
      );
    }

    return null;
  };

  return (
    <div className="animate-tk-enter space-y-4">
      <ModulePlaceholderHeader
        route={route}
        onNavigate={onNavigate}
        onCreateTemplate={
          routeId === 'whatsapp-templates' || routeId === 'email-templates'
            ? () =>
                setTemplateModalState({
                  open: true,
                  mode: 'create',
                  channel: routeId === 'email-templates' ? 'Email' : 'WhatsApp',
                  row: null,
                })
            : undefined
        }
      />

      {renderModuleBody()}

      <TemplateViewEditModal
        isOpen={templateModalState.open}
        mode={templateModalState.mode}
        channel={templateModalState.channel}
        row={templateModalState.row}
        operatorName={operatorName}
        onClose={() =>
          setTemplateModalState((prev) => ({ ...prev, open: false, row: null }))
        }
        onSwitchMode={(nextMode) =>
          setTemplateModalState((prev) => ({ ...prev, mode: nextMode }))
        }
        onSaveTemplate={handleSaveTemplate}
      />

      <CampaignViewEditModal
        isOpen={campaignModalState.open}
        mode={campaignModalState.mode}
        channel={campaignModalState.channel}
        row={campaignModalState.row}
        onClose={() =>
          setCampaignModalState((prev) => ({ ...prev, open: false, row: null }))
        }
        onSwitchMode={(nextMode) =>
          setCampaignModalState((prev) => ({ ...prev, mode: nextMode }))
        }
        onSaveCampaign={handleSaveCampaign}
      />
    </div>
  );
};
