import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type DeliveryStatus = 'Do odbioru' | 'W drodze' | 'Dostarczono';

export interface DriverDelivery {
  id: string;
  orderCode: string;
  restaurantName: string;
  pickupAddress: string;
  campusDropoff: string;
  timeWindow: string;
  bagsCount: number;
  customerInitials: string;
  status: DeliveryStatus;
}

export interface DriverSession {
  driverName: string;
  email: string;
}

interface DriverContextValue {
  session: DriverSession | null;
  loginDriver: (email: string, name?: string) => void;
  logoutDriver: () => void;
  deliveries: DriverDelivery[];
  advanceStatus: (deliveryId: string) => void;
}

const SESSION_KEY = 'blou.driver.session';

const INITIAL_DELIVERIES: DriverDelivery[] = [
  {
    id: 'del-1',
    orderCode: 'BL-4821',
    restaurantName: 'Bistro Sąsiedzkie',
    pickupAddress: 'ul. Przykładowa 12 (wejście od podwórza)',
    campusDropoff: 'Akademik DS-1 · wejście główne',
    timeWindow: '12:30–13:00',
    bagsCount: 2,
    customerInitials: 'J. K.',
    status: 'Do odbioru',
  },
  {
    id: 'del-2',
    orderCode: 'BL-4824',
    restaurantName: 'Mała Italia',
    pickupAddress: 'ul. Akademicka 4',
    campusDropoff: 'Wydział Zarządzania · portiernia',
    timeWindow: '13:00–13:30',
    bagsCount: 1,
    customerInitials: 'M. W.',
    status: 'Do odbioru',
  },
  {
    id: 'del-3',
    orderCode: 'BL-4819',
    restaurantName: 'Zielony Talerz',
    pickupAddress: 'al. Lipowa 18',
    campusDropoff: 'Biblioteka Główna · strefa odbioru',
    timeWindow: '12:15–12:45',
    bagsCount: 2,
    customerInitials: 'K. N.',
    status: 'W drodze',
  },
  {
    id: 'del-4',
    orderCode: 'BL-4812',
    restaurantName: 'Bistro Sąsiedzkie',
    pickupAddress: 'ul. Przykładowa 12',
    campusDropoff: 'Akademik DS-3 · recepcja',
    timeWindow: '11:45–12:15',
    bagsCount: 1,
    customerInitials: 'A. P.',
    status: 'Dostarczono',
  },
];

function readInitialSession(): DriverSession | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const paramUser = params.get('user')?.trim();
  const paramEmail = params.get('email')?.trim();
  if (paramUser || paramEmail) {
    const next: DriverSession = {
      driverName: paramUser || paramEmail?.split('@')[0] || 'Kurier Blou',
      email: paramEmail || 'kurier@blou.pl',
    };
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.history.replaceState({}, '', window.location.pathname);
    return next;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw) as DriverSession;
  } catch {
    // ignore storage errors
  }

  return null;
}

const DriverContext = createContext<DriverContextValue | undefined>(undefined);

export function DriverProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<DriverSession | null>(readInitialSession);
  const [deliveries, setDeliveries] = useState<DriverDelivery[]>(INITIAL_DELIVERIES);

  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [session]);

  const loginDriver = useCallback((email: string, name?: string) => {
    const cleanEmail = email.trim() || 'kurier@blou.pl';
    setSession({
      driverName: name?.trim() || cleanEmail.split('@')[0] || 'Kurier Blou',
      email: cleanEmail,
    });
  }, []);

  const logoutDriver = useCallback(() => {
    setSession(null);
  }, []);

  const advanceStatus = useCallback((deliveryId: string) => {
    setDeliveries((prev) =>
      prev.map((item) => {
        if (item.id !== deliveryId) return item;
        const nextStatus: DeliveryStatus =
          item.status === 'Do odbioru'
            ? 'W drodze'
            : item.status === 'W drodze'
              ? 'Dostarczono'
              : 'Dostarczono';
        return { ...item, status: nextStatus };
      })
    );
  }, []);

  const value = useMemo<DriverContextValue>(
    () => ({
      session,
      loginDriver,
      logoutDriver,
      deliveries,
      advanceStatus,
    }),
    [session, loginDriver, logoutDriver, deliveries, advanceStatus]
  );

  return <DriverContext.Provider value={value}>{children}</DriverContext.Provider>;
}

export function useDriverContext(): DriverContextValue {
  const ctx = useContext(DriverContext);
  if (!ctx) {
    throw new Error('useDriverContext must be used inside DriverProvider');
  }
  return ctx;
}
