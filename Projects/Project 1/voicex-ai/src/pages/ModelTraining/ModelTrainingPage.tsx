import { Cpu, GitCompare, Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { DEMO_EXPERIMENTS } from '../../data/mockAnalyticsAndTraining';
import { AI4BHARAT_DATASETS } from '../../data/mockDatasets';
import { modelService } from '../../services/models/modelService';
import type { ExperimentRecord, ModelConfig } from '../../types';

const ARCHITECTURES: ModelConfig['architecture'][] = [
  'IndicConformer-Hybrid',
  'Conformer-CTC-RNNT',
  'Whisper-Large-v3',
  'Wav2Vec2-BERT',
];

export function ModelTrainingPage() {
  const [experiments, setExperiments] = useState<ExperimentRecord[]>(DEMO_EXPERIMENTS);
  const [selectedExpId, setSelectedExpId] = useState<string>(DEMO_EXPERIMENTS[0].id);

  const [experimentName, setExperimentName] = useState('');
  const [modelName, setModelName] = useState('indicconformer-enterprise-draft');
  const [architecture, setArchitecture] =
    useState<ModelConfig['architecture']>('IndicConformer-Hybrid');
  const [datasetId, setDatasetId] = useState('ai4b-indicvoices');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([
    'Hindi',
    'Gujarati',
    'Indian English',
  ]);
  const [batchSize, setBatchSize] = useState(32);
  const [learningRate, setLearningRate] = useState('1e-4');
  const [epochs, setEpochs] = useState(20);
  const [splitRatio, setSplitRatio] = useState('80 / 10 / 10');

  const selectedExp =
    experiments.find((e) => e.id === selectedExpId) ?? experiments[0];

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleStageConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!experimentName.trim()) return;

    const draft = modelService.createDraftExperiment({
      experimentName: experimentName.trim(),
      modelName: modelName.trim() || 'custom-asr-draft',
      architecture,
      datasetId,
      languages: selectedLanguages.length ? selectedLanguages : ['Indian English'],
      batchSize,
      learningRate,
      epochs,
      splitRatio,
    });

    setExperiments((prev) => [draft, ...prev]);
    setSelectedExpId(draft.id);
    setExperimentName('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Model Training & Evaluation"
        description="Configure ASR & intent experiment profiles, inspect evaluation baselines, and compare model versions."
        badgeText="Backend Training Not Connected"
      />

      <DemoBanner
        title="No Fabricated Training Runs"
        message="This frontend module does not simulate fake live training epochs or fabricated loss curves. Below are sample reference configurations and locally staged experiment profiles awaiting a FastAPI / NeMo GPU worker."
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Model Configuration Form */}
        <Card className="xl:col-span-5">
          <CardHeader
            title="New Experiment Configuration"
            subtitle="Stage a training profile for future FastAPI GPU execution"
          />

          <form onSubmit={handleStageConfig} className="space-y-3.5 text-xs">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Experiment Name
              </label>
              <input
                type="text"
                required
                value={experimentName}
                onChange={(e) => setExperimentName(e.target.value)}
                placeholder="e.g. IndicVoices HI-GU Fine-Tune v1"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                  Model Name
                </label>
                <input
                  type="text"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                  Architecture
                </label>
                <select
                  value={architecture}
                  onChange={(e) =>
                    setArchitecture(e.target.value as ModelConfig['architecture'])
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {ARCHITECTURES.map((arch) => (
                    <option key={arch} value={arch}>
                      {arch}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Dataset Selection
              </label>
              <select
                value={datasetId}
                onChange={(e) => setDatasetId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {AI4BHARAT_DATASETS.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.name} ({ds.languageCount} languages)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-300">
                Language Selection
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Standard English',
                  'Indian English',
                  'Hindi',
                  'Gujarati',
                  'Hindi-English',
                  'Gujarati-English',
                ].map((lang) => {
                  const active = selectedLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                  Batch Size
                </label>
                <input
                  type="number"
                  min={4}
                  max={256}
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                  Learning Rate
                </label>
                <input
                  type="text"
                  value={learningRate}
                  onChange={(e) => setLearningRate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                  Epochs
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={epochs}
                  onChange={(e) => setEpochs(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                  Split Ratio
                </label>
                <input
                  type="text"
                  value={splitRatio}
                  onChange={(e) => setSplitRatio(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Stage Experiment Profile (Awaiting Backend)
            </button>
          </form>
        </Card>

        {/* Right: Training Dashboard & Hardware Info */}
        <div className="space-y-5 xl:col-span-7">
          <Card>
            <CardHeader
              title="Training Dashboard & Telemetry"
              subtitle={`Inspecting ${selectedExp.config.experimentName}`}
              action={<Badge variant="warning">{selectedExp.status}</Badge>}
            />

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-slate-500">Epoch Progress</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {selectedExp.epochProgress}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-slate-500">Training / Validation Loss</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {selectedExp.trainingLoss} / {selectedExp.validationLoss}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-slate-500">Training Duration</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {selectedExp.duration}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-blue-700" />
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  GPU / CPU Compute Target:
                </span>
                <span className="text-slate-900 dark:text-slate-100">
                  {selectedExp.hardwareTarget}
                </span>
              </div>
              <Badge variant="neutral">{selectedExp.config.architecture}</Badge>
            </div>

            {/* Evaluation Metrics */}
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                Evaluation Metrics (Sample Reference / Pending Backend)
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                  <p className="text-[11px] text-slate-500">Word Error Rate (WER)</p>
                  <p className="mt-0.5 font-semibold">{selectedExp.wer}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                  <p className="text-[11px] text-slate-500">Character Error Rate (CER)</p>
                  <p className="mt-0.5 font-semibold">{selectedExp.cer}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                  <p className="text-[11px] text-slate-500">Language ID Accuracy</p>
                  <p className="mt-0.5 font-semibold">{selectedExp.lidAccuracy}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                  <p className="text-[11px] text-slate-500">Intent Accuracy</p>
                  <p className="mt-0.5 font-semibold">{selectedExp.intentAccuracy}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                  <p className="text-[11px] text-slate-500">Inference Latency</p>
                  <p className="mt-0.5 font-semibold">{selectedExp.latencyMs}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                  <p className="text-[11px] text-slate-500">Model Size</p>
                  <p className="mt-0.5 font-semibold">{selectedExp.modelSize}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Experiment History & Version Comparison */}
          <Card padding="none">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <GitCompare className="h-4 w-4 text-blue-700" />
                  Experiment History & Model Version Comparison
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Click any row to inspect configuration and evaluation targets
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                    <th className="px-4 py-2.5 font-medium">Experiment</th>
                    <th className="px-4 py-2.5 font-medium">Architecture</th>
                    <th className="px-4 py-2.5 font-medium">WER / CER</th>
                    <th className="px-4 py-2.5 font-medium">Latency</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {experiments.map((exp) => (
                    <tr
                      key={exp.id}
                      onClick={() => setSelectedExpId(exp.id)}
                      className={`cursor-pointer transition-colors ${
                        exp.id === selectedExp.id
                          ? 'bg-blue-50/60 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {exp.config.modelName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {exp.config.experimentName}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {exp.config.architecture}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {exp.wer} · {exp.cer}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {exp.latencyMs}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="warning">{exp.status}</Badge>
                      </td>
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
