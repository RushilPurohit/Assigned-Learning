import { DEMO_EXPERIMENTS } from '../../data/mockAnalyticsAndTraining';
import type { ExperimentRecord, ModelConfig } from '../../types';
import { apiRequest } from '../api/apiClient';

export const modelService = {
  async listExperiments(): Promise<{ experiments: ExperimentRecord[]; isDemo: boolean }> {
    const res = await apiRequest<ExperimentRecord[]>('/models/experiments');
    if (res.ok && res.data) {
      return { experiments: res.data, isDemo: false };
    }
    return { experiments: DEMO_EXPERIMENTS, isDemo: true };
  },

  createDraftExperiment(config: ModelConfig): ExperimentRecord {
    return {
      id: `EXP-DRAFT-${Date.now().toString().slice(-4)}`,
      config,
      status: 'Awaiting Training Backend',
      epochProgress: `0 / ${config.epochs} (Local Draft)`,
      trainingLoss: '—',
      validationLoss: '—',
      hardwareTarget: 'Requires FastAPI GPU Training Worker',
      duration: 'Not started',
      wer: 'Pending',
      cer: 'Pending',
      lidAccuracy: 'Pending',
      intentAccuracy: 'Pending',
      latencyMs: 'Pending',
      modelSize: 'TBD',
      isDemo: true,
    };
  },
};
