import { BarChart3, Cpu, Database, FileSpreadsheet, Languages } from 'lucide-react';
import { useState } from 'react';
import { DashboardPage } from '../Dashboard/DashboardPage';
import { DatasetManagementPage } from '../DatasetManagement/DatasetManagementPage';
import { LanguageAnalyticsPage } from '../LanguageAnalytics/LanguageAnalyticsPage';
import { ModelTrainingPage } from '../ModelTraining/ModelTrainingPage';
import { ReportsPage } from '../Reports/ReportsPage';

type HubTab = 'datasets' | 'overview' | 'analytics' | 'training' | 'reports';

export function AIDataHubPage({ initialTab = 'datasets' }: { initialTab?: HubTab }) {
  const [tab, setTab] = useState<HubTab>(initialTab);

  const tabs: { id: HubTab; label: string; icon: typeof Database }[] = [
    { id: 'datasets', label: 'AI4Bharat Datasets', icon: Database },
    { id: 'overview', label: 'Analytics Dashboard', icon: BarChart3 },
    { id: 'analytics', label: 'Language Metrics', icon: Languages },
    { id: 'training', label: 'Model Training', icon: Cpu },
    { id: 'reports', label: 'Reports & CSV', icon: FileSpreadsheet },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#2878d0] bg-[#edf5ff] text-[#2169b5] dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-200'
                  : 'border-[#e6eaf1] bg-white text-[#61708a] hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'datasets' && <DatasetManagementPage />}
      {tab === 'overview' && <DashboardPage />}
      {tab === 'analytics' && <LanguageAnalyticsPage />}
      {tab === 'training' && <ModelTrainingPage />}
      {tab === 'reports' && <ReportsPage />}
    </div>
  );
}
