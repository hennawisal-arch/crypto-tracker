import { useState } from 'react';
import Modal from './Modal';
import CoinSearchInput from './CoinSearchInput';
import { usePortfolio } from '../context/PortfolioContext';

export default function AddHoldingModal({ open, onClose }) {
  const { addHolding } = usePortfolio();
  const [coin, setCoin] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [avgBuyPrice, setAvgBuyPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setCoin(null);
    setQuantity('');
    setAvgBuyPrice('');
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
    const qty = parseFloat(quantity);
    const price = parseFloat(avgBuyPrice);
    if (!qty || qty <= 0) {
      setError('Enter a valid quantity greater than 0');
      return;
    }
    if (price == null || Number.isNaN(price) || price < 0) {
      setError('Enter a valid average buy price');
      return;
    }

    setSubmitting(true);
    try {
      await addHolding({
        coinId: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        image: coin.large || coin.thumb,
        quantity: qty,
        avgBuyPrice: price,
      });
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add holding');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="Add holding">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-text-dim mb-1.5">Coin</label>
          <CoinSearchInput onSelect={setCoin} selectedCoin={coin} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-dim mb-1.5">Quantity</label>
            <input
              type="number"
              step="any"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0.5"
              className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm font-mono text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dim mb-1.5">Avg buy price (USD)</label>
            <input
              type="number"
              step="any"
              min="0"
              value={avgBuyPrice}
              onChange={(e) => setAvgBuyPrice(e.target.value)}
              placeholder="42000"
              className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm font-mono text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
            />
          </div>
        </div>

        {error && <p className="text-sm text-coral">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-violet text-base font-medium text-sm py-2.5 hover:bg-violet-dim transition-colors disabled:opacity-50"
        >
          {submitting ? 'Adding…' : 'Add to portfolio'}
        </button>
      </form>
    </Modal>
  );
}
