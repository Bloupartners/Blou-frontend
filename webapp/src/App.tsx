import { useMemo, useRef, useState } from 'react';
import { ClientAuthModal } from './components/ClientAuthModal';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { ClientProvider } from './context/ClientContext';
import { type DishCategory, useClientContext } from './context/clientContextCore';
import { ProductDetailView } from './pages/ProductDetailView';
import './styles/webappLandingTheme.css';

type WebAppTab = 'menu' | 'orders' | 'profile';
type SortMode = 'default' | 'price-asc' | 'price-desc';

const CATEGORIES: DishCategory[] = [
  'Wszystkie',
  'Bowle',
  'Wrapy',
  'Bagietki',
  'Sałatki',
  'Kanapki',
  'Sushi',
];

const PICKUP_POINTS = [
  'Warszawa, Śródmieście',
  'Akademik DS-1 · wejście główne',
  'Wydział Zarządzania · portiernia',
  'Biblioteka Główna · strefa odbioru',
];

const PICKUP_TIMES = ['Dzisiaj, 12:30–13:00', 'Dzisiaj, 13:00–13:30', 'Dzisiaj, 14:00–14:30'];

function formatPln(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} zł`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ClientAvatar({
  name,
  avatarUrl,
  size,
}: {
  name: string;
  avatarUrl?: string;
  size: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={`Zdjęcie profilowe ${name}`}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="webapp-avatar-img"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className="webapp-avatar-fallback"
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.38)) }}
    >
      {getInitials(name)}
    </span>
  );
}

function WebAppShell() {
  const {
    session,
    updateSession,
    signInWithGoogle,
    signInDevGooglePreview,
    logout,
    dishes,
    cart,
    cartCount,
    addToCart,
    changeQuantity,
    placeOrder,
    orders,
  } = useClientContext();

  const landingUrl =
    (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [tab, setTab] = useState<WebAppTab>('menu');
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DishCategory>('Wszystkie');
  const [onlyVeg, setOnlyVeg] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [pickupPoint, setPickupPoint] = useState(session.defaultPickupPoint);
  const [pickupTime, setPickupTime] = useState(PICKUP_TIMES[0]);
  const [lastOrderCode, setLastOrderCode] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileGoogleError, setProfileGoogleError] = useState<string | null>(null);
  const [profileGoogleLoading, setProfileGoogleLoading] = useState(false);

  const cartRef = useRef<HTMLElement | null>(null);

  const activeDish = useMemo(
    () => (selectedDishId ? dishes.find((d) => d.id === selectedDishId) || null : null),
    [selectedDishId, dishes]
  );

  const filteredDishes = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = dishes.filter((dish) => {
      const matchesCat = selectedCategory === 'Wszystkie' || dish.category === selectedCategory;
      const matchesVeg = !onlyVeg || dish.isVeg;
      const matchesQuery =
        !query ||
        dish.name.toLowerCase().includes(query) ||
        dish.shortDesc.toLowerCase().includes(query) ||
        dish.vendorName.toLowerCase().includes(query);
      return matchesCat && matchesVeg && matchesQuery;
    });

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [dishes, search, selectedCategory, onlyVeg, sortMode]);

  const cartLines = useMemo(() => {
    return cart
      .map((entry) => {
        const dish = dishes.find((d) => d.id === entry.dishId);
        if (!dish) return null;
        return { ...entry, dish, lineTotal: entry.quantity * dish.price };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, dishes]);

  const cartTotal = useMemo(
    () => cartLines.reduce((sum, line) => sum + line.lineTotal, 0),
    [cartLines]
  );

  function handleCheckout() {
    const created = placeOrder(pickupPoint, pickupTime);
    if (created) {
      setLastOrderCode(created.pickupCode);
    }
  }

  function openMenuAndScrollToCart() {
    setTab('menu');
    setSelectedDishId(null);
    window.setTimeout(() => {
      cartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  async function handleProfileGoogleCredential(idToken: string) {
    setProfileGoogleError(null);
    setProfileGoogleLoading(true);
    try {
      await signInWithGoogle(idToken);
    } catch (err) {
      setProfileGoogleError(
        err instanceof Error
          ? err.message
          : 'Nie udało się dokończyć logowania przez Google. Spróbuj ponownie.'
      );
    } finally {
      setProfileGoogleLoading(false);
    }
  }

  async function handleLogout() {
    await logout();
    setProfileSaved(false);
    setProfileGoogleError(null);
  }

  return (
    <div className="webapp-shell">
      {/* Top Navigation matching uploaded design */}
      <header className="webapp-header">
        <div className="webapp-header__inner">
          <button
            type="button"
            onClick={() => {
              setTab('menu');
              setSelectedDishId(null);
            }}
            className="webapp-brand"
            aria-label="Blou Menu"
          >
            <span className="blou-wordmark" translate="no">
              Blou
            </span>
          </button>

          <nav aria-label="Nawigacja klienta" className="webapp-nav">
            <button
              type="button"
              onClick={() => {
                setTab('menu');
                setSelectedDishId(null);
              }}
              className={`webapp-nav__link ${tab === 'menu' ? 'webapp-nav__link--active' : ''}`}
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('orders');
                setSelectedDishId(null);
              }}
              className={`webapp-nav__link ${tab === 'orders' ? 'webapp-nav__link--active' : ''}`}
            >
              Moje zamówienia ({orders.length})
            </button>
            <a href={`${landingUrl}/#jak-dzialamy`} className="webapp-nav__link">
              Jak to działa
            </a>
            <a href={`${landingUrl}/#o-nas`} className="webapp-nav__link">
              Dla studentów
            </a>
            <a href={`${landingUrl}/#kontakt`} className="webapp-nav__link">
              Kontakt
            </a>
          </nav>

          <div className="webapp-header__right">
            {session.isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setTab('profile');
                  setSelectedDishId(null);
                }}
                className="webapp-header__account-pill"
                aria-label={`Profil klienta: ${session.userName}`}
              >
                <ClientAvatar
                  name={session.userName}
                  avatarUrl={session.avatarUrl}
                  size={28}
                />
                <span className="webapp-header__account-name">{session.userName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="webapp-header__account"
              >
                Zaloguj się
              </button>
            )}
            <button type="button" onClick={openMenuAndScrollToCart} className="webapp-header__cta">
              Zamów teraz ↗
            </button>
          </div>
        </div>
      </header>

      <main className="webapp-main">
        {tab === 'menu' && activeDish && (
          <ProductDetailView
            dish={activeDish}
            pickupPoint={pickupPoint}
            pickupTime={pickupTime}
            onBackToMenu={(cat) => {
              if (cat) setSelectedCategory(cat);
              setSelectedDishId(null);
            }}
            onGoToCart={openMenuAndScrollToCart}
          />
        )}

        {tab === 'menu' && !activeDish && (
          <>
            {/* Page Heading + Pickup Point Pill */}
            <div className="webapp-top-row">
              <div>
                <p className="webapp-eyebrow">MENU / DOBRE RZECZY NA DZIŚ</p>
                <h1 className="webapp-h1">Co dziś zjesz?</h1>
              </div>

              <div className="webapp-pickup-card">
                <label htmlFor="webapp-pickup-top" className="webapp-pickup-card__label">
                  TWÓJ PUNKT ODBIORU
                </label>
                <select
                  id="webapp-pickup-top"
                  value={pickupPoint}
                  onChange={(e) => setPickupPoint(e.target.value)}
                  className="webapp-pickup-card__select"
                >
                  {PICKUP_POINTS.map((point) => (
                    <option key={point} value={point}>
                      {point}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search + Veg + Sort Bar */}
            <div className="webapp-search-row">
              <input
                type="search"
                aria-label="Szukaj dania lub składnika"
                placeholder="Szukaj dania lub składnika…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="webapp-search-input"
              />

              <div className="webapp-filter-actions">
                <button
                  type="button"
                  aria-pressed={onlyVeg}
                  onClick={() => setOnlyVeg((v) => !v)}
                  className={`webapp-filter-chip ${onlyVeg ? 'webapp-filter-chip--active' : ''}`}
                >
                  Tylko wege
                </button>

                <select
                  aria-label="Sortowanie dań"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="webapp-filter-select"
                >
                  <option value="default">Filtry · Domyślnie</option>
                  <option value="price-asc">Cena: rosnąco</option>
                  <option value="price-desc">Cena: malejąco</option>
                </select>
              </div>
            </div>

            {/* Category Pills */}
            <div role="group" aria-label="Kategorie dań" className="webapp-cat-row">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`webapp-cat-pill ${
                    selectedCategory === category ? 'webapp-cat-pill--active' : ''
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Two-column Catalog + Sticky Cart */}
            <div className="webapp-catalog-layout">
              <div>
                <div className="webapp-section-head">
                  <h2 className="webapp-h2">Świeżo na dobry dzień</h2>
                  <span className="webapp-count-label">{filteredDishes.length} propozycji</span>
                </div>

                {filteredDishes.length === 0 ? (
                  <div className="webapp-empty-card">
                    <p>Brak dań spełniających wybrane filtry.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('Wszystkie');
                        setOnlyVeg(false);
                        setSearch('');
                      }}
                      className="webapp-ghost-btn"
                    >
                      Wyczyść filtry
                    </button>
                  </div>
                ) : (
                  <section aria-label="Katalog dań" className="webapp-dish-grid">
                    {filteredDishes.map((dish) => (
                      <article key={dish.id} className="webapp-dish-card">
                        <button
                          type="button"
                          onClick={() => setSelectedDishId(dish.id)}
                          className="webapp-dish-card__click"
                        >
                          <div className="webapp-dish-card__stage">
                            <img
                              src={dish.image}
                              alt=""
                              aria-hidden="true"
                              className="webapp-dish-card__backdrop"
                            />
                            <span className="webapp-dish-card__badge">{dish.badge}</span>
                            <div className="webapp-dish-card__circle">
                              <img
                                src={dish.image}
                                alt={dish.name}
                                width="136"
                                height="136"
                                className="webapp-dish-card__photo"
                              />
                            </div>
                          </div>

                          <div className="webapp-dish-card__copy">
                            <h3 className="webapp-dish-card__title">{dish.name}</h3>
                            <p className="webapp-dish-card__price">{formatPln(dish.price)}</p>
                            <p className="webapp-dish-card__desc">{dish.shortDesc}</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          disabled={dish.stock <= 0}
                          onClick={() => addToCart(dish.id)}
                          className="webapp-dish-card__add"
                        >
                          {dish.stock <= 0 ? 'Wyprzedane' : 'Dodaj +'}
                        </button>
                      </article>
                    ))}
                  </section>
                )}
              </div>

              {/* Right Sticky Cart Sidebar ("Twoja dobra przerwa") */}
              <aside ref={cartRef} aria-label="Twój koszyk" className="webapp-cart">
                <h2 className="webapp-cart__title">Twoja dobra przerwa</h2>
                <p className="webapp-cart__count">{cartCount} dania w koszyku:</p>

                {lastOrderCode && (
                  <div className="webapp-alert" role="status" aria-live="polite">
                    <strong>Zamówienie {lastOrderCode} przyjęte!</strong>
                    <span>Zobacz kod odbioru w zakładce Moje zamówienia.</span>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="webapp-pill-cta-sm"
                    >
                      Moje zamówienia →
                    </button>
                  </div>
                )}

                {cartLines.length === 0 ? (
                  <p className="webapp-cart__empty">
                    Twój koszyk jest pusty. Kliknij danie, aby wybrać bazę i sos lub dodaj je
                    szybko przyciskiem „Dodaj +”.
                  </p>
                ) : (
                  <div className="webapp-cart__list">
                    {cartLines.map(({ key, dish, quantity, lineTotal, base, sauce }) => (
                      <div key={key} className="webapp-cart__item">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          width="44"
                          height="44"
                          className="webapp-cart__thumb"
                        />
                        <div className="webapp-cart__item-info">
                          <div className="webapp-cart__item-name">{dish.name}</div>
                          {(base || sauce) && (
                            <div className="webapp-cart__item-opts">
                              {[base, sauce ? `sos: ${sauce}` : ''].filter(Boolean).join(' · ')}
                            </div>
                          )}
                          <div className="webapp-cart__item-row">
                            <div className="webapp-cart__qty">
                              <button
                                type="button"
                                aria-label={`Usuń sztukę ${dish.name}`}
                                onClick={() => changeQuantity(key, -1)}
                                className="webapp-qty-btn"
                              >
                                −
                              </button>
                              <span>{quantity}</span>
                              <button
                                type="button"
                                aria-label={`Dodaj sztukę ${dish.name}`}
                                onClick={() => changeQuantity(key, 1)}
                                className="webapp-qty-btn"
                              >
                                +
                              </button>
                            </div>
                            <strong className="webapp-cart__item-price">
                              {formatPln(lineTotal)}
                            </strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="webapp-cart__pickup-box">
                  <div>Odbiór osobisty · 0,00 zł</div>
                  <select
                    aria-label="Godzina odbioru"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="webapp-cart__time-select"
                  >
                    {PICKUP_TIMES.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="webapp-cart__total-row">
                  <span>Razem</span>
                  <strong>{formatPln(cartTotal)}</strong>
                </div>

                <button
                  type="button"
                  disabled={cartLines.length === 0}
                  onClick={handleCheckout}
                  className="webapp-primary-btn"
                >
                  Przejdź do zamówienia →
                </button>

                <p className="webapp-cart__footnote">
                  Skład i alergeny sprawdzisz w szczegółach każdego dania.
                </p>
              </aside>
            </div>

            {/* Bottom Sage Promo Banner */}
            <section className="webapp-sage-banner">
              <div>
                <h2 className="webapp-sage-banner__title">Dobry smak na każdy plan dnia.</h2>
                <p className="webapp-sage-banner__sub">
                  Od szybkiej kanapki po spokojny lunch. Wybierz swoją przerwę.
                </p>
              </div>
              <a href={`${landingUrl}/#jak-dzialamy`} className="webapp-sage-banner__btn">
                Jak działa Blou ↗
              </a>
            </section>
          </>
        )}

        {tab === 'orders' && (
          <>
            <div className="webapp-top-row">
              <div>
                <p className="webapp-eyebrow">WIDOK KLIENTA</p>
                <h1 className="webapp-h1">Moje zamówienia</h1>
              </div>
              <button
                type="button"
                onClick={() => setTab('menu')}
                className="webapp-header__cta"
              >
                Wróć do menu
              </button>
            </div>

            <div className="webapp-orders-list">
              {orders.map((order) => (
                <article key={order.id} className="webapp-order-card">
                  <div className="webapp-order-card__head">
                    <span className="webapp-order-code">Kod odbioru: {order.pickupCode}</span>
                    <span className="webapp-status-pill">{order.status}</span>
                  </div>
                  <p className="webapp-order-meta">
                    {order.vendorName} · {order.createdAt}
                  </p>
                  <div className="webapp-order-items">
                    {order.items.map((item, i) => (
                      <div key={`${item.name}-${i}`} className="webapp-order-item">
                        <span>
                          {item.quantity} × {item.name}
                          {item.details ? ` (${item.details})` : ''}
                        </span>
                        <strong>{formatPln(item.unitPrice * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="webapp-order-foot">
                    <span>
                      {order.pickupPoint} · {order.pickupTime}
                    </span>
                    <strong className="webapp-order-total">{formatPln(order.total)}</strong>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === 'profile' && (
          <>
            <div className="webapp-top-row">
              <div>
                <p className="webapp-eyebrow">KONTO KLIENTA</p>
                <h1 className="webapp-h1">Twój profil</h1>
              </div>
            </div>

            {!session.isAuthenticated ? (
              <div className="webapp-profile-card webapp-profile-card--guest">
                <h2 className="webapp-modal-title">Zaloguj się, aby zapisać swój profil</h2>
                <p className="webapp-modal-lead">
                  Użyj szybkiego logowania Google albo e-maila i hasła. Logowanie Google jest
                  dostępne wyłącznie dla klientów <span translate="no">Blou</span>.
                </p>

                <GoogleSignInButton
                  variant="light"
                  isLoading={profileGoogleLoading}
                  onCredential={handleProfileGoogleCredential}
                  onDevPreview={() => {
                    setProfileGoogleError(null);
                    signInDevGooglePreview();
                  }}
                />

                {profileGoogleError && (
                  <div className="webapp-modal-error" role="alert" aria-live="polite">
                    {profileGoogleError}
                  </div>
                )}

                <div className="webapp-auth-divider" aria-hidden="true">
                  <span>lub</span>
                </div>

                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="webapp-ghost-btn"
                  style={{ alignSelf: 'flex-start' }}
                >
                  Zaloguj się e-mailem i hasłem →
                </button>
              </div>
            ) : (
              <form
                className="webapp-profile-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  setProfileSaved(true);
                }}
              >
                <div className="webapp-profile-identity">
                  <ClientAvatar
                    name={session.userName}
                    avatarUrl={session.avatarUrl}
                    size={56}
                  />
                  <div className="webapp-profile-identity__meta">
                    <strong className="webapp-profile-identity__name">{session.userName}</strong>
                    <span className="webapp-profile-identity__email">{session.email}</span>
                    <div className="webapp-profile-badges">
                      {session.authProvider === 'google' && (
                        <span className="webapp-google-badge">
                          Konto Google{session.emailVerified ? ' · Zweryfikowane' : ''}
                        </span>
                      )}
                      {session.pendingBackendSync && (
                        <span className="webapp-dev-badge">Tryb podglądu (bez backendu)</span>
                      )}
                    </div>
                  </div>
                </div>

                {session.pendingBackendSync && (
                  <p className="webapp-profile-sync-note" role="status">
                    Sesja jest zapisana lokalnie. Po uruchomieniu endpointu{' '}
                    <code translate="no">POST /api/v1/auth/google</code> zostanie zweryfikowana
                    przez serwer.
                  </p>
                )}

                <div>
                  <label htmlFor="client-name" className="webapp-field-label">
                    IMIĘ I NAZWISKO
                  </label>
                  <input
                    id="client-name"
                    name="fullName"
                    autoComplete="name"
                    value={session.userName}
                    onChange={(e) => {
                      updateSession({ userName: e.target.value });
                      setProfileSaved(false);
                    }}
                    className="webapp-input"
                  />
                </div>
                <div>
                  <label htmlFor="client-email" className="webapp-field-label">
                    ADRES E-MAIL
                  </label>
                  <input
                    id="client-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    readOnly={session.authProvider === 'google'}
                    value={session.email}
                    onChange={(e) => {
                      updateSession({ email: e.target.value });
                      setProfileSaved(false);
                    }}
                    className={`webapp-input ${
                      session.authProvider === 'google' ? 'webapp-input--readonly' : ''
                    }`}
                  />
                </div>
                <div>
                  <label htmlFor="client-pickup" className="webapp-field-label">
                    DOMYŚLNY PUNKT ODBIORU
                  </label>
                  <select
                    id="client-pickup"
                    value={session.defaultPickupPoint}
                    onChange={(e) => {
                      updateSession({ defaultPickupPoint: e.target.value });
                      setProfileSaved(false);
                    }}
                    className="webapp-input"
                  >
                    {PICKUP_POINTS.map((point) => (
                      <option key={point} value={point}>
                        {point}
                      </option>
                    ))}
                  </select>
                </div>
                {profileSaved && (
                  <div className="webapp-alert" role="status" aria-live="polite">
                    Zapisano ustawienia konta klienta.
                  </div>
                )}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button type="submit" className="webapp-primary-btn" style={{ width: 'auto' }}>
                    Zapisz profil
                  </button>
                  <button type="button" onClick={handleLogout} className="webapp-ghost-btn">
                    Wyloguj się
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </main>

      {/* Sage Multi-Column Footer */}
      <footer className="webapp-footer">
        <div className="webapp-footer__inner">
          <div>
            <span className="blou-wordmark blou-wordmark--light" translate="no">
              Blou
            </span>
            <p className="webapp-footer__copy">© 2026 Blou · Świeże posiłki na kampus</p>
          </div>

          <div className="webapp-footer__cols">
            <div>
              <strong>Odkrywaj</strong>
              <button
                type="button"
                onClick={() => {
                  setTab('menu');
                  setSelectedDishId(null);
                }}
              >
                Menu
              </button>
              <a href={`${landingUrl}/#jak-dzialamy`}>Jak to działa</a>
            </div>
            <div>
              <strong>Współpraca</strong>
              <a href={`${landingUrl}/#dla-restauracji`}>Dla restauracji</a>
              <a href={`${landingUrl}/#kontakt`}>Kontakt</a>
            </div>
            <div>
              <strong>Warto wiedzieć</strong>
              <a href={`${landingUrl}/#o-nas`}>Regulamin</a>
              <a href={`${landingUrl}/#kontakt`}>Prywatność</a>
            </div>
          </div>
        </div>
      </footer>

      <ClientAuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ClientProvider>
      <WebAppShell />
    </ClientProvider>
  );
}
