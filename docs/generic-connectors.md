# Generic Connector Wiring

The app now has a generic connector contract so new integrations can plug into one shared pattern instead of creating stage-specific code paths.

## Core pieces

- `lib/connectors/registry.js`
  - in-memory registry for connector definitions
- `lib/connectors/runtime.js`
  - validates connector/action usage and runs the selected connector
- `lib/connectors/definitions/searchConnectors.js`
  - current connector definitions for Google Search Console, Bing Webmaster Tools, IndexNow, and a planned GA4 slot
- `app/api/connectors/catalog/route.js`
  - discovery endpoint for connector metadata
- `app/api/connectors/execute/route.js`
  - generic execution endpoint
- `packages/core/src/connectorsClient.js`
  - reusable client helpers for other apps

## Connector shape

Each connector definition declares:

- `id`
- `label`
- `families`
- `authStrategy`
- `mode`
- `capabilities`
- `supportedActions`
- `credentialFields`
- `evidenceKinds`
- `execute()`

## Why this matters

- Search, analytics, CRM, and commerce systems can share one runtime model.
- The UI can discover connector requirements dynamically instead of hardcoding every integration.
- Execution results can be labeled honestly by mode: `manual`, `dry-run`, `api-response`, or `planned`.
- Future persistence can store connector configs and run history without changing the connector contract.

## Example future connectors

- `google-search-console`
  - actions: `submit-sitemap`, `submit-urls`, `fetch-search-analytics`
- `ga4`
  - actions: `fetch-web-analytics`
- `hubspot`
  - actions: `fetch-crm-conversions`, `push-leads`
- `stripe`
  - actions: `fetch-commerce-revenue`

## Integration flow

1. Add a new connector definition under `lib/connectors/definitions/`.
2. Register it through `lib/connectors/index.js`.
3. Expose any new actions in the relevant stage workflow.
4. Persist exact measured outputs only when the external provider returns proof-backed data.
