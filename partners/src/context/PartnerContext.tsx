import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  PartnerContext,
  type BatchStatus,
  type CourierStatus,
  type PartnerCalendarEvent,
  type PartnerContextValue,
  type PartnerCourier,
  type PartnerOrder,
  type PartnerProduct,
  type PartnerProfile,
  type ProductionBatch,
} from './partnerContextCore';

const SESSION_KEY = 'blou.partners.auth';
const PROFILE_KEY = 'blou.partners.profile';

const DEFAULT_PROFILE: PartnerProfile = {
  companyName: 'Bistro Sąsiedzkie',
  nip: '525-261-44-10',
  contactPerson: 'Anna Nowak',
  contactEmail: 'kontakt@bistrosasiedzkie.pl',
  contactPhone: '+48 501 234 567',
  pickupAddress: 'ul. Przykładowa 12, Warszawa',
  contractNote: 'Umowa partnerska #BL-2026-014',
  verificationStatus: 'none',
};

const INITIAL_PRODUCTS: PartnerProduct[] = [
  {
    id: 'pierogi-ruskie',
    name: 'Pierogi ruskie',
    description: 'Ręcznie lepione, z twarogiem i ziemniakami.',
    category: 'Dania główne',
    netPrice: 22.22,
    grossPrice: 24,
    stock: 24,
    pickupWindow: '12:00–14:00',
    status: 'Aktywne',
  },
  {
    id: 'krem-z-pomidorow',
    name: 'Krem z pomidorów',
    description: 'Pieczone pomidory, bazylia i chrupiące grzanki.',
    category: 'Zupy',
    netPrice: 16.67,
    grossPrice: 18,
    stock: 20,
    pickupWindow: '12:00–14:00',
    status: 'Aktywne',
  },
  {
    id: 'bowl-warzywny',
    name: 'Bowl warzywny',
    description: 'Sezonowe warzywa, kasza i sos tahini.',
    category: 'Wege',
    netPrice: 25.93,
    grossPrice: 28,
    stock: 2,
    pickupWindow: '13:00–15:00',
    status: 'Aktywne',
  },
  {
    id: 'makaron-z-pesto',
    name: 'Makaron z pesto',
    description: 'Świeża bazylia, parmezan i pomidorki.',
    category: 'Dania główne',
    netPrice: 29.63,
    grossPrice: 32,
    stock: 16,
    pickupWindow: '12:00–15:00',
    status: 'Aktywne',
  },
  {
    id: 'sernik-domowy',
    name: 'Sernik domowy',
    description: 'Kremowy sernik z owocami sezonowymi.',
    category: 'Desery',
    netPrice: 14.81,
    grossPrice: 16,
    stock: 0,
    pickupWindow: '11:30–16:00',
    status: 'Niedostępne',
  },
];

const INITIAL_BATCHES: ProductionBatch[] = [
  { id: 'b-1', code: '#P041', dishName: 'Pierogi ruskie', portions: 24, dueTime: '12:00', status: 'W produkcji' },
  { id: 'b-2', code: '#P042', dishName: 'Krem z pomidorów', portions: 20, dueTime: '12:30', status: 'Gotowe' },
  { id: 'b-3', code: '#P043', dishName: 'Makaron z pesto', portions: 20, dueTime: '13:00', status: 'Zaplanowane' },
];

const INITIAL_ORDERS: PartnerOrder[] = [
  {
    id: 'po-1',
    orderCode: 'BL-4821',
    itemsSummary: '1 × Pierogi ruskie, 1 × Krem z pomidorów',
    pickupWindow: '12:30',
    campusTarget: 'Akademik DS-1',
    total: 42,
    status: 'W przygotowaniu',
  },
  {
    id: 'po-2',
    orderCode: 'BL-4824',
    itemsSummary: '2 × Makaron z pesto',
    pickupWindow: '13:00',
    campusTarget: 'Wydział Zarządzania',
    total: 64,
    status: 'Nowe',
  },
  {
    id: 'po-3',
    orderCode: 'BL-4819',
    itemsSummary: '1 × Bowl warzywny, 1 × Pierogi ruskie',
    pickupWindow: '12:15',
    campusTarget: 'Biblioteka Główna',
    total: 52,
    status: 'Wydane kurierowi',
  },
  {
    id: 'po-4',
    orderCode: 'BL-4827',
    itemsSummary: '2 × Pierogi ruskie, 1 × Sernik domowy',
    pickupWindow: '12:25',
    campusTarget: 'DS Riviera · Wydział MiNI',
    total: 64,
    status: 'W przygotowaniu',
  },
  {
    id: 'po-5',
    orderCode: 'BL-4830',
    itemsSummary: '1 × Krem z pomidorów, 1 × Makaron z pesto',
    pickupWindow: '12:45',
    campusTarget: 'Akademik Żaczek',
    total: 50,
    status: 'Nowe',
  },
];

const INITIAL_COURIERS: PartnerCourier[] = [
  {
    id: 'cr-1',
    name: 'Kamil Wiśniewski',
    initials: 'KW',
    vehicle: 'Rower elektryczny',
    status: 'W trasie',
    currentZone: 'DS Riviera · Wydział MiNI',
    assignedOrder: '#BL-418',
    eta: '12:22',
    deliveriesToday: 9,
    rating: 4.9,
    phone: '+48 512 401 218',
  },
  {
    id: 'cr-2',
    name: 'Zuzanna Kowalczyk',
    initials: 'ZK',
    vehicle: 'Rower miejski',
    status: 'Oczekuje na odbiór',
    currentZone: 'Akademik Żaczek',
    assignedOrder: '#BL-419',
    eta: '12:35',
    deliveriesToday: 7,
    rating: 5.0,
    phone: '+48 509 882 340',
  },
  {
    id: 'cr-3',
    name: 'Mateusz Zieliński',
    initials: 'MZ',
    vehicle: 'Skuter',
    status: 'W trasie',
    currentZone: 'Kampus Ochota · Biblioteka',
    assignedOrder: '#BL-420',
    eta: '12:18',
    deliveriesToday: 11,
    rating: 4.8,
    phone: '+48 604 119 725',
  },
  {
    id: 'cr-4',
    name: 'Oliwia Kamińska',
    initials: 'OK',
    vehicle: 'Rower elektryczny',
    status: 'Dostępny',
    currentZone: 'Strefa Śródmieście',
    assignedOrder: 'Brak przypisania',
    eta: 'Natychmiast',
    deliveriesToday: 6,
    rating: 4.9,
    phone: '+48 531 740 912',
  },
  {
    id: 'cr-5',
    name: 'Jakub Szymański',
    initials: 'JS',
    vehicle: 'Samochód kompaktowy',
    status: 'Przerwa',
    currentZone: 'Kampus Mokotów · SGGW',
    assignedOrder: 'Powrót o 13:00',
    eta: '13:00',
    deliveriesToday: 5,
    rating: 4.7,
    phone: '+48 698 302 554',
  },
];

const INITIAL_CALENDAR_EVENTS: PartnerCalendarEvent[] = [
  {
    id: 'ev-1',
    date: '2026-12-04',
    time: '12:00',
    title: 'Pierogi ruskie · partia #P041',
    location: 'Okno wydań A',
    kind: 'Produkcja',
    portions: 24,
  },
  {
    id: 'ev-2',
    date: '2026-12-05',
    time: '12:30',
    title: 'Odbiór kurierski · DS Riviera',
    location: 'DS Riviera · Wydział MiNI',
    kind: 'Odbiór kurierski',
    courierName: 'Kamil Wiśniewski',
  },
  {
    id: 'ev-3',
    date: '2026-12-07',
    time: '11:45',
    title: 'Dostawa grupowa · Wydział Zarządzania',
    location: 'Wydział Zarządzania UW',
    kind: 'Dostawa grupowa',
    portions: 32,
    courierName: 'Jakub Szymański',
  },
  {
    id: 'ev-4',
    date: '2026-12-08',
    time: '11:30',
    title: 'Wypiek i pakowanie · Pierogi ruskie',
    location: 'Kuchnia główna',
    kind: 'Produkcja',
    portions: 24,
  },
  {
    id: 'ev-5',
    date: '2026-12-08',
    time: '12:15',
    title: 'Odbiór zamówień #BL-418 i #BL-420',
    location: 'DS Riviera · Kampus Ochota',
    kind: 'Odbiór kurierski',
    courierName: 'Kamil Wiśniewski, Mateusz Zieliński',
  },
  {
    id: 'ev-6',
    date: '2026-12-08',
    time: '13:15',
    title: 'Pakiet lunchowy · Samorząd Studentów',
    location: 'Biblioteka Główna',
    kind: 'Dostawa grupowa',
    portions: 18,
    courierName: 'Zuzanna Kowalczyk',
  },
  {
    id: 'ev-7',
    date: '2026-12-09',
    time: '12:00',
    title: 'Krem z pomidorów · partia #P042',
    location: 'Kuchnia główna',
    kind: 'Produkcja',
    portions: 20,
  },
  {
    id: 'ev-8',
    date: '2026-12-10',
    time: '12:40',
    title: 'Odbiór popołudniowy · Akademik Żaczek',
    location: 'Akademik Żaczek',
    kind: 'Odbiór kurierski',
    courierName: 'Zuzanna Kowalczyk',
  },
  {
    id: 'ev-9',
    date: '2026-12-11',
    time: '13:00',
    title: 'Piątkowe boxy bowl · SGGW',
    location: 'Kampus Mokotów · SGGW',
    kind: 'Dostawa grupowa',
    portions: 26,
    courierName: 'Jakub Szymański',
  },
  {
    id: 'ev-10',
    date: '2026-12-14',
    time: '11:50',
    title: 'Start tygodnia · Makaron z pesto',
    location: 'Kuchnia główna',
    kind: 'Produkcja',
    portions: 30,
  },
  {
    id: 'ev-11',
    date: '2026-12-16',
    time: '12:20',
    title: 'Odbiór ekspresowy · Strefa Śródmieście',
    location: 'Strefa Śródmieście',
    kind: 'Odbiór kurierski',
    courierName: 'Oliwia Kamińska',
  },
];

function readInitialAuth(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function readInitialProfile(): PartnerProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw) return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<PartnerProfile>) };
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PROFILE;
}

export function PartnerProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(readInitialAuth);
  const [profile, setProfile] = useState<PartnerProfile>(readInitialProfile);
  const [products, setProducts] = useState<PartnerProduct[]>(INITIAL_PRODUCTS);
  const [batches, setBatches] = useState<ProductionBatch[]>(INITIAL_BATCHES);
  const [orders, setOrders] = useState<PartnerOrder[]>(INITIAL_ORDERS);
  const [couriers, setCouriers] = useState<PartnerCourier[]>(INITIAL_COURIERS);
  const [calendarEvents, setCalendarEvents] = useState<PartnerCalendarEvent[]>(INITIAL_CALENDAR_EVENTS);

  useEffect(() => {
    try {
      window.localStorage.setItem(SESSION_KEY, isAuthenticated ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  const loginPartner = useCallback((email: string) => {
    setProfile((prev) => ({
      ...prev,
      contactEmail: email.trim() || prev.contactEmail,
      verificationStatus: 'approved',
    }));
    setIsAuthenticated(true);
  }, []);

  const logoutPartner = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  const submitAccessRequest = useCallback(
    (input: Omit<PartnerProfile, 'verificationStatus' | 'submittedAt'>) => {
      setProfile({
        ...input,
        verificationStatus: 'pending',
        submittedAt: 'Przed chwilą',
      });
      setIsAuthenticated(false);
    },
    []
  );

  const approvePreviewAccount = useCallback(() => {
    setProfile((prev) => ({ ...prev, verificationStatus: 'approved' }));
    setIsAuthenticated(true);
  }, []);

  const updateProfile = useCallback((patch: Partial<PartnerProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const addProduct = useCallback((input: Omit<PartnerProduct, 'id' | 'status'>) => {
    const created: PartnerProduct = {
      ...input,
      id: `prod-${Date.now()}`,
      status: input.stock > 0 ? 'Aktywne' : 'Szkic',
    };
    setProducts((prev) => [created, ...prev]);
  }, []);

  const updateProductStock = useCallback((productId: string, nextStock: number) => {
    const safeStock = Math.max(0, Math.floor(nextStock));
    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, stock: safeStock, status: safeStock > 0 ? 'Aktywne' : 'Niedostępne' }
          : item
      )
    );
  }, []);

  const disableProduct = useCallback((productId: string) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, stock: 0, status: 'Szkic' } : item
      )
    );
  }, []);

  const addBatch = useCallback(
    (input: { dishName: string; portions: number; dueTime: string }) => {
      const nextNum = 41 + batches.length;
      const created: ProductionBatch = {
        id: `b-${Date.now()}`,
        code: `#P0${nextNum}`,
        dishName: input.dishName.trim(),
        portions: Math.max(1, Math.floor(input.portions)),
        dueTime: input.dueTime.trim() || '13:30',
        status: 'Zaplanowane',
      };
      setBatches((prev) => [created, ...prev]);
    },
    [batches.length]
  );

  const cycleBatchStatus = useCallback((batchId: string) => {
    setBatches((prev) =>
      prev.map((batch) => {
        if (batch.id !== batchId) return batch;
        const next: BatchStatus =
          batch.status === 'Zaplanowane'
            ? 'W produkcji'
            : batch.status === 'W produkcji'
              ? 'Gotowe'
              : 'Zaplanowane';
        return { ...batch, status: next };
      })
    );
  }, []);

  const setBatchStatus = useCallback((batchId: string, status: BatchStatus) => {
    setBatches((prev) =>
      prev.map((batch) => (batch.id === batchId ? { ...batch, status } : batch))
    );
  }, []);

  const updateBatch = useCallback(
    (
      batchId: string,
      patch: { dishName?: string; portions?: number; dueTime?: string }
    ) => {
      setBatches((prev) =>
        prev.map((batch) => {
          if (batch.id !== batchId) return batch;
          const nextPortions =
            patch.portions !== undefined && !Number.isNaN(patch.portions)
              ? Math.max(1, Math.floor(patch.portions))
              : batch.portions;
          return {
            ...batch,
            dishName:
              patch.dishName !== undefined && patch.dishName.trim()
                ? patch.dishName.trim()
                : batch.dishName,
            portions: nextPortions,
            dueTime:
              patch.dueTime !== undefined && patch.dueTime.trim()
                ? patch.dueTime.trim()
                : batch.dueTime,
          };
        })
      );
    },
    []
  );

  const advanceOrderStatus = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const next =
          order.status === 'Nowe'
            ? 'W przygotowaniu'
            : order.status === 'W przygotowaniu'
              ? 'Wydane kurierowi'
              : 'Wydane kurierowi';
        return { ...order, status: next };
      })
    );
  }, []);

  const cycleCourierStatus = useCallback((courierId: string) => {
    setCouriers((prev) =>
      prev.map((courier) => {
        if (courier.id !== courierId) return courier;
        const next: CourierStatus =
          courier.status === 'Dostępny'
            ? 'Oczekuje na odbiór'
            : courier.status === 'Oczekuje na odbiór'
              ? 'W trasie'
              : courier.status === 'W trasie'
                ? 'Przerwa'
                : 'Dostępny';
        return { ...courier, status: next };
      })
    );
  }, []);

  const addCalendarEvent = useCallback((input: Omit<PartnerCalendarEvent, 'id'>) => {
    const created: PartnerCalendarEvent = {
      ...input,
      id: `ev-${Date.now()}`,
    };
    setCalendarEvents((prev) => [...prev, created]);
  }, []);

  const value = useMemo<PartnerContextValue>(
    () => ({
      isAuthenticated,
      loginPartner,
      logoutPartner,
      profile,
      submitAccessRequest,
      approvePreviewAccount,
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
      calendarEvents,
      addCalendarEvent,
    }),
    [
      isAuthenticated,
      loginPartner,
      logoutPartner,
      profile,
      submitAccessRequest,
      approvePreviewAccount,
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
      calendarEvents,
      addCalendarEvent,
    ]
  );

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
}
