import { useEffect } from 'react';
import { useAdminTheme } from '../context/adminThemeCore';

interface ThemePickerDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ThemePickerDrawer({ open, onClose }: ThemePickerDrawerProps) {
  const { themes, activeTheme, setActiveTheme } = useAdminTheme();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="adm-theme-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="adm-theme-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-theme-drawer-title"
      >
        <header className="adm-theme-drawer__head">
          <div>
            <p className="adm-eyebrow">APPEARANCE</p>
            <h2 id="adm-theme-drawer-title" className="adm-theme-drawer__title">
              Theme Picker
            </h2>
            <p className="adm-theme-drawer__sub">
              Choose one of the 4 workspace themes. Your selection is saved automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme picker"
            className="adm-icon-circle"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="adm-theme-grid" role="group" aria-label="Workspace theme options">
          {themes.map((theme) => {
            const isSelected = theme.id === activeTheme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setActiveTheme(theme.id)}
                aria-pressed={isSelected}
                aria-label={`Select ${theme.label} theme`}
                className={`adm-theme-card ${isSelected ? 'adm-theme-card--active' : ''}`}
              >
                <span
                  className="adm-theme-card__preview"
                  style={{ backgroundImage: `url(${theme.wallpaperUrl})` }}
                >
                  <span className="adm-theme-card__swatches" aria-hidden="true">
                    <span
                      className="adm-theme-card__dot"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    <span
                      className="adm-theme-card__dot"
                      style={{ backgroundColor: theme.secondarySwatch }}
                    />
                  </span>

                  {isSelected && (
                    <span className="adm-theme-card__active-pill">
                      <svg viewBox="0 0 20 20" width="12" height="12" fill="none" aria-hidden="true">
                        <path
                          d="M4.5 10.5L8 14L15.5 6.5"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Active
                    </span>
                  )}
                </span>

                <span className="adm-theme-card__meta">
                  <span className="adm-theme-card__title-row">
                    <strong>{theme.label}</strong>
                    <span className="adm-theme-card__mode">{theme.mode === 'light' ? 'Light' : 'Dark'}</span>
                  </span>
                  <span className="adm-theme-card__name">{theme.name}</span>
                  <small>{theme.description}</small>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
