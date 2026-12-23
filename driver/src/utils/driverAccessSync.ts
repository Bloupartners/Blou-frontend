export interface ProvisionedDriverAccount {
  id: string;
  courierId: string;
  partnerName: string;
  firstName: string;
  lastName: string;
  fullName: string;
  workEmail: string;
  phone: string;
  vehicle: string;
  routeFrom: string;
  routeTo: string;
  password: string;
  mustChangePassword: boolean;
  inviteToken: string;
  inviteUrl: string;
  avatarUrl?: string;
  status: 'active' | 'pending_removal' | 'removed';
  grantedAt: string;
}

export interface DriverRemovalRequest {
  id: string;
  courierId: string;
  driverName: string;
  workEmail?: string;
  partnerName: string;
  vehicle: string;
  reason: string;
  note?: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface DriverSyncState {
  accounts: ProvisionedDriverAccount[];
  removalRequests: DriverRemovalRequest[];
}

const LOCAL_SYNC_KEY = 'blou.devSync.drivers.v1';
const SYNC_ENDPOINT = '/__blou_dev_sync/drivers';

function normalizeState(raw: unknown): DriverSyncState {
  if (!raw || typeof raw !== 'object') {
    return { accounts: [], removalRequests: [] };
  }
  const obj = raw as Partial<DriverSyncState>;
  return {
    accounts: Array.isArray(obj.accounts) ? obj.accounts : [],
    removalRequests: Array.isArray(obj.removalRequests) ? obj.removalRequests : [],
  };
}

export function readLocalDriverSyncState(): DriverSyncState {
  if (typeof window === 'undefined') return { accounts: [], removalRequests: [] };
  try {
    const raw = window.localStorage.getItem(LOCAL_SYNC_KEY);
    if (!raw) return { accounts: [], removalRequests: [] };
    return normalizeState(JSON.parse(raw));
  } catch {
    return { accounts: [], removalRequests: [] };
  }
}

function writeLocalDriverSyncState(state: DriverSyncState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_SYNC_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export async function fetchDriverSyncState(): Promise<DriverSyncState> {
  if (typeof window === 'undefined') return { accounts: [], removalRequests: [] };
  try {
    const res = await fetch(SYNC_ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (res.ok) {
      const data = normalizeState(await res.json());
      writeLocalDriverSyncState(data);
      return data;
    }
  } catch {
    // fallback to localStorage when middleware unavailable
  }
  return readLocalDriverSyncState();
}

export async function saveDriverSyncState(state: DriverSyncState): Promise<DriverSyncState> {
  const safe = normalizeState(state);
  writeLocalDriverSyncState(safe);
  if (typeof window === 'undefined') return safe;
  try {
    const res = await fetch(SYNC_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(safe),
    });
    if (res.ok) {
      const saved = normalizeState(await res.json());
      writeLocalDriverSyncState(saved);
      return saved;
    }
  } catch {
    // ignore network errors in static builds/tests
  }
  return safe;
}

export async function processDriverAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Wybierz poprawny plik graficzny (JPG, PNG lub WebP).');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Plik jest za duży. Maksymalny rozmiar to 8 MB.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Nie udało się odczytać wybranego zdjęcia.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Nieprawidłowy obraz.'));
    el.src = dataUrl;
  });

  const size = 256;
  const side = Math.min(img.width, img.height);
  const sx = Math.max(0, Math.round((img.width - side) / 2));
  const sy = Math.max(0, Math.round((img.height - side) / 2));

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  const compressed = canvas.toDataURL('image/jpeg', 0.85);
  return compressed && compressed.length > 20 ? compressed : dataUrl;
}
