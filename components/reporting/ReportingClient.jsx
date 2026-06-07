'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import Link from 'next/link';
import { loadLatestAudit } from '@/lib/stage2/auditStore';
import { loadSubmissionHistory } from '@/lib/stage3/historyStore';
import { loadLatestRecommendations } from '@/lib/stage4/recommendationStore';
import { loadDistributionHistory } from '@/lib/stage5/distributionStore';
import { loadLatestReport, saveLatestReport } from '@/lib/stage6/reportStore';
import { getLatestArtifact, getStagePayloads } from '@/lib/stageState/projectState';
import { useProjectSnapshot } from '@/lib/stageState/useProjectSnapshot';

const columnHelper = createColumnHelper();

const metricColumns = [
  columnHelper.accessor('label', { header: 'Metric' }),
  columnHelper.accessor('exactValue', { header: 'Exact value' }),
  columnHelper.accessor('proof', { header: 'Proof' }),
  columnHelper.accessor('evidenceType', { header: 'Evidence' })
];

async function requestReport(payload) {
  const response = await fetch('/api/stage6/report', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Could not generate report.');
  }

  return result.report;
}

function SummaryCards({ summary }) {
  const items = [
    ['Audit issues', summary.issueCount],
    ['Submission runs', summary.submissionRuns],
    ['Recommendations', summary.recommendationCount],
    ['Distribution plans', summary.distributionPlans]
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

export function ReportingClient() {
  const localAudit = loadLatestAudit();
  const { snapshot } = useProjectSnapshot(localAudit?.projectKey);
  const audit = getLatestArtifact(snapshot, 'stage2') || localAudit;
  const submissions = getStagePayloads(snapshot, 'stage3') || loadSubmissionHistory();
  const recommendationsReport = getLatestArtifact(snapshot, 'stage4') || loadLatestRecommendations();
  const distributionPlans = getStagePayloads(snapshot, 'stage5') || loadDistributionHistory();
  const persistedReport = getLatestArtifact(snapshot, 'stage6');
  const [storedReport, setStoredReport] = useState(() => loadLatestReport());

  const mutation = useMutation({
    mutationFn: requestReport,
    onSuccess(report) {
      saveLatestReport(report);
      setStoredReport(report);
    }
  });

  const report = mutation.data || persistedReport || storedReport;
  const table = useReactTable({
    data: report?.metrics || [],
    columns: metricColumns,
    getCoreRowModel: getCoreRowModel()
  });

  const ready = Boolean(audit?.summary && recommendationsReport?.recommendations?.length);

  return (
    <div className="workspace-shell">
      <section className="workspace-card">
        <p className="eyebrow">Stage 6</p>
        <h1 className="workspace-title">Reporting and attribution workspace.</h1>
        <p className="workspace-copy">
          This stage synthesizes activity from Stages 2 through 5 into exact app-activity counts, an attribution timeline, and proof notes. It does not claim external search or revenue metrics unless a live source is connected.
        </p>
        <div className="workspace-actions">
          <Link href="/distribution" className="button ghost">Back to Stage 5</Link>
          <Link href="/recommendations" className="button ghost">Back to Stage 4</Link>
          <Link href="/monetization-workspace" className="button ghost">Stage 7 monetization</Link>
          <button
            className="button dark"
            type="button"
            disabled={!ready || mutation.isPending}
            onClick={() => mutation.mutate({ audit, submissions, recommendationsReport, distributionPlans, projectKey: audit?.projectKey })}
          >
            {mutation.isPending ? 'Building report...' : 'Generate Stage 6 report'}
          </button>
        </div>
      </section>

      {!ready && (
        <section className="workspace-card">
          <div className="empty-state">
            <p className="workspace-copy">Run Stage 2 and Stage 4 first so the reporting layer has a baseline audit and recommendation context to summarize.</p>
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

      {report && (
        <>
          <section className="workspace-card">
            <p className="eyebrow">Summary</p>
            <h2>{report.projectName}</h2>
            <p className="workspace-copy">{report.primaryDomain}</p>
            <SummaryCards summary={report.summary} />
            <p className="workspace-note">{report.summary.reportMode}</p>
          </section>

          <section className="table-shell">
            <div className="table-header">
              <div>
                <p className="eyebrow">Before and after</p>
                <h2>Exact persisted activity metrics</h2>
                <p className="table-caption">These are exact counts from persisted app artifacts and the latest saved audit, not estimated KPIs.</p>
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

          <div className="workspace-grid">
            <section className="workspace-card">
              <p className="eyebrow">Channel attribution</p>
              <h2>Contribution model</h2>
              <div className="issue-list">
                {report.channelAttribution.map(item => (
                  <article key={item.channel} className="issue-item">
                    <div className="issue-meta">
                      <span className="pill">{item.channel}</span>
                      <span className="pill">{item.exactCount}</span>
                    </div>
                    <h3>{item.attributionType}</h3>
                    <p>{item.basis}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="workspace-card">
              <p className="eyebrow">Timeline</p>
              <h2>Attribution timeline</h2>
              <div className="issue-list">
                {report.timeline.map(item => (
                  <article key={item.id} className="issue-item">
                    <div className="issue-meta">
                      <span className="pill">{item.type}</span>
                      <span className="pill">{new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                    <p className="metric-detail"><strong>Attribution:</strong> {item.attribution}</p>
                    {item.proof.length > 0 && <p className="metric-detail"><strong>Proof:</strong> {item.proof.join(' | ')}</p>}
                  </article>
                ))}
              </div>
            </section>
          </div>

          <section className="workspace-card">
            <p className="eyebrow">Method notes</p>
            <h2>How to read this report</h2>
            <div className="issue-list">
              {report.notes.map(note => (
                <article key={note} className="issue-item">
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
