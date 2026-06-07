const asArray = value => Array.isArray(value) ? value : [];

const latest = items => {
  const list = asArray(items);
  return list.length > 0 ? list[0] : null;
};

function recordPayload(record) {
  return record?.payload || null;
}

function stageRecords(snapshot, stage) {
  return asArray(snapshot?.records).filter(record => record.stage === stage);
}

export function buildHeadlessSnapshot(payload) {
  const snapshot = payload?.snapshot || null;
  const latestAudit = recordPayload(snapshot?.latest?.stage2);
  const latestRecommendations = recordPayload(snapshot?.latest?.stage4);
  const latestReport = recordPayload(snapshot?.latest?.stage6);
  const latestMonetization = recordPayload(snapshot?.latest?.stage7);

  const audit = payload?.audit || latestAudit || null;
  const recommendationsReport = payload?.recommendationsReport || latestRecommendations || null;
  const distributionPlans = payload?.distributionPlans?.length
    ? asArray(payload?.distributionPlans)
    : stageRecords(snapshot, 'stage5').map(recordPayload).filter(Boolean);
  const submissions = payload?.submissions?.length
    ? asArray(payload?.submissions)
    : stageRecords(snapshot, 'stage3').map(recordPayload).filter(Boolean);
  const report = payload?.report || latestReport || null;
  const monetizationPlans = payload?.monetizationPlans?.length
    ? asArray(payload?.monetizationPlans)
    : latestMonetization ? [latestMonetization] : [];

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    capabilities: {
      stage2Audit: Boolean(audit?.summary),
      stage3Submissions: submissions.length > 0,
      stage4Recommendations: Boolean(recommendationsReport?.recommendations?.length),
      stage5Distribution: distributionPlans.length > 0,
      stage6Reporting: Boolean(report?.metrics?.length),
      stage7Monetization: monetizationPlans.length > 0
    },
    summary: {
      projectName: audit?.summary?.projectName || report?.projectName || latest(monetizationPlans)?.projectName || 'Unknown project',
      primaryDomain: audit?.summary?.primaryDomain || report?.primaryDomain || latest(monetizationPlans)?.primaryDomain || '',
      issueCount: audit?.summary?.issueCount || 0,
      recommendationCount: recommendationsReport?.summary?.recommendationCount || 0,
      submissionRuns: submissions.length,
      distributionPlans: distributionPlans.length,
      reportMetrics: report?.metrics?.length || 0,
      monetizationScenarioType: latest(monetizationPlans)?.summary?.scenarioType || 'No scenario generated yet'
    },
    widgets: [
      {
        id: 'audit-overview',
        title: 'Audit overview',
        data: audit?.summary || null
      },
      {
        id: 'recommendation-overview',
        title: 'Recommendation overview',
        data: recommendationsReport?.summary || null
      },
      {
        id: 'report-overview',
        title: 'Reporting overview',
        data: report?.summary || null
      },
      {
        id: 'revenue-overview',
        title: 'Monetization overview',
        data: latest(monetizationPlans)?.summary || null
      }
    ],
    latestArtifacts: {
      snapshotRecordCount: asArray(snapshot?.records).length,
      lastSubmission: latest(submissions),
      lastDistributionPlan: latest(distributionPlans),
      lastMonetizationPlan: latest(monetizationPlans)
    },
    notes: [
      'This snapshot reports exact persisted app activity where available.',
      'It does not claim external search, traffic, conversion, or revenue statistics unless those systems are connected and persisted as measured artifacts.'
    ]
  };
}
