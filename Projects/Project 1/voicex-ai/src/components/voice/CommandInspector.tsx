import { Check, ShieldAlert, X } from 'lucide-react';
import { getLanguageLabel } from '../../data/languages';
import type { VoiceCommandResult } from '../../types';
import { Badge } from '../common/Badge';
import { Card, CardHeader } from '../common/Card';

interface CommandInspectorProps {
  result: VoiceCommandResult | null;
  onConfirmAction: (result: VoiceCommandResult) => void;
  onCancelAction: (result: VoiceCommandResult) => void;
}

export function CommandInspector({
  result,
  onConfirmAction,
  onCancelAction,
}: CommandInspectorProps) {
  if (!result) {
    return (
      <Card className="h-full">
        <CardHeader
          title="NLU & Execution Inspector"
          subtitle="Speak, type, or select an example command to inspect speech recognition, intent, entities, and execution gates."
        />
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
          No active command inspected yet.
        </div>
      </Card>
    );
  }

  const statusBadge =
    result.executionStatus === 'simulated_completed'
      ? { label: 'Simulated Completed (Sandbox)', variant: 'success' as const }
      : result.executionStatus === 'pending_confirmation'
        ? { label: 'Awaiting User Confirmation', variant: 'warning' as const }
        : result.executionStatus === 'cancelled'
          ? { label: 'Cancelled by User', variant: 'neutral' as const }
          : { label: 'Error', variant: 'error' as const };

  return (
    <Card>
      <CardHeader
        title="NLU & Execution Inspector"
        subtitle={`Turn ${result.id} · ${result.timestamp}`}
        action={<Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>}
      />

      <div className="space-y-3.5 text-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[11px] font-medium text-slate-500">Original Speech</p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
              {result.originalSpeech}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[11px] font-medium text-slate-500">
              Recognised Transcription
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
              {result.recognisedTranscription}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <p className="text-[11px] font-medium text-slate-500">Detected Language</p>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge variant="navy">{getLanguageLabel(result.detectedLanguage)}</Badge>
              <span className="text-[11px] text-slate-400">
                ({result.detectedLanguage})
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <p className="text-[11px] font-medium text-slate-500">Identified Intent</p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <code className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-900 dark:bg-blue-950/60 dark:text-blue-200">
                {result.intent}
              </code>
              <span className="text-[11px] text-slate-500">
                Conf: {(result.intentConfidence * 100).toFixed(0)}% (Demo)
              </span>
            </div>
          </div>
        </div>

        {/* Extracted Entities */}
        <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <p className="text-[11px] font-medium text-slate-500">Extracted Entities (NER)</p>
          {result.entities.length === 0 ? (
            <p className="mt-1 text-slate-400">No structured entities extracted.</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {result.entities.map((ent, idx) => (
                <span
                  key={`${ent.type}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
                >
                  <span className="font-semibold text-blue-800 dark:text-blue-300">
                    {ent.type}:
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">{ent.value}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Proposed Action */}
        <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <p className="text-[11px] font-medium text-slate-500">Proposed Action</p>
          <p className="mt-1 text-slate-800 dark:text-slate-200">
            {result.proposedAction}
          </p>
        </div>

        {/* Assistant Response */}
        <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/30">
          <p className="text-[11px] font-semibold text-blue-900 dark:text-blue-200">
            Assistant Response
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
            {result.assistantResponse}
          </p>
        </div>

        {/* Confirmation Gate */}
        {result.executionStatus === 'pending_confirmation' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
              <div className="flex-1">
                <p className="font-semibold text-amber-900 dark:text-amber-200">
                  Confirmation Required Before External Action
                </p>
                <p className="mt-0.5 text-[11px] text-amber-800 dark:text-amber-300">
                  This command affects external systems or shared records. Confirm to stage
                  it in Task Automation (sandbox simulation only).
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onConfirmAction(result)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve & Stage Task
                  </button>
                  <button
                    type="button"
                    onClick={() => onCancelAction(result)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel Action
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
