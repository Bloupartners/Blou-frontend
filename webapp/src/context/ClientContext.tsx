import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  disableGoogleAutoSelect,
  exchangeGoogleIdToken,
  logoutFromBackend,
} from '../utils/googleAuth';
import {
  ClientContext,
  type AddToCartOptions,
  type AuthProvider,
  type CartItem,
  type ClientContextValue,
  type ClientDish,
  type ClientOrder,
  type ClientSession,
} from './clientContextCore';

const SESSION_KEY = 'blou.webapp.session';
const ORDERS_KEY = 'blou.webapp.orders';

const GUEST_SESSION: ClientSession = {
  isAuthenticated: false,
  authProvider: 'guest',
  userName: 'Gość',
  email: '',
  defaultPickupPoint: 'Warszawa, Śródmieście',
};

const INITIAL_DISHES: ClientDish[] = [
  {
    id: 'poke-bowl-losos',
    name: 'Świeży Poke Bowl z łososiem',
    badge: 'Bestseller',
    shortDesc: 'Ryż, łosoś, awokado, edamame i świeże warzywa.',
    detailDesc:
      'Soczysty łosoś, kremowe awokado, ryż i chrupiące warzywa. Kolorowa miska, która robi dobry dzień.',
    category: 'Bowle',
    vendorName: 'Zielony Talerz',
    pickupWindow: '12:30–13:00',
    price: 34,
    stock: 22,
    image: '/menu-bowle.jpg',
    isVeg: true,
    bases: ['Ryż', 'Mix sałat'],
    sauces: ['sojowo-sezamowy', 'spicy mayo', 'imbirowo-limonkowy', 'bez sosu'],
  },
  {
    id: 'wrap-kurczak',
    name: 'Wrap z kurczakiem i warzywami',
    badge: 'Na większy głód',
    shortDesc: 'Grillowany kurczak, chrupiące warzywa, kremowy sos.',
    detailDesc:
      'Ciepła tortilla wypełniona soczystym grillowanym kurczakiem, świeżą sałatą, pomidorem i ziołowym sosem.',
    category: 'Wrapy',
    vendorName: 'Bistro Sąsiedzkie',
    pickupWindow: '12:30–13:00',
    price: 34,
    stock: 18,
    image: '/menu-wrapy.jpg',
    isVeg: false,
    bases: ['Tortilla pszenna', 'Tortilla pełnoziarnista'],
    sauces: ['czosnkowy z ziołami', 'miodowo-musztardowy', 'łagodny jogurtowy'],
  },
  {
    id: 'bagietka-kurczak',
    name: 'Bagietka z kurczakiem z grilla',
    badge: 'Chrupiący klasyk',
    shortDesc: 'Chrupiąca bagietka, kurczak, sałata i pomidor.',
    detailDesc:
      'Świeżo wypieczona chrupiąca bagietka rzemieślnicza z grillowanym kurczakiem, sałatą i soczystym pomidorem.',
    category: 'Bagietki',
    vendorName: 'Bistro Sąsiedzkie',
    pickupWindow: '12:30–13:00',
    price: 13,
    stock: 24,
    image: '/menu-bagietki.jpg',
    isVeg: false,
    bases: ['Bagietka pszenna', 'Bagietka wieloziarnista'],
    sauces: ['pesto bazyliowe', 'sos majonezowo-ziołowy', 'masło czosnkowe'],
  },
  {
    id: 'salatka-cezar',
    name: 'Sałatka Cezar z kurczakiem',
    badge: 'Lekki wybór',
    shortDesc: 'Sałata, parmezan, grzanki i sos Cezar.',
    detailDesc:
      'Chrupiąca sałata rzymska, płatki parmezanu, złociste grzanki oraz klasyczny kremowy sos Cezar w osobnej miseczce.',
    category: 'Sałatki',
    vendorName: 'Zielony Talerz',
    pickupWindow: '12:30–13:00',
    price: 15,
    stock: 16,
    image: '/menu-salatki.jpg',
    isVeg: true,
    bases: ['Mix sałat rzymskich', 'Sałata z dodatkiem kaszy'],
    sauces: ['sos Cezar', 'winegret ziołowy', 'oliwa z cytryną'],
  },
  {
    id: 'kanapka-kurczak',
    name: 'Kanapka z kurczakiem',
    badge: 'Na małą przerwę',
    shortDesc: 'Tostowane pieczywo, kurczak i świeże dodatki.',
    detailDesc:
      'Złociste pieczywo tostowe z warstwami kurczaka, jajka, świeżego pomidora, sałaty i delikatnie stopionego sera.',
    category: 'Kanapki',
    vendorName: 'Cukiernia Kampus',
    pickupWindow: '12:30–13:00',
    price: 18,
    stock: 14,
    image: '/menu-kanapki.jpg',
    isVeg: false,
    bases: ['Pieczywo tostowe', 'Chleb na zakwasie'],
    sauces: ['miodowo-musztardowy', 'łagodny pomidorowy', 'bez sosu'],
  },
  {
    id: 'zestaw-sushi',
    name: 'Zestaw Klasyczny (Mix) Sushi',
    badge: 'Coś innego',
    shortDesc: 'Rolki z łososiem i warzywami, sos sojowy.',
    detailDesc:
      'Starannie przygotowany zestaw rolek maki i uramaki z łososiem, ogórkiem, awokado, imbirem oraz sosem sojowym.',
    category: 'Sushi',
    vendorName: 'Sushi Kampus',
    pickupWindow: '12:30–13:00',
    price: 34,
    stock: 12,
    image: '/menu-sushi.jpg',
    isVeg: true,
    bases: ['Mix klasyczny (10 szt.)', 'Wariant Vege (10 szt.)'],
    sauces: ['sojowy klasyczny', 'sojowy bezglutenowy', 'teriyaki'],
  },
];

const INITIAL_ORDERS: ClientOrder[] = [
  {
    id: 'ord-4821',
    pickupCode: 'BL-4821',
    createdAt: 'Dzisiaj, 11:40',
    vendorName: 'Zielony Talerz',
    pickupPoint: 'Warszawa, Śródmieście',
    pickupTime: 'Dzisiaj, 12:30–13:00',
    status: 'W przygotowaniu',
    items: [
      {
        name: 'Świeży Poke Bowl z łososiem',
        quantity: 1,
        unitPrice: 34,
        details: 'Ryż · sos sojowo-sezamowy',
      },
      { name: 'Bagietka z kurczakiem z grilla', quantity: 1, unitPrice: 13 },
    ],
    total: 47,
  },
];

function buildCartKey(dishId: string, base?: string, sauce?: string): string {
  return `${dishId}::${base || ''}::${sauce || ''}`;
}

function normalizeProvider(raw: string | null | undefined): AuthProvider {
  if (raw === 'google') return 'google';
  if (raw === 'password') return 'password';
  return 'guest';
}

function readInitialSession(): ClientSession {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramUser = params.get('user')?.trim();
    const paramEmail = params.get('email')?.trim();
    const paramProvider = params.get('provider')?.trim();
    const paramAvatar = params.get('avatar')?.trim();
    const paramPendingSync = params.get('pendingSync')?.trim();

    if (paramUser || paramEmail || paramProvider) {
      const provider: AuthProvider =
        paramProvider === 'google' ? 'google' : paramUser || paramEmail ? 'password' : 'guest';
      const next: ClientSession = {
        ...GUEST_SESSION,
        isAuthenticated: provider !== 'guest',
        authProvider: provider,
        userName: paramUser || paramEmail?.split('@')[0]?.trim() || 'Klient Blou',
        email: paramEmail || '',
        avatarUrl: paramAvatar || undefined,
        emailVerified: provider === 'google' ? true : undefined,
        pendingBackendSync: paramPendingSync === 'true' ? true : undefined,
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
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ClientSession>;
        const inferredProvider = normalizeProvider(
          parsed.authProvider ?? (parsed.email ? 'password' : 'guest')
        );
        const isAuthenticated =
          typeof parsed.isAuthenticated === 'boolean'
            ? parsed.isAuthenticated
            : inferredProvider !== 'guest' && Boolean(parsed.email);

        return {
          ...GUEST_SESSION,
          ...parsed,
          isAuthenticated,
          authProvider: isAuthenticated ? inferredProvider : 'guest',
          userName: isAuthenticated
            ? parsed.userName?.trim() || parsed.email?.split('@')[0] || 'Klient Blou'
            : GUEST_SESSION.userName,
          email: isAuthenticated ? parsed.email || '' : '',
        };
      }
    } catch {
      // ignore storage errors
    }
  }

  return GUEST_SESSION;
}

function readInitialOrders(): ClientOrder[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(ORDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ClientOrder[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
  }
  return INITIAL_ORDERS;
}

export function ClientProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<ClientSession>(readInitialSession);
  const [dishes, setDishes] = useState<ClientDish[]>(INITIAL_DISHES);
  const [cart, setCart] = useState<CartItem[]>([
    {
      key: buildCartKey('poke-bowl-losos', 'Ryż', 'sojowo-sezamowy'),
      dishId: 'poke-bowl-losos',
      quantity: 1,
      base: 'Ryż',
      sauce: 'sojowo-sezamowy',
    },
    {
      key: buildCartKey('bagietka-kurczak'),
      dishId: 'bagietka-kurczak',
      quantity: 1,
    },
  ]);
  const [orders, setOrders] = useState<ClientOrder[]>(readInitialOrders);

  useEffect(() => {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore storage errors
    }
  }, [session]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const updateSession = useCallback((patch: Partial<ClientSession>) => {
    setSession((prev) => ({ ...prev, ...patch }));
  }, []);

  const signInWithGoogle = useCallback(async (idToken: string) => {
    const result = await exchangeGoogleIdToken(idToken, 'WEBAPP');
    const pendingBackendSync = result.mode === 'dev-local';

    setSession((prev) => ({
      ...prev,
      isAuthenticated: true,
      authProvider: 'google',
      userId: result.user.id,
      userName: result.user.fullName,
      email: result.user.email,
      avatarUrl: result.user.avatarUrl,
      emailVerified: result.user.emailVerified !== false,
      pendingBackendSync,
      defaultPickupPoint: result.user.defaultPickupPoint || prev.defaultPickupPoint,
    }));

    return { pendingBackendSync };
  }, []);

  const signInDevGooglePreview = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      isAuthenticated: true,
      authProvider: 'google',
      userId: 'google-dev-preview',
      userName: 'Jan Kowalski',
      email: 'jan.kowalski@gmail.com',
      avatarUrl: undefined,
      emailVerified: true,
      pendingBackendSync: true,
    }));
  }, []);

  const signInWithEmail = useCallback((userName: string, email: string) => {
    const cleanEmail = email.trim();
    const cleanName = userName.trim() || cleanEmail.split('@')[0]?.trim() || 'Klient Blou';

    setSession((prev) => ({
      ...prev,
      isAuthenticated: true,
      authProvider: 'password',
      userId: undefined,
      userName: cleanName,
      email: cleanEmail,
      avatarUrl: undefined,
      emailVerified: undefined,
      pendingBackendSync: true,
    }));
  }, []);

  const logout = useCallback(async () => {
    disableGoogleAutoSelect();
    setSession((prev) => ({
      ...GUEST_SESSION,
      defaultPickupPoint: prev.defaultPickupPoint,
    }));
    try {
      window.localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          ...GUEST_SESSION,
          defaultPickupPoint: session.defaultPickupPoint,
        })
      );
    } catch {
      // ignore storage errors
    }
    await logoutFromBackend();
  }, [session.defaultPickupPoint]);

  const addToCart = useCallback((dishId: string, options?: AddToCartOptions) => {
    const qty = Math.max(1, Math.floor(options?.quantity ?? 1));
    const key = buildCartKey(dishId, options?.base, options?.sauce);

    setCart((prev) => {
      const found = prev.find((item) => item.key === key);
      if (found) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [
        ...prev,
        {
          key,
          dishId,
          quantity: qty,
          base: options?.base,
          sauce: options?.sauce,
        },
      ];
    });
  }, []);

  const changeQuantity = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const placeOrder = useCallback(
    (pickupPoint: string, pickupTime: string): ClientOrder | null => {
      if (cart.length === 0) return null;

      const items = cart
        .map((entry) => {
          const dish = dishes.find((d) => d.id === entry.dishId);
          if (!dish) return null;
          const parts = [entry.base, entry.sauce ? `sos: ${entry.sauce}` : ''].filter(Boolean);
          return {
            name: dish.name,
            quantity: entry.quantity,
            unitPrice: dish.price,
            details: parts.length > 0 ? parts.join(' · ') : undefined,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      if (items.length === 0) return null;

      const firstDish = dishes.find((d) => d.id === cart[0].dishId);
      const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
      const codeNum = Math.floor(1000 + Math.random() * 8999);

      const created: ClientOrder = {
        id: `ord-${Date.now()}`,
        pickupCode: `BL-${codeNum}`,
        createdAt: 'Przed chwilą',
        vendorName: firstDish?.vendorName || 'Lokal partnerski Blou',
        pickupPoint,
        pickupTime,
        status: 'Przyjęte',
        items,
        total,
      };

      setOrders((prev) => [created, ...prev]);
      setDishes((prev) =>
        prev.map((dish) => {
          const totalOrderedForDish = cart
            .filter((c) => c.dishId === dish.id)
            .reduce((sum, c) => sum + c.quantity, 0);
          if (totalOrderedForDish <= 0) return dish;
          return { ...dish, stock: Math.max(0, dish.stock - totalOrderedForDish) };
        })
      );
      setCart([]);
      return created;
    },
    [cart, dishes]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const value = useMemo<ClientContextValue>(
    () => ({
      session,
      updateSession,
      signInWithGoogle,
      signInDevGooglePreview,
      signInWithEmail,
      logout,
      dishes,
      cart,
      cartCount,
      addToCart,
      changeQuantity,
      placeOrder,
      orders,
    }),
    [
      session,
      updateSession,
      signInWithGoogle,
      signInDevGooglePreview,
      signInWithEmail,
      logout,
      dishes,
      cart,
      cartCount,
      addToCart,
      changeQuantity,
      placeOrder,
      orders,
    ]
  );

  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
}
