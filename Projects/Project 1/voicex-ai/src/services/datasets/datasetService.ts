import { AI4BHARAT_DATASETS, DATASET_SAMPLES } from '../../data/mockDatasets';
import type { DatasetResource, DatasetSample } from '../../types';
import { apiRequest } from '../api/apiClient';

export const datasetService = {
  async listDatasets(): Promise<{ datasets: DatasetResource[]; isMock: boolean }> {
    const res = await apiRequest<DatasetResource[]>('/datasets');
    if (res.ok && res.data) {
      return { datasets: res.data, isMock: false };
    }
    return { datasets: AI4BHARAT_DATASETS, isMock: true };
  },

  async listSamples(datasetId?: string): Promise<DatasetSample[]> {
    if (!datasetId) return DATASET_SAMPLES;
    return DATASET_SAMPLES.filter((sample) => sample.datasetId === datasetId);
  },

  async registerExternalDataset(
    payload: Omit<DatasetResource, 'id' | 'pipeline' | 'processingStatus' | 'validationStatus'>
  ): Promise<DatasetResource> {
    return {
      ...payload,
      id: `ext-${Date.now()}`,
      processingStatus: 'Awaiting Download',
      validationStatus: 'Pending Validation',
      pipeline: AI4BHARAT_DATASETS[0].pipeline.map((stage) => ({
        ...stage,
        status: 'Pending Backend',
        progressPercent: 0,
        notes: 'Registered in frontend session; connect FastAPI worker to run.',
      })),
    };
  },
};
