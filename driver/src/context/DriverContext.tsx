import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DriverContext,
  type DeliveryStatus,
  type DriverContextValue,
  type DriverDelivery,
  type DriverSession,
} from './driverContextCore';

const SESSION_KEY = 'blou.driver.session';

const INITIAL_DELIVERIES: DriverDelivery[] = [
  {
    id: 'del-1',
    orderCode: 'BL-4821',
    restaurantName: 'Bistro Sąsiedzkie',
    pickupAddress: 'ul. Przykładowa 12 (wejście od podwórza)',
    campusDropoff: 'Akademik DS-1 Riviera · wejście główne',
    timeWindow: '12:30–13:00',
    bagsCount: 2,
    customerInitials: 'J. K.',
    status: 'Do odbioru',
    routeShort: 'Bistro → DS-1',
    arrivalLabel: '12:30',
    distanceKm: 2.4,
    etaMinutes: 14,
    shiftDuration: '1h 12m',
    payoutPln: 16.5,
    dispatcherName: 'Anna Nowak',
    dispatcherInitials: 'AN',
    dispatcherPhone: '+48 512 401 218',
    mapStart: { x: 148, y: 205 },
    mapWaypoints: [
      { x: 225, y: 205 },
      { x: 255, y: 175 },
      { x: 350, y: 175 },
    ],
    mapEnd: { x: 392, y: 142 },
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
    routeShort: 'Italia → WZ',
    arrivalLabel: '13:00',
    distanceKm: 3.1,
    etaMinutes: 18,
    shiftDuration: '1h 27m',
    payoutPln: 18.0,
    dispatcherName: 'Marco Rossi',
    dispatcherInitials: 'MR',
    dispatcherPhone: '+48 509 882 340',
    mapStart: { x: 132, y: 318 },
    mapWaypoints: [
      { x: 215, y: 318 },
      { x: 260, y: 278 },
      { x: 422, y: 278 },
    ],
    mapEnd: { x: 472, y: 310 },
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
    routeShort: 'Talerz → Biblio',
    arrivalLabel: '12:18',
    distanceKm: 1.9,
    etaMinutes: 9,
    shiftDuration: '0h 58m',
    payoutPln: 15.0,
    dispatcherName: 'Piotr Zieliński',
    dispatcherInitials: 'PZ',
    dispatcherPhone: '+48 604 119 725',
    mapStart: { x: 245, y: 112 },
    mapWaypoints: [
      { x: 310, y: 112 },
      { x: 345, y: 186 },
      { x: 465, y: 186 },
    ],
    mapEnd: { x: 510, y: 158 },
  },
  {
    id: 'del-4',
    orderCode: 'BL-4829',
    restaurantName: 'Sushi Kampus',
    pickupAddress: 'ul. Koszykowa 72',
    campusDropoff: 'Wydział MiNI · hall główny',
    timeWindow: '13:15–13:40',
    bagsCount: 3,
    customerInitials: 'O. K.',
    status: 'W drodze',
    routeShort: 'Sushi → MiNI',
    arrivalLabel: '13:20',
    distanceKm: 2.8,
    etaMinutes: 16,
    shiftDuration: '1h 18m',
    payoutPln: 19.5,
    dispatcherName: 'Kenji Sato',
    dispatcherInitials: 'KS',
    dispatcherPhone: '+48 531 740 912',
    mapStart: { x: 186, y: 266 },
    mapWaypoints: [
      { x: 292, y: 266 },
      { x: 325, y: 220 },
      { x: 430, y: 220 },
    ],
    mapEnd: { x: 466, y: 242 },
  },
  {
    id: 'del-5',
    orderCode: 'BL-4812',
    restaurantName: 'Bistro Sąsiedzkie',
    pickupAddress: 'ul. Przykładowa 12',
    campusDropoff: 'Akademik DS-3 · recepcja',
    timeWindow: '11:45–12:15',
    bagsCount: 1,
    customerInitials: 'A. P.',
    status: 'Dostarczono',
    routeShort: 'Bistro → DS-3',
    arrivalLabel: '11:58',
    distanceKm: 2.1,
    etaMinutes: 0,
    shiftDuration: '0h 44m',
    payoutPln: 15.5,
    dispatcherName: 'Anna Nowak',
    dispatcherInitials: 'AN',
    dispatcherPhone: '+48 512 401 218',
    mapStart: { x: 148, y: 205 },
    mapWaypoints: [
      { x: 196, y: 205 },
      { x: 196, y: 344 },
      { x: 315, y: 344 },
    ],
    mapEnd: { x: 348, y: 365 },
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
        return {
          ...item,
          status: nextStatus,
          etaMinutes: nextStatus === 'Dostarczono' ? 0 : item.etaMinutes,
        };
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
