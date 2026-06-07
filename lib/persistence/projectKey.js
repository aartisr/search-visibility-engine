export function deriveProjectKey({ projectName = '', primaryDomain = '' }) {
  const domain = String(primaryDomain || '').trim();

  if (domain) {
    try {
      const hostname = new URL(domain).hostname.toLowerCase();
      return hostname.replace(/[^a-z0-9.-]/g, '-');
    } catch {
      return domain.toLowerCase().replace(/[^a-z0-9.-]/g, '-');
    }
  }

  return String(projectName || 'default-project')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '') || 'default-project';
}
