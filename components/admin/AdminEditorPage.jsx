'use client';

import '@puckeditor/core/puck.css';
import { useEffect, useState } from 'react';
import { puckConfig, Puck } from '@/components/admin/puckConfig';
import { findPageBySlug } from '@/lib/content/contentModel';
import { useContent } from '@/lib/content/ContentContext';

export function AdminEditorPage({ slug }) {
  const { content, save, status } = useContent();
  const page = findPageBySlug(content, slug);
  const [data, setData] = useState(() => ({ root: { props: {} }, content: page.blocks }));
  const [message, setMessage] = useState('');

  useEffect(() => {
    setData({ root: { props: {} }, content: page.blocks });
    setMessage('');
  }, [page]);

  return (
    <main className="editor-shell">
      <div className="editor-header">
        <div>
          <p className="eyebrow">Editing</p>
          <h1>{page.title}</h1>
          <p className="section-copy">This route is powered by Next.js App Router and client-side Puck state.</p>
        </div>
        {message && <div className="editor-message">{message}</div>}
      </div>
      <Puck
        config={puckConfig}
        data={data}
        onPublish={async nextData => {
          const nextPages = content.pages.map(entry => (
            entry.slug === page.slug ? { ...entry, blocks: nextData.content } : entry
          ));
          await save({ ...content, pages: nextPages });
          setData(nextData);
          setMessage(status === 'local-fallback' ? `Saved ${page.title} locally.` : `Published ${page.title}.`);
        }}
      />
    </main>
  );
}
