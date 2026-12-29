import axios from 'axios';
import { ApiResponse, AnalyticsData } from '../types';

const BASE_URL = '/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

export async function sendQuestion(question: string): Promise<AnalyticsData> {
  const response = await apiClient.post<ApiResponse>('/chat', { question });

  if (!response.data.success) {
    const err = (response.data as { success: false; error: { code: string; message: string } }).error;
    throw new Error(err.message || 'Request failed');
  }

  return (response.data as { success: true; data: AnalyticsData }).data;
}

export async function fetchSuggestions(): Promise<string[]> {
  const response = await apiClient.get<{ success: boolean; data: { suggestions: string[] } }>(
    '/suggestions'
  );
  if (!response.data.success) return [];
  return response.data.data.suggestions;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await apiClient.get('/health');
    return response.data.success === true;
  } catch {
    return false;
  }
}
