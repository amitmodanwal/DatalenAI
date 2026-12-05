import {
  User, AnalysisSession, SummaryStats, CleaningAction,
  CleaningPreview, AIInsights, ChatMessage, PlanTier, AdminMetrics,
  DashboardAnalytics
} from '../types';

const getApiBase = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl) {
    return envUrl;
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `http://${host}:8000/api`;
    }
  }
  return 'https://datalenai.onrender.com/api';
};

export const API_BASE = getApiBase();

function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('datalens_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errMessage = 'An error occurred';
    try {
      const err = await res.json();
      errMessage = err.detail || err.message || JSON.stringify(err);
    } catch {
      errMessage = res.statusText || `${res.status} Error`;
    }
    throw new Error(errMessage);
  }
  return res.json();
}

export const api = {
  // ----------------- Auth -----------------
  async register(data: { email: string; password: string; full_name: string; organization?: string; role?: string }): Promise<{ access_token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async login(data: { email: string; password: string }): Promise<{ access_token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  // ----------------- Upload & Samples -----------------
  async uploadFile(file: File, title?: string, isEphemeral: boolean = false): Promise<AnalysisSession> {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    formData.append('is_ephemeral', String(isEphemeral));

    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
      body: formData,
    });
    return handleResponse(res);
  },

  async loadSample(sampleName: 'student' | 'retail'): Promise<AnalysisSession> {
    const res = await fetch(`${API_BASE}/upload/sample/${sampleName}`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  // ----------------- Analysis Sessions -----------------
  async getAnalyses(): Promise<AnalysisSession[]> {
    const res = await fetch(`${API_BASE}/analysis`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  async getAnalysis(sessionId: string): Promise<AnalysisSession> {
    const res = await fetch(`${API_BASE}/analysis/${sessionId}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  async deleteAnalysis(sessionId: string): Promise<{ status: string; message: string }> {
    const res = await fetch(`${API_BASE}/analysis/${sessionId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  async purgeSession(sessionId: string): Promise<{ status: string; message: string }> {
    const res = await fetch(`${API_BASE}/analysis/${sessionId}/purge`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  // ----------------- Statistics & Dynamic Charts -----------------
  async getStatistics(sessionId: string): Promise<SummaryStats> {
    const res = await fetch(`${API_BASE}/statistics/${sessionId}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  async getChartData(params: {
    session_id: string;
    chart_type: string;
    x_column: string;
    y_column?: string;
    aggregation?: string;
    limit?: number;
  }): Promise<any> {
    const res = await fetch(`${API_BASE}/statistics/chart-data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(params),
    });
    return handleResponse(res);
  },

  async getPreviewData(sessionId: string, limit: number = 50): Promise<{ columns: string[]; total_records: number; preview_records: Record<string, any>[] }> {
    const res = await fetch(`${API_BASE}/statistics/preview-data/${sessionId}?limit=${limit}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  // ----------------- Data Cleaning -----------------
  async previewCleaning(sessionId: string, action: CleaningAction): Promise<CleaningPreview> {
    const res = await fetch(`${API_BASE}/cleaning/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ session_id: sessionId, action }),
    });
    return handleResponse(res);
  },

  async applyCleaning(sessionId: string, actions: CleaningAction[]): Promise<AnalysisSession> {
    const res = await fetch(`${API_BASE}/cleaning/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ session_id: sessionId, actions }),
    });
    return handleResponse(res);
  },

  getCleanedDownloadUrl(sessionId: string): string {
    return `${API_BASE}/cleaning/download-cleaned/${sessionId}`;
  },

  // ----------------- AI Insights & Assistant -----------------
  async getAIInsights(sessionId: string): Promise<AIInsights> {
    const res = await fetch(`${API_BASE}/ai/insights/${sessionId}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  async sendChatMessage(sessionId: string, message: string): Promise<{ reply: string; suggested_followups: string[]; relevant_columns: string[] }> {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ session_id: sessionId, message }),
    });
    return handleResponse(res);
  },

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    const res = await fetch(`${API_BASE}/ai/chat/history/${sessionId}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  // ----------------- Reports -----------------
  getReportDownloadUrl(sessionId: string): string {
    return `${API_BASE}/reports/download-pdf/${sessionId}`;
  },

  // ----------------- Subscriptions & Payments -----------------
  async getPlans(): Promise<PlanTier[]> {
    const res = await fetch(`${API_BASE}/subscriptions/plans`);
    return handleResponse(res);
  },

  async getCurrentSubscription(): Promise<{ current_plan: string; is_active: boolean; analyses_count: number; max_allowed: number; can_upload: boolean }> {
    const res = await fetch(`${API_BASE}/subscriptions/current`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(res);
  },

  async createOrder(planId: string): Promise<{ order_id: string; amount_inr: number; currency: string; key_id: string; plan_name: string }> {
    const res = await fetch(`${API_BASE}/subscriptions/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ plan_id: planId }),
    });
    return handleResponse(res);
  },

  async verifyPayment(data: { order_id: string; payment_id: string; signature: string; plan_id: string }): Promise<{ status: string; message: string; plan: string }> {
    const res = await fetch(`${API_BASE}/subscriptions/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async getTestSignature(orderId: string, paymentId: string): Promise<{ signature: string }> {
    const res = await fetch(`${API_BASE}/subscriptions/test-signature?order_id=${encodeURIComponent(orderId)}&payment_id=${encodeURIComponent(paymentId)}`, {
      method: 'POST',
    });
    return handleResponse(res);
  },

  // ----------------- Admin & Founder Analytics -----------------
  async getDashboardStats(days: number = 14): Promise<DashboardAnalytics> {
    const res = await fetch(`${API_BASE}/admin/dashboard-stats?days=${days}`);
    return handleResponse(res);
  },

  async getAdminMetrics(): Promise<AdminMetrics> {
    const res = await fetch(`${API_BASE}/admin/metrics`);
    return handleResponse(res);
  },

  async getAdminUsers(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/admin/users`);
    return handleResponse(res);
  },
};
