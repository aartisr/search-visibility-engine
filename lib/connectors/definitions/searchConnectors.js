const createRunId = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const asArray = value => Array.isArray(value) ? value : [];

const getHost = primaryDomain => {
  try {
    return new URL(primaryDomain).hostname;
  } catch {
    return '';
  }
};

const siteUrlFrom = (context, credentials) => credentials.siteUrl || credentials.propertyUrl || context.primaryDomain;

async function readProviderResponse(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

function createManualChecklistRun({ descriptor, context, notes, nextSteps, payloadPreview, targetCount, affectedTargets }) {
  return {
    runId: createRunId('conn'),
    connectorId: descriptor.connectorId,
    connectorLabel: descriptor.connectorLabel,
    actionType: descriptor.action,
    status: 'needs-manual-completion',
    title: notes.title,
    projectName: context.projectName,
    primaryDomain: context.primaryDomain,
    submittedAt: new Date().toISOString(),
    targetCount,
    affectedTargets,
    payloadPreview,
    nextSteps,
    notes: notes.body,
    proof: {
      mode: 'manual',
      evidence: [
        `Connector mode: ${descriptor.mode}`,
        `Prepared targets: ${targetCount}`
      ]
    }
  };
}

const googleSearchConsoleExecute = async ({ descriptor, context, input, credentials, missingFields }) => {
  const isSitemap = descriptor.action === 'submit-sitemap';
  const isInspection = descriptor.action === 'submit-urls';
  const siteUrl = siteUrlFrom(context, credentials);
  const affectedTargets = isSitemap ? [input.sitemapUrl].filter(Boolean) : asArray(input.urls).filter(Boolean);

  if (input.dryRun || missingFields.length > 0 || !credentials.accessToken) {
    return createManualChecklistRun({
      descriptor,
      context,
      notes: {
        title: isSitemap ? 'Prepared Google sitemap submission' : 'Prepared Google URL inspection queue',
        body: credentials.accessToken
          ? 'Dry run enabled, so no Google Search Console request was sent.'
          : 'Google Search Console needs an OAuth access token before live API execution can run.'
      },
      nextSteps: [
        'Verify the Search Console property and OAuth scopes.',
        missingFields.length > 0 ? `Configure missing credentials: ${missingFields.join(', ')}.` : 'Rerun with dry run disabled.',
        isSitemap
          ? `Submit sitemap ${input.sitemapUrl} through the Search Console Sitemaps API.`
          : `Inspect ${affectedTargets.length} URL${affectedTargets.length === 1 ? '' : 's'} through the URL Inspection API.`
      ],
      payloadPreview: isSitemap
        ? { siteUrl, sitemapUrl: input.sitemapUrl }
        : { siteUrl, urls: affectedTargets },
      targetCount: affectedTargets.length,
      affectedTargets
    });
  }

  if (isSitemap) {
    const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/sitemaps/${encodeURIComponent(input.sitemapUrl)}`;
    const response = await fetch(endpoint, {
      method: 'PUT',
      headers: { authorization: `Bearer ${credentials.accessToken}` },
      cache: 'no-store'
    });
    const providerResponse = await readProviderResponse(response);

    return {
      runId: createRunId('conn'),
      connectorId: descriptor.connectorId,
      connectorLabel: descriptor.connectorLabel,
      actionType: descriptor.action,
      status: response.ok ? 'submitted' : 'submission-failed',
      title: response.ok ? 'Submitted sitemap to Google Search Console' : 'Google sitemap submission failed',
      projectName: context.projectName,
      primaryDomain: context.primaryDomain,
      submittedAt: new Date().toISOString(),
      targetCount: affectedTargets.length,
      affectedTargets,
      payloadPreview: { siteUrl, sitemapUrl: input.sitemapUrl },
      providerResponse,
      nextSteps: response.ok
        ? ['Monitor sitemap processing status in Google Search Console.']
        : ['Confirm OAuth scopes, property access, and sitemap URL ownership before retrying.'],
      notes: `Google Search Console returned HTTP ${response.status}.`,
      proof: {
        mode: 'api-response',
        evidence: [`HTTP status: ${response.status}`, `Submitted targets: ${affectedTargets.length}`]
      }
    };
  }

  if (isInspection) {
    const results = [];

    for (const inspectionUrl of affectedTargets.slice(0, 25)) {
      const response = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${credentials.accessToken}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify({ inspectionUrl, siteUrl }),
        cache: 'no-store'
      });
      results.push({
        url: inspectionUrl,
        status: response.status,
        ok: response.ok,
        response: await readProviderResponse(response)
      });
    }

    const failed = results.filter(result => !result.ok);

    return {
      runId: createRunId('conn'),
      connectorId: descriptor.connectorId,
      connectorLabel: descriptor.connectorLabel,
      actionType: descriptor.action,
      status: failed.length === 0 ? 'inspected' : 'inspection-partial',
      title: 'Inspected Google index status',
      projectName: context.projectName,
      primaryDomain: context.primaryDomain,
      submittedAt: new Date().toISOString(),
      targetCount: results.length,
      affectedTargets: results.map(result => result.url),
      payloadPreview: { siteUrl, urls: affectedTargets.slice(0, 25) },
      providerResponse: results,
      nextSteps: failed.length === 0
        ? ['Review index status and coverage details before requesting manual recrawl actions in Search Console.']
        : ['Retry failed inspections after confirming property access and quota.'],
      notes: 'Google URL Inspection API reports index status; it does not itself guarantee indexing or ranking.',
      proof: {
        mode: 'api-response',
        evidence: [`Inspected URLs: ${results.length}`, `Failed inspections: ${failed.length}`]
      }
    };
  }

  throw new Error(`${descriptor.connectorLabel} does not implement ${descriptor.action} yet.`);
};

const bingWebmasterExecute = async ({ descriptor, context, input, credentials, missingFields }) => {
  const liveTargets = descriptor.action === 'submit-sitemap'
    ? [input.sitemapUrl].filter(Boolean)
    : asArray(input.urls).filter(Boolean);
  const siteUrl = siteUrlFrom(context, credentials);

  if (input.dryRun || missingFields.length > 0 || !credentials.apiKey) {
    return createManualChecklistRun({
      descriptor,
      context,
      notes: {
        title: 'Prepared Bing URL submission payload',
        body: credentials.apiKey
          ? 'Dry run enabled, so no Bing Webmaster Tools request was sent.'
          : 'Bing Webmaster Tools needs an API key before live API execution can run.'
      },
      nextSteps: [
        'Confirm the site is verified in Bing Webmaster Tools.',
        missingFields.length > 0 ? `Configure missing credentials: ${missingFields.join(', ')}.` : 'Rerun with dry run disabled to submit URLs.',
        'Monitor quota and processing status in Bing Webmaster Tools.'
      ],
      payloadPreview: { siteUrl, urlList: liveTargets },
      targetCount: liveTargets.length,
      affectedTargets: liveTargets
    });
  }

  const endpoint = `https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlBatch?apikey=${encodeURIComponent(credentials.apiKey)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ siteUrl, urlList: liveTargets }),
    cache: 'no-store'
  });
  const providerResponse = await readProviderResponse(response);

  return {
    runId: createRunId('conn'),
    connectorId: descriptor.connectorId,
    connectorLabel: descriptor.connectorLabel,
    actionType: descriptor.action,
    status: response.ok ? 'submitted' : 'submission-failed',
    title: response.ok ? 'Submitted URL batch to Bing Webmaster Tools' : 'Bing URL submission failed',
    projectName: context.projectName,
    primaryDomain: context.primaryDomain,
    submittedAt: new Date().toISOString(),
    targetCount: liveTargets.length,
    affectedTargets: liveTargets,
    payloadPreview: { siteUrl, urlList: liveTargets },
    providerResponse,
    nextSteps: response.ok
      ? ['Monitor Bing Webmaster Tools quota and index coverage.']
      : ['Confirm API key, site verification, and URL ownership before retrying.'],
    notes: `Bing Webmaster Tools returned HTTP ${response.status}.`,
    proof: {
      mode: 'api-response',
      evidence: [`HTTP status: ${response.status}`, `Submitted targets: ${liveTargets.length}`]
    }
  };
};

const indexNowExecute = async ({ descriptor, context, input, credentials, missingFields }) => {
  const liveTargets = descriptor.action === 'submit-sitemap'
    ? [input.sitemapUrl].filter(Boolean)
    : asArray(input.urls).filter(Boolean);
  const payload = {
    host: getHost(context.primaryDomain),
    key: credentials.indexNowKey || '',
    keyLocation: credentials.indexNowKeyLocation || '',
    urlList: liveTargets
  };

  if (input.dryRun || missingFields.length > 0) {
    return {
      runId: createRunId('conn'),
      connectorId: descriptor.connectorId,
      connectorLabel: descriptor.connectorLabel,
      actionType: descriptor.action,
      status: 'dry-run',
      title: 'Prepared IndexNow payload',
      projectName: context.projectName,
      primaryDomain: context.primaryDomain,
      submittedAt: new Date().toISOString(),
      targetCount: liveTargets.length,
      affectedTargets: liveTargets,
      payloadPreview: payload,
      nextSteps: [
        'Publish the IndexNow key file on the target host.',
        'Confirm the public key URL resolves correctly.',
        missingFields.length > 0
          ? `Configure missing credentials: ${missingFields.join(', ')}.`
          : 'Rerun with dry run disabled to send the request.'
      ],
      notes: 'This dry run produced the exact payload structure needed for a live IndexNow notification.',
      proof: {
        mode: 'dry-run',
        evidence: [
          `Prepared targets: ${liveTargets.length}`,
          `Missing credentials: ${missingFields.length}`
        ]
      }
    };
  }

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: {
      'content-type': 'application/json; charset=utf-8'
    },
    body: JSON.stringify(payload),
    cache: 'no-store'
  });

  return {
    runId: createRunId('conn'),
    connectorId: descriptor.connectorId,
    connectorLabel: descriptor.connectorLabel,
    actionType: descriptor.action,
    status: response.ok ? 'submitted' : 'submission-failed',
    title: response.ok ? 'Submitted IndexNow notification' : 'IndexNow submission failed',
    projectName: context.projectName,
    primaryDomain: context.primaryDomain,
    submittedAt: new Date().toISOString(),
    targetCount: liveTargets.length,
    affectedTargets: liveTargets,
    payloadPreview: payload,
    nextSteps: response.ok
      ? ['Monitor downstream crawl visibility and any confirmation logs.']
      : ['Confirm key validity, host matching, and public key file access before retrying.'],
    notes: response.ok
      ? `IndexNow accepted the notification with HTTP ${response.status}.`
      : `IndexNow returned HTTP ${response.status}.`,
    proof: {
      mode: 'api-response',
      evidence: [
        `HTTP status: ${response.status}`,
        `Submitted targets: ${liveTargets.length}`
      ]
    }
  };
};

export const searchConnectorDefinitions = [
  {
    id: 'google-search-console',
    label: 'Google Search Console',
    families: ['search-submission', 'search-analytics'],
    authStrategy: 'oauth',
    mode: 'live-ready',
    description: 'Submit sitemaps and inspect URL index status through Google Search Console when OAuth credentials are configured.',
    capabilities: ['site verification checklist', 'sitemap submission', 'URL inspection'],
    supportedActions: ['submit-sitemap', 'submit-urls'],
    evidenceKinds: ['manual checklist', 'payload preview', 'HTTP status proof', 'URL inspection proof'],
    statusLabel: 'OAuth required',
    nextStep: 'Provide a Search Console OAuth token with property access before live execution.',
    credentialFields: [
      { key: 'siteUrl', label: 'Search Console site URL', required: true, secret: false },
      { key: 'accessToken', label: 'OAuth access token', required: true, secret: true }
    ],
    execute: googleSearchConsoleExecute
  },
  {
    id: 'bing-webmaster-tools',
    label: 'Bing Webmaster Tools',
    families: ['search-submission', 'search-analytics'],
    authStrategy: 'api-key',
    mode: 'live-ready',
    description: 'Submit URL batches to Bing Webmaster Tools when an API key is configured.',
    capabilities: ['site verification checklist', 'URL batch submission', 'sitemap URL notification'],
    supportedActions: ['submit-sitemap', 'submit-urls'],
    evidenceKinds: ['manual checklist', 'payload preview', 'HTTP status proof'],
    statusLabel: 'API key required',
    nextStep: 'Provide a Bing Webmaster Tools API key and verified site URL before live execution.',
    credentialFields: [
      { key: 'siteUrl', label: 'Verified site URL', required: true, secret: false },
      { key: 'apiKey', label: 'Bing API key', required: true, secret: true }
    ],
    execute: bingWebmasterExecute
  },
  {
    id: 'indexnow',
    label: 'IndexNow',
    families: ['search-submission'],
    authStrategy: 'site-key',
    mode: 'live-ready',
    description: 'Generate IndexNow payloads and optionally execute live notifications when site key details are configured.',
    capabilities: ['URL notify', 'batch payload generation', 'status logging'],
    supportedActions: ['submit-sitemap', 'submit-urls'],
    evidenceKinds: ['payload preview', 'HTTP status proof'],
    statusLabel: 'Dry run by default',
    nextStep: 'Provide host key details to send live notifications.',
    credentialFields: [
      { key: 'indexNowKey', label: 'IndexNow key', required: true, secret: true },
      { key: 'indexNowKeyLocation', label: 'IndexNow key location', required: true, secret: false }
    ],
    execute: indexNowExecute
  },
  {
    id: 'ga4',
    label: 'Google Analytics 4',
    families: ['web-analytics'],
    authStrategy: 'service-account',
    mode: 'planned',
    description: 'Future measured session, landing-page, and conversion imports for exact reporting.',
    capabilities: ['session import', 'landing-page metrics', 'conversion import'],
    supportedActions: ['fetch-web-analytics'],
    evidenceKinds: ['future API proof'],
    statusLabel: 'Planned',
    nextStep: 'Add service account auth and measured reporting imports.',
    credentialFields: [
      { key: 'propertyId', label: 'Property ID', required: false, secret: false }
    ],
    execute: async ({ descriptor }) => {
      throw new Error(`${descriptor.connectorLabel} is planned but not implemented yet.`);
    }
  }
];
