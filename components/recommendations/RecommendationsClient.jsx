'use client';

import { useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import Link from 'next/link';
import { loadLatestAudit } from '@/lib/stage2/auditStore';
import { loadSubmissionHistory } from '@/lib/stage3/historyStore';
import { saveLatestRecommendations } from '@/lib/stage4/recommendationStore';
import { getLatestArtifact, getStagePayloads } from '@/lib/stageState/projectState';
import { useProjectSnapshot } from '@/lib/stageState/useProjectSnapshot';

const columnHelper = createColumnHelper();

const columns = [
  columnHelper.accessor('pillar', {
    header: 'Pillar',
    cell: info => <span className="pill">{info.getValue()}</span>
  }),
  columnHelper.accessor('title', {
    header: 'Recommendation',
    cell: info => (
      <div>
        <strong>{info.getValue()}</strong>
        <p className="metric-detail">{info.row.original.why}</p>
      </div>
    )
  }),
  columnHelper.accessor('impact', {
    header: 'Impact'
  }),
  columnHelper.accessor('effort', {
    header: 'Effort'
  }),
  columnHelper.accessor('priorityScore', {
    header: 'Priority'
  })
];

async function requestRecommendations(payload) {
  const response = await fetch('/api/stage4/recommend', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Could not generate recommendations.');
  }

  return result;
}

function Summary({ summary }) {
  const items = [
    ['Recommendations', summary.recommendationCount],
    ['Source issues', summary.sourceIssueCount],
    ['Submission coverage', summary.submissionCoverage],
    ['Top priority', summary.highestPriority]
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

export function RecommendationsClient() {
  const localAudit = useMemo(() => loadLatestAudit(), []);
  const localSubmissionHistory = useMemo(() => loadSubmissionHistory(), []);
  const { snapshot } = useProjectSnapshot(localAudit?.projectKey);
  const audit = getLatestArtifact(snapshot, 'stage2') || localAudit;
  const submissionHistory = getStagePayloads(snapshot, 'stage3') || localSubmissionHistory;
  const mutation = useMutation({
    mutationFn: requestRecommendations,
    onSuccess(result) {
      saveLatestRecommendations(result);
    }
  });

  const table = useReactTable({
    data: mutation.data?.recommendations || [],
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  const canGenerate = Boolean(audit?.findings?.length);

  return (
    <div className="workspace-shell">
      <section className="workspace-card">
        <p className="eyebrow">Stage 4</p>
        <h1 className="workspace-title">SEO and GEO recommendation engine.</h1>
        <p className="workspace-copy">
          This stage converts the latest audit findings into structured action plans for metadata, schema, content, internal linking, indexation, and AI visibility.
        </p>
        <div className="workspace-actions">
          <Link href="/workspace" className="button ghost">Back to Stage 2</Link>
          <Link href="/submissions" className="button ghost">Back to Stage 3</Link>
          <Link href="/distribution" className="button ghost">Stage 5 distribution</Link>
          <button
            className="button dark"
            type="button"
            disabled={!canGenerate || mutation.isPending}
            onClick={() => mutation.mutate({ audit, submissionHistory })}
          >
            {mutation.isPending ? 'Generating...' : 'Generate recommendations'}
          </button>
        </div>
      </section>

      {!canGenerate && (
        <section className="workspace-card">
          <div className="empty-state">
            <p className="workspace-copy">Run a Stage 2 audit first so Stage 4 has baseline findings to work from.</p>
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

      {mutation.data && (
        <>
          <section className="workspace-card">
            <p className="eyebrow">Summary</p>
            <h2>Recommendation overview</h2>
            <Summary summary={mutation.data.summary} />
          </section>

          <div className="workspace-grid">
            <section className="workspace-card">
              <p className="eyebrow">Roadmap</p>
              <h2>Suggested rollout order</h2>
              <div className="issue-list">
                {mutation.data.roadmap.map(bucket => (
                  <article key={bucket.horizon} className="issue-item">
                    <div className="issue-meta">
                      <span className="pill">{bucket.horizon}</span>
                    </div>
                    <h3>{bucket.horizon}</h3>
                    <p>{bucket.items.length > 0 ? bucket.items.join(' | ') : 'No items in this horizon yet.'}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="workspace-card">
              <p className="eyebrow">Top actions</p>
              <h2>Highest-priority recommendation cards</h2>
              <div className="issue-list">
                {mutation.data.recommendations.slice(0, 4).map(item => (
                  <article key={item.id} className="issue-item">
                    <div className="issue-meta">
                      <span className="pill">{item.pillar}</span>
                      <span className="pill">Priority {item.priorityScore}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.why}</p>
                    <p className="metric-detail"><strong>Success metric:</strong> {item.successMetric}</p>
                    <p className="metric-detail"><strong>AI visibility angle:</strong> {item.aiVisibilityAngle}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <section className="table-shell">
            <div className="table-header">
              <div>
                <p className="eyebrow">Recommendation table</p>
                <h2>Prioritized recommendations</h2>
                <p className="table-caption">This turns raw findings into sequenced actions with pillar, effort, impact, and priority scores.</p>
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

          <section className="workspace-card">
            <p className="eyebrow">Implementation details</p>
            <h2>Action breakdown</h2>
            <div className="issue-list">
              {mutation.data.recommendations.map(item => (
                <article key={item.id} className="issue-item">
                  <div className="issue-meta">
                    <span className="pill">{item.pillar}</span>
                    <span className="pill">{item.impact} impact</span>
                    <span className="pill">{item.effort} effort</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.why}</p>
                  <p className="metric-detail"><strong>Actions:</strong> {item.actions.join(' ')}</p>
                  {item.targetUrls.length > 0 && (
                    <p className="metric-detail"><strong>Target URLs:</strong> {item.targetUrls.join(' | ')}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
