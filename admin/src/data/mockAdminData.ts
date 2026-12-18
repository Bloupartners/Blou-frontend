export type AdminSection =
  | 'dashboard'
  | 'fleet'
  | 'data'
  | 'orders'
  | 'partners'
  | 'tasks'
  | 'messages'
  | 'updates';

export type OrderStage = 'to_pack' | 'packed' | 'shipped' | 'delivered' | 'returned';
export type OrderChannel = 'Web app' | 'Campus kiosk' | 'Partner direct';

export type TimeRange = 'Week' | 'Month' | 'Quarter';
export type PartnerStatus = 'Active' | 'Pending Contract' | 'Review';
export type TaskBucket = 'overdue' | 'today' | 'upcoming' | 'completed';
export type TaskCategory = 'Contracts' | 'Payouts' | 'Operations' | 'Support';
export type TaskPriority = 'High' | 'Medium' | 'Low';
export type UpdateKind = 'Report' | 'Contract' | 'System' | 'Alert';

export interface PartnerRecord {
  id: string;
  name: string;
  nip: string;
  address: string;
  category: string;
  contactPerson: string;
  contactEmail: string;
  status: PartnerStatus;
  monthlyRevenue: number;
  ordersCount: number;
  rating: number;
  contractNumber: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  email: string;
  campusZone: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
  status: 'Active' | 'VIP' | 'Dormant';
}

export interface SaleRecord {
  id: string;
  orderCode: string;
  clientName: string;
  partnerName: string;
  campusDropoff: string;
  amount: number;
  commission: number;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  timestamp: string;
}

export interface DriverSummary {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  vehicle: string;
  zone: string;
  completedToday: number;
  activeRuns: number;
  onTimeRate: string;
  status: 'On Shift' | 'Delivering' | 'Break';
  etaMin: number;
  distanceKm: number;
  speedKmh: number;
  currentOrderCode: string;
  dropoffPoint: string;
  mapX: number;
  mapY: number;
  routePath: string;
}

export interface HourlyOrderPoint {
  hour: string;
  orders: number;
  peak?: boolean;
}

export interface DeliveryDurationBucket {
  range: string;
  pct: number;
  orders: number;
}

export interface HubSlaMetric {
  hub: string;
  onTimePct: number;
  avgMin: number;
}

export interface HeatmapRow {
  day: string;
  values: number[];
}

export interface AdminTask {
  id: string;
  title: string;
  subtitle: string;
  bucket: TaskBucket;
  category: TaskCategory;
  priority: TaskPriority;
  dueLabel: string;
  assigneeInitials: string;
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'them' | 'admin';
  text: string;
  time: string;
  attachment?: { name: string; size: string };
}

export interface MessageThread {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  unreadCount: number;
  linkedLabel: string;
  linkedAmount: string;
  linkedStatus: string;
  messages: ChatMessage[];
}

export interface AdminUpdateItem {
  id: string;
  title: string;
  summary: string;
  kind: UpdateKind;
  collection: string;
  meta: string;
  highlight?: string;
  tone: 'coral' | 'dark' | 'soft';
  saved: boolean;
}

export interface AdminOrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  customerInitials: string;
  partnerName: string;
  items: string[];
  placedLabel: string;
  channel: OrderChannel;
  total: number;
  stage: OrderStage;
  paymentStatus: 'Paid' | 'Awaiting payment' | 'Refunded';
}

export interface RangeSnapshot {
  revenue: number;
  target: number;
  totalSales: number;
  activeClients: number;
  activePartners: number;
  avgOrderValue: number;
  growthPct: string;
  bars: { label: string; value: number; highlight?: boolean }[];
}

export const RANGE_SNAPSHOTS: Record<TimeRange, RangeSnapshot> = {
  Week: {
    revenue: 42860,
    target: 50000,
    totalSales: 1458,
    activeClients: 1924,
    activePartners: 28,
    avgOrderValue: 29.4,
    growthPct: '+14.2%',
    bars: [
      { label: 'Mon', value: 6420 },
      { label: 'Tue', value: 7810 },
      { label: 'Wed', value: 8940 },
      { label: 'Thu', value: 11420, highlight: true },
      { label: 'Fri', value: 8270 },
    ],
  },
  Month: {
    revenue: 168420,
    target: 195000,
    totalSales: 5728,
    activeClients: 3210,
    activePartners: 28,
    avgOrderValue: 29.4,
    growthPct: '+18.6%',
    bars: [
      { label: 'Dorms DS-1', value: 48200, highlight: true },
      { label: 'Faculties', value: 39400 },
      { label: 'Library', value: 31200 },
      { label: 'Direct', value: 28900 },
      { label: 'Evening', value: 20720 },
    ],
  },
  Quarter: {
    revenue: 482650,
    target: 550000,
    totalSales: 16420,
    activeClients: 3842,
    activePartners: 28,
    avgOrderValue: 29.4,
    growthPct: '+22.4%',
    bars: [
      { label: 'DS-1 Dorms', value: 148200, highlight: true },
      { label: 'Faculties', value: 124500 },
      { label: 'Library', value: 92400 },
      { label: 'Direct', value: 68150 },
      { label: 'Evening', value: 49400 },
    ],
  },
};

export const INITIAL_PARTNERS: PartnerRecord[] = [
  {
    id: 'p-1',
    name: 'Bistro Sąsiedzkie',
    nip: '525-261-44-10',
    address: 'ul. Przykładowa 12, Warszawa',
    category: 'Polish & Bowls',
    contactPerson: 'Anna Nowak',
    contactEmail: 'kontakt@bistrosasiedzkie.pl',
    status: 'Active',
    monthlyRevenue: 44800,
    ordersCount: 1524,
    rating: 4.9,
    contractNumber: '#BL-2026-014',
  },
  {
    id: 'p-2',
    name: 'Zielony Talerz',
    nip: '521-389-12-08',
    address: 'al. Lipowa 18, Warszawa',
    category: 'Vegan & Salads',
    contactPerson: 'Piotr Zieliński',
    contactEmail: 'biuro@zielonytalerz.pl',
    status: 'Active',
    monthlyRevenue: 36200,
    ordersCount: 1210,
    rating: 4.8,
    contractNumber: '#BL-2026-019',
  },
  {
    id: 'p-3',
    name: 'Mała Italia',
    nip: '113-294-77-31',
    address: 'ul. Akademicka 4, Warszawa',
    category: 'Pasta & Wraps',
    contactPerson: 'Marco Rossi',
    contactEmail: 'orders@malaitalia.pl',
    status: 'Active',
    monthlyRevenue: 31900,
    ordersCount: 998,
    rating: 4.8,
    contractNumber: '#BL-2026-022',
  },
  {
    id: 'p-4',
    name: 'Sushi Kampus',
    nip: '527-412-88-19',
    address: 'ul. Koszykowa 72, Warszawa',
    category: 'Sushi Boxes',
    contactPerson: 'Kenji Sato',
    contactEmail: 'partner@sushikampus.pl',
    status: 'Active',
    monthlyRevenue: 28400,
    ordersCount: 745,
    rating: 4.9,
    contractNumber: '#BL-2026-027',
  },
  {
    id: 'p-5',
    name: 'Wrap & Roll Studio',
    nip: '701-094-22-45',
    address: 'ul. Mokotowska 19, Warszawa',
    category: 'Wraps & Street',
    contactPerson: 'Karolina Mazur',
    contactEmail: 'hello@wrapstudio.pl',
    status: 'Pending Contract',
    monthlyRevenue: 0,
    ordersCount: 0,
    rating: 4.7,
    contractNumber: 'REQ-2026-088',
  },
  {
    id: 'p-6',
    name: 'Bistro Nowe',
    nip: '526-884-10-92',
    address: 'ul. Polna 30, Warszawa',
    category: 'Lunch Boxes',
    contactPerson: 'Tomasz Kaczmarek',
    contactEmail: 'tomasz@bistronowe.pl',
    status: 'Pending Contract',
    monthlyRevenue: 0,
    ordersCount: 0,
    rating: 4.6,
    contractNumber: 'REQ-2026-089',
  },
  {
    id: 'p-7',
    name: 'Cukiernia Kampus',
    nip: '951-203-64-11',
    address: 'ul. Narbutta 15, Warszawa',
    category: 'Desserts & Coffee',
    contactPerson: 'Zofia Lewandowska',
    contactEmail: 'zofia@cukierniakampus.pl',
    status: 'Active',
    monthlyRevenue: 16420,
    ordersCount: 812,
    rating: 4.9,
    contractNumber: '#BL-2026-031',
  },
  {
    id: 'p-8',
    name: 'Kawa & Bagietka',
    nip: '522-441-19-07',
    address: 'pl. Politechniki 3, Warszawa',
    category: 'Baguettes & Sandwiches',
    contactPerson: 'Michał Wójcik',
    contactEmail: 'kontakt@kawaibagietka.pl',
    status: 'Review',
    monthlyRevenue: 10700,
    ordersCount: 439,
    rating: 4.5,
    contractNumber: 'REQ-2026-091',
  },
];

export const INITIAL_CLIENTS: ClientRecord[] = [
  {
    id: 'c-1',
    name: 'Jan Kowalski',
    email: 'jan.kowalski@student.edu.pl',
    campusZone: 'Akademik DS-1',
    ordersCount: 24,
    totalSpent: 712,
    lastOrderAt: '12 min ago',
    status: 'VIP',
  },
  {
    id: 'c-2',
    name: 'Julia Wiśniewska',
    email: 'julia.w@student.edu.pl',
    campusZone: 'Wydział Zarządzania',
    ordersCount: 19,
    totalSpent: 564,
    lastOrderAt: '41 min ago',
    status: 'VIP',
  },
  {
    id: 'c-3',
    name: 'Mateusz Kamiński',
    email: 'm.kaminski@student.edu.pl',
    campusZone: 'Biblioteka Główna',
    ordersCount: 11,
    totalSpent: 329,
    lastOrderAt: '2 hrs ago',
    status: 'Active',
  },
  {
    id: 'c-4',
    name: 'Aleksandra Pawlak',
    email: 'ola.pawlak@student.edu.pl',
    campusZone: 'Akademik DS-3',
    ordersCount: 15,
    totalSpent: 448,
    lastOrderAt: 'Yesterday',
    status: 'Active',
  },
  {
    id: 'c-5',
    name: 'Kacper Dąbrowski',
    email: 'kacper.d@student.edu.pl',
    campusZone: 'Akademik DS-1',
    ordersCount: 8,
    totalSpent: 236,
    lastOrderAt: 'Yesterday',
    status: 'Active',
  },
  {
    id: 'c-6',
    name: 'Natalia Szymańska',
    email: 'n.szymanska@student.edu.pl',
    campusZone: 'Wydział Elektroniki',
    ordersCount: 28,
    totalSpent: 842,
    lastOrderAt: '25 min ago',
    status: 'VIP',
  },
];

export const INITIAL_SALES: SaleRecord[] = [
  {
    id: 's-1',
    orderCode: 'BL-4832',
    clientName: 'Jan Kowalski',
    partnerName: 'Bistro Sąsiedzkie',
    campusDropoff: 'Akademik DS-1',
    amount: 42.0,
    commission: 6.3,
    paymentStatus: 'Paid',
    timestamp: 'Today · 16:32',
  },
  {
    id: 's-2',
    orderCode: 'BL-4831',
    clientName: 'Natalia Szymańska',
    partnerName: 'Sushi Kampus',
    campusDropoff: 'Wydział Elektroniki',
    amount: 54.0,
    commission: 8.1,
    paymentStatus: 'Paid',
    timestamp: 'Today · 16:18',
  },
  {
    id: 's-3',
    orderCode: 'BL-4830',
    clientName: 'Julia Wiśniewska',
    partnerName: 'Zielony Talerz',
    campusDropoff: 'Wydział Zarządzania',
    amount: 28.0,
    commission: 4.2,
    paymentStatus: 'Paid',
    timestamp: 'Today · 15:50',
  },
  {
    id: 's-4',
    orderCode: 'BL-4829',
    clientName: 'Mateusz Kamiński',
    partnerName: 'Mała Italia',
    campusDropoff: 'Biblioteka Główna',
    amount: 32.0,
    commission: 4.8,
    paymentStatus: 'Paid',
    timestamp: 'Today · 15:12',
  },
  {
    id: 's-5',
    orderCode: 'BL-4828',
    clientName: 'Kacper Dąbrowski',
    partnerName: 'Cukiernia Kampus',
    campusDropoff: 'Akademik DS-1',
    amount: 34.0,
    commission: 5.1,
    paymentStatus: 'Pending',
    timestamp: 'Today · 14:45',
  },
  {
    id: 's-6',
    orderCode: 'BL-4827',
    clientName: 'Aleksandra Pawlak',
    partnerName: 'Bistro Sąsiedzkie',
    campusDropoff: 'Akademik DS-3',
    amount: 48.0,
    commission: 7.2,
    paymentStatus: 'Paid',
    timestamp: 'Today · 14:05',
  },
];

export const INITIAL_DRIVERS: DriverSummary[] = [
  {
    id: 'd-1',
    name: 'Marek Kowalski',
    initials: 'MK',
    avatarColor: '#22C55E',
    vehicle: 'E-Bike #04',
    zone: 'DS-1 & Main Library',
    completedToday: 18,
    activeRuns: 2,
    onTimeRate: '99%',
    status: 'Delivering',
    etaMin: 8,
    distanceKm: 1.4,
    speedKmh: 24,
    currentOrderCode: 'BL-4838',
    dropoffPoint: 'Akademik DS-1 · Gate B',
    mapX: 390,
    mapY: 210,
    routePath: 'M 190 310 Q 285 245 390 210 T 555 155',
  },
  {
    id: 'd-2',
    name: 'Tomasz Zieliński',
    initials: 'TZ',
    avatarColor: '#38BDF8',
    vehicle: 'Cargo Scooter #02',
    zone: 'Faculties Central',
    completedToday: 15,
    activeRuns: 1,
    onTimeRate: '97%',
    status: 'Delivering',
    etaMin: 11,
    distanceKm: 2.1,
    speedKmh: 31,
    currentOrderCode: 'BL-4837',
    dropoffPoint: 'Wydział Zarządzania',
    mapX: 525,
    mapY: 265,
    routePath: 'M 320 355 Q 430 300 525 265 T 670 215',
  },
  {
    id: 'd-3',
    name: 'Piotr Majewski',
    initials: 'PM',
    avatarColor: '#F59E0B',
    vehicle: 'E-Bike #09',
    zone: 'DS-3 & South Dorms',
    completedToday: 14,
    activeRuns: 2,
    onTimeRate: '98%',
    status: 'Delivering',
    etaMin: 6,
    distanceKm: 0.9,
    speedKmh: 22,
    currentOrderCode: 'BL-4836',
    dropoffPoint: 'Akademik DS-3 · Lobby',
    mapX: 280,
    mapY: 165,
    routePath: 'M 165 250 Q 220 205 280 165 T 435 120',
  },
  {
    id: 'd-4',
    name: 'Karol Wiśniewski',
    initials: 'KW',
    avatarColor: '#A855F7',
    vehicle: 'E-Bike #11',
    zone: 'Electronics Campus',
    completedToday: 16,
    activeRuns: 1,
    onTimeRate: '96%',
    status: 'Delivering',
    etaMin: 14,
    distanceKm: 2.6,
    speedKmh: 26,
    currentOrderCode: 'BL-4835',
    dropoffPoint: 'Wydział Elektroniki',
    mapX: 615,
    mapY: 175,
    routePath: 'M 435 285 Q 520 225 615 175 T 735 135',
  },
  {
    id: 'd-5',
    name: 'Jakub Wójcik',
    initials: 'JW',
    avatarColor: '#EC4899',
    vehicle: 'Cargo Trike #01',
    zone: 'Central Kitchen Hub',
    completedToday: 11,
    activeRuns: 0,
    onTimeRate: '95%',
    status: 'On Shift',
    etaMin: 0,
    distanceKm: 0.4,
    speedKmh: 0,
    currentOrderCode: 'Standby',
    dropoffPoint: 'Bistro Sąsiedzkie Hub',
    mapX: 335,
    mapY: 315,
    routePath: 'M 250 345 Q 290 330 335 315',
  },
  {
    id: 'd-6',
    name: 'Dawid Kamiński',
    initials: 'DK',
    avatarColor: '#14B8A6',
    vehicle: 'E-Bike #07',
    zone: 'Main Library & Plaza',
    completedToday: 13,
    activeRuns: 1,
    onTimeRate: '98%',
    status: 'Delivering',
    etaMin: 9,
    distanceKm: 1.7,
    speedKmh: 25,
    currentOrderCode: 'BL-4834',
    dropoffPoint: 'Biblioteka Główna',
    mapX: 465,
    mapY: 135,
    routePath: 'M 330 225 Q 400 175 465 135 T 605 105',
  },
  {
    id: 'd-7',
    name: 'Szymon Lewandowski',
    initials: 'SL',
    avatarColor: '#FB923C',
    vehicle: 'E-Scooter #05',
    zone: 'North Dorms DS-2',
    completedToday: 9,
    activeRuns: 0,
    onTimeRate: '94%',
    status: 'Break',
    etaMin: 0,
    distanceKm: 0.2,
    speedKmh: 0,
    currentOrderCode: 'Break · 10m left',
    dropoffPoint: 'Politechnika Charger Dock',
    mapX: 215,
    mapY: 280,
    routePath: 'M 185 295 L 215 280',
  },
  {
    id: 'd-8',
    name: 'Bartosz Mazur',
    initials: 'BM',
    avatarColor: '#3B82F6',
    vehicle: 'E-Bike #14',
    zone: 'Politechnika Square',
    completedToday: 17,
    activeRuns: 1,
    onTimeRate: '99%',
    status: 'On Shift',
    etaMin: 5,
    distanceKm: 0.8,
    speedKmh: 19,
    currentOrderCode: 'BL-4833',
    dropoffPoint: 'Kawa & Bagietka Pickup',
    mapX: 505,
    mapY: 325,
    routePath: 'M 415 365 Q 460 345 505 325',
  },
];

export const ORDERS_BY_HOUR: HourlyOrderPoint[] = [
  { hour: '08', orders: 42 },
  { hour: '09', orders: 74 },
  { hour: '10', orders: 118 },
  { hour: '11', orders: 196 },
  { hour: '12', orders: 312, peak: true },
  { hour: '13', orders: 294, peak: true },
  { hour: '14', orders: 210 },
  { hour: '15', orders: 164 },
  { hour: '16', orders: 148 },
  { hour: '17', orders: 189 },
  { hour: '18', orders: 268, peak: true },
  { hour: '19', orders: 236, peak: true },
  { hour: '20', orders: 172 },
  { hour: '21', orders: 112 },
];

export const DELIVERY_DURATION_BUCKETS: DeliveryDurationBucket[] = [
  { range: '0-8m', pct: 18, orders: 262 },
  { range: '8-12m', pct: 34, orders: 496 },
  { range: '12-16m', pct: 29, orders: 423 },
  { range: '16-20m', pct: 13, orders: 189 },
  { range: '20m+', pct: 6, orders: 88 },
];

export const HUB_SLA_METRICS: HubSlaMetric[] = [
  { hub: 'Akademik DS-1', onTimePct: 97.4, avgMin: 12.8 },
  { hub: 'Wydział Zarządzania', onTimePct: 95.8, avgMin: 14.1 },
  { hub: 'Biblioteka Główna', onTimePct: 96.2, avgMin: 13.4 },
  { hub: 'Wydział Elektroniki', onTimePct: 91.5, avgMin: 15.9 },
  { hub: 'Akademik DS-3', onTimePct: 94.3, avgMin: 14.6 },
];

export const ORDER_HEATMAP_HOURS = [
  '08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h',
  '16h', '17h', '18h', '19h', '20h', '21h', '22h', '23h',
];

export const ORDER_HEATMAP_MATRIX: HeatmapRow[] = [
  { day: 'Mon', values: [1, 1, 2, 3, 4, 4, 3, 2, 2, 3, 4, 3, 2, 2, 1, 1] },
  { day: 'Tue', values: [1, 2, 2, 3, 4, 4, 3, 2, 2, 3, 4, 4, 3, 2, 1, 1] },
  { day: 'Wed', values: [1, 2, 3, 4, 4, 4, 3, 3, 2, 3, 4, 4, 3, 2, 2, 1] },
  { day: 'Thu', values: [1, 2, 3, 4, 4, 4, 4, 3, 3, 4, 4, 4, 3, 2, 2, 1] },
  { day: 'Fri', values: [1, 2, 2, 3, 4, 4, 3, 2, 3, 4, 4, 4, 4, 3, 2, 1] },
  { day: 'Sat', values: [0, 1, 1, 2, 3, 3, 3, 2, 2, 3, 4, 4, 3, 3, 2, 1] },
  { day: 'Sun', values: [0, 1, 1, 2, 3, 3, 2, 2, 2, 3, 4, 4, 3, 2, 2, 1] },
];

export const INITIAL_TASKS: AdminTask[] = [
  {
    id: 't-1',
    title: 'Verify signed contract for Bistro Nowe',
    subtitle: 'NIP 526-884-10-92 · REQ-2026-089',
    bucket: 'overdue',
    category: 'Contracts',
    priority: 'High',
    dueLabel: 'Yesterday',
    assigneeInitials: 'AN',
    completed: false,
  },
  {
    id: 't-2',
    title: 'Approve partner access for Wrap & Roll Studio',
    subtitle: 'Waiting for admin contract confirmation',
    bucket: 'overdue',
    category: 'Contracts',
    priority: 'High',
    dueLabel: 'Overdue · 4h',
    assigneeInitials: 'MK',
    completed: false,
  },
  {
    id: 't-3',
    title: 'Review weekly partner payout batch #42',
    subtitle: 'Bistro Sąsiedzkie, Zielony Talerz & 6 others',
    bucket: 'today',
    category: 'Payouts',
    priority: 'High',
    dueLabel: 'Today · 17:30',
    assigneeInitials: 'AD',
    completed: false,
  },
  {
    id: 't-4',
    title: 'Audit DS-1 dorm drop-off wait times',
    subtitle: 'Peak lunch window 12:30–13:30 telemetry',
    bucket: 'today',
    category: 'Operations',
    priority: 'Medium',
    dueLabel: 'Today · 18:00',
    assigneeInitials: 'MK',
    completed: false,
  },
  {
    id: 't-5',
    title: 'Onboard Kawa & Bagietka menu photos',
    subtitle: 'Verify allergen labels & portion limits',
    bucket: 'upcoming',
    category: 'Contracts',
    priority: 'Medium',
    dueLabel: 'Tomorrow',
    assigneeInitials: 'ZW',
    completed: false,
  },
  {
    id: 't-6',
    title: 'Monthly commission statement export',
    subtitle: 'Share Q4 reconciliation sheet with finance',
    bucket: 'upcoming',
    category: 'Payouts',
    priority: 'Low',
    dueLabel: 'Fri, Dec 11',
    assigneeInitials: 'AD',
    completed: false,
  },
  {
    id: 't-7',
    title: 'Enable Sushi Kampus evening campus drops',
    subtitle: 'Verified SLA & driver slot coverage',
    bucket: 'completed',
    category: 'Operations',
    priority: 'Medium',
    dueLabel: 'Done',
    assigneeInitials: 'KS',
    completed: true,
  },
  {
    id: 't-8',
    title: 'Resolve student refund ticket #BL-4798',
    subtitle: 'Duplicate card authorization cleared',
    bucket: 'completed',
    category: 'Support',
    priority: 'Low',
    dueLabel: 'Done',
    assigneeInitials: 'JW',
    completed: true,
  },
];

export const INITIAL_THREADS: MessageThread[] = [
  {
    id: 'm-1',
    name: 'Anna Nowak',
    role: 'Owner · Bistro Sąsiedzkie',
    company: 'Bistro Sąsiedzkie',
    email: 'kontakt@bistrosasiedzkie.pl',
    unreadCount: 2,
    linkedLabel: 'Monthly Partner Volume',
    linkedAmount: '44 800 zł',
    linkedStatus: 'Contract Active',
    messages: [
      {
        id: 'msg-1',
        sender: 'them',
        text: 'Hi! We added 40 extra lunch bowls for today’s 13:00 campus window. Can we confirm driver pickup capacity at DS-1?',
        time: '16:12',
      },
      {
        id: 'msg-2',
        sender: 'admin',
        text: 'Confirmed — Marek is assigned to the 12:45 pickup slot. Also sharing the updated addendum.',
        time: '16:16',
        attachment: { name: 'Blou_Partner_Addendum_2026.pdf', size: '1.4 MB' },
      },
      {
        id: 'msg-3',
        sender: 'them',
        text: 'Perfect! Signed copy uploaded and ready for tomorrow’s morning rush too.',
        time: '16:22',
      },
    ],
  },
  {
    id: 'm-2',
    name: 'Karolina Mazur',
    role: 'Founder · Wrap & Roll Studio',
    company: 'Wrap & Roll Studio',
    email: 'hello@wrapstudio.pl',
    unreadCount: 1,
    linkedLabel: 'Onboarding Request',
    linkedAmount: 'NIP 701-094-22-45',
    linkedStatus: 'Pending Contract',
    messages: [
      {
        id: 'msg-4',
        sender: 'them',
        text: 'We submitted our partner request via partners.blou.pl. Attached our signed agreement for admin check.',
        time: '15:40',
        attachment: { name: 'Signed_Contract_WrapStudio.pdf', size: '2.1 MB' },
      },
    ],
  },
  {
    id: 'm-3',
    name: 'Marek Kowalski',
    role: 'Lead Campus Courier',
    company: 'Blou Logistics · DS-1 Zone',
    email: 'marek.driver@blou.pl',
    unreadCount: 0,
    linkedLabel: 'Today Completed Runs',
    linkedAmount: '18 drops',
    linkedStatus: '99% On-Time',
    messages: [
      {
        id: 'msg-5',
        sender: 'them',
        text: 'All 12:30 lunch batches delivered at DS-1 and Main Library with zero delays.',
        time: '13:10',
      },
      {
        id: 'msg-6',
        sender: 'admin',
        text: 'Great job Marek! Evening batch opens at 17:00.',
        time: '13:14',
      },
    ],
  },
  {
    id: 'm-4',
    name: 'Piotr Zieliński',
    role: 'Manager · Zielony Talerz',
    company: 'Zielony Talerz',
    email: 'biuro@zielonytalerz.pl',
    unreadCount: 1,
    linkedLabel: 'Monthly Partner Volume',
    linkedAmount: '36 200 zł',
    linkedStatus: 'Contract Active',
    messages: [
      {
        id: 'msg-7',
        sender: 'them',
        text: 'Could you enable our new seasonal poke category on app.blou.pl starting Monday?',
        time: '11:48',
      },
    ],
  },
];

export const INITIAL_ADMIN_ORDERS: AdminOrderRecord[] = [
  {
    id: 'ao-1',
    orderCode: 'BL-4838',
    customerName: 'Zofia Nowakowska',
    customerInitials: 'ZN',
    partnerName: 'Bistro Sąsiedzkie',
    items: ['1 × Pierogi ruskie', '1 × Krem z pomidorów'],
    placedLabel: '14 min ago',
    channel: 'Web app',
    total: 46,
    stage: 'to_pack',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-2',
    orderCode: 'BL-4837',
    customerName: 'Kacper Dąbrowski',
    customerInitials: 'KD',
    partnerName: 'Mała Italia',
    items: ['2 × Makaron z pesto', '1 × Tiramisu kubek'],
    placedLabel: '19 min ago',
    channel: 'Campus kiosk',
    total: 74,
    stage: 'to_pack',
    paymentStatus: 'Awaiting payment',
  },
  {
    id: 'ao-3',
    orderCode: 'BL-4836',
    customerName: 'Julia Wiśniewska',
    customerInitials: 'JW',
    partnerName: 'Zielony Talerz',
    items: ['1 × Bowl warzywny'],
    placedLabel: '28 min ago',
    channel: 'Web app',
    total: 32,
    stage: 'to_pack',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-4',
    orderCode: 'BL-4835',
    customerName: 'Michał Mazur',
    customerInitials: 'MM',
    partnerName: 'Sushi Kampus',
    items: ['1 × Salmon Poke Box', '1 × Matcha Iced'],
    placedLabel: '37 min ago',
    channel: 'Partner direct',
    total: 61,
    stage: 'to_pack',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-5',
    orderCode: 'BL-4834',
    customerName: 'Aleksandra Pawlak',
    customerInitials: 'AP',
    partnerName: 'Bistro Sąsiedzkie',
    items: ['1 × Kotlet drobiowy bowl', '1 × Kompot'],
    placedLabel: '44 min ago',
    channel: 'Web app',
    total: 41,
    stage: 'packed',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-6',
    orderCode: 'BL-4833',
    customerName: 'Jan Kowalski',
    customerInitials: 'JK',
    partnerName: 'Sushi Kampus',
    items: ['2 × Crispy Wrap Kurczak', '1 × Herbata miętowa'],
    placedLabel: '52 min ago',
    channel: 'Web app',
    total: 58,
    stage: 'packed',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-7',
    orderCode: 'BL-4832',
    customerName: 'Natalia Szymańska',
    customerInitials: 'NS',
    partnerName: 'Cukiernia Kampus',
    items: ['2 × Sernik domowy', '1 × Flat White'],
    placedLabel: '1 hr ago',
    channel: 'Campus kiosk',
    total: 49,
    stage: 'packed',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-8',
    orderCode: 'BL-4831',
    customerName: 'Mateusz Kamiński',
    customerInitials: 'MK',
    partnerName: 'Mała Italia',
    items: ['1 × Focaccia z kurczakiem', '1 × Lemoniada'],
    placedLabel: 'Yesterday · 18:10',
    channel: 'Web app',
    total: 39,
    stage: 'shipped',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-9',
    orderCode: 'BL-4830',
    customerName: 'Piotr Zieliński',
    customerInitials: 'PZ',
    partnerName: 'Zielony Talerz',
    items: ['2 × Sałatka Cezar Kraft'],
    placedLabel: 'Yesterday · 17:45',
    channel: 'Partner direct',
    total: 56,
    stage: 'shipped',
    paymentStatus: 'Paid',
  },
  {
    id: 'ao-10',
    orderCode: 'BL-4825',
    customerName: 'Tomasz Wójcik',
    customerInitials: 'TW',
    partnerName: 'Bistro Sąsiedzkie',
    items: ['1 × Makaron truflowy'],
    placedLabel: 'Yesterday · 14:20',
    channel: 'Web app',
    total: 36,
    stage: 'returned',
    paymentStatus: 'Refunded',
  },
];

export const INITIAL_UPDATES: AdminUpdateItem[] = [
  {
    id: 'u-1',
    title: 'Partner Contract Check — Wrap & Roll Studio',
    summary: 'Signed PDF received. Ready for final admin approval and partners.blou.pl activation.',
    kind: 'Contract',
    collection: 'Partner Contracts',
    meta: 'Today · 15:42 · NIP verified',
    highlight: 'Pending',
    tone: 'coral',
    saved: true,
  },
  {
    id: 'u-2',
    title: 'Q4 Campus Revenue Snapshot',
    summary: '482 650 zł gross revenue across 16 420 student orders (+22.4% vs prior quarter).',
    kind: 'Report',
    collection: 'Financial Reports',
    meta: 'Updated 12m ago · 28 partners',
    highlight: '482k zł',
    tone: 'dark',
    saved: true,
  },
  {
    id: 'u-3',
    title: 'DS-1 Dorm Peak Window Surge',
    summary: 'Average delivery time dropped to 14 min after adding 2nd courier shift at 12:30.',
    kind: 'Alert',
    collection: 'Campus Alerts',
    meta: 'Today · 13:20 · 99% SLA',
    tone: 'soft',
    saved: false,
  },
  {
    id: 'u-4',
    title: 'Partner Payout Batch #42 Ready',
    summary: 'Weekly settlement totaling 39 480 zł prepared for 24 verified restaurants.',
    kind: 'Report',
    collection: 'Financial Reports',
    meta: 'Today · 10:05 · Finance',
    tone: 'coral',
    saved: true,
  },
  {
    id: 'u-5',
    title: '15-Minute Admin Session Guard Active',
    summary: 'Auto-logout security policy active on admin.blou.pl with activity tracking.',
    kind: 'System',
    collection: 'System Updates',
    meta: 'Security · Active',
    tone: 'dark',
    saved: false,
  },
  {
    id: 'u-6',
    title: 'Bistro Nowe — Contract Pending',
    summary: 'Requested partner panel access. Missing signed annex page 3 — follow up required.',
    kind: 'Contract',
    collection: 'Partner Contracts',
    meta: 'Yesterday · REQ-2026-089',
    tone: 'soft',
    saved: true,
  },
];
