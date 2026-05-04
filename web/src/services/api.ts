import axios from 'axios';
import type { User, Group, Member, Payment, CycleSummary, CreateGroupData, CreatePaymentData } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('djako_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(new Error(err.response?.data?.error || err.response?.data?.message || 'Erreur réseau'))
);

export const authAPI = {
  requestOTP: (phone: string) =>
    api.post('/auth/request-otp', { phone }) as Promise<{ message: string; debug_code?: string }>,
  verifyOTP: (phone: string, code: string, name?: string) =>
    api.post('/auth/verify-otp', { phone, code, name }) as Promise<{ token: string; user: User; is_new_user: boolean }>,
  getMe: () =>
    api.get('/auth/me') as Promise<{ user: User }>,
  updateProfile: (name: string) =>
    api.put('/auth/profile', { name }) as Promise<{ user: User }>,
};

export const groupsAPI = {
  list: () =>
    api.get('/groups') as Promise<{ groups: Group[] }>,
  create: (data: CreateGroupData) =>
    api.post('/groups', data) as Promise<{ group: Group }>,
  get: (id: string) =>
    api.get(`/groups/${id}`) as Promise<{ group: Group; members: Member[] }>,
  getByInviteCode: (code: string) =>
    api.get(`/groups/invite/${code}`) as Promise<{ group: Group }>,
  join: (invite_code: string) =>
    api.post('/groups/join', { invite_code }) as Promise<{ group_id: string }>,
  invite: (id: string, phone: string) =>
    api.post(`/groups/${id}/invite`, { phone }),
  delete: (id: string) =>
    api.delete(`/groups/${id}`) as Promise<{ message: string }>,
  leave: (id: string) =>
    api.delete(`/groups/${id}/members/me`) as Promise<{ message: string }>,
};

export const notificationsAPI = {
  subscribe: (subscription: PushSubscription) =>
    api.post('/notifications/subscribe', { subscription }) as Promise<{ message: string }>,
  unsubscribe: () =>
    api.delete('/notifications/subscribe') as Promise<{ message: string }>,
};

export const paymentsAPI = {
  list: (groupId: string, cycle?: number) =>
    api.get(`/groups/${groupId}/payments`, { params: { cycle } }) as Promise<{ payments: Payment[] }>,
  create: (groupId: string, data: CreatePaymentData) =>
    api.post(`/groups/${groupId}/payments`, data) as Promise<{ payment: Payment }>,
  summary: (groupId: string, cycle?: number) =>
    api.get(`/groups/${groupId}/payments/summary`, { params: { cycle } }) as Promise<CycleSummary>,
  remind: (groupId: string) =>
    api.post(`/groups/${groupId}/payments/remind`) as Promise<{ message: string }>,
  nextCycle: (groupId: string) =>
    api.patch(`/groups/${groupId}/payments/cycle/next`) as Promise<{ new_cycle: number }>,
};
