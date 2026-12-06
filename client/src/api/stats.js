import api from './axios';

export const fetchStats = () => api.get('/stats');
export const fetchSessionSummary = (days = 7) => api.get(`/sessions/summary?days=${days}`);
export const saveSession = (data) => api.post('/sessions', data);
export const fetchConsistency = (days = 90) => api.get(`/stats/consistency?days=${days}`);
