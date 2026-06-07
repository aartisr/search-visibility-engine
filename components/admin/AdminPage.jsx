'use client';

import Link from 'next/link';
import { downloadJson } from '@/lib/content/contentStore';
import { getEditablePages } from '@/lib/content/contentModel';
import { useContent } from '@/lib/content/ContentContext';

export function AdminPage() {
  const { content, reset } = useContent();
  const pages = getEditablePages(content);

  return (
    <main className="page-shell">
      <section className="content-section admin-section">
        <p className="eyebrow">Admin</p>
        <h1>Puck page editor</h1>
        <p className="section-copy">
          Every shipped marketing page in this Next.js app can be edited from Puck and persisted in local storage.
        </p>
        <div className="hero-actions">
          <button className="button dark" type="button" onClick={() => downloadJson(content)}>Export content JSON</button>
          <button className="button ghost" type="button" onClick={() => reset()}>Reset content</button>
          <Link href="/workspace" className="button ghost">Open Stage 2 workspace</Link>
        </div>
      </section>
      <section className="content-section">
        <h2>Editable pages</h2>
        <div className="admin-grid">
          {pages.map(page => (
            <article key={page.slug} className="admin-card">
              <strong>{page.title}</strong>
              <span>{page.viewPath}</span>
              <p>{page.summary}</p>
              <div className="hero-actions">
                <Link className="button ghost compact" href={page.viewPath}>View</Link>
                <Link className="button dark compact" href={page.editPath}>Edit in Puck</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
