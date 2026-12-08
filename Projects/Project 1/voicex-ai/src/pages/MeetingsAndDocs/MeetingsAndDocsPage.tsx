import { Calendar, FileSearch, Mic } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { useApp } from '../../context/AppContext';
import { DocumentIntelligencePage } from '../DocumentIntelligence/DocumentIntelligencePage';
import { MeetingAssistantPage } from '../MeetingAssistant/MeetingAssistantPage';

export function MeetingsAndDocsPage({
  initialTab = 'scheduled',
}: {
  initialTab?: 'scheduled' | 'recordings' | 'documents';
}) {
  const { scheduledMeetings } = useApp();
  const [tab, setTab] = useState<'scheduled' | 'recordings' | 'documents'>(initialTab);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('scheduled')}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            tab === 'scheduled'
              ? 'border-[#2878d0] bg-[#edf5ff] text-[#2169b5] dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-200'
              : 'border-[#e6eaf1] bg-white text-[#61708a] hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          Scheduled Meetings ({scheduledMeetings.length})
        </button>

        <button
          type="button"
          onClick={() => setTab('recordings')}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            tab === 'recordings'
              ? 'border-[#2878d0] bg-[#edf5ff] text-[#2169b5] dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-200'
              : 'border-[#e6eaf1] bg-white text-[#61708a] hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <Mic className="h-3.5 w-3.5" />
          Meeting Recordings &amp; MoM
        </button>

        <button
          type="button"
          onClick={() => setTab('documents')}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            tab === 'documents'
              ? 'border-[#2878d0] bg-[#edf5ff] text-[#2169b5] dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-200'
              : 'border-[#e6eaf1] bg-white text-[#61708a] hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <FileSearch className="h-3.5 w-3.5" />
          Document Intelligence
        </button>
      </div>

      {tab === 'scheduled' && (
        <div className="space-y-4">
          {scheduledMeetings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d7dfeb] bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-bold text-[#172b4d] dark:text-slate-100">
                No meetings scheduled in this session yet
              </p>
              <p className="mt-1 text-xs text-[#718099]">
                Ask the Voice Assistant to "Fix a meeting tomorrow at 11 AM and mail all employees" to create one automatically.
              </p>
            </div>
          ) : (
            scheduledMeetings.map((mtg) => (
              <Card key={mtg.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#172b4d] dark:text-slate-100">
                        {mtg.title}
                      </h3>
                      <Badge variant="success">Scheduled</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#61708a]">
                      {mtg.date} at {mtg.time} · Scope: {mtg.attendeeScope}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#8591a5]">
                    Created {mtg.createdAt}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {mtg.attendees.map((att) => (
                    <Badge key={att.employeeId} variant="neutral">
                      {att.name} ({att.email})
                    </Badge>
                  ))}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'recordings' && <MeetingAssistantPage />}
      {tab === 'documents' && <DocumentIntelligencePage />}
    </div>
  );
}
