export type AdminThemeId =
  | 'white'
  | 'gold'
  | 'green'
  | 'pink'
  | 'purple'
  | 'blue'
  | 'gray'
  | 'red'
  | 'orange'
  | 'teal';

export interface AdminThemeDefinition {
  id: AdminThemeId;
  name: string;
  mode: 'light' | 'dark';
  swatch: string;
  accent: string;
  accentSecondary: string;
  accentInk: string;
  heroGradient: string;
  heroInk: string;
  description: string;
}

export interface AdminThemeConfig {
  activeThemeId: AdminThemeId;
  overlayOpacity: number;
  glassBlur: number;
}

export type ThemeBackgroundMap = Partial<Record<AdminThemeId, string>>;

export const THEME_CONFIG_STORAGE_KEY = 'blou.admin.themeConfig.v1';
const IDB_NAME = 'blou_admin_theme_bgs';
const IDB_STORE = 'backgrounds';
const IDB_VERSION = 1;

export const ADMIN_THEMES: AdminThemeDefinition[] = [
  {
    id: 'white',
    name: 'White',
    mode: 'light',
    swatch: '#F8FAFC',
    accent: '#0F172A',
    accentSecondary: '#475569',
    accentInk: '#FFFFFF',
    heroGradient: 'linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 52%, #CBD5E1 100%)',
    heroInk: '#0F172A',
    description: 'Clean studio daylight',
  },
  {
    id: 'gold',
    name: 'Gold',
    mode: 'dark',
    swatch: '#F5C542',
    accent: '#F5C542',
    accentSecondary: '#FDE047',
    accentInk: '#090A0D',
    heroGradient: 'linear-gradient(135deg, #FDE047 0%, #F5C542 52%, #CA8A04 100%)',
    heroInk: '#090A0D',
    description: 'Amber bullion obsidian',
  },
  {
    id: 'green',
    name: 'Green',
    mode: 'dark',
    swatch: '#B5F23D',
    accent: '#B5F23D',
    accentSecondary: '#84CC16',
    accentInk: '#080B07',
    heroGradient: 'linear-gradient(135deg, #D9F99D 0%, #B5F23D 50%, #65A30D 100%)',
    heroInk: '#080B07',
    description: 'Volt command telemetry',
  },
  {
    id: 'pink',
    name: 'Pink',
    mode: 'dark',
    swatch: '#F472B6',
    accent: '#F472B6',
    accentSecondary: '#FB7185',
    accentInk: '#0D080C',
    heroGradient: 'linear-gradient(135deg, #F9A8D4 0%, #F472B6 55%, #DB2777 100%)',
    heroInk: '#0D080C',
    description: 'Neon rose glass',
  },
  {
    id: 'purple',
    name: 'Purple',
    mode: 'dark',
    swatch: '#A855F7',
    accent: '#A855F7',
    accentSecondary: '#C084FC',
    accentInk: '#FFFFFF',
    heroGradient: 'linear-gradient(135deg, #C084FC 0%, #A855F7 52%, #7E22CE 100%)',
    heroInk: '#FFFFFF',
    description: 'Ultraviolet night ops',
  },
  {
    id: 'blue',
    name: 'Blue',
    mode: 'dark',
    swatch: '#3B82F6',
    accent: '#3B82F6',
    accentSecondary: '#60A5FA',
    accentInk: '#FFFFFF',
    heroGradient: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 52%, #1D4ED8 100%)',
    heroInk: '#FFFFFF',
    description: 'Cobalt radar grid',
  },
  {
    id: 'gray',
    name: 'Gray',
    mode: 'dark',
    swatch: '#CBD5E1',
    accent: '#CBD5E1',
    accentSecondary: '#94A3B8',
    accentInk: '#090B0E',
    heroGradient: 'linear-gradient(135deg, #E2E8F0 0%, #94A3B8 55%, #475569 100%)',
    heroInk: '#090B0E',
    description: 'Monochrome titanium',
  },
  {
    id: 'red',
    name: 'Red',
    mode: 'dark',
    swatch: '#EF4444',
    accent: '#EF4444',
    accentSecondary: '#F87171',
    accentInk: '#FFFFFF',
    heroGradient: 'linear-gradient(135deg, #F87171 0%, #EF4444 52%, #B91C1C 100%)',
    heroInk: '#FFFFFF',
    description: 'Crimson dispatch alert',
  },
  {
    id: 'orange',
    name: 'Orange',
    mode: 'dark',
    swatch: '#FB923C',
    accent: '#FB923C',
    accentSecondary: '#FDBA74',
    accentInk: '#0D0907',
    heroGradient: 'linear-gradient(135deg, #FED7AA 0%, #FB923C 52%, #EA580C 100%)',
    heroInk: '#0D0907',
    description: 'Solar flare terminal',
  },
  {
    id: 'teal',
    name: 'Teal',
    mode: 'dark',
    swatch: '#2DD4BF',
    accent: '#2DD4BF',
    accentSecondary: '#5EEAD4',
    accentInk: '#070D0C',
    heroGradient: 'linear-gradient(135deg, #99F6E4 0%, #2DD4BF 52%, #0D9488 100%)',
    heroInk: '#070D0C',
    description: 'Cyber mint matrix',
  },
];

export const DEFAULT_THEME_CONFIG: AdminThemeConfig = {
  activeThemeId: 'green',
  overlayOpacity: 0.72,
  glassBlur: 18,
};

const VALID_THEME_IDS = new Set<string>(ADMIN_THEMES.map((t) => t.id));
const memoryFallbackStore = new Map<AdminThemeId, string>();

export function isAdminThemeId(value: unknown): value is AdminThemeId {
  return typeof value === 'string' && VALID_THEME_IDS.has(value);
}

export function getThemeDefinition(id: AdminThemeId): AdminThemeDefinition {
  return ADMIN_THEMES.find((t) => t.id === id) || ADMIN_THEMES[2];
}

export function readThemeConfig(): AdminThemeConfig {
  if (typeof window === 'undefined') return DEFAULT_THEME_CONFIG;
  try {
    const raw = window.localStorage.getItem(THEME_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AdminThemeConfig>;
    return {
      activeThemeId: isAdminThemeId(parsed.activeThemeId)
        ? parsed.activeThemeId
        : DEFAULT_THEME_CONFIG.activeThemeId,
      overlayOpacity:
        typeof parsed.overlayOpacity === 'number'
          ? Math.min(0.95, Math.max(0.25, parsed.overlayOpacity))
          : DEFAULT_THEME_CONFIG.overlayOpacity,
      glassBlur:
        typeof parsed.glassBlur === 'number'
          ? Math.min(32, Math.max(4, parsed.glassBlur))
          : DEFAULT_THEME_CONFIG.glassBlur,
    };
  } catch {
    return DEFAULT_THEME_CONFIG;
  }
}

export function writeThemeConfig(config: AdminThemeConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

function openBgDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadAllThemeBackgrounds(): Promise<ThemeBackgroundMap> {
  const db = await openBgDatabase();
  if (!db) {
    const out: ThemeBackgroundMap = {};
    memoryFallbackStore.forEach((v, k) => {
      out[k] = v;
    });
    return out;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const out: ThemeBackgroundMap = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          if (isAdminThemeId(cursor.key) && typeof cursor.value === 'string') {
            out[cursor.key] = cursor.value;
          }
          cursor.continue();
        } else {
          db.close();
          resolve(out);
        }
      };
      cursorReq.onerror = () => {
        db.close();
        resolve({});
      };
    } catch {
      db.close();
      resolve({});
    }
  });
}

export async function saveThemeBackground(themeId: AdminThemeId, dataUrl: string): Promise<void> {
  memoryFallbackStore.set(themeId, dataUrl);
  const db = await openBgDatabase();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(dataUrl, themeId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function deleteThemeBackground(themeId: AdminThemeId): Promise<void> {
  memoryFallbackStore.delete(themeId);
  const db = await openBgDatabase();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(themeId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function processThemeBackgroundFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP).');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file.'));
      el.src = dataUrl;
    });

    const maxW = 1920;
    const maxH = 1080;
    const scale = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, width, height);
    const compressed = canvas.toDataURL('image/jpeg', 0.84);
    return compressed && compressed.length > 20 ? compressed : dataUrl;
  } catch {
    return dataUrl;
  }
}
