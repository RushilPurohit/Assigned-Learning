import {
  Activity,
  CheckCircle2,
  Clock,
  Gauge,
  Mic,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { DASHBOARD_KPIS } from '../../data/mockDashboard';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';

const ICON_MAP: Record<string, LucideIcon> = {
  'total-interactions': Mic,
  'completed-tasks': CheckCircle2,
  'pending-tasks': Clock,
  'asr-accuracy': Activity,
  'avg-response-time': Gauge,
  'active-users': Users,
};

export function KpiGrid({ livePendingCount }: { livePendingCount: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {DASHBOARD_KPIS.map((kpi) => {
        const Icon = ICON_MAP[kpi.id] ?? Activity;
        const displayValue =
          kpi.id === 'pending-tasks' ? String(livePendingCount) : kpi.value;

        return (
          <Card
            key={kpi.id}
            padding="md"
            className="transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {displayValue}
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {kpi.changeLabel}
              </span>
              {kpi.isMock && <Badge variant="neutral">Mock Metric</Badge>}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
