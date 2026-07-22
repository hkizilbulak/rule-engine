import axios from 'axios';
import type { Rule, RuleFormData, CheckRequest, CheckResponse } from '../types';

const api = axios.create({ baseURL: '/api/v1' });

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const msg = err.response?.data?.error || err.message || 'Bir hata oluştu';
    return Promise.reject(new Error(msg));
  }
);

export const rulesApi = {
  list: () => api.get<Rule[]>('/campaigns/rules').then((r) => r.data),
  create: (data: RuleFormData) => api.post<Rule>('/campaigns/rules', data).then((r) => r.data),
  update: (id: number, data: RuleFormData) => api.put<Rule>(`/campaigns/rules/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/campaigns/rules/${id}`).then((r) => r.data),
  reload: () => api.get('/campaigns/rules/reload').then((r) => r.data),
};

export const campaignApi = {
  check: (data: CheckRequest) => api.post<CheckResponse>('/campaigns/check', data).then((r) => r.data),
};
