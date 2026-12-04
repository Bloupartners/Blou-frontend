import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type DishCategory = 'Wszystkie' | 'Dania główne' | 'Zupy' | 'Wege' | 'Desery';

export interface ClientDish {
  id: string;
  name: string;
  description: string;
  category: Exclude<DishCategory, 'Wszystkie'>;
  vendorName: string;
  pickupWindow: string;
  price: number;
  stock: number;
}

export interface CartItem {
  dishId: string;
  quantity: number;
}

export interface ClientOrder {
  id: string;
  pickupCode: string;
  createdAt: string;
  vendorName: string;
  pickupPoint: string;
  pickupTime: string;
  status: 'Przyjęte' | 'W przygotowaniu' | 'W drodze' | 'Gotowe do odbioru';
  items: { name: string; quantity: number; unitPrice: number }[];
  total: number;
}

export interface ClientSession {
  userName: string;
  email: string;
  defaultPickupPoint: string;
}

interface ClientContextValue {
  session: ClientSession;
  updateSession: (patch: Partial<ClientSession>) => void;
  dishes: ClientDish[];
  cart: CartItem[];
  cartCount: number;
  addToCart: (dishId: string) => void;
  changeQuantity: (dishId: string, delta: number) => void;
  placeOrder: (pickupPoint: string, pickupTime: string) => ClientOrder | null;
  orders: ClientOrder[];
}

const SESSION_KEY = 'blou.webapp.session';
const ORDERS_KEY = 'blou.webapp.orders';

const INITIAL_DISHES: ClientDish[] = [
  {
    id: 'pierogi-ruskie',
    name: 'Pierogi ruskie',
    description: 'Ręcznie lepione, z twarogiem, ziemniakami i cebulką.',
    category: 'Dania główne',
    vendorName: 'Bistro Sąsiedzkie',
    pickupWindow: 'odbiór 12:00–14:00',
    price: 24,
    stock: 24,
  },
  {
    id: 'krem-z-pomidorow',
    name: 'Krem z pomidorów',
    description: 'Pieczone pomidory, świeża bazylia i chrupiące grzanki.',
    category: 'Zupy',
    vendorName: 'Bistro Sąsiedzkie',
    pickupWindow: 'odbiór 12:00–14:00',
    price: 18,
    stock: 20,
  },
  {
    id: 'bowl-warzywny',
    name: 'Bowl warzywny',
    description: 'Sezonowe warzywa, kasza bulgur, edamame i sos tahini.',
    category: 'Wege',
    vendorName: 'Zielony Talerz',
    pickupWindow: 'odbiór 13:00–15:00',
    price: 28,
    stock: 12,
  },
  {
    id: 'makaron-z-pesto',
    name: 'Makaron z pesto',
    description: 'Świeże pesto bazyliowe, dojrzewający parmezan i pomidorki.',
    category: 'Dania główne',
    vendorName: 'Mała Italia',
    pickupWindow: 'odbiór 12:00–15:00',
    price: 32,
    stock: 16,
  },
  {
    id: 'kotlet-z-ziemniakami',
    name: 'Kotlet z ziemniakami',
    description: 'Domowy obiad studencki z ziemniakami z koperkiem i surówką dnia.',
    category: 'Dania główne',
    vendorName: 'Bistro Sąsiedzkie',
    pickupWindow: 'odbiór 12:00–15:00',
    price: 29,
    stock: 14,
  },
  {
    id: 'sernik-domowy',
    name: 'Sernik domowy',
    description: 'Kremowy sernik waniliowy z owocami sezonowymi.',
    category: 'Desery',
    vendorName: 'Cukiernia Kampus',
    pickupWindow: 'odbiór 11:30–16:00',
    price: 16,
    stock: 9,
  },
];

const INITIAL_ORDERS: ClientOrder[] = [
  {
    id: 'ord-4821',
    pickupCode: 'BL-4821',
    createdAt: 'Dzisiaj, 11:40',
    vendorName: 'Bistro Sąsiedzkie',
    pickupPoint: 'Akademik DS-1 · wejście główne',
    pickupTime: 'Dzisiaj, 12:30–13:00',
    status: 'W przygotowaniu',
    items: [
      { name: 'Pierogi ruskie', quantity: 1, unitPrice: 24 },
      { name: 'Krem z pomidorów', quantity: 1, unitPrice: 18 },
    ],
    total: 42,
  },
];

function readInitialSession(): ClientSession {
  const defaultSession: ClientSession = {
    userName: 'Jan Kowalski',
    email: 'jan@student.edu.pl',
    defaultPickupPoint: 'Akademik DS-1 · wejście główne',
  };

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramUser = params.get('user')?.trim();
    const paramEmail = params.get('email')?.trim();
    if (paramUser || paramEmail) {
      const next: ClientSession = {
        ...defaultSession,
        userName: paramUser || defaultSession.userName,
        email: paramEmail || defaultSession.email,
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
        return { ...defaultSession, ...(JSON.parse(raw) as Partial<ClientSession>) };
      }
    } catch {
      // ignore storage errors
    }
  }

  return defaultSession;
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

const ClientContext = createContext<ClientContextValue | undefined>(undefined);

export function ClientProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<ClientSession>(readInitialSession);
  const [dishes, setDishes] = useState<ClientDish[]>(INITIAL_DISHES);
  const [cart, setCart] = useState<CartItem[]>([
    { dishId: 'pierogi-ruskie', quantity: 1 },
    { dishId: 'krem-z-pomidorow', quantity: 1 },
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

  const addToCart = useCallback((dishId: string) => {
    setCart((prev) => {
      const found = prev.find((item) => item.dishId === dishId);
      if (found) {
        return prev.map((item) =>
          item.dishId === dishId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { dishId, quantity: 1 }];
    });
  }, []);

  const changeQuantity = useCallback((dishId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.dishId === dishId ? { ...item, quantity: item.quantity + delta } : item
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
          return { name: dish.name, quantity: entry.quantity, unitPrice: dish.price };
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
          const ordered = cart.find((c) => c.dishId === dish.id);
          if (!ordered) return dish;
          return { ...dish, stock: Math.max(0, dish.stock - ordered.quantity) };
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
      dishes,
      cart,
      cartCount,
      addToCart,
      changeQuantity,
      placeOrder,
      orders,
    }),
    [session, updateSession, dishes, cart, cartCount, addToCart, changeQuantity, placeOrder, orders]
  );

  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
}

export function useClientContext(): ClientContextValue {
  const ctx = useContext(ClientContext);
  if (!ctx) {
    throw new Error('useClientContext must be used inside ClientProvider');
  }
  return ctx;
}
