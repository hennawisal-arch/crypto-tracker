import api from './api';

export const coinsService = {
  search: (query) => api.get('/coins/search', { params: { q: query } }).then((res) => res.data),

  top: (limit = 50, currency = 'usd') =>
    api.get('/coins/top', { params: { limit, currency } }).then((res) => res.data),

  markets: (ids, currency = 'usd') =>
    api.get('/coins/markets', { params: { ids: ids.join(','), currency } }).then((res) => res.data),

  myMarketData: (currency = 'usd') =>
    api.get('/coins/my-market-data', { params: { currency } }).then((res) => res.data),

  chart: (coinId, days = 7, currency = 'usd') =>
    api.get(`/coins/${coinId}/chart`, { params: { days, currency } }).then((res) => res.data),
};
