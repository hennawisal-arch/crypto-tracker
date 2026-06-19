import { useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import Modal from './Modal';
import CoinSearchInput from './CoinSearchInput';
import { usePortfolio } from '../context/PortfolioContext';

export default function AddAlertModal({ open, onClose, prefillCoin = null }) {
  const { addAlert, notifPermission, requestNotificationPermission } = usePortfolio();
  const [coin, setCoin] = useState(prefillCoin);
  const [targetPrice, setTargetPrice] = useState('');
  const [direction, setDirection] = useState('above');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setCoin(prefillCoin);
    setTargetPrice('');
    setDirection('above');
    setError('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!coin) {
      setError('Please select a coin');
      return;
    }
    const price = parseFloat(targetPrice);
    if (!price || price <= 0) {
      setError('Enter a valid target price greater than 0');
      return;
    }

    setSubmitting(true);
    try {
      if (notifPermission === 'default') {
        await requestNotificationPermission();
      }
      await addAlert({
        coinId: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        image: coin.large || coin.thumb || coin.image,
        targetPrice: price,
        direction,
      });
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create alert');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="New price alert">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-text-dim mb-1.5">Coin</label>
          <CoinSearchInput onSelect={setCoin} selectedCoin={coin} />
        </div>

        <div>
          <label className="block text-xs font-medium text-text-dim mb-1.5">Notify me when price goes</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDirection('above')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                direction === 'above'
                  ? 'border-mint/40 bg-mint/10 text-mint'
                  : 'border-border bg-panel-raised text-text-dim hover:text-text'
              }`}
            >
              <TrendingUp size={15} /> Above
            </button>
            <button
              type="button"
              onClick={() => setDirection('below')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                direction === 'below'
                  ? 'border-coral/40 bg-coral/10 text-coral'
                  : 'border-border bg-panel-raised text-text-dim hover:text-text'
              }`}
            >
              <TrendingDown size={15} /> Below
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-dim mb-1.5">Target price (USD)</label>
          <input
            type="number"
            step="any"
            min="0"
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            placeholder="50000"
            className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm font-mono text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
          />
        </div>

        {notifPermission === 'denied' && (
          <p className="text-xs text-amber bg-amber/10 border border-amber/30 rounded-md px-3 py-2">
            Browser notifications are blocked. You'll still see triggered alerts in-app.
          </p>
        )}

        {error && <p className="text-sm text-coral">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-violet text-base font-medium text-sm py-2.5 hover:bg-violet-dim transition-colors disabled:opacity-50"
        >
          {submitting ? 'Creating…' : 'Create alert'}
        </button>
      </form>
    </Modal>
  );
}
