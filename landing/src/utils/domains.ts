export type ExternalPortal = 'webapp' | 'partners' | 'driver';

const PORTAL_ENV_MAP: Record<ExternalPortal, string | undefined> = {
  webapp: import.meta.env.VITE_WEBAPP_URL,
  partners: import.meta.env.VITE_PARTNERS_URL,
  driver: import.meta.env.VITE_DRIVER_URL,
};

const PORTAL_DEFAULT_URL: Record<ExternalPortal, string> = {
  webapp: 'http://localhost:5174',
  partners: 'http://localhost:5175',
  driver: 'http://localhost:5176',
};

const PORTAL_DISPLAY_HOST: Record<ExternalPortal, string> = {
  webapp: 'app.blou.pl',
  partners: 'partners.blou.pl',
  driver: 'driver.blou.pl',
};

function normalizeSubPath(subPath: string): string {
  if (!subPath || subPath === '/') return '';
  return subPath.startsWith('/') ? subPath : `/${subPath}`;
}

export function buildExternalUrl(
  portal: ExternalPortal,
  subPath = '',
  query?: Record<string, string>
): string {
  const configured = PORTAL_ENV_MAP[portal]?.trim();
  const base = (configured || PORTAL_DEFAULT_URL[portal]).replace(/\/+$/, '');
  const path = normalizeSubPath(subPath);
  const url = new URL(`${base}${path || '/'}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value.trim()) {
        url.searchParams.set(key, value.trim());
      }
    });
  }

  return url.toString();
}

export function redirectToPortal(
  portal: ExternalPortal,
  subPath = '',
  query?: Record<string, string>
): void {
  const target = buildExternalUrl(portal, subPath, query);
  window.location.assign(target);
}

export function getPortalHostLabel(portal: ExternalPortal): string {
  const configured = PORTAL_ENV_MAP[portal]?.trim();
  if (configured) {
    try {
      return new URL(configured).host;
    } catch {
      return configured;
    }
  }
  return PORTAL_DISPLAY_HOST[portal];
}
