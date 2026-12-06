import api from './axios';

export const fetchCourses = () => api.get('/courses');
export const createCourse = (data) => api.post('/courses', data);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data);
export const deleteCourse = (id) => api.delete(`/courses/${id}`);
export const addDeadline = (courseId, data) => api.post(`/courses/${courseId}/deadlines`, data);
export const toggleDeadline = (deadlineId) => api.patch(`/courses/deadlines/${deadlineId}`);
export const deleteDeadline = (deadlineId) => api.delete(`/courses/deadlines/${deadlineId}`);
