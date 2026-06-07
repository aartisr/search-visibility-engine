'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import Link from 'next/link';
import { loadLatestAudit } from '@/lib/stage2/auditStore';
import { loadLatestRecommendations } from '@/lib/stage4/recommendationStore';
import { loadDistributionHistory } from '@/lib/stage5/distributionStore';
import { loadLatestReport } from '@/lib/stage6/reportStore';
import { loadMonetizationHistory, saveMonetizationHistory } from '@/lib/stage7/monetizationStore';
import { getLatestArtifact, getStagePayloads } from '@/lib/stageState/projectState';
import { useProjectSnapshot } from '@/lib/stageState/useProjectSnapshot';

const columnHelper = createColumnHelper();

const funnelColumns = [
  columnHelper.accessor('stage', { header: 'Funnel stage' }),
  columnHelper.accessor('count', { header: 'Measured status' })
];

async function requestMonetizationPlan(payload) {
  const response = await fetch('/api/stage7/monetize', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Could not generate monetization plan.');
  }

  return result.plan;
}

function SummaryCards({ summary }) {
  const items = [
    ['Offers', summary.offerCount],
    ['Experiments', summary.experimentCount],
    ['Scenario type', summary.scenarioType],
    ['Exact reporting backed', summary.exactReportingBacked ? 'Yes' : 'No']
  ];

  return (
    <div className="summary-grid">
      {items.map(([label, value]) => (
        <article key={label} className="summary-card">
          <span>{label}</span>
          <strong>{value}</strong>
        </article>
      ))}
    </div>
  );
}

export function MonetizationClient() {
  const localAudit = loadLatestAudit();
  const { snapshot } = useProjectSnapshot(localAudit?.projectKey);
  const audit = getLatestArtifact(snapshot, 'stage2') || localAudit;
  const recommendationsReport = getLatestArtifact(snapshot, 'stage4') || loadLatestRecommendations();
  const distributionPlans = getStagePayloads(snapshot, 'stage5') || loadDistributionHistory();
  const report = getLatestArtifact(snapshot, 'stage6') || loadLatestReport();
  const persistedHistory = getStagePayloads(snapshot, 'stage7');
  const [history, setHistory] = useState(() => loadMonetizationHistory());
  const visibleHistory = persistedHistory || history;

  const mutation = useMutation({
    mutationFn: requestMonetizationPlan,
    onSuccess(plan) {
      const nextHistory = [plan, ...visibleHistory].slice(0, 10);
      setHistory(nextHistory);
      saveMonetizationHistory(nextHistory);
    }
  });

  const plan = mutation.data;
  const table = useReactTable({
    data: plan?.funnel || [],
    columns: funnelColumns,
    getCoreRowModel: getCoreRowModel()
  });

  const ready = Boolean(audit?.summary && recommendationsReport?.recommendations?.length && report?.metrics?.length);

  return (
    <div className="workspace-shell">
      <section className="workspace-card">
        <p className="eyebrow">Stage 7</p>
        <h1 className="workspace-title">Monetization workspace and scenario planning.</h1>
        <p className="workspace-copy">
          This stage connects visibility work to offers, CTA experiments, and monetization planning. It does not present revenue or conversion estimates as measured facts.
        </p>
        <div className="workspace-actions">
          <Link href="/reporting" className="button ghost">Back to Stage 6</Link>
          <Link href="/distribution" className="button ghost">Back to Stage 5</Link>
          <Link href="/embed/overview" className="button ghost">Stage 8 embed</Link>
          <button
            className="button dark"
            type="button"
            disabled={!ready || mutation.isPending}
            onClick={() => mutation.mutate({ audit, recommendationsReport, distributionPlans, report })}
          >
            {mutation.isPending ? 'Modeling...' : 'Generate monetization plan'}
          </button>
        </div>
      </section>

      {!ready && (
        <section className="workspace-card">
          <div className="empty-state">
            <p className="workspace-copy">Run through Stages 2, 4, and 6 first so monetization planning has audit, recommendation, and reporting context.</p>
          </div>
        </section>
      )}

      {mutation.error && (
        <section className="workspace-card">
          <article className="issue-item">
            <span className="severity-badge critical">Error</span>
            <p className="workspace-copy">{mutation.error.message}</p>
          </article>
        </section>
      )}

      {plan && (
        <>
          <section className="workspace-card">
            <p className="eyebrow">Summary</p>
            <h2>{plan.projectName}</h2>
            <p className="workspace-copy">{plan.primaryDomain}</p>
            <SummaryCards summary={plan.summary} />
          </section>

          <div className="workspace-grid">
            <section className="workspace-card">
              <p className="eyebrow">Offers</p>
              <h2>Revenue paths</h2>
              <div className="issue-list">
                {plan.offers.map(offer => (
                  <article key={offer.id} className="issue-item">
                    <div className="issue-meta">
                      <span className="pill">{offer.type}</span>
                      <span className="pill">{offer.targetMetric}</span>
                    </div>
                    <h3>{offer.title}</h3>
                    <p>{offer.summary}</p>
                    <p className="metric-detail"><strong>CTA:</strong> {offer.cta}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="workspace-card">
              <p className="eyebrow">Experiments</p>
              <h2>CTA and funnel tests</h2>
              <div className="issue-list">
                {plan.experiments.map(experiment => (
                  <article key={experiment.id} className="issue-item">
                    <div className="issue-meta">
                      <span className="pill">{experiment.status}</span>
                      <span className="pill">{experiment.successMetric}</span>
                    </div>
                    <h3>{experiment.name}</h3>
                    <p>{experiment.hypothesis}</p>
                    <p className="metric-detail"><strong>Variants:</strong> {experiment.variants.join(' | ')}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <section className="workspace-card">
              <p className="eyebrow">Revenue model</p>
            <h2>Revenue planning scenario</h2>
            <div className="issue-list">
              <article className="issue-item">
                <p className="metric-detail"><strong>Model:</strong> {plan.monetizationModel}</p>
                <p className="metric-detail"><strong>Scenario type:</strong> {plan.revenueScenario.scenarioType}</p>
                <p className="metric-detail"><strong>Traffic band:</strong> {plan.revenueScenario.scenarioTrafficBand}</p>
                <p className="metric-detail"><strong>Conversion band:</strong> {plan.revenueScenario.scenarioConversionBand}</p>
              </article>
              {plan.revenueScenario.assumptions.map(assumption => (
                <article key={assumption} className="issue-item">
                  <p>{assumption}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="table-shell">
            <div className="table-header">
              <div>
                <p className="eyebrow">Funnel</p>
                <h2>Funnel measurement status</h2>
                <p className="table-caption">This section intentionally avoids fake numbers. Live funnel counts should appear here only after analytics and CRM tracking are connected.</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map(header => (
                        <th key={header.id}>
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map(row => (
                    <tr key={row.id}>
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <section className="workspace-card">
        <p className="eyebrow">History</p>
        <h2>Saved monetization plans</h2>
        {visibleHistory.length > 0 ? (
          <div className="issue-list">
            {visibleHistory.map(item => (
              <article key={item.planId} className="issue-item">
                <div className="issue-meta">
                  <span className="pill">{item.monetizationModel}</span>
                  <span className="pill">{new Date(item.generatedAt).toLocaleString()}</span>
                </div>
                <h3>{item.projectName}</h3>
                <p>{item.primaryDomain}</p>
                <p className="metric-detail"><strong>Scenario:</strong> {item.summary.scenarioType}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="workspace-copy">No monetization plans yet. Generate the first plan to log offers, experiments, and revenue-planning scenarios.</p>
          </div>
        )}
      </section>
    </div>
  );
}
