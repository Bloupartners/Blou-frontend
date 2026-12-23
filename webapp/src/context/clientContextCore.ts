import { createContext, useContext } from 'react';

export type DishCategory =
  | 'Wszystkie'
  | 'Bowle'
  | 'Wrapy'
  | 'Bagietki'
  | 'Sałatki'
  | 'Kanapki'
  | 'Sushi';

export type AuthProvider = 'guest' | 'password' | 'google';

export interface ClientDish {
  id: string;
  name: string;
  badge: string;
  shortDesc: string;
  detailDesc: string;
  category: Exclude<DishCategory, 'Wszystkie'>;
  vendorName: string;
  pickupWindow: string;
  price: number;
  stock: number;
  image: string;
  isVeg: boolean;
  bases: string[];
  sauces: string[];
}

export interface CartItem {
  key: string;
  dishId: string;
  quantity: number;
  base?: string;
  sauce?: string;
}

export interface AddToCartOptions {
  quantity?: number;
  base?: string;
  sauce?: string;
}

export interface ClientOrder {
  id: string;
  pickupCode: string;
  createdAt: string;
  vendorName: string;
  pickupPoint: string;
  pickupTime: string;
  status: 'Przyjęte' | 'W przygotowaniu' | 'W drodze' | 'Gotowe do odbioru';
  items: { name: string; quantity: number; unitPrice: number; details?: string }[];
  total: number;
}

export interface ClientSession {
  isAuthenticated: boolean;
  authProvider: AuthProvider;
  userId?: string;
  userName: string;
  email: string;
  avatarUrl?: string;
  emailVerified?: boolean;
  pendingBackendSync?: boolean;
  defaultPickupPoint: string;
}

export interface ClientContextValue {
  session: ClientSession;
  updateSession: (patch: Partial<ClientSession>) => void;
  signInWithGoogle: (idToken: string) => Promise<{ pendingBackendSync: boolean }>;
  signInDevGooglePreview: () => void;
  signInWithEmail: (userName: string, email: string) => void;
  logout: () => Promise<void>;
  dishes: ClientDish[];
  cart: CartItem[];
  cartCount: number;
  addToCart: (dishId: string, options?: AddToCartOptions) => void;
  changeQuantity: (cartKey: string, delta: number) => void;
  placeOrder: (pickupPoint: string, pickupTime: string) => ClientOrder | null;
  orders: ClientOrder[];
}

export const ClientContext = createContext<ClientContextValue | undefined>(undefined);

export function useClientContext(): ClientContextValue {
  const ctx = useContext(ClientContext);
  if (!ctx) {
    throw new Error('useClientContext must be used inside ClientProvider');
  }
  return ctx;
}
