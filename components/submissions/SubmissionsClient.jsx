'use client';

import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import Link from 'next/link';
import { connectorCatalog } from '@/lib/stage3/connectors';
import { getSubmissionPlaybook } from '@/lib/stage3/submissionEngine';
import { loadSubmissionHistory, saveSubmissionHistory } from '@/lib/stage3/historyStore';
import { getStagePayloads } from '@/lib/stageState/projectState';
import { useProjectSnapshot } from '@/lib/stageState/useProjectSnapshot';
import { loadLatestAudit } from '@/lib/stage2/auditStore';

const initialForm = {
  projectName: 'Pilot visibility program',
  primaryDomain: 'https://example.com',
  connectorId: 'google-search-console',
  actionType: 'submit-sitemap',
  sitemapUrl: 'https://example.com/sitemap.xml',
  urls: 'https://example.com/\nhttps://example.com/services/seo-audit',
  dryRun: true,
  siteUrl: 'https://example.com',
  accessToken: '',
  apiKey: '',
  indexNowKey: '',
  indexNowKeyLocation: ''
};

const columnHelper = createColumnHelper();

const columns = [
  columnHelper.accessor('submittedAt', {
    header: 'Submitted',
    cell: info => new Date(info.getValue()).toLocaleString()
  }),
  columnHelper.accessor('connectorLabel', {
    header: 'Connector'
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: info => <span className="pill">{info.getValue()}</span>
  }),
  columnHelper.accessor('title', {
    header: 'Run',
    cell: info => (
      <div>
        <strong>{info.getValue()}</strong>
        <p className="metric-detail">{info.row.original.notes}</p>
      </div>
    )
  }),
  columnHelper.accessor('targetCount', {
    header: 'Targets'
  })
];

async function submitRequest(payload) {
  const response = await fetch('/api/stage3/submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Submission failed.');
  }

  return result.run;
}

export function SubmissionsClient() {
  const [form, setForm] = useState(initialForm);
  const localAudit = useMemo(() => loadLatestAudit(), []);
  const { snapshot } = useProjectSnapshot(localAudit?.projectKey);
  const persistedHistory = getStagePayloads(snapshot, 'stage3');
  const [history, setHistory] = useState(() => loadSubmissionHistory());
  const visibleHistory = persistedHistory || history;
  const mutation = useMutation({
    mutationFn: submitRequest,
    onSuccess(run) {
      const nextHistory = [run, ...visibleHistory].slice(0, 20);
      setHistory(nextHistory);
      saveSubmissionHistory(nextHistory);
    }
  });

  const selectedConnector = useMemo(
    () => connectorCatalog.find(connector => connector.id === form.connectorId) || connectorCatalog[0],
    [form.connectorId]
  );

  const playbook = getSubmissionPlaybook();

  const table = useReactTable({
    data: visibleHistory,
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  const latestRun = mutation.data;

  return (
    <div className="workspace-shell">
      <section className="workspace-card">
        <p className="eyebrow">Stage 3</p>
        <h1 className="workspace-title">Search submission workflows and submission history.</h1>
        <p className="workspace-copy">
          This stage introduces connector-aware sitemap and URL submission flows for Google, Bing, and IndexNow, with operational history so the team can track what was sent and what still needs manual completion.
        </p>
        <p className="workspace-note">
          All connector wiring now runs through a shared registry and runtime contract so future GSC, Bing, GA4, CRM, and commerce integrations can plug into the same discovery and execution surface.
        </p>
        <div className="workspace-actions">
          <Link href="/workspace" className="button ghost">Back to Stage 2</Link>
          <Link href="/recommendations" className="button ghost">Stage 4 recommendations</Link>
          <Link href="/" className="button ghost">Marketing site</Link>
        </div>
      </section>

      <div className="workspace-grid">
        <section className="workspace-panel">
          <div className="workspace-stack">
            <div>
              <p className="eyebrow">Submission run</p>
              <h2>Prepare or execute a search submission</h2>
              <p className="workspace-note">Manual-mode connectors create governed checklists now. IndexNow can also produce a live-ready payload and send it when key details are present.</p>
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
                Connector
                <select value={form.connectorId} onChange={event => setForm(current => ({ ...current, connectorId: event.target.value }))}>
                  {connectorCatalog.map(connector => (
                    <option key={connector.id} value={connector.id}>{connector.label}</option>
                  ))}
                </select>
              </label>
              <label>
                Action type
                <select value={form.actionType} onChange={event => setForm(current => ({ ...current, actionType: event.target.value }))}>
                  <option value="submit-sitemap">Submit sitemap</option>
                  <option value="submit-urls">Submit URL queue</option>
                </select>
              </label>
            </div>

            {form.actionType === 'submit-sitemap' ? (
              <label>
                Sitemap URL
                <input value={form.sitemapUrl} onChange={event => setForm(current => ({ ...current, sitemapUrl: event.target.value }))} />
              </label>
            ) : (
              <label>
                URL queue
                <textarea rows={8} value={form.urls} onChange={event => setForm(current => ({ ...current, urls: event.target.value }))} />
              </label>
            )}

            <label>
              Execution mode
              <select value={form.dryRun ? 'true' : 'false'} onChange={event => setForm(current => ({ ...current, dryRun: event.target.value === 'true' }))}>
                <option value="true">Dry run only</option>
                <option value="false">Attempt live request</option>
              </select>
            </label>

            {selectedConnector.credentialFields.length > 0 && (
              <div className="form-grid two">
                {selectedConnector.credentialFields.map(field => (
                  <label key={field.key}>
                    {field.label}
                    <input
                      type={field.secret ? 'password' : 'text'}
                      value={form[field.key] || ''}
                      onChange={event => setForm(current => ({ ...current, [field.key]: event.target.value }))}
                    />
                  </label>
                ))}
              </div>
            )}

            <div className="workspace-actions">
              <button
                className="button dark"
                type="button"
                onClick={() => mutation.mutate(form)}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Processing...' : 'Run Stage 3 submission'}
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
            <p className="eyebrow">Connector status</p>
            <h2>{selectedConnector.label}</h2>
            <p className="workspace-copy">{selectedConnector.description}</p>
            <div className="issue-meta">
              <span className="pill">{selectedConnector.statusLabel}</span>
              <span className="pill">{selectedConnector.family}</span>
              <span className="pill">{selectedConnector.authStrategy}</span>
            </div>
            <div className="issue-list">
              {selectedConnector.capabilities.map(capability => (
                <article key={capability} className="issue-item">
                  <h3>{capability}</h3>
                  <p>{selectedConnector.nextStep}</p>
                </article>
              ))}
              <article className="issue-item">
                <h3>Supported actions</h3>
                <p>{selectedConnector.supportedActions.join(' | ')}</p>
              </article>
            </div>
          </div>

          <div className="workspace-card">
            <p className="eyebrow">Submission playbook</p>
            <h2>Stage 3 operating loop</h2>
            <div className="issue-list">
              {playbook.map(item => (
                <article key={item.id} className="issue-item">
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="workspace-card">
        <p className="eyebrow">Latest run</p>
        <h2>Submission outcome</h2>
        {latestRun ? (
          <div className="issue-list">
            <article className="issue-item">
              <div className="issue-meta">
                <span className="pill">{latestRun.connectorLabel}</span>
                <span className="pill">{latestRun.status}</span>
              </div>
              <h3>{latestRun.title}</h3>
              <p>{latestRun.notes}</p>
              <p className="metric-detail"><strong>Targets:</strong> {latestRun.targetCount}</p>
              <p className="metric-detail"><strong>Next steps:</strong> {latestRun.nextSteps.join(' ')}</p>
            </article>
          </div>
        ) : (
          <div className="empty-state">
            <p className="workspace-copy">Run a Stage 3 action to see the immediate result here.</p>
          </div>
        )}
      </section>

      <section className="table-shell">
        <div className="table-header">
          <div>
            <p className="eyebrow">History</p>
            <h2>Submission log</h2>
            <p className="table-caption">This table is a browser-side convenience view of submission runs. Stage 3 runs are also persisted on the server so shared reporting and headless consumers can use the same artifacts.</p>
          </div>
        </div>
        {history.length > 0 ? (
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
            <p className="workspace-copy">No submission runs yet. The first run will appear here with connector, status, and target count.</p>
          </div>
        )}
      </section>
    </div>
  );
}
