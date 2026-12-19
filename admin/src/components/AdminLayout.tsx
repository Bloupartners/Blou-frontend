import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { useAdminAuth } from '../context/adminAuthCore';
import { useAdminData } from '../context/adminDataCore';
import { useAdminTheme } from '../context/adminThemeCore';
import { ThemePickerDrawer } from './ThemePickerDrawer';
import type { AdminSection } from '../data/mockAdminData';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: AdminSection; label: string }[] = [
  { id: 'dashboard', label: 'Command Center' },
  { id: 'fleet', label: 'Fleet Live Map' },
  { id: 'data', label: 'Analytics & Data' },
  { id: 'orders', label: 'Orders Board' },
  { id: 'partners', label: 'Partners' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'messages', label: 'Messages' },
  { id: 'updates', label: 'Updates & Saved' },
];

function renderNavIcon(id: AdminSection) {
  switch (id) {
    case 'dashboard':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'fleet':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M12 20.5C15.5 16.6 18 13.4 18 10A6 6 0 1 0 6 10C6 13.4 8.5 16.6 12 20.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'data':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path d="M4.5 19.5H19.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <rect x="6" y="12" width="3" height="7.5" rx="1" stroke="currentColor" strokeWidth="1.75" />
          <rect x="10.5" y="8" width="3" height="11.5" rx="1" stroke="currentColor" strokeWidth="1.75" />
          <rect x="15" y="4.5" width="3" height="15" rx="1" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'orders':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M4 7.5L12 3.5L20 7.5V16.5L12 20.5L4 16.5V7.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M4 7.5L12 11.5L20 7.5M12 11.5V20.5" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'partners':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M4 9.5L6.2 4.5H17.8L20 9.5V11C20 12.66 18.66 14 17 14C15.34 14 14 12.66 14 11C14 12.66 12.66 14 11 14C9.34 14 8 12.66 8 11C8 12.66 6.66 14 5 14C4.45 14 4 13.78 4 13.5V9.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M5.5 14V19.5H18.5V14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'tasks':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M8.5 12.2L10.8 14.5L15.8 9.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'messages':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M4.5 6.5C4.5 5.4 5.4 4.5 6.5 4.5H17.5C18.6 4.5 19.5 5.4 19.5 6.5V14.5C19.5 15.6 18.6 16.5 17.5 16.5H9L5 19.5V16.5H6.5C5.4 16.5 4.5 15.6 4.5 14.5V6.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'updates':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M6.5 4.5H17.5C18.05 4.5 18.5 4.95 18.5 5.5V19.5L12 15.6L5.5 19.5V5.5C5.5 4.95 5.95 4.5 6.5 4.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function AdminLayout({ activeSection, onSelectSection, children }: AdminLayoutProps) {
  const { session, remainingMs, logoutAdmin, updateAvatar, removeAvatar } = useAdminAuth();
  const { partners, clients, drivers, tasks, threads, updates, adminOrders, unreadMessagesCount } =
    useAdminData();
  const { activeTheme } = useAdminTheme();

  const [autoDispatch, setAutoDispatch] = useState(true);
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [avatarNotice, setAvatarNotice] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const avatarMenuRef = useRef<HTMLDivElement | null>(null);
  const createMenuRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initials = (session?.fullName || 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const activeOrdersCount = useMemo(
    () => adminOrders.filter((o) => o.stage !== 'delivered' && o.stage !== 'returned').length,
    [adminOrders]
  );

  const deliveringCount = useMemo(
    () => drivers.filter((d) => d.status === 'Delivering').length,
    [drivers]
  );

  const activePartnersCount = useMemo(
    () => partners.filter((p) => p.status === 'Active').length,
    [partners]
  );

  const currentSectionLabel = useMemo(
    () => NAV_ITEMS.find((i) => i.id === activeSection)?.label || 'Command Center',
    [activeSection]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const out: { id: string; title: string; meta: string; badge: string; target: AdminSection }[] =
      [];

    adminOrders.forEach((o) => {
      if (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.partnerName.toLowerCase().includes(q)
      ) {
        out.push({
          id: o.id,
          title: `${o.orderCode} · ${o.customerName}`,
          meta: `${o.partnerName} · ${o.total} zł`,
          badge: 'Order',
          target: 'orders',
        });
      }
    });

    drivers.forEach((d) => {
      if (d.name.toLowerCase().includes(q) || d.zone.toLowerCase().includes(q)) {
        out.push({
          id: d.id,
          title: d.name,
          meta: `${d.vehicle} · ${d.zone}`,
          badge: 'Courier',
          target: 'fleet',
        });
      }
    });

    partners.forEach((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.nip.toLowerCase().includes(q) ||
        p.contactPerson.toLowerCase().includes(q)
      ) {
        out.push({
          id: p.id,
          title: p.name,
          meta: `${p.status} · ${p.nip}`,
          badge: 'Partner',
          target: 'partners',
        });
      }
    });

    clients.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.campusZone.toLowerCase().includes(q)) {
        out.push({
          id: c.id,
          title: c.name,
          meta: `${c.campusZone} · ${c.ordersCount} orders`,
          badge: 'Client',
          target: 'data',
        });
      }
    });

    tasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) {
        out.push({
          id: t.id,
          title: t.title,
          meta: `${t.category} · ${t.dueLabel}`,
          badge: 'Task',
          target: 'tasks',
        });
      }
    });

    threads.forEach((m) => {
      if (m.name.toLowerCase().includes(q) || m.company.toLowerCase().includes(q)) {
        out.push({
          id: m.id,
          title: m.name,
          meta: m.role,
          badge: 'Message',
          target: 'messages',
        });
      }
    });

    updates.forEach((u) => {
      if (u.title.toLowerCase().includes(q) || u.collection.toLowerCase().includes(q)) {
        out.push({
          id: u.id,
          title: u.title,
          meta: u.collection,
          badge: 'Update',
          target: 'updates',
        });
      }
    });

    return out.slice(0, 8);
  }, [searchQuery, adminOrders, drivers, partners, clients, tasks, threads, updates]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setAvatarMenuOpen(false);
        setCreateMenuOpen(false);
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
      if (createMenuRef.current && !createMenuRef.current.contains(e.target as Node)) {
        setCreateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await updateAvatar(file);
    setAvatarNotice(res.message || '');
    e.target.value = '';
  }

  const isTimerWarning = remainingMs <= 120_000;

  return (
    <div className="adm-shell">
      {/* Slim Vertical Left Icon Rail (~64px) matching reference video */}
      <aside className="adm-rail" aria-label="Administrator navigation">
        <button
          type="button"
          onClick={() => onSelectSection('dashboard')}
          className="adm-rail-brand"
          aria-label="Blou Command Center"
          title="Blou Command Center"
        >
          <img
            src="/apple-touch-icon.png"
            alt="Blou logo"
            width="34"
            height="34"
            className="adm-brand-logo"
          />
        </button>

        <nav className="adm-rail-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const badgeCount =
              item.id === 'orders'
                ? activeOrdersCount
                : item.id === 'messages'
                  ? unreadMessagesCount
                  : 0;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                data-tooltip={item.label}
                onClick={() => onSelectSection(item.id)}
                className={`adm-rail-btn ${isActive ? 'adm-rail-btn--active' : ''}`}
              >
                {renderNavIcon(item.id)}
                {badgeCount > 0 && (
                  <span
                    className={`adm-rail-badge ${isActive ? 'adm-rail-badge--on-active' : ''}`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="adm-rail-foot">
          <button
            type="button"
            onClick={() => setThemeDrawerOpen(true)}
            aria-label="Open Theme Picker"
            data-tooltip="Themes & Wallpapers"
            className="adm-rail-btn"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
              <path
                d="M12 3.5C7.3 3.5 3.5 7.2 3.5 11.8C3.5 14.9 5.9 16.5 8 16.5H9.6C10.5 16.5 11.2 17.2 11.2 18.1C11.2 18.5 11 18.9 10.8 19.2C10.5 19.6 10.8 20.5 12 20.5C16.7 20.5 20.5 16.7 20.5 12C20.5 7.3 16.7 3.5 12 3.5Z"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <circle cx="8" cy="10.5" r="1.2" fill="currentColor" />
              <circle cx="11.5" cy="7.5" r="1.2" fill="currentColor" />
              <circle cx="15.5" cy="9.5" r="1.2" fill="currentColor" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => logoutAdmin('manual')}
            aria-label="Log out"
            data-tooltip="Log out"
            className="adm-rail-btn adm-rail-btn--logout"
          >
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
              <path
                d="M10 4.5H6.5C5.4 4.5 4.5 5.4 4.5 6.5V17.5C4.5 18.6 5.4 19.5 6.5 19.5H10M14.5 16L19 12L14.5 8M19 12H9.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </aside>

      {/* Main Command Workspace */}
      <div className="adm-workspace">
        {/* Top Command Header Bar */}
        <header className="adm-cmd-bar">
          <div className="adm-cmd-left">
            <span className="adm-wordmark" translate="no">
              Blou
            </span>
            <span className="adm-cmd-divider" aria-hidden="true" />
            <span className="adm-cmd-section">{currentSectionLabel}</span>

            <div className="adm-telemetry-strip">
              <span className="adm-telemetry-item">
                <strong className="adm-num">{deliveringCount}/{drivers.length}</strong> live drivers
              </span>
              <span className="adm-telemetry-dot" aria-hidden="true" />
              <span className="adm-telemetry-item">
                <strong className="adm-num">{activePartnersCount}</strong> partners
              </span>
              <span className="adm-telemetry-dot" aria-hidden="true" />
              <span className="adm-telemetry-item adm-telemetry-item--accent">
                <strong className="adm-num">94.1%</strong> SLA
              </span>
            </div>
          </div>

          <div className="adm-cmd-search-wrap">
            <div className="adm-cmd-search">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Search partners, data, messages, tasks, couriers"
                placeholder="Search partners, orders…"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="adm-cmd-search__input"
              />
              <kbd className="adm-kbd">⌘K</kbd>
            </div>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="adm-search-dropdown" role="listbox" aria-label="Search results">
                {searchResults.length === 0 ? (
                  <div className="adm-search-empty">No matching records.</div>
                ) : (
                  searchResults.map((hit) => (
                    <button
                      key={`${hit.badge}-${hit.id}`}
                      type="button"
                      onMouseDown={() => {
                        onSelectSection(hit.target);
                        setSearchQuery('');
                        setSearchFocused(false);
                      }}
                      className="adm-search-item"
                    >
                      <div>
                        <strong>{hit.title}</strong>
                        <span>{hit.meta}</span>
                      </div>
                      <span className="adm-search-badge">{hit.badge}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="adm-cmd-right">
            <button
              type="button"
              role="switch"
              aria-checked={autoDispatch}
              onClick={() => setAutoDispatch((v) => !v)}
              className="adm-dispatch-pill"
              title="Toggle automated courier dispatch routing"
            >
              <span>Auto-dispatch</span>
              <span className={`adm-mini-switch ${autoDispatch ? 'adm-mini-switch--on' : ''}`}>
                <span className="adm-mini-switch__thumb" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setThemeDrawerOpen(true)}
              aria-label="Theme Picker"
              className="adm-theme-trigger-btn"
            >
              <span
                className="adm-theme-trigger-swatch"
                style={{ backgroundColor: activeTheme.swatch }}
                aria-hidden="true"
              />
              <span>{activeTheme.name}</span>
              <span className="adm-theme-trigger-sub">Theme</span>
            </button>

            <div
              className={`adm-session-pill ${isTimerWarning ? 'adm-session-pill--warn' : ''}`}
              title="Auto-logout after 15 minutes of inactivity"
            >
              <span className="adm-session-dot" aria-hidden="true" />
              <span className="adm-num">{formatCountdown(remainingMs)}</span>
            </div>

            {/* + New Order / Quick Action */}
            <div className="adm-create-wrap" ref={createMenuRef}>
              <button
                type="button"
                onClick={() => setCreateMenuOpen((o) => !o)}
                aria-expanded={createMenuOpen}
                className="adm-accent-btn"
              >
                + New order
              </button>

              {createMenuOpen && (
                <div className="adm-create-menu" role="menu">
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      onSelectSection('orders');
                    }}
                    className="adm-avatar-menu__item"
                  >
                    New order on board
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      onSelectSection('partners');
                    }}
                    className="adm-avatar-menu__item"
                  >
                    Add restaurant partner
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      onSelectSection('tasks');
                    }}
                    className="adm-avatar-menu__item"
                  >
                    Create admin task
                  </button>
                </div>
              )}
            </div>

            {/* Top-right Uploadable Avatar */}
            <div className="adm-avatar-wrap" ref={avatarMenuRef}>
              <button
                type="button"
                aria-label="Administrator profile and photo"
                aria-expanded={avatarMenuOpen}
                onClick={() => {
                  setAvatarMenuOpen((open) => !open);
                  setAvatarNotice('');
                }}
                className="adm-avatar-btn"
              >
                {session?.avatarDataUrl ? (
                  <img
                    src={session.avatarDataUrl}
                    alt={session.fullName}
                    width="34"
                    height="34"
                    className="adm-avatar-img"
                  />
                ) : (
                  <span className="adm-avatar-initials">{initials}</span>
                )}
              </button>

              {avatarMenuOpen && (
                <div className="adm-avatar-menu" role="menu">
                  <div className="adm-avatar-menu__head">
                    <strong>{session?.fullName}</strong>
                    <span>{session?.email}</span>
                    <span className="adm-avatar-menu__role">{session?.roleTitle}</span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="adm-sr-file"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="adm-avatar-menu__item"
                  >
                    Upload photo from computer
                  </button>

                  {session?.avatarDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        removeAvatar();
                        setAvatarNotice('Profile picture removed.');
                      }}
                      className="adm-avatar-menu__item"
                    >
                      Remove photo
                    </button>
                  )}

                  {avatarNotice && <p className="adm-avatar-menu__note">{avatarNotice}</p>}

                  <button
                    type="button"
                    onClick={() => logoutAdmin('manual')}
                    className="adm-avatar-menu__item adm-avatar-menu__item--danger"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main key={activeSection} className="adm-view-stage">
          {children}
        </main>
      </div>

      <ThemePickerDrawer open={themeDrawerOpen} onClose={() => setThemeDrawerOpen(false)} />
    </div>
  );
}
