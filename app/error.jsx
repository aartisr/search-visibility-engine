'use client';

import Link from 'next/link';

export default function AppError({ error, reset }) {
  return (
    <div className="workspace-shell">
      <section className="workspace-card">
        <p className="eyebrow">Application error</p>
        <h1 className="workspace-title">This view hit a recoverable problem.</h1>
        <p className="workspace-copy">
          The app caught the failure before it could take down the full experience. You can retry this route or return to the command center.
        </p>
        <div className="issue-item">
          <span className="severity-badge critical">Error</span>
          <p className="workspace-copy">{error?.message || 'Unknown application error.'}</p>
        </div>
        <div className="workspace-actions">
          <button className="button dark" type="button" onClick={() => reset()}>Try again</button>
          <Link href="/command-center" className="button ghost">Command Center</Link>
          <Link href="/" className="button ghost">Marketing site</Link>
        </div>
      </section>
    </div>
  );
}
