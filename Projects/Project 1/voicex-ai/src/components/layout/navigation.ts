import {
  AudioWaveform,
  BarChart3,
  Cpu,
  Database,
  FileSearch,
  FileSpreadsheet,
  Languages,
  LayoutDashboard,
  MessageSquareText,
  Mic,
  Settings,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  section: 'Core' | 'Intelligence' | 'Speech & ML' | 'Administration';
}

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
    section: 'Core',
  },
  {
    id: 'voice-assistant',
    label: 'Voice Assistant',
    path: '/voice-assistant',
    icon: Mic,
    section: 'Core',
  },
  {
    id: 'conversations',
    label: 'Conversations',
    path: '/conversations',
    icon: MessageSquareText,
    section: 'Core',
  },
  {
    id: 'task-automation',
    label: 'Task Automation',
    path: '/tasks',
    icon: Workflow,
    section: 'Core',
  },
  {
    id: 'meeting-assistant',
    label: 'Meeting Assistant',
    path: '/meetings',
    icon: Users,
    section: 'Intelligence',
  },
  {
    id: 'document-intelligence',
    label: 'Document Intelligence',
    path: '/documents',
    icon: FileSearch,
    section: 'Intelligence',
  },
  {
    id: 'datasets',
    label: 'AI4Bharat Datasets',
    path: '/datasets',
    icon: Database,
    section: 'Speech & ML',
  },
  {
    id: 'language-analytics',
    label: 'Language Analytics',
    path: '/language-analytics',
    icon: Languages,
    section: 'Speech & ML',
  },
  {
    id: 'model-training',
    label: 'Model Training & Eval',
    path: '/model-training',
    icon: Cpu,
    section: 'Speech & ML',
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    path: '/reports',
    icon: FileSpreadsheet,
    section: 'Administration',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    section: 'Administration',
  },
];

export const BRAND_ICON = AudioWaveform;
export const ANALYTICS_ICON = BarChart3;
