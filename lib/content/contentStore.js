import defaultContent from './defaultContent.json';
import { normalizeContent } from './contentModel';

const STORAGE_KEY = 'search-visibility-engine-content-v2';

export const getDefaultContent = () => normalizeContent(structuredClone(defaultContent));

export const loadContent = () => {
  if (typeof window === 'undefined') {
    return getDefaultContent();
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return getDefaultContent();
  }

  try {
    return normalizeContent(JSON.parse(saved));
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return getDefaultContent();
  }
};

export const saveContent = content => {
  const normalized = normalizeContent(content);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized, null, 2));
  }
  return normalized;
};

export const resetContent = () => {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return getDefaultContent();
};

export const downloadJson = content => {
  if (typeof window === 'undefined') {
    return;
  }

  const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'search-visibility-engine-content.json';
  link.click();
  URL.revokeObjectURL(url);
};
