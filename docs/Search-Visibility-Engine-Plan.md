# Search Visibility Engine Plan

## 1. Executive Summary

This document proposes a new standalone application, tentatively named `search-visibility-engine`, to be created as a sibling project alongside `pcss-robotics`.

The product goal is to maximize legitimate search visibility and digital publicity for one or more URLs or domains through a unified operational platform that combines:

- Technical SEO
- Generative Engine Optimization (GEO) / AI discoverability
- Search engine submission workflows
- Content distribution
- Social publishing
- authority-building workflows
- analytics and attribution
- monetization support
- editable UI and landing pages via Puck editor

Important reality check:

- No system can honestly guarantee a website will become `#1` for competitive search queries.
- Search rankings are controlled by search engines and influenced by competition, authority, content quality, brand trust, technical quality, and user behavior.
- The application should therefore optimize for:
  - maximum discoverability
  - indexability
  - technical correctness
  - distribution velocity
  - content quality
  - authority growth
  - conversion visibility
  - measurable impact

This product should not be built as a “black hat ranking manipulator.” It should be built as a highly maintainable growth operating system with compliance-aware automation.

## 2. Product Vision

Build a plug-and-play visibility platform that can:

- operate standalone as its own web application
- be embedded into another application as a module or package
- onboard any website or URL set quickly
- generate and execute repeatable visibility workflows
- support multiple sites, brands, and campaigns
- expose editable user-facing pages via Puck editor
- prove impact with metrics, reports, and attribution

## 3. Core Product Goals

### 3.1 Visibility Goals

- Improve indexation coverage
- Improve technical crawlability
- Improve structured-data coverage
- Improve content freshness and internal linking
- Improve off-platform distribution consistency
- Increase brand/entity mentions across channels
- Increase clicks, impressions, sessions, conversions, and attributed revenue

### 3.2 Product Goals

- Generic for any domain or vertical
- Low-friction onboarding
- Highly modular architecture
- Safe defaults and maintainable extension points
- Multi-tenant ready
- API-first with optional UI shell
- Easy to integrate into another SaaS product

### 3.3 Business Goals

- sell as SaaS
- sell as agency/internal ops tool
- offer usage-tiered plans
- monetize premium automations, reports, connectors, and managed services

## 4. Non-Goals

- Guaranteeing `#1` rankings
- Creating spam networks or automated low-quality link schemes
- Mass-producing deceptive pages
- Submitting to fake directories or low-value engines purely for vanity counts

## 5. Product Positioning

The application should sit at the intersection of:

- SEO platform
- AI visibility / GEO platform
- publishing orchestration system
- analytics attribution dashboard
- growth automation engine

## 6. High-Level Capability Areas

### 6.1 Website Intake and Audit

- Domain onboarding
- URL import
- sitemap import
- robots.txt inspection
- technical SEO baseline scan
- structured-data scan
- metadata scan
- performance scan
- internal-link scan
- canonical/hreflang scan
- content-gap inventory

### 6.2 Search Engine Submission and Indexation

- Google Search Console integration
- Bing Webmaster Tools integration
- sitemap generation and submission
- URL submission workflows where supported
- IndexNow support where applicable
- submission status tracking

### 6.3 Technical SEO Engine

- title/meta recommendations
- canonical strategy checks
- robots rules review
- sitemap health
- schema markup suggestions
- image alt coverage
- page speed recommendations
- mobile usability checks
- duplicate-content detection
- orphan-page detection

### 6.4 GEO / AI Discoverability Engine

- structured answer content optimization
- FAQ / HowTo / Organization / Product / Article schema recommendations
- entity consistency checks
- brand fact sheet generation
- AI-friendly content summaries
- passage extraction optimization
- LLM citation readiness checks
- source/reference page recommendations

### 6.5 Content Strategy Engine

- keyword/topic clustering
- intent mapping
- page brief generation
- content refresh recommendations
- internal linking plans
- FAQ generation
- long-tail opportunity maps
- topical authority planning

### 6.6 Distribution Engine

- social publishing workflows
- Web 2.0-style content repurposing workflows
- knowledge-base publication workflows
- feed generation
- campaign landing-page publishing
- press/update page creation
- profile consistency workflows

### 6.7 Reputation and Authority Engine

- citation consistency tracking
- mention monitoring
- backlink opportunity tracking
- partnership and directory workflows
- digital PR workflow board
- testimonial/review collection flows

### 6.8 Analytics and Proof of Impact

- impressions
- clicks
- CTR
- average position
- indexation rate
- crawl errors
- top landing pages
- source/channel attribution
- campaign-based conversions
- revenue / lead attribution

### 6.9 Monetization Layer

- CTA optimization
- lead capture widgets
- affiliate link tracking
- sponsored-content tracking
- conversion funnel dashboards
- subscription upgrade paths

### 6.10 Puck-Editable UI Layer

Every user-facing page should be Puck-editable, including:

- homepage
- product landing pages
- onboarding pages
- site/project overview pages
- audit summary pages
- report pages
- campaign pages
- case-study pages
- monetization pages
- settings help and explainer pages

## 7. Channel Strategy Coverage

### 7.1 Search Engines

Prioritize:

- Google
- Bing

Support where sensible:

- Yahoo via Bing ecosystem implications
- IndexNow-enabled ecosystems

### 7.2 SEO

- on-page SEO
- technical SEO
- internal linking
- structured data
- crawl/indexation health
- content strategy

### 7.3 GEO

- AI answer discoverability
- entity optimization
- answer formatting
- citation-source readiness

### 7.4 Social Media

- X
- LinkedIn
- Facebook
- Instagram
- YouTube
- TikTok
- Pinterest

The system should not hardcode all platforms into one monolith. It should use connectors.

### 7.5 Web 2.0 / Distribution

Use this category carefully and legitimately:

- microsite/landing page publication
- editorial republishing workflows
- knowledge hubs
- blog syndication workflows where allowed
- community update pages

### 7.6 Web 3.0 / Semantic Layer

Interpret this as:

- semantic structured data
- entity graph consistency
- machine-readable metadata
- decentralized identity or provenance support only if there is a real use case

Do not let “Web 3.0” bloat the MVP.

## 8. Product Architecture

### 8.1 Architectural Principles

- API-first
- modular services
- clear domain boundaries
- background-job driven
- event-oriented where useful
- embeddable SDK/component layer
- headless core with optional admin UI

### 8.2 Proposed Top-Level Modules

1. `core-domain`
2. `site-onboarding`
3. `audit-engine`
4. `submission-engine`
5. `content-strategy-engine`
6. `distribution-engine`
7. `analytics-engine`
8. `monetization-engine`
9. `puck-page-builder`
10. `automation-orchestrator`
11. `connectors`
12. `reporting`

### 8.3 Suggested Project Shape

```text
search-visibility-engine/
  apps/
    web/
    worker/
    api/
  packages/
    core/
    ui/
    puck-config/
    connectors-google/
    connectors-bing/
    connectors-social/
    audit-engine/
    submission-engine/
    analytics-engine/
    monetization-engine/
    shared-types/
    shared-utils/
```

### 8.4 Deployment Model

- Web app deployable on Vercel
- Background workers deployable separately
- Optional database and queue provider
- Storage for generated artifacts/reports

## 9. Recommended Tech Stack

### 9.1 Frontend

- React
- Next.js or Vite + React Router
- Puck Editor for editable pages
- TanStack Query
- component system with strong schema-driven forms

Recommendation:

- Use `Next.js` for the new project if SEO-facing landing pages are part of the product itself.
- Use a standalone API/worker layer for long-running jobs.

### 9.2 Backend

- Node.js / TypeScript
- modular service layer
- REST or tRPC/GraphQL facade
- job queue for audits/submissions/report generation

### 9.3 Data

- PostgreSQL
- Redis / queue backend
- object storage for exports and reports

### 9.4 Analytics Integrations

- Google Search Console API
- GA4 Data API
- Bing Webmaster data where available
- server-side event store

## 10. Core Data Model

### 10.1 Main Entities

- Workspace
- Project
- Domain
- URL Asset
- Sitemap
- Audit Run
- Submission Run
- Recommendation
- Campaign
- Channel
- Content Brief
- Landing Page
- Puck Page
- Metric Snapshot
- Attribution Event
- Conversion Goal
- Revenue Event
- Connector Account

### 10.2 Important Relationships

- Workspace has many Projects
- Project has many Domains
- Domain has many URL Assets
- Project has many Audit Runs
- Project has many Campaigns
- Campaign has many Channel Executions
- Project has many Metric Snapshots

## 11. Puck Editor Strategy

All editable UI pages should be built from reusable Puck blocks such as:

- Hero
- Feature Grid
- Stats Strip
- Audit Summary
- Metric Chart
- Recommendation Stack
- Campaign Timeline
- CTA Panel
- Pricing Block
- Testimonial Grid
- FAQ
- Integration Grid
- Form Block
- Case Study
- Report Snapshot

Puck should manage presentation and page composition, while product data should come from structured APIs.

## 12. User Roles

- Owner
- Admin
- Editor
- Analyst
- Client Viewer
- Managed Service Operator

## 13. User Flows

### 13.1 Project Onboarding

1. Create project
2. Add domain and sitemap
3. Connect analytics/search integrations
4. Run baseline audit
5. Review issues and recommendations
6. Enable automations

### 13.2 Visibility Improvement Loop

1. Audit
2. Recommend
3. Approve
4. Execute
5. Publish/submit/distribute
6. Measure
7. Compare before/after

### 13.3 Reporting Flow

1. Select project
2. Select date range
3. View clicks/impressions/indexation/distribution/conversions
4. Export report

## 14. Automation Strategy

### 14.1 Safe Automations

- sitemap generation
- sitemap submission
- content brief generation
- metadata suggestion generation
- schema recommendation generation
- social post draft generation
- report scheduling
- internal link suggestion generation

### 14.2 Human-in-the-Loop Automations

- final content publication
- high-impact metadata overwrites
- domain verification tasks
- campaign launches
- monetization changes

## 15. Metrics and Proof of Value

### 15.1 Core KPIs

- indexed URLs
- impressions
- clicks
- CTR
- average position
- branded vs non-branded traffic
- organic sessions
- conversions
- attributed revenue

### 15.2 Supporting KPIs

- submission success rate
- schema coverage
- page-speed trend
- crawl issue count
- content freshness score
- internal link coverage
- mention count
- social reach

### 15.3 Attribution Design

The app should show:

- actions taken by the app
- when they were taken
- which channels were activated
- before/after metrics
- contribution estimates

The UI must clearly distinguish:

- correlation
- attribution model estimate
- directly measured conversions

## 16. Monetization Opportunities

### 16.1 Product Monetization

- Free tier
- Pro tier
- Agency tier
- Enterprise tier
- usage-based add-ons

### 16.2 Feature Monetization

- premium connectors
- scheduled reporting
- automated briefs
- AI recommendation packs
- white-label reporting
- multi-project management

### 16.3 End-User Monetization Support

The platform should help customer sites monetize through:

- lead-gen forms
- affiliate links
- sponsored content tracking
- CTA experiments
- funnel reporting

## 17. Compliance, Risk, and Ethics

### 17.1 Must-Haves

- no deceptive ranking claims
- no fake search engine guarantees
- no automated spam link-building
- clear platform-terms compliance
- audit logs for automations

### 17.2 Messaging Guidelines

Avoid claims like:

- “guaranteed #1 ranking”
- “instant ranking domination”

Use:

- “maximize discoverability”
- “improve search and AI visibility”
- “increase the probability of stronger rankings through best-practice execution”

## 18. Stage Plan

### Stage 0: Planning and Architecture

Deliverables:

- PRD
- architecture doc
- data model
- connector strategy
- Puck page model
- delivery roadmap

### Stage 1: Project Scaffold

Deliverables:

- new sibling repo scaffold
- monorepo or modular package structure
- app shell
- design system
- Puck integration
- auth skeleton

### Stage 2: Baseline Site Intake + Audit MVP

Deliverables:

- project/domain onboarding
- sitemap import
- audit engine
- technical issues dashboard
- recommendation list

### Stage 3: Search Submission Engine

Deliverables:

- Google Search Console connection
- Bing connection
- sitemap submission tools
- URL submission where supported
- submission history

### Stage 4: SEO + GEO Recommendation Engine

Deliverables:

- metadata recommendations
- schema recommendations
- FAQ/answer optimization
- entity/brand consistency suggestions

### Stage 5: Distribution Engine

Deliverables:

- social connector framework
- publishing drafts
- campaign scheduler
- distribution logs

### Stage 6: Reporting + Attribution

Deliverables:

- KPI dashboards
- click/impression charts
- before/after comparison
- conversion attribution view

### Stage 7: Monetization Layer

Deliverables:

- conversion goals
- revenue tracking
- pricing/billing pages
- upsell pathways

### Stage 8: Embedded/Headless Mode

Deliverables:

- embeddable widgets
- headless APIs
- package exports for integration into other apps

## 19. Recommended MVP Scope

The true MVP should not try to do “all strategies possible” on day one.

Recommended MVP:

- multi-project onboarding
- technical audit
- GSC/Bing integrations
- sitemap/URL submission workflows
- structured-data and metadata recommendations
- Puck-editable landing/report pages
- analytics dashboard with clicks/impressions

This provides genuine value quickly and creates a strong base for later automation.

## 20. Recommended Phase 1 Build Order

1. Scaffold sibling project
2. Set up core architecture and packages
3. Add Puck editor integration
4. Add project/domain onboarding
5. Add baseline audit engine
6. Add report dashboard shell
7. Add GSC/Bing integration skeleton
8. Add first Puck-editable pages

## 21. Open Decisions Before Stage 1

1. Framework choice:
   - Recommended: `Next.js`
   - Alternate: `Vite + React`

2. Monorepo or single app:
   - Recommended: modular monorepo

3. Auth stack:
   - local auth now vs external provider later

4. Database:
   - PostgreSQL strongly recommended

5. Queue:
   - lightweight now vs production worker stack

## 22. Immediate Next Step

Next, we should create the sibling project scaffold and Stage 1 foundation.

Important environment note:

- Creating the new project as a sibling of `pcss-robotics` requires writing outside the current workspace root.
- That will require filesystem approval in this environment before scaffolding begins.
