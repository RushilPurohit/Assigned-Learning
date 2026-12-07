import {
  CheckSquare,
  Download,
  FileText,
  Mic,
  Square,
  Upload,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { getLanguageShortCode } from '../../data/languages';
import { MOCK_MEETINGS } from '../../data/mockMeetingsAndDocs';
import type { MeetingRecording } from '../../types';

export function MeetingAssistantPage() {
  const [meetings, setMeetings] = useState<MeetingRecording[]>(MOCK_MEETINGS);
  const [selectedId, setSelectedId] = useState<string>(MOCK_MEETINGS[0].id);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [momModalOpen, setMomModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const selectedMeeting =
    meetings.find((m) => m.id === selectedId) ?? meetings[0];

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newRec: MeetingRecording = {
      id: `MTG-${Date.now().toString().slice(-3)}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      duration: 'Pending Audio Scan',
      status: 'Uploaded',
      languagesDetected: ['en-IN'],
      speakerCount: 0,
      summary:
        'Recording uploaded to frontend session. Connect FastAPI ASR & speaker diarization backend to generate transcription.',
      decisions: [],
      actionItems: [],
      transcript: [],
      isMock: false,
    };

    setMeetings((prev) => [newRec, ...prev]);
    setSelectedId(newRec.id);
    e.target.value = '';
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      setIsRecording(false);
      const mins = Math.floor(recordSeconds / 60);
      const secs = recordSeconds % 60;
      const newRec: MeetingRecording = {
        id: `MTG-${Date.now().toString().slice(-3)}`,
        title: `Live Meeting Capture (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        duration: `${mins}m ${secs.toString().padStart(2, '0')}s`,
        status: 'Awaiting Transcription',
        languagesDetected: ['en-IN'],
        speakerCount: 0,
        summary:
          'Audio captured locally in browser session. Awaiting transcription worker via FastAPI.',
        decisions: [],
        actionItems: [],
        transcript: [],
        isMock: false,
      };
      setMeetings((prev) => [newRec, ...prev]);
      setSelectedId(newRec.id);
      setRecordSeconds(0);
    } else {
      setRecordSeconds(0);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    }
  };

  const handleToggleActionItem = (actionId: string) => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === selectedMeeting.id
          ? {
              ...m,
              actionItems: m.actionItems.map((ai) =>
                ai.id === actionId ? { ...ai, completed: !ai.completed } : ai
              ),
            }
          : m
      )
    );
  };

  const handleSimulateTranscription = () => {
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === selectedMeeting.id
          ? {
              ...m,
              status: 'Processed',
              speakerCount: 2,
              summary:
                'Demo summary generated locally: Speakers aligned on next-step deliverables and backend integration checkpoints.',
              decisions: ['Proceed with FastAPI diarization API integration test.'],
              actionItems: [
                {
                  id: `ai-${Date.now()}`,
                  task: 'Validate speaker labels on uploaded audio',
                  owner: 'Riya Patel',
                  dueDate: '2026-12-12',
                  completed: false,
                },
              ],
              transcript: [
                {
                  id: `seg-${Date.now()}`,
                  speaker: 'Speaker 1 (Demo Diarization)',
                  timeRange: '00:00 - 00:25',
                  language: 'en-IN',
                  text: 'Sample demo transcript placeholder for uploaded or recorded meeting audio.',
                },
              ],
              isMock: true,
            }
          : m
      )
    );
  };

  const handleExportMeetingReport = () => {
    const lines = [
      `Minutes of Meeting: ${selectedMeeting.title}`,
      `Date: ${selectedMeeting.date} | Duration: ${selectedMeeting.duration} | Status: ${selectedMeeting.status}`,
      '',
      'Summary:',
      selectedMeeting.summary,
      '',
      'Decisions:',
      ...(selectedMeeting.decisions.length
        ? selectedMeeting.decisions.map((d) => `- ${d}`)
        : ['- None recorded']),
      '',
      'Action Items:',
      ...(selectedMeeting.actionItems.length
        ? selectedMeeting.actionItems.map(
            (a) => `- [${a.completed ? 'x' : ' '}] ${a.task} (${a.owner}, Due ${a.dueDate})`
          )
        : ['- None recorded']),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedMeeting.id}-meeting-report.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Meeting Assistant"
        description="Upload or record meetings, inspect speaker-attributed transcripts, extract decisions & action items, and export MoM."
        badgeText="Diarization Ready"
        actions={
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleUploadAudio}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Meeting Audio
            </button>
            <button
              type="button"
              onClick={handleToggleRecording}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-blue-900 hover:bg-blue-800'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop Capture ({recordSeconds}s)
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" />
                  Record Meeting Audio
                </>
              )}
            </button>
          </div>
        }
      />

      <DemoBanner
        title="Recording & Transcription Status"
        message="Every meeting clearly displays whether it is Processed (Demo), Uploaded, or Awaiting Transcription. Live ASR diarization connects via the FastAPI speech backend."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-3 lg:col-span-4">
          <Card padding="sm">
            <CardHeader
              title="Meeting Recordings"
              subtitle={`${meetings.length} items in workspace`}
            />
            <div className="space-y-2">
              {meetings.map((mtg) => {
                const active = mtg.id === selectedMeeting.id;
                const badgeVariant =
                  mtg.status === 'Processed'
                    ? 'success'
                    : mtg.status === 'Uploaded'
                      ? 'info'
                      : 'warning';

                return (
                  <button
                    key={mtg.id}
                    type="button"
                    onClick={() => setSelectedId(mtg.id)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                      active
                        ? 'border-blue-300 bg-blue-50/70 dark:border-blue-700 dark:bg-blue-950/40'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {mtg.title}
                      </span>
                      <Badge variant={badgeVariant}>{mtg.status}</Badge>
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      {mtg.date} · {mtg.duration}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Detail */}
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {selectedMeeting.title}
                  </h2>
                  <Badge
                    variant={
                      selectedMeeting.status === 'Processed'
                        ? 'success'
                        : selectedMeeting.status === 'Uploaded'
                          ? 'info'
                          : 'warning'
                    }
                  >
                    {selectedMeeting.status}
                  </Badge>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span>{selectedMeeting.date}</span>
                  <span>Duration: {selectedMeeting.duration}</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {selectedMeeting.speakerCount || 'Pending'} speakers
                  </span>
                  {selectedMeeting.languagesDetected.map((lang) => (
                    <Badge key={lang} variant="navy">
                      {getLanguageShortCode(lang)}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedMeeting.status !== 'Processed' && (
                  <button
                    type="button"
                    onClick={handleSimulateTranscription}
                    className="rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    Preview Demo Transcription
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMomModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Generate MoM
                </button>
                <button
                  type="button"
                  onClick={handleExportMeetingReport}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Report
                </button>
              </div>
            </div>

            {/* Summary */}
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 text-xs dark:border-blue-900/50 dark:bg-blue-950/30">
              <p className="font-semibold text-blue-900 dark:text-blue-200">
                Meeting Summary
              </p>
              <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedMeeting.summary}
              </p>
            </div>

            {/* Decisions & Action Items */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-800">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Extracted Decisions
                </p>
                {selectedMeeting.decisions.length === 0 ? (
                  <p className="mt-2 text-slate-400">No decisions extracted yet.</p>
                ) : (
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700 dark:text-slate-300">
                    {selectedMeeting.decisions.map((dec, idx) => (
                      <li key={idx}>{dec}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-800">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Action Items
                </p>
                {selectedMeeting.actionItems.length === 0 ? (
                  <p className="mt-2 text-slate-400">No action items extracted yet.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {selectedMeeting.actionItems.map((item) => (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-800/40"
                      >
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleActionItem(item.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded accent-blue-700"
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`font-medium ${
                              item.completed
                                ? 'text-slate-400 line-through'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {item.task}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.owner} · Due {item.dueDate}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Speaker Diarized Transcript */}
            <div className="mt-5">
              <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Speaker-Attributed Transcript
              </h3>
              {selectedMeeting.transcript.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800">
                  Awaiting ASR transcription. Click "Preview Demo Transcription" or connect FastAPI.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedMeeting.transcript.map((seg) => (
                    <div
                      key={seg.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-blue-900 dark:text-blue-300">
                          {seg.speaker}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge variant="navy">
                            {getLanguageShortCode(seg.language)}
                          </Badge>
                          <span className="font-mono text-[11px] text-slate-400">
                            {seg.timeRange}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-slate-800 dark:text-slate-200">
                        {seg.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* MoM Preview Modal */}
      <Modal
        isOpen={momModalOpen}
        onClose={() => setMomModalOpen(false)}
        title="Minutes of Meeting (MoM)"
        subtitle={`${selectedMeeting.title} · ${selectedMeeting.date}`}
        footer={
          <button
            type="button"
            onClick={handleExportMeetingReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            Download MoM (.txt)
          </button>
        }
      >
        <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              1. Executive Summary
            </p>
            <p className="mt-1">{selectedMeeting.summary}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              2. Key Decisions
            </p>
            <ul className="mt-1 list-disc pl-4">
              {selectedMeeting.decisions.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              3. Action Owners
            </p>
            <ul className="mt-1 list-disc pl-4">
              {selectedMeeting.actionItems.map((a) => (
                <li key={a.id}>
                  {a.task} — {a.owner} (Due {a.dueDate})
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
}
