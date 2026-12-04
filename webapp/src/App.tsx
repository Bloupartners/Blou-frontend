import { useMemo, useState } from 'react';
import { ClientProvider, useClientContext, type DishCategory } from './context/ClientContext';
import './styles/webapp.css';

type WebAppTab = 'menu' | 'orders' | 'profile';

const CATEGORIES: DishCategory[] = ['Wszystkie', 'Dania główne', 'Zupy', 'Wege', 'Desery'];
const PICKUP_POINTS = [
  'Akademik DS-1 · wejście główne',
  'Wydział Zarządzania · portiernia',
  'Biblioteka Główna · strefa odbioru',
  'Bistro · ul. Przykładowa 12',
];
const PICKUP_TIMES = ['Dzisiaj, 12:30–13:00', 'Dzisiaj, 13:00–13:30', 'Dzisiaj, 14:00–14:30'];

function formatPln(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} zł`;
}

function WebAppShell() {
  const {
    session,
    updateSession,
    dishes,
    cart,
    cartCount,
    addToCart,
    changeQuantity,
    placeOrder,
    orders,
  } = useClientContext();

  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [tab, setTab] = useState<WebAppTab>('menu');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DishCategory>('Wszystkie');
  const [pickupPoint, setPickupPoint] = useState(session.defaultPickupPoint);
  const [pickupTime, setPickupTime] = useState(PICKUP_TIMES[0]);
  const [lastOrderCode, setLastOrderCode] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const filteredDishes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return dishes.filter((dish) => {
      const matchesCat = selectedCategory === 'Wszystkie' || dish.category === selectedCategory;
      const matchesQuery =
        !query ||
        dish.name.toLowerCase().includes(query) ||
        dish.vendorName.toLowerCase().includes(query) ||
        dish.description.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [dishes, search, selectedCategory]);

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

  return (
    <div className="webapp-shell">
      <header className="webapp-header">
        <div className="webapp-header__inner">
          <a href={landingUrl} className="webapp-brand" aria-label="Blou strona główna">
            <span className="blou-wordmark" translate="no">
              Blou
            </span>
            <span className="webapp-domain-badge">app.blou.pl</span>
          </a>

          <nav aria-label="Nawigacja klienta" className="webapp-nav">
            <button
              type="button"
              onClick={() => setTab('menu')}
              className={`webapp-nav__btn ${tab === 'menu' ? 'webapp-nav__btn--active' : ''}`}
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`webapp-nav__btn ${tab === 'orders' ? 'webapp-nav__btn--active' : ''}`}
            >
              Moje zamówienia ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`webapp-nav__btn ${tab === 'profile' ? 'webapp-nav__btn--active' : ''}`}
            >
              Profil
            </button>
          </nav>

          <div className="webapp-header__right">
            <span className="webapp-user-pill">
              {session.userName} · Koszyk ({cartCount})
            </span>
            <a href={`${landingUrl}/login`} className="webapp-ghost-btn">
              Wyloguj
            </a>
          </div>
        </div>
      </header>

      <main className="webapp-main">
        {tab === 'menu' && (
          <>
            <div className="webapp-hero-head">
              <span className="webapp-pill-eyebrow">Dla klientów</span>
              <h1 className="webapp-h1">Co dziś zjesz?</h1>
              <p className="webapp-subtitle">Warszawa, Kampus · odbiór dzisiaj</p>
            </div>

            <div className="webapp-filters-bar">
              <div>
                <label htmlFor="webapp-search" className="webapp-field-label">
                  SZUKAJ W OKOLICY
                </label>
                <input
                  id="webapp-search"
                  type="search"
                  placeholder="Danie, restauracja lub składnik…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="webapp-input"
                />
              </div>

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
            </div>

            <div className="webapp-catalog-layout">
              <section aria-label="Lista dań" className="webapp-dish-grid">
                {filteredDishes.map((dish) => (
                  <article key={dish.id} className="webapp-dish-card">
                    <div>
                      <div className="webapp-dish-card__visual">
                        <span className="webapp-dish-card__cat">{dish.category}</span>
                        <span className="webapp-dish-card__stock">
                          {dish.stock > 0 ? `Dostępne: ${dish.stock}` : 'Wyprzedane'}
                        </span>
                      </div>
                      <h2 className="webapp-dish-card__title" style={{ marginTop: '12px' }}>
                        {dish.name}
                      </h2>
                      <p className="webapp-dish-card__meta">
                        {dish.vendorName} · {dish.pickupWindow}
                      </p>
                      <p className="webapp-dish-card__desc">{dish.description}</p>
                    </div>

                    <div className="webapp-dish-card__footer">
                      <span className="webapp-dish-card__price">{formatPln(dish.price)}</span>
                      <button
                        type="button"
                        disabled={dish.stock <= 0}
                        aria-label={`Dodaj ${dish.name} do koszyka`}
                        onClick={() => addToCart(dish.id)}
                        className="webapp-add-btn"
                      >
                        +
                      </button>
                    </div>
                  </article>
                ))}
              </section>

              <aside aria-label="Twój koszyk" className="webapp-cart">
                <h2 className="webapp-cart__title">Twój koszyk</h2>
                <p className="webapp-cart__vendor">
                  {cartLines[0]?.dish.vendorName || 'Wybierz danie z menu'}
                </p>

                {lastOrderCode && (
                  <div className="webapp-alert" role="status" aria-live="polite">
                    <strong>Zamówienie {lastOrderCode} złożone!</strong>
                    <span>Możesz śledzić jego status w zakładce Moje zamówienia.</span>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="webapp-ghost-btn"
                      style={{ alignSelf: 'flex-start' }}
                    >
                      Przejdź do moich zamówień →
                    </button>
                  </div>
                )}

                {cartLines.length === 0 ? (
                  <p className="webapp-subtitle">
                    Koszyk jest pusty. Kliknij +, aby dodać danie.
                  </p>
                ) : (
                  <div className="webapp-cart__list">
                    {cartLines.map(({ dish, quantity, lineTotal }) => (
                      <div key={dish.id} className="webapp-cart__item">
                        <div>
                          <div className="webapp-cart__item-name">
                            {quantity} × {dish.name}
                          </div>
                          <div className="webapp-cart__item-price">{formatPln(lineTotal)}</div>
                        </div>
                        <div className="webapp-cart__qty">
                          <button
                            type="button"
                            aria-label={`Usuń sztukę ${dish.name}`}
                            onClick={() => changeQuantity(dish.id, -1)}
                            className="webapp-qty-btn"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            aria-label={`Dodaj sztukę ${dish.name}`}
                            onClick={() => changeQuantity(dish.id, 1)}
                            className="webapp-qty-btn"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <label htmlFor="pickup-point" className="webapp-field-label">
                    PUNKT ODBIORU
                  </label>
                  <select
                    id="pickup-point"
                    value={pickupPoint}
                    onChange={(e) => setPickupPoint(e.target.value)}
                    className="webapp-select"
                  >
                    {PICKUP_POINTS.map((point) => (
                      <option key={point} value={point}>
                        {point}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pickup-time" className="webapp-field-label">
                    GODZINA ODBIORU
                  </label>
                  <select
                    id="pickup-time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="webapp-select"
                  >
                    {PICKUP_TIMES.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="webapp-cart__total-row">
                  <span>Razem:</span>
                  <span>{formatPln(cartTotal)}</span>
                </div>

                <button
                  type="button"
                  disabled={cartLines.length === 0}
                  onClick={handleCheckout}
                  className="webapp-primary-btn"
                >
                  Przejdź do zamówienia →
                </button>
              </aside>
            </div>
          </>
        )}

        {tab === 'orders' && (
          <>
            <div className="webapp-hero-head">
              <span className="webapp-pill-eyebrow">Widok klienta</span>
              <h1 className="webapp-h1">Moje zamówienia</h1>
              <p className="webapp-subtitle">
                Masz dostęp wyłącznie do swoich zamówień oraz kodu odbioru na kampusie.
              </p>
            </div>

            <div className="webapp-orders-list">
              {orders.map((order) => (
                <article key={order.id} className="webapp-order-card">
                  <div className="webapp-order-card__head">
                    <span className="webapp-order-code">Kod odbioru: {order.pickupCode}</span>
                    <span className="webapp-status-pill">{order.status}</span>
                  </div>
                  <p className="webapp-dish-card__meta" style={{ margin: 0 }}>
                    {order.vendorName} · {order.createdAt}
                  </p>
                  <div>
                    {order.items.map((item) => (
                      <div key={item.name} className="webapp-cart__item-price">
                        {item.quantity} × {item.name} ({formatPln(item.unitPrice)})
                      </div>
                    ))}
                  </div>
                  <div className="webapp-dish-card__footer">
                    <span className="webapp-dish-card__meta" style={{ margin: 0 }}>
                      {order.pickupPoint} · {order.pickupTime}
                    </span>
                    <strong className="webapp-dish-card__price">{formatPln(order.total)}</strong>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === 'profile' && (
          <>
            <div className="webapp-hero-head">
              <span className="webapp-pill-eyebrow">Konto klienta</span>
              <h1 className="webapp-h1">Twój profil</h1>
              <p className="webapp-subtitle">Zarządzaj danymi i domyślnym punktem odbioru.</p>
            </div>

            <form
              className="webapp-profile-card"
              onSubmit={(e) => {
                e.preventDefault();
                setProfileSaved(true);
              }}
            >
              <div>
                <label htmlFor="client-name" className="webapp-field-label">
                  IMIĘ I NAZWISKO
                </label>
                <input
                  id="client-name"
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
                  type="email"
                  value={session.email}
                  onChange={(e) => {
                    updateSession({ email: e.target.value });
                    setProfileSaved(false);
                  }}
                  className="webapp-input"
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
                  className="webapp-select"
                >
                  {PICKUP_POINTS.map((point) => (
                    <option key={point} value={point}>
                      {point}
                    </option>
                  ))}
                </select>
              </div>
              {profileSaved && (
                <div className="webapp-alert" role="status">
                  Zapisano ustawienia konta klienta.
                </div>
              )}
              <button type="submit" className="webapp-primary-btn">
                Zapisz profil
              </button>
            </form>
          </>
        )}
      </main>

      <footer className="webapp-footer">
        <div className="webapp-footer__inner">
          <span className="blou-wordmark" style={{ fontSize: '28px' }} translate="no">
            Blou
          </span>
          <div className="webapp-footer__links">
            <a href={`${landingUrl}/#jak-to-dziala`}>Regulamin</a>
            <a href={`${landingUrl}/#lokalne-menu`}>Prywatność</a>
            <a href={`${landingUrl}/#kontakt`}>Kontakt</a>
          </div>
          <span className="webapp-footer__copy">© 2026 Blou</span>
        </div>
      </footer>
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
