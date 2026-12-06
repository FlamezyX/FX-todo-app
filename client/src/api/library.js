import api from './axios';

export const fetchFiles = (course_id) =>
  api.get('/library', { params: course_id ? { course_id } : {} });

export const uploadFile = (formData) =>
  api.post('/library', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const updateLastPage = (id, last_page) =>
  api.patch(`/library/${id}`, { last_page });

export const deleteFile = (id) =>
  api.delete(`/library/${id}`);
