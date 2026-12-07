import { Download, Eye, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../context/AppContext';
import {
  SUPPORTED_LANGUAGES,
  getLanguageLabel,
  getLanguageShortCode,
} from '../../data/languages';
import type { ConversationRecord } from '../../types';
import { downloadCsv } from '../../utils/csvExport';

export function ConversationsPage() {
  const { conversations, deleteConversation } = useApp();

  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedConv, setSelectedConv] = useState<ConversationRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((conv) => {
      const matchesQuery =
        !q ||
        conv.title.toLowerCase().includes(q) ||
        conv.userCommand.toLowerCase().includes(q) ||
        conv.assistantResponse.toLowerCase().includes(q) ||
        conv.intent.toLowerCase().includes(q);
      const matchesLang =
        languageFilter === 'all' || conv.detectedLanguage === languageFilter;
      const matchesDate = !dateFilter || conv.timestamp.startsWith(dateFilter);
      return matchesQuery && matchesLang && matchesDate;
    });
  }, [conversations, search, languageFilter, dateFilter]);

  const handleExport = () => {
    downloadCsv(
      'voicex-conversations-export.csv',
      [
        'ID',
        'Title',
        'Timestamp',
        'Language',
        'User Command',
        'Intent',
        'Assistant Response',
        'Task Execution Result',
        'Status',
      ],
      filtered.map((c) => ({
        ID: c.id,
        Title: c.title,
        Timestamp: c.timestamp,
        Language: getLanguageLabel(c.detectedLanguage),
        'User Command': c.userCommand,
        Intent: c.intent,
        'Assistant Response': c.assistantResponse,
        'Task Execution Result': c.taskExecutionResult,
        Status: c.status,
      }))
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Conversations"
        description="Searchable history of voice commands, detected languages, assistant responses, and execution results."
        badgeText="Session & Demo Logs"
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        }
      />

      <DemoBanner
        title="Conversation Store"
        message="Includes pre-loaded multilingual demo logs plus every new turn you run in the Voice Assistant."
      />

      {/* Filter Bar */}
      <Card padding="sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, voice command, response, or intent..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">All Languages (6)</option>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 md:col-span-3">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Conversations Table / Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching conversations"
          description="Try clearing the language or date filter, or run a new voice command."
        />
      ) : (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="px-4 py-3 font-medium">Conversation</th>
                  <th className="px-4 py-3 font-medium">Date & Time</th>
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium">User Command</th>
                  <th className="px-4 py-3 font-medium">Execution Result</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((conv) => (
                  <tr
                    key={conv.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {conv.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Intent: {conv.intent}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 dark:text-slate-400">
                      {conv.timestamp}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Badge variant="navy">
                        {getLanguageShortCode(conv.detectedLanguage)}
                      </Badge>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-slate-700 dark:text-slate-200">
                      <p className="truncate">"{conv.userCommand}"</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {conv.assistantResponse}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Badge
                        variant={
                          conv.status === 'Completed'
                            ? 'success'
                            : conv.status === 'Requires Approval'
                              ? 'warning'
                              : conv.status === 'Failed'
                                ? 'error'
                                : 'info'
                        }
                      >
                        {conv.taskExecutionResult}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedConv(conv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-3 w-3" />
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(conv.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:hover:bg-rose-950/40"
                          aria-label={`Delete ${conv.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Details Modal */}
      <Modal
        isOpen={Boolean(selectedConv)}
        onClose={() => setSelectedConv(null)}
        title={selectedConv?.title ?? ''}
        subtitle={
          selectedConv
            ? `${selectedConv.timestamp} · ${getLanguageLabel(selectedConv.detectedLanguage)}`
            : undefined
        }
      >
        {selectedConv && (
          <div className="space-y-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-medium text-slate-500">User Command</p>
              <p className="mt-1 text-sm text-slate-900 dark:text-slate-100">
                "{selectedConv.userCommand}"
              </p>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
              <p className="font-medium text-blue-900 dark:text-blue-200">
                Assistant Response
              </p>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">
                {selectedConv.assistantResponse}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500">Recognised Intent</p>
                <p className="mt-1 font-mono font-semibold text-blue-800 dark:text-blue-300">
                  {selectedConv.intent}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500">Execution Result</p>
                <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                  {selectedConv.taskExecutionResult}
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="mb-1.5 text-slate-500">Extracted Entities</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedConv.entities.map((ent, idx) => (
                  <Badge key={idx} variant="neutral">
                    {ent.type}: {ent.value}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        title="Confirm Delete Conversation"
        subtitle="This removes the conversation record from the current frontend session."
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDeleteId) deleteConversation(confirmDeleteId);
                setConfirmDeleteId(null);
              }}
              className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              Delete Record
            </button>
          </>
        }
      >
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Are you sure you want to delete this conversation entry? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
