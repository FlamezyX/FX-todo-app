import api from './axios';

export const fetchTodayCheckin = () => {
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return api.get(`/checkins?from=${date}&to=${date}`);
};

export const saveCheckin = (data) => api.post('/checkins', data);
