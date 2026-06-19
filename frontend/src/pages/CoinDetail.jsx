import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Bell, TrendingUp, TrendingDown } from 'lucide-react';
import { coinsService } from '../services/coinsService';
import PriceChart from '../components/PriceChart';
import AddHoldingModal from '../components/AddHoldingModal';
import AddAlertModal from '../components/AddAlertModal';
import { formatCurrency, formatCompact, formatPercent } from '../utils/format';

export default function CoinDetail() {
  const { coinId } = useParams();
  const navigate = useNavigate();
  const [coin, setCoin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addHoldingOpen, setAddHoldingOpen] = useState(false);
  const [addAlertOpen, setAddAlertOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    coinsService
      .markets([coinId])
      .then((data) => {
        if (!mounted) return;
        if (data.length === 0) {
          setError('Coin not found');
        } else {
          setCoin(data[0]);
        }
      })
      .catch((err) => {
        if (mounted) setError(err.response?.data?.message || 'Could not load coin data');
      })
      .finally(() => mounted && setLoading(false));

    const interval = setInterval(() => {
      coinsService.markets([coinId]).then((data) => {
        if (mounted && data.length > 0) setCoin(data[0]);
      });
    }, 30 * 1000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [coinId]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-5 py-8">
        <div className="h-8 w-40 rounded bg-panel border border-border animate-pulse mb-6" />
        <div className="h-24 rounded-xl bg-panel border border-border animate-pulse mb-6" />
        <div className="h-72 rounded-xl bg-panel border border-border animate-pulse" />
      </div>
    );
  }

  if (error || !coin) {
    return (
      <div className="max-w-5xl mx-auto px-5 py-16 text-center">
        <p className="text-sm text-text-dim mb-4">{error || 'Coin not found'}</p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-violet hover:text-violet-dim font-medium"
        >
          <ArrowLeft size={15} /> Go back
        </button>
      </div>
    );
  }

  const dayPositive = (coin.price_change_percentage_24h ?? 0) >= 0;

  const prefillCoinShape = {
    id: coin.id,
    name: coin.name,
    symbol: coin.symbol,
    large: coin.image,
    thumb: coin.image,
  };

  return (
    <div className="max-w-5xl mx-auto px-5 py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-text-dim hover:text-text mb-6 transition-colors"
      >
        <ArrowLeft size={15} /> Back
      </button>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div className="flex items-center gap-3">
          <img src={coin.image} alt="" className="h-12 w-12 rounded-full" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-semibold text-text">{coin.name}</h1>
              <span className="text-sm font-mono text-text-faint uppercase">{coin.symbol}</span>
            </div>
            <p className="text-xs text-text-faint mt-0.5">
              Rank #{coin.market_cap_rank ?? '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAddAlertOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-panel-raised px-3.5 py-2 text-sm font-medium text-text hover:border-amber/40 hover:text-amber transition-colors"
          >
            <Bell size={15} />
            Set alert
          </button>
          <button
            onClick={() => setAddHoldingOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-violet px-3.5 py-2 text-sm font-medium text-base hover:bg-violet-dim transition-colors"
          >
            <Plus size={15} />
            Add holding
          </button>
        </div>
      </div>

      {/* Price + stats */}
      <div className="rounded-xl border border-border bg-panel px-5 py-5 mb-6">
        <div className="flex items-baseline gap-3 flex-wrap mb-5">
          <span className="font-mono text-3xl font-semibold text-text font-tabular">
            {formatCurrency(coin.current_price)}
          </span>
          <span
            className={`flex items-center gap-1 text-sm font-mono font-medium ${
              dayPositive ? 'text-mint' : 'text-coral'
            }`}
          >
            {dayPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {formatPercent(coin.price_change_percentage_24h)}
            <span className="text-text-faint font-normal">24h</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Stat label="Market cap" value={formatCompact(coin.market_cap)} />
          <Stat label="24h volume" value={formatCompact(coin.total_volume)} />
          <Stat label="24h high" value={formatCurrency(coin.high_24h)} />
          <Stat label="24h low" value={formatCurrency(coin.low_24h)} />
        </div>
      </div>

      <PriceChart coinId={coin.id} positive={dayPositive} />

      <AddHoldingModal open={addHoldingOpen} onClose={() => setAddHoldingOpen(false)} />
      <AddAlertModal
        open={addAlertOpen}
        onClose={() => setAddAlertOpen(false)}
        prefillCoin={prefillCoinShape}
      />
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-xs text-text-faint uppercase tracking-wide mb-1">{label}</p>
      <p className="font-mono text-sm text-text font-tabular">{value}</p>
    </div>
  );
}