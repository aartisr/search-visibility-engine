export const STAGE7_MONETIZATION_STORAGE_KEY = 'search-visibility-engine-stage7-monetization-history-v1';

export const loadMonetizationHistory = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const saved = window.localStorage.getItem(STAGE7_MONETIZATION_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const saveMonetizationHistory = history => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STAGE7_MONETIZATION_STORAGE_KEY, JSON.stringify(history, null, 2));
  }
};
