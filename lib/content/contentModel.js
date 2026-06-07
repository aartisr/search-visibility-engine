const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const asString = (value, fallback = '') => typeof value === 'string' ? value : fallback;
const asArray = value => Array.isArray(value) ? value : [];

const sanitizeSlug = value => asString(value, 'page')
  .trim()
  .toLowerCase()
  .replace(/\s+/g, '-')
  .replace(/[^a-z0-9-_]/g, '') || 'page';

const normalizePath = value => {
  const path = asString(value, '').trim();
  if (!path || path === 'home' || path === '/') {
    return '/';
  }

  return path.startsWith('/') ? path : `/${path}`;
};

const normalizeBlock = block => {
  if (!isObject(block)) {
    return { type: 'NarrativeBlock', props: { title: 'Untitled block', body: '' } };
  }

  return {
    type: asString(block.type, 'NarrativeBlock'),
    props: isObject(block.props) ? block.props : {}
  };
};

const normalizePage = (page, index) => {
  const fallbackSlug = index === 0 ? 'home' : `page-${index + 1}`;
  const slug = sanitizeSlug(page?.slug || fallbackSlug);
  const path = normalizePath(page?.path || (slug === 'home' ? '/' : slug));

  return {
    slug,
    path,
    title: asString(page?.title, slug === 'home' ? 'Home' : 'Untitled Page'),
    summary: asString(page?.summary),
    blocks: asArray(page?.blocks).map(normalizeBlock)
  };
};

export const normalizeContent = rawContent => {
  const raw = isObject(rawContent) ? rawContent : {};
  const pages = asArray(raw.pages).map(normalizePage);
  const normalizedPages = pages.length > 0 ? pages : [normalizePage({}, 0)];
  const homePage = normalizedPages.find(page => page.path === '/') || normalizedPages[0];
  const remainingPages = normalizedPages.filter(page => page !== homePage);

  return {
    brand: {
      name: asString(raw.brand?.name, 'Search Visibility Engine'),
      tagline: asString(raw.brand?.tagline, 'A modular visibility operating system.')
    },
    pages: [homePage, ...remainingPages]
  };
};

export const getEditablePages = content => content.pages.map(page => ({
  slug: page.slug,
  title: page.title,
  summary: page.summary,
  viewPath: page.path,
  editPath: page.slug === 'home' ? '/admin/edit' : `/admin/edit/${page.slug}`
}));

export const findPageBySlug = (content, slug) => content.pages.find(page => page.slug === slug) || content.pages[0];
