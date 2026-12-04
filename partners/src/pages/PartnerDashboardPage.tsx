import { useMemo, useState, type FormEvent } from 'react';
import { AddProductModal } from '../components/AddProductModal';
import { type BatchStatus, usePartnerContext } from '../context/PartnerContext';
import { PartnerLoginPage } from './PartnerLoginPage';

type PartnerTab = 'overview' | 'products' | 'batches' | 'orders' | 'availability' | 'profile';

const SIDEBAR_TABS: { id: PartnerTab; label: string }[] = [
  { id: 'overview', label: 'Przegląd' },
  { id: 'products', label: 'Produkty' },
  { id: 'batches', label: 'Partie produkcyjne' },
  { id: 'orders', label: 'Zamówienia' },
  { id: 'availability', label: 'Dostępność' },
  { id: 'profile', label: 'Profil firmy' },
];

function formatPln(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} zł`;
}

export function PartnerDashboardPage() {
  const {
    isAuthenticated,
    logoutPartner,
    profile,
    updateProfile,
    products,
    addProduct,
    updateProductStock,
    batches,
    addBatch,
    cycleBatchStatus,
    orders,
    advanceOrderStatus,
  } = usePartnerContext();

  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [activeTab, setActiveTab] = useState<PartnerTab>('overview');
  const [batchFilter, setBatchFilter] = useState<'Wszystkie' | BatchStatus>('Wszystkie');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [batchDishName, setBatchDishName] = useState('Pierogi ruskie');
  const [batchPortions, setBatchPortions] = useState('20');
  const [batchTime, setBatchTime] = useState('14:00');
  const [profileSaved, setProfileSaved] = useState(false);

  const totalPortions = useMemo(
    () => batches.reduce((sum, item) => sum + item.portions, 0),
    [batches]
  );
  const lowStockProducts = useMemo(() => products.filter((p) => p.stock <= 2), [products]);
  const todayRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + order.total, 0) + 1090,
    [orders]
  );

  const filteredBatches = useMemo(() => {
    if (batchFilter === 'Wszystkie') return batches;
    return batches.filter((batch) => batch.status === batchFilter);
  }, [batches, batchFilter]);

  if (!isAuthenticated) {
    return <PartnerLoginPage />;
  }

  function handleAddBatch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const portions = Number(batchPortions);
    if (!batchDishName.trim() || Number.isNaN(portions) || portions <= 0) return;
    addBatch({ dishName: batchDishName, portions, dueTime: batchTime });
  }

  return (
    <div className="partners-shell">
      <header className="partners-header">
        <div className="partners-header__inner">
          <a href={landingUrl} className="partners-brand" aria-label="Blou strona główna">
            <span className="blou-wordmark" translate="no">
              Blou
            </span>
            <span className="partners-domain-badge">partners.blou.pl</span>
          </a>

          <span className="partners-header__center">
            Panel partnera · {profile.companyName}
          </span>

          <div className="partners-header__right">
            <button type="button" onClick={() => setActiveTab('profile')} className="partners-ghost-btn">
              Konto
            </button>
            <button type="button" onClick={logoutPartner} className="partners-ghost-btn">
              Wyloguj
            </button>
          </div>
        </div>
      </header>

      <div className="partners-workspace">
        <aside className="partners-sidebar" aria-label="Menu panelu partnera">
          <div>
            <p className="partners-sidebar__title">Panel partnera</p>
            <nav className="partners-sidebar__nav">
              {SIDEBAR_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`partners-sidebar__btn ${
                    activeTab === item.id ? 'partners-sidebar__btn--active' : ''
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="partners-sidebar__meta">
            <span>Dostęp: właściciel lokalu</span>
            <span className="partners-status-pill partners-status-pill--sand" style={{ alignSelf: 'flex-start' }}>
              Umowa zweryfikowana
            </span>
          </div>
        </aside>

        <main className="partners-content">
          {activeTab === 'overview' && (
            <>
              <div className="partners-content__head">
                <div>
                  <p className="partners-eyebrow">DZISIAJ · 4 GRUDNIA 2026</p>
                  <h1 className="partners-h1">Dzień dobry, {profile.companyName}</h1>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="partners-primary-btn"
                >
                  + Dodaj produkt
                </button>
              </div>

              <div className="partners-kpi-grid">
                <article className="partners-kpi-card partners-kpi-card--blush">
                  <span className="partners-kpi-label">Zamówienia dzisiaj</span>
                  <span className="partners-kpi-value">{21 + orders.length}</span>
                  <span className="partners-kpi-sub">8 czeka na odbiór</span>
                </article>
                <article className="partners-kpi-card partners-kpi-card--sand">
                  <span className="partners-kpi-label">Porcje w produkcji</span>
                  <span className="partners-kpi-value">{totalPortions}</span>
                  <span className="partners-kpi-sub">{batches.length} aktywne partie</span>
                </article>
                <article className="partners-kpi-card">
                  <span className="partners-kpi-label">Przychód dzisiaj</span>
                  <span className="partners-kpi-value">{todayRevenue} zł</span>
                  <span className="partners-kpi-sub">{orders.length} nowe w kolejce</span>
                </article>
                <article className="partners-kpi-card">
                  <span className="partners-kpi-label">Niska dostępność</span>
                  <span className="partners-kpi-value">{lowStockProducts.length}</span>
                  <span className="partners-kpi-sub">Uzupełnij ofertę</span>
                </article>
              </div>

              <div className="partners-card">
                <div className="partners-card__head">
                  <h2 className="partners-h2">Partie produkcyjne</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('batches')}
                    className="partners-ghost-btn"
                  >
                    Zarządzaj partiami →
                  </button>
                </div>

                <div className="partners-table-rows">
                  <div className="partners-row partners-row--header">
                    <span>DANIE / PARTIA</span>
                    <span>ILOŚĆ / TERMIN</span>
                    <span>STATUS</span>
                  </div>
                  {batches.map((batch) => (
                    <div key={batch.id} className="partners-row">
                      <strong>
                        {batch.dishName} · {batch.code}
                      </strong>
                      <span style={{ color: 'var(--blou-text-soft)', fontSize: '13.5px' }}>
                        {batch.portions} porcje · {batch.dueTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => cycleBatchStatus(batch.id)}
                        className={`partners-status-pill ${
                          batch.status === 'Gotowe'
                            ? 'partners-status-pill--sand'
                            : batch.status === 'W produkcji'
                              ? 'partners-status-pill--blush'
                              : ''
                        }`}
                      >
                        {batch.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="partners-banner">
                <strong style={{ fontSize: '16px', color: 'var(--blou-cream)' }}>
                  Wymaga uwagi ({lowStockProducts.length})
                </strong>
                {lowStockProducts.map((item) => (
                  <span key={item.id} style={{ fontSize: '13.5px', color: 'var(--blou-text-soft)' }}>
                    {item.name}: {item.stock === 0 ? 'brak dostępności' : `zostały ${item.stock} porcje`}.
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setActiveTab('availability')}
                  className="partners-primary-btn"
                  style={{ alignSelf: 'flex-start', marginTop: '6px' }}
                >
                  Zaktualizuj dostępność
                </button>
              </div>
            </>
          )}

          {activeTab === 'products' && (
            <>
              <div className="partners-content__head">
                <div>
                  <p className="partners-eyebrow">KATALOG LOKALU</p>
                  <h1 className="partners-h1">Moje produkty</h1>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="partners-primary-btn"
                >
                  + Dodaj produkt
                </button>
              </div>

              <div className="partners-products-grid">
                {products.map((product) => (
                  <article key={product.id} className="partners-product-card">
                    <div className="partners-card__head">
                      <strong>{product.name}</strong>
                      <span
                        className={`partners-status-pill ${
                          product.status === 'Aktywne' ? 'partners-status-pill--sand' : 'partners-status-pill--blush'
                        }`}
                      >
                        {product.status}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--blou-text-soft)' }}>
                      {product.description}
                    </p>
                    <p style={{ margin: 0, fontSize: '13px', fontVariantNumeric: 'tabular-nums' }}>
                      {formatPln(product.grossPrice)} (netto {formatPln(product.netPrice)}) ·{' '}
                      {product.stock} porcji · {product.pickupWindow}
                    </p>
                  </article>
                ))}
              </div>
            </>
          )}

          {activeTab === 'batches' && (
            <>
              <div className="partners-content__head">
                <div>
                  <p className="partners-eyebrow">KUCHNIA I WYDANIA</p>
                  <h1 className="partners-h1">Partie produkcyjne</h1>
                </div>
              </div>

              <div className="partners-card">
                <div className="partners-card__head">
                  <label htmlFor="batch-filter" className="partners-label">
                    FILTR PARTII
                  </label>
                  <select
                    id="batch-filter"
                    value={batchFilter}
                    onChange={(e) => setBatchFilter(e.target.value as 'Wszystkie' | BatchStatus)}
                    className="partners-select"
                    style={{ maxWidth: '280px' }}
                  >
                    <option value="Wszystkie">Dzisiaj · wszystkie statusy</option>
                    <option value="Zaplanowane">Zaplanowane</option>
                    <option value="W produkcji">W produkcji</option>
                    <option value="Gotowe">Gotowe</option>
                  </select>
                </div>

                <form onSubmit={handleAddBatch} className="partners-form-grid">
                  <div className="partners-field">
                    <label htmlFor="batch-dish" className="partners-label">
                      DANIE
                    </label>
                    <input
                      id="batch-dish"
                      value={batchDishName}
                      onChange={(e) => setBatchDishName(e.target.value)}
                      className="partners-input"
                    />
                  </div>
                  <div className="partners-field">
                    <label htmlFor="batch-qty" className="partners-label">
                      PORCJE I GODZINA
                    </label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        id="batch-qty"
                        type="number"
                        min={1}
                        value={batchPortions}
                        onChange={(e) => setBatchPortions(e.target.value)}
                        className="partners-input"
                      />
                      <input
                        aria-label="Godzina wydania partii"
                        value={batchTime}
                        onChange={(e) => setBatchTime(e.target.value)}
                        className="partners-input"
                      />
                    </div>
                  </div>
                  <div className="partners-field partners-field--full">
                    <button type="submit" className="partners-primary-btn" style={{ alignSelf: 'flex-start' }}>
                      + Dodaj partię
                    </button>
                  </div>
                </form>

                <div className="partners-table-rows">
                  {filteredBatches.map((batch) => (
                    <div key={batch.id} className="partners-row">
                      <strong>
                        {batch.dishName} · {batch.code}
                      </strong>
                      <span style={{ color: 'var(--blou-text-soft)', fontSize: '13.5px' }}>
                        {batch.portions} porcje · {batch.dueTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => cycleBatchStatus(batch.id)}
                        className="partners-status-pill"
                      >
                        {batch.status} ↻
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <>
              <div className="partners-content__head">
                <div>
                  <p className="partners-eyebrow">OBSŁUGA ZAMÓWIEŃ</p>
                  <h1 className="partners-h1">Zamówienia z kampusu</h1>
                </div>
              </div>

              <div className="partners-card">
                <div className="partners-table-rows">
                  {orders.map((order) => (
                    <div key={order.id} className="partners-row">
                      <div>
                        <strong>{order.orderCode}</strong>
                        <div style={{ fontSize: '13px', color: 'var(--blou-text-soft)' }}>
                          {order.itemsSummary}
                        </div>
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--blou-text-soft)' }}>
                        {order.campusTarget} · odbiór {order.pickupWindow} ({formatPln(order.total)})
                      </div>
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(order.id)}
                        className="partners-status-pill partners-status-pill--sand"
                      >
                        {order.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'availability' && (
            <>
              <div className="partners-content__head">
                <div>
                  <p className="partners-eyebrow">SYNCHRONIZACJA Z MENU KLIENTA</p>
                  <h1 className="partners-h1">Dostępność porcji</h1>
                </div>
              </div>

              <div className="partners-card">
                <p className="partners-lead">
                  Zmiana liczby porcji aktualizuje katalog klienta przez wspólne API. Tylko
                  uprawniony partner może edytować własne partie.
                </p>
                <div className="partners-table-rows">
                  {products.map((product) => (
                    <div key={product.id} className="partners-row">
                      <strong>{product.name}</strong>
                      <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                        Dostępne: <strong>{product.stock}</strong> porcji
                      </span>
                      <div className="partners-stock-controls">
                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock - 1)}
                          className="partners-ghost-btn"
                        >
                          −1
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock + 1)}
                          className="partners-ghost-btn"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock + 10)}
                          className="partners-status-pill partners-status-pill--sand"
                        >
                          +10 porcji
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'profile' && (
            <>
              <div className="partners-content__head">
                <div>
                  <p className="partners-eyebrow">DANE PARTNERSKIE</p>
                  <h1 className="partners-h1">Profil firmy</h1>
                </div>
              </div>

              <form
                className="partners-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  setProfileSaved(true);
                }}
              >
                <div className="partners-form-grid">
                  <div className="partners-field">
                    <label htmlFor="prof-company" className="partners-label">
                      NAZWA FIRMY
                    </label>
                    <input
                      id="prof-company"
                      value={profile.companyName}
                      onChange={(e) => {
                        updateProfile({ companyName: e.target.value });
                        setProfileSaved(false);
                      }}
                      className="partners-input"
                    />
                  </div>
                  <div className="partners-field">
                    <label htmlFor="prof-nip" className="partners-label">
                      NIP
                    </label>
                    <input
                      id="prof-nip"
                      value={profile.nip}
                      onChange={(e) => {
                        updateProfile({ nip: e.target.value });
                        setProfileSaved(false);
                      }}
                      className="partners-input"
                    />
                  </div>
                  <div className="partners-field">
                    <label htmlFor="prof-address" className="partners-label">
                      ADRES ODBIORU
                    </label>
                    <input
                      id="prof-address"
                      value={profile.pickupAddress}
                      onChange={(e) => {
                        updateProfile({ pickupAddress: e.target.value });
                        setProfileSaved(false);
                      }}
                      className="partners-input"
                    />
                  </div>
                  <div className="partners-field">
                    <label htmlFor="prof-email" className="partners-label">
                      KONTAKT
                    </label>
                    <input
                      id="prof-email"
                      value={profile.contactEmail}
                      onChange={(e) => {
                        updateProfile({ contactEmail: e.target.value });
                        setProfileSaved(false);
                      }}
                      className="partners-input"
                    />
                  </div>
                </div>

                {profileSaved && (
                  <div className="partners-banner partners-banner--gold" role="status">
                    Zapisano profil firmy partnerskiej.
                  </div>
                )}

                <button type="submit" className="partners-primary-btn" style={{ alignSelf: 'flex-start' }}>
                  Zapisz profil
                </button>
              </form>
            </>
          )}
        </main>
      </div>

      <footer className="partners-footer">
        <div className="partners-footer__inner">
          <span className="blou-wordmark" style={{ fontSize: '28px' }} translate="no">
            Blou
          </span>
          <span>Regulamin · Prywatność · Kontakt</span>
          <span>© 2026 Blou</span>
        </div>
      </footer>

      <AddProductModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmitProduct={addProduct}
      />
    </div>
  );
}
