export const STAGE6_REPORT_STORAGE_KEY = 'search-visibility-engine-stage6-latest-report-v1';

export const loadLatestReport = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(STAGE6_REPORT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const saveLatestReport = report => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STAGE6_REPORT_STORAGE_KEY, JSON.stringify(report, null, 2));
  }
};
