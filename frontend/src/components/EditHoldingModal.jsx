import { useState, useEffect } from 'react';
import Modal from './Modal';
import { usePortfolio } from '../context/PortfolioContext';

export default function EditHoldingModal({ holding, onClose }) {
  const { updateHoldingById } = usePortfolio();
  const [quantity, setQuantity] = useState('');
  const [avgBuyPrice, setAvgBuyPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (holding) {
      setQuantity(String(holding.quantity));
      setAvgBuyPrice(String(holding.avgBuyPrice));
      setError('');
    }
  }, [holding]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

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
      await updateHoldingById(holding._id, { quantity: qty, avgBuyPrice: price });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update holding');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={!!holding} onClose={onClose} title={holding ? `Edit ${holding.name}` : ''}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-text-dim mb-1.5">Quantity</label>
            <input
              type="number"
              step="any"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm font-mono text-text outline-none focus:border-violet transition-colors"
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
              className="w-full rounded-lg border border-border bg-panel-raised px-3.5 py-2.5 text-sm font-mono text-text outline-none focus:border-violet transition-colors"
            />
          </div>
        </div>

        {error && <p className="text-sm text-coral">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-violet text-base font-medium text-sm py-2.5 hover:bg-violet-dim transition-colors disabled:opacity-50"
        >
          {submitting ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </Modal>
  );
}
