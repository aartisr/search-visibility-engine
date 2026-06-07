export const STAGE5_DISTRIBUTION_STORAGE_KEY = 'search-visibility-engine-stage5-distribution-history-v1';

export const loadDistributionHistory = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const saved = window.localStorage.getItem(STAGE5_DISTRIBUTION_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const saveDistributionHistory = history => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STAGE5_DISTRIBUTION_STORAGE_KEY, JSON.stringify(history, null, 2));
  }
};
