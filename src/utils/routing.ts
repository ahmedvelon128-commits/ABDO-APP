const KNOWN_ROOT_SEGMENTS = new Set([
  'admin',
  'control',
  'subject',
  'index.html',
  '404.html',
]);

/**
 * Detects if the app is served from a GitHub Pages repository subpath
 * such as https://username.github.io/repo-name/ and returns "/repo-name".
 * Returns "" when served from the domain root (e.g. localhost, Cloud Run, Vercel).
 */
export function getRepoBasePath(): string {
  if (typeof window === 'undefined') return '';
  const { hostname, pathname } = window.location;
  const isGhPages = hostname.toLowerCase().endsWith('.github.io');
  if (!isGhPages) return '';

  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return '';

  const first = segments[0].toLowerCase();
  if (KNOWN_ROOT_SEGMENTS.has(first)) return '';

  return `/${segments[0]}`;
}

export function isGitHubPagesHost(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname.toLowerCase().endsWith('.github.io');
}

/**
 * Strips the repository base prefix (if any) and normalizes /index.html or /404.html to "/".
 */
export function stripBasePath(pathname: string): string {
  const base = getRepoBasePath();
  let rel = pathname || '/';

  if (base && rel.toLowerCase().startsWith(base.toLowerCase())) {
    const remainder = rel.slice(base.length);
    if (remainder === '' || remainder.startsWith('/')) {
      rel = remainder || '/';
    }
  }

  const trimmed = rel.replace(/\/+$/, '') || '/';
  const lower = trimmed.toLowerCase();
  if (lower === '/index.html' || lower === '/404.html') {
    return '/';
  }
  return trimmed;
}

export function getStudentHomeUrl(): string {
  if (typeof window === 'undefined') return '/';
  const base = getRepoBasePath();
  return `${window.location.origin}${base}/`;
}

export function getAdminPanelUrl(): string {
  if (typeof window === 'undefined') return '/admin';
  const base = getRepoBasePath();
  if (isGitHubPagesHost()) {
    return `${window.location.origin}${base}/#/admin`;
  }
  return `${window.location.origin}/admin`;
}
