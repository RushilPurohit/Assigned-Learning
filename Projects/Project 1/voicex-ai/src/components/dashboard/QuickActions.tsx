import {
  Database,
  FileSpreadsheet,
  ListPlus,
  MessageSquareText,
  Mic,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader } from '../common/Card';

interface QuickActionsProps {
  onOpenNewTaskModal: () => void;
}

export function QuickActions({ onOpenNewTaskModal }: QuickActionsProps) {
  const navigate = useNavigate();

  const actions = [
    {
      label: 'Start Voice Assistant',
      description: 'Open interactive voice console',
      icon: Mic,
      primary: true,
      onClick: () => navigate('/voice-assistant'),
    },
    {
      label: 'Create New Task',
      description: 'Stage an automated task',
      icon: ListPlus,
      primary: false,
      onClick: onOpenNewTaskModal,
    },
    {
      label: 'Generate Report',
      description: 'Export CSV & view summaries',
      icon: FileSpreadsheet,
      primary: false,
      onClick: () => navigate('/reports'),
    },
    {
      label: 'Upload Dataset',
      description: 'AI4Bharat dataset registry',
      icon: Database,
      primary: false,
      onClick: () => navigate('/datasets'),
    },
    {
      label: 'View Conversations',
      description: 'Browse voice command logs',
      icon: MessageSquareText,
      primary: false,
      onClick: () => navigate('/conversations'),
    },
  ];

  return (
    <Card>
      <CardHeader
        title="Quick Actions"
        subtitle="Jump directly into core VoiceX AI workflows"
      />
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              type="button"
              onClick={act.onClick}
              className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                act.primary
                  ? 'border-blue-800 bg-blue-900 text-white hover:bg-blue-800'
                  : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-200 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:border-blue-800'
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  act.primary
                    ? 'bg-white/15 text-white'
                    : 'bg-white text-blue-700 shadow-2xs dark:bg-slate-900 dark:text-blue-400'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold">{act.label}</p>
                <p
                  className={`mt-0.5 text-[11px] ${
                    act.primary
                      ? 'text-blue-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {act.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
