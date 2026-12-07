import { Check, Filter, Plus, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../context/AppContext';
import type { AutomatedTask, TaskCategory, TaskStatus } from '../../types';

const CATEGORIES: TaskCategory[] = [
  'Email automation',
  'Calendar management',
  'Reminders',
  'Document generation',
  'Report generation',
  'Meeting scheduling',
  'Customer follow-ups',
  'Project management',
];

const STATUSES: TaskStatus[] = [
  'Pending',
  'Processing',
  'Completed',
  'Failed',
  'Requires Approval',
];

export function TaskAutomationPage() {
  const { tasks, addTask, approveTask, rejectTask } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [reviewTask, setReviewTask] = useState<AutomatedTask | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('Email automation');
  const [newCommand, setNewCommand] = useState('');
  const [newRequireApproval, setNewRequireApproval] = useState(true);

  const filtered = useMemo(() => {
    return tasks.filter((task) => {
      const catOk = categoryFilter === 'all' || task.category === categoryFilter;
      const statOk = statusFilter === 'all' || task.executionStatus === statusFilter;
      return catOk && statOk;
    });
  }, [tasks, categoryFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      requiresApproval: tasks.filter((t) => t.executionStatus === 'Requires Approval').length,
      completed: tasks.filter((t) => t.executionStatus === 'Completed').length,
      pending: tasks.filter(
        (t) => t.executionStatus === 'Pending' || t.executionStatus === 'Processing'
      ).length,
      failed: tasks.filter((t) => t.executionStatus === 'Failed').length,
    }),
    [tasks]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addTask({
      id: `TSK-${Date.now().toString().slice(-4)}`,
      taskName: newName.trim(),
      category: newCategory,
      originalVoiceCommand: newCommand.trim() || newName.trim(),
      recognisedIntent: newCategory.toLowerCase().replace(/\s+/g, '_'),
      entities: [{ type: 'category', value: newCategory, confidence: 1.0 }],
      requestedBy: 'Riya Patel',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      executionStatus: newRequireApproval ? 'Requires Approval' : 'Pending',
      approvalStatus: newRequireApproval ? 'Awaiting Approval' : 'Auto-Authorized',
      requiresConfirmation: newRequireApproval,
      targetSystem: 'Sandbox Connector (FastAPI Pending)',
      notes: 'Created in Task Automation module.',
      isMock: true,
    });
    setNewName('');
    setNewCommand('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Intent Recognition & Task Automation"
        description="Review extracted intents, entity payloads, execution states, and human-in-the-loop approvals."
        badgeText="Approval Guardrails Active"
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" />
            New Task
          </button>
        }
      />

      <DemoBanner
        title="Safe Execution Policy"
        message="Sensitive or external actions (email dispatch, calendar invites, CRM writes) never execute without explicit authorization. Approved tasks update in sandbox state until live connectors are attached."
      />

      {/* Status Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card padding="sm">
          <p className="text-[11px] font-medium text-slate-500">Requires Approval</p>
          <p className="mt-1 text-xl font-semibold text-amber-700 dark:text-amber-400">
            {counts.requiresApproval}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-[11px] font-medium text-slate-500">Pending / Processing</p>
          <p className="mt-1 text-xl font-semibold text-blue-800 dark:text-blue-300">
            {counts.pending}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-[11px] font-medium text-slate-500">Completed (Sandbox)</p>
          <p className="mt-1 text-xl font-semibold text-emerald-700 dark:text-emerald-400">
            {counts.completed}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-[11px] font-medium text-slate-500">Failed / Rejected</p>
          <p className="mt-1 text-xl font-semibold text-rose-700 dark:text-rose-400">
            {counts.failed}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            <span>Filter:</span>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">All Categories (8)</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">All Statuses (5)</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Task Cards / Table */}
      <div className="space-y-3">
        {filtered.map((task) => {
          const statusVariant =
            task.executionStatus === 'Completed'
              ? 'success'
              : task.executionStatus === 'Requires Approval'
                ? 'warning'
                : task.executionStatus === 'Failed'
                  ? 'error'
                  : task.executionStatus === 'Processing'
                    ? 'info'
                    : 'neutral';

          return (
            <Card key={task.id} padding="md">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {task.id}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {task.taskName}
                    </h3>
                    <Badge variant="navy">{task.category}</Badge>
                    <Badge variant={statusVariant}>{task.executionStatus}</Badge>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-medium text-slate-500">Voice Command: </span>
                    "{task.originalVoiceCommand}"
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span>
                      Intent:{' '}
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        {task.recognisedIntent}
                      </code>
                    </span>
                    <span>Requested by: {task.requestedBy}</span>
                    <span>Created: {task.createdAt}</span>
                    <span>Approval: {task.approvalStatus}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {task.entities.map((ent, idx) => (
                      <Badge key={idx} variant="neutral">
                        {ent.type}: {ent.value}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Approval Action Column */}
                <div className="flex shrink-0 items-center gap-2">
                  {task.executionStatus === 'Requires Approval' ? (
                    <button
                      type="button"
                      onClick={() => setReviewTask(task)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Review & Approve
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReviewTask(task)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      Inspect Payload
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Approval & Inspection Modal */}
      <Modal
        isOpen={Boolean(reviewTask)}
        onClose={() => setReviewTask(null)}
        title={reviewTask?.taskName ?? 'Task Details'}
        subtitle={
          reviewTask
            ? `${reviewTask.id} · ${reviewTask.category} · Target: ${reviewTask.targetSystem}`
            : undefined
        }
        footer={
          reviewTask?.executionStatus === 'Requires Approval' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  rejectTask(reviewTask.id);
                  setReviewTask(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100"
              >
                <X className="h-3.5 w-3.5" />
                Reject Task
              </button>
              <button
                type="button"
                onClick={() => {
                  approveTask(reviewTask.id);
                  setReviewTask(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
              >
                <Check className="h-3.5 w-3.5" />
                Confirm & Authorize
              </button>
            </>
          ) : undefined
        }
      >
        {reviewTask && (
          <div className="space-y-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="text-slate-500">Original Voice Command</p>
              <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                "{reviewTask.originalVoiceCommand}"
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500">Execution Status</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {reviewTask.executionStatus}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500">Approval Status</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {reviewTask.approvalStatus}
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-slate-500">System Notes</p>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{reviewTask.notes}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* New Task Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Task Automation Entry"
        subtitle="Stage a new command-driven workflow in the sandbox queue."
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Task Name
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Dispatch Q4 compliance summary"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Category
            </label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Original Voice Command
            </label>
            <input
              type="text"
              value={newCommand}
              onChange={(e) => setNewCommand(e.target.value)}
              placeholder="Optional voice phrase"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={newRequireApproval}
              onChange={(e) => setNewRequireApproval(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-700"
            />
            <span className="text-slate-700 dark:text-slate-300">
              Require explicit approval before execution
            </span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-900 px-4 py-2 font-medium text-white hover:bg-blue-800"
            >
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
