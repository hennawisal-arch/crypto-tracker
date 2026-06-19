import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Bell } from 'lucide-react';
import { coinsService } from '../services/coinsService';
import Sparkline from '../components/Sparkline';
import AddHoldingModal from '../components/AddHoldingModal';
import AddAlertModal from '../components/AddAlertModal';
import { formatCurrency, formatCompact, formatPercent } from '../utils/format';

export default function Markets() {
  const navigate = useNavigate();
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [alertCoin, setAlertCoin] = useState(null);
  const [alertModalOpen, setAlertModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = () => {
      coinsService
        .top(50)
        .then((data) => {
          if (mounted) setCoins(data);
        })
        .finally(() => mounted && setLoading(false));
    };
    load();
    const interval = setInterval(load, 45 * 1000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return coins;
    const q = query.trim().toLowerCase();
    return coins.filter((c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q));
  }, [coins, query]);

  const openAlertFor = (coin) => {
    setAlertCoin({
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      large: coin.image,
    });
    setAlertModalOpen(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Markets</h1>
          <p className="text-sm text-text-dim mt-1">Top 50 coins by market cap, live from CoinGecko</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter coins…"
            className="w-full rounded-lg border border-border bg-panel-raised pl-9 pr-3 py-2 text-sm text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-panel border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-panel overflow-hidden">
          <div className="hidden md:grid grid-cols-[2.2fr_1fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 border-b border-border text-xs font-medium text-text-faint uppercase tracking-wide">
            <span>Coin</span>
            <span className="text-right">Price</span>
            <span className="text-right">24h</span>
            <span className="text-right">Market cap</span>
            <span className="text-right">7d trend</span>
            <span></span>
          </div>

          {filtered.map((coin) => (
            <div
              key={coin.id}
              onClick={() => navigate(`/coin/${coin.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') navigate(`/coin/${coin.id}`);
              }}
              className="grid grid-cols-2 md:grid-cols-[2.2fr_1fr_1fr_1fr_1fr_auto] gap-3 md:gap-4 px-5 py-3.5 border-b border-border-soft last:border-b-0 items-center hover:bg-panel-raised/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 col-span-2 md:col-span-1">
                <span className="text-xs font-mono text-text-faint w-5 shrink-0">{coin.market_cap_rank}</span>
                <img src={coin.image} alt="" className="h-7 w-7 rounded-full" />
                <div>
                  <p className="text-sm font-medium text-text leading-tight">{coin.name}</p>
                  <p className="text-xs text-text-faint uppercase">{coin.symbol}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-mono text-sm text-text font-tabular">{formatCurrency(coin.current_price)}</p>
              </div>

              <div className="text-right">
                <p
                  className={`font-mono text-sm font-tabular ${
                    coin.price_change_percentage_24h >= 0 ? 'text-mint' : 'text-coral'
                  }`}
                >
                  {formatPercent(coin.price_change_percentage_24h)}
                </p>
              </div>

              <div className="text-right hidden md:block">
                <p className="font-mono text-sm text-text-dim font-tabular">
                  {formatCompact(coin.market_cap)}
                </p>
              </div>

              <div className="hidden md:flex justify-end">
                <Sparkline
                  data={coin.sparkline_in_7d?.price}
                  positive={coin.price_change_percentage_7d_in_currency >= 0}
                />
              </div>

              <div className="flex items-center justify-end gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openAlertFor(coin);
                  }}
                  aria-label={`Set price alert for ${coin.name}`}
                  className="p-1.5 rounded-md text-text-faint hover:text-amber hover:bg-amber/10 transition-colors"
                  title="Set price alert"
                >
                  <Bell size={14} />
                </button>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-text-faint">No coins match "{query}"</p>
          )}
        </div>
      )}

      <AddAlertModal
        open={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        prefillCoin={alertCoin}
      />
    </div>
  );
}