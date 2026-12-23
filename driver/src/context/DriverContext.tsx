import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DriverContext,
  type DeliveryStatus,
  type DriverContextValue,
  type DriverDelivery,
  type DriverSession,
  type PendingDriverInvite,
} from './driverContextCore';
import {
  fetchDriverSyncState,
  processDriverAvatarFile,
  saveDriverSyncState,
} from '../utils/driverAccessSync';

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

function readBootState(): { session: DriverSession | null; invite: PendingDriverInvite | null } {
  if (typeof window === 'undefined') return { session: null, invite: null };

  const params = new URLSearchParams(window.location.search);
  const inviteToken = params.get('invite')?.trim();

  // Dedicated invite link: show the driver login page (DO NOT auto-login)
  if (inviteToken) {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    return {
      session: null,
      invite: {
        inviteToken,
        email: params.get('email')?.trim() || '',
        driverName: params.get('name')?.trim() || undefined,
        partnerName: params.get('partner')?.trim() || undefined,
        routeFrom: params.get('from')?.trim() || undefined,
        routeTo: params.get('to')?.trim() || undefined,
        vehicle: params.get('vehicle')?.trim() || undefined,
      },
    };
  }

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
    return { session: next, invite: null };
  }

  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw) return { session: JSON.parse(raw) as DriverSession, invite: null };
  } catch {
    // ignore storage errors
  }

  return { session: null, invite: null };
}

export function DriverProvider({ children }: { children: ReactNode }) {
  const [boot] = useState(readBootState);
  const [session, setSession] = useState<DriverSession | null>(boot.session);
  const [pendingInvite, setPendingInvite] = useState<PendingDriverInvite | null>(boot.invite);
  const [deliveries, setDeliveries] = useState<DriverDelivery[]>(INITIAL_DELIVERIES);

  // Hydrate invite details from dev sync server when arriving via ?invite=token
  useEffect(() => {
    if (!pendingInvite) return;
    let cancelled = false;
    fetchDriverSyncState().then((syncState) => {
      if (cancelled) return;
      const found = syncState.accounts.find(
        (acc) =>
          acc.inviteToken === pendingInvite.inviteToken ||
          (pendingInvite.email &&
            acc.workEmail.toLowerCase() === pendingInvite.email.toLowerCase())
      );
      if (!found) return;
      setPendingInvite((prev) =>
        prev
          ? {
              ...prev,
              email: found.workEmail,
              driverName: found.fullName,
              partnerName: found.partnerName,
              routeFrom: found.routeFrom,
              routeTo: found.routeTo,
              vehicle: found.vehicle,
            }
          : null
      );
    });
    return () => {
      cancelled = true;
    };
  }, [pendingInvite?.inviteToken]);

  // Refresh active session profile (e.g. avatar or revoked access) from dev sync server
  useEffect(() => {
    if (!session?.courierId) return;
    let cancelled = false;
    fetchDriverSyncState().then((syncState) => {
      if (cancelled) return;
      const found = syncState.accounts.find(
        (acc) =>
          acc.courierId === session.courierId ||
          acc.workEmail.toLowerCase() === session.email.toLowerCase()
      );
      if (!found) return;
      if (found.status === 'removed') {
        setSession(null);
        return;
      }
      setSession((prev) =>
        prev
          ? {
              ...prev,
              driverName: found.fullName,
              phone: found.phone,
              vehicle: found.vehicle,
              routeFrom: found.routeFrom,
              routeTo: found.routeTo,
              partnerName: found.partnerName,
              avatarUrl: found.avatarUrl,
              mustChangePassword: found.mustChangePassword,
            }
          : null
      );
    });
    return () => {
      cancelled = true;
    };
  }, [session?.courierId]);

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

  const loginDriver = useCallback(
    async (
      email: string,
      password?: string,
      name?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase() || 'kurier@blou.pl';
      const syncState = await fetchDriverSyncState();
      const matchedAccount = syncState.accounts.find(
        (acc) => acc.workEmail.toLowerCase() === cleanEmail
      );

      if (matchedAccount) {
        if (matchedAccount.status === 'removed') {
          return {
            ok: false,
            error: 'Dostęp do tego konta został cofnięty przez administratora.',
          };
        }
        if ((password ?? '') !== matchedAccount.password) {
          return {
            ok: false,
            error: 'Nieprawidłowe hasło. Sprawdź hasło tymczasowe przekazane przez restaurację.',
          };
        }

        setSession({
          driverName: matchedAccount.fullName,
          email: matchedAccount.workEmail,
          courierId: matchedAccount.courierId,
          partnerName: matchedAccount.partnerName,
          phone: matchedAccount.phone,
          vehicle: matchedAccount.vehicle,
          routeFrom: matchedAccount.routeFrom,
          routeTo: matchedAccount.routeTo,
          avatarUrl: matchedAccount.avatarUrl,
          mustChangePassword: matchedAccount.mustChangePassword,
          inviteToken: matchedAccount.inviteToken,
        });
        setPendingInvite(null);
        if (window.location.search.includes('invite=')) {
          window.history.replaceState({}, '', window.location.pathname);
        }
        return { ok: true };
      }

      // If arriving via an invite token that isn't synced in this browser, still honour demo creds
      setSession({
        driverName: name?.trim() || pendingInvite?.driverName || cleanEmail.split('@')[0] || 'Kurier Blou',
        email: cleanEmail,
        partnerName: pendingInvite?.partnerName,
        vehicle: pendingInvite?.vehicle,
        routeFrom: pendingInvite?.routeFrom,
        routeTo: pendingInvite?.routeTo,
      });
      setPendingInvite(null);
      if (window.location.search.includes('invite=')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      return { ok: true };
    },
    [pendingInvite]
  );

  const logoutDriver = useCallback(() => {
    setSession(null);
  }, []);

  const changeDriverPassword = useCallback(
    async (
      currentPassword: string,
      nextPassword: string
    ): Promise<{ ok: boolean; message: string }> => {
      if (!session) return { ok: false, message: 'Brak aktywnej sesji.' };
      if (nextPassword.trim().length < 6) {
        return { ok: false, message: 'Nowe hasło musi mieć co najmniej 6 znaków.' };
      }

      const syncState = await fetchDriverSyncState();
      const idx = syncState.accounts.findIndex(
        (acc) =>
          (session.courierId && acc.courierId === session.courierId) ||
          acc.workEmail.toLowerCase() === session.email.toLowerCase()
      );

      if (idx >= 0) {
        if (currentPassword !== syncState.accounts[idx].password) {
          return { ok: false, message: 'Obecne hasło jest nieprawidłowe.' };
        }
        const nextAccounts = [...syncState.accounts];
        nextAccounts[idx] = {
          ...nextAccounts[idx],
          password: nextPassword.trim(),
          mustChangePassword: false,
        };
        await saveDriverSyncState({
          accounts: nextAccounts,
          removalRequests: syncState.removalRequests,
        });
      }

      setSession((prev) => (prev ? { ...prev, mustChangePassword: false } : null));
      return { ok: true, message: 'Hasło zostało zaktualizowane.' };
    },
    [session]
  );

  const updateDriverAvatar = useCallback(
    async (file: File): Promise<{ ok: boolean; message: string }> => {
      if (!session) return { ok: false, message: 'Brak aktywnej sesji.' };
      try {
        const avatarUrl = await processDriverAvatarFile(file);
        setSession((prev) => (prev ? { ...prev, avatarUrl } : null));

        const syncState = await fetchDriverSyncState();
        const idx = syncState.accounts.findIndex(
          (acc) =>
            (session.courierId && acc.courierId === session.courierId) ||
            acc.workEmail.toLowerCase() === session.email.toLowerCase()
        );
        if (idx >= 0) {
          const nextAccounts = [...syncState.accounts];
          nextAccounts[idx] = {
            ...nextAccounts[idx],
            avatarUrl,
          };
          await saveDriverSyncState({
            accounts: nextAccounts,
            removalRequests: syncState.removalRequests,
          });
        }

        return {
          ok: true,
          message: 'Zdjęcie zapisane i widoczne także w panelu restauracji.',
        };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : 'Nie udało się zapisać zdjęcia.',
        };
      }
    },
    [session]
  );

  const removeDriverAvatar = useCallback(async () => {
    if (!session) return;
    setSession((prev) => (prev ? { ...prev, avatarUrl: undefined } : null));

    const syncState = await fetchDriverSyncState();
    const idx = syncState.accounts.findIndex(
      (acc) =>
        (session.courierId && acc.courierId === session.courierId) ||
        acc.workEmail.toLowerCase() === session.email.toLowerCase()
    );
    if (idx >= 0) {
      const nextAccounts = [...syncState.accounts];
      nextAccounts[idx] = {
        ...nextAccounts[idx],
        avatarUrl: undefined,
      };
      await saveDriverSyncState({
        accounts: nextAccounts,
        removalRequests: syncState.removalRequests,
      });
    }
  }, [session]);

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
      pendingInvite,
      loginDriver,
      logoutDriver,
      changeDriverPassword,
      updateDriverAvatar,
      removeDriverAvatar,
      deliveries,
      advanceStatus,
    }),
    [
      session,
      pendingInvite,
      loginDriver,
      logoutDriver,
      changeDriverPassword,
      updateDriverAvatar,
      removeDriverAvatar,
      deliveries,
      advanceStatus,
    ]
  );

  return <DriverContext.Provider value={value}>{children}</DriverContext.Provider>;
}
