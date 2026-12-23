import { createContext, useContext } from 'react';

export type PartnerProductCategory = 'Dania główne' | 'Zupy' | 'Wege' | 'Desery';
export type BatchStatus = 'Zaplanowane' | 'W produkcji' | 'Gotowe';
export type VerificationStatus = 'none' | 'pending' | 'approved';
export type CourierStatus = 'W trasie' | 'Oczekuje na odbiór' | 'Dostępny' | 'Przerwa';
export type CourierVehicle =
  | 'Rower elektryczny'
  | 'Rower miejski'
  | 'Skuter'
  | 'Samochód osobowy'
  | 'Samochód dostawczy / Van'
  | 'Ciężarówka'
  | 'Samochód kompaktowy';
export type CalendarEventKind = 'Produkcja' | 'Odbiór kurierski' | 'Dostawa grupowa';

export interface CourierPortalAccess {
  enabled: boolean;
  inviteToken: string;
  inviteUrl: string;
  tempPassword: string;
  mustChangePassword: boolean;
  grantedAt: string;
}

export interface CourierRemovalRequestInfo {
  id: string;
  reason: string;
  note?: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PartnerCourier {
  id: string;
  name: string;
  initials: string;
  vehicle: CourierVehicle;
  status: CourierStatus;
  currentZone: string;
  assignedOrder: string;
  eta: string;
  deliveriesToday: number;
  rating: number;
  phone: string;
  workEmail?: string;
  routeFrom?: string;
  routeTo?: string;
  avatarUrl?: string;
  portalAccess?: CourierPortalAccess;
  removalRequest?: CourierRemovalRequestInfo;
}

export interface GrantCourierAccessInput {
  courierId?: string;
  firstName: string;
  lastName: string;
  routeFrom: string;
  routeTo: string;
  vehicle: CourierVehicle;
  phone: string;
  workEmail: string;
  tempPassword: string;
}

export interface PartnerCalendarEvent {
  id: string;
  date: string;
  time: string;
  title: string;
  location: string;
  kind: CalendarEventKind;
  portions?: number;
  courierName?: string;
}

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

export interface PartnerContextValue {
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
  disableProduct: (productId: string) => void;
  batches: ProductionBatch[];
  addBatch: (input: { dishName: string; portions: number; dueTime: string }) => void;
  cycleBatchStatus: (batchId: string) => void;
  setBatchStatus: (batchId: string, status: BatchStatus) => void;
  updateBatch: (
    batchId: string,
    patch: { dishName?: string; portions?: number; dueTime?: string }
  ) => void;
  orders: PartnerOrder[];
  advanceOrderStatus: (orderId: string) => void;
  couriers: PartnerCourier[];
  cycleCourierStatus: (courierId: string) => void;
  grantCourierAccess: (input: GrantCourierAccessInput) => Promise<PartnerCourier>;
  requestCourierRemoval: (input: {
    courierId: string;
    reason: string;
    note?: string;
  }) => Promise<void>;
  calendarEvents: PartnerCalendarEvent[];
  addCalendarEvent: (input: Omit<PartnerCalendarEvent, 'id'>) => void;
}

export const PartnerContext = createContext<PartnerContextValue | undefined>(undefined);

export function usePartnerContext(): PartnerContextValue {
  const ctx = useContext(PartnerContext);
  if (!ctx) {
    throw new Error('usePartnerContext must be used inside PartnerProvider');
  }
  return ctx;
}
