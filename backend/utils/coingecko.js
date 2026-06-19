import fetch from 'node-fetch';

const BASE_URL = process.env.COINGECKO_BASE_URL || 'https://api.coingecko.com/api/v3';

// Very small in-memory cache so we don't hammer CoinGecko's free tier
// (30 calls/min, 10k/month on the public demo tier).
const cache = new Map();

const getCached = (key, ttlMs) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.timestamp < ttlMs) {
    return hit.data;
  }
  return null;
};

const setCached = (key, data) => {
  cache.set(key, { data, timestamp: Date.now() });
};

/**
 * Get market data (price, 24h change, market cap, image, etc.) for a list of coins.
 * @param {string[]} coinIds
 * @param {string} vsCurrency
 */
export const getMarketsForCoins = async (coinIds, vsCurrency = 'usd') => {
  if (!coinIds || coinIds.length === 0) return [];

  const idsParam = [...new Set(coinIds)].sort().join(',');
  const cacheKey = `markets:${vsCurrency}:${idsParam}`;
  const cached = getCached(cacheKey, 30 * 1000); // 30s TTL
  if (cached) return cached;

  const url = `${BASE_URL}/coins/markets?vs_currency=${vsCurrency}&ids=${encodeURIComponent(
    idsParam
  )}&order=market_cap_desc&sparkline=true&price_change_percentage=1h,24h,7d`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`CoinGecko markets request failed (${res.status}): ${text.slice(0, 200)}`);
  }

  const data = await res.json();
  setCached(cacheKey, data);
  return data;
};

/**
 * Search coins by name/symbol (for "add coin" autocomplete).
 */
export const searchCoins = async (query) => {
  const cacheKey = `search:${query.toLowerCase()}`;
  const cached = getCached(cacheKey, 5 * 60 * 1000); // 5 min TTL
  if (cached) return cached;

  const url = `${BASE_URL}/search?query=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });

  if (!res.ok) {
    throw new Error(`CoinGecko search request failed (${res.status})`);
  }

  const data = await res.json();
  const coins = (data.coins || []).slice(0, 15);
  setCached(cacheKey, coins);
  return coins;
};

/**
 * Get the top N coins by market cap (used to seed a default "trending" list).
 */
export const getTopCoins = async (limit = 50, vsCurrency = 'usd') => {
  const cacheKey = `top:${vsCurrency}:${limit}`;
  const cached = getCached(cacheKey, 60 * 1000); // 60s TTL
  if (cached) return cached;

  const url = `${BASE_URL}/coins/markets?vs_currency=${vsCurrency}&order=market_cap_desc&per_page=${limit}&page=1&sparkline=true&price_change_percentage=1h,24h,7d`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });

  if (!res.ok) {
    throw new Error(`CoinGecko top coins request failed (${res.status})`);
  }

  const data = await res.json();
  setCached(cacheKey, data);
  return data;
};

/**
 * Get historical market chart data for a single coin (for detail view chart).
 */
export const getCoinChart = async (coinId, days = 7, vsCurrency = 'usd') => {
  const cacheKey = `chart:${coinId}:${vsCurrency}:${days}`;
  const cached = getCached(cacheKey, 60 * 1000);
  if (cached) return cached;

  const url = `${BASE_URL}/coins/${encodeURIComponent(
    coinId
  )}/market_chart?vs_currency=${vsCurrency}&days=${days}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });

  if (!res.ok) {
    throw new Error(`CoinGecko chart request failed (${res.status})`);
  }

  const data = await res.json();
  setCached(cacheKey, data);
  return data;
};
