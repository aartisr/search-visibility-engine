export const STAGE2_AUDIT_STORAGE_KEY = 'search-visibility-engine-stage2-latest-audit-v1';

export const loadLatestAudit = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(STAGE2_AUDIT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const saveLatestAudit = audit => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STAGE2_AUDIT_STORAGE_KEY, JSON.stringify(audit, null, 2));
  }
};
