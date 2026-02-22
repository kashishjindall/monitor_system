import { api } from '../lib/axios';
import { ChatRequest, ChatResponse } from '../types';

export const chatService = {
  sendMessage: async (data: ChatRequest): Promise<ChatResponse> => {
    const response = await api.post('/chat', data);
    return response.data;
  },
};
