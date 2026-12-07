import { MOCK_LANGUAGE_METRICS } from '../data/mockAnalyticsAndTraining';
import { DASHBOARD_KPIS } from '../data/mockDashboard';
import type { LanguageMetricRow } from '../types';
import { apiRequest } from './api/apiClient';

export const analyticsService = {
  async getDashboardKpis() {
    const res = await apiRequest<typeof DASHBOARD_KPIS>('/analytics/kpis');
    if (res.ok && res.data) {
      return { kpis: res.data, isMock: false };
    }
    return { kpis: DASHBOARD_KPIS, isMock: true };
  },

  async getLanguageMetrics(): Promise<{ rows: LanguageMetricRow[]; isMock: boolean }> {
    const res = await apiRequest<LanguageMetricRow[]>('/analytics/languages');
    if (res.ok && res.data) {
      return { rows: res.data, isMock: false };
    }
    return { rows: MOCK_LANGUAGE_METRICS, isMock: true };
  },
};
