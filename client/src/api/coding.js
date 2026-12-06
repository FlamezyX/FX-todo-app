import api from './axios';

export const fetchCodingLogs = (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append('from', from);
  if (to) params.append('to', to);
  return api.get(`/coding?${params.toString()}`);
};

export const saveCodingLog = (date, data) => api.put(`/coding/${date}`, data);
