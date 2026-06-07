'use client';

import Link from 'next/link';
import { loadLatestAudit } from '@/lib/stage2/auditStore';
import { loadSubmissionHistory } from '@/lib/stage3/historyStore';
import { loadLatestRecommendations } from '@/lib/stage4/recommendationStore';
import { loadDistributionHistory } from '@/lib/stage5/distributionStore';
import { loadLatestReport } from '@/lib/stage6/reportStore';
import { loadMonetizationHistory } from '@/lib/stage7/monetizationStore';
import { getLatestArtifact, getStagePayloads } from '@/lib/stageState/projectState';
import { useProjectSnapshot } from '@/lib/stageState/useProjectSnapshot';

export function EmbeddedDashboard() {
  const localAudit = loadLatestAudit();
  const { snapshot } = useProjectSnapshot(localAudit?.projectKey);
  const audit = getLatestArtifact(snapshot, 'stage2') || localAudit;
  const submissions = getStagePayloads(snapshot, 'stage3') || loadSubmissionHistory();
  const recommendationsReport = getLatestArtifact(snapshot, 'stage4') || loadLatestRecommendations();
  const distributionPlans = getStagePayloads(snapshot, 'stage5') || loadDistributionHistory();
  const report = getLatestArtifact(snapshot, 'stage6') || loadLatestReport();
  const monetizationPlans = getStagePayloads(snapshot, 'stage7') || loadMonetizationHistory();
  const latestMonetization = monetizationPlans[0];

  return (
    <div className="embed-shell">
      <section className="workspace-card embed-card">
        <div className="embed-topline">
          <div>
            <p className="eyebrow">Stage 8</p>
            <h1 className="embed-title">Embedded visibility snapshot</h1>
            <p className="workspace-copy">
              A compact dashboard intended for embedding inside another app or admin surface.
            </p>
          </div>
          <div className="workspace-actions">
            <Link href="/reporting" className="button ghost compact">Open full reporting</Link>
          </div>
        </div>

        <div className="summary-grid">
          <article className="summary-card">
            <span>Project</span>
            <strong>{audit?.summary?.projectName || report?.projectName || 'No audit yet'}</strong>
          </article>
          <article className="summary-card">
            <span>Open issues</span>
            <strong>{audit?.summary?.issueCount || 0}</strong>
          </article>
          <article className="summary-card">
            <span>Recommendations</span>
            <strong>{recommendationsReport?.summary?.recommendationCount || 0}</strong>
          </article>
          <article className="summary-card">
            <span>Monetization status</span>
            <strong>{latestMonetization?.summary?.scenarioType || 'No scenario yet'}</strong>
          </article>
        </div>
      </section>

      <div className="embed-grid">
        <section className="workspace-card embed-card">
          <p className="eyebrow">Execution</p>
          <h2>Operations pulse</h2>
          <div className="issue-list">
            <article className="issue-item">
              <h3>Submissions</h3>
              <p>{submissions.length} recorded runs</p>
            </article>
            <article className="issue-item">
              <h3>Distribution</h3>
              <p>{distributionPlans.length} saved plans</p>
            </article>
            <article className="issue-item">
              <h3>Reporting</h3>
              <p>{report?.metrics?.length || 0} exact persisted metrics</p>
            </article>
          </div>
        </section>

        <section className="workspace-card embed-card">
          <p className="eyebrow">Headless use</p>
          <h2>API and embed surfaces</h2>
          <div className="issue-list">
            <article className="issue-item">
              <h3>Snapshot API</h3>
              <p>POST to `/api/headless/snapshot` with a `projectKey` or stage payloads to receive a compact machine-friendly snapshot backed by persisted artifacts.</p>
            </article>
            <article className="issue-item">
              <h3>Embedded route</h3>
              <p>Use `/embed/overview` as a lightweight in-app view with reduced chrome.</p>
            </article>
            <article className="issue-item">
              <h3>SDK helpers</h3>
              <p>Use the package helpers to call stage endpoints or build an external wrapper around the headless API.</p>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
