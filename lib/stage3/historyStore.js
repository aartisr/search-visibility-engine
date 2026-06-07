export const STAGE3_HISTORY_STORAGE_KEY = 'search-visibility-engine-stage3-history-v1';

export const loadSubmissionHistory = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const saved = window.localStorage.getItem(STAGE3_HISTORY_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const saveSubmissionHistory = history => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STAGE3_HISTORY_STORAGE_KEY, JSON.stringify(history, null, 2));
  }
};
