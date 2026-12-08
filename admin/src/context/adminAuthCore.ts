import { createContext, useContext } from 'react';
import type { AdminSession } from '../utils/authStorage';

export type LogoutReason = 'manual' | 'inactivity' | null;

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  roleTitle?: string;
  avatarDataUrl?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthActionResult {
  ok: boolean;
  message?: string;
}

export interface AdminAuthContextValue {
  session: AdminSession | null;
  hasRegisteredAccounts: boolean;
  remainingMs: number;
  logoutReason: LogoutReason;
  clearLogoutReason: () => void;
  registerAdmin: (payload: RegisterPayload) => Promise<AuthActionResult>;
  loginAdmin: (payload: LoginPayload) => Promise<AuthActionResult>;
  logoutAdmin: (reason?: LogoutReason) => void;
  updateAvatar: (file: File) => Promise<AuthActionResult>;
  removeAvatar: () => void;
}

export const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
