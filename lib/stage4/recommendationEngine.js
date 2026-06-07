const severityWeights = {
  critical: 100,
  high: 75,
  medium: 45,
  low: 20
};

const createRecommendation = ({
  id,
  pillar,
  title,
  why,
  actions,
  impact = 'medium',
  effort = 'medium',
  confidence = 'medium',
  sourceFindings = [],
  targetUrls = [],
  successMetric,
  aiVisibilityAngle = ''
}) => ({
  id,
  pillar,
  title,
  why,
  actions,
  impact,
  effort,
  confidence,
  sourceFindings,
  targetUrls,
  successMetric,
  aiVisibilityAngle,
  priorityScore: computePriorityScore({ impact, effort, confidence, sourceFindings })
});

function computePriorityScore({ impact, effort, confidence, sourceFindings }) {
  const impactWeight = { high: 40, medium: 25, low: 10 }[impact] || 25;
  const effortWeight = { low: 20, medium: 10, high: 0 }[effort] || 10;
  const confidenceWeight = { high: 20, medium: 12, low: 5 }[confidence] || 12;
  const sourceWeight = sourceFindings.reduce((sum, finding) => sum + (severityWeights[finding.severity] || 0), 0);
  return impactWeight + effortWeight + confidenceWeight + sourceWeight;
}

const groupByCategory = findings => findings.reduce((acc, finding) => {
  acc[finding.category] = [...(acc[finding.category] || []), finding];
  return acc;
}, {});

function pickUrls(findingGroups, categories) {
  return categories.flatMap(category => (findingGroups[category] || []).flatMap(item => item.affectedUrls || [])).filter(Boolean).slice(0, 8);
}

function summarizeSubmissionState(submissionHistory) {
  const history = Array.isArray(submissionHistory) ? submissionHistory : [];
  const submittedCount = history.filter(run => run.status === 'submitted').length;
  const manualCount = history.filter(run => run.status === 'needs-manual-completion').length;
  const hasGoogle = history.some(run => run.connectorId === 'google-search-console');
  const hasBing = history.some(run => run.connectorId === 'bing-webmaster-tools');
  const hasIndexNow = history.some(run => run.connectorId === 'indexnow');

  return { submittedCount, manualCount, hasGoogle, hasBing, hasIndexNow };
}

export function generateRecommendations({ audit, submissionHistory = [] }) {
  const findings = Array.isArray(audit?.findings) ? audit.findings : [];
  const summary = audit?.summary || {};
  const grouped = groupByCategory(findings);
  const submissionState = summarizeSubmissionState(submissionHistory);
  const recommendations = [];

  const metadataFindings = [...(grouped.metadata || []), ...(grouped.cannibalization || [])];
  if (metadataFindings.length > 0) {
    recommendations.push(createRecommendation({
      id: 'metadata-rebuild',
      pillar: 'SEO',
      title: 'Rebuild title and meta description coverage on the priority templates',
      why: 'Live page inspection found weak or missing metadata, which directly affects clickthrough potential and search clarity.',
      actions: [
        'Rewrite missing title tags with a distinct search intent for each target page.',
        'Expand weak or missing meta descriptions with clearer value propositions and supporting context.',
        'Document a reusable template pattern for service, editorial, and trust pages.'
      ],
      impact: 'high',
      effort: 'medium',
      confidence: 'high',
      sourceFindings: metadataFindings,
      targetUrls: pickUrls(grouped, ['metadata', 'cannibalization']),
      successMetric: 'Increase title/meta coverage and improve organic CTR on updated pages.',
      aiVisibilityAngle: 'Better metadata improves machine-readable summaries and clearer page purpose for AI retrieval.'
    }));
  }

  const schemaFindings = grouped.schema || [];
  if (schemaFindings.length > 0) {
    recommendations.push(createRecommendation({
      id: 'schema-expansion',
      pillar: 'GEO',
      title: 'Expand structured data and entity markup across sampled pages',
      why: 'The audit found missing schema coverage, which limits search enhancement eligibility and weakens AI citation readiness.',
      actions: [
        'Add Organization schema to site-wide brand pages.',
        'Add Service, Product, Article, FAQ, or Breadcrumb schema based on page type.',
        'Create a schema QA checklist so future pages ship with markup by default.'
      ],
      impact: 'high',
      effort: 'medium',
      confidence: 'high',
      sourceFindings: schemaFindings,
      targetUrls: pickUrls(grouped, ['schema']),
      successMetric: 'Raise sampled schema coverage and improve eligibility for rich results and AI fact extraction.',
      aiVisibilityAngle: 'Structured facts make it easier for AI systems to understand entities, offers, and page relationships.'
    }));
  }

  const trustFindings = grouped.trust || [];
  if (trustFindings.length > 0) {
    recommendations.push(createRecommendation({
      id: 'trust-entity-pages',
      pillar: 'GEO',
      title: 'Strengthen trust and entity pages for both search and AI surfaces',
      why: 'The inventory suggests weak about/contact coverage, which reduces brand trust, entity clarity, and citation confidence.',
      actions: [
        'Create or expand About, Team, Contact, and Support pages.',
        'Add author, organization, and contact details in visible copy and schema.',
        'Link trust pages prominently from primary navigation and core landing pages.'
      ],
      impact: 'high',
      effort: 'medium',
      confidence: 'medium',
      sourceFindings: trustFindings,
      targetUrls: pickUrls(grouped, ['trust']),
      successMetric: 'Improve trust coverage and strengthen branded visibility and lead conversion confidence.',
      aiVisibilityAngle: 'Strong entity pages make brand facts easier for AI systems to verify and cite.'
    }));
  }

  const contentFindings = [...(grouped['content-strategy'] || []), ...(grouped['content-quality'] || []), ...(grouped['content-structure'] || [])];
  if (contentFindings.length > 0) {
    recommendations.push(createRecommendation({
      id: 'topical-authority-pack',
      pillar: 'Content',
      title: 'Build a topical authority pack around the core offer',
      why: 'The audit identified thin editorial depth or weak page copy, which usually limits rankings beyond a few transactional pages.',
      actions: [
        'Create a cluster of FAQs, guides, comparisons, or case studies mapped to the primary goal.',
        'Refresh thin pages with clearer headings, supporting examples, and stronger internal references.',
        'Define one H1 and one main intent per page to reduce overlap.'
      ],
      impact: 'high',
      effort: 'high',
      confidence: 'medium',
      sourceFindings: contentFindings,
      targetUrls: pickUrls(grouped, ['content-strategy', 'content-quality', 'content-structure']),
      successMetric: 'Increase editorial footprint, improve topical depth, and grow non-branded impression coverage.',
      aiVisibilityAngle: 'Deeper supporting content creates more citation candidates and answer-oriented passages.'
    }));
  }

  const canonicalFindings = [...(grouped.canonicalization || []), ...(grouped['technical-seo'] || []), ...(grouped.indexation || [])];
  if (canonicalFindings.length > 0) {
    recommendations.push(createRecommendation({
      id: 'canonical-indexation-hardening',
      pillar: 'Technical SEO',
      title: 'Harden canonical and indexation controls before scaling content',
      why: 'Canonical mismatches, noindex directives, and parameterized URLs can dilute the value of every later content or submission effort.',
      actions: [
        'Standardize canonicals on the production hostname and URL style.',
        'Review all noindex usage and remove unintended exclusions.',
        'Exclude non-indexable parameter URLs from sitemaps and internal crawl paths.'
      ],
      impact: 'high',
      effort: 'medium',
      confidence: 'high',
      sourceFindings: canonicalFindings,
      targetUrls: pickUrls(grouped, ['canonicalization', 'technical-seo', 'indexation']),
      successMetric: 'Reduce crawl waste, improve indexation consistency, and stabilize canonical reporting.',
      aiVisibilityAngle: 'Consistent canonicals prevent fragmented signals and help AI systems resolve the preferred source page.'
    }));
  }

  const depthFindings = grouped['crawl-depth'] || [];
  if (depthFindings.length > 0 || summary.averageDepth > 2.5) {
    recommendations.push(createRecommendation({
      id: 'internal-link-architecture',
      pillar: 'Internal Linking',
      title: 'Reshape internal linking and information architecture around hub pages',
      why: 'Deep paths and weak page discovery often slow crawl efficiency and reduce the visibility of important supporting pages.',
      actions: [
        'Introduce hub pages that link to related services, resources, and conversion pages.',
        'Reduce orphan-like deep pages by pulling them closer to primary navigation or contextual links.',
        'Align breadcrumb and footer links with the main intent clusters.'
      ],
      impact: 'medium',
      effort: 'medium',
      confidence: 'medium',
      sourceFindings: depthFindings,
      targetUrls: pickUrls(grouped, ['crawl-depth']),
      successMetric: 'Lower average crawl depth and improve discovery of key supporting pages.',
      aiVisibilityAngle: 'Clear page relationships help AI systems infer topical hierarchy and supporting context.'
    }));
  }

  if (!submissionState.hasGoogle || !submissionState.hasBing || submissionState.manualCount > 0) {
    recommendations.push(createRecommendation({
      id: 'submission-operations',
      pillar: 'Submission',
      title: 'Complete the search submission loop across Google, Bing, and IndexNow',
      why: 'The app now has Stage 3 workflows, but incomplete connector execution means new and refreshed pages may still wait too long for discovery.',
      actions: [
        'Run or complete Google and Bing sitemap submissions for the canonical property.',
        'Set up IndexNow keys if the stack supports it and notify priority URLs after changes.',
        'Store submission outcomes so crawl and indexation improvements can be compared before and after.'
      ],
      impact: 'medium',
      effort: 'low',
      confidence: 'high',
      sourceFindings: [],
      targetUrls: [],
      successMetric: 'Increase submission coverage and reduce lag between publication and crawl discovery.',
      aiVisibilityAngle: 'Faster indexation makes updated facts and new content available to downstream retrieval systems sooner.'
    }));
  }

  recommendations.sort((left, right) => right.priorityScore - left.priorityScore);

  const roadmap = [
    {
      horizon: 'Now',
      items: recommendations.filter(item => item.priorityScore >= 180).map(item => item.title)
    },
    {
      horizon: 'Next',
      items: recommendations.filter(item => item.priorityScore < 180 && item.priorityScore >= 120).map(item => item.title)
    },
    {
      horizon: 'Later',
      items: recommendations.filter(item => item.priorityScore < 120).map(item => item.title)
    }
  ];

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    summary: {
      recommendationCount: recommendations.length,
      highestPriority: recommendations[0]?.title || 'No recommendations',
      submissionCoverage: submissionState.submittedCount > 0 ? 'active' : 'early',
      sourceIssueCount: findings.length
    },
    roadmap,
    recommendations
  };
}
