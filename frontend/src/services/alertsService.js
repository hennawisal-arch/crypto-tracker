import api from './api';

export const alertsService = {
  getAll: (status) => api.get('/alerts', { params: status ? { status } : {} }).then((res) => res.data),

  create: (alert) => api.post('/alerts', alert).then((res) => res.data),

  update: (id, updates) => api.put(`/alerts/${id}`, updates).then((res) => res.data),

  remove: (id) => api.delete(`/alerts/${id}`).then((res) => res.data),
};
