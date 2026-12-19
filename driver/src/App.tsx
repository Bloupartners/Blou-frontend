import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { DriverProvider } from './context/DriverContext';
import { type DeliveryStatus, useDriverContext } from './context/driverContextCore';
import './styles/driverSpatial.css';

type RailSection = 'activity' | 'traffic' | 'statistics' | 'wallet' | 'alerts';

const FILTERS: ('Wszystkie' | DeliveryStatus)[] = ['Wszystkie', 'Do odbioru', 'W drodze', 'Dostarczono'];

const MAP_LANDMARKS: { name: string; x: number; y: number; kind: 'campus' | 'kitchen' }[] = [
  { name: 'Zielony Talerz', x: 245, y: 112, kind: 'kitchen' },
  { name: 'Bistro Sąsiedzkie', x: 148, y: 205, kind: 'kitchen' },
  { name: 'Sushi Kampus', x: 186, y: 266, kind: 'kitchen' },
  { name: 'Mała Italia', x: 132, y: 318, kind: 'kitchen' },
  { name: 'DS-1 Riviera', x: 392, y: 142, kind: 'campus' },
  { name: 'Biblioteka Główna', x: 510, y: 158, kind: 'campus' },
  { name: 'Wydział MiNI', x: 466, y: 242, kind: 'campus' },
  { name: 'Wydział Zarządzania', x: 472, y: 310, kind: 'campus' },
  { name: 'Akademik DS-3', x: 348, y: 365, kind: 'campus' },
];

const TRAFFIC_SEGMENTS = [
  'M 130 205 L 365 205',
  'M 255 95 L 255 340',
  'M 350 175 L 520 175',
];

function DriverPortalShell() {
  const { session, loginDriver, logoutDriver, deliveries, advanceStatus } = useDriverContext();
  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [email, setEmail] = useState('kurier@blou.pl');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [section, setSection] = useState<RailSection>('activity');
  const [mainMenuOpen, setMainMenuOpen] = useState(false);
  const [trafficOverlay, setTrafficOverlay] = useState(false);

  const [filter, setFilter] = useState<'Wszystkie' | DeliveryStatus>('Wszystkie');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(deliveries[0]?.id ?? 'del-1');
  const [callNotice, setCallNotice] = useState('');

  useEffect(() => {
    if (!callNotice) return;
    const timer = window.setTimeout(() => setCallNotice(''), 3500);
    return () => window.clearTimeout(timer);
  }, [callNotice]);

  const counts = useMemo(
    () => ({
      total: deliveries.length,
      pickup: deliveries.filter((d) => d.status === 'Do odbioru').length,
      onWay: deliveries.filter((d) => d.status === 'W drodze').length,
      done: deliveries.filter((d) => d.status === 'Dostarczono').length,
      active: deliveries.filter((d) => d.status !== 'Dostarczono').length,
      earnings: deliveries.reduce(
        (sum, d) => sum + (d.status === 'Dostarczono' ? d.payoutPln : d.payoutPln * 0.5),
        0
      ),
      totalKm: deliveries.reduce((sum, d) => sum + d.distanceKm, 0),
    }),
    [deliveries]
  );

  const visibleDeliveries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deliveries.filter((d) => {
      if (filter !== 'Wszystkie' && d.status !== filter) return false;
      if (!q) return true;
      return (
        d.orderCode.toLowerCase().includes(q) ||
        d.routeShort.toLowerCase().includes(q) ||
        d.restaurantName.toLowerCase().includes(q) ||
        d.campusDropoff.toLowerCase().includes(q)
      );
    });
  }, [deliveries, filter, searchQuery]);

  const selected = useMemo(
    () => deliveries.find((d) => d.id === selectedId) ?? visibleDeliveries[0] ?? deliveries[0],
    [deliveries, selectedId, visibleDeliveries]
  );

  const routeSvgPath = useMemo(() => {
    if (!selected) return '';
    const pts = [selected.mapStart, ...selected.mapWaypoints, selected.mapEnd];
    return pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }, [selected]);

  const isTrafficActive = trafficOverlay || section === 'traffic';
  const showSpatialMap = section === 'activity' || section === 'traffic';

  const topTitle = useMemo(() => {
    switch (section) {
      case 'activity':
        return 'Upcoming Orders';
      case 'traffic':
        return 'Traffic & Live Routes';
      case 'statistics':
        return 'Shift Statistics';
      case 'wallet':
        return 'Courier Wallet';
      case 'alerts':
        return 'Dispatch Alerts';
    }
  }, [section]);

  function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setAuthError('Wpisz swój służbowy e-mail i hasło kuriera.');
      return;
    }
    setAuthError('');
    loginDriver(email);
  }

  function selectMainBranch(target: 'activity' | 'traffic' | 'statistics') {
    setSection(target);
    if (target === 'traffic') {
      setTrafficOverlay(true);
    }
    setMainMenuOpen(false);
  }

  if (!session) {
    return (
      <div className="drv-viewport">
        <div className="drv-room-bg" aria-hidden="true">
          <span className="drv-room-glow drv-room-glow--gold" />
          <span className="drv-room-glow drv-room-glow--beige" />
        </div>

        <main className="drv-auth-center">
          <div className="drv-auth-card">
            <div className="drv-auth-brand">
              <img src="/apple-touch-icon.png" alt="Blou" width="34" height="34" className="drv-logo-badge" />
              <span className="blou-wordmark" translate="no">
                Blou
              </span>
              <span className="drv-domain-chip">driver.blou.pl</span>
            </div>

            <p className="drv-eyebrow">PANEL KURIERÓW KAMPUSOWYCH</p>
            <h1 className="drv-h1">Logowanie kuriera</h1>
            <p className="drv-lead">
              Kurier widzi wyłącznie przypisane kursy, mapę kampusu, adresy odbioru z lokali oraz
              punkty dostawy.
            </p>

            <form onSubmit={handleLogin} className="drv-auth-form">
              <div className="drv-field">
                <label htmlFor="drv-email" className="drv-label">
                  E-MAIL KURIERA
                </label>
                <input
                  id="drv-email"
                  type="email"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="drv-input"
                />
              </div>
              <div className="drv-field">
                <label htmlFor="drv-pass" className="drv-label">
                  HASŁO
                </label>
                <input
                  id="drv-pass"
                  type="password"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="drv-input"
                />
              </div>

              {authError && <p className="drv-error">{authError}</p>}

              <button type="submit" className="drv-gold-btn">
                Rozpocznij zmianę →
              </button>
              <button
                type="button"
                onClick={() => loginDriver('kurier@blou.pl', 'Marek K.')}
                className="drv-beige-outline-btn"
              >
                Szybkie wejście demo (Marek K.)
              </button>
              <a href={landingUrl} className="drv-muted-link">
                Wróć do blou.pl
              </a>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="drv-viewport">
      {/* Ambient Room-Glass Gold & Beige Light Layer */}
      <div className="drv-room-bg" aria-hidden="true">
        <span className="drv-room-glow drv-room-glow--gold" />
        <span className="drv-room-glow drv-room-glow--beige" />
      </div>

      {/* Floating Spatial Glass Dashboard Window */}
      <div className="drv-spatial-frame">
        {/* Left Slim Vertical Icon Rail with Branching Submenu */}
        <aside className="drv-rail" aria-label="Menu kuriera">
          <div className="drv-rail__top">
            <div className="drv-window-dots" aria-hidden="true">
              <span className="drv-dot drv-dot--gold" />
              <span className="drv-dot drv-dot--beige" />
              <span className="drv-dot drv-dot--gray" />
            </div>

            <button
              type="button"
              onClick={() => setSection('activity')}
              className="drv-rail__brand"
              aria-label="Blou Kurier Home"
            >
              <img src="/apple-touch-icon.png" alt="Blou" width="28" height="28" className="drv-logo-badge" />
            </button>

            <span className="drv-rail__caption">MAIN</span>

            {/* Glowing Gold Primary Button with Connected Branching Popover */}
            <div className="drv-rail__branch-wrap">
              <button
                type="button"
                onClick={() => setMainMenuOpen((o) => !o)}
                aria-expanded={mainMenuOpen}
                aria-label="Menu główne kuriera"
                className={`drv-rail__btn drv-rail__btn--gold ${
                  section === 'activity' || section === 'traffic' || section === 'statistics'
                    ? 'drv-rail__btn--glow'
                    : ''
                }`}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="2.7" stroke="currentColor" strokeWidth="1.9" />
                  <circle cx="16" cy="8" r="2.7" stroke="currentColor" strokeWidth="1.9" />
                  <circle cx="8" cy="16" r="2.7" stroke="currentColor" strokeWidth="1.9" />
                  <circle cx="16" cy="16" r="2.7" stroke="currentColor" strokeWidth="1.9" />
                </svg>
              </button>

              {mainMenuOpen && (
                <div className="drv-branch-popover" role="menu" aria-label="Widoki główne">
                  <div className="drv-branch-stem" aria-hidden="true" />
                  <div className="drv-branch-card">
                    <button
                      type="button"
                      onClick={() => selectMainBranch('activity')}
                      className={`drv-branch-item ${section === 'activity' ? 'drv-branch-item--active' : ''}`}
                    >
                      Activity
                    </button>
                    <button
                      type="button"
                      onClick={() => selectMainBranch('traffic')}
                      className={`drv-branch-item ${section === 'traffic' ? 'drv-branch-item--active' : ''}`}
                    >
                      Traffic
                    </button>
                    <button
                      type="button"
                      onClick={() => selectMainBranch('statistics')}
                      className={`drv-branch-item ${section === 'statistics' ? 'drv-branch-item--active' : ''}`}
                    >
                      Statistics
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3 Dark Frosted Rail Icons */}
            <button
              type="button"
              onClick={() => {
                setSection('activity');
                setMainMenuOpen(false);
              }}
              aria-label="Lista zleceń"
              title="Orders"
              className={`drv-rail__btn ${section === 'activity' ? 'drv-rail__btn--selected' : ''}`}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
                <rect x="6" y="4.5" width="12" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.75" />
                <path d="M9.5 9.5H14.5M9.5 13.5H13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('wallet');
                setMainMenuOpen(false);
              }}
              aria-label="Zarobki zmiany"
              title="Wallet"
              className={`drv-rail__btn ${section === 'wallet' ? 'drv-rail__btn--selected' : ''}`}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
                <rect x="4" y="6.5" width="16" height="12" rx="3" stroke="currentColor" strokeWidth="1.75" />
                <path d="M15 12.5H20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                <circle cx="15" cy="12.5" r="1" fill="currentColor" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('alerts');
                setMainMenuOpen(false);
              }}
              aria-label="Alerty dyspozytora"
              title="Alerts"
              className={`drv-rail__btn ${section === 'alerts' ? 'drv-rail__btn--selected' : ''}`}
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
                <path
                  d="M6.5 16.5H17.5L16.2 14.2V10.5C16.2 8.01 14.32 6 12 6C9.68 6 7.8 8.01 7.8 10.5V14.2L6.5 16.5Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="drv-rail__dot" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={logoutDriver}
            aria-label="Wyloguj kuriera"
            title="Wyloguj"
            className="drv-rail__btn drv-rail__btn--logout"
          >
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
              <path
                d="M14 5H17.5C18.6 5 19.5 5.9 19.5 7V17C19.5 18.1 18.6 19 17.5 19H14"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <path
                d="M10 16L14 12L10 8M14 12H4.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </aside>

        {/* Main Workspace Area */}
        <div className="drv-workspace">
          {/* Top Utility Strip */}
          <header className="drv-topbar">
            <div className="drv-topbar__left">
              <span className="blou-wordmark drv-topbar__wordmark" translate="no">
                Blou
              </span>
              <h1 className="drv-topbar__title">{topTitle}</h1>
            </div>

            <div className="drv-topbar__right">
              <button
                type="button"
                onClick={() => setSection('alerts')}
                aria-label="Powiadomienia"
                className="drv-bell-square"
              >
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
                  <path
                    d="M6.5 16.5H17.5L16.2 14.2V10.5C16.2 8.01 14.32 6 12 6C9.68 6 7.8 8.01 7.8 10.5V14.2L6.5 16.5Z"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                </svg>
                {counts.pickup > 0 && <span className="drv-bell-dot" aria-hidden="true" />}
              </button>

              <div className="drv-driver-pill">
                <div className="drv-driver-pill__meta">
                  <strong>{session.driverName}</strong>
                  <span>Logistics · Blou Kurier</span>
                </div>
                <span className="drv-driver-avatar" aria-hidden="true">
                  {session.driverName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              </div>
            </div>
          </header>

          {/* Primary Spatial Split: Orders & Route Card (Left) + Dark Map (Right) */}
          {showSpatialMap && (
            <div className="drv-spatial-grid">
              {/* Left Column */}
              <div className="drv-left-col">
                {/* Card 1: Orders List + Active Orders */}
                <section className="drv-glass-panel drv-orders-panel" aria-label="Lista kursów">
                  <div className="drv-panel-head">
                    <div className="drv-panel-head__title">
                      <h2>Orders</h2>
                      <span className="drv-gold-badge">{counts.total}</span>
                    </div>

                    <div className="drv-filter-mini" role="group" aria-label="Filtruj status">
                      {FILTERS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setFilter(item)}
                          aria-pressed={filter === item}
                          className={`drv-filter-chip ${
                            filter === item ? 'drv-filter-chip--active' : ''
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="drv-search-field">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
                      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    <input
                      type="search"
                      placeholder="Type order ID or campus route…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Szukaj zamówienia lub trasy"
                    />
                  </div>

                  <div className="drv-orders-table-head" aria-hidden="true">
                    <span>ID</span>
                    <span>Route</span>
                    <span className="drv-text-right">Arrival time</span>
                  </div>

                  <div className="drv-orders-rows">
                    {visibleDeliveries.map((run) => {
                      const isSel = selected?.id === run.id;
                      return (
                        <button
                          key={run.id}
                          type="button"
                          onClick={() => setSelectedId(run.id)}
                          aria-pressed={isSel}
                          className={`drv-order-row ${isSel ? 'drv-order-row--selected' : ''}`}
                        >
                          <span className="drv-order-row__id">#{run.orderCode}</span>
                          <span className="drv-order-row__route">{run.routeShort}</span>
                          <span className="drv-order-row__time">{run.arrivalLabel}</span>
                        </button>
                      );
                    })}
                    {visibleDeliveries.length === 0 && (
                      <p className="drv-empty-note">Brak kursów dla wybranego filtra.</p>
                    )}
                  </div>

                  <div className="drv-active-orders-foot">
                    <div>
                      <p className="drv-active-orders-foot__label">Active Orders</p>
                      <div className="drv-avatar-cluster">
                        <span>MK</span>
                        <span>KW</span>
                        <span>ZK</span>
                        <span className="drv-avatar-cluster__more">+12</span>
                      </div>
                      <small>Active couriers</small>
                    </div>
                    <div className="drv-active-orders-foot__right">
                      <strong>{counts.active}</strong>
                      <small>Orders in progress</small>
                    </div>
                  </div>
                </section>

                {/* Card 2: Selected Delivery Route Card (matches 00:06 & 00:18) */}
                {selected && (
                  <section className="drv-glass-panel drv-detail-panel" aria-label="Szczegóły wybranego kursu">
                    <div className="drv-detail-top">
                      <div className="drv-detail-id-group">
                        <span className="drv-detail-icon-box" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
                            <rect x="4" y="6" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
                            <path d="M15 9H18.5L20 12V16H15V9Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
                            <circle cx="8" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.75" />
                            <circle cx="17" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.75" />
                          </svg>
                        </span>
                        <div>
                          <strong className="drv-detail-code">#{selected.orderCode}</strong>
                          <span>
                            {selected.restaurantName} · {selected.bagsCount} torby
                          </span>
                        </div>
                      </div>

                      <span
                        className={`drv-status-badge ${
                          selected.status === 'Do odbioru'
                            ? 'drv-status-badge--gold'
                            : selected.status === 'W drodze'
                              ? 'drv-status-badge--beige'
                              : 'drv-status-badge--done'
                        }`}
                      >
                        {selected.status}
                      </span>
                    </div>

                    <div className="drv-detail-mid">
                      <div className="drv-distance-col">
                        <span>Distance</span>
                        <strong>{selected.distanceKm}km</strong>
                      </div>

                      <div className="drv-stepper">
                        <div className="drv-step">
                          <span className="drv-step-dot drv-step-dot--gold" aria-hidden="true" />
                          <div>
                            <strong>{selected.restaurantName}</strong>
                            <span>{selected.pickupAddress}</span>
                          </div>
                        </div>
                        <div className="drv-step-line" aria-hidden="true" />
                        <div className="drv-step">
                          <span className="drv-step-dot drv-step-dot--beige" aria-hidden="true" />
                          <div>
                            <strong>{selected.campusDropoff}</strong>
                            <span>
                              Okno: {selected.timeWindow} · Odbiorca: {selected.customerInitials}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="drv-dispatcher-pill">
                      <div className="drv-dispatcher-info">
                        <span className="drv-dispatcher-avatar" aria-hidden="true">
                          {selected.dispatcherInitials}
                        </span>
                        <div>
                          <strong>{selected.dispatcherName}</strong>
                          <span>Assigned dispatcher · {selected.dispatcherPhone}</span>
                        </div>
                      </div>

                      <div className="drv-dispatcher-actions">
                        <button
                          type="button"
                          onClick={() =>
                            setCallNotice(
                              `Łączenie z dyspozytorem ${selected.dispatcherName} (${selected.dispatcherPhone})…`
                            )
                          }
                          className="drv-call-circle"
                          aria-label={`Zadzwoń do ${selected.dispatcherName}`}
                        >
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
                            <path
                              d="M6.5 4.5H9.5L11 8.5L9 10C10.1 12.2 11.8 13.9 14 15L15.5 13L19.5 14.5V17.5C19.5 18.6 18.6 19.5 17.5 19.5C10.6 19.5 4.5 13.4 4.5 6.5C4.5 5.4 5.4 4.5 6.5 4.5Z"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>

                        <button
                          type="button"
                          disabled={selected.status === 'Dostarczono'}
                          onClick={() => advanceStatus(selected.id)}
                          className="drv-advance-btn"
                        >
                          {selected.status === 'Do odbioru'
                            ? 'Potwierdź odbiór →'
                            : selected.status === 'W drodze'
                              ? 'Dostarczone ✓'
                              : 'Zakończone ✓'}
                        </button>
                      </div>
                    </div>
                  </section>
                )}
              </div>

              {/* Right Column: Interactive Dark Spatial City Map + 3 Floating Telemetry Pills */}
              <section className="drv-map-card" aria-label="Mapa trasy kurierskiej">
                <div className="drv-map-toolbar">
                  <div className="drv-map-tag">
                    <span className="drv-dot drv-dot--gold" aria-hidden="true" />
                    <span>Warsaw Campus Live · {selected?.routeShort}</span>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isTrafficActive}
                    onClick={() => setTrafficOverlay((t) => !t)}
                    className={`drv-radar-btn ${isTrafficActive ? 'drv-radar-btn--active' : ''}`}
                    aria-label="Przełącz warstwę ruchu kampusowego"
                    title="Traffic radar"
                  >
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.75" />
                      <path d="M12 12L17 7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                      <circle cx="12" cy="12" r="2" fill="currentColor" />
                    </svg>
                  </button>
                </div>

                {/* Interactive Dark Vector Campus Map */}
                <svg
                  viewBox="0 0 640 430"
                  className="drv-map-svg"
                  preserveAspectRatio="xMidYMid slice"
                  role="img"
                  aria-label="Mapa aktywnej trasy dostawy"
                >
                  <defs>
                    <radialGradient id="routeGlowHalo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="goldBeigeRoute" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D4AF37" />
                      <stop offset="100%" stopColor="#E8DBC6" />
                    </linearGradient>
                  </defs>

                  {/* Subtle Urban Grid & Blocks */}
                  <g stroke="rgba(232, 219, 198, 0.06)" strokeWidth="1">
                    <line x1="0" y1="75" x2="640" y2="75" />
                    <line x1="0" y1="142" x2="640" y2="142" />
                    <line x1="0" y1="205" x2="640" y2="205" />
                    <line x1="0" y1="278" x2="640" y2="278" />
                    <line x1="0" y1="344" x2="640" y2="344" />
                    <line x1="105" y1="0" x2="105" y2="430" />
                    <line x1="196" y1="0" x2="196" y2="430" />
                    <line x1="292" y1="0" x2="292" y2="430" />
                    <line x1="392" y1="0" x2="392" y2="430" />
                    <line x1="490" y1="0" x2="490" y2="430" />
                  </g>

                  {/* Major Avenues */}
                  <g stroke="rgba(165, 170, 182, 0.14)" strokeWidth="3.2" fill="none">
                    <path d="M 30 112 L 590 112" />
                    <path d="M 40 266 L 605 220" />
                    <path d="M 148 30 L 148 400" />
                    <path d="M 350 30 L 430 400" />
                  </g>

                  {/* Vistula River Silhouette */}
                  <path
                    d="M 555 0 C 538 115, 588 215, 560 320 C 544 378, 566 410, 578 430"
                    fill="none"
                    stroke="rgba(212, 175, 55, 0.09)"
                    strokeWidth="28"
                  />

                  {/* Peak Traffic Corridors (when Traffic active) */}
                  {isTrafficActive &&
                    TRAFFIC_SEGMENTS.map((seg) => (
                      <path
                        key={seg}
                        d={seg}
                        fill="none"
                        stroke="#F59E0B"
                        strokeOpacity="0.55"
                        strokeWidth="4.5"
                        strokeDasharray="8 6"
                      />
                    ))}

                  {/* Campus & Kitchen Landmarks */}
                  {MAP_LANDMARKS.map((lm) => (
                    <g key={lm.name}>
                      <circle
                        cx={lm.x}
                        cy={lm.y}
                        r={lm.kind === 'campus' ? 4 : 3.2}
                        fill={lm.kind === 'campus' ? '#E8DBC6' : '#8A8D96'}
                        opacity="0.72"
                      />
                      <text
                        x={lm.x + 8}
                        y={lm.y + 3}
                        className="drv-map-label"
                      >
                        {lm.name}
                      </text>
                    </g>
                  ))}

                  {/* Active Selected Animated Route */}
                  {selected && (
                    <g key={selected.id}>
                      <path
                        d={routeSvgPath}
                        fill="none"
                        stroke="rgba(212, 175, 55, 0.25)"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={routeSvgPath}
                        fill="none"
                        stroke="url(#goldBeigeRoute)"
                        strokeWidth="3.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="drv-route-stroke"
                      />

                      {/* Pulsing Origin / Courier Beacon */}
                      <circle cx={selected.mapStart.x} cy={selected.mapStart.y} r="22" fill="url(#routeGlowHalo)" />
                      <circle
                        cx={selected.mapStart.x}
                        cy={selected.mapStart.y}
                        r="7"
                        fill="#D4AF37"
                        stroke="#0B0B0D"
                        strokeWidth="2.5"
                      />

                      {/* Warm Beige Destination Marker */}
                      <circle
                        cx={selected.mapEnd.x}
                        cy={selected.mapEnd.y}
                        r="7.5"
                        fill="#18191D"
                        stroke="#E8DBC6"
                        strokeWidth="3"
                      />
                    </g>
                  )}
                </svg>

                {callNotice && (
                  <div className="drv-call-toast" role="status">
                    {callNotice}
                  </div>
                )}

                {/* Bottom 3 Floating Frosted Glass Telemetry Pills */}
                {selected && (
                  <div className="drv-map-telemetry">
                    <div className="drv-telemetry-pill">
                      <button
                        type="button"
                        onClick={() =>
                          setCallNotice(`Kontakt z ${selected.dispatcherName}: ${selected.dispatcherPhone}`)
                        }
                        className="drv-telemetry-call"
                        aria-label="Kontakt telefoniczny"
                      >
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
                          <path
                            d="M6.5 4.5H9.5L11 8.5L9 10C10.1 12.2 11.8 13.9 14 15L15.5 13L19.5 14.5V17.5C19.5 18.6 18.6 19.5 17.5 19.5C10.6 19.5 4.5 13.4 4.5 6.5C4.5 5.4 5.4 4.5 6.5 4.5Z"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                      <div>
                        <strong>{selected.etaMinutes > 0 ? `${selected.etaMinutes}m` : 'Na miejscu'}</strong>
                        <span>Estimated ETA</span>
                      </div>
                    </div>

                    <div className="drv-telemetry-pill">
                      <div>
                        <strong>{selected.distanceKm}km</strong>
                        <span>Route distance</span>
                      </div>
                    </div>

                    <div className="drv-telemetry-pill">
                      <span className="drv-telemetry-flag" aria-hidden="true">
                        ⚑
                      </span>
                      <div>
                        <strong>{selected.shiftDuration}</strong>
                        <span>{selected.status}</span>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Statistics View */}
          {section === 'statistics' && (
            <div className="drv-subview-grid">
              <div className="drv-kpi-row">
                <article className="drv-glass-panel drv-stat-card">
                  <span>Przypisane kursy</span>
                  <strong>{counts.total}</strong>
                </article>
                <article className="drv-glass-panel drv-stat-card drv-stat-card--gold">
                  <span>Do odbioru teraz</span>
                  <strong>{counts.pickup}</strong>
                </article>
                <article className="drv-glass-panel drv-stat-card">
                  <span>W drodze</span>
                  <strong>{counts.onWay}</strong>
                </article>
                <article className="drv-glass-panel drv-stat-card">
                  <span>Łączny dystans</span>
                  <strong>{counts.totalKm.toFixed(1)} km</strong>
                </article>
              </div>

              <section className="drv-glass-panel">
                <div className="drv-panel-head">
                  <h2>Wszystkie kursy zmiany</h2>
                  <button type="button" onClick={() => setSection('activity')} className="drv-gold-btn drv-gold-btn--sm">
                    Wróć na mapę →
                  </button>
                </div>

                <div className="drv-runs-grid">
                  {deliveries.map((run) => (
                    <article key={run.id} className="drv-run-card">
                      <div className="drv-detail-top">
                        <strong>#{run.orderCode}</strong>
                        <span className="drv-status-badge drv-status-badge--beige">{run.status}</span>
                      </div>
                      <p className="drv-run-line">
                        {run.restaurantName} → {run.campusDropoff}
                      </p>
                      <p className="drv-run-meta">
                        {run.distanceKm} km · {run.timeWindow} · {run.payoutPln.toFixed(2)} zł
                      </p>
                      <button
                        type="button"
                        disabled={run.status === 'Dostarczono'}
                        onClick={() => advanceStatus(run.id)}
                        className="drv-advance-btn"
                      >
                        {run.status === 'Do odbioru'
                          ? 'Potwierdź odbiór →'
                          : run.status === 'W drodze'
                            ? 'Oznacz dostarczone ✓'
                            : 'Zakończone ✓'}
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Wallet View */}
          {section === 'wallet' && (
            <div className="drv-subview-grid">
              <div className="drv-kpi-row">
                <article className="drv-glass-panel drv-stat-card drv-stat-card--gold">
                  <span>Dzisiejszy przychód zmiany</span>
                  <strong>{counts.earnings.toFixed(2).replace('.', ',')} zł</strong>
                </article>
                <article className="drv-glass-panel drv-stat-card">
                  <span>Zrealizowane dostawy</span>
                  <strong>{counts.done}</strong>
                </article>
                <article className="drv-glass-panel drv-stat-card">
                  <span>Premia kampusowa</span>
                  <strong>+24,00 zł</strong>
                </article>
                <article className="drv-glass-panel drv-stat-card">
                  <span>Wypłata tygodniowa</span>
                  <strong>Piątek · 18:00</strong>
                </article>
              </div>

              <section className="drv-glass-panel">
                <div className="drv-panel-head">
                  <h2>Rozliczenie kursów</h2>
                </div>
                <div className="drv-wallet-rows">
                  {deliveries.map((run) => (
                    <div key={run.id} className="drv-wallet-row">
                      <div>
                        <strong>
                          #{run.orderCode} · {run.routeShort}
                        </strong>
                        <span>
                          {run.timeWindow} · {run.distanceKm} km
                        </span>
                      </div>
                      <div className="drv-wallet-row__right">
                        <strong>{run.payoutPln.toFixed(2).replace('.', ',')} zł</strong>
                        <span>{run.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Alerts View */}
          {section === 'alerts' && (
            <section className="drv-glass-panel">
              <div className="drv-panel-head">
                <h2>Komunikaty dyspozytorni</h2>
                <button type="button" onClick={() => setSection('activity')} className="drv-gold-btn drv-gold-btn--sm">
                  Aktywna mapa →
                </button>
              </div>
              <div className="drv-wallet-rows">
                <div className="drv-wallet-row">
                  <div>
                    <strong>Priorytetowy odbiór #BL-4821 · Bistro Sąsiedzkie</strong>
                    <span>Wejście od podwórza jest otwarte. Klient oczekuje przy portierni DS-1.</span>
                  </div>
                  <span className="drv-status-badge drv-status-badge--gold">Teraz</span>
                </div>
                <div className="drv-wallet-row">
                  <div>
                    <strong>Wzmożony ruch na al. Politechniki (12:15–13:30)</strong>
                    <span>Zalecany objazd rowerowy przez Pole Mokotowskie do Wydziału Zarządzania.</span>
                  </div>
                  <span className="drv-status-badge drv-status-badge--beige">Traffic</span>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <DriverProvider>
      <DriverPortalShell />
    </DriverProvider>
  );
}
