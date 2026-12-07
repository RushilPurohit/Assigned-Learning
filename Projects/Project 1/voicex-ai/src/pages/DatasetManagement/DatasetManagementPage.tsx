import {
  CheckCircle2,
  Database,
  Info,
  Play,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { DatasetPipeline } from '../../components/datasets/DatasetPipeline';
import { useApp } from '../../context/AppContext';
import { DATASET_SAMPLES } from '../../data/mockDatasets';
import { datasetService } from '../../services/datasets/datasetService';
import { speakText } from '../../services/speech/speechService';
import type { DatasetSample, LanguageCode } from '../../types';

export function DatasetManagementPage() {
  const { datasets, setDatasets } = useApp();

  const [selectedId, setSelectedId] = useState<string>(datasets[0]?.id ?? 'ai4b-indicvoices');
  const [sampleSearch, setSampleSearch] = useState('');
  const [sampleLangFilter, setSampleLangFilter] = useState('all');
  const [inspectedSample, setInspectedSample] = useState<DatasetSample | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const [regName, setRegName] = useState('');
  const [regSource, setRegSource] = useState<'AI4Bharat' | 'External Registry'>('External Registry');
  const [regLangs, setRegLangs] = useState('Hindi, Gujarati');
  const [regVersion, setRegVersion] = useState('v1.0');
  const [regLicense, setRegLicense] = useState('CC-BY-4.0');

  const uploadInputRef = useRef<HTMLInputElement>(null);

  const selectedDataset =
    datasets.find((d) => d.id === selectedId) ?? datasets[0];

  const datasetSamples = useMemo(() => {
    const q = sampleSearch.trim().toLowerCase();
    return DATASET_SAMPLES.filter((s) => {
      const dsMatch = s.datasetId === selectedDataset.id;
      const langMatch =
        sampleLangFilter === 'all' || s.language === sampleLangFilter;
      const queryMatch =
        !q ||
        s.transcript.toLowerCase().includes(q) ||
        s.speakerId.toLowerCase().includes(q) ||
        s.domain.toLowerCase().includes(q);
      return dsMatch && langMatch && queryMatch;
    });
  }, [selectedDataset.id, sampleSearch, sampleLangFilter]);

  const availableSampleLanguages = useMemo(() => {
    const set = new Set(
      DATASET_SAMPLES.filter((s) => s.datasetId === selectedDataset.id).map(
        (s) => s.language
      )
    );
    return Array.from(set);
  }, [selectedDataset.id]);

  const handleUploadDatasetManifest = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newEntry = {
      id: `upload-${Date.now().toString().slice(-4)}`,
      name: file.name.replace(/\.[^/.]+$/, ''),
      source: 'Custom Upload' as const,
      supportedLanguages: ['Verify from uploaded manifest'],
      languageCount: 1,
      audioSamplesLabel: 'Uploaded manifest file',
      transcriptCountLabel: 'Awaiting manifest parser',
      totalHoursLabel: 'Pending Scan',
      transcribedHoursLabel: 'Pending Scan',
      version: 'Uploaded Session File',
      license: 'User Provided',
      datasetSize: `${Math.max(1, Math.round(file.size / 1024))} KB manifest`,
      processingStatus: 'Manifest Loaded' as const,
      validationStatus: 'Pending Validation' as const,
      useCases: ['Custom Enterprise ASR'],
      notes: `Uploaded ${file.name} in frontend session. Connect FastAPI to parse audio paths & verify transcripts.`,
      splits: { train: 80, validation: 10, test: 10 },
      manifestSource: file.name,
      pipeline: datasets[0].pipeline.map((stage, idx) => ({
        ...stage,
        status: idx === 0 ? ('Completed (Demo)' as const) : ('Pending Backend' as const),
        progressPercent: idx === 0 ? 100 : 0,
      })),
    };

    setDatasets((prev) => [newEntry, ...prev]);
    setSelectedId(newEntry.id);
    e.target.value = '';
  };

  const handleRegisterExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) return;
    const langs = regLangs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = await datasetService.registerExternalDataset({
      name: regName.trim(),
      source: regSource,
      supportedLanguages: langs.length ? langs : ['Unspecified'],
      languageCount: langs.length || 1,
      audioSamplesLabel: 'External manifest reference',
      transcriptCountLabel: 'Pending manifest sync',
      totalHoursLabel: 'External',
      transcribedHoursLabel: 'External',
      version: regVersion,
      license: regLicense,
      datasetSize: 'Remote storage',
      useCases: ['ASR Training / Evaluation'],
      notes: 'Registered externally; attach storage credentials in backend env to sync.',
      splits: { train: 80, validation: 10, test: 10 },
      manifestSource: 'External Registry Entry',
    });

    setDatasets((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setRegName('');
    setRegisterOpen(false);
  };

  const handleValidateManifest = () => {
    setValidationMessage(
      `Manifest check for ${selectedDataset.name} (${selectedDataset.version}): ${selectedDataset.languageCount} supported language(s) verified from manifest metadata. Full audio file checksums require FastAPI backend worker.`
    );
  };

  const handlePreviewSampleAudio = (sample: DatasetSample) => {
    const langCode: LanguageCode =
      sample.languageCode === 'hi'
        ? 'hi-IN'
        : sample.languageCode === 'gu'
          ? 'gu-IN'
          : 'en-IN';
    speakText(sample.transcript, langCode, 0.95, 0.8);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI4Bharat Dataset Management"
        description="Inspect AI4Bharat speech datasets, manifest capabilities, sample transcripts, and 9-stage preprocessing pipelines."
        badgeText="AI4Bharat Ecosystem"
        actions={
          <div className="flex flex-wrap gap-2">
            <input
              ref={uploadInputRef}
              type="file"
              accept=".json,.jsonl,.csv,.txt,.zip"
              onChange={handleUploadDatasetManifest}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Dataset Manifest
            </button>
            <button
              type="button"
              onClick={() => setRegisterOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Register External Dataset
            </button>
          </div>
        }
      />

      <DemoBanner
        title="Accurate Manifest Scope"
        message="Each AI4Bharat resource displays its actual supported languages and intended use cases (for example, Svarah targets Indian English evaluation only, whereas IndicVoices spans 22 Schedule-8 languages)."
      />

      {/* Dataset Selector Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {datasets.map((ds) => {
          const active = ds.id === selectedDataset.id;
          return (
            <button
              key={ds.id}
              type="button"
              onClick={() => {
                setSelectedId(ds.id);
                setSampleLangFilter('all');
                setValidationMessage(null);
              }}
              className={`rounded-xl border p-4 text-left transition-all ${
                active
                  ? 'border-blue-400 bg-blue-50/70 shadow-xs dark:border-blue-700 dark:bg-blue-950/40'
                  : 'border-slate-200 bg-white hover:border-blue-200 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-blue-800 dark:text-blue-400" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {ds.name}
                  </span>
                </div>
                <Badge variant="navy">{ds.source}</Badge>
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {ds.languageCount} {ds.languageCount === 1 ? 'language' : 'languages'} ·{' '}
                {ds.totalHoursLabel}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <Badge
                  variant={
                    ds.processingStatus === 'Manifest Loaded' ? 'success' : 'neutral'
                  }
                >
                  {ds.processingStatus}
                </Badge>
                <Badge
                  variant={
                    ds.validationStatus === 'Validated' ? 'info' : 'warning'
                  }
                >
                  {ds.validationStatus}
                </Badge>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Dataset Dashboard Metadata */}
      <Card>
        <CardHeader
          title={`${selectedDataset.name} — Manifest & Metadata`}
          subtitle={`Manifest Source: ${selectedDataset.manifestSource}`}
          action={
            <button
              type="button"
              onClick={handleValidateManifest}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-700" />
              Validate Dataset
            </button>
          }
        />

        {validationMessage && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{validationMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-slate-500">Version & Source</p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {selectedDataset.version}
            </p>
            <p className="text-[11px] text-slate-500">{selectedDataset.source}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-slate-500">Audio Samples</p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {selectedDataset.audioSamplesLabel}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-slate-500">Transcripts</p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {selectedDataset.transcriptCountLabel}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-slate-500">Licence & Size</p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {selectedDataset.license}
            </p>
            <p className="text-[11px] text-slate-500">{selectedDataset.datasetSize}</p>
          </div>
        </div>

        {/* Supported Languages + Split Visualization */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 p-3.5 text-xs lg:col-span-7 dark:border-slate-800">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Supported Languages ({selectedDataset.languageCount})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {selectedDataset.supportedLanguages.map((lang) => (
                <Badge key={lang} variant="neutral">
                  {lang}
                </Badge>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-slate-500">{selectedDataset.notes}</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5 text-xs lg:col-span-5 dark:border-slate-800">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Train / Validation / Test Split
            </p>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="bg-blue-900"
                style={{ width: `${selectedDataset.splits.train}%` }}
                title={`Train: ${selectedDataset.splits.train}%`}
              />
              <div
                className="bg-blue-500"
                style={{ width: `${selectedDataset.splits.validation}%` }}
                title={`Validation: ${selectedDataset.splits.validation}%`}
              />
              <div
                className="bg-sky-300"
                style={{ width: `${selectedDataset.splits.test}%` }}
                title={`Test: ${selectedDataset.splits.test}%`}
              />
            </div>
            <div className="mt-2.5 flex justify-between text-[11px] text-slate-600 dark:text-slate-400">
              <span>Train: {selectedDataset.splits.train}%</span>
              <span>Validation: {selectedDataset.splits.validation}%</span>
              <span>Test: {selectedDataset.splits.test}%</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
              {selectedDataset.useCases.map((uc) => (
                <Badge key={uc} variant="info">
                  {uc}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* 9-Stage Pipeline */}
      <DatasetPipeline
        datasetName={selectedDataset.name}
        stages={selectedDataset.pipeline}
      />

      {/* Sample Records Explorer */}
      <Card>
        <CardHeader
          title="Sample Audio & Transcript Explorer"
          subtitle="Representative manifest records for previewing speech style, sample rate (16 kHz), and transcript formatting"
        />

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={sampleSearch}
              onChange={(e) => setSampleSearch(e.target.value)}
              placeholder="Search transcript, speaker ID, or domain..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <select
            value={sampleLangFilter}
            onChange={(e) => setSampleLangFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">All Sample Languages</option>
            {availableSampleLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <th className="pb-2.5 font-medium">Sample ID</th>
                <th className="pb-2.5 font-medium">Language</th>
                <th className="pb-2.5 font-medium">Style / Split</th>
                <th className="pb-2.5 font-medium">Duration</th>
                <th className="pb-2.5 font-medium">Transcript Preview</th>
                <th className="pb-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {datasetSamples.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No sample transcripts match the active filter for this dataset.
                  </td>
                </tr>
              ) : (
                datasetSamples.map((smp) => (
                  <tr key={smp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 pr-3 font-mono text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      {smp.id}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <Badge variant="navy">{smp.language}</Badge>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                      {smp.audioStyle} · {smp.split}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                      {smp.durationSec}s ({smp.sampleRateHz / 1000} kHz)
                    </td>
                    <td className="max-w-md py-3 pr-3 text-slate-800 dark:text-slate-200">
                      {smp.transcript}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePreviewSampleAudio(smp)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-blue-800 hover:bg-blue-50 dark:border-slate-700 dark:text-blue-300"
                          title="Play synthesized speech preview"
                        >
                          <Play className="h-3 w-3" />
                          Listen
                        </button>
                        <button
                          type="button"
                          onClick={() => setInspectedSample(smp)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                        >
                          Metadata
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Sample Metadata Modal */}
      <Modal
        isOpen={Boolean(inspectedSample)}
        onClose={() => setInspectedSample(null)}
        title={`Sample Metadata — ${inspectedSample?.id ?? ''}`}
        subtitle="Audio & annotation manifest fields"
      >
        {inspectedSample && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-slate-500">Speaker ID</p>
              <p className="mt-1 font-mono font-semibold">{inspectedSample.speakerId}</p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-slate-500">Domain</p>
              <p className="mt-1 font-semibold">{inspectedSample.domain}</p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-slate-500">Sample Rate</p>
              <p className="mt-1 font-semibold">{inspectedSample.sampleRateHz} Hz (Mono)</p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-slate-500">Split / Style</p>
              <p className="mt-1 font-semibold">
                {inspectedSample.split} · {inspectedSample.audioStyle}
              </p>
            </div>
            <div className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="text-slate-500">Reference Transcript</p>
              <p className="mt-1 text-sm text-slate-900 dark:text-slate-100">
                {inspectedSample.transcript}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Register External Dataset Modal */}
      <Modal
        isOpen={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Register External Dataset"
        subtitle="Add a compatible AI4Bharat or custom enterprise speech corpus reference."
      >
        <form onSubmit={handleRegisterExternal} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Dataset Name
            </label>
            <input
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="e.g. Enterprise Domain Corpus v1"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Source
              </label>
              <select
                value={regSource}
                onChange={(e) =>
                  setRegSource(e.target.value as 'AI4Bharat' | 'External Registry')
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="External Registry">External Registry</option>
                <option value="AI4Bharat">AI4Bharat</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Version
              </label>
              <input
                type="text"
                value={regVersion}
                onChange={(e) => setRegVersion(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Supported Languages (comma-separated)
            </label>
            <input
              type="text"
              value={regLangs}
              onChange={(e) => setRegLangs(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Licence
            </label>
            <input
              type="text"
              value={regLicense}
              onChange={(e) => setRegLicense(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRegisterOpen(false)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-900 px-4 py-2 font-medium text-white hover:bg-blue-800"
            >
              Register Dataset
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
