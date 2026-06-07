export const stageBlueprints = [
  {
    id: 'stage2',
    label: 'Audit foundation',
    href: '/workspace',
    completionLabel: 'Audit complete',
    pendingLabel: 'Run first audit',
    description: 'Import a domain, crawl a live page sample, and establish the baseline issue inventory.',
    evidenceMode: 'Exact internal evidence'
  },
  {
    id: 'stage3',
    label: 'Submission operations',
    href: '/submissions',
    completionLabel: 'Submission logged',
    pendingLabel: 'Prepare or send submissions',
    description: 'Route sitemap and URL notifications through governed connector workflows.',
    evidenceMode: 'Exact internal evidence or provider HTTP proof'
  },
  {
    id: 'stage4',
    label: 'Recommendation engine',
    href: '/recommendations',
    completionLabel: 'Recommendations generated',
    pendingLabel: 'Generate recommendations',
    description: 'Turn audit and submission evidence into prioritized next actions.',
    evidenceMode: 'Derived from exact internal evidence'
  },
  {
    id: 'stage5',
    label: 'Distribution planning',
    href: '/distribution',
    completionLabel: 'Distribution plan saved',
    pendingLabel: 'Create a distribution plan',
    description: 'Translate search priorities into channel campaigns and repurposing queues.',
    evidenceMode: 'Derived from exact internal evidence'
  },
  {
    id: 'stage6',
    label: 'Proof-first reporting',
    href: '/reporting',
    completionLabel: 'Report generated',
    pendingLabel: 'Generate a report',
    description: 'Summarize exact persisted app activity without overstating external performance.',
    evidenceMode: 'Exact internal evidence only'
  },
  {
    id: 'stage7',
    label: 'Monetization scenarios',
    href: '/monetization-workspace',
    completionLabel: 'Scenario saved',
    pendingLabel: 'Create monetization scenarios',
    description: 'Connect visibility work to offers and experiments without pretending revenue is measured.',
    evidenceMode: 'Scenario only, not measured'
  },
  {
    id: 'stage8',
    label: 'Embed and headless',
    href: '/embed/overview',
    completionLabel: 'Embed available',
    pendingLabel: 'Use embedded surfaces',
    description: 'Expose command-center intelligence through reusable APIs, SDK helpers, and reduced-chrome views.',
    evidenceMode: 'Interface layer'
  }
];
