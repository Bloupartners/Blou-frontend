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
}

export interface DriverContextValue {
  session: DriverSession | null;
  loginDriver: (email: string, name?: string) => void;
  logoutDriver: () => void;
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
