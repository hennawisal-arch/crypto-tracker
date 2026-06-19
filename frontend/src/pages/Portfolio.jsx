import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Wallet, TrendingUp, TrendingDown, Trash2, Pencil, AlertCircle } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import AddHoldingModal from '../components/AddHoldingModal';
import EditHoldingModal from '../components/EditHoldingModal';
import LiveDot from '../components/LiveDot';
import { formatCurrency, formatPercent, formatQuantity, timeAgo } from '../utils/format';

export default function Portfolio() {
  const navigate = useNavigate();
  const { holdings, prices, loading, error, lastUpdated, removeHolding } = usePortfolio();
  const [addOpen, setAddOpen] = useState(false);
  const [editHolding, setEditHolding] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const rows = useMemo(() => {
    return holdings.map((h) => {
      const market = prices[h.coinId];
      const currentPrice = market?.current_price ?? null;
      const value = currentPrice != null ? currentPrice * h.quantity : null;
      const cost = h.avgBuyPrice * h.quantity;
      const pnl = value != null ? value - cost : null;
      const pnlPercent = cost > 0 && value != null ? ((value - cost) / cost) * 100 : null;
      return { ...h, market, currentPrice, value, cost, pnl, pnlPercent };
    });
  }, [holdings, prices]);

  const totals = useMemo(() => {
    const value = rows.reduce((sum, r) => sum + (r.value ?? 0), 0);
    const cost = rows.reduce((sum, r) => sum + r.cost, 0);
    const pnl = value - cost;
    const pnlPercent = cost > 0 ? (pnl / cost) * 100 : 0;
    return { value, cost, pnl, pnlPercent };
  }, [rows]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await removeHolding(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-panel border border-border animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-panel border border-border animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Portfolio</h1>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-text-faint">
            <LiveDot />
            <span>Live prices · updated {lastUpdated ? timeAgo(lastUpdated) : '—'}</span>
          </div>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-violet px-3.5 py-2 text-sm font-medium text-base hover:bg-violet-dim transition-colors"
        >
          <Plus size={16} />
          Add holding
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-amber/30 bg-amber/10 px-4 py-2.5 mb-6 text-sm text-amber">
          <AlertCircle size={15} />
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <SummaryCard label="Total value" value={formatCurrency(totals.value)} />
        <SummaryCard label="Total cost basis" value={formatCurrency(totals.cost)} />
        <SummaryCard
          label="Total P&L"
          value={formatCurrency(totals.pnl)}
          sub={formatPercent(totals.pnlPercent)}
          positive={totals.pnl >= 0}
        />
      </div>

      {/* Holdings table */}
      {rows.length === 0 ? (
        <EmptyState onAdd={() => setAddOpen(true)} />
      ) : (
        <div className="rounded-xl border border-border bg-panel overflow-hidden">
          <div className="hidden sm:grid grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 border-b border-border text-xs font-medium text-text-faint uppercase tracking-wide">
            <span>Asset</span>
            <span className="text-right">Holdings</span>
            <span className="text-right">Price</span>
            <span className="text-right">Value</span>
            <span className="text-right">P&L</span>
            <span></span>
          </div>

          {rows.map((row) => (
            <HoldingRow
              key={row._id}
              row={row}
              onEdit={() => setEditHolding(row)}
              onDelete={() => handleDelete(row._id)}
              onView={() => navigate(`/coin/${row.coinId}`)}
              deleting={deletingId === row._id}
            />
          ))}
        </div>
      )}

      <AddHoldingModal open={addOpen} onClose={() => setAddOpen(false)} />
      <EditHoldingModal holding={editHolding} onClose={() => setEditHolding(null)} />
    </div>
  );
}

function SummaryCard({ label, value, sub, positive }) {
  return (
    <div className="rounded-xl border border-border bg-panel px-5 py-4">
      <p className="text-xs font-medium text-text-faint uppercase tracking-wide mb-2">{label}</p>
      <p className="font-mono text-2xl font-medium text-text font-tabular">{value}</p>
      {sub && (
        <p className={`text-sm font-mono mt-1 ${positive ? 'text-mint' : 'text-coral'}`}>{sub}</p>
      )}
    </div>
  );
}

function HoldingRow({ row, onEdit, onDelete, onView, deleting }) {
  const positive = (row.pnl ?? 0) >= 0;
  const dayPositive = (row.market?.price_change_percentage_24h ?? 0) >= 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto] gap-3 sm:gap-4 px-5 py-4 border-b border-border-soft last:border-b-0 items-center hover:bg-panel-raised/50 transition-colors">
      <button
        onClick={onView}
        className="flex items-center gap-2.5 col-span-2 sm:col-span-1 text-left hover:opacity-80 transition-opacity"
      >
        {row.image && <img src={row.image} alt="" className="h-8 w-8 rounded-full" />}
        <div>
          <p className="text-sm font-medium text-text leading-tight">{row.name}</p>
          <p className="text-xs text-text-faint uppercase">{row.symbol}</p>
        </div>
      </button>

      <div className="text-right sm:text-right">
        <p className="font-mono text-sm text-text font-tabular">{formatQuantity(row.quantity)}</p>
        <p className="text-xs text-text-faint font-mono">@ {formatCurrency(row.avgBuyPrice)}</p>
      </div>

      <div className="text-right">
        <p className="font-mono text-sm text-text font-tabular">
          {row.currentPrice != null ? formatCurrency(row.currentPrice) : '—'}
        </p>
        {row.market && (
          <p className={`text-xs font-mono ${dayPositive ? 'text-mint' : 'text-coral'}`}>
            {formatPercent(row.market.price_change_percentage_24h)}
          </p>
        )}
      </div>

      <div className="text-right">
        <p className="font-mono text-sm text-text font-tabular">
          {row.value != null ? formatCurrency(row.value) : '—'}
        </p>
      </div>

      <div className="text-right flex items-center justify-end gap-1">
        {row.pnl != null && (positive ? <TrendingUp size={13} className="text-mint" /> : <TrendingDown size={13} className="text-coral" />)}
        <div>
          <p className={`font-mono text-sm font-tabular ${positive ? 'text-mint' : 'text-coral'}`}>
            {row.pnl != null ? formatCurrency(row.pnl) : '—'}
          </p>
          {row.pnlPercent != null && (
            <p className={`text-xs font-mono ${positive ? 'text-mint' : 'text-coral'}`}>
              {formatPercent(row.pnlPercent)}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 col-span-2 sm:col-span-1">
        <button
          onClick={onEdit}
          aria-label={`Edit ${row.name} holding`}
          className="p-1.5 rounded-md text-text-faint hover:text-violet hover:bg-violet/10 transition-colors"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={onDelete}
          disabled={deleting}
          aria-label={`Remove ${row.name} holding`}
          className="p-1.5 rounded-md text-text-faint hover:text-coral hover:bg-coral/10 transition-colors disabled:opacity-50"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-panel/50 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet/10 text-violet mx-auto mb-4">
        <Wallet size={22} />
      </span>
      <h3 className="font-display text-base font-semibold text-text mb-1.5">No holdings yet</h3>
      <p className="text-sm text-text-dim max-w-xs mx-auto mb-5">
        Add the coins you own and we'll track their live value and your profit or loss automatically.
      </p>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-lg bg-violet px-4 py-2 text-sm font-medium text-base hover:bg-violet-dim transition-colors"
      >
        <Plus size={15} />
        Add your first holding
      </button>
    </div>
  );
}