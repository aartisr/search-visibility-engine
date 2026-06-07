const asArray = value => Array.isArray(value) ? value : [];

const createPlanId = () => `money_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

function inferBusinessModel(project = {}, recommendations = []) {
  const goal = String(project.primaryGoal || '').toLowerCase();
  const businessType = String(project.businessType || '').toLowerCase();

  if (goal.includes('lead') || businessType.includes('service') || businessType.includes('agency') || businessType.includes('consult')) {
    return 'lead-generation';
  }

  if (goal.includes('sale') || businessType.includes('commerce') || businessType.includes('product')) {
    return 'product-sales';
  }

  if (recommendations.some(item => item.pillar === 'Revenue')) {
    return 'mixed-revenue';
  }

  return 'lead-generation';
}

function buildOffers(model, recommendations) {
  const coreTheme = recommendations[0]?.title || 'Visibility improvement plan';

  if (model === 'product-sales') {
    return [
      {
        id: 'offer-primary',
        title: 'Primary product landing offer',
        type: 'direct-sale',
        summary: `Turn ${coreTheme} into a product-led landing page with clearer purchase intent.`,
        cta: 'Buy now',
        targetMetric: 'Purchase conversion rate'
      },
      {
        id: 'offer-bundle',
        title: 'Bundle or upsell offer',
        type: 'average-order-value',
        summary: 'Package complementary products or premium add-ons around the highest-intent traffic pages.',
        cta: 'Upgrade order',
        targetMetric: 'Average order value'
      }
    ];
  }

  return [
    {
      id: 'offer-primary',
      title: 'Primary consultation or demo offer',
      type: 'lead-generation',
      summary: `Turn ${coreTheme} into a high-intent booking or consultation CTA.`,
      cta: 'Book a strategy call',
      targetMetric: 'Qualified lead rate'
    },
    {
      id: 'offer-secondary',
      title: 'Lead magnet and nurture offer',
      type: 'email-capture',
      summary: 'Create a downloadable asset or benchmark checklist tied to the search pain point.',
      cta: 'Get the guide',
      targetMetric: 'Email capture rate'
    }
  ];
}

function buildExperiments(model, offers, distributionPlans) {
  const distributionCount = asArray(distributionPlans).length;
  const primaryOffer = offers[0];

  return [
    {
      id: 'cta-test',
      name: 'Primary CTA framing test',
      hypothesis: `Changing the primary CTA around "${primaryOffer.title}" may improve ${primaryOffer.targetMetric}.`,
      variants: ['Outcome-led CTA', 'Proof-led CTA', 'Urgency-led CTA'],
      successMetric: primaryOffer.targetMetric,
      trafficSource: distributionCount > 0 ? 'distribution + organic landing pages' : 'organic landing pages',
      status: 'planned'
    },
    {
      id: 'proof-test',
      name: 'Trust signal placement test',
      hypothesis: 'Moving proof, case-study, or authority elements closer to the first CTA may raise conversion intent.',
      variants: ['Proof above CTA', 'Proof below CTA'],
      successMetric: model === 'product-sales' ? 'Add-to-cart rate' : 'Lead form completion rate',
      trafficSource: 'core commercial pages',
      status: 'planned'
    }
  ];
}

function buildRevenueScenario(model, report) {
  const exactIssueCount = report?.summary?.issueCount || 0;
  const exactSubmissionRuns = report?.summary?.submissionRuns || 0;
  const exactRecommendationCount = report?.summary?.recommendationCount || 0;
  const exactDistributionPlans = report?.summary?.distributionPlans || 0;

  const scenarioTrafficBand = model === 'product-sales' ? 'Medium' : 'Low-to-medium';
  const scenarioConversionBand = model === 'product-sales' ? 'Low' : 'Medium';

  return {
    scenarioType: 'Planning scenario only',
    scenarioTrafficBand,
    scenarioConversionBand,
    assumptions: [
      `Uses exact audit issue count of ${exactIssueCount}.`,
      `Uses exact submission run count of ${exactSubmissionRuns}.`,
      `Uses exact recommendation count of ${exactRecommendationCount}.`,
      `Uses exact distribution plan count of ${exactDistributionPlans}.`,
      'No revenue, conversion, or visitor values are treated as measured facts until analytics, CRM, or commerce systems are connected.'
    ]
  };
}

function buildFunnelScenario() {
  return [
    { stage: 'Visitors', count: 'Not measured yet' },
    { stage: 'Engaged visitors', count: 'Not measured yet' },
    { stage: 'Leads', count: 'Not measured yet' },
    { stage: 'Qualified opportunities', count: 'Not measured yet' },
    { stage: 'Customers', count: 'Not measured yet' }
  ];
}

export function generateMonetizationPlan({ audit, recommendationsReport, distributionPlans = [], report }) {
  if (!audit?.summary) {
    throw new Error('A Stage 2 audit is required before generating monetization planning.');
  }

  const recommendations = asArray(recommendationsReport?.recommendations);
  const distribution = asArray(distributionPlans);
  const project = audit.project || {};
  const model = inferBusinessModel(project, recommendations);
  const offers = buildOffers(model, recommendations);
  const experiments = buildExperiments(model, offers, distribution);
  const revenueScenario = buildRevenueScenario(model, report);
  const funnel = buildFunnelScenario();

  return {
    ok: true,
    plan: {
      planId: createPlanId(),
      generatedAt: new Date().toISOString(),
      projectName: audit.summary.projectName,
      primaryDomain: audit.summary.primaryDomain,
      monetizationModel: model,
      offers,
      experiments,
      revenueScenario,
      funnel,
      summary: {
        offerCount: offers.length,
        experimentCount: experiments.length,
        scenarioType: revenueScenario.scenarioType,
        exactReportingBacked: true
      }
    }
  };
}
