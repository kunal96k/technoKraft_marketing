import React from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  FileText,
  FileUp,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageSquare,
  PieChart,
  PlusSquare,
  ReceiptIndianRupee,
  IndianRupee,
  ScrollText,
  Send,
  Settings,
  Shield,
  Sliders,
  UserPlus,
  Users,
} from 'lucide-react';
import type { NavIconName } from '../../utils/navigationConfig';

const ICON_MAP: Record<NavIconName, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Users,
  UserPlus,
  FileUp,
  FolderKanban,
  MessageSquare,
  Send,
  PlusSquare,
  FileText,
  Sliders,
  Mail,
  Inbox,
  BarChart3,
  PieChart,
  Shield,
  Settings,
  Bell,
  Activity,
  ScrollText,
  ReceiptIndianRupee,
  IndianRupee,
};

interface NavIconProps {
  name: NavIconName;
  className?: string;
}

export const NavIcon: React.FC<NavIconProps> = ({
  name,
  className = 'h-4 w-4 shrink-0',
}) => {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
};
