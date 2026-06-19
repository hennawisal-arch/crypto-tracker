import cron from 'node-cron';
import Alert from '../models/Alert.js';
import { getMarketsForCoins } from '../utils/coingecko.js';

/**
 * Every minute: look at all active alerts, batch-fetch current prices for
 * the distinct coins involved, and flip any alert whose condition is met
 * to "triggered". The frontend polls /api/alerts?status=triggered (or uses
 * the returned list) to know when to fire a browser notification.
 */
export const startAlertWatcher = () => {
  cron.schedule('*/60 * * * * *', async () => {
    try {
      const activeAlerts = await Alert.find({ status: 'active' });
      if (activeAlerts.length === 0) return;

      const coinIds = [...new Set(activeAlerts.map((a) => a.coinId))];
      const markets = await getMarketsForCoins(coinIds, 'usd');
      const priceMap = new Map(markets.map((m) => [m.id, m.current_price]));

      const triggeredUpdates = [];

      for (const alert of activeAlerts) {
        const currentPrice = priceMap.get(alert.coinId);
        if (currentPrice == null) continue;

        const shouldTrigger =
          (alert.direction === 'above' && currentPrice >= alert.targetPrice) ||
          (alert.direction === 'below' && currentPrice <= alert.targetPrice);

        if (shouldTrigger) {
          alert.status = 'triggered';
          alert.triggeredAt = new Date();
          alert.triggeredPrice = currentPrice;
          triggeredUpdates.push(alert.save());
        }
      }

      if (triggeredUpdates.length > 0) {
        await Promise.all(triggeredUpdates);
        console.log(`[alert-watcher] Triggered ${triggeredUpdates.length} alert(s)`);
      }
    } catch (error) {
      console.error('[alert-watcher] Error checking alerts:', error.message);
    }
  });

  console.log('Alert watcher started (checks every 60s)');
};
