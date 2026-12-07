import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Cog,
  Loader2,
  Mic,
  PauseCircle,
  Volume2,
  type LucideIcon,
} from 'lucide-react';
import type { VoiceState } from '../../types';

interface StateMeta {
  label: string;
  description: string;
  badgeClass: string;
  dotClass: string;
  icon: LucideIcon;
  spin?: boolean;
}

const VOICE_STATE_META: Record<VoiceState, StateMeta> = {
  idle: {
    label: 'Idle',
    description: 'Ready for voice or text command.',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    dotClass: 'bg-slate-400',
    icon: PauseCircle,
  },
  listening: {
    label: 'Listening',
    description: 'Capturing audio stream and live speech transcription.',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800',
    dotClass: 'bg-blue-600 animate-ping',
    icon: Mic,
  },
  processing: {
    label: 'Processing',
    description: 'Normalizing audio frame and running ASR decoding.',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800',
    dotClass: 'bg-sky-500',
    icon: Loader2,
    spin: true,
  },
  understanding: {
    label: 'Understanding Intent',
    description: 'Identifying language, intent class, and named entities.',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-800',
    dotClass: 'bg-indigo-500',
    icon: Brain,
  },
  executing: {
    label: 'Executing Task',
    description: 'Evaluating authorization policy and staging action.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800',
    dotClass: 'bg-amber-500',
    icon: Cog,
    spin: true,
  },
  speaking: {
    label: 'Speaking',
    description: 'Playing spoken assistant response via TTS.',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-800',
    dotClass: 'bg-teal-500',
    icon: Volume2,
  },
  completed: {
    label: 'Completed',
    description: 'Turn finished in frontend sandbox.',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-600',
    icon: CheckCircle2,
  },
  error: {
    label: 'Error',
    description: 'Audio capture or pipeline error encountered.',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800',
    dotClass: 'bg-rose-600',
    icon: AlertCircle,
  },
};

export function VoiceStateBadge({ state }: { state: VoiceState }) {
  const meta = VOICE_STATE_META[state];
  const Icon = meta.icon;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}
      >
        <Icon className={`h-3.5 w-3.5 ${meta.spin ? 'animate-spin' : ''}`} />
        <span>{meta.label}</span>
      </span>
      <span className="text-xs text-slate-500 dark:text-slate-400">
        {meta.description}
      </span>
    </div>
  );
}
