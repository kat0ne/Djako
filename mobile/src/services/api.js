import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = __DEV__ ? 'http://192.168.11.143:3000' : 'https://api.djako.ci';

const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('djako_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.error || err.response?.data?.message || 'Erreur réseau';
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  requestOTP: (phone) => api.post('/auth/request-otp', { phone }),
  verifyOTP: (phone, code, name) => api.post('/auth/verify-otp', { phone, code, name }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (name) => api.put('/auth/profile', { name }),
};

export const groupsAPI = {
  list: () => api.get('/groups'),
  create: (data) => api.post('/groups', data),
  get: (id) => api.get(`/groups/${id}`),
  getByInviteCode: (code) => api.get(`/groups/invite/${code}`),
  join: (invite_code) => api.post('/groups/join', { invite_code }),
  invite: (id, phone) => api.post(`/groups/${id}/invite`, { phone }),
};

export const paymentsAPI = {
  list: (groupId, cycle) => api.get(`/groups/${groupId}/payments`, { params: { cycle } }),
  create: (groupId, data) => api.post(`/groups/${groupId}/payments`, data),
  summary: (groupId, cycle) => api.get(`/groups/${groupId}/payments/summary`, { params: { cycle } }),
  remind: (groupId) => api.post(`/groups/${groupId}/payments/remind`),
  nextCycle: (groupId) => api.patch(`/groups/${groupId}/payments/cycle/next`),
};

export default api;
