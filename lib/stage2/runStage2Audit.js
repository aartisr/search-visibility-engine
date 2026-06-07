import { resolveImportedUrls } from './sitemap';
import { mergeLiveAudit, runHeuristicAudit } from './auditEngine';
import { inspectLivePages } from './livePageAudit';

const asString = value => typeof value === 'string' ? value.trim() : '';

export async function runStage2Audit(payload) {
  const project = {
    projectName: asString(payload?.projectName) || 'Untitled project',
    primaryDomain: asString(payload?.primaryDomain),
    sitemapMode: asString(payload?.sitemapMode) || 'xml',
    sitemapInput: asString(payload?.sitemapInput),
    sitemapUrl: asString(payload?.sitemapUrl),
    region: asString(payload?.region),
    businessType: asString(payload?.businessType),
    primaryGoal: asString(payload?.primaryGoal)
  };

  const importedUrls = await resolveImportedUrls(project);
  const heuristicAudit = runHeuristicAudit({ project, urls: importedUrls });
  const liveAudit = await inspectLivePages(importedUrls, { limit: 8 });
  const audit = mergeLiveAudit(heuristicAudit, liveAudit, project);

  return {
    ok: true,
    project,
    importedCount: importedUrls.length,
    ...audit
  };
}
