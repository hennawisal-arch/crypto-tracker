import { useState, useEffect, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { coinsService } from '../services/coinsService';
import { formatCurrency } from '../utils/format';

const RANGES = [
  { label: '24h', days: 1 },
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '1y', days: 365 },
];

export default function PriceChart({ coinId, positive }) {
  const [activeDays, setActiveDays] = useState(7);
  const [points, setPoints] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    coinsService
      .chart(coinId, activeDays)
      .then((data) => {
        if (!mounted) return;
        const prices = (data.prices || []).map(([timestamp, price]) => ({
          timestamp,
          price,
        }));
        setPoints(prices);
      })
      .catch((err) => {
        if (mounted) setError(err.response?.data?.message || 'Could not load chart data');
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [coinId, activeDays]);

  const color = positive ? '#5eead4' : '#fb7185';

  const dateFormatter = useMemo(() => {
    return (timestamp) => {
      const date = new Date(timestamp);
      if (activeDays <= 1) {
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      }
      if (activeDays <= 30) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    };
  }, [activeDays]);

  return (
    <div className="rounded-xl border border-border bg-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-sm font-semibold text-text">Price chart</h3>
        <div className="flex items-center gap-1">
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => setActiveDays(r.days)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium font-mono transition-colors ${
                activeDays === r.days
                  ? 'bg-panel-raised text-text'
                  : 'text-text-faint hover:text-text-dim'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-lg bg-panel-raised animate-pulse" />
      ) : error ? (
        <div className="h-64 flex items-center justify-center text-sm text-text-faint">{error}</div>
      ) : !points || points.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-text-faint">
          No chart data available
        </div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1b1f29" vertical={false} />
              <XAxis
                dataKey="timestamp"
                tickFormatter={dateFormatter}
                stroke="#5b6270"
                tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={false}
                minTickGap={40}
              />
              <YAxis
                domain={['auto', 'auto']}
                stroke="#5b6270"
                tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v, { decimals: v >= 1 ? 0 : 4 })}
                width={70}
              />
              <Tooltip
                contentStyle={{
                  background: '#181c25',
                  border: '1px solid #232732',
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
                labelFormatter={(timestamp) =>
                  new Date(timestamp).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })
                }
                formatter={(value) => [formatCurrency(value), 'Price']}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={color}
                strokeWidth={1.75}
                fill="url(#priceFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}