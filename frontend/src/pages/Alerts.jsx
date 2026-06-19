import { useState, useMemo } from 'react';
import { Plus, Bell, BellOff, TrendingUp, TrendingDown, Trash2, CheckCircle2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import AddAlertModal from '../components/AddAlertModal';
import { formatCurrency, timeAgo } from '../utils/format';

export default function Alerts() {
  const { alerts, prices, removeAlert, dismissAlert, notifPermission, requestNotificationPermission } =
    usePortfolio();
  const [addOpen, setAddOpen] = useState(false);
  const [filter, setFilter] = useState('active');

  const filtered = useMemo(() => {
    if (filter === 'all') return alerts;
    return alerts.filter((a) => a.status === filter);
  }, [alerts, filter]);

  const counts = useMemo(
    () => ({
      active: alerts.filter((a) => a.status === 'active').length,
      triggered: alerts.filter((a) => a.status === 'triggered').length,
      all: alerts.length,
    }),
    [alerts]
  );

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Price alerts</h1>
          <p className="text-sm text-text-dim mt-1">
            Get notified the moment a coin crosses your target price
          </p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-violet px-3.5 py-2 text-sm font-medium text-base hover:bg-violet-dim transition-colors"
        >
          <Plus size={16} />
          New alert
        </button>
      </div>

      {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-violet/30 bg-violet/10 px-4 py-3 mb-6">
          <div className="flex items-center gap-2.5 text-sm text-text">
            <Bell size={15} className="text-violet shrink-0" />
            <span>Enable browser notifications so you don't have to keep this tab open to find out.</span>
          </div>
          <button
            onClick={requestNotificationPermission}
            className="shrink-0 text-sm font-medium text-violet hover:text-violet-dim"
          >
            Enable
          </button>
        </div>
      )}

      <div className="flex items-center gap-1 mb-5">
        {[
          { key: 'active', label: 'Active', count: counts.active },
          { key: 'triggered', label: 'Triggered', count: counts.triggered },
          { key: 'all', label: 'All', count: counts.all },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filter === tab.key
                ? 'bg-panel-raised text-text'
                : 'text-text-dim hover:text-text hover:bg-panel'
            }`}
          >
            {tab.label}
            <span className="text-xs font-mono text-text-faint">{tab.count}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState filter={filter} onAdd={() => setAddOpen(true)} />
      ) : (
        <div className="space-y-2">
          {filtered.map((alert) => (
            <AlertCard
              key={alert._id}
              alert={alert}
              currentPrice={prices[alert.coinId]?.current_price}
              onDismiss={() => dismissAlert(alert._id)}
              onDelete={() => removeAlert(alert._id)}
            />
          ))}
        </div>
      )}

      <AddAlertModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}

function AlertCard({ alert, currentPrice, onDismiss, onDelete }) {
  const isTriggered = alert.status === 'triggered';
  const isDismissed = alert.status === 'dismissed';
  const Icon = alert.direction === 'above' ? TrendingUp : TrendingDown;
  const dirColor = alert.direction === 'above' ? 'text-mint' : 'text-coral';

  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-xl border px-5 py-4 transition-colors ${
        isTriggered
          ? 'border-mint/30 bg-mint/5'
          : isDismissed
          ? 'border-border bg-panel/50 opacity-60'
          : 'border-border bg-panel'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {alert.image && <img src={alert.image} alt="" className="h-9 w-9 rounded-full shrink-0" />}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-text truncate">{alert.name}</p>
            {isTriggered && (
              <span className="flex items-center gap-1 text-xs font-medium text-mint shrink-0">
                <CheckCircle2 size={12} /> Triggered
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-text-dim mt-0.5">
            <Icon size={12} className={dirColor} />
            <span>
              Goes {alert.direction} {formatCurrency(alert.targetPrice)}
            </span>
            {currentPrice != null && !isTriggered && (
              <span className="text-text-faint">· now {formatCurrency(currentPrice)}</span>
            )}
            {isTriggered && alert.triggeredAt && (
              <span className="text-text-faint">· {timeAgo(alert.triggeredAt)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {!isDismissed && (
          <button
            onClick={onDismiss}
            aria-label="Dismiss alert"
            className="p-1.5 rounded-md text-text-faint hover:text-text hover:bg-panel-raised transition-colors"
            title="Dismiss"
          >
            <BellOff size={14} />
          </button>
        )}
        <button
          onClick={onDelete}
          aria-label="Delete alert"
          className="p-1.5 rounded-md text-text-faint hover:text-coral hover:bg-coral/10 transition-colors"
          title="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function EmptyState({ filter, onAdd }) {
  const message =
    filter === 'triggered'
      ? "No alerts have triggered yet. They'll show up here the moment one does."
      : filter === 'active'
      ? 'No active alerts. Create one to get notified about a price move.'
      : "You haven't created any alerts yet.";

  return (
    <div className="rounded-xl border border-dashed border-border bg-panel/50 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber/10 text-amber mx-auto mb-4">
        <Bell size={22} />
      </span>
      <h3 className="font-display text-base font-semibold text-text mb-1.5">No alerts here</h3>
      <p className="text-sm text-text-dim max-w-xs mx-auto mb-5">{message}</p>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-lg bg-violet px-4 py-2 text-sm font-medium text-base hover:bg-violet-dim transition-colors"
      >
        <Plus size={15} />
        Create an alert
      </button>
    </div>
  );
}
