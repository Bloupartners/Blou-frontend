import { useMemo, useState, type FormEvent } from 'react';
import { AddProductModal } from '../components/AddProductModal';
import { GrantDriverAccessModal } from '../components/GrantDriverAccessModal';
import { RemoveDriverRequestModal } from '../components/RemoveDriverRequestModal';
import { ThemePillToggle } from '../components/ThemePillToggle';
import {
  type BatchStatus,
  type CalendarEventKind,
  type CourierStatus,
  type PartnerCourier,
  type PartnerOrder,
  type ProductionBatch,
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

type BatchDateScope = 'today' | 'tomorrow';
type DotTone = 'amber' | 'green' | 'violet' | 'red' | 'muted';

const SIDEBAR_TABS: { id: PartnerTab; label: string }[] = [
  { id: 'overview', label: 'Przegląd' },
  { id: 'products', label: 'Produkty' },
  { id: 'batches', label: 'Partie produkcyjne' },
  { id: 'availability', label: 'Dostępność' },
  { id: 'couriers', label: 'Dostawcy' },
  { id: 'calendar', label: 'Kalendarz' },
  { id: 'orders', label: 'Zamówienia' },
  { id: 'profile', label: 'Profil firmy' },
];

const TAB_CONTEXT_TITLES: Record<PartnerTab, string> = {
  overview: 'Przegląd',
  products: 'Produkty',
  batches: 'Partie produkcyjne',
  availability: 'Dostępność',
  couriers: 'Dostawcy',
  calendar: 'Kalendarz',
  orders: 'Zamówienia',
  profile: 'Profil firmy',
};

const TOMORROW_BATCHES: ProductionBatch[] = [
  {
    id: 'tb-1',
    code: '#P044',
    dishName: 'Pierogi ruskie',
    portions: 30,
    dueTime: '11:30',
    status: 'Zaplanowane',
  },
  {
    id: 'tb-2',
    code: '#P045',
    dishName: 'Bowl warzywny',
    portions: 18,
    dueTime: '12:15',
    status: 'Zaplanowane',
  },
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

const PLN_DECIMAL = new Intl.NumberFormat('pl-PL', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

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

function getCourierTone(status: CourierStatus): DotTone {
  if (status === 'W trasie') return 'amber';
  if (status === 'Dostępny') return 'green';
  if (status === 'Oczekuje na odbiór') return 'violet';
  return 'red';
}

function getBatchTone(status: BatchStatus): DotTone {
  if (status === 'W produkcji') return 'amber';
  if (status === 'Gotowe') return 'green';
  return 'violet';
}

function getOrderTone(status: PartnerOrder['status']): DotTone {
  if (status === 'Wydane kurierowi') return 'green';
  if (status === 'W przygotowaniu') return 'amber';
  return 'violet';
}

function getCalendarEventDotClass(kind: CalendarEventKind): string {
  if (kind === 'Produkcja') return 'partners-cal-dot partners-cal-dot--prod';
  if (kind === 'Dostawa grupowa') return 'partners-cal-dot partners-cal-dot--group';
  return 'partners-cal-dot partners-cal-dot--pickup';
}

function formatPln(amount: number): string {
  return `${PLN_DECIMAL.format(amount)} zł`;
}

function formatWholePln(amount: number): string {
  const digits = Math.round(amount).toString();
  return `${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')} zł`;
}

function formatBatchCountLabel(count: number): string {
  if (count === 1) return '1 partia';
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} partie`;
  return `${count} partii`;
}

function formatPortionsLabel(count: number): string {
  if (count === 1) return '1 porcja';
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} porcje`;
  return `${count} porcji`;
}

function formatStockHint(stock: number): string {
  if (stock === 0) return 'Brak dostępności';
  if (stock === 1) return 'Została 1 porcja';
  if (stock >= 2 && stock <= 4) return `Zostały ${stock} porcje`;
  return `Dostępne ${stock} porcji`;
}

function StatusPill({
  label,
  tone,
  onClick,
  title,
}: {
  label: string;
  tone: DotTone;
  onClick?: () => void;
  title?: string;
}) {
  const inner = (
    <>
      <span className={`partners-status-dot partners-status-dot--${tone}`} aria-hidden="true" />
      <span>{label}</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="partners-status-pill partners-status-pill--interactive"
        title={title}
      >
        {inner}
      </button>
    );
  }

  return <span className="partners-status-pill">{inner}</span>;
}

function NavIcon({ id }: { id: PartnerTab }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: 'partners-rail__icon',
  };

  switch (id) {
    case 'overview':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'products':
      return (
        <svg {...common}>
          <path d="M4 11h16" />
          <path d="M5 11a7 7 0 0 1 14 0" />
          <path d="M3 14h18l-1.5 5a2 2 0 0 1-1.9 1.5H6.4A2 2 0 0 1 4.5 19Z" />
          <path d="M12 4V2" />
        </svg>
      );
    case 'batches':
      return (
        <svg {...common}>
          <path d="M12 3 3 7.5 12 12l9-4.5Z" />
          <path d="m3 12.5 9 4.5 9-4.5" />
          <path d="m3 17.5 9 4.5 9-4.5" />
        </svg>
      );
    case 'availability':
      return (
        <svg {...common}>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
          <circle cx="9" cy="6" r="2" fill="currentColor" stroke="none" />
          <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
          <circle cx="10" cy="18" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'couriers':
      return (
        <svg {...common}>
          <circle cx="6.5" cy="17.5" r="2.5" />
          <circle cx="17.5" cy="17.5" r="2.5" />
          <path d="M9 17.5h6" />
          <path d="M14 17.5V7h3l2 4h-2" />
          <path d="M6.5 15 9 9h4" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case 'orders':
      return (
        <svg {...common}>
          <path d="M6 4h12l1 16H5Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case 'profile':
      return (
        <svg {...common}>
          <path d="M3 10 12 3l9 7" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-6h4v6" />
        </svg>
      );
  }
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
    disableProduct,
    batches,
    addBatch,
    cycleBatchStatus,
    setBatchStatus,
    updateBatch,
    orders,
    advanceOrderStatus,
    couriers,
    cycleCourierStatus,
    grantCourierAccess,
    requestCourierRemoval,
    calendarEvents,
    addCalendarEvent,
  } = usePartnerContext();

  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [activeTab, setActiveTab] = useState<PartnerTab>('overview');
  const [batchDateScope, setBatchDateScope] = useState<BatchDateScope>('today');
  const [batchFilter, setBatchFilter] = useState<'Wszystkie' | BatchStatus>('Wszystkie');
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [editPortions, setEditPortions] = useState('');
  const [editTime, setEditTime] = useState('');
  const [detailsBatchId, setDetailsBatchId] = useState<string | null>(null);

  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isQuickBatchOpen, setIsQuickBatchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [batchDishName, setBatchDishName] = useState('Pierogi ruskie');
  const [batchPortions, setBatchPortions] = useState('20');
  const [batchTime, setBatchTime] = useState('14:00');
  const [profileSaved, setProfileSaved] = useState(false);

  const [courierFilter, setCourierFilter] = useState<'Wszystkie' | CourierStatus>('Wszystkie');
  const [selectedCourierId, setSelectedCourierId] = useState<string>('cr-1');
  const [grantModalOpen, setGrantModalOpen] = useState(false);
  const [grantTargetCourier, setGrantTargetCourier] = useState<PartnerCourier | null>(null);
  const [removeTargetCourier, setRemoveTargetCourier] = useState<PartnerCourier | null>(null);
  const [copiedCourierId, setCopiedCourierId] = useState<string | null>(null);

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

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.status !== 'Szkic' && p.stock <= 2),
    [products]
  );

  const todayOrdersCount = orders.length + 19;
  const activeOrdersList = useMemo(
    () =>
      [...orders]
        .filter((order) => order.status !== 'Wydane kurierowi')
        .sort((a, b) => a.pickupWindow.localeCompare(b.pickupWindow)),
    [orders]
  );
  const awaitingPickupCount = activeOrdersList.length + 4;

  const todayRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + order.total, 0) + 996,
    [orders]
  );

  const scopedBatches = batchDateScope === 'today' ? batches : TOMORROW_BATCHES;

  const batchStatusCounts = useMemo(() => {
    const counts = {
      Wszystkie: scopedBatches.length,
      'W produkcji': 0,
      Gotowe: 0,
      Zaplanowane: 0,
    };
    for (const batch of scopedBatches) {
      counts[batch.status] += 1;
    }
    return counts;
  }, [scopedBatches]);

  const filteredBatches = useMemo(() => {
    if (batchFilter === 'Wszystkie') return scopedBatches;
    return scopedBatches.filter((batch) => batch.status === batchFilter);
  }, [scopedBatches, batchFilter]);

  const notificationCount = lowStockProducts.length + activeOrdersList.filter((o) => o.status === 'Nowe').length;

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
    setBatchDateScope('today');
    setIsQuickBatchOpen(false);
  }

  function handleStartEditBatch(batch: ProductionBatch) {
    if (editingBatchId === batch.id) {
      setEditingBatchId(null);
      return;
    }
    setDetailsBatchId(null);
    setEditingBatchId(batch.id);
    setEditPortions(String(batch.portions));
    setEditTime(batch.dueTime);
  }

  function handleSaveEditBatch(e: FormEvent<HTMLFormElement>, batchId: string) {
    e.preventDefault();
    const nextPortions = Number(editPortions);
    if (Number.isNaN(nextPortions) || nextPortions <= 0) return;
    updateBatch(batchId, { portions: nextPortions, dueTime: editTime });
    setEditingBatchId(null);
  }

  function handleToggleDetails(batchId: string) {
    setEditingBatchId(null);
    setDetailsBatchId((prev) => (prev === batchId ? null : batchId));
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

  function handleNavigate(tab: PartnerTab) {
    setActiveTab(tab);
    setNotificationsOpen(false);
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
              const showOrdersBadge = item.id === 'orders' && awaitingPickupCount > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`partners-rail__link ${isActive ? 'partners-rail__link--active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <NavIcon id={item.id} />
                  <span className="partners-rail__label">{item.label}</span>
                  {showOrdersBadge && (
                    <span
                      className={`partners-rail__count ${isActive ? 'partners-rail__count--active' : ''}`}
                      aria-label={`${awaitingPickupCount} zamówień czeka na odbiór`}
                    >
                      {awaitingPickupCount}
                    </span>
                  )}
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
            <span className="partners-topbar__context">{TAB_CONTEXT_TITLES[activeTab]}</span>
            <span className="partners-topbar__sep" aria-hidden="true">·</span>
            <span className="partners-topbar__status">
              <span className="partners-status-dot partners-status-dot--green" aria-hidden="true" />
              Kuchnia czynna · 11:00–16:00
            </span>
          </div>

          <div className="partners-topbar__right">
            <ThemePillToggle />

            <div className="partners-notif-wrap">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                className="partners-notif-btn"
                aria-label={`Powiadomienia (${notificationCount})`}
                aria-expanded={notificationsOpen}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {notificationCount > 0 && (
                  <span className="partners-notif-badge" aria-hidden="true">
                    {notificationCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="partners-notif-popover" role="region" aria-label="Powiadomienia operacyjne">
                  <div className="partners-notif-popover__head">
                    <strong>Powiadomienia</strong>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="partners-row-action"
                    >
                      Zamknij
                    </button>
                  </div>

                  <div className="partners-notif-list">
                    {lowStockProducts.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavigate('availability')}
                        className="partners-notif-item"
                      >
                        <span className="partners-status-dot partners-status-dot--red" aria-hidden="true" />
                        <span>
                          <strong>{item.name}</strong> — {formatStockHint(item.stock).toLowerCase()}
                        </span>
                      </button>
                    ))}
                    {activeOrdersList
                      .filter((order) => order.status === 'Nowe')
                      .map((order) => (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => handleNavigate('orders')}
                          className="partners-notif-item"
                        >
                          <span className="partners-status-dot partners-status-dot--violet" aria-hidden="true" />
                          <span>
                            <strong>Nowe {order.orderCode}</strong> · odbiór {order.pickupWindow}
                          </span>
                        </button>
                      ))}
                    {notificationCount === 0 && (
                      <p className="partners-empty-text">Brak nowych powiadomień.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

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
              onClick={() => handleNavigate('profile')}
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
              className="partners-btn-secondary partners-btn-sm"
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
                  <p className="partners-subline">Piątek, 4 grudnia 2026 · Zmiana lunchowa</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsQuickBatchOpen((prev) => !prev)}
                  className="partners-btn-primary"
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
                      className="partners-btn-secondary partners-btn-sm"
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
                    <button type="submit" className="partners-btn-primary">
                      Zapisz partię
                    </button>
                  </form>
                </section>
              )}

              {/* Borderless Clickable KPI Strip */}
              <section className="partners-kpi-strip" aria-label="Kluczowe wskaźniki">
                <button
                  type="button"
                  onClick={() => handleNavigate('orders')}
                  className="partners-kpi-item"
                >
                  <span className="partners-kpi-card__label">Zamówienia dzisiaj</span>
                  <span className="partners-kpi-card__value">{todayOrdersCount}</span>
                  <span className="partners-kpi-alert partners-kpi-alert--urgent-teal">
                    <span className="partners-status-dot partners-status-dot--amber" aria-hidden="true" />
                    <strong>{awaitingPickupCount} czeka na odbiór</strong>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigate('batches')}
                  className="partners-kpi-item"
                >
                  <span className="partners-kpi-card__label">Porcje w produkcji</span>
                  <span className="partners-kpi-card__value">{totalPortions}</span>
                  <span className="partners-kpi-card__sub">
                    {formatBatchCountLabel(batches.length)
                      .replace('partie', 'aktywne partie')
                      .replace('partia', 'aktywna partia')
                      .replace('partii', 'aktywnych partii')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigate('orders')}
                  className="partners-kpi-item"
                >
                  <span className="partners-kpi-card__label">Przychód dzisiaj</span>
                  <span className="partners-kpi-card__value">{formatWholePln(todayRevenue)}</span>
                  <span className="partners-kpi-card__sub">{todayOrdersCount} zamówienia</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigate('availability')}
                  className={`partners-kpi-item ${lowStockProducts.length > 0 ? 'partners-kpi-item--warning' : ''}`}
                >
                  <span className="partners-kpi-card__label">Niska dostępność</span>
                  <span
                    className={`partners-kpi-card__value ${lowStockProducts.length > 0 ? 'partners-kpi-card__value--alert' : ''}`}
                  >
                    {lowStockProducts.length}
                  </span>
                  {lowStockProducts.length > 0 ? (
                    <span className="partners-kpi-alert partners-kpi-alert--danger">
                      <span className="partners-status-dot partners-status-dot--red" aria-hidden="true" />
                      <strong>Wymaga uzupełnienia →</strong>
                    </span>
                  ) : (
                    <span className="partners-kpi-card__sub">Wszystkie dania dostępne</span>
                  )}
                </button>
              </section>

              {/* Equal-Height Operational Grid */}
              <div className="partners-overview-split">
                <section className="partners-surface-card partners-surface-card--fill" aria-label="Partie produkcyjne">
                  <div className="partners-surface-card__head">
                    <div>
                      <h2 className="partners-surface-card__title">Partie produkcyjne</h2>
                      <p className="partners-muted-sm">
                        {formatBatchCountLabel(filteredBatches.length)} · zarządzaj gotowością dań na bieżąco
                      </p>
                    </div>

                    <div className="partners-segmented" role="group" aria-label="Wybierz dzień produkcji">
                      <button
                        type="button"
                        onClick={() => {
                          setBatchDateScope('today');
                          setBatchFilter('Wszystkie');
                          setEditingBatchId(null);
                          setDetailsBatchId(null);
                        }}
                        aria-pressed={batchDateScope === 'today'}
                        className={`partners-segmented__btn ${batchDateScope === 'today' ? 'partners-segmented__btn--active' : ''}`}
                      >
                        Dzisiaj · 4 gru
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBatchDateScope('tomorrow');
                          setBatchFilter('Wszystkie');
                          setEditingBatchId(null);
                          setDetailsBatchId(null);
                        }}
                        aria-pressed={batchDateScope === 'tomorrow'}
                        className={`partners-segmented__btn ${batchDateScope === 'tomorrow' ? 'partners-segmented__btn--active' : ''}`}
                      >
                        Jutro · 5 gru
                      </button>
                    </div>
                  </div>

                  {/* Separate Status Filter Chips */}
                  <div className="partners-filter-chips" role="tablist" aria-label="Filtruj partie po statusie">
                    {(['Wszystkie', 'W produkcji', 'Gotowe', 'Zaplanowane'] as const).map((status) => {
                      const active = batchFilter === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setBatchFilter(status)}
                          className={`partners-filter-chip ${active ? 'partners-filter-chip--active' : ''}`}
                        >
                          <span>{status}</span>
                          <span className="partners-filter-chip__count">{batchStatusCounts[status]}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="partners-table-header" aria-hidden="true">
                    <span>DANIE / PARTIA</span>
                    <span>ILOŚĆ / TERMIN</span>
                    <span>STATUS</span>
                    <span className="partners-table-header__right">AKCJE</span>
                  </div>

                  <div className="partners-batch-list">
                    {filteredBatches.map((batch) => {
                      const isToday = batchDateScope === 'today';
                      const isEditing = editingBatchId === batch.id;
                      const isDetailsOpen = detailsBatchId === batch.id;
                      return (
                        <div key={batch.id} className="partners-batch-item">
                          <div className="partners-batch-row">
                            <div className="partners-batch-row__name">
                              <strong>{batch.dishName}</strong>
                              <span className="partners-batch-row__sep"> · </span>
                              <span className="partners-batch-row__code">{batch.code}</span>
                            </div>

                            <div className="partners-batch-row__meta">
                              <span className="partners-num">{formatPortionsLabel(batch.portions)}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="partners-num partners-batch-row__time">{batch.dueTime}</span>
                            </div>

                            <div className="partners-batch-row__status-cell">
                              <StatusPill
                                label={batch.status}
                                tone={getBatchTone(batch.status)}
                                onClick={isToday ? () => cycleBatchStatus(batch.id) : undefined}
                                title={isToday ? 'Kliknij, aby zmienić status partii' : undefined}
                              />
                            </div>

                            <div className="partners-batch-row__actions">
                              {isToday && batch.status !== 'Gotowe' && (
                                <button
                                  type="button"
                                  onClick={() => setBatchStatus(batch.id, 'Gotowe')}
                                  className="partners-row-action partners-row-action--teal"
                                  title="Oznacz partię jako gotową"
                                >
                                  Gotowe
                                </button>
                              )}
                              {isToday && batch.status === 'Gotowe' && (
                                <button
                                  type="button"
                                  onClick={() => setBatchStatus(batch.id, 'W produkcji')}
                                  className="partners-row-action"
                                >
                                  Wznów
                                </button>
                              )}
                              {isToday && (
                                <button
                                  type="button"
                                  onClick={() => handleStartEditBatch(batch)}
                                  className="partners-row-action"
                                  aria-expanded={isEditing}
                                >
                                  {isEditing ? 'Zamknij' : 'Edytuj'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleToggleDetails(batch.id)}
                                className="partners-row-action"
                                aria-expanded={isDetailsOpen}
                              >
                                Szczegóły
                              </button>
                            </div>
                          </div>

                          {isEditing && isToday && (
                            <form
                              onSubmit={(e) => handleSaveEditBatch(e, batch.id)}
                              className="partners-inline-drawer"
                              aria-label={`Edycja partii ${batch.code}`}
                            >
                              <div className="partners-field">
                                <label htmlFor={`edit-portions-${batch.id}`} className="partners-label">
                                  Porcje
                                </label>
                                <input
                                  id={`edit-portions-${batch.id}`}
                                  type="number"
                                  min="1"
                                  value={editPortions}
                                  onChange={(e) => setEditPortions(e.target.value)}
                                  className="partners-input partners-input--sm"
                                  required
                                />
                              </div>
                              <div className="partners-field">
                                <label htmlFor={`edit-time-${batch.id}`} className="partners-label">
                                  Termin gotowości
                                </label>
                                <input
                                  id={`edit-time-${batch.id}`}
                                  type="time"
                                  value={editTime}
                                  onChange={(e) => setEditTime(e.target.value)}
                                  className="partners-input partners-input--sm"
                                  required
                                />
                              </div>
                              <div className="partners-inline-drawer__btns">
                                <button type="submit" className="partners-btn-primary partners-btn-sm">
                                  Zapisz
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingBatchId(null)}
                                  className="partners-btn-secondary partners-btn-sm"
                                >
                                  Anuluj
                                </button>
                              </div>
                            </form>
                          )}

                          {isDetailsOpen && (
                            <div className="partners-inline-drawer partners-inline-drawer--details">
                              <div>
                                <span className="partners-label">Kod partii</span>
                                <p className="partners-detail-inline-val partners-num">{batch.code}</p>
                              </div>
                              <div>
                                <span className="partners-label">Liczba porcji</span>
                                <p className="partners-detail-inline-val partners-num">
                                  {formatPortionsLabel(batch.portions)}
                                </p>
                              </div>
                              <div>
                                <span className="partners-label">Okno wydania</span>
                                <p className="partners-detail-inline-val partners-num">
                                  {batch.dueTime} · {isToday ? '4 grudnia' : '5 grudnia'}
                                </p>
                              </div>
                              <div>
                                <span className="partners-label">Status</span>
                                <p className="partners-detail-inline-val">{batch.status}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {filteredBatches.length === 0 && (
                      <p className="partners-empty-text">Brak partii dla wybranego statusu.</p>
                    )}
                  </div>

                  <div className="partners-surface-card__footer">
                    <button
                      type="button"
                      onClick={() => handleNavigate('batches')}
                      className="partners-inline-link"
                    >
                      Pokaż wszystkie partie →
                    </button>
                  </div>
                </section>

                {/* Right Column: Calm Light Attention Card + Next Pickups */}
                <div className="partners-overview-rail">
                  <aside
                    className={`partners-attention-card ${lowStockProducts.length > 0 ? 'partners-attention-card--urgent' : 'partners-attention-card--ok'}`}
                    aria-label="Wymaga Twojej uwagi"
                  >
                    <div className="partners-attention-card__head">
                      <span
                        className={`partners-status-dot ${lowStockProducts.length > 0 ? 'partners-status-dot--red' : 'partners-status-dot--green'}`}
                        aria-hidden="true"
                      />
                      <h2 className="partners-attention-card__title">Wymaga Twojej uwagi</h2>
                    </div>

                    <div className="partners-attention-list">
                      {lowStockProducts.length > 0 ? (
                        lowStockProducts.map((item) => (
                          <div key={item.id} className="partners-attention-item">
                            <div className="partners-attention-item__info">
                              <p className="partners-attention-item__name">{item.name}</p>
                              <p className="partners-attention-item__hint">
                                {formatStockHint(item.stock)} · {item.pickupWindow}
                              </p>
                            </div>
                            <div className="partners-attention-item__actions">
                              <button
                                type="button"
                                onClick={() => updateProductStock(item.id, item.stock + 10)}
                                className="partners-row-action partners-row-action--teal"
                              >
                                Uzupełnij (+10)
                              </button>
                              <button
                                type="button"
                                onClick={() => disableProduct(item.id)}
                                className="partners-row-action partners-row-action--danger"
                              >
                                Wyłącz z oferty
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="partners-attention-item">
                          <div className="partners-attention-item__info">
                            <p className="partners-attention-item__name">Wszystkie aktywne dania są dostępne</p>
                            <p className="partners-attention-item__hint">
                              Stany magazynowe na zmianę lunchową są uzupełnione.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleNavigate('availability')}
                      className="partners-btn-secondary partners-btn-full"
                    >
                      Zarządzaj dostępnością →
                    </button>
                  </aside>

                  <section className="partners-surface-card partners-pickups-card" aria-label="Najbliższe odbiory">
                    <div className="partners-surface-card__head">
                      <div>
                        <h2 className="partners-surface-card__title">Najbliższe odbiory</h2>
                        <p className="partners-muted-sm">
                          Kolejka wydań kurierskich na zmianę lunchową
                        </p>
                      </div>
                      <span className="partners-surface-card__count">
                        {activeOrdersList.length} aktywne
                      </span>
                    </div>

                    <div className="partners-pickups-list">
                      {activeOrdersList.slice(0, 4).map((order) => (
                        <div key={order.id} className="partners-pickup-row">
                          <div className="partners-pickup-row__time partners-num">
                            {order.pickupWindow}
                          </div>
                          <div className="partners-pickup-row__info">
                            <div className="partners-pickup-row__title">
                              <strong>{order.orderCode}</strong>
                              <span className="partners-batch-row__sep"> · </span>
                              <span className="partners-pickup-row__campus">{order.campusTarget}</span>
                            </div>
                            <p className="partners-muted-sm">{order.itemsSummary}</p>
                          </div>
                          <div className="partners-pickup-row__right">
                            <StatusPill label={order.status} tone={getOrderTone(order.status)} />
                            <button
                              type="button"
                              onClick={() => advanceOrderStatus(order.id)}
                              className="partners-row-action partners-row-action--teal"
                            >
                              {order.status === 'Nowe' ? 'Przygotuj' : 'Wydaj'}
                            </button>
                          </div>
                        </div>
                      ))}

                      {activeOrdersList.length === 0 && (
                        <p className="partners-empty-text">Wszystkie bieżące odbiory zostały wydane.</p>
                      )}
                    </div>

                    <div className="partners-surface-card__footer">
                      <button
                        type="button"
                        onClick={() => handleNavigate('orders')}
                        className="partners-inline-link"
                      >
                        Wszystkie zamówienia ({todayOrdersCount}) →
                      </button>
                    </div>
                  </section>
                </div>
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
                  className="partners-btn-primary"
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
                          <td className="partners-num">{product.pickupWindow}</td>
                          <td>
                            <StatusPill
                              label={product.status === 'Szkic' ? 'Wyłączone' : product.status}
                              tone={
                                product.status === 'Szkic'
                                  ? 'muted'
                                  : product.stock === 0
                                    ? 'red'
                                    : product.stock <= 2
                                      ? 'amber'
                                      : 'green'
                              }
                            />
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

              <section className="partners-surface-card" style={{ marginBottom: '24px' }}>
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
                  <button type="submit" className="partners-btn-primary">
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
                        <span className="partners-batch-row__code">{batch.code}</span>
                      </div>
                      <div className="partners-batch-row__meta">
                        <span className="partners-num">{formatPortionsLabel(batch.portions)}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="partners-num partners-batch-row__time">{batch.dueTime}</span>
                      </div>
                      <div className="partners-batch-row__status-cell">
                        <StatusPill
                          label={batch.status}
                          tone={getBatchTone(batch.status)}
                          onClick={() => cycleBatchStatus(batch.id)}
                          title="Kliknij, aby zmienić status partii"
                        />
                      </div>
                      <div className="partners-batch-row__actions">
                        {batch.status !== 'Gotowe' && (
                          <button
                            type="button"
                            onClick={() => setBatchStatus(batch.id, 'Gotowe')}
                            className="partners-row-action partners-row-action--teal"
                          >
                            Oznacz gotowe
                          </button>
                        )}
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
                          {product.status === 'Szkic' ? ' · Wyłączone z oferty' : ''}
                        </div>
                      </div>

                      <div className="partners-availability-controls">
                        <StatusPill
                          label={`${product.stock} szt.`}
                          tone={
                            product.status === 'Szkic'
                              ? 'muted'
                              : product.stock === 0
                                ? 'red'
                                : product.stock <= 2
                                  ? 'amber'
                                  : 'green'
                          }
                        />

                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock - 1)}
                          className="partners-btn-secondary partners-btn-sm"
                          aria-label={`Zmniejsz dostępność ${product.name}`}
                        >
                          −1
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock + 1)}
                          className="partners-btn-secondary partners-btn-sm"
                          aria-label={`Zwiększ dostępność ${product.name}`}
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProductStock(product.id, product.stock + 10)}
                          className="partners-btn-primary partners-btn-sm"
                        >
                          +10 porcji
                        </button>
                        {product.status !== 'Szkic' && (
                          <button
                            type="button"
                            onClick={() => disableProduct(product.id)}
                            className="partners-row-action partners-row-action--danger"
                          >
                            Wyłącz
                          </button>
                        )}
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

                <div className="partners-couriers-hero-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setGrantTargetCourier(null);
                      setGrantModalOpen(true);
                    }}
                    className="partners-btn-primary"
                  >
                    + Nadaj dostęp dostawcy
                  </button>
                </div>
              </div>

              <div className="partners-filter-chips" role="group" aria-label="Filtruj kurierów po statusie" style={{ marginBottom: '20px' }}>
                {(['Wszystkie', 'W trasie', 'Oczekuje na odbiór', 'Dostępny', 'Przerwa'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setCourierFilter(status)}
                    aria-pressed={courierFilter === status}
                    className={`partners-filter-chip ${courierFilter === status ? 'partners-filter-chip--active' : ''}`}
                  >
                    {status === 'Wszystkie' ? `Wszyscy (${couriers.length})` : status}
                  </button>
                ))}
              </div>

              <section className="partners-kpi-strip" aria-label="Statystyki dostawców">
                <div className="partners-kpi-item partners-kpi-item--static">
                  <span className="partners-kpi-card__label">Aktywni dostawcy</span>
                  <span className="partners-kpi-card__value">{couriers.length}</span>
                  <span className="partners-kpi-card__sub">Przypisani do lokalu</span>
                </div>

                <div className="partners-kpi-item partners-kpi-item--static">
                  <span className="partners-kpi-card__label">W trasie teraz</span>
                  <span className="partners-kpi-card__value">{inRouteCount}</span>
                  <span className="partners-kpi-card__sub">Dostawy na kampusy</span>
                </div>

                <div className="partners-kpi-item partners-kpi-item--static">
                  <span className="partners-kpi-card__label">Gotowi / odbiór</span>
                  <span className="partners-kpi-card__value">{readyOrPickupCount}</span>
                  <span className="partners-kpi-card__sub">Czekają przy okienku</span>
                </div>

                <div className="partners-kpi-item partners-kpi-item--static">
                  <span className="partners-kpi-card__label">Zrealizowane dostawy</span>
                  <span className="partners-kpi-card__value">{totalCourierDeliveries}</span>
                  <span className="partners-kpi-card__sub">Dzisiaj łącznie</span>
                </div>
              </section>

              <div className="partners-overview-split">
                <section className="partners-surface-card" aria-label="Lista dostawców">
                  <div className="partners-surface-card__head">
                    <h2 className="partners-surface-card__title">
                      {couriers.length === 5 ? 'Pięciu dostawców' : 'Zespół dostawców'}
                    </h2>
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
                              {courier.avatarUrl ? (
                                <img
                                  src={courier.avatarUrl}
                                  alt={courier.name}
                                  className="partners-courier-avatar__img"
                                />
                              ) : (
                                courier.initials
                              )}
                            </span>
                            <div>
                              <div className="partners-courier-name-row">
                                <span className="partners-cell-strong">{courier.name}</span>
                                {courier.portalAccess?.enabled && (
                                  <span className="partners-mini-badge">Dostęp aktywny</span>
                                )}
                                {courier.removalRequest?.status === 'pending' && (
                                  <span className="partners-mini-badge partners-mini-badge--warn">
                                    Oczekuje na usunięcie
                                  </span>
                                )}
                              </div>
                              <div className="partners-muted-sm">
                                {courier.vehicle} · {courier.routeFrom && courier.routeTo ? `${courier.routeFrom} → ${courier.routeTo}` : courier.currentZone}
                              </div>
                            </div>
                          </div>

                          <div className="partners-courier-meta">
                            <span className="partners-num">
                              <strong>{courier.assignedOrder}</strong> · ETA {courier.eta}
                            </span>
                            <span className="partners-muted-sm partners-num">
                              {courier.deliveriesToday} kursów · ★ {courier.rating.toFixed(1)}
                            </span>
                          </div>

                          <div className="partners-batch-row__status-cell">
                            <StatusPill
                              label={courier.status}
                              tone={getCourierTone(courier.status)}
                              onClick={() => cycleCourierStatus(courier.id)}
                              title="Kliknij, aby zmienić status kuriera"
                            />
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
                  <aside className="partners-side-card" aria-label="Szczegóły wybranego dostawcy">
                    <div>
                      <p className="partners-eyebrow" style={{ marginBottom: '12px' }}>
                        KARTA KURIERA
                      </p>

                      <div className="partners-detail-head">
                        <span className="partners-courier-avatar partners-courier-avatar--lg" aria-hidden="true">
                          {selectedCourier.avatarUrl ? (
                            <img
                              src={selectedCourier.avatarUrl}
                              alt={selectedCourier.name}
                              className="partners-courier-avatar__img"
                            />
                          ) : (
                            selectedCourier.initials
                          )}
                        </span>
                        <div>
                          <h2 className="partners-detail-name">{selectedCourier.name}</h2>
                          <p className="partners-muted-sm">{selectedCourier.vehicle}</p>
                        </div>
                      </div>

                      <dl className="partners-detail-kv">
                        <div>
                          <dt>Status</dt>
                          <dd>
                            <StatusPill
                              label={selectedCourier.status}
                              tone={getCourierTone(selectedCourier.status)}
                            />
                          </dd>
                        </div>
                        <div>
                          <dt>Trasa pracy</dt>
                          <dd>
                            {selectedCourier.routeFrom && selectedCourier.routeTo
                              ? `${selectedCourier.routeFrom} → ${selectedCourier.routeTo}`
                              : selectedCourier.currentZone}
                          </dd>
                        </div>
                        {selectedCourier.workEmail && (
                          <div>
                            <dt>Email służbowy</dt>
                            <dd style={{ wordBreak: 'break-word' }}>{selectedCourier.workEmail}</dd>
                          </div>
                        )}
                        <div>
                          <dt>Dostęp do portalu</dt>
                          <dd>
                            {selectedCourier.portalAccess?.enabled ? (
                              <span className="partners-mini-badge">Aktywny</span>
                            ) : (
                              <span className="partners-muted-sm">Nie nadano</span>
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt>Zamówienie</dt>
                          <dd className="partners-num">{selectedCourier.assignedOrder}</dd>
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

                    <div className="partners-detail-actions">
                      {selectedCourier.portalAccess?.enabled ? (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              const url = selectedCourier.portalAccess?.inviteUrl || '';
                              try {
                                await navigator.clipboard.writeText(url);
                              } catch {
                                const area = document.createElement('textarea');
                                area.value = url;
                                document.body.appendChild(area);
                                area.select();
                                document.execCommand('copy');
                                area.remove();
                              }
                              setCopiedCourierId(selectedCourier.id);
                              window.setTimeout(() => setCopiedCourierId(null), 2200);
                            }}
                            className="partners-btn-primary partners-btn-full"
                          >
                            {copiedCourierId === selectedCourier.id
                              ? '✓ Skopiowano link!'
                              : 'Kopiuj link logowania'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setGrantTargetCourier(selectedCourier);
                              setGrantModalOpen(true);
                            }}
                            className="partners-btn-secondary partners-btn-full"
                          >
                            Pokaż dane logowania
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setGrantTargetCourier(selectedCourier);
                            setGrantModalOpen(true);
                          }}
                          className="partners-btn-primary partners-btn-full"
                        >
                          Nadaj dostęp do portalu
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => cycleCourierStatus(selectedCourier.id)}
                        className="partners-btn-secondary partners-btn-full"
                      >
                        Zmień status kuriera →
                      </button>

                      <button
                        type="button"
                        disabled={selectedCourier.removalRequest?.status === 'pending'}
                        onClick={() => setRemoveTargetCourier(selectedCourier)}
                        className="partners-btn-danger-ghost partners-btn-full"
                      >
                        {selectedCourier.removalRequest?.status === 'pending'
                          ? 'Prośba o usunięcie wysłana do admina'
                          : 'Poproś o usunięcie dostawcy'}
                      </button>
                    </div>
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
                  className="partners-btn-primary"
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
                      className="partners-btn-secondary partners-btn-sm"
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
                    <button type="submit" className="partners-btn-primary">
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
                        className="partners-btn-secondary partners-btn-sm"
                        aria-label="Poprzedni miesiąc"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={handleJumpToday}
                        className="partners-btn-secondary partners-btn-sm"
                      >
                        Dzisiaj
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShiftMonth(1)}
                        className="partners-btn-secondary partners-btn-sm"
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

                <aside className="partners-side-card" aria-label="Agenda wybranego dnia">
                  <div>
                    <p className="partners-eyebrow" style={{ marginBottom: '8px' }}>
                      PLAN DNIA
                    </p>
                    <h2 className="partners-detail-name" style={{ marginBottom: '16px' }}>
                      {formatPolishFullDate(selectedDate)}
                    </h2>

                    <div className="partners-agenda-list">
                      {selectedDayEvents.length > 0 ? (
                        selectedDayEvents.map((ev) => (
                          <div key={ev.id} className="partners-agenda-item">
                            <div className="partners-agenda-item__top">
                              <span className="partners-agenda-time partners-num">{ev.time}</span>
                              <span className="partners-agenda-kind">{ev.kind}</span>
                            </div>
                            <p className="partners-attention-item__name">{ev.title}</p>
                            <p className="partners-muted-sm">
                              {ev.location}
                              {ev.portions ? ` · ${ev.portions} porcji` : ''}
                              {ev.courierName ? ` · ${ev.courierName}` : ''}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="partners-agenda-item">
                          <p className="partners-attention-item__name">Brak zaplanowanych wpisów</p>
                          <p className="partners-muted-sm">
                            Wybierz przycisk poniżej, aby zaplanować produkcję lub odbiór na ten dzień.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAddEventOpen(true)}
                    className="partners-btn-secondary partners-btn-full"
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
                  <span className="partners-surface-card__count">{orders.length} zleceń</span>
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
                          <td className="partners-cell-strong partners-num">{order.orderCode}</td>
                          <td>{order.itemsSummary}</td>
                          <td>{order.campusTarget}</td>
                          <td className="partners-num">{order.pickupWindow}</td>
                          <td className="partners-num">{formatPln(order.total)}</td>
                          <td>
                            <StatusPill label={order.status} tone={getOrderTone(order.status)} />
                          </td>
                          <td>
                            {order.status !== 'Wydane kurierowi' ? (
                              <button
                                type="button"
                                onClick={() => advanceOrderStatus(order.id)}
                                className="partners-btn-primary partners-btn-sm"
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
                    <div className="partners-banner partners-banner--teal" role="status">
                      Zapisano profil firmy partnerskiej.
                    </div>
                  )}

                  <div className="partners-profile-form__actions">
                    <button type="submit" className="partners-btn-primary">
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

      <GrantDriverAccessModal
        open={grantModalOpen}
        onClose={() => {
          setGrantModalOpen(false);
          setGrantTargetCourier(null);
        }}
        defaultRouteFrom={profile.companyName}
        initialCourier={grantTargetCourier}
        onGrant={grantCourierAccess}
      />

      <RemoveDriverRequestModal
        courier={removeTargetCourier}
        onClose={() => setRemoveTargetCourier(null)}
        onSubmit={requestCourierRemoval}
      />
    </div>
  );
}
