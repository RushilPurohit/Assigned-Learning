import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { MOCK_REPORTS } from '../../data/mockReportsAndSettings';
import type { ReportDefinition } from '../../types';
import { downloadCsv } from '../../utils/csvExport';

const ADDITIONAL_REPORT_TEMPLATES: ReportDefinition[] = [
  {
    id: 'rep-model',
    title: 'Model Performance Benchmark',
    category: 'Model performance' as const,
    description: 'Comparison of IndicConformer, Conformer-RNNT, and Whisper baselines.',
    lastGenerated: 'Template (Awaiting Training Backend)',
    recordCount: 3,
    columns: ['Model Version', 'Architecture', 'WER', 'CER', 'Status'],
    rows: [
      { 'Model Version': 'indicconformer-hybrid-v1', Architecture: 'IndicConformer-Hybrid', WER: '8.4% (Ref)', CER: '3.5% (Ref)', Status: 'Demo Template' },
      { 'Model Version': 'conformer-rnnt-cs-v2', Architecture: 'Conformer-CTC-RNNT', WER: 'Pending', CER: 'Pending', Status: 'Awaiting Backend' },
      { 'Model Version': 'whisper-v3-en-in-eval', Architecture: 'Whisper-Large-v3', WER: '6.2% (Ref)', CER: '2.4% (Ref)', Status: 'Baseline Reference' },
    ],
  },
  {
    id: 'rep-users',
    title: 'Enterprise User Activity Report',
    category: 'User activity' as const,
    description: 'Role-wise voice interaction volume across Admin, Manager, and Employee seats.',
    lastGenerated: '2026-12-07 15:00 (Demo)',
    recordCount: 4,
    columns: ['User', 'Role', 'Department', 'Commands (Demo)', 'Approval Rate'],
    rows: [
      { User: 'Riya Patel', Role: 'Admin', Department: 'Platform Operations', 'Commands (Demo)': 142, 'Approval Rate': '98%' },
      { User: 'Arjun Mehta', Role: 'Manager', Department: 'Voice Engineering', 'Commands (Demo)': 98, 'Approval Rate': '95%' },
      { User: 'Neha Sharma', Role: 'Manager', Department: 'AI4Bharat Speech Lab', 'Commands (Demo)': 84, 'Approval Rate': '94%' },
      { User: 'Kiran Desai', Role: 'Employee', Department: 'Regional Operations', 'Commands (Demo)': 116, 'Approval Rate': '91%' },
    ],
  },
];

const ALL_REPORTS = [...MOCK_REPORTS, ...ADDITIONAL_REPORT_TEMPLATES];

export function ReportsPage() {
  const [selectedReportId, setSelectedReportId] = useState(ALL_REPORTS[0].id);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const selectedReport =
    ALL_REPORTS.find((r) => r.id === selectedReportId) ?? ALL_REPORTS[0];

  const handleExportCsv = () => {
    downloadCsv(
      `${selectedReport.id}-export.csv`,
      selectedReport.columns,
      selectedReport.rows
    );
  };

  const handlePreparePdf = () => {
    setPdfNotice(
      `PDF architecture preview prepared for "${selectedReport.title}". Use your browser print dialog or connect the FastAPI WeasyPrint/ReportLab PDF endpoint when deployed.`
    );
    window.print();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        description="Generate operational, language, model, user activity, and failed-task reports with CSV export and PDF print architecture."
        badgeText="CSV Export Ready"
      />

      <DemoBanner
        title="Report Generation Architecture"
        message="CSV exports download real structured data from the current sandbox state. Server-side scheduled PDF generation is architected for the FastAPI reporting service."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: 7 Report Categories */}
        <div className="space-y-2.5 lg:col-span-4">
          {ALL_REPORTS.map((rep) => {
            const active = rep.id === selectedReport.id;
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => {
                  setSelectedReportId(rep.id);
                  setPdfNotice(null);
                }}
                className={`w-full rounded-xl border p-3.5 text-left text-xs transition-colors ${
                  active
                    ? 'border-blue-300 bg-blue-50/70 dark:border-blue-700 dark:bg-blue-950/40'
                    : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-blue-700" />
                    {rep.title}
                  </span>
                  <Badge variant="navy">{rep.recordCount} rows</Badge>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{rep.description}</p>
              </button>
            );
          })}
        </div>

        {/* Right: Report Preview & Export */}
        <div className="lg:col-span-8">
          <Card>
            <CardHeader
              title={selectedReport.title}
              subtitle={`Category: ${selectedReport.category} · Updated: ${selectedReport.lastGenerated}`}
              action={
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={handlePreparePdf}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    PDF Preview / Print
                  </button>
                </div>
              }
            />

            {pdfNotice && (
              <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
                {pdfNotice}
              </div>
            )}

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60">
                    {selectedReport.columns.map((col) => (
                      <th key={col} className="px-4 py-2.5 font-medium">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedReport.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      {selectedReport.columns.map((col) => (
                        <td
                          key={col}
                          className="px-4 py-2.5 text-slate-700 dark:text-slate-200"
                        >
                          {String(row[col] ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
