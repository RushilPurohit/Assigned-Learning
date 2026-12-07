import { CheckCircle2, CircleDashed, Clock } from 'lucide-react';
import type { PipelineStage } from '../../types';
import { Badge } from '../common/Badge';
import { Card, CardHeader } from '../common/Card';

export function DatasetPipeline({
  datasetName,
  stages,
}: {
  datasetName: string;
  stages: PipelineStage[];
}) {
  return (
    <Card>
      <CardHeader
        title={`9-Stage Processing Pipeline — ${datasetName}`}
        subtitle="Tracks actual backend worker stage statuses when connected to FastAPI"
        action={<Badge variant="info">Manifest Driven</Badge>}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stages.map((stage) => {
          const isDone = stage.status === 'Completed (Demo)';
          const isReady = stage.status === 'Ready';
          const Icon = isDone ? CheckCircle2 : isReady ? Clock : CircleDashed;

          return (
            <div
              key={stage.step}
              className={`rounded-xl border p-3.5 text-xs ${
                isDone
                  ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                  : isReady
                    ? 'border-blue-200 bg-blue-50/40 dark:border-blue-900/50 dark:bg-blue-950/20'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-blue-900 shadow-2xs dark:bg-slate-800 dark:text-blue-300">
                    {stage.step}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {stage.name}
                  </span>
                </div>
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isDone
                      ? 'text-emerald-600'
                      : isReady
                        ? 'text-blue-600'
                        : 'text-slate-400'
                  }`}
                />
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                {stage.description}
              </p>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-slate-500">
                  <span>{stage.status}</span>
                  <span>{stage.progressPercent}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      isDone
                        ? 'bg-emerald-500'
                        : isReady
                          ? 'bg-blue-600'
                          : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    style={{ width: `${stage.progressPercent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-500">{stage.notes}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
