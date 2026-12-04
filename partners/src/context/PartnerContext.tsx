import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type PartnerProductCategory = 'Dania główne' | 'Zupy' | 'Wege' | 'Desery';
export type BatchStatus = 'Zaplanowane' | 'W produkcji' | 'Gotowe';
export type VerificationStatus = 'none' | 'pending' | 'approved';

export interface PartnerProduct {
  id: string;
  name: string;
  description: string;
  category: PartnerProductCategory;
  netPrice: number;
  grossPrice: number;
  stock: number;
  pickupWindow: string;
  status: 'Aktywne' | 'Szkic' | 'Niedostępne';
}

export interface ProductionBatch {
  id: string;
  code: string;
  dishName: string;
  portions: number;
  dueTime: string;
  status: BatchStatus;
}

export interface PartnerOrder {
  id: string;
  orderCode: string;
  itemsSummary: string;
  pickupWindow: string;
  campusTarget: string;
  total: number;
  status: 'Nowe' | 'W przygotowaniu' | 'Wydane kurierowi';
}

export interface PartnerProfile {
  companyName: string;
  nip: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  pickupAddress: string;
  contractNote: string;
  verificationStatus: VerificationStatus;
  submittedAt?: string;
}

interface PartnerContextValue {
  isAuthenticated: boolean;
  loginPartner: (email: string) => void;
  logoutPartner: () => void;
  profile: PartnerProfile;
  submitAccessRequest: (
    input: Omit<PartnerProfile, 'verificationStatus' | 'submittedAt'>
  ) => void;
  approvePreviewAccount: () => void;
  updateProfile: (patch: Partial<PartnerProfile>) => void;
  products: PartnerProduct[];
  addProduct: (input: Omit<PartnerProduct, 'id' | 'status'>) => void;
  updateProductStock: (productId: string, nextStock: number) => void;
  batches: ProductionBatch[];
  addBatch: (input: { dishName: string; portions: number; dueTime: string }) => void;
  cycleBatchStatus: (batchId: string) => void;
  orders: PartnerOrder[];
  advanceOrderStatus: (orderId: string) => void;
}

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

const PartnerContext = createContext<PartnerContextValue | undefined>(undefined);

export function PartnerProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(readInitialAuth);
  const [profile, setProfile] = useState<PartnerProfile>(readInitialProfile);
  const [products, setProducts] = useState<PartnerProduct[]>(INITIAL_PRODUCTS);
  const [batches, setBatches] = useState<ProductionBatch[]>(INITIAL_BATCHES);
  const [orders, setOrders] = useState<PartnerOrder[]>(INITIAL_ORDERS);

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
      batches,
      addBatch,
      cycleBatchStatus,
      orders,
      advanceOrderStatus,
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
      batches,
      addBatch,
      cycleBatchStatus,
      orders,
      advanceOrderStatus,
    ]
  );

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
}

export function usePartnerContext(): PartnerContextValue {
  const ctx = useContext(PartnerContext);
  if (!ctx) {
    throw new Error('usePartnerContext must be used inside PartnerProvider');
  }
  return ctx;
}
