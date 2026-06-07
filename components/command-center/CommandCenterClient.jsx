'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { loadLatestAudit } from '@/lib/stage2/auditStore';
import { loadSubmissionHistory } from '@/lib/stage3/historyStore';
import { loadLatestRecommendations } from '@/lib/stage4/recommendationStore';
import { loadDistributionHistory } from '@/lib/stage5/distributionStore';
import { loadLatestReport } from '@/lib/stage6/reportStore';
import { loadMonetizationHistory } from '@/lib/stage7/monetizationStore';
import { stageBlueprints } from '@/lib/command-center/blueprints';
import { getLatestArtifact, getStagePayloads } from '@/lib/stageState/projectState';
import { useProjectSnapshot } from '@/lib/stageState/useProjectSnapshot';

function buildStageState({
  audit,
  submissions,
  recommendations,
  distributionPlans,
  report,
  monetizationHistory
}) {
  const monetizationPlan = monetizationHistory[0] || null;

  return {
    stage2: {
      complete: Boolean(audit?.summary),
      detail: audit?.summary
        ? `${audit.summary.issueCount} issues across ${audit.summary.urlCount} imported URLs`
        : 'No audit baseline yet.'
    },
    stage3: {
      complete: submissions.length > 0,
      detail: submissions.length > 0
        ? `${submissions.length} submission run${submissions.length === 1 ? '' : 's'} recorded`
        : 'No submission runs recorded yet.'
    },
    stage4: {
      complete: Boolean(recommendations?.recommendations?.length),
      detail: recommendations?.recommendations?.length
        ? `${recommendations.recommendations.length} recommendations available`
        : 'No recommendation plan saved yet.'
    },
    stage5: {
      complete: distributionPlans.length > 0,
      detail: distributionPlans.length > 0
        ? `${distributionPlans.length} distribution plan${distributionPlans.length === 1 ? '' : 's'} saved`
        : 'No distribution plans saved yet.'
    },
    stage6: {
      complete: Boolean(report?.metrics?.length),
      detail: report?.metrics?.length
        ? `${report.metrics.length} exact internal metrics in the latest report`
        : 'No proof-first report generated yet.'
    },
    stage7: {
      complete: Boolean(monetizationPlan),
      detail: monetizationPlan
        ? monetizationPlan.summary?.scenarioType || 'Scenario saved'
        : 'No monetization scenario generated yet.'
    },
    stage8: {
      complete: true,
      detail: 'Headless and embedded surfaces are available.'
    }
  };
}

function buildNextActions(states) {
  const actions = [];

  if (!states.stage2.complete) {
    actions.push({
      id: 'run-audit',
      title: 'Create the baseline',
      body: 'Start with Stage 2 so every later recommendation and report has a real evidence base.',
      href: '/workspace'
    });
  }

  if (states.stage2.complete && !states.stage3.complete) {
    actions.push({
      id: 'submit-engines',
      title: 'Route discovery signals',
      body: 'Prepare search-engine notifications and log exactly what was sent.',
      href: '/submissions'
    });
  }

  if (states.stage2.complete && !states.stage4.complete) {
    actions.push({
      id: 'generate-recommendations',
      title: 'Turn evidence into actions',
      body: 'Generate prioritized recommendations from the latest audit and connector history.',
      href: '/recommendations'
    });
  }

  if (states.stage4.complete && !states.stage5.complete) {
    actions.push({
      id: 'plan-distribution',
      title: 'Amplify the strongest ideas',
      body: 'Build a distribution plan before you try to interpret business impact.',
      href: '/distribution'
    });
  }

  if (states.stage2.complete && states.stage4.complete && !states.stage6.complete) {
    actions.push({
      id: 'generate-report',
      title: 'Produce a proof-first report',
      body: 'Generate exact internal reporting without inventing traffic, click, or revenue numbers.',
      href: '/reporting'
    });
  }

  if (states.stage6.complete && !states.stage7.complete) {
    actions.push({
      id: 'monetization-scenarios',
      title: 'Plan commercial paths honestly',
      body: 'Create offer and funnel scenarios while clearly labeling assumptions as scenarios, not measured facts.',
      href: '/monetization-workspace'
    });
  }

  return actions;
}

export function CommandCenterClient() {
  const localAudit = loadLatestAudit();
  const { projectKey, snapshot, isLoading, error } = useProjectSnapshot(localAudit?.projectKey);
  const audit = getLatestArtifact(snapshot, 'stage2') || localAudit;
  const submissions = getStagePayloads(snapshot, 'stage3') || loadSubmissionHistory();
  const recommendations = getLatestArtifact(snapshot, 'stage4') || loadLatestRecommendations();
  const distributionPlans = getStagePayloads(snapshot, 'stage5') || loadDistributionHistory();
  const report = getLatestArtifact(snapshot, 'stage6') || loadLatestReport();
  const monetizationHistory = getStagePayloads(snapshot, 'stage7') || loadMonetizationHistory();

  const states = useMemo(
    () => buildStageState({ audit, submissions, recommendations, distributionPlans, report, monetizationHistory }),
    [audit, submissions, recommendations, distributionPlans, report, monetizationHistory]
  );

  const completedStages = stageBlueprints.filter(stage => states[stage.id]?.complete).length;
  const readinessScore = Math.round((completedStages / stageBlueprints.length) * 100);
  const nextActions = buildNextActions(states);

  return (
    <div className="workspace-shell">
      <section className="workspace-card command-hero">
        <div>
          <p className="eyebrow">Command Center</p>
          <h1 className="workspace-title">One operating surface for search visibility work.</h1>
          <p className="workspace-copy">
            This command center borrows the strongest workflow pattern from the best platforms in the category: one project-level home that shows what is done, what is missing, and what can be stated as fact versus scenario.
          </p>
        </div>
        <div className="command-stats">
          <article className="summary-card">
            <span>Project</span>
            <strong>{audit?.summary?.projectName || 'No project baseline yet'}</strong>
          </article>
          <article className="summary-card">
            <span>Primary domain</span>
            <strong>{audit?.summary?.primaryDomain || 'Connect a domain in Stage 2'}</strong>
          </article>
          <article className="summary-card">
            <span>Workflow readiness</span>
            <strong>{readinessScore}%</strong>
          </article>
          <article className="summary-card">
            <span>Evidence policy</span>
            <strong>Facts first</strong>
          </article>
          <article className="summary-card">
            <span>Persistence</span>
            <strong>{projectKey ? (isLoading ? 'Loading' : 'Shared') : 'Local'}</strong>
          </article>
        </div>
        {error && (
          <p className="workspace-note">Shared project records could not be loaded, so this view is using local fallback state.</p>
        )}
      </section>

      <div className="workspace-grid command-grid">
        <section className="workspace-card">
          <p className="eyebrow">Journey</p>
          <h2>Stage progression</h2>
          <div className="stage-rail">
            {stageBlueprints.map(stage => {
              const state = states[stage.id];
              return (
                <article key={stage.id} className={`stage-card ${state.complete ? 'is-complete' : 'is-pending'}`}>
                  <div className="issue-meta">
                    <span className="pill">{stage.id.toUpperCase()}</span>
                    <span className={`severity-badge ${state.complete ? 'low' : 'medium'}`}>
                      {state.complete ? stage.completionLabel : stage.pendingLabel}
                    </span>
                  </div>
                  <h3>{stage.label}</h3>
                  <p>{stage.description}</p>
                  <p className="metric-detail"><strong>Status:</strong> {state.detail}</p>
                  <p className="metric-detail"><strong>Evidence:</strong> {stage.evidenceMode}</p>
                  <Link href={stage.href} className="button ghost compact">Open stage</Link>
                </article>
              );
            })}
          </div>
        </section>

        <section className="workspace-stack">
          <div className="workspace-card">
            <p className="eyebrow">Next best actions</p>
            <h2>Recommended workflow</h2>
            {nextActions.length > 0 ? (
              <div className="issue-list">
                {nextActions.map(action => (
                  <article key={action.id} className="issue-item">
                    <h3>{action.title}</h3>
                    <p>{action.body}</p>
                    <Link href={action.href} className="button dark compact">Go there</Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p className="workspace-copy">The full stage path has been exercised locally. Next, wire live external connectors so the evidence layer can expand beyond internal activity.</p>
              </div>
            )}
          </div>

          <div className="workspace-card">
            <p className="eyebrow">Proof boundaries</p>
            <h2>What the app can claim honestly</h2>
            <div className="issue-list">
              <article className="issue-item">
                <h3>Exact today</h3>
                <p>Audit counts, persisted stage runs, generated plans, and internal app activity with attached proof metadata.</p>
              </article>
              <article className="issue-item">
                <h3>Scenario only</h3>
                <p>Stage 7 monetization paths remain planning scenarios until CRM, analytics, or commerce systems are connected.</p>
              </article>
              <article className="issue-item">
                <h3>Not measured yet</h3>
                <p>Search clicks, impressions, CTR, sessions, conversions, and revenue should remain blank until external systems provide measured evidence.</p>
              </article>
            </div>
          </div>
        </section>
      </div>

      <section className="workspace-card">
        <p className="eyebrow">Platform qualities</p>
        <h2>Why this shell is easier to extend</h2>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>Workflow-first navigation</h3>
            <p>The app now has a command-center layer inspired by unified project homes from leading platforms rather than isolated tool pages.</p>
          </article>
          <article className="feature-card">
            <h3>Connector abstraction</h3>
            <p>Search, analytics, CRM, and commerce integrations can plug into one registry and runtime instead of stage-specific code paths.</p>
          </article>
          <article className="feature-card">
            <h3>Proof-aware reporting</h3>
            <p>Every stage can distinguish exact internal evidence, derived guidance, and non-measured scenarios so trust does not erode over time.</p>
          </article>
          <article className="feature-card">
            <h3>Headless-ready</h3>
            <p>Embedded and API consumers can use the same artifacts and stage logic instead of reimplementing visibility workflows in another app.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
