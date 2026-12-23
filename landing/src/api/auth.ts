import { TOKEN_KEY, apiFetch } from './client';

export type GoogleClientType = 'LANDING' | 'WEBAPP';

export interface GoogleAuthRequest {
  idToken: string;
  clientType: GoogleClientType;
}

export interface CustomerAuthUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  roles: string[];
  authProvider?: 'google' | 'password';
  emailVerified?: boolean;
  defaultPickupPoint?: string;
}

export interface GoogleAuthResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  newUser: boolean;
  user: CustomerAuthUser;
}

export async function authenticateWithGoogle(
  idToken: string,
  clientType: GoogleClientType
): Promise<GoogleAuthResponse> {
  const payload: GoogleAuthRequest = { idToken, clientType };
  const data = await apiFetch<GoogleAuthResponse>('/api/v1/auth/google', {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  if (data.accessToken) {
    try {
      localStorage.setItem(TOKEN_KEY, data.accessToken);
    } catch {
      // ignore storage errors
    }
  }

  return data;
}

export async function logoutAuth(): Promise<void> {
  try {
    await apiFetch<void>('/api/v1/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Best-effort logout when backend is offline in dev
  } finally {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
  }
}
