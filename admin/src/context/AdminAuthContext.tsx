import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AdminAuthContext,
  type AdminAuthContextValue,
  type AuthActionResult,
  type LoginPayload,
  type LogoutReason,
  type RegisterPayload,
} from './adminAuthCore';
import {
  ACCOUNTS_STORAGE_KEY,
  INACTIVITY_LIMIT_MS,
  SESSION_STORAGE_KEY,
  hashPassword,
  processAvatarFile,
  readAccounts,
  readValidSession,
  writeAccounts,
  writeSession,
  type AdminAccount,
  type AdminSession,
} from '../utils/authStorage';

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => readValidSession(), []);
  const [session, setSession] = useState<AdminSession | null>(initial.session);
  const [hasRegisteredAccounts, setHasRegisteredAccounts] = useState<boolean>(
    () => readAccounts().length > 0
  );
  const [logoutReason, setLogoutReason] = useState<LogoutReason>(
    initial.expired ? 'inactivity' : null
  );
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    initial.session
      ? Math.max(0, INACTIVITY_LIMIT_MS - (Date.now() - initial.session.lastActivityAt))
      : INACTIVITY_LIMIT_MS
  );

  const lastWriteRef = useRef<number>(0);

  const logoutAdmin = useCallback((reason: LogoutReason = 'manual') => {
    writeSession(null);
    setSession(null);
    setLogoutReason(reason);
    setRemainingMs(INACTIVITY_LIMIT_MS);
  }, []);

  const clearLogoutReason = useCallback(() => {
    setLogoutReason(null);
  }, []);

  const registerAdmin = useCallback(async (payload: RegisterPayload): Promise<AuthActionResult> => {
    const cleanName = payload.fullName.trim();
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanRole = payload.roleTitle?.trim() || 'Operations Administrator';

    if (!cleanName) {
      return { ok: false, message: 'Please enter your full name.' };
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, message: 'Please enter a valid work email address.' };
    }
    if (payload.password.length < 8) {
      return { ok: false, message: 'Password must be at least 8 characters long.' };
    }

    const existing = readAccounts();
    if (existing.some((acc) => acc.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'An administrator with this email is already registered.' };
    }

    const passwordHash = await hashPassword(payload.password);
    const created: AdminAccount = {
      id: `adm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: cleanName,
      email: cleanEmail,
      passwordHash,
      roleTitle: cleanRole,
      avatarDataUrl: payload.avatarDataUrl,
      createdAt: new Date().toISOString(),
    };

    writeAccounts([...existing, created]);
    setHasRegisteredAccounts(true);
    setLogoutReason(null);

    return {
      ok: true,
      message:
        'Registration complete! Log in with your new credentials to access the Blou Admin Dashboard.',
    };
  }, []);

  const loginAdmin = useCallback(async (payload: LoginPayload): Promise<AuthActionResult> => {
    const cleanEmail = payload.email.trim().toLowerCase();
    const accounts = readAccounts();

    if (accounts.length === 0) {
      return {
        ok: false,
        message: 'No administrator accounts exist yet. Please register first.',
      };
    }

    const account = accounts.find((acc) => acc.email.toLowerCase() === cleanEmail);
    if (!account) {
      return {
        ok: false,
        message: 'Account not found. Please register an administrator account first.',
      };
    }

    const passwordHash = await hashPassword(payload.password);
    if (account.passwordHash !== passwordHash) {
      return { ok: false, message: 'Invalid password. Please try again.' };
    }

    const now = Date.now();
    const nextSession: AdminSession = {
      accountId: account.id,
      email: account.email,
      fullName: account.fullName,
      roleTitle: account.roleTitle,
      avatarDataUrl: account.avatarDataUrl,
      loggedInAt: now,
      lastActivityAt: now,
    };

    writeSession(nextSession);
    lastWriteRef.current = now;
    setSession(nextSession);
    setLogoutReason(null);
    setRemainingMs(INACTIVITY_LIMIT_MS);
    return { ok: true };
  }, []);

  const updateAvatar = useCallback(
    async (file: File): Promise<AuthActionResult> => {
      if (!session) return { ok: false, message: 'Please log in first.' };
      try {
        const avatarDataUrl = await processAvatarFile(file);
        const now = Date.now();
        const nextSession: AdminSession = {
          ...session,
          avatarDataUrl,
          lastActivityAt: now,
        };
        writeSession(nextSession);
        setSession(nextSession);

        const accounts = readAccounts();
        writeAccounts(
          accounts.map((acc) =>
            acc.id === session.accountId ? { ...acc, avatarDataUrl } : acc
          )
        );
        return { ok: true, message: 'Profile picture saved.' };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : 'Failed to process image.',
        };
      }
    },
    [session]
  );

  const removeAvatar = useCallback(() => {
    if (!session) return;
    const now = Date.now();
    const nextSession: AdminSession = {
      ...session,
      avatarDataUrl: undefined,
      lastActivityAt: now,
    };
    writeSession(nextSession);
    setSession(nextSession);

    const accounts = readAccounts();
    writeAccounts(
      accounts.map((acc) =>
        acc.id === session.accountId ? { ...acc, avatarDataUrl: undefined } : acc
      )
    );
  }, [session]);

  // Activity tracking & 15-minute inactivity auto-logout
  useEffect(() => {
    if (!session) return;

    const recordActivity = () => {
      const now = Date.now();
      if (now - lastWriteRef.current < 5000) return;
      lastWriteRef.current = now;
      setSession((prev) => {
        if (!prev) return null;
        const updated = { ...prev, lastActivityAt: now };
        writeSession(updated);
        return updated;
      });
      setRemainingMs(INACTIVITY_LIMIT_MS);
    };

    const events: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];
    events.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - session.lastActivityAt;
      const left = Math.max(0, INACTIVITY_LIMIT_MS - elapsed);
      setRemainingMs(left);
      if (left <= 0) {
        logoutAdmin('inactivity');
      }
    }, 1000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      window.clearInterval(interval);
    };
  }, [session, logoutAdmin]);

  // Sync session & accounts across tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === ACCOUNTS_STORAGE_KEY) {
        setHasRegisteredAccounts(readAccounts().length > 0);
      }
      if (e.key === SESSION_STORAGE_KEY) {
        const res = readValidSession();
        setSession(res.session);
        if (!res.session && res.expired) {
          setLogoutReason('inactivity');
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      session,
      hasRegisteredAccounts,
      remainingMs,
      logoutReason,
      clearLogoutReason,
      registerAdmin,
      loginAdmin,
      logoutAdmin,
      updateAvatar,
      removeAvatar,
    }),
    [
      session,
      hasRegisteredAccounts,
      remainingMs,
      logoutReason,
      clearLogoutReason,
      registerAdmin,
      loginAdmin,
      logoutAdmin,
      updateAvatar,
      removeAvatar,
    ]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
