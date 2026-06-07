'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { loadLatestAudit } from '@/lib/stage2/auditStore';

async function fetchProjectSnapshot(projectKey) {
  const response = await fetch(`/api/persistence/project?projectKey=${encodeURIComponent(projectKey)}`, {
    cache: 'no-store'
  });
  const result = await response.json();

  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Could not load project snapshot.');
  }

  return result.snapshot;
}

function getProjectKeyFromUrl() {
  if (typeof window === 'undefined') {
    return '';
  }

  const params = new URLSearchParams(window.location.search);
  return params.get('projectKey') || '';
}

export function useProjectSnapshot(explicitProjectKey) {
  const projectKey = useMemo(() => {
    const latestAudit = loadLatestAudit();
    return explicitProjectKey || getProjectKeyFromUrl() || latestAudit?.projectKey || '';
  }, [explicitProjectKey]);

  const query = useQuery({
    queryKey: ['project-snapshot', projectKey],
    queryFn: () => fetchProjectSnapshot(projectKey),
    enabled: Boolean(projectKey),
    staleTime: 15_000
  });

  return {
    projectKey,
    snapshot: query.data || null,
    isLoading: query.isLoading,
    error: query.error
  };
}
