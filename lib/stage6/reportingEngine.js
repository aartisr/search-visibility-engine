const asArray = value => Array.isArray(value) ? value : [];

function buildExactMetrics({ audit, snapshot }) {
  const records = asArray(snapshot?.records);
  const exact = {
    audits: records.filter(item => item.stage === 'stage2').length,
    submissions: records.filter(item => item.stage === 'stage3').length,
    recommendations: records.filter(item => item.stage === 'stage4').length,
    distributionPlans: records.filter(item => item.stage === 'stage5').length,
    reports: records.filter(item => item.stage === 'stage6').length,
    monetizationPlans: records.filter(item => item.stage === 'stage7').length
  };

  return [
    {
      label: 'Persisted audits',
      exactValue: exact.audits,
      proof: 'Count of stage2 audit artifacts in persistence',
      evidenceType: 'Exact'
    },
    {
      label: 'Persisted submission runs',
      exactValue: exact.submissions,
      proof: 'Count of stage3 submission artifacts in persistence',
      evidenceType: 'Exact'
    },
    {
      label: 'Persisted recommendation plans',
      exactValue: exact.recommendations,
      proof: 'Count of stage4 recommendation artifacts in persistence',
      evidenceType: 'Exact'
    },
    {
      label: 'Persisted distribution plans',
      exactValue: exact.distributionPlans,
      proof: 'Count of stage5 distribution artifacts in persistence',
      evidenceType: 'Exact'
    },
    {
      label: 'Current audit issue count',
      exactValue: audit?.summary?.issueCount || 0,
      proof: 'Stored from the latest Stage 2 audit artifact',
      evidenceType: 'Exact'
    },
    {
      label: 'Current live page fetches',
      exactValue: audit?.summary?.livePageCount || 0,
      proof: 'Stored from the latest Stage 2 audit artifact',
      evidenceType: 'Exact'
    }
  ];
}

function buildTimelineFromSnapshot(snapshot) {
  return asArray(snapshot?.records)
    .map(record => ({
      id: record.id,
      timestamp: record.createdAt,
      type: record.stage.toUpperCase(),
      title: `${record.stage} ${record.artifactType}`,
      detail: record.proof?.detail || 'Persisted artifact record.',
      attribution: record.sourceMode,
      proof: record.proof?.evidence || []
    }))
    .sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp));
}

function buildChannelEvidence(submissions = [], distributionPlans = [], recommendations = []) {
  return [
    {
      channel: 'Search submissions',
      exactCount: submissions.length,
      basis: 'Exact count of recorded Stage 3 submission artifacts.',
      attributionType: 'Exact app activity'
    },
    {
      channel: 'On-page and GEO planning',
      exactCount: recommendations.length,
      basis: 'Exact count of recorded Stage 4 recommendation artifacts.',
      attributionType: 'Exact app activity'
    },
    {
      channel: 'Distribution planning',
      exactCount: distributionPlans.length,
      basis: 'Exact count of recorded Stage 5 distribution artifacts.',
      attributionType: 'Exact app activity'
    }
  ];
}

export function generateReport({ audit, snapshot, submissions = [], recommendationsReport, distributionPlans = [] }) {
  if (!audit?.summary) {
    throw new Error('A Stage 2 audit is required before generating a Stage 6 report.');
  }

  const normalizedSubmissions = asArray(submissions);
  const normalizedRecommendations = asArray(recommendationsReport?.recommendations);
  const normalizedDistribution = asArray(distributionPlans);

  const metrics = buildExactMetrics({ audit, snapshot });
  const timeline = buildTimelineFromSnapshot(snapshot);
  const channelAttribution = buildChannelEvidence(
    normalizedSubmissions,
    normalizedDistribution,
    normalizedRecommendations
  );

  return {
    ok: true,
    report: {
      reportId: `report_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      generatedAt: new Date().toISOString(),
      projectName: audit.summary.projectName,
      primaryDomain: audit.summary.primaryDomain,
      summary: {
        issueCount: audit.summary.issueCount,
        submissionRuns: normalizedSubmissions.length,
        recommendationCount: normalizedRecommendations.length,
        distributionPlans: normalizedDistribution.length,
        reportMode: 'Exact app activity only. External search, traffic, and revenue metrics are unavailable until live connectors are added.'
      },
      metrics,
      timeline,
      channelAttribution,
      notes: [
        'Every metric shown here is an exact count derived from persisted app artifacts or the latest persisted audit.',
        'No search impressions, clicks, CTR, sessions, conversions, or revenue are shown unless a live external system is connected.',
        'Future GSC, Bing, GA4, CRM, and commerce integrations should populate separate measured metrics instead of replacing these proof-backed activity counts.'
      ]
    }
  };
}
