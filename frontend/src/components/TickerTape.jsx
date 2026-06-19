import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { coinsService } from '../services/coinsService';
import { formatCurrency, formatPercent } from '../utils/format';

export default function TickerTape() {
  const navigate = useNavigate();
  const [coins, setCoins] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = () => {
      coinsService
        .top(20)
        .then((data) => {
          if (mounted) setCoins(data);
        })
        .catch(() => {});
    };
    load();
    const interval = setInterval(load, 45 * 1000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  if (coins.length === 0) return <div className="h-10 border-b border-border bg-panel" />;

  const renderItems = (keyPrefix) =>
    coins.map((coin) => {
      const positive = coin.price_change_percentage_24h >= 0;
      return (
        <button
          key={`${keyPrefix}-${coin.id}`}
          onClick={() => navigate(`/coin/${coin.id}`)}
          className="flex items-center gap-2 px-5 shrink-0 hover:opacity-75 transition-opacity"
        >
          <img src={coin.image} alt="" className="h-4 w-4 rounded-full" />
          <span className="font-mono text-xs font-medium text-text-dim uppercase">{coin.symbol}</span>
          <span className="font-mono text-xs font-tabular text-text">
            {formatCurrency(coin.current_price)}
          </span>
          <span
            className={`font-mono text-xs font-tabular ${positive ? 'text-mint' : 'text-coral'}`}
          >
            {formatPercent(coin.price_change_percentage_24h)}
          </span>
        </button>
      );
    });

  return (
    <div className="h-10 border-b border-border bg-panel overflow-hidden relative">
      <div className="flex items-center h-full w-max animate-ticker hover:[animation-play-state:paused]">
        {renderItems('a')}
        {renderItems('b')}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-panel to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-panel to-transparent" />
    </div>
  );
}