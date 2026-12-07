import { MOCK_TASKS } from '../data/mockTasks';
import type { AutomatedTask } from '../types';
import { apiRequest } from './api/apiClient';

export const taskService = {
  async listTasks(): Promise<{ tasks: AutomatedTask[]; isMock: boolean }> {
    const res = await apiRequest<AutomatedTask[]>('/tasks');
    if (res.ok && res.data) {
      return { tasks: res.data, isMock: false };
    }
    return { tasks: MOCK_TASKS, isMock: true };
  },
};
