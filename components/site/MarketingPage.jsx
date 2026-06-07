'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { PageRenderer } from '@/components/site/PageRenderer';
import { useContent } from '@/lib/content/ContentContext';
import { primaryNavigation } from '@/lib/shell/navigation';

export function MarketingPage({ slug }) {
  const { content } = useContent();
  const page = useMemo(
    () => content.pages.find(entry => entry.slug === slug) || content.pages[0],
    [content.pages, slug]
  );

  return (
    <div className="app-frame">
      <header className="site-header">
        <Link href="/" className="brand-lockup">
          <span className="brand-mark">SVE</span>
          <div>
            <strong>{content.brand.name}</strong>
            <span>{content.brand.tagline}</span>
          </div>
        </Link>
        <nav className="nav-row">
          {primaryNavigation.map(item => (
            <Link key={item.id} href={item.href} className="nav-link">
              {item.label}
            </Link>
          ))}
          <Link href="/admin" className="button ghost compact">Puck admin</Link>
        </nav>
      </header>
      <PageRenderer page={page} />
    </div>
  );
}
