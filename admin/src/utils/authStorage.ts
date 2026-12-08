export const ACCOUNTS_STORAGE_KEY = 'blou.admin.accounts';
export const SESSION_STORAGE_KEY = 'blou.admin.session';
export const INACTIVITY_LIMIT_MS = 15 * 60 * 1000;

export interface AdminAccount {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  roleTitle: string;
  avatarDataUrl?: string;
  createdAt: string;
}

export interface AdminSession {
  accountId: string;
  email: string;
  fullName: string;
  roleTitle: string;
  avatarDataUrl?: string;
  loggedInAt: number;
  lastActivityAt: number;
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`blou-admin:${password}`);
    const buf = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < password.length; i++) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

export function readAccounts(storage: Storage | null = getSafeStorage()): AdminAccount[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as AdminAccount[]) : [];
  } catch {
    return [];
  }
}

export function writeAccounts(
  accounts: AdminAccount[],
  storage: Storage | null = getSafeStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore restricted storage errors
  }
}

export function readValidSession(
  now = Date.now(),
  storage: Storage | null = getSafeStorage()
): { session: AdminSession | null; expired: boolean } {
  if (!storage) return { session: null, expired: false };
  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { session: null, expired: false };
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed || typeof parsed.lastActivityAt !== 'number' || !parsed.accountId) {
      storage.removeItem(SESSION_STORAGE_KEY);
      return { session: null, expired: false };
    }
    if (now - parsed.lastActivityAt >= INACTIVITY_LIMIT_MS) {
      storage.removeItem(SESSION_STORAGE_KEY);
      return { session: null, expired: true };
    }
    return { session: parsed, expired: false };
  } catch {
    return { session: null, expired: false };
  }
}

export function writeSession(
  session: AdminSession | null,
  storage: Storage | null = getSafeStorage()
): void {
  if (!storage) return;
  try {
    if (session) {
      storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      storage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore restricted storage errors
  }
}

export async function processAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP).');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = dataUrl;
  });

  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;

  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const sy = (img.height - side) / 2;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.85);
}

function getSafeStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
