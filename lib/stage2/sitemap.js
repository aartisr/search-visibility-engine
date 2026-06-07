const toArray = value => Array.isArray(value) ? value : [];

export function normalizeUrl(value) {
  const candidate = String(value || '').trim();
  if (!candidate) {
    return '';
  }

  try {
    const url = new URL(candidate);
    url.hash = '';
    return url.toString();
  } catch {
    return '';
  }
}

export function parseSitemapXml(xml) {
  const matches = [...String(xml || '').matchAll(/<loc>(.*?)<\/loc>/gis)];
  return matches
    .map(match => normalizeUrl(match[1]))
    .filter(Boolean);
}

export function parseUrlLines(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map(line => normalizeUrl(line))
    .filter(Boolean);
}

export function dedupeUrls(urls) {
  return [...new Set(toArray(urls).filter(Boolean))];
}

export async function resolveImportedUrls({ sitemapMode, sitemapInput, sitemapUrl }) {
  if (sitemapMode === 'xml') {
    return dedupeUrls(parseSitemapXml(sitemapInput));
  }

  if (sitemapMode === 'list') {
    return dedupeUrls(parseUrlLines(sitemapInput));
  }

  if (sitemapMode === 'url') {
    const response = await fetch(sitemapUrl, {
      headers: { 'user-agent': 'search-visibility-engine/0.2' },
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(`Could not fetch sitemap URL (${response.status}).`);
    }

    const text = await response.text();
    return dedupeUrls(parseSitemapXml(text));
  }

  return [];
}
