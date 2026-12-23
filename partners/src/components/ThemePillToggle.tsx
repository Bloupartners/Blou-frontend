import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

type PartnerThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'blou.partners.theme';

function readInitialTheme(): PartnerThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyPartnerTheme(mode: PartnerThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-partner-theme', mode);
  document.documentElement.style.colorScheme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', mode === 'dark' ? '#120b1f' : '#2a1842');
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

export function ThemePillToggle() {
  const [theme, setTheme] = useState<PartnerThemeMode>(() => {
    const initial = readInitialTheme();
    applyPartnerTheme(initial);
    return initial;
  });

  const [dragProgress, setDragProgress] = useState<number | null>(null);
  const trackRef = useRef<HTMLButtonElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    moved: boolean;
    lastProgress: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    moved: false,
    lastProgress: 0,
  });

  useEffect(() => {
    applyPartnerTheme(theme);
  }, [theme]);

  const commitTheme = useCallback((next: PartnerThemeMode) => {
    applyPartnerTheme(next);
    setTheme(next);
  }, []);

  const ratioFromClientX = useCallback((clientX: number): number => {
    const el = trackRef.current;
    if (!el) return theme === 'dark' ? 1 : 0;
    const rect = el.getBoundingClientRect();
    const pad = 16;
    const usable = Math.max(1, rect.width - pad * 2);
    const raw = (clientX - (rect.left + pad)) / usable;
    return Math.min(1, Math.max(0, raw));
  }, [theme]);

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const initialRatio = theme === 'dark' ? 1 : 0;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
      lastProgress: initialRatio,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;
    const dx = Math.abs(e.clientX - state.startX);
    if (dx > 4 || state.moved) {
      state.moved = true;
      const ratio = ratioFromClientX(e.clientX);
      state.lastProgress = ratio;
      setDragProgress(ratio);
    }
  };

  const finishPointer = (e: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore release errors
    }

    const wasMoved = state.moved;
    const finalRatio = state.lastProgress;
    state.active = false;
    state.moved = false;
    state.pointerId = -1;
    setDragProgress(null);

    if (cancelled) return;
    if (wasMoved) {
      commitTheme(finalRatio >= 0.5 ? 'dark' : 'light');
    } else {
      commitTheme(theme === 'dark' ? 'light' : 'dark');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      commitTheme(theme === 'dark' ? 'light' : 'dark');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      commitTheme('light');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      commitTheme('dark');
    }
  };

  const progress = dragProgress !== null ? dragProgress : theme === 'dark' ? 1 : 0;
  const isDragging = dragProgress !== null;

  return (
    <button
      ref={trackRef}
      type="button"
      role="switch"
      aria-checked={theme === 'dark'}
      aria-label="Przełącz tryb jasny i ciemny"
      title={theme === 'dark' ? 'Tryb ciemny — przeciągnij lub kliknij' : 'Tryb jasny — przeciągnij lub kliknij'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onKeyDown={handleKeyDown}
      className={`partners-theme-pill ${theme === 'dark' ? 'partners-theme-pill--dark' : 'partners-theme-pill--light'} ${isDragging ? 'partners-theme-pill--dragging' : ''}`}
    >
      <span
        className="partners-theme-pill__thumb"
        aria-hidden="true"
        style={{
          transform: `translateX(${(progress * 32).toFixed(2)}px)`,
        }}
      />

      {/* Sun icon (LEFT) */}
      <span
        className={`partners-theme-pill__icon partners-theme-pill__icon--sun ${progress < 0.5 ? 'partners-theme-pill__icon--active' : ''}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
        </svg>
      </span>

      {/* Moon icon (RIGHT) */}
      <span
        className={`partners-theme-pill__icon partners-theme-pill__icon--moon ${progress >= 0.5 ? 'partners-theme-pill__icon--active' : ''}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a7.2 7.2 0 1 0 10.8 10.8Z" />
        </svg>
      </span>
    </button>
  );
}
