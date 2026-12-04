import { useMemo, useState, type FormEvent } from 'react';
import { DriverProvider, type DeliveryStatus, useDriverContext } from './context/DriverContext';
import './styles/driver.css';

const FILTERS: ('Wszystkie' | DeliveryStatus)[] = ['Wszystkie', 'Do odbioru', 'W drodze', 'Dostarczono'];

function DriverPortalShell() {
  const { session, loginDriver, logoutDriver, deliveries, advanceStatus } = useDriverContext();
  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [email, setEmail] = useState('kurier@blou.pl');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [filter, setFilter] = useState<'Wszystkie' | DeliveryStatus>('Wszystkie');

  const counts = useMemo(
    () => ({
      total: deliveries.length,
      pickup: deliveries.filter((d) => d.status === 'Do odbioru').length,
      onWay: deliveries.filter((d) => d.status === 'W drodze').length,
      done: deliveries.filter((d) => d.status === 'Dostarczono').length,
    }),
    [deliveries]
  );

  const visibleDeliveries = useMemo(() => {
    if (filter === 'Wszystkie') return deliveries;
    return deliveries.filter((d) => d.status === filter);
  }, [deliveries, filter]);

  function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setAuthError('Wpisz swój służbowy e-mail i hasło kuriera.');
      return;
    }
    setAuthError('');
    loginDriver(email);
  }

  return (
    <div className="driver-shell">
      <header className="driver-header">
        <div className="driver-header__inner">
          <a href={landingUrl} className="driver-brand" aria-label="Blou strona główna">
            <span className="blou-wordmark" translate="no">
              Blou
            </span>
            <span className="driver-domain-badge">driver.blou.pl</span>
          </a>

          <div className="driver-header__right">
            {session ? (
              <>
                <span className="driver-user-pill">Kurier: {session.driverName}</span>
                <button type="button" onClick={logoutDriver} className="driver-ghost-btn">
                  Wyloguj
                </button>
              </>
            ) : (
              <a href={`${landingUrl}/login`} className="driver-ghost-btn">
                Logowanie główne
              </a>
            )}
          </div>
        </div>
      </header>

      {!session ? (
        <main className="driver-auth-center">
          <div className="driver-auth-card">
            <p className="driver-eyebrow">PANEL KURIERÓW KAMPUSOWYCH</p>
            <h1 className="driver-h1" style={{ fontSize: '30px' }}>
              Logowanie kuriera
            </h1>
            <p className="driver-lead">
              Kurier widzi wyłącznie przypisane kursy, adresy odbioru z lokali oraz punkty dostawy
              na kampusie.
            </p>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label htmlFor="drv-email" className="driver-route-label" style={{ marginBottom: '6px' }}>
                  E-MAIL KURIERA
                </label>
                <input
                  id="drv-email"
                  type="email"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="driver-input"
                />
              </div>
              <div>
                <label htmlFor="drv-pass" className="driver-route-label" style={{ marginBottom: '6px' }}>
                  HASŁO
                </label>
                <input
                  id="drv-pass"
                  type="password"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="driver-input"
                />
              </div>
              {authError && (
                <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: '#ffb8a8' }}>
                  {authError}
                </p>
              )}
              <button type="submit" className="driver-primary-btn">
                Rozpocznij zmianę →
              </button>
              <button
                type="button"
                onClick={() => loginDriver('kurier@blou.pl', 'Marek K.')}
                className="driver-ghost-btn"
              >
                Szybkie wejście demo (Marek K.)
              </button>
            </form>
          </div>
        </main>
      ) : (
        <main className="driver-main">
          <div>
            <p className="driver-eyebrow">AKTYWNA ZMIANA KAMPUSOWA</p>
            <h1 className="driver-h1">Twoje kursy na dzisiaj</h1>
            <p className="driver-lead">
              Widok ograniczony do logistyki odbioru z restauracji i dostawy pod akademiki oraz
              wydziały.
            </p>
          </div>

          <section aria-label="Podsumowanie zmiany" className="driver-kpi-grid">
            <article className="driver-kpi-card driver-kpi-card--blush">
              <span className="driver-kpi-label">Przypisane kursy</span>
              <span className="driver-kpi-value">{counts.total}</span>
            </article>
            <article className="driver-kpi-card driver-kpi-card--sand">
              <span className="driver-kpi-label">Do odbioru teraz</span>
              <span className="driver-kpi-value">{counts.pickup}</span>
            </article>
            <article className="driver-kpi-card">
              <span className="driver-kpi-label">W drodze na kampus</span>
              <span className="driver-kpi-value">{counts.onWay}</span>
            </article>
            <article className="driver-kpi-card">
              <span className="driver-kpi-label">Dostarczone</span>
              <span className="driver-kpi-value">{counts.done}</span>
            </article>
          </section>

          <div role="group" aria-label="Filtruj dostawy" className="driver-filters">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                className={`driver-filter-pill ${filter === item ? 'driver-filter-pill--active' : ''}`}
              >
                {item}
              </button>
            ))}
          </div>

          <section aria-label="Lista dostaw" className="driver-runs-grid">
            {visibleDeliveries.map((run) => (
              <article key={run.id} className="driver-run-card">
                <div className="driver-run-card__head">
                  <strong style={{ fontSize: '17px', fontVariantNumeric: 'tabular-nums' }}>
                    Zamówienie {run.orderCode}
                  </strong>
                  <span
                    className={`driver-status-pill ${
                      run.status === 'Do odbioru'
                        ? 'driver-status-pill--blush'
                        : run.status === 'W drodze'
                          ? 'driver-status-pill--sand'
                          : ''
                    }`}
                  >
                    {run.status}
                  </span>
                </div>

                <div className="driver-route-box">
                  <div>
                    <span className="driver-route-label">ODBIÓR Z LOKALU</span>
                    <strong>{run.restaurantName}</strong> · {run.pickupAddress}
                  </div>
                  <div>
                    <span className="driver-route-label">DOSTAWA NA KAMPUS</span>
                    <strong>{run.campusDropoff}</strong>
                  </div>
                  <div style={{ color: 'var(--blou-text-soft)', fontSize: '12.5px' }}>
                    Okno: {run.timeWindow} · Torby: {run.bagsCount} · Odbiorca: {run.customerInitials}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={run.status === 'Dostarczono'}
                  onClick={() => advanceStatus(run.id)}
                  className="driver-primary-btn"
                >
                  {run.status === 'Do odbioru'
                    ? 'Potwierdź odbiór z lokalu →'
                    : run.status === 'W drodze'
                      ? 'Oznacz jako dostarczone ✓'
                      : 'Dostawa zakończona ✓'}
                </button>
              </article>
            ))}
          </section>
        </main>
      )}

      <footer className="driver-footer">
        <div className="driver-footer__inner">
          <span className="blou-wordmark" style={{ fontSize: '28px' }} translate="no">
            Blou
          </span>
          <span>Panel kuriera · driver.blou.pl</span>
          <span>© 2026 Blou</span>
        </div>
      </footer>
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
