import { join } from 'node:path';

// Images of the demonstration data. They are versioned in the repository and the
// API only reads them: there is no upload.
export const DEMO_ASSETS_PATH = '/demo-assets';
// The same relative place from src/ (tests, seed) and from dist/ (build).
export const DEMO_ASSETS_DIR = join(__dirname, '..', '..', 'demo-assets');

// Address clients use to reach the API: PUBLIC_API_URL (a deploy, a proxy path)
// or, without it, localhost on the port the API listens on.
export function publicApiUrl(
  env: Record<string, string | undefined>,
  defaultPort: number,
): string {
  const configured = env.PUBLIC_API_URL?.trim();
  if (!configured) {
    return `http://localhost:${env.PORT?.trim() || defaultPort}`;
  }
  const url = URL.canParse(configured) ? new URL(configured) : null;
  if (
    !url ||
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    // The value itself is not printed: it could carry credentials.
    throw new Error(
      'PUBLIC_API_URL must be an http or https URL without credentials, query or fragment',
    );
  }
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
}

// "file" is a path inside demo-assets, such as "lojas/cjr.png".
export function demoAssetUrl(baseUrl: string, file: string): string {
  return `${baseUrl}${DEMO_ASSETS_PATH}/${file}`;
}
