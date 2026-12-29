// Supported analytical intents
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

export interface AnalyticsResponse {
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

export interface ChatRequest {
  question: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface HealthResponse {
  status: 'healthy' | 'degraded';
  timestamp: string;
  database: {
    connected: boolean;
    recordCounts?: {
      customers: number;
      branches: number;
      applications: number;
      transactions: number;
    };
  };
}
