export const strategyCatalog = [
  {
    id: 'technical-seo',
    pillar: 'SEO',
    title: 'Technical SEO Engine',
    description: 'Continuously improve crawlability, indexation, canonicals, structured metadata, page quality, and internal link health.',
    tactics: ['crawl audits', 'schema coverage', 'metadata quality', 'mobile and speed checks'],
    difficulty: 'medium',
    impact: 'high'
  },
  {
    id: 'search-submissions',
    pillar: 'Submission',
    title: 'Search Submission Control',
    description: 'Coordinate sitemap delivery, URL submission, IndexNow workflows, and verification tasks across major search ecosystems.',
    tactics: ['sitemap sync', 'IndexNow', 'URL inspection queues', 'submission history'],
    difficulty: 'low',
    impact: 'high'
  },
  {
    id: 'geo-readiness',
    pillar: 'GEO',
    title: 'AI Visibility and GEO',
    description: 'Tune pages for machine-readable facts, answer extraction, entity consistency, and citation readiness in AI surfaces.',
    tactics: ['FAQ patterns', 'entity sheets', 'answer formatting', 'reference pages'],
    difficulty: 'medium',
    impact: 'high'
  },
  {
    id: 'content-clustering',
    pillar: 'Content',
    title: 'Topical Authority Planning',
    description: 'Map keyword clusters, problem spaces, supporting pages, and refresh opportunities into repeatable editorial systems.',
    tactics: ['topic maps', 'brief generation', 'refresh queues', 'internal link plans'],
    difficulty: 'medium',
    impact: 'high'
  },
  {
    id: 'social-distribution',
    pillar: 'Social',
    title: 'Social Distribution Engine',
    description: 'Turn one content asset into platform-specific social narratives with approval workflows and channel logs.',
    tactics: ['platform variants', 'posting cadences', 'creative prompts', 'reach logging'],
    difficulty: 'low',
    impact: 'medium'
  },
  {
    id: 'web2-distribution',
    pillar: 'Distribution',
    title: 'Web 2.0 and Editorial Repurposing',
    description: 'Repurpose content into microsites, update pages, press-style briefs, and community-safe publishing surfaces.',
    tactics: ['microsite kits', 'syndication governance', 'knowledge hubs', 'announcement pages'],
    difficulty: 'medium',
    impact: 'medium'
  },
  {
    id: 'semantic-web',
    pillar: 'Web 3.0',
    title: 'Semantic and Provenance Layer',
    description: 'Model brands and pages as machine-readable entities with strong metadata and provenance support where it matters.',
    tactics: ['schema graphs', 'organization facts', 'author provenance', 'linked references'],
    difficulty: 'medium',
    impact: 'medium'
  },
  {
    id: 'authority-growth',
    pillar: 'Authority',
    title: 'Authority and PR Pipeline',
    description: 'Track mention opportunities, backlinks, partnerships, reviews, and trust-building assets without resorting to spam.',
    tactics: ['partner lists', 'digital PR board', 'review flows', 'mention monitoring'],
    difficulty: 'high',
    impact: 'high'
  },
  {
    id: 'analytics-proof',
    pillar: 'Analytics',
    title: 'Proof of Impact Reporting',
    description: 'Show actions, resulting visibility changes, attributed clicks, and assisted conversions in one clear timeline.',
    tactics: ['before/after views', 'channel attribution', 'change logs', 'executive scorecards'],
    difficulty: 'medium',
    impact: 'high'
  },
  {
    id: 'monetization',
    pillar: 'Revenue',
    title: 'Monetization Playbooks',
    description: 'Pair visibility improvements with lead capture, offer testing, affiliate tracking, and revenue attribution.',
    tactics: ['lead forms', 'CTA experiments', 'affiliate tracking', 'revenue snapshots'],
    difficulty: 'medium',
    impact: 'high'
  }
];

export const channelCatalog = [
  { id: 'google', label: 'Google Search', family: 'Search', note: 'Search Console, structured data, crawl health, topical coverage.' },
  { id: 'bing', label: 'Bing and Yahoo Ecosystem', family: 'Search', note: 'Bing Webmaster Tools plus IndexNow support where applicable.' },
  { id: 'ai', label: 'AI Discovery Surfaces', family: 'GEO', note: 'Citation readiness for ChatGPT, Perplexity, Gemini, and AI overviews.' },
  { id: 'linkedin', label: 'LinkedIn', family: 'Social', note: 'B2B authority posts, executive distribution, company page amplification.' },
  { id: 'x', label: 'X', family: 'Social', note: 'Fast distribution, threads, and campaign pulse updates.' },
  { id: 'youtube', label: 'YouTube', family: 'Social', note: 'Searchable video explainers and long-tail discovery.' },
  { id: 'instagram', label: 'Instagram', family: 'Social', note: 'Short-form brand proof and visual credibility.' },
  { id: 'tiktok', label: 'TikTok', family: 'Social', note: 'Short-form discovery and trend-based demand capture.' },
  { id: 'pinterest', label: 'Pinterest', family: 'Visual Search', note: 'Evergreen visual search for product and lifestyle content.' },
  { id: 'microsites', label: 'Microsites and Hubs', family: 'Distribution', note: 'Campaign-specific landing pages and knowledge centers.' }
];

export const workflowCatalog = [
  {
    id: 'baseline',
    title: 'Baseline Launch Workflow',
    steps: ['connect domain', 'import sitemap', 'run audit', 'approve quick wins', 'submit updates', 'capture baseline']
  },
  {
    id: 'authority',
    title: 'Authority Growth Workflow',
    steps: ['identify trust gaps', 'publish proof assets', 'pitch partners', 'monitor mentions', 'fold wins into pages']
  },
  {
    id: 'campaign',
    title: 'Campaign Visibility Workflow',
    steps: ['build landing page', 'repurpose content', 'queue social variants', 'launch CTA tests', 'measure assisted conversions']
  }
];

export const analyticsProfiles = [
  {
    id: 'momentum',
    title: 'Momentum Program',
    summary: 'Example scorecard for one domain after structured execution.',
    highlights: [
      { label: 'Indexed URLs', value: 482, change: 14 },
      { label: 'Organic Impressions', value: 218400, change: 37 },
      { label: 'Organic Clicks', value: 16120, change: 26 },
      { label: 'Average Position', value: 11.4, change: -18 },
      { label: 'AI Mentions', value: 312, change: 41 },
      { label: 'Attributed Leads', value: 184, change: 29 }
    ],
    channels: [
      { label: 'Search', detail: '61% of total growth driven by refreshed pages and new structured data.' },
      { label: 'AI Discovery', detail: 'Brand mention share increased after entity and FAQ improvements.' },
      { label: 'Social', detail: 'Social repost packages assisted launch-week traffic surges.' }
    ]
  },
  {
    id: 'local-expansion',
    title: 'Local Expansion Program',
    summary: 'Example scorecard for a multi-location visibility rollout.',
    highlights: [
      { label: 'Indexed URLs', value: 1260, change: 22 },
      { label: 'Local Pack Wins', value: 94, change: 18 },
      { label: 'Organic Clicks', value: 28440, change: 19 },
      { label: 'Calls and Form Leads', value: 912, change: 24 },
      { label: 'Directory Consistency', value: 96, change: 31 },
      { label: 'Revenue Influence', value: 148000, change: 17 }
    ],
    channels: [
      { label: 'Local SEO', detail: 'High consistency across brand entities, categories, and location pages.' },
      { label: 'Reviews', detail: 'Review collection and response loops amplified conversion confidence.' },
      { label: 'Owned Media', detail: 'Microsites and local landing pages captured long-tail demand.' }
    ]
  }
];
