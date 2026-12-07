import { useEffect, useState } from 'react';
import type { VoiceState } from '../../types';

interface AudioWaveformProps {
  state: VoiceState;
  isMuted: boolean;
  liveLevels?: number[];
}

const BAR_COUNT = 32;

export function AudioWaveform({ state, isMuted, liveLevels }: AudioWaveformProps) {
  const [tick, setTick] = useState(0);

  const isAnimated =
    !isMuted &&
    (state === 'listening' ||
      state === 'processing' ||
      state === 'understanding' ||
      state === 'executing' ||
      state === 'speaking');

  useEffect(() => {
    if (!isAnimated) return;
    const id = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 110);
    return () => window.clearInterval(id);
  }, [isAnimated]);

  const barColor =
    state === 'error'
      ? 'bg-rose-400'
      : state === 'speaking'
        ? 'bg-teal-500'
        : state === 'listening'
          ? 'bg-blue-600'
          : isAnimated
            ? 'bg-blue-400'
            : 'bg-slate-200 dark:bg-slate-700';

  return (
    <div
      className="flex h-16 w-full items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/80 px-4 dark:border-slate-800 dark:bg-slate-950/50"
      aria-label="Audio waveform visualizer"
    >
      {Array.from({ length: BAR_COUNT }).map((_, index) => {
        let heightPercent = 16;

        if (isMuted) {
          heightPercent = 10;
        } else if (liveLevels && liveLevels.length === BAR_COUNT && state === 'listening') {
          heightPercent = Math.max(14, Math.min(95, liveLevels[index]));
        } else if (isAnimated) {
          const wave = Math.sin((index + tick) * 0.55) * 0.5 + 0.5;
          const secondary = Math.cos((index * 0.8 - tick) * 0.45) * 0.5 + 0.5;
          const scale = state === 'listening' || state === 'speaking' ? 78 : 48;
          heightPercent = Math.round(16 + (wave * 0.6 + secondary * 0.4) * scale);
        } else if (state === 'completed') {
          heightPercent = 18 + (index % 3) * 4;
        }

        return (
          <div
            key={index}
            className={`w-1.5 rounded-full transition-all duration-150 ${barColor}`}
            style={{ height: `${heightPercent}%` }}
          />
        );
      })}
    </div>
  );
}
