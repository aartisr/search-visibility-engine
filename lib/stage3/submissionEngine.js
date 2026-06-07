import { connectorRuntime } from '@/lib/connectors';

const asString = value => typeof value === 'string' ? value.trim() : '';

const normalizeUrls = value => asString(value)
  .split(/\r?\n|,/)
  .map(entry => entry.trim())
  .filter(Boolean);

export async function runSubmission(payload) {
  const projectName = asString(payload?.projectName) || 'Untitled project';
  const primaryDomain = asString(payload?.primaryDomain);
  const actionType = asString(payload?.actionType) || 'submit-sitemap';
  const sitemapUrl = asString(payload?.sitemapUrl);
  const urls = normalizeUrls(payload?.urls);
  const dryRun = Boolean(payload?.dryRun);

  if (!primaryDomain) {
    throw new Error('Primary domain is required.');
  }

  if (actionType === 'submit-sitemap' && !sitemapUrl) {
    throw new Error('Sitemap URL is required for sitemap submissions.');
  }

  if (actionType === 'submit-urls' && urls.length === 0) {
    throw new Error('At least one URL is required for URL submissions.');
  }

  const run = await connectorRuntime.execute({
    connectorId: asString(payload?.connectorId),
    action: actionType,
    input: {
      sitemapUrl,
      urls,
      dryRun
    },
    credentials: {
      siteUrl: asString(payload?.siteUrl),
      propertyUrl: asString(payload?.propertyUrl),
      accessToken: asString(payload?.accessToken),
      apiKey: asString(payload?.apiKey),
      indexNowKey: asString(payload?.indexNowKey),
      indexNowKeyLocation: asString(payload?.indexNowKeyLocation)
    },
    context: {
      projectName,
      primaryDomain
    }
  });

  return {
    ok: true,
    run
  };
}

export function getSubmissionPlaybook() {
  return [
    {
      id: 'verify-domain',
      title: 'Verify search properties',
      detail: 'Confirm Google and Bing properties exist for the canonical host before pushing submission actions.'
    },
    {
      id: 'submit-sitemap',
      title: 'Submit sitemap to engines',
      detail: 'Push the canonical sitemap to Google and Bing or prepare the exact payloads while auth is pending.'
    },
    {
      id: 'notify-priority-urls',
      title: 'Notify priority URLs',
      detail: 'Use URL-level notifications for new or refreshed high-priority pages, including IndexNow where appropriate.'
    },
    {
      id: 'log-results',
      title: 'Capture submission history',
      detail: 'Record statuses, affected targets, and follow-up tasks so the team can trace what was sent and when.'
    }
  ];
}
