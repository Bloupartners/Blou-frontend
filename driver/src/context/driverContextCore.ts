import { createContext, useContext } from 'react';

export type DeliveryStatus = 'Do odbioru' | 'W drodze' | 'Dostarczono';

export interface MapCoord {
  x: number;
  y: number;
}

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
  routeShort: string;
  arrivalLabel: string;
  distanceKm: number;
  etaMinutes: number;
  shiftDuration: string;
  payoutPln: number;
  dispatcherName: string;
  dispatcherInitials: string;
  dispatcherPhone: string;
  mapStart: MapCoord;
  mapWaypoints: MapCoord[];
  mapEnd: MapCoord;
}

export interface DriverSession {
  driverName: string;
  email: string;
  courierId?: string;
  partnerName?: string;
  phone?: string;
  vehicle?: string;
  routeFrom?: string;
  routeTo?: string;
  avatarUrl?: string;
  mustChangePassword?: boolean;
  inviteToken?: string;
}

export interface PendingDriverInvite {
  inviteToken: string;
  email: string;
  driverName?: string;
  partnerName?: string;
  routeFrom?: string;
  routeTo?: string;
  vehicle?: string;
}

export interface DriverContextValue {
  session: DriverSession | null;
  pendingInvite: PendingDriverInvite | null;
  loginDriver: (
    email: string,
    password?: string,
    name?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutDriver: () => void;
  changeDriverPassword: (
    currentPassword: string,
    nextPassword: string
  ) => Promise<{ ok: boolean; message: string }>;
  updateDriverAvatar: (file: File) => Promise<{ ok: boolean; message: string }>;
  removeDriverAvatar: () => Promise<void>;
  deliveries: DriverDelivery[];
  advanceStatus: (deliveryId: string) => void;
}

export const DriverContext = createContext<DriverContextValue | undefined>(undefined);

export function useDriverContext(): DriverContextValue {
  const ctx = useContext(DriverContext);
  if (!ctx) {
    throw new Error('useDriverContext must be used inside DriverProvider');
  }
  return ctx;
}
