import { useMemo, useState, type FormEvent } from 'react';
import { AddProductModal } from '../components/AddProductModal';
import {
  type BatchStatus,
  type CalendarEventKind,
  type CourierStatus,
  usePartnerContext,
} from '../context/partnerContextCore';
import { PartnerLoginPage } from './PartnerLoginPage';

type PartnerTab =
  | 'overview'
  | 'products'
  | 'batches'
  | 'availability'
  | 'couriers'
  | 'calendar'
  | 'orders'
  | 'profile';

const SIDEBAR_TABS: { id: PartnerTab; num: string; label: string }[] = [
  { id: 'overview', num: '01', label: 'Przegląd' },
  { id: 'products', num: '02', label: 'Produkty' },
  { id: 'batches', num: '03', label: 'Partie produkcyjne' },
  { id: 'availability', num: '04', label: 'Dostępność' },
  { id: 'couriers', num: '05', label: 'Dostawcy' },
  { id: 'calendar', num: '06', label: 'Kalendarz' },
  { id: 'orders', num: '07', label: 'Zamówienia' },
  { id: 'profile', num: '08', label: 'Profil firmy' },
];

const POLISH_MONTHS = [
  'Styczeń',
  'Luty',
  'Marzec',
  'Kwiecień',
  'Maj',
  'Czerwiec',
  'Lipiec',
  'Sierpień',
  'Wrzesień',
  'Październik',
  'Listopad',
  'Grudzień',
];

const POLISH_MONTHS_GENITIVE = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

const WEEKDAY_SHORT = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd'];

const TODAY_KEY = '2026-12-08';

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function formatPolishMonthYear(year: number, monthIndex: number): string {
  return `${POLISH_MONTHS[monthIndex] ?? ''} ${year}`;
}

function formatPolishFullDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  return `${d} ${POLISH_MONTHS_GENITIVE[m - 1] ?? ''} ${y}`;
}

interface CalendarDayCell {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
}

function buildCalendarCells(year: number, monthIndex: number): CalendarDayCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const leadingCount = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  const cells: CalendarDayCell[] = [];

  for (let i = leadingCount - 1; i >= 0; i -= 1) {
    const day = prevMonthDays - i;
    const prevDate = new Date(year, monthIndex - 1, day);
    cells.push({
      dateKey: toDateKey(prevDate.getFullYear(), prevDate.getMonth(), day),
      dayNumber: day,
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      dateKey: toDateKey(year, monthIndex, day),
      dayNumber: day,
      isCurrentMonth: true,
    });
  }

  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    const nextDate = new Date(year, monthIndex + 1, nextDay);
    cells.push({
      dateKey: toDateKey(nextDate.getFullYear(), nextDate.getMonth(), nextDay),
      dayNumber: nextDay,
      isCurrentMonth: false,
    });
    nextDay += 1;
  }

  return cells;
}

function getCourierStatusBadgeClass(status: CourierStatus): string {
  if (status === 'W trasie') return 'partners-status-pill partners-status-pill--yellow';
  if (status === 'Dostępny') return 'partners-status-pill partners-status-pill--ready';
  if (status === 'Oczekuje na odbiór') return 'partners-status-pill partners-status-pill--silver';
  return 'partners-status-pill partners-status-pill--danger';
}

function getCalendarEventDotClass(kind: CalendarEventKind): string {
  if (kind === 'Produkcja') return 'partners-cal-dot partners-cal-dot--prod';
  if (kind === 'Dostawa grupowa') return 'partners-cal-dot partners-cal-dot--group';
  return 'partners-cal-dot partners-cal-dot--pickup';
}

function formatPln(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} zł`;
}

function formatWholePln(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} zł`;
}

function formatBatchCountLabel(count: number): string {
  if (count === 1) return '1 partia';
  if (count >= 2 && count <= 4) return `${count} partie`;
  return `${count} partii`;
}

function formatStockHint(stock: number): string {
  if (stock === 0) return 'Brak dostępności.';
  if (stock === 1) return 'Została 1 porcja.';
  if (stock >= 2 && stock <= 4) return `Zostały ${stock} porcje.`;
  return `Dostępne ${stock} porcji.`;
}

function getBatchStatusBadgeClass(status: BatchStatus): string {
  if (status === 'W produkcji') return 'partners-status-pill partners-status-pill--yellow';
  if (status === 'Gotowe') return 'partners-status-pill partners-status-pill--ready';
  return 'partners-status-pill partners-status-pill--silver';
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
    couriers,
    cycleCourierStatus,
    calendarEvents,
    addCalendarEvent,
  } = usePartnerContext();

  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [activeTab, setActiveTab] = useState<PartnerTab>('overview');
  const [batchFilter, setBatchFilter] = useState<'Wszystkie' | BatchStatus>('Wszystkie');
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isQuickBatchOpen, setIsQuickBatchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const [batchDishName, setBatchDishName] = useState('Pierogi ruskie');
  const [batchPortions, setBatchPortions] = useState('20');
  const [batchTime, setBatchTime] = useState('14:00');
  const [profileSaved, setProfileSaved] = useState(false);

  const [courierFilter, setCourierFilter] = useState<'Wszystkie' | CourierStatus>('Wszystkie');
  const [selectedCourierId, setSelectedCourierId] = useState<string>('cr-1');

  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>({
    year: 2026,
    month: 11,
  });
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_KEY);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('12:30');
  const [eventLocation, setEventLocation] = useState('Kampus Główny');
  const [eventKind, setEventKind] = useState<CalendarEventKind>('Odbiór kurierski');

  const totalPortions = useMemo(
    () => batches.reduce((sum, item) => sum + item.portions, 0),
    [batches]
  );

  const lowStockProducts = useMemo(() => products.filter((p) => p.stock <= 2), [products]);

  const todayOrdersCount = orders.length + 21;
  const awaitingPickupCount = useMemo(
    () => orders.filter((order) => order.status !== 'Wydane kurierowi').length + 6,
    [orders]
  );

  const todayRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + order.total, 0) + 1110,
    [orders]
  );

  const filteredBatches = useMemo(() => {
    if (batchFilter === 'Wszystkie') return batches;
    return batches.filter((batch) => batch.status === batchFilter);
  }, [batches, batchFilter]);

  const filteredCouriers = useMemo(() => {
    if (courierFilter === 'Wszystkie') return couriers;
    return couriers.filter((courier) => courier.status === courierFilter);
  }, [couriers, courierFilter]);

  const selectedCourier = useMemo(
    () => couriers.find((c) => c.id === selectedCourierId) ?? couriers[0],
    [couriers, selectedCourierId]
  );

  const inRouteCount = useMemo(
    () => couriers.filter((c) => c.status === 'W trasie').length,
    [couriers]
  );

  const readyOrPickupCount = useMemo(
    () => couriers.filter((c) => c.status === 'Dostępny' || c.status === 'Oczekuje na odbiór').length,
    [couriers]
  );

  const totalCourierDeliveries = useMemo(
    () => couriers.reduce((sum, c) => sum + c.deliveriesToday, 0),
    [couriers]
  );

  const calendarCells = useMemo(
    () => buildCalendarCells(calendarMonth.year, calendarMonth.month),
    [calendarMonth.year, calendarMonth.month]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, typeof calendarEvents>();
    for (const ev of calendarEvents) {
      const existing = map.get(ev.date);
      if (existing) {
        existing.push(ev);
      } else {
        map.set(ev.date, [ev]);
      }
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.time.localeCompare(b.time));
    }
    return map;
  }, [calendarEvents]);

  const selectedDayEvents = useMemo(
    () => eventsByDate.get(selectedDate) ?? [],
    [eventsByDate, selectedDate]
  );

  if (!isAuthenticated) {
    return <PartnerLoginPage />;
  }

  function handleAddBatch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const portions = Number(batchPortions);
    if (!batchDishName.trim() || Number.isNaN(portions) || portions <= 0) return;
    addBatch({ dishName: batchDishName.trim(), portions, dueTime: batchTime });
    setIsQuickBatchOpen(false);
  }

  function handleAddEvent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    addCalendarEvent({
      date: selectedDate,
      time: eventTime.trim() || '12:30',
      title: eventTitle.trim(),
      location: eventLocation.trim() || 'Kampus Główny',
      kind: eventKind,
    });
    setEventTitle('');
    setIsAddEventOpen(false);
  }

  function handleShiftMonth(delta: number) {
    setCalendarMonth((prev) => {
      const shifted = new Date(prev.year, prev.month + delta, 1);
      return { year: shifted.getFullYear(), month: shifted.getMonth() };
    });
  }

  function handleJumpToday() {
    setCalendarMonth({ year: 2026, month: 11 });
    setSelectedDate(TODAY_KEY);
  }

  function handleSaveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileSaved(true);
  }

  return (
    <div className="partners-app-layout">
      <aside className="partners-rail" aria-label="Menu panelu partnera">
        <div className="partners-rail__top">
          <a href={landingUrl} className="partners-rail__brand" aria-label="Blou strona główna">
            <span className="blou-wordmark partners-rail__wordmark" translate="no">
              Blou
            </span>
          </a>
          <p className="partners-rail__section">Produkcja restauracji</p>

          <nav className="partners-rail__nav" aria-label="Nawigacja główna">
            {SIDEBAR_TABS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`partners-rail__link ${isActive ? 'partners-rail__link--active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="partners-rail__num">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="partners-rail__footer">
          <span className="partners-rail__badge">partners.blou.pl</span>
          <span className="partners-rail__contract">{profile.contractNote}</span>
        </div>
      </aside>

      <div className="partners-workspace-col">
        <header className="partners-topbar">
          <div className="partners-topbar__left">
            <span className="partners-topbar__restaurant">{profile.companyName}</span>
          </div>

          <div className="partners-topbar__right">
            <button
              type="button"
              onClick={() => setHelpOpen((prev) => !prev)}
              className="partners-topbar__action"
              aria-expanded={helpOpen}
            >
              Pomoc
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="partners-topbar__action"
            >
              Konto
            </button>
            <button type="button" onClick={logoutPartner} className="partners-topbar__action">
              Wyloguj
            </button>
          </div>
        </header>

        {helpOpen && (
          <div className="partners-help-strip" role="status">
            <span>
              Wsparcie operacyjne partnerów Blou: <strong>partnerzy@blou.pl</strong> · Telefon dyspozytorski: +48 22 400 88 10
            </span>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="partners-help-strip__close"
            >
              Zamknij
            </button>
          </div>
        )}

        <main className="partners-content">
          {activeTab === 'overview' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">PRZEGLĄD RESTAURACJI</p>
                  <h1 className="partners-greeting">Dzień dobry, {profile.companyName}</h1>
                  <p className="partners-subline">Dzisiaj · 4 grudnia 2026 · dane przykładowe</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsQuickBatchOpen((prev) => !prev)}
                  className="partners-yellow-cta"
                >
                  + Dodaj partię
                </button>
              </div>

              {isQuickBatchOpen && (
                <section className="partners-quick-batch-panel" aria-label="Szybkie dodawanie partii">
                  <div className="partners-quick-batch-panel__head">
                    <div>
                      <h2 className="partners-card__title">Nowa partia produkcyjna</h2>
                      <p className="partners-muted-sm">Dodaj partię bezpośrednio do dzisiejszego harmonogramu kuchni.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsQuickBatchOpen(false)}
                      className="partners-silver-btn"
                    >
                      Anuluj
                    </button>
                  </div>

                  <form onSubmit={handleAddBatch} className="partners-batch-inline-form">
                    <div className="partners-field">
                      <label htmlFor="quick-batch-dish" className="partners-label">
                        DANIE
                      </label>
                      <input
                        id="quick-batch-dish"
                        value={batchDishName}
                        onChange={(e) => setBatchDishName(e.target.value)}
                        className="partners-input"
                        required
                      />
                    </div>
                    <div className="partners-field">
                      <label htmlFor="quick-batch-portions" className="partners-label">
                        LICZBA PORCJI
                      </label>
                      <input
                        id="quick-batch-portions"
                        type="number"
                        min="1"
                        value={batchPortions}
                        onChange={(e) => setBatchPortions(e.target.value)}
                        className="partners-input"
                        required
                      />
                    </div>
                    <div className="partners-field">
                      <label htmlFor="quick-batch-time" className="partners-label">
                        GODZINA WYDANIA
                      </label>
                      <input
                        id="quick-batch-time"
                        type="time"
                        value={batchTime}
                        onChange={(e) => setBatchTime(e.target.value)}
                        className="partners-input"
                        required
                      />
                    </div>
                    <button type="submit" className="partners-yellow-cta">
                      Zapisz partię
                    </button>
                  </form>
                </section>
              )}

              <section className="partners-kpi-grid" aria-label="Kluczowe wskaźniki">
                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">Zamówienia dzisiaj</p>
                  <p className="partners-kpi-card__value">{todayOrdersCount}</p>
                  <p className="partners-kpi-card__sub">{awaitingPickupCount} czeka na odbiór</p>
                </article>

                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">Porcje w produkcji</p>
                  <p className="partners-kpi-card__value">{totalPortions}</p>
                  <p className="partners-kpi-card__sub">{formatBatchCountLabel(batches.length).replace('partie', 'aktywne partie').replace('partia', 'aktywna partia').replace('partii', 'aktywnych partii')}</p>
                </article>

                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">Przychód dzisiaj</p>
                  <p className="partners-kpi-card__value">{formatWholePln(todayRevenue)}</p>
                  <p className="partners-kpi-card__sub">{todayOrdersCount} zamówienia</p>
                </article>

                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">Niska dostępność</p>
                  <p className="partners-kpi-card__value">{lowStockProducts.length}</p>
                  <p className="partners-kpi-card__sub">Uzupełnij ofertę</p>
                </article>
              </section>

              <div className="partners-overview-split">
                <section className="partners-surface-card" aria-label="Partie produkcyjne">
                  <div className="partners-surface-card__head">
                    <h2 className="partners-surface-card__title">Partie produkcyjne</h2>
                    <span className="partners-surface-card__count">{formatBatchCountLabel(filteredBatches.length)}</span>
                  </div>

                  <div className="partners-select-wrap">
                    <select
                      aria-label="Filtruj partie produkcyjne po statusie"
                      value={batchFilter}
                      onChange={(e) => setBatchFilter(e.target.value as 'Wszystkie' | BatchStatus)}
                      className="partners-filter-select"
                    >
                      <option value="Wszystkie">Dzisiaj · wszystkie statusy</option>
                      <option value="W produkcji">Status · W produkcji</option>
                      <option value="Gotowe">Status · Gotowe</option>
                      <option value="Zaplanowane">Status · Zaplanowane</option>
                    </select>
                  </div>

                  <div className="partners-table-header" aria-hidden="true">
                    <span>DANIE / PARTIA</span>
                    <span>ILOŚĆ / TERMIN</span>
                    <span className="partners-table-header__right">STATUS</span>
                  </div>

                  <div className="partners-batch-list">
                    {filteredBatches.map((batch) => (
                      <div key={batch.id} className="partners-batch-row">
                        <div className="partners-batch-row__name">
                          <strong>{batch.dishName}</strong>
                          <span className="partners-batch-row__sep"> · </span>
                          <span className="partners-batch-row__code">#{batch.code}</span>
                        </div>

                        <div className="partners-batch-row__meta">
                          {batch.portions} porcje · {batch.dueTime}
                        </div>

                        <div className="partners-batch-row__status">
                          <button
                            type="button"
                            onClick={() => cycleBatchStatus(batch.id)}
                            className={getBatchStatusBadgeClass(batch.status)}
                            title="Kliknij, aby zmienić status partii"
                          >
                            {batch.status}
                          </button>
                        </div>
                      </div>
                    ))}
                    {filteredBatches.length === 0 && (
                      <p className="partners-empty-text">Brak partii dla wybranego filtra.</p>
                    )}
                  </div>

                  <div className="partners-surface-card__footer">
                    <button
                      type="button"
                      onClick={() => setActiveTab('batches')}
                      className="partners-inline-link"
                    >
                      Pokaż wszystkie partie →
                    </button>
                  </div>
                </section>

                <aside className="partners-attention-card" aria-label="Wymaga Twojej uwagi">
                  <div>
                    <h2 className="partners-attention-card__title">
                      Wymaga
                      <br />
                      Twojej uwagi
                    </h2>

                    <div className="partners-attention-list">
                      {lowStockProducts.length > 0 ? (
                        lowStockProducts.map((item) => (
                          <div key={item.id} className="partners-attention-item">
                            <p className="partners-attention-item__name">{item.name}</p>
                            <p className="partners-attention-item__hint">{formatStockHint(item.stock)}</p>
                          </div>
                        ))
                      ) : (
                        <div className="partners-attention-item">
                          <p className="partners-attention-item__name">Wszystkie dania dostępne</p>
                          <p className="partners-attention-item__hint">Stany magazynowe są uzupełnione.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('availability')}
                    className="partners-attention-cta"
                  >
                    Zaktualizuj ofertę →
                  </button>
                </aside>
              </div>
            </>
          )}

          {activeTab === 'products' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">KATALOG DAŃ</p>
                  <h1 className="partners-greeting">Produkty restauracji</h1>
                  <p className="partners-subline">Zarządzaj menu widocznym dla studentów w aplikacji Blou.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(true)}
                  className="partners-yellow-cta"
                >
                  + Dodaj produkt
                </button>
              </div>

              <section className="partners-surface-card">
                <div className="partners-surface-card__head">
                  <h2 className="partners-surface-card__title">Lista dań</h2>
                  <span className="partners-surface-card__count">{products.length} pozycji</span>
                </div>

                <div className="partners-table-wrap">
                  <table className="partners-table">
                    <thead>
                      <tr>
                        <th>DANIE</th>
                        <th>KATEGORIA</th>
                        <th>CENA NETTO</th>
                        <th>CENA BRUTTO</th>
                        <th>PORCJE</th>
                        <th>OKNO ODBIORU</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <div className="partners-cell-strong">{product.name}</div>
                            <div className="partners-muted-sm">{product.description}</div>
                          </td>
                          <td>{product.category}</td>
                          <td className="partners-num">{formatPln(product.netPrice)}</td>
                          <td className="partners-num">{formatPln(product.grossPrice)}</td>
                          <td className="partners-num">{product.stock} szt.</td>
                          <td>{product.pickupWindow}</td>
                          <td>
                            <span
                              className={
                                product.stock === 0
                                  ? 'partners-status-pill partners-status-pill--danger'
                                  : product.stock <= 2
                                    ? 'partners-status-pill partners-status-pill--yellow'
                                    : 'partners-status-pill partners-status-pill--ready'
                              }
                            >
                              {product.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'batches' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">KUCHNIA I WYDANIE</p>
                  <h1 className="partners-greeting">Partie produkcyjne</h1>
                  <p className="partners-subline">Planuj wypieki i porcje na kolejne okna wydań kurierskich.</p>
                </div>
              </div>

              <section className="partners-surface-card" style={{ marginBottom: '22px' }}>
                <div className="partners-surface-card__head">
                  <h2 className="partners-surface-card__title">Dodaj nową partię</h2>
                </div>

                <form onSubmit={handleAddBatch} className="partners-batch-inline-form">
                  <div className="partners-field">
                    <label htmlFor="tab-batch-dish" className="partners-label">
                      DANIE
                    </label>
                    <input
                      id="tab-batch-dish"
                      value={batchDishName}
                      onChange={(e) => setBatchDishName(e.target.value)}
                      className="partners-input"
                      required
                    />
                  </div>
                  <div className="partners-field">
                    <label htmlFor="tab-batch-portions" className="partners-label">
                      PORCJE
                    </label>
                    <input
                      id="tab-batch-portions"
                      type="number"
                      min="1"
                      value={batchPortions}
                      onChange={(e) => setBatchPortions(e.target.value)}
                      className="partners-input"
                      required
                    />
                  </div>
                  <div className="partners-field">
                    <label htmlFor="tab-batch-time" className="partners-label">
                      TERMIN GOTOWOŚCI
                    </label>
                    <input
                      id="tab-batch-time"
                      type="time"
                      value={batchTime}
                      onChange={(e) => setBatchTime(e.target.value)}
                      className="partners-input"
                      required
                    />
                  </div>
                  <button type="submit" className="partners-yellow-cta">
                    + Dodaj partię
                  </button>
                </form>
              </section>

              <section className="partners-surface-card">
                <div className="partners-surface-card__head">
                  <h2 className="partners-surface-card__title">Wszystkie partie</h2>
                  <span className="partners-surface-card__count">{formatBatchCountLabel(batches.length)}</span>
                </div>

                <div className="partners-batch-list">
                  {batches.map((batch) => (
                    <div key={batch.id} className="partners-batch-row">
                      <div className="partners-batch-row__name">
                        <strong>{batch.dishName}</strong>
                        <span className="partners-batch-row__sep"> · </span>
                        <span className="partners-batch-row__code">#{batch.code}</span>
                      </div>
                      <div className="partners-batch-row__meta">
                        {batch.portions} porcje · {batch.dueTime}
                      </div>
                      <div className="partners-batch-row__status">
                        <button
                          type="button"
                          onClick={() => cycleBatchStatus(batch.id)}
                          className={getBatchStatusBadgeClass(batch.status)}
                        >
                          {batch.status}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'availability' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">STANY MAGAZYNOWE</p>
                  <h1 className="partners-greeting">Dostępność produktów</h1>
                  <p className="partners-subline">Koryguj bieżącą liczbę porcji dostępnych dla kampusu.</p>
                </div>
              </div>

              <section className="partners-surface-card">
                <div className="partners-surface-card__head">
                  <h2 className="partners-surface-card__title">Bieżące porcje</h2>
                  <span className="partners-surface-card__count">{products.length} pozycji</span>
                </div>

                <div className="partners-availability-list">
                  {products.map((product) => (
                    <div key={product.id} className="partners-availability-row">
                      <div>
                        <div className="partners-cell-strong">{product.name}</div>
                        <div className="partners-muted-sm">
                          {product.category} · {product.pickupWindow} · {formatPln(product.grossPrice)}
                        </div>
                      </div>

                      <div className="partners-availability-controls">
                        <span
                          className={
                            product.stock === 0
                              ? 'partners-status-pill partners-status-pill--danger'
                              : product.stock <= 2
                                ? 'partners-status-pill partners-status-pill--yellow'
                                : 'partners-status-pill partners-status-pill--ready'
                          }
                        >
                          {product.stock} szt.
                        </span>

                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock - 1)}
                          className="partners-silver-btn"
                          aria-label={`Zmniejsz dostępność ${product.name}`}
                        >
                          −1
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock + 1)}
                          className="partners-silver-btn"
                          aria-label={`Zwiększ dostępność ${product.name}`}
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock + 10)}
                          className="partners-yellow-cta partners-yellow-cta--sm"
                        >
                          +10 porcji
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'couriers' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">LOGISTYKA I DOWÓZ</p>
                  <h1 className="partners-greeting">Dostawcy na zmianie</h1>
                  <p className="partners-subline">
                    {couriers.length} kurierów realizujących odbiory z {profile.companyName} bezpośrednio na kampusy.
                  </p>
                </div>

                <div className="partners-filter-pills" role="group" aria-label="Filtruj kurierów po statusie">
                  {(['Wszystkie', 'W trasie', 'Oczekuje na odbiór', 'Dostępny', 'Przerwa'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setCourierFilter(status)}
                      aria-pressed={courierFilter === status}
                      className={`partners-filter-chip ${courierFilter === status ? 'partners-filter-chip--active' : ''}`}
                    >
                      {status === 'Wszystkie' ? 'Wszyscy (5)' : status}
                    </button>
                  ))}
                </div>
              </div>

              <section className="partners-kpi-grid" aria-label="Statystyki dostawców">
                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">Aktywni dostawcy</p>
                  <p className="partners-kpi-card__value">{couriers.length}</p>
                  <p className="partners-kpi-card__sub">Przypisani do lokalu</p>
                </article>

                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">W trasie teraz</p>
                  <p className="partners-kpi-card__value">{inRouteCount}</p>
                  <p className="partners-kpi-card__sub">Dostawy na kampusy</p>
                </article>

                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">Gotowi / odbiór</p>
                  <p className="partners-kpi-card__value">{readyOrPickupCount}</p>
                  <p className="partners-kpi-card__sub">Czekają przy okienku</p>
                </article>

                <article className="partners-kpi-card">
                  <p className="partners-kpi-card__label">Zrealizowane dostawy</p>
                  <p className="partners-kpi-card__value">{totalCourierDeliveries}</p>
                  <p className="partners-kpi-card__sub">Dzisiaj łącznie</p>
                </article>
              </section>

              <div className="partners-overview-split">
                <section className="partners-surface-card" aria-label="Lista pięciu dostawców">
                  <div className="partners-surface-card__head">
                    <h2 className="partners-surface-card__title">Pięciu dostawców</h2>
                    <span className="partners-surface-card__count">
                      {filteredCouriers.length} / {couriers.length} osób
                    </span>
                  </div>

                  <div className="partners-courier-list">
                    {filteredCouriers.map((courier) => {
                      const isSelected = selectedCourier?.id === courier.id;
                      return (
                        <div
                          key={courier.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedCourierId(courier.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedCourierId(courier.id);
                            }
                          }}
                          className={`partners-courier-row ${isSelected ? 'partners-courier-row--selected' : ''}`}
                          aria-pressed={isSelected}
                        >
                          <div className="partners-courier-main">
                            <span className="partners-courier-avatar" aria-hidden="true">
                              {courier.initials}
                            </span>
                            <div>
                              <div className="partners-cell-strong">{courier.name}</div>
                              <div className="partners-muted-sm">
                                {courier.vehicle} · {courier.currentZone}
                              </div>
                            </div>
                          </div>

                          <div className="partners-courier-meta">
                            <span className="partners-num">
                              <strong>{courier.assignedOrder}</strong> · ETA {courier.eta}
                            </span>
                            <span className="partners-muted-sm">
                              {courier.deliveriesToday} kursów · ★ {courier.rating.toFixed(1)}
                            </span>
                          </div>

                          <div className="partners-batch-row__status">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                cycleCourierStatus(courier.id);
                              }}
                              className={getCourierStatusBadgeClass(courier.status)}
                              title="Kliknij, aby zmienić status kuriera"
                            >
                              {courier.status}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {filteredCouriers.length === 0 && (
                      <p className="partners-empty-text">Brak dostawców o wybranym statusie.</p>
                    )}
                  </div>
                </section>

                {selectedCourier && (
                  <aside className="partners-attention-card" aria-label="Szczegóły wybranego dostawcy">
                    <div>
                      <p className="partners-rail__badge" style={{ marginBottom: '12px' }}>
                        KARTA KURIERA
                      </p>

                      <div className="partners-detail-head">
                        <span className="partners-courier-avatar partners-courier-avatar--dark" aria-hidden="true">
                          {selectedCourier.initials}
                        </span>
                        <div>
                          <h2 className="partners-detail-name">{selectedCourier.name}</h2>
                          <p className="partners-attention-item__hint">{selectedCourier.vehicle}</p>
                        </div>
                      </div>

                      <dl className="partners-detail-kv">
                        <div>
                          <dt>Status</dt>
                          <dd>{selectedCourier.status}</dd>
                        </div>
                        <div>
                          <dt>Strefa docelowa</dt>
                          <dd>{selectedCourier.currentZone}</dd>
                        </div>
                        <div>
                          <dt>Zamówienie</dt>
                          <dd>{selectedCourier.assignedOrder}</dd>
                        </div>
                        <div>
                          <dt>Planowane ETA</dt>
                          <dd className="partners-num">{selectedCourier.eta}</dd>
                        </div>
                        <div>
                          <dt>Dzisiaj dostarczono</dt>
                          <dd className="partners-num">{selectedCourier.deliveriesToday} zamówień</dd>
                        </div>
                        <div>
                          <dt>Ocena</dt>
                          <dd className="partners-num">★ {selectedCourier.rating.toFixed(1)}</dd>
                        </div>
                        <div>
                          <dt>Telefon</dt>
                          <dd className="partners-num">{selectedCourier.phone}</dd>
                        </div>
                      </dl>
                    </div>

                    <button
                      type="button"
                      onClick={() => cycleCourierStatus(selectedCourier.id)}
                      className="partners-attention-cta"
                    >
                      Zmień status kuriera →
                    </button>
                  </aside>
                )}
              </div>
            </>
          )}

          {activeTab === 'calendar' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">HARMONOGRAM I PLANOWANIE</p>
                  <h1 className="partners-greeting">Kalendarz produkcji i dostaw</h1>
                  <p className="partners-subline">
                    {formatPolishMonthYear(calendarMonth.year, calendarMonth.month)} · podgląd wypieków, odbiorów i dostaw grupowych.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddEventOpen((prev) => !prev)}
                  className="partners-yellow-cta"
                >
                  + Dodaj wpis
                </button>
              </div>

              {isAddEventOpen && (
                <section className="partners-quick-batch-panel" aria-label="Dodaj wydarzenie w kalendarzu">
                  <div className="partners-quick-batch-panel__head">
                    <div>
                      <h2 className="partners-card__title">
                        Nowy wpis na {formatPolishFullDate(selectedDate)}
                      </h2>
                      <p className="partners-muted-sm">
                        Zaplanuj produkcję partii, odbiór kuriera lub dostawę grupową.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddEventOpen(false)}
                      className="partners-silver-btn"
                    >
                      Anuluj
                    </button>
                  </div>

                  <form onSubmit={handleAddEvent} className="partners-event-inline-form">
                    <div className="partners-field">
                      <label htmlFor="cal-ev-title" className="partners-label">
                        TYTUŁ WYDARZENIA
                      </label>
                      <input
                        id="cal-ev-title"
                        placeholder="np. Odbiór popołudniowy DS Riviera…"
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                        className="partners-input"
                        required
                      />
                    </div>
                    <div className="partners-field">
                      <label htmlFor="cal-ev-time" className="partners-label">
                        GODZINA
                      </label>
                      <input
                        id="cal-ev-time"
                        type="time"
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        className="partners-input"
                        required
                      />
                    </div>
                    <div className="partners-field">
                      <label htmlFor="cal-ev-loc" className="partners-label">
                        MIEJSCE / KAMPUS
                      </label>
                      <input
                        id="cal-ev-loc"
                        value={eventLocation}
                        onChange={(e) => setEventLocation(e.target.value)}
                        className="partners-input"
                        required
                      />
                    </div>
                    <div className="partners-field">
                      <label htmlFor="cal-ev-kind" className="partners-label">
                        TYP
                      </label>
                      <select
                        id="cal-ev-kind"
                        value={eventKind}
                        onChange={(e) => setEventKind(e.target.value as CalendarEventKind)}
                        className="partners-select"
                      >
                        <option value="Odbiór kurierski">Odbiór kurierski</option>
                        <option value="Produkcja">Produkcja</option>
                        <option value="Dostawa grupowa">Dostawa grupowa</option>
                      </select>
                    </div>
                    <button type="submit" className="partners-yellow-cta">
                      Zapisz wpis
                    </button>
                  </form>
                </section>
              )}

              <div className="partners-overview-split">
                <section className="partners-surface-card" aria-label="Siatka miesiąca">
                  <div className="partners-cal-toolbar">
                    <div className="partners-cal-toolbar__title-group">
                      <h2 className="partners-surface-card__title">
                        {formatPolishMonthYear(calendarMonth.year, calendarMonth.month)}
                      </h2>
                      <div className="partners-cal-legend" aria-label="Legenda kalendarza">
                        <span>
                          <i className="partners-cal-dot partners-cal-dot--prod" aria-hidden="true" />
                          Produkcja
                        </span>
                        <span>
                          <i className="partners-cal-dot partners-cal-dot--pickup" aria-hidden="true" />
                          Odbiór kurierski
                        </span>
                        <span>
                          <i className="partners-cal-dot partners-cal-dot--group" aria-hidden="true" />
                          Dostawa grupowa
                        </span>
                      </div>
                    </div>

                    <div className="partners-cal-nav">
                      <button
                        type="button"
                        onClick={() => handleShiftMonth(-1)}
                        className="partners-silver-btn"
                        aria-label="Poprzedni miesiąc"
                      >
                        ←
                      </button>
                      <button type="button" onClick={handleJumpToday} className="partners-silver-btn">
                        Dzisiaj
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShiftMonth(1)}
                        className="partners-silver-btn"
                        aria-label="Następny miesiąc"
                      >
                        →
                      </button>
                    </div>
                  </div>

                  <div className="partners-cal-weekdays" aria-hidden="true">
                    {WEEKDAY_SHORT.map((dayLabel) => (
                      <div key={dayLabel} className="partners-cal-weekday">
                        {dayLabel}
                      </div>
                    ))}
                  </div>

                  <div className="partners-cal-grid">
                    {calendarCells.map((cell) => {
                      const dayEvents = eventsByDate.get(cell.dateKey) ?? [];
                      const isToday = cell.dateKey === TODAY_KEY;
                      const isSelected = cell.dateKey === selectedDate;
                      return (
                        <button
                          key={cell.dateKey}
                          type="button"
                          onClick={() => setSelectedDate(cell.dateKey)}
                          className={[
                            'partners-cal-day',
                            !cell.isCurrentMonth ? 'partners-cal-day--outside' : '',
                            isToday ? 'partners-cal-day--today' : '',
                            isSelected ? 'partners-cal-day--selected' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          aria-label={`${formatPolishFullDate(cell.dateKey)} (${dayEvents.length} wydarzeń)`}
                          aria-pressed={isSelected}
                        >
                          <div className="partners-cal-day__head">
                            <span className="partners-cal-day__num">{cell.dayNumber}</span>
                            {dayEvents.length > 0 && (
                              <span className="partners-cal-day__count">{dayEvents.length}</span>
                            )}
                          </div>

                          <div className="partners-cal-day__events">
                            {dayEvents.slice(0, 2).map((ev) => (
                              <span key={ev.id} className="partners-cal-chip">
                                <i className={getCalendarEventDotClass(ev.kind)} aria-hidden="true" />
                                <span className="partners-cal-chip__text">
                                  {ev.time} {ev.title}
                                </span>
                              </span>
                            ))}
                            {dayEvents.length > 2 && (
                              <span className="partners-cal-more">+{dayEvents.length - 2} więcej</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <aside className="partners-attention-card" aria-label="Agenda wybranego dnia">
                  <div>
                    <p className="partners-rail__badge" style={{ marginBottom: '10px' }}>
                      PLAN DNIA
                    </p>
                    <h2 className="partners-attention-card__title" style={{ fontSize: '28px', marginBottom: '20px' }}>
                      {formatPolishFullDate(selectedDate)}
                    </h2>

                    <div className="partners-agenda-list">
                      {selectedDayEvents.length > 0 ? (
                        selectedDayEvents.map((ev) => (
                          <div key={ev.id} className="partners-agenda-item">
                            <div className="partners-agenda-item__top">
                              <span className="partners-agenda-time">{ev.time}</span>
                              <span className="partners-agenda-kind">{ev.kind}</span>
                            </div>
                            <p className="partners-attention-item__name">{ev.title}</p>
                            <p className="partners-attention-item__hint">
                              {ev.location}
                              {ev.portions ? ` · ${ev.portions} porcji` : ''}
                              {ev.courierName ? ` · ${ev.courierName}` : ''}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="partners-agenda-item">
                          <p className="partners-attention-item__name">Brak zaplanowanych wpisów</p>
                          <p className="partners-attention-item__hint">
                            Wybierz przycisk poniżej, aby zaplanować produkcję lub odbiór na ten dzień.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAddEventOpen(true)}
                    className="partners-attention-cta"
                  >
                    + Zaplanuj na ten dzień
                  </button>
                </aside>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">ODBIORY KURIERSKIE</p>
                  <h1 className="partners-greeting">Zamówienia studenckie</h1>
                  <p className="partners-subline">Przekazuj spakowane zamówienia kurierom Blou.</p>
                </div>
              </div>

              <section className="partners-surface-card">
                <div className="partners-surface-card__head">
                  <h2 className="partners-surface-card__title">Aktywne zlecenia</h2>
                  <span className="partners-surface-card__count">{orders.length} zlecenia</span>
                </div>

                <div className="partners-table-wrap">
                  <table className="partners-table">
                    <thead>
                      <tr>
                        <th>KOD</th>
                        <th>ZAWARTOŚĆ</th>
                        <th>STREFY / KAMPUS</th>
                        <th>ODBIÓR</th>
                        <th>SUMA</th>
                        <th>STATUS</th>
                        <th>AKCJA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id}>
                          <td className="partners-cell-strong">{order.orderCode}</td>
                          <td>{order.itemsSummary}</td>
                          <td>{order.campusTarget}</td>
                          <td className="partners-num">{order.pickupWindow}</td>
                          <td className="partners-num">{formatPln(order.total)}</td>
                          <td>
                            <span
                              className={
                                order.status === 'Wydane kurierowi'
                                  ? 'partners-status-pill partners-status-pill--ready'
                                  : order.status === 'W przygotowaniu'
                                    ? 'partners-status-pill partners-status-pill--yellow'
                                    : 'partners-status-pill partners-status-pill--silver'
                              }
                            >
                              {order.status}
                            </span>
                          </td>
                          <td>
                            {order.status !== 'Wydane kurierowi' ? (
                              <button
                                type="button"
                                onClick={() => advanceOrderStatus(order.id)}
                                className="partners-yellow-cta partners-yellow-cta--sm"
                              >
                                {order.status === 'Nowe' ? 'Przygotuj' : 'Wydaj kurierowi'}
                              </button>
                            ) : (
                              <span className="partners-muted-sm">Zakończone</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'profile' && (
            <>
              <div className="partners-hero-row">
                <div>
                  <p className="partners-eyebrow">USTAWIENIA PARTNERA</p>
                  <h1 className="partners-greeting">Profil firmy</h1>
                  <p className="partners-subline">Dane lokalu, adres odbioru kurierów i informacje rozliczeniowe.</p>
                </div>
              </div>

              <section className="partners-surface-card">
                <form onSubmit={handleSaveProfile} className="partners-profile-form">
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
                        KONTAKT E-MAIL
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
                    <div className="partners-banner partners-banner--yellow" role="status">
                      Zapisano profil firmy partnerskiej.
                    </div>
                  )}

                  <div className="partners-profile-form__actions">
                    <button type="submit" className="partners-yellow-cta">
                      Zapisz profil
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}
        </main>
      </div>

      <AddProductModal
        open={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onSubmitProduct={addProduct}
      />
    </div>
  );
}
