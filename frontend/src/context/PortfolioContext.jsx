import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { holdingsService } from '../services/holdingsService';
import { alertsService } from '../services/alertsService';
import { coinsService } from '../services/coinsService';

const PortfolioContext = createContext(null);

const POLL_INTERVAL_MS = 30 * 1000; // matches CoinGecko free-tier cadence

export const PortfolioProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const [holdings, setHoldings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [prices, setPrices] = useState({}); // coinId -> market data object
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const seenTriggeredIds = useRef(new Set());

  const requestNotificationPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return 'unsupported';
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    return perm;
  }, []);

  const fireNotification = useCallback(
    (alert) => {
      const dir = alert.direction === 'above' ? 'risen above' : 'fallen below';
      const body = `${alert.name} (${alert.symbol.toUpperCase()}) has ${dir} $${alert.triggeredPrice?.toLocaleString()}`;

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification('Price alert triggered', { body, icon: alert.image, tag: alert._id });
        } catch {
          // Notification constructor can throw in some contexts (e.g. service worker required); ignore.
        }
      }
    },
    []
  );

  const refreshHoldings = useCallback(async () => {
    if (!isAuthenticated) return;
    const data = await holdingsService.getAll();
    setHoldings(data);
  }, [isAuthenticated]);

  const refreshAlerts = useCallback(async () => {
    if (!isAuthenticated) return;
    const data = await alertsService.getAll();
    setAlerts(data);

    const newlyTriggered = data.filter(
      (a) => a.status === 'triggered' && !seenTriggeredIds.current.has(a._id)
    );
    newlyTriggered.forEach((alert) => {
      seenTriggeredIds.current.add(alert._id);
      fireNotification(alert);
    });
  }, [isAuthenticated, fireNotification]);

  const refreshPrices = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await coinsService.myMarketData('usd');
      const map = {};
      data.forEach((coin) => {
        map[coin.id] = coin;
      });
      setPrices(map);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not refresh live prices');
    }
  }, [isAuthenticated]);

  // Initial load
  useEffect(() => {
    if (!isAuthenticated) {
      setHoldings([]);
      setAlerts([]);
      setPrices({});
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([refreshHoldings(), refreshAlerts(), refreshPrices()]).finally(() => setLoading(false));
  }, [isAuthenticated, refreshHoldings, refreshAlerts, refreshPrices]);

  // Poll prices + alert status on an interval
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      refreshPrices();
      refreshAlerts();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isAuthenticated, refreshPrices, refreshAlerts]);

  const addHolding = useCallback(
    async (holding) => {
      const saved = await holdingsService.add(holding);
      await refreshHoldings();
      await refreshPrices();
      return saved;
    },
    [refreshHoldings, refreshPrices]
  );

  const updateHoldingById = useCallback(
    async (id, updates) => {
      await holdingsService.update(id, updates);
      await refreshHoldings();
    },
    [refreshHoldings]
  );

  const removeHolding = useCallback(
    async (id) => {
      await holdingsService.remove(id);
      setHoldings((prev) => prev.filter((h) => h._id !== id));
    },
    []
  );

  const addAlert = useCallback(
    async (alert) => {
      const saved = await alertsService.create(alert);
      await refreshAlerts();
      await refreshPrices();
      return saved;
    },
    [refreshAlerts, refreshPrices]
  );

  const dismissAlert = useCallback(async (id) => {
    await alertsService.update(id, { status: 'dismissed' });
    setAlerts((prev) => prev.map((a) => (a._id === id ? { ...a, status: 'dismissed' } : a)));
  }, []);

  const removeAlert = useCallback(async (id) => {
    await alertsService.remove(id);
    setAlerts((prev) => prev.filter((a) => a._id !== id));
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        holdings,
        alerts,
        prices,
        loading,
        error,
        lastUpdated,
        notifPermission,
        requestNotificationPermission,
        addHolding,
        updateHoldingById,
        removeHolding,
        addAlert,
        dismissAlert,
        removeAlert,
        refreshPrices,
        refreshAlerts,
        refreshHoldings,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
};
