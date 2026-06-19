export const formatCurrency = (value, { decimals } = {}) => {
  if (value == null || Number.isNaN(value)) return '—';
  const abs = Math.abs(value);
  let d = decimals;
  if (d == null) {
    d = abs >= 1 ? 2 : abs >= 0.01 ? 4 : 6;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(value);
};

export const formatCompact = (value) => {
  if (value == null || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatPercent = (value, { withSign = true } = {}) => {
  if (value == null || Number.isNaN(value)) return '—';
  const sign = withSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
};

export const formatQuantity = (value) => {
  if (value == null || Number.isNaN(value)) return '—';
  const abs = Math.abs(value);
  const d = abs >= 1 ? 4 : 8;
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: d,
  }).format(value);
};

export const timeAgo = (date) => {
  if (!date) return '';
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
};
