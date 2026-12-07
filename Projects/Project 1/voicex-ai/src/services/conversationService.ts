import { MOCK_CONVERSATIONS } from '../data/mockConversations';
import type { ConversationRecord } from '../types';
import { apiRequest } from './api/apiClient';

export const conversationService = {
  async listConversations(): Promise<{ conversations: ConversationRecord[]; isMock: boolean }> {
    const res = await apiRequest<ConversationRecord[]>('/conversations');
    if (res.ok && res.data) {
      return { conversations: res.data, isMock: false };
    }
    return { conversations: MOCK_CONVERSATIONS, isMock: true };
  },
};
