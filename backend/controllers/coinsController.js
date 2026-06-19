import { getMarketsForCoins, searchCoins, getTopCoins, getCoinChart } from '../utils/coingecko.js';
import Holding from '../models/Holding.js';
import Alert from '../models/Alert.js';

// @desc    Search coins (for autocomplete when adding a holding/alert)
// @route   GET /api/coins/search?q=bitcoin
export const search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 1) {
      return res.json([]);
    }
    const results = await searchCoins(q.trim());
    res.json(results);
  } catch (error) {
    res.status(502).json({ message: 'Failed to search coins', error: error.message });
  }
};

// @desc    Get top coins by market cap (default watchlist / browse view)
// @route   GET /api/coins/top?limit=50&currency=usd
export const top = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const currency = req.query.currency || 'usd';
    const coins = await getTopCoins(limit, currency);
    res.json(coins);
  } catch (error) {
    res.status(502).json({ message: 'Failed to fetch top coins', error: error.message });
  }
};

// @desc    Get live market data for a specific set of coin ids
// @route   GET /api/coins/markets?ids=bitcoin,ethereum&currency=usd
export const markets = async (req, res) => {
  try {
    const { ids, currency } = req.query;
    if (!ids) return res.json([]);
    const coinIds = ids.split(',').filter(Boolean);
    const data = await getMarketsForCoins(coinIds, currency || 'usd');
    res.json(data);
  } catch (error) {
    res.status(502).json({ message: 'Failed to fetch market data', error: error.message });
  }
};

// @desc    Get chart data for one coin
// @route   GET /api/coins/:coinId/chart?days=7&currency=usd
export const chart = async (req, res) => {
  try {
    const { coinId } = req.params;
    const days = req.query.days || 7;
    const currency = req.query.currency || 'usd';
    const data = await getCoinChart(coinId, days, currency);
    res.json(data);
  } catch (error) {
    res.status(502).json({ message: 'Failed to fetch chart data', error: error.message });
  }
};

// @desc    Get market data for every coin currently relevant to the logged-in
//          user (their holdings + their active alerts), in one batched call.
// @route   GET /api/coins/my-market-data?currency=usd
export const myMarketData = async (req, res) => {
  try {
    const currency = req.query.currency || 'usd';
    const [holdings, alerts] = await Promise.all([
      Holding.find({ user: req.user._id }).select('coinId'),
      Alert.find({ user: req.user._id, status: 'active' }).select('coinId'),
    ]);

    const coinIds = [...new Set([...holdings.map((h) => h.coinId), ...alerts.map((a) => a.coinId)])];

    if (coinIds.length === 0) {
      return res.json([]);
    }

    const data = await getMarketsForCoins(coinIds, currency);
    res.json(data);
  } catch (error) {
    res.status(502).json({ message: 'Failed to fetch market data', error: error.message });
  }
};
