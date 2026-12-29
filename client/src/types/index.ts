export type QueryIntent =
  | 'MONTHLY_ONBOARDING'
  | 'BRANCH_REJECTIONS'
  | 'SEGMENT_COMPARISON'
  | 'TOP_CUSTOMERS'
  | 'APPLICATION_STATUS'
  | 'MONTHLY_TRANSACTIONS'
  | 'BRANCH_VOLUME'
  | 'SEGMENT_VOLUME'
  | 'UNSUPPORTED';

export type VisualizationType = 'line' | 'bar' | 'pie' | 'table' | 'kpi' | 'none';

export interface KPI {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
}

export interface AnalyticsData {
  intent: QueryIntent;
  answer: string;
  visualization: {
    type: VisualizationType;
    title: string;
  };
  columns: string[];
  rows: Record<string, string | number | null>[];
  kpis: KPI[];
  suggestions?: string[];
}

export interface ApiSuccessResponse {
  success: true;
  data: AnalyticsData;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  data?: AnalyticsData;
  error?: string;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}
