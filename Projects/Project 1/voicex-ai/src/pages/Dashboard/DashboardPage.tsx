import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardCharts } from '../../components/charts/DashboardCharts';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { KpiGrid } from '../../components/dashboard/KpiGrid';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { useApp } from '../../context/AppContext';
import { RECENT_ACTIVITIES } from '../../data/mockDashboard';
import type { TaskCategory } from '../../types';

const TASK_CATEGORIES: TaskCategory[] = [
  'Email automation',
  'Calendar management',
  'Reminders',
  'Document generation',
  'Report generation',
  'Meeting scheduling',
  'Customer follow-ups',
  'Project management',
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { tasks, addTask } = useApp();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Reminders');
  const [voiceCommand, setVoiceCommand] = useState('');
  const [requiresConfirmation, setRequiresConfirmation] = useState(true);

  const pendingCount = tasks.filter(
    (t) => t.executionStatus === 'Pending' || t.executionStatus === 'Requires Approval'
  ).length;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;

    addTask({
      id: `TSK-${Date.now().toString().slice(-4)}`,
      taskName: taskName.trim(),
      category,
      originalVoiceCommand: voiceCommand.trim() || taskName.trim(),
      recognisedIntent: category.toLowerCase().replace(/\s+/g, '_'),
      entities: [{ type: 'source', value: 'dashboard_quick_create', confidence: 1.0 }],
      requestedBy: 'Riya Patel',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      executionStatus: requiresConfirmation ? 'Requires Approval' : 'Pending',
      approvalStatus: requiresConfirmation ? 'Awaiting Approval' : 'Auto-Authorized',
      requiresConfirmation,
      targetSystem: 'Frontend Sandbox Queue (FastAPI Not Connected)',
      notes: 'Created manually from Dashboard Quick Actions.',
      isMock: true,
    });

    setTaskName('');
    setVoiceCommand('');
    setIsTaskModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Enterprise Overview"
        description="Unified telemetry for multilingual voice commands, task automation, and speech benchmarks."
        badgeText="Mock Data Active"
      />

      <DemoBanner
        title="Simulated Telemetry Notice"
        message="All metrics, charts, and task statistics shown below use clearly labelled mock data until connected to a live FastAPI backend. Mock metrics do not represent measured model accuracy."
      />

      <QuickActions onOpenNewTaskModal={() => setIsTaskModalOpen(true)} />

      <KpiGrid livePendingCount={pendingCount} />

      <DashboardCharts />

      {/* Recent Assistant Activities */}
      <Card>
        <CardHeader
          title="Recent Assistant Activities"
          subtitle="Latest voice commands and simulated execution states"
          action={
            <button
              type="button"
              onClick={() => navigate('/conversations')}
              className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              View all conversations
            </button>
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="pb-2.5 font-medium">Time</th>
                <th className="pb-2.5 font-medium">User</th>
                <th className="pb-2.5 font-medium">Command</th>
                <th className="pb-2.5 font-medium">Language</th>
                <th className="pb-2.5 font-medium">Status</th>
                <th className="pb-2.5 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {RECENT_ACTIVITIES.map((act) => (
                <tr key={act.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-500">{act.time}</td>
                  <td className="py-3 pr-3 font-medium whitespace-nowrap text-slate-900 dark:text-slate-100">
                    {act.actor}
                  </td>
                  <td className="py-3 pr-3 text-slate-800 dark:text-slate-200">
                    "{act.command}"
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <Badge variant="navy">{act.language}</Badge>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <Badge
                      variant={
                        act.status === 'Requires Approval' ? 'warning' : 'info'
                      }
                    >
                      {act.status}
                    </Badge>
                  </td>
                  <td className="py-3 text-slate-600 dark:text-slate-400">
                    {act.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create New Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title="Stage Automated Task (Sandbox)"
        subtitle="Tasks added here appear in Task Automation and require confirmation when external systems are targeted."
      >
        <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Task Name
            </label>
            <input
              type="text"
              required
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="e.g. Send weekly ops summary to regional managers"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Task Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Associated Voice Command (Optional)
            </label>
            <input
              type="text"
              value={voiceCommand}
              onChange={(e) => setVoiceCommand(e.target.value)}
              placeholder="e.g. Prepare my daily work report."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
            <input
              type="checkbox"
              checked={requiresConfirmation}
              onChange={(e) => setRequiresConfirmation(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-700"
            />
            <span className="text-slate-700 dark:text-slate-300">
              Require explicit approval before execution
            </span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsTaskModalOpen(false)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-900 px-4 py-2 font-medium text-white hover:bg-blue-800"
            >
              Stage Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
