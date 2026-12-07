import { Info } from 'lucide-react';
import React from 'react';
import { Badge } from './Badge';

interface PageHeaderProps {
  title: string;
  description: string;
  badgeText?: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badgeText = 'Demo Sandbox',
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {title}
          </h1>
          {badgeText && <Badge variant="info">{badgeText}</Badge>}
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

interface DemoBannerProps {
  title?: string;
  message: string;
}

export function DemoBanner({ title = 'Frontend Sandbox Mode', message }: DemoBannerProps) {
  return (
    <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
      <div>
        <span className="font-semibold">{title}: </span>
        <span className="text-blue-800/90 dark:text-blue-200/90">{message}</span>
      </div>
    </div>
  );
}
