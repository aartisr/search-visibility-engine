export const formatNumber = value => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '0';
  }

  return new Intl.NumberFormat('en-US').format(value);
};

export const formatPercent = value => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '0%';
  }

  return `${value > 0 ? '+' : ''}${value}%`;
};

export const splitCsv = value => String(value || '')
  .split(',')
  .map(entry => entry.trim())
  .filter(Boolean);
