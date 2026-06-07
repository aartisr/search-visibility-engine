'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import Link from 'next/link';
import { loadLatestAudit } from '@/lib/stage2/auditStore';
import { loadSubmissionHistory } from '@/lib/stage3/historyStore';
import { loadLatestRecommendations } from '@/lib/stage4/recommendationStore';
import { loadDistributionHistory, saveDistributionHistory } from '@/lib/stage5/distributionStore';
import { getLatestArtifact, getStagePayloads } from '@/lib/stageState/projectState';
import { useProjectSnapshot } from '@/lib/stageState/useProjectSnapshot';

const columnHelper = createColumnHelper();

const queueColumns = [
  columnHelper.accessor('title', {
    header: 'Asset',
    cell: info => (
      <div>
        <strong>{info.getValue()}</strong>
        <p className="metric-detail">{info.row.original.summary}</p>
      </div>
    )
  }),
  columnHelper.accessor('type', { header: 'Type' }),
  columnHelper.accessor('sourceRecommendation', { header: 'Source' }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: info => <span className="pill">{info.getValue()}</span>
  })
];

async function requestDistributionPlan(payload) {
  const response = await fetch('/api/stage5/distribution', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Could not generate distribution plan.');
  }

  return result.plan;
}

function SummaryCards({ summary }) {
  const items = [
    ['Planned channels', summary.plannedChannels],
    ['Queued assets', summary.queuedAssets],
    ['Source recommendations', summary.sourceRecommendations],
    ['Submission runs referenced', summary.submissionRunsReferenced]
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

export function DistributionClient() {
  const localAudit = loadLatestAudit();
  const { snapshot } = useProjectSnapshot(localAudit?.projectKey);
  const audit = getLatestArtifact(snapshot, 'stage2') || localAudit;
  const recommendations = getLatestArtifact(snapshot, 'stage4') || loadLatestRecommendations();
  const submissionHistory = getStagePayloads(snapshot, 'stage3') || loadSubmissionHistory();
  const persistedHistory = getStagePayloads(snapshot, 'stage5');
  const [campaignName, setCampaignName] = useState('Authority and launch amplification');
  const [history, setHistory] = useState(() => loadDistributionHistory());
  const visibleHistory = persistedHistory || history;

  const mutation = useMutation({
    mutationFn: requestDistributionPlan,
    onSuccess(plan) {
      const nextHistory = [plan, ...visibleHistory].slice(0, 10);
      setHistory(nextHistory);
      saveDistributionHistory(nextHistory);
    }
  });

  const table = useReactTable({
    data: mutation.data?.contentQueue || [],
    columns: queueColumns,
    getCoreRowModel: getCoreRowModel()
  });

  const ready = Boolean(audit?.findings?.length && recommendations?.recommendations?.length);

  return (
    <div className="workspace-shell">
      <section className="workspace-card">
        <p className="eyebrow">Stage 5</p>
        <h1 className="workspace-title">Distribution engine and campaign queue.</h1>
        <p className="workspace-copy">
          This stage turns recommendations into channel plans, repurposing assets, and execution logs for social, microsite, and owned-media distribution.
        </p>
        <div className="workspace-actions">
          <Link href="/recommendations" className="button ghost">Back to Stage 4</Link>
          <Link href="/submissions" className="button ghost">Back to Stage 3</Link>
          <Link href="/reporting" className="button ghost">Stage 6 reporting</Link>
        </div>
      </section>

      {!ready && (
        <section className="workspace-card">
          <div className="empty-state">
            <p className="workspace-copy">Run Stage 2 and generate Stage 4 recommendations first so Stage 5 has source material to distribute.</p>
          </div>
        </section>
      )}

      {ready && (
        <>
          <section className="workspace-panel">
            <div className="workspace-stack">
              <div>
                <p className="eyebrow">Campaign planner</p>
                <h2>Create distribution plan</h2>
                <p className="workspace-note">The planner uses your latest audit and recommendations to build a distribution queue and channel playbook.</p>
              </div>
              <label>
                Campaign name
                <input value={campaignName} onChange={event => setCampaignName(event.target.value)} />
              </label>
              <div className="workspace-actions">
                <button
                  className="button dark"
                  type="button"
                  onClick={() => mutation.mutate({ audit, recommendations, submissionHistory, campaignName })}
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? 'Planning...' : 'Generate distribution plan'}
                </button>
              </div>
              {mutation.error && (
                <div className="issue-item">
                  <span className="severity-badge critical">Error</span>
                  <p className="workspace-copy">{mutation.error.message}</p>
                </div>
              )}
            </div>
          </section>

          {mutation.data && (
            <>
              <section className="workspace-card">
                <p className="eyebrow">Summary</p>
                <h2>{mutation.data.campaignName}</h2>
                <SummaryCards summary={mutation.data.summary} />
              </section>

              <div className="workspace-grid">
                <section className="workspace-card">
                  <p className="eyebrow">Channel plans</p>
                  <h2>Distribution playbook by channel</h2>
                  <div className="issue-list">
                    {mutation.data.channelPlans.map(channel => (
                      <article key={channel.id} className="issue-item">
                        <div className="issue-meta">
                          <span className="pill">{channel.label}</span>
                          <span className="pill">{channel.cadence}</span>
                        </div>
                        <h3>{channel.format}</h3>
                        <p>{channel.angle}</p>
                        <p className="metric-detail"><strong>Hooks:</strong> {channel.contentHooks.join(' | ')}</p>
                        <p className="metric-detail"><strong>CTA:</strong> {channel.cta}</p>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="workspace-card">
                  <p className="eyebrow">Execution log</p>
                  <h2>Operational queue</h2>
                  <div className="issue-list">
                    {mutation.data.executionLog.map(item => (
                      <article key={item.id} className="issue-item">
                        <div className="issue-meta">
                          <span className="pill">{item.channel}</span>
                          <span className="pill">{item.status}</span>
                        </div>
                        <h3>{item.step}</h3>
                        <p>Owner: {item.owner}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>

              <section className="table-shell">
                <div className="table-header">
                  <div>
                    <p className="eyebrow">Content queue</p>
                    <h2>Repurposing assets</h2>
                    <p className="table-caption">Each queued asset is derived from top recommendations so distribution work stays tied to measurable visibility improvements.</p>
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
            <h2>Saved distribution plans</h2>
            {visibleHistory.length > 0 ? (
              <div className="issue-list">
                {visibleHistory.map(plan => (
                  <article key={plan.planId} className="issue-item">
                    <div className="issue-meta">
                      <span className="pill">{plan.campaignName}</span>
                      <span className="pill">{new Date(plan.generatedAt).toLocaleString()}</span>
                    </div>
                    <h3>{plan.projectName}</h3>
                    <p>{plan.primaryDomain}</p>
                    <p className="metric-detail"><strong>Channels:</strong> {plan.summary.plannedChannels} | <strong>Assets:</strong> {plan.summary.queuedAssets}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p className="workspace-copy">No saved distribution plans yet. Generate the first plan to start building a repeatable campaign log.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
