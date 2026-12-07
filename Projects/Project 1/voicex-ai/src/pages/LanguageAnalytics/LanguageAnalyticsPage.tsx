import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { MOCK_LANGUAGE_METRICS } from '../../data/mockAnalyticsAndTraining';
import { AI4BHARAT_DATASETS } from '../../data/mockDatasets';

export function LanguageAnalyticsPage() {
  const [languageFilter, setLanguageFilter] = useState('all');
  const [dateRange, setDateRange] = useState('last-30d');
  const [datasetFilter, setDatasetFilter] = useState('ai4b-indicvoices');
  const [datasetVersion, setDatasetVersion] = useState('v1.0');
  const [modelVersion, setModelVersion] = useState('indicconformer-hybrid-v1');

  const filteredRows = useMemo(() => {
    if (languageFilter === 'all') return MOCK_LANGUAGE_METRICS;
    return MOCK_LANGUAGE_METRICS.filter((r) => r.code === languageFilter);
  }, [languageFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Language Analytics"
        description="Analyze ASR accuracy, WER, CER, transcription latency, accent errors, noisy audio, and code-switching performance."
        badgeText="Simulated Results"
      />

      <DemoBanner
        title="Simulated vs Measured Distinction"
        message="All rows currently display Simulated Demo metrics for architecture verification. Once FastAPI evaluation pipelines run on IndicVoices, Svarah, or Vistaar, rows switch to Measured status."
      />

      {/* 5 Required Filters */}
      <Card padding="sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">
              Language
            </label>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">All 6 Language Modes</option>
              {MOCK_LANGUAGE_METRICS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.language}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">
              Date Range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="last-7d">Last 7 Days</option>
              <option value="last-30d">Last 30 Days</option>
              <option value="last-90d">Last 90 Days</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">
              Dataset
            </label>
            <select
              value={datasetFilter}
              onChange={(e) => setDatasetFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {AI4BHARAT_DATASETS.map((ds) => (
                <option key={ds.id} value={ds.id}>
                  {ds.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">
              Dataset Version
            </label>
            <select
              value={datasetVersion}
              onChange={(e) => setDatasetVersion(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="v1.0">v1.0 (Manifest Snapshot)</option>
              <option value="v1.0-16k">v1.0-16kHz-processed</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">
              Model Version
            </label>
            <select
              value={modelVersion}
              onChange={(e) => setModelVersion(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="indicconformer-hybrid-v1">indicconformer-hybrid-v1 (Demo)</option>
              <option value="conformer-rnnt-cs-v2">conformer-rnnt-cs-v2 (Demo)</option>
              <option value="whisper-v3-en-in">whisper-v3-en-in (Demo)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="ASR Accuracy vs Noisy Audio & Code-Switching"
            subtitle="Percentage accuracy across acoustic conditions (Simulated Demo)"
            action={<Badge variant="warning">Simulated</Badge>}
          />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[70, 100]}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="accuracyPercent" name="Clean Accuracy %" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="noisyAudioAccuracyPercent" name="Noisy Audio %" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                <Bar dataKey="codeSwitchAccuracyPercent" name="Code-Switch %" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Word Error Rate (WER) & Character Error Rate (CER)"
            subtitle="Lower error rates indicate higher transcription fidelity (Simulated Demo)"
            action={<Badge variant="warning">Simulated</Badge>}
          />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="werPercent" name="WER (%)" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cerPercent" name="CER (%)" fill="#93c5fd" radius={[4, 4, 0, 0]} />
                <Bar dataKey="accentErrorRatePercent" name="Accent Error (%)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card padding="none">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Language Evaluation Breakdown
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Includes manual correction frequency, transcription latency, and measurement source tag
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <th className="px-4 py-3 font-medium">Language</th>
                <th className="px-4 py-3 font-medium">Interactions</th>
                <th className="px-4 py-3 font-medium">Accuracy</th>
                <th className="px-4 py-3 font-medium">WER / CER</th>
                <th className="px-4 py-3 font-medium">Avg Time</th>
                <th className="px-4 py-3 font-medium">Accent Err</th>
                <th className="px-4 py-3 font-medium">Manual Correction</th>
                <th className="px-4 py-3 font-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRows.map((row) => (
                <tr key={row.code} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {row.language}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.interactions.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-blue-800 dark:text-blue-300">
                    {row.accuracyPercent}%
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.werPercent}% / {row.cerPercent}%
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.avgTranscriptionMs} ms
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.accentErrorRatePercent}%
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.manualCorrectionRatePercent}%
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="warning">{row.measurementType}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
