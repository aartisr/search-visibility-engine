const createPlanId = () => `dist_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const topRecommendations = recommendations => Array.isArray(recommendations) ? recommendations.slice(0, 4) : [];

const titleFromGoal = goal => {
  const trimmed = String(goal || '').trim();
  return trimmed || 'Visibility acceleration campaign';
};

const channelBlueprints = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    format: 'authority posts',
    cadence: '2 posts per week',
    audience: 'buyers, founders, and operators'
  },
  {
    id: 'x',
    label: 'X',
    format: 'threads and fast takes',
    cadence: '3 posts per week',
    audience: 'search-savvy operators and community followers'
  },
  {
    id: 'youtube',
    label: 'YouTube',
    format: 'explainer video or narrated walkthrough',
    cadence: '1 video per campaign',
    audience: 'searchers comparing approaches in depth'
  },
  {
    id: 'microsite',
    label: 'Microsite and landing pages',
    format: 'campaign landing page and resource hub',
    cadence: '1 focused landing page',
    audience: 'high-intent visitors from search and outbound promotion'
  },
  {
    id: 'email',
    label: 'Email and newsletter',
    format: 'campaign digest and proof update',
    cadence: '1 to 2 sends per campaign',
    audience: 'existing leads, partners, and warm prospects'
  }
];

function createChannelPlans({ projectName, primaryGoal, recommendations }) {
  const top = topRecommendations(recommendations);
  const priorityThemes = top.map(item => item.title);
  const firstTheme = priorityThemes[0] || 'Core visibility improvements';

  return channelBlueprints.map(channel => ({
    id: channel.id,
    label: channel.label,
    format: channel.format,
    cadence: channel.cadence,
    audience: channel.audience,
    angle: `${firstTheme} framed for ${channel.audience}.`,
    contentHooks: top.map(item => `${item.pillar}: ${item.title}`),
    cta: `Drive the audience toward ${primaryGoal || 'the primary conversion page'}.`,
    status: 'planned'
  }));
}

function createContentQueue({ recommendations, primaryDomain }) {
  const top = topRecommendations(recommendations);
  const queue = [];

  top.forEach((item, index) => {
    queue.push({
      id: `asset-${index + 1}`,
      title: `${item.pillar} proof asset`,
      type: 'core-asset',
      summary: item.why,
      sourceRecommendation: item.title,
      targetRoute: primaryDomain,
      distributionUse: 'Used as the main source asset for distribution variants.',
      status: 'planned'
    });

    queue.push({
      id: `social-${index + 1}`,
      title: `${item.pillar} social repurpose set`,
      type: 'social-pack',
      summary: `Turn "${item.title}" into short-form posts, hooks, and proof snippets.`,
      sourceRecommendation: item.title,
      targetRoute: primaryDomain,
      distributionUse: 'Publish across social channels and point back to the source asset.',
      status: 'planned'
    });
  });

  queue.push({
    id: 'landing-page',
    title: 'Campaign landing page refresh',
    type: 'landing-page',
    summary: 'Publish a focused landing page that bundles the strongest trust, schema, and conversion changes.',
    sourceRecommendation: top[0]?.title || 'Core visibility improvements',
    targetRoute: primaryDomain,
    distributionUse: 'Acts as the conversion destination for search, social, and newsletter pushes.',
    status: 'planned'
  });

  return queue;
}

function createExecutionLog(channelPlans) {
  return channelPlans.map((channel, index) => ({
    id: `log-${channel.id}`,
    channel: channel.label,
    step: index === 0 ? 'Draft first message set' : 'Queued for planning',
    owner: index === 0 ? 'content strategist' : 'growth operator',
    status: index === 0 ? 'ready' : 'planned'
  }));
}

export function generateDistributionPlan({ audit, recommendations, submissionHistory = [], campaignName }) {
  const summary = audit?.summary || {};
  const project = audit?.project || {};
  const selectedCampaignName = String(campaignName || '').trim() || titleFromGoal(project.primaryGoal);
  const channelPlans = createChannelPlans({
    projectName: summary.projectName,
    primaryGoal: project.primaryGoal,
    recommendations: recommendations?.recommendations || []
  });
  const contentQueue = createContentQueue({
    recommendations: recommendations?.recommendations || [],
    primaryDomain: summary.primaryDomain || project.primaryDomain || ''
  });
  const executionLog = createExecutionLog(channelPlans);

  const plan = {
    planId: createPlanId(),
    generatedAt: new Date().toISOString(),
    campaignName: selectedCampaignName,
    projectName: summary.projectName || project.projectName || 'Untitled project',
    primaryDomain: summary.primaryDomain || project.primaryDomain || '',
    channelPlans,
    contentQueue,
    executionLog,
    summary: {
      plannedChannels: channelPlans.length,
      queuedAssets: contentQueue.length,
      sourceRecommendations: recommendations?.summary?.recommendationCount || 0,
      submissionRunsReferenced: Array.isArray(submissionHistory) ? submissionHistory.length : 0
    }
  };

  return {
    ok: true,
    plan
  };
}
