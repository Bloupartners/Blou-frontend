import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { useAdminAuth } from '../context/adminAuthCore';
import { useAdminData } from '../context/adminDataCore';
import type { AdminSection } from '../data/mockAdminData';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  children: ReactNode;
}

const THEME_STORAGE_KEY = 'blou.admin.theme';

const NAV_ITEMS: { id: AdminSection; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'orders', label: 'Orders' },
  { id: 'partners', label: 'Partners' },
  { id: 'data', label: 'Clients & Sales Data' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'messages', label: 'Messages' },
  { id: 'updates', label: 'Updates & Saved' },
];

function renderNavIcon(id: AdminSection) {
  switch (id) {
    case 'dashboard':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'orders':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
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
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
          <path
            d="M4 9.5L6.2 4.5H17.8L20 9.5V11C20 12.66 18.66 14 17 14C15.34 14 14 12.66 14 11C14 12.66 12.66 14 11 14C9.34 14 8 12.66 8 11C8 12.66 6.66 14 5 14C4.45 14 4 13.78 4 13.5V9.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M5.5 14V19.5H18.5V14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'data':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
          <path d="M4.5 19.5H19.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <rect x="6" y="12" width="3" height="7.5" rx="1" stroke="currentColor" strokeWidth="1.75" />
          <rect x="10.5" y="8" width="3" height="11.5" rx="1" stroke="currentColor" strokeWidth="1.75" />
          <rect x="15" y="4.5" width="3" height="15" rx="1" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'tasks':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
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
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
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
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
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

function formatTodayHeader(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}

function readInitialDarkMode(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) !== 'light';
  } catch {
    return true;
  }
}

export function AdminLayout({ activeSection, onSelectSection, children }: AdminLayoutProps) {
  const { session, remainingMs, logoutAdmin, updateAvatar, removeAvatar } = useAdminAuth();
  const { partners, clients, tasks, threads, updates, adminOrders, unreadMessagesCount } =
    useAdminData();

  const [darkMode, setDarkMode] = useState<boolean>(readInitialDarkMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [avatarNotice, setAvatarNotice] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const avatarMenuRef = useRef<HTMLDivElement | null>(null);
  const createMenuRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const firstName = session?.fullName.split(' ')[0] || 'Admin';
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

  const sectionHeading = useMemo(() => {
    switch (activeSection) {
      case 'dashboard':
        return `Good afternoon, ${firstName}`;
      case 'orders':
        return 'Orders Workspace';
      case 'partners':
        return 'Partners';
      case 'data':
        return 'Clients & Sales Data';
      case 'tasks':
        return 'Tasks';
      case 'messages':
        return 'Messages';
      case 'updates':
        return 'Updates & Saved';
    }
  }, [activeSection, firstName]);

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
  }, [searchQuery, adminOrders, partners, clients, tasks, threads, updates]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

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
    <div className="adm-viewport" data-theme={darkMode ? 'dark' : 'light'}>
      {/* Ambient Frosted-Glass Backdrop Orbs */}
      <div className="adm-backdrop" aria-hidden="true">
        <div className="adm-orb adm-orb--amber" />
        <div className="adm-orb adm-orb--cyan" />
        <div className="adm-orb adm-orb--cobalt" />
        <div className="adm-orb adm-orb--emerald" />
      </div>

      <div className="adm-glass-frame">
        {/* Left Frosted Glass Sidebar */}
        <aside className="adm-glass-sidebar" aria-label="Administrator navigation">
          <div className="adm-sidebar-top">
            <button
              type="button"
              onClick={() => onSelectSection('dashboard')}
              className="adm-brand-slot"
              aria-label="Blou Admin Dashboard"
            >
              <img src="/blou-icon-v3.png" alt="Blou" width="30" height="30" className="adm-brand-logo" />
              <span className="adm-brand-text">
                <span className="adm-wordmark" translate="no">
                  Blou
                </span>
                <small className="adm-brand-sub">Admin</small>
              </span>
            </button>

            {/* Sidebar Search */}
            <div className="adm-side-search-wrap">
              <div className="adm-side-search">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  aria-label="Search partners, data, messages, tasks"
                  placeholder="Search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="adm-side-search__input"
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

            <nav className="adm-side-nav">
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
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelectSection(item.id)}
                    className={`adm-side-link ${isActive ? 'adm-side-link--active' : ''}`}
                  >
                    <span className="adm-side-link__icon">{renderNavIcon(item.id)}</span>
                    <span className="adm-side-link__label">{item.label}</span>
                    {badgeCount > 0 && (
                      <span
                        className={`adm-side-badge ${
                          isActive ? 'adm-side-badge--light' : ''
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="adm-sidebar-bottom">
            <div className="adm-darkmode-row">
              <div className="adm-darkmode-label">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
                  <path
                    d="M20 14.5A8.5 8.5 0 0 1 9.5 4A8.5 8.5 0 1 0 20 14.5Z"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Dark mode</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                aria-label="Toggle dark mode"
                onClick={() => setDarkMode((prev) => !prev)}
                className={`adm-toggle ${darkMode ? 'adm-toggle--on' : ''}`}
              >
                <span className="adm-toggle__thumb" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAvatarMenuOpen((open) => !open)}
              className="adm-profile-foot"
              aria-label="Account profile and photo options"
            >
              {session?.avatarDataUrl ? (
                <img
                  src={session.avatarDataUrl}
                  alt={session.fullName}
                  width="32"
                  height="32"
                  className="adm-avatar-img adm-avatar-img--sm"
                />
              ) : (
                <span className="adm-avatar-initials adm-avatar-initials--sm">{initials}</span>
              )}
              <div className="adm-profile-foot__meta">
                <strong>{session?.fullName}</strong>
                <span>{session?.email}</span>
              </div>
            </button>
          </div>
        </aside>

        {/* Right Main Glass Workspace */}
        <div className="adm-glass-main">
          <header className="adm-main-topbar">
            <div>
              <h1 className="adm-main-heading">{sectionHeading}</h1>
              <p className="adm-main-sub">
                {formatTodayHeader()} • All channels
              </p>
            </div>

            <div className="adm-main-controls">
              <div
                className={`adm-session-pill ${isTimerWarning ? 'adm-session-pill--warn' : ''}`}
                title="Auto-logout after 15 minutes of inactivity"
              >
                <span className="adm-session-dot" aria-hidden="true" />
                <span>{formatCountdown(remainingMs)}</span>
              </div>

              <button
                type="button"
                aria-label="Focus global search"
                onClick={() => searchInputRef.current?.focus()}
                className="adm-icon-circle"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Open messages and alerts"
                onClick={() => onSelectSection('messages')}
                className="adm-icon-circle"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                  <path
                    d="M6.5 16.5H17.5L16.2 14.2V10.5C16.2 8.01 14.32 6 12 6C9.68 6 7.8 8.01 7.8 10.5V14.2L6.5 16.5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10.5 18.5C10.9 19.1 11.4 19.5 12 19.5C12.6 19.5 13.1 19.1 13.5 18.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                {unreadMessagesCount > 0 && <span className="adm-bell-dot" aria-hidden="true" />}
              </button>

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

              {/* + Create Action Menu */}
              <div className="adm-create-wrap" ref={createMenuRef}>
                <button
                  type="button"
                  onClick={() => setCreateMenuOpen((o) => !o)}
                  aria-expanded={createMenuOpen}
                  className="adm-blue-btn"
                >
                  + Create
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
            </div>
          </header>

          <main key={activeSection} className="adm-view-stage">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
