import { BellRing, Check, ExternalLink, Mail, MessageSquareText, Plus, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { useApp } from '../../context/AppContext';
import { getLanguageShortCode } from '../../data/languages';
import type { AutomatedTask, TaskCategory } from '../../types';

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

export function TaskAutomationPage() {
  const {
    tasks,
    addTask,
    approveTask,
    rejectTask,
    dispatchedEmails,
    confirmDispatchedEmail,
    reminders,
    toggleReminder,
    conversations,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'outbox' | 'tasks' | 'reminders' | 'history'>('outbox');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [reviewTask, setReviewTask] = useState<AutomatedTask | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('Email automation');

  const filteredTasks = useMemo(() => {
    if (categoryFilter === 'all') return tasks;
    return tasks.filter((t) => t.category === categoryFilter);
  }, [tasks, categoryFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addTask({
      id: `TSK-${Date.now().toString().slice(-4)}`,
      taskName: newName.trim(),
      category: newCategory,
      originalVoiceCommand: newName.trim(),
      recognisedIntent: newCategory.toLowerCase().replace(/\s+/g, '_'),
      entities: [],
      requestedBy: 'Admin',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      executionStatus: 'Completed',
      approvalStatus: 'Auto-Authorized',
      requiresConfirmation: false,
      targetSystem: 'VoiceX Sandbox',
      notes: 'Created manually from Tasks & Mail.',
      isMock: true,
    });
    setNewName('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-[1.2px] text-[#2878d0] uppercase">
            EXECUTION &amp; OUTBOX
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b4d] sm:text-3xl dark:text-slate-100">
            Tasks &amp; Employee Mail Outbox
          </h1>
          <p className="mt-1 text-sm text-[#718099] dark:text-slate-400">
            Inspect every employee email dispatched by your voice commands, manage reminders, and review task approvals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#2878d0] px-4 text-xs font-semibold text-white hover:bg-[#1e65b1]"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'outbox' as const, label: `Employee Mail Outbox (${dispatchedEmails.length})`, icon: Mail },
          { id: 'tasks' as const, label: `Task Queue (${tasks.length})`, icon: ShieldCheck },
          { id: 'reminders' as const, label: `Reminders (${reminders.length})`, icon: BellRing },
          { id: 'history' as const, label: `Voice History (${conversations.length})`, icon: MessageSquareText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#2878d0] bg-[#edf5ff] text-[#2169b5] dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-200'
                  : 'border-[#e6eaf1] bg-white text-[#61708a] hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Employee Mail Outbox */}
      {activeTab === 'outbox' && (
        <div className="space-y-4">
          {dispatchedEmails.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d7dfeb] bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-bold text-[#172b4d] dark:text-slate-100">
                No employee emails dispatched yet
              </p>
              <p className="mt-1 text-xs text-[#718099]">
                Go to Assistant and say "Fix a meeting tomorrow at 11 AM and mail all employees" to see every employee email appear here.
              </p>
            </div>
          ) : (
            dispatchedEmails.map((mail) => {
              const mailto = `mailto:${mail.recipients.map((r) => r.email).join(',')}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`;
              return (
                <Card key={mail.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e6eaf1] pb-3 dark:border-slate-800">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#172b4d] dark:text-slate-100">
                          {mail.subject}
                        </h3>
                        <Badge
                          variant={
                            mail.status === 'Sent via SMTP' ||
                            mail.status === 'Dispatched (Sandbox)'
                              ? 'success'
                              : mail.status === 'Awaiting Confirmation'
                                ? 'warning'
                                : 'info'
                          }
                        >
                          {mail.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#718099]">
                        Sent {mail.sentAt} · Command: "{mail.triggerCommand}"
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {mail.status === 'Awaiting Confirmation' && (
                        <button
                          type="button"
                          onClick={() => confirmDispatchedEmail(mail.id)}
                          className="rounded-lg bg-[#2878d0] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e65b1]"
                        >
                          Confirm &amp; Send
                        </button>
                      )}
                      <a
                        href={mailto}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#dce5f0] px-3 py-1.5 text-xs font-semibold text-[#2878d0] hover:bg-[#edf5ff]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open Mail App
                      </a>
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-line rounded-xl bg-[#f8fafd] p-3 text-xs text-[#435570] dark:bg-slate-800/40 dark:text-slate-300">
                    {mail.body}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {mail.recipients.map((r) => (
                      <Badge key={r.employeeId} variant="neutral">
                        {r.name} ({r.email})
                      </Badge>
                    ))}
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Task Queue */}
      {activeTab === 'tasks' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-xs font-semibold text-[#435570] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {filteredTasks.map((task) => (
            <Card key={task.id}>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-[#8591a5]">{task.id}</span>
                    <h3 className="text-sm font-bold text-[#172b4d] dark:text-slate-100">
                      {task.taskName}
                    </h3>
                    <Badge variant="info">{task.category}</Badge>
                    <Badge
                      variant={
                        task.executionStatus === 'Completed'
                          ? 'success'
                          : task.executionStatus === 'Requires Approval'
                            ? 'warning'
                            : task.executionStatus === 'Failed'
                              ? 'error'
                              : 'neutral'
                      }
                    >
                      {task.executionStatus}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#61708a] dark:text-slate-400">
                    "{task.originalVoiceCommand}" · {task.targetSystem}
                  </p>
                </div>

                {task.executionStatus === 'Requires Approval' ? (
                  <button
                    type="button"
                    onClick={() => setReviewTask(task)}
                    className="shrink-0 rounded-lg bg-[#2878d0] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e65b1]"
                  >
                    Review &amp; Approve
                  </button>
                ) : (
                  <span className="text-xs font-medium text-[#8591a5]">
                    {task.approvalStatus}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Reminders */}
      {activeTab === 'reminders' && (
        <div className="space-y-2.5">
          {reminders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d7dfeb] bg-white p-10 text-center text-xs text-[#718099] dark:border-slate-800 dark:bg-slate-900">
              No reminders yet. Say "Remind me tomorrow at 10 AM to review budget" in Assistant.
            </div>
          ) : (
            reminders.map((rem) => (
              <Card key={rem.id}>
                <label className="flex cursor-pointer items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={rem.completed}
                      onChange={() => toggleReminder(rem.id)}
                      className="h-4 w-4 rounded accent-[#2878d0]"
                    />
                    <div>
                      <p
                        className={`font-semibold ${
                          rem.completed
                            ? 'text-[#8591a5] line-through'
                            : 'text-[#172b4d] dark:text-slate-100'
                        }`}
                      >
                        {rem.title}
                      </p>
                      <p className="text-[11px] text-[#718099]">Due: {rem.dueWhen}</p>
                    </div>
                  </div>
                  <Badge variant={rem.completed ? 'success' : 'info'}>
                    {rem.completed ? 'Done' : 'Scheduled'}
                  </Badge>
                </label>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Voice History */}
      {activeTab === 'history' && (
        <div className="space-y-2.5">
          {conversations.map((conv) => (
            <Card key={conv.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-[#172b4d] dark:text-slate-100">
                    "{conv.userCommand}"
                  </p>
                  <p className="mt-1 text-[#61708a] dark:text-slate-400">
                    {conv.assistantResponse}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="info">{getLanguageShortCode(conv.detectedLanguage)}</Badge>
                  <Badge variant="neutral">{conv.status}</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Approval Modal */}
      <Modal
        isOpen={Boolean(reviewTask)}
        onClose={() => setReviewTask(null)}
        title={reviewTask?.taskName ?? ''}
        subtitle={reviewTask?.originalVoiceCommand}
        footer={
          reviewTask && (
            <>
              <button
                type="button"
                onClick={() => {
                  rejectTask(reviewTask.id);
                  setReviewTask(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700"
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  approveTask(reviewTask.id);
                  setReviewTask(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#2878d0] px-4 py-1.5 text-xs font-semibold text-white"
              >
                <Check className="h-3.5 w-3.5" />
                Approve
              </button>
            </>
          )
        }
      >
        <p className="text-xs text-[#61708a]">{reviewTask?.notes}</p>
      </Modal>

      {/* Create Task Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Task"
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-[#435570]">Task Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-lg border border-[#dce5f0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#435570]">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
              className="w-full rounded-lg border border-[#dce5f0] px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-[#dce5f0] px-3.5 py-1.5 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2878d0] px-4 py-1.5 font-semibold text-white"
            >
              Create
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
