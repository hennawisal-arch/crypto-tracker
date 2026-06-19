import api from './api';

export const holdingsService = {
  getAll: () => api.get('/holdings').then((res) => res.data),

  add: (holding) => api.post('/holdings', holding).then((res) => res.data),

  update: (id, updates) => api.put(`/holdings/${id}`, updates).then((res) => res.data),

  remove: (id) => api.delete(`/holdings/${id}`).then((res) => res.data),
};
