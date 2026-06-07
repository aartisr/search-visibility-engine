'use client';

import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import Link from 'next/link';
import { saveLatestAudit } from '@/lib/stage2/auditStore';

const initialForm = {
  projectName: 'Pilot visibility program',
  primaryDomain: 'https://example.com',
  businessType: 'B2B services',
  region: 'United States',
  primaryGoal: 'Increase indexation and qualified organic leads',
  sitemapMode: 'xml',
  sitemapUrl: '',
  sitemapInput: `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://example.com/</loc></url>
  <url><loc>https://example.com/about</loc></url>
  <url><loc>https://example.com/services/seo-audit</loc></url>
  <url><loc>https://example.com/blog/how-to-improve-technical-seo</loc></url>
</urlset>`
};

const columnHelper = createColumnHelper();

const columns = [
  columnHelper.accessor('severity', {
    header: 'Severity',
    cell: info => <span className={`severity-badge ${info.getValue()}`}>{info.getValue()}</span>
  }),
  columnHelper.accessor('category', {
    header: 'Category'
  }),
  columnHelper.accessor('title', {
    header: 'Finding',
    cell: info => (
      <div>
        <strong>{info.getValue()}</strong>
        <p className="metric-detail">{info.row.original.detail}</p>
      </div>
    )
  }),
  columnHelper.accessor('recommendation', {
    header: 'Recommendation'
  })
];

async function runAuditRequest(payload) {
  const response = await fetch('/api/stage2/audit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Audit failed.');
  }

  return result;
}

function SummaryCards({ summary }) {
  const items = [
    ['Imported URLs', summary.urlCount],
    ['Live pages fetched', summary.livePageCount],
    ['Fetch failures', summary.fetchFailureCount],
    ['Average crawl depth', summary.averageDepth],
    ['Critical issues', summary.criticalCount],
    ['High issues', summary.highCount],
    ['Editorial URLs', summary.editorialCount],
    ['Schema coverage', summary.schemaCoverage]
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

export function WorkspaceClient() {
  const [form, setForm] = useState(initialForm);
  const mutation = useMutation({
    mutationFn: runAuditRequest,
    onSuccess(result) {
      saveLatestAudit(result);
    }
  });

  const table = useReactTable({
    data: mutation.data?.findings || [],
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  const topIssues = useMemo(
    () => mutation.data?.quickWins || [],
    [mutation.data]
  );

  return (
    <div className="workspace-shell">
      <section className="workspace-card">
        <p className="eyebrow">Stage 2</p>
        <h1 className="workspace-title">Domain onboarding, sitemap import, and baseline audit.</h1>
        <p className="workspace-copy">
          This is the audit foundation of Search Visibility Engine. It takes a project, imports a sitemap or URL inventory, fetches a live sample of pages on the server, and returns prioritized audit findings through TanStack Query.
        </p>
        <div className="workspace-actions">
          <Link href="/command-center" className="button dark">Open command center</Link>
          <Link href="/" className="button ghost">Back to marketing site</Link>
          <Link href="/admin" className="button ghost">Open Puck editor</Link>
          <Link href="/recommendations" className="button ghost">Stage 4 recommendations</Link>
        </div>
      </section>

      <div className="workspace-grid">
        <section className="workspace-panel">
          <div className="workspace-stack">
            <div>
              <p className="eyebrow">Onboarding</p>
              <h2>Project intake</h2>
              <p className="workspace-note">Use pasted XML, a sitemap URL, or a manual URL list to seed the first audit run.</p>
            </div>

            <div className="form-grid">
              <label>
                Project name
                <input value={form.projectName} onChange={event => setForm(current => ({ ...current, projectName: event.target.value }))} />
              </label>
              <label>
                Primary domain
                <input value={form.primaryDomain} onChange={event => setForm(current => ({ ...current, primaryDomain: event.target.value }))} />
              </label>
            </div>

            <div className="form-grid two">
              <label>
                Business type
                <input value={form.businessType} onChange={event => setForm(current => ({ ...current, businessType: event.target.value }))} />
              </label>
              <label>
                Target region
                <input value={form.region} onChange={event => setForm(current => ({ ...current, region: event.target.value }))} />
              </label>
            </div>

            <label>
              Primary goal
              <textarea rows={3} value={form.primaryGoal} onChange={event => setForm(current => ({ ...current, primaryGoal: event.target.value }))} />
            </label>

            <label>
              Sitemap import mode
              <select value={form.sitemapMode} onChange={event => setForm(current => ({ ...current, sitemapMode: event.target.value }))}>
                <option value="xml">Paste sitemap XML</option>
                <option value="list">Paste URL list</option>
                <option value="url">Fetch sitemap URL</option>
              </select>
            </label>

            {form.sitemapMode === 'url' ? (
              <label>
                Sitemap URL
                <input value={form.sitemapUrl} onChange={event => setForm(current => ({ ...current, sitemapUrl: event.target.value }))} />
              </label>
            ) : (
              <label>
                {form.sitemapMode === 'xml' ? 'Sitemap XML' : 'URL list'}
                <textarea rows={10} value={form.sitemapInput} onChange={event => setForm(current => ({ ...current, sitemapInput: event.target.value }))} />
              </label>
            )}

            <div className="workspace-actions">
              <button
                className="button dark"
                type="button"
                onClick={() => mutation.mutate(form)}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Running audit...' : 'Run Stage 2 audit'}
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

        <section className="workspace-stack">
          <div className="workspace-card">
            <p className="eyebrow">Audit summary</p>
            <h2>Baseline snapshot</h2>
            {mutation.data ? (
              <SummaryCards summary={mutation.data.summary} />
            ) : (
              <div className="empty-state">
                <p className="workspace-copy">Run the first audit to generate imported URL counts, depth signals, and severity totals.</p>
              </div>
            )}
          </div>

          <div className="workspace-card">
            <p className="eyebrow">Quick wins</p>
            <h2>Highest priority actions</h2>
            {topIssues.length > 0 ? (
              <div className="issue-list">
                {topIssues.map(issue => (
                  <article key={issue.id} className="issue-item">
                    <div className="issue-meta">
                      <span className={`severity-badge ${issue.severity}`}>{issue.severity}</span>
                      <span className="pill">{issue.category}</span>
                    </div>
                    <h3>{issue.title}</h3>
                    <p>{issue.detail}</p>
                    <p className="metric-detail"><strong>Next step:</strong> {issue.recommendation}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p className="workspace-copy">Critical and high-severity findings will surface here after the audit finishes.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="table-shell">
        <div className="table-header">
          <div>
            <p className="eyebrow">Findings table</p>
            <h2>Prioritized audit output</h2>
            <p className="table-caption">
              Powered by TanStack Table so the issue inventory can grow into filtering, sorting, and bulk workflow actions later.
            </p>
          </div>
        </div>
        {mutation.data ? (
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
        ) : (
          <div className="empty-state">
            <p className="workspace-copy">The findings table will appear here once a Stage 2 audit has been run.</p>
          </div>
        )}
      </section>
    </div>
  );
}
