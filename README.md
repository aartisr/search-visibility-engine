# Search Visibility Engine

`search-visibility-engine/` is a standalone `Next.js` App Router application with TanStack-powered workspace flows for a modular visibility and publicity platform that combines:

- technical SEO and GEO workflows
- search submission orchestration
- social and distribution planning
- exact app-activity reporting with proof notes
- monetization planning scenarios that are clearly labeled as non-measured
- server-persisted Puck-editable UI for every shipped marketing page

## Important note

No honest product can guarantee `#1` rankings for competitive queries. Search engines control ranking outcomes. This scaffold is designed to maximize discoverability, execution quality, attribution, and visibility evidence without relying on deceptive or spammy tactics.

## What is included

- standalone Next.js App Router app
- reusable `packages/core` catalog for strategies, channels, workflows, and analytics
- reusable connector registry and runtime for generic external integrations
- editable landing and product pages powered by Puck and the shared persistence repository
- Stage 2 workspace for project onboarding, sitemap import, and baseline audit results
- command-center workflow home for stage progress, proof boundaries, and next actions
- generic persistence repository with a Supabase adapter and a file-based local fallback adapter
- persisted artifact records for Stages 2 through 7
- proof metadata attached to persisted artifacts so exact in-app statistics can be traced back to stored evidence
- admin route for editing and publishing marketing pages
- competitive landscape notes in [docs/competitive-landscape.md](/Users/rraviku2/kailasa/search-visibility-engine/docs/competitive-landscape.md)

## Run locally

From [search-visibility-engine/package.json](/Users/rraviku2/kailasa/search-visibility-engine/package.json):

```bash
npm run dev
```

## Persistence

The persistence layer is intentionally generic. Application code writes to a repository interface, not directly to Supabase.

- `lib/persistence/repository.js` selects an adapter at runtime
- `lib/persistence/adapters/supabaseAdapter.js` is the current production target
- `lib/persistence/adapters/fileAdapter.js` is the local fallback for environments without Supabase credentials
- `supabase/001_engine_records.sql` creates the `engine_records` table used by the Supabase adapter

Supported environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
```

You can also use:

```bash
SUPABASE_URL=...
SUPABASE_SECRET_KEY=...
```

## Accuracy and honesty

- Stage 6 now reports exact persisted app-activity counts only.
- Stage 7 does not claim measured revenue or conversions; it produces planning scenarios with explicit assumptions.
- External search clicks, impressions, sessions, conversions, and revenue should not be shown until live analytics connectors are added and those measurements are persisted with proof.
- The headless snapshot API can read persisted project artifacts by `projectKey` so external consumers do not have to trust browser-local state.
- Stage views hydrate from the persisted project snapshot when a `projectKey` is available, with browser-local state only as a fallback cache.

## Routes

- `/` home
- `/workspace`
- `/command-center`
- `/submissions`
- `/recommendations`
- `/distribution`
- `/reporting`
- `/monetization-workspace`
- `/embed/overview`
- `/platform`
- `/strategies`
- `/analytics`
- `/monetization`
- `/integrations`
- `/roadmap`
- `/admin`
- `/admin/edit`
- `/admin/edit/:slug`

## Architecture direction

- `app/` contains the Next.js App Router shell and route handlers
- `components/` contains reusable marketing, admin, and workspace UI
- `lib/stage2/` contains sitemap parsing and the baseline audit engine
- `lib/persistence/` contains the generic repository, adapters, project key derivation, and proof helpers
- `lib/connectors/` contains the generic connector registry, runtime, and connector definitions
- `packages/core/` contains reusable strategy, metric, and headless client helpers
- page content is JSON-backed and Puck-editable
- Puck controls layout and presentation, while structured core data powers reusable product blocks

Connector contract notes live in [docs/generic-connectors.md](/Users/rraviku2/kailasa/search-visibility-engine/docs/generic-connectors.md:1).
Competitive UX research notes live in [docs/competitive-ux-research.md](/Users/rraviku2/kailasa/search-visibility-engine/docs/competitive-ux-research.md:1).

## Next implementation steps

1. Add OAuth/session management so Google Search Console tokens are acquired inside the app instead of pasted into a connector run.
2. Persist project metadata, domains, and URL assets as first-class relational records instead of artifact-only records.
3. Add proof-backed measured metrics from GSC, Bing, GA4, CRM, and commerce sources without mixing them with planning scenarios.
4. Add role-based admin protection before exposing the Puck editor outside a trusted environment.
