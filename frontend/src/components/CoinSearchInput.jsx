import { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { coinsService } from '../services/coinsService';

export default function CoinSearchInput({ onSelect, selectedCoin, placeholder = 'Search for a coin…' }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timeout = setTimeout(() => {
      coinsService
        .search(query.trim())
        .then((data) => setResults(data))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (coin) => {
    onSelect(coin);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  if (selectedCoin) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-panel-raised px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <img src={selectedCoin.thumb || selectedCoin.image} alt="" className="h-6 w-6 rounded-full" />
          <div>
            <p className="text-sm font-medium text-text leading-tight">{selectedCoin.name}</p>
            <p className="text-xs text-text-faint uppercase">{selectedCoin.symbol}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="text-xs font-medium text-violet hover:text-violet-dim"
        >
          Change
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-border bg-panel-raised pl-9 pr-9 py-2.5 text-sm text-text placeholder:text-text-faint outline-none focus:border-violet transition-colors"
        />
        {loading && (
          <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-faint animate-spin" />
        )}
      </div>

      {open && query.trim() && (
        <div className="absolute z-20 mt-1.5 w-full max-h-64 overflow-y-auto rounded-lg border border-border bg-panel-raised shadow-2xl shadow-black/40">
          {results.length === 0 && !loading && (
            <p className="px-3.5 py-3 text-sm text-text-faint">No coins found for "{query}"</p>
          )}
          {results.map((coin) => (
            <button
              key={coin.id}
              type="button"
              onClick={() => handleSelect(coin)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-panel text-left transition-colors"
            >
              <img src={coin.thumb} alt="" className="h-6 w-6 rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium text-text leading-tight">{coin.name}</p>
                <p className="text-xs text-text-faint uppercase">{coin.symbol}</p>
              </div>
              {coin.market_cap_rank && (
                <span className="text-xs font-mono text-text-faint">#{coin.market_cap_rank}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
