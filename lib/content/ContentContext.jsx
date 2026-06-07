'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadContent, resetContent, saveContent } from './contentStore';

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(() => loadContent());
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    let ignore = false;

    async function hydrateContent() {
      try {
        const response = await fetch('/api/content', { cache: 'no-store' });
        const result = await response.json();

        if (!ignore && response.ok && result.ok) {
          const normalized = saveContent(result.content);
          setContent(normalized);
          setStatus('synced');
        }
      } catch {
        if (!ignore) {
          setStatus('local-fallback');
        }
      }
    }

    hydrateContent();

    return () => {
      ignore = true;
    };
  }, []);

  const value = useMemo(() => ({
    content,
    status,
    async save(nextContent) {
      const normalized = saveContent(nextContent);
      setContent(normalized);
      setStatus('saving');

      try {
        const response = await fetch('/api/content', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ content: normalized })
        });
        const result = await response.json();

        if (!response.ok || !result.ok) {
          throw new Error(result.error || 'Could not save content.');
        }

        const saved = saveContent(result.content);
        setContent(saved);
        setStatus('synced');
        return saved;
      } catch {
        setStatus('local-fallback');
      }

      return normalized;
    },
    reset() {
      const resetValue = resetContent();
      setContent(resetValue);
      return resetValue;
    }
  }), [content, status]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const value = useContext(ContentContext);
  if (!value) {
    throw new Error('useContent must be used within ContentProvider.');
  }

  return value;
}
