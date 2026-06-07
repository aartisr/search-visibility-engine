const stripTags = html => String(html || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const decodeHtml = value => String(value || '')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'");

const matchFirst = (pattern, source) => {
  const match = String(source || '').match(pattern);
  return match ? decodeHtml(match[1].trim()) : '';
};

const matchMeta = (source, name) => {
  const patterns = [
    new RegExp(`<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']*)["'][^>]*>`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${name}["'][^>]*>`, 'i')
  ];

  for (const pattern of patterns) {
    const value = matchFirst(pattern, source);
    if (value) {
      return value;
    }
  }

  return '';
};

const countMatches = (pattern, source) => [...String(source || '').matchAll(pattern)].length;

function parsePageSignals(html, url) {
  const title = matchFirst(/<title[^>]*>([\s\S]*?)<\/title>/i, html);
  const metaDescription = matchMeta(html, 'description');
  const robots = matchMeta(html, 'robots');
  const canonical = matchFirst(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["'][^>]*>/i, html)
    || matchFirst(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["'][^>]*>/i, html);
  const h1Count = countMatches(/<h1[\s>]/gi, html);
  const schemaCount = countMatches(/<script[^>]+type=["']application\/ld\+json["'][^>]*>/gi, html);
  const bodyText = stripTags(html);
  const wordCount = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;
  const hasNoindex = /(^|[\s,;])noindex([\s,;]|$)/i.test(robots);
  const finalCanonical = canonical || url;

  return {
    url,
    title,
    titleLength: title.length,
    metaDescription,
    metaDescriptionLength: metaDescription.length,
    canonical: finalCanonical,
    hasCanonical: Boolean(canonical),
    robots,
    hasNoindex,
    h1Count,
    schemaCount,
    wordCount
  };
}

async function fetchAndInspect(url) {
  const response = await fetch(url, {
    cache: 'no-store',
    redirect: 'follow',
    signal: AbortSignal.timeout(8000),
    headers: {
      'user-agent': 'search-visibility-engine/0.3'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const html = await response.text();
  return parsePageSignals(html, url);
}

export async function inspectLivePages(urls, options = {}) {
  const limit = Math.max(1, Math.min(options.limit || 8, 12));
  const targets = urls.slice(0, limit);

  const results = await Promise.allSettled(targets.map(fetchAndInspect));

  const inspectedPages = [];
  const failedPages = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      inspectedPages.push(result.value);
      return;
    }

    failedPages.push({
      url: targets[index],
      error: result.reason instanceof Error ? result.reason.message : 'Fetch failed'
    });
  });

  return {
    inspectedPages,
    failedPages,
    attemptedCount: targets.length
  };
}
