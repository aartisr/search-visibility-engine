import { normalizeUrl } from './sitemap';

const asArray = value => Array.isArray(value) ? value : [];

const countBy = values => values.reduce((acc, value) => {
  acc[value] = (acc[value] || 0) + 1;
  return acc;
}, {});

const severityRank = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};

const makeFinding = ({ severity, category, title, detail, recommendation, affectedUrls = [] }) => ({
  id: `${category}-${title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  severity,
  category,
  title,
  detail,
  recommendation,
  affectedUrls
});

const sortFindings = findings => findings.sort((left, right) => severityRank[right.severity] - severityRank[left.severity]);

export function runHeuristicAudit({ project, urls }) {
  const normalizedUrls = asArray(urls).map(normalizeUrl).filter(Boolean);
  const findings = [];
  const baseUrl = normalizeUrl(project.primaryDomain);
  const base = baseUrl ? new URL(baseUrl) : null;

  if (!base) {
    findings.push(makeFinding({
      severity: 'critical',
      category: 'onboarding',
      title: 'Primary domain is invalid',
      detail: 'The onboarding payload does not contain a valid primary domain.',
      recommendation: 'Enter a fully qualified domain such as https://example.com.'
    }));
  }

  if (base && base.protocol !== 'https:') {
    findings.push(makeFinding({
      severity: 'critical',
      category: 'indexation',
      title: 'Primary domain is not using HTTPS',
      detail: 'Search engines and users expect the canonical host to resolve over HTTPS.',
      recommendation: 'Move the primary domain to HTTPS and standardize canonicals on the secure host.'
    }));
  }

  if (normalizedUrls.length === 0) {
    findings.push(makeFinding({
      severity: 'critical',
      category: 'sitemap',
      title: 'No sitemap URLs were imported',
      detail: 'Stage 2 cannot produce a meaningful crawl baseline without a sitemap or a URL inventory.',
      recommendation: 'Paste sitemap XML, provide a sitemap URL, or enter a URL list to seed the audit engine.'
    }));
  }

  if (normalizedUrls.length > 0 && normalizedUrls.length < 5) {
    findings.push(makeFinding({
      severity: 'high',
      category: 'content',
      title: 'Low crawlable page inventory',
      detail: `Only ${normalizedUrls.length} URLs were imported, which suggests a thin indexable surface.`,
      recommendation: 'Expand the site with supporting pages, FAQs, resources, or location/service pages.'
    }));
  }

  const paths = normalizedUrls.map(url => new URL(url).pathname);
  const queryUrls = normalizedUrls.filter(url => new URL(url).search);
  const deepUrls = normalizedUrls.filter(url => new URL(url).pathname.split('/').filter(Boolean).length >= 4);
  const lastSegments = paths.map(path => path.split('/').filter(Boolean).at(-1) || 'home');
  const duplicateLastSegments = Object.entries(countBy(lastSegments)).filter(([, count]) => count > 1).map(([segment]) => segment);
  const slashMix = {
    trailing: paths.filter(path => path !== '/' && path.endsWith('/')).length,
    nonTrailing: paths.filter(path => path !== '/' && !path.endsWith('/')).length
  };

  const aboutPresent = paths.some(path => /about|company|team/.test(path));
  const contactPresent = paths.some(path => /contact|get-in-touch|support/.test(path));
  const monetizationPresent = paths.some(path => /pricing|quote|book|demo|consult|product|service/.test(path));
  const editorialCount = paths.filter(path => /blog|article|news|guide|resource|case-study|insight/.test(path)).length;

  if (queryUrls.length > 0) {
    findings.push(makeFinding({
      severity: 'medium',
      category: 'technical-seo',
      title: 'Query-parameter URLs appear in the imported inventory',
      detail: `${queryUrls.length} URLs contain query parameters and may create duplicate or non-canonical crawl surfaces.`,
      recommendation: 'Ensure parameterized URLs are excluded from sitemaps unless intentionally indexable.',
      affectedUrls: queryUrls.slice(0, 6)
    }));
  }

  if (deepUrls.length > 0) {
    findings.push(makeFinding({
      severity: 'medium',
      category: 'crawl-depth',
      title: 'Some URLs are buried deeply in the path structure',
      detail: `${deepUrls.length} URLs are four or more levels deep, which can hurt crawl efficiency and internal discovery.`,
      recommendation: 'Flatten the IA where possible and strengthen hub pages and internal links.',
      affectedUrls: deepUrls.slice(0, 6)
    }));
  }

  if (duplicateLastSegments.length > 0) {
    findings.push(makeFinding({
      severity: 'medium',
      category: 'information-architecture',
      title: 'Potential duplicate topic slugs detected across sections',
      detail: `Repeated end slugs such as ${duplicateLastSegments.slice(0, 4).join(', ')} may indicate overlapping intent or page cannibalization.`,
      recommendation: 'Review overlapping pages and map each one to a distinct search intent.'
    }));
  }

  if (slashMix.trailing > 0 && slashMix.nonTrailing > 0) {
    findings.push(makeFinding({
      severity: 'low',
      category: 'canonicalization',
      title: 'Mixed trailing-slash patterns detected',
      detail: 'The URL inventory mixes trailing-slash and non-trailing-slash paths.',
      recommendation: 'Choose one URL style and enforce it with redirects and canonical tags.'
    }));
  }

  if (!aboutPresent || !contactPresent) {
    findings.push(makeFinding({
      severity: 'high',
      category: 'trust',
      title: 'Trust and entity pages appear incomplete',
      detail: 'The inventory does not clearly show both company/about and contact/support pages.',
      recommendation: 'Publish strong entity and trust pages to support both SEO and AI visibility.'
    }));
  }

  if (!monetizationPresent) {
    findings.push(makeFinding({
      severity: 'medium',
      category: 'conversion',
      title: 'Weak conversion page coverage',
      detail: 'The sitemap does not show clear offer, pricing, booking, or sales-intent landing pages.',
      recommendation: 'Create dedicated conversion pages so visibility gains can turn into measurable business outcomes.'
    }));
  }

  if (editorialCount === 0) {
    findings.push(makeFinding({
      severity: 'high',
      category: 'content-strategy',
      title: 'No editorial or resource content detected',
      detail: 'The imported inventory shows no obvious blog, guide, case-study, or resource pages.',
      recommendation: 'Build topical authority with supporting informational content around the core offer.'
    }));
  } else if (editorialCount < 3) {
    findings.push(makeFinding({
      severity: 'medium',
      category: 'content-strategy',
      title: 'Editorial footprint is still thin',
      detail: `Only ${editorialCount} editorial-style URLs were detected in the inventory.`,
      recommendation: 'Expand the resource layer with clustered supporting content and FAQs.'
    }));
  }

  sortFindings(findings);

  const severityCounts = countBy(findings.map(item => item.severity));
  const averageDepth = normalizedUrls.length === 0
    ? 0
    : Number((paths.reduce((sum, path) => sum + path.split('/').filter(Boolean).length, 0) / normalizedUrls.length).toFixed(1));

  return {
    summary: {
      projectName: project.projectName,
      primaryDomain: project.primaryDomain,
      urlCount: normalizedUrls.length,
      averageDepth,
      issueCount: findings.length,
      criticalCount: severityCounts.critical || 0,
      highCount: severityCounts.high || 0,
      mediumCount: severityCounts.medium || 0,
      lowCount: severityCounts.low || 0,
      trustCoverage: aboutPresent && contactPresent ? 'stronger' : 'needs work',
      editorialCount,
      livePageCount: 0,
      fetchFailureCount: 0,
      schemaCoverage: 'unknown'
    },
    importedUrls: normalizedUrls,
    findings,
    quickWins: findings.filter(item => item.severity === 'critical' || item.severity === 'high').slice(0, 5)
  };
}

export function mergeLiveAudit(audit, liveAudit, project) {
  const findings = [...audit.findings];
  const pages = liveAudit.inspectedPages;
  const failed = liveAudit.failedPages;

  if (liveAudit.attemptedCount > 0 && pages.length === 0) {
    findings.push(makeFinding({
      severity: 'critical',
      category: 'crawl',
      title: 'Live page inspection could not fetch any pages',
      detail: `The audit attempted ${liveAudit.attemptedCount} URLs and none returned usable HTML.`,
      recommendation: 'Confirm the domain is publicly reachable and not blocking server-side fetches.',
      affectedUrls: failed.slice(0, 6).map(item => item.url)
    }));
  }

  if (failed.length > 0 && pages.length > 0) {
    findings.push(makeFinding({
      severity: 'medium',
      category: 'crawl',
      title: 'Some pages failed during live inspection',
      detail: `${failed.length} of ${liveAudit.attemptedCount} sampled URLs failed to fetch during live inspection.`,
      recommendation: 'Review timeout behavior, blocking rules, and broken URLs in the sitemap sample.',
      affectedUrls: failed.slice(0, 6).map(item => item.url)
    }));
  }

  if (pages.length > 0) {
    const missingTitles = pages.filter(page => !page.title);
    const shortTitles = pages.filter(page => page.title && page.titleLength < 20);
    const longTitles = pages.filter(page => page.titleLength > 65);
    const missingDescriptions = pages.filter(page => !page.metaDescription);
    const thinDescriptions = pages.filter(page => page.metaDescription && page.metaDescriptionLength < 70);
    const missingCanonicals = pages.filter(page => !page.hasCanonical);
    const canonicalMismatch = pages.filter(page => {
      try {
        return new URL(page.canonical).hostname !== new URL(project.primaryDomain).hostname;
      } catch {
        return false;
      }
    });
    const noindexPages = pages.filter(page => page.hasNoindex);
    const schemaMissing = pages.filter(page => page.schemaCount === 0);
    const weakH1 = pages.filter(page => page.h1Count !== 1);
    const thinContent = pages.filter(page => page.wordCount > 0 && page.wordCount < 250);
    const duplicateTitleUrls = (() => {
      const titleMap = pages.reduce((acc, page) => {
        if (!page.title) {
          return acc;
        }
        acc[page.title] = [...(acc[page.title] || []), page.url];
        return acc;
      }, {});

      return Object.values(titleMap)
        .filter(urls => urls.length > 1)
        .flat()
        .slice(0, 8);
    })();

    if (missingTitles.length > 0) {
      findings.push(makeFinding({
        severity: 'high',
        category: 'metadata',
        title: 'Some sampled pages are missing title tags',
        detail: `${missingTitles.length} live-inspected pages did not expose a page title.`,
        recommendation: 'Add unique, intent-aligned title tags to all indexable pages.',
        affectedUrls: missingTitles.slice(0, 6).map(page => page.url)
      }));
    }

    if (shortTitles.length > 0 || longTitles.length > 0) {
      findings.push(makeFinding({
        severity: 'medium',
        category: 'metadata',
        title: 'Title length issues were detected in live pages',
        detail: `${shortTitles.length} titles were very short and ${longTitles.length} were likely too long for strong SERP display.`,
        recommendation: 'Keep title tags specific and usually within a practical display range.'
      }));
    }

    if (missingDescriptions.length > 0) {
      findings.push(makeFinding({
        severity: 'high',
        category: 'metadata',
        title: 'Some sampled pages are missing meta descriptions',
        detail: `${missingDescriptions.length} live-inspected pages did not expose a meta description.`,
        recommendation: 'Write descriptive, conversion-aware meta descriptions for indexable pages.',
        affectedUrls: missingDescriptions.slice(0, 6).map(page => page.url)
      }));
    } else if (thinDescriptions.length > 0) {
      findings.push(makeFinding({
        severity: 'low',
        category: 'metadata',
        title: 'Some meta descriptions are probably too thin',
        detail: `${thinDescriptions.length} sampled descriptions were unusually short.`,
        recommendation: 'Expand thin descriptions so they better explain relevance and value.'
      }));
    }

    if (missingCanonicals.length > 0) {
      findings.push(makeFinding({
        severity: 'high',
        category: 'canonicalization',
        title: 'Some sampled pages are missing canonical tags',
        detail: `${missingCanonicals.length} live-inspected pages did not expose an explicit canonical link.`,
        recommendation: 'Add canonicals consistently across indexable templates.',
        affectedUrls: missingCanonicals.slice(0, 6).map(page => page.url)
      }));
    }

    if (canonicalMismatch.length > 0) {
      findings.push(makeFinding({
        severity: 'critical',
        category: 'canonicalization',
        title: 'Canonical host mismatch detected',
        detail: `${canonicalMismatch.length} sampled pages point canonicals at a different host than the configured primary domain.`,
        recommendation: 'Standardize canonical targets to the intended production hostname.',
        affectedUrls: canonicalMismatch.slice(0, 6).map(page => page.url)
      }));
    }

    if (noindexPages.length > 0) {
      findings.push(makeFinding({
        severity: 'critical',
        category: 'indexation',
        title: 'Noindex directives found in sampled pages',
        detail: `${noindexPages.length} live-inspected pages expose a robots noindex directive.`,
        recommendation: 'Confirm these pages are intentionally excluded from indexation.',
        affectedUrls: noindexPages.slice(0, 6).map(page => page.url)
      }));
    }

    if (schemaMissing.length > 0) {
      findings.push(makeFinding({
        severity: 'medium',
        category: 'schema',
        title: 'Structured data is missing on some sampled pages',
        detail: `${schemaMissing.length} live-inspected pages had no JSON-LD schema block.`,
        recommendation: 'Add appropriate Organization, Article, FAQ, Product, or Service schema where relevant.',
        affectedUrls: schemaMissing.slice(0, 6).map(page => page.url)
      }));
    }

    if (weakH1.length > 0) {
      findings.push(makeFinding({
        severity: 'medium',
        category: 'content-structure',
        title: 'H1 structure is inconsistent across sampled pages',
        detail: `${weakH1.length} pages had either no H1 or multiple H1 tags.`,
        recommendation: 'Keep a clear single primary heading for most indexable templates.',
        affectedUrls: weakH1.slice(0, 6).map(page => page.url)
      }));
    }

    if (thinContent.length > 0) {
      findings.push(makeFinding({
        severity: 'medium',
        category: 'content-quality',
        title: 'Some sampled pages appear thin on visible copy',
        detail: `${thinContent.length} sampled pages had fewer than roughly 250 visible words.`,
        recommendation: 'Strengthen thin pages with clearer topical depth, trust signals, and supporting detail.',
        affectedUrls: thinContent.slice(0, 6).map(page => page.url)
      }));
    }

    if (duplicateTitleUrls.length > 0) {
      findings.push(makeFinding({
        severity: 'medium',
        category: 'cannibalization',
        title: 'Duplicate titles were found in the live page sample',
        detail: 'Multiple sampled pages appear to share the same title tag, which can blur intent targeting.',
        recommendation: 'Rewrite duplicate titles so each page targets a distinct topic or conversion purpose.',
        affectedUrls: duplicateTitleUrls
      }));
    }
  }

  sortFindings(findings);

  const severityCounts = countBy(findings.map(item => item.severity));
  const schemaCoveragePercent = pages.length === 0
    ? 'unknown'
    : `${Math.round((pages.filter(page => page.schemaCount > 0).length / pages.length) * 100)}%`;

  return {
    ...audit,
    summary: {
      ...audit.summary,
      issueCount: findings.length,
      criticalCount: severityCounts.critical || 0,
      highCount: severityCounts.high || 0,
      mediumCount: severityCounts.medium || 0,
      lowCount: severityCounts.low || 0,
      livePageCount: pages.length,
      fetchFailureCount: failed.length,
      schemaCoverage: schemaCoveragePercent
    },
    liveAudit: {
      attemptedCount: liveAudit.attemptedCount,
      inspectedPages: pages,
      failedPages: failed
    },
    findings,
    quickWins: findings.filter(item => item.severity === 'critical' || item.severity === 'high').slice(0, 5)
  };
}
