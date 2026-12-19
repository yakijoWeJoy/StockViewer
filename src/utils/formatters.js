const ilsFormatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

const ilsPreciseFormatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const clean = (value) => (Number.isFinite(value) ? value : 0);

// Shekels, rounded to whole shekels: "‏100,000 ₪"
export const formatILS = (value, { precise = false, signed = false } = {}) => {
  const v = clean(value);
  // Drop the hidden direction marks Intl adds, so the text also reads right inside <Num>
  const text = (precise ? ilsPreciseFormatter : ilsFormatter).format(Math.abs(v)).replace(/[\u200e\u200f]/g, '');
  if (signed) return `${v >= 0 ? '+' : '-'}${text}`;
  return v < 0 ? `-${text}` : text;
};

// Dollars with cents: "$123.45"
export const formatUSD = (value) => usdFormatter.format(clean(value));

// Kept for older callers
export const formatCurrency = (value) => formatILS(value, { precise: true });

export const formatNumber = (value, decimals = 0) => {
  return new Intl.NumberFormat('he-IL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(clean(value));
};

export const formatPercent = (value, decimals = 2) => {
  const v = clean(value);
  return `${v >= 0 ? '+' : ''}${v.toFixed(decimals)}%`;
};

export const formatDate = (timestamp, format = 'short') => {
  const date = new Date(timestamp);

  if (format === 'short') {
    return date.toLocaleDateString('he-IL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  if (format === 'long') {
    return date.toLocaleString('he-IL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  return date.toISOString();
};

export const formatCompactNumber = (value) => {
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)} מיליארד`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)} מיליון`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)} אלף`;
  return value.toString();
};
