import { authenticateWithGoogle, logoutAuth, type GoogleClientType } from '../api/auth';
import { ApiError } from '../api/client';

export interface GoogleJwtPayload {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export interface GoogleCustomerUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  roles: string[];
  emailVerified?: boolean;
  defaultPickupPoint?: string;
}

export type ExchangeGoogleResult =
  | {
      mode: 'backend';
      accessToken: string;
      newUser: boolean;
      user: GoogleCustomerUser;
    }
  | {
      mode: 'dev-local';
      newUser: boolean;
      user: GoogleCustomerUser;
    };

export interface GoogleCredentialResponse {
  credential?: string;
  select_by?: string;
}

export interface GoogleButtonConfig {
  type?: 'standard' | 'icon';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  locale?: string;
  width?: number;
  logo_alignment?: 'left' | 'center';
}

interface GoogleIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: 'popup' | 'redirect';
    context?: 'signin' | 'signup' | 'use';
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: GoogleButtonConfig) => void;
  prompt: () => void;
  disableAutoSelect: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleIdApi;
      };
    };
  }
}

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let gsiScriptPromise: Promise<GoogleIdApi> | null = null;

export function getGoogleClientId(): string {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim();
}

export function loadGoogleGsiScript(): Promise<GoogleIdApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In jest dostępny wyłącznie w przeglądarce.'));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id);
  }

  if (gsiScriptPromise) {
    return gsiScriptPromise;
  }

  gsiScriptPromise = new Promise<GoogleIdApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GSI_SCRIPT_SRC}"]`
    );

    const handleReady = () => {
      if (window.google?.accounts?.id) {
        resolve(window.google.accounts.id);
      } else {
        gsiScriptPromise = null;
        reject(new Error('Nie udało się zainicjować Google Identity Services.'));
      }
    };

    const handleError = () => {
      gsiScriptPromise = null;
      reject(
        new Error(
          'Nie udało się pobrać modułu logowania Google. Sprawdź połączenie lub bloker reklam.'
        )
      );
    };

    if (existing) {
      if (window.google?.accounts?.id) {
        resolve(window.google.accounts.id);
        return;
      }
      existing.addEventListener('load', handleReady, { once: true });
      existing.addEventListener('error', handleError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', handleReady, { once: true });
    script.addEventListener('error', handleError, { once: true });
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export function decodeJwtPayload(token: string): GoogleJwtPayload {
  const parts = token.split('.');
  if (parts.length < 2 || !parts[1]) {
    throw new Error('Otrzymano nieprawidłowy token Google.');
  }

  const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  const json = new TextDecoder('utf-8').decode(bytes);
  return JSON.parse(json) as GoogleJwtPayload;
}

function buildDevUserFromToken(idToken: string): GoogleCustomerUser {
  const payload = decodeJwtPayload(idToken);
  const email = payload.email?.trim() || '';
  const fallbackName = email.split('@')[0]?.trim() || 'Klient Google';

  if (!email) {
    throw new Error('Token Google nie zawiera adresu e-mail.');
  }

  return {
    id: payload.sub ? `google-${payload.sub}` : `google-dev-${Date.now()}`,
    fullName: payload.name?.trim() || fallbackName,
    email,
    avatarUrl: payload.picture?.trim() || undefined,
    roles: ['CUSTOMER'],
    emailVerified: payload.email_verified !== false,
  };
}

function mapApiErrorMessage(err: ApiError): string {
  if (err.code === 'GOOGLE_AUTH_CUSTOMERS_ONLY') {
    return 'Logowanie przez Google jest dostępne wyłącznie dla kont klientów. Dla kont restauracji, kurierów i administratorów użyj e-maila i hasła.';
  }
  if (err.status === 403) {
    return err.message || 'To konto nie ma dostępu do logowania przez Google w portalu klienta.';
  }
  if (err.status === 401) {
    return err.message || 'Nie udało się zweryfikować tokenu Google. Spróbuj ponownie.';
  }
  if (err.status === 409) {
    return (
      err.message ||
      'Konto z tym adresem e-mail istnieje już z inną metodą logowania. Zaloguj się e-mailem i hasłem.'
    );
  }
  return err.message || 'Nie udało się dokończyć logowania przez Google. Spróbuj ponownie.';
}

export async function exchangeGoogleIdToken(
  idToken: string,
  clientType: GoogleClientType
): Promise<ExchangeGoogleResult> {
  try {
    const data = await authenticateWithGoogle(idToken, clientType);
    const fallback = buildDevUserFromToken(idToken);
    return {
      mode: 'backend',
      accessToken: data.accessToken,
      newUser: data.newUser,
      user: {
        id: data.user?.id || fallback.id,
        fullName: data.user?.fullName?.trim() || fallback.fullName,
        email: data.user?.email?.trim() || fallback.email,
        avatarUrl: data.user?.avatarUrl ?? fallback.avatarUrl,
        roles: data.user?.roles ?? ['CUSTOMER'],
        emailVerified: data.user?.emailVerified ?? fallback.emailVerified,
        defaultPickupPoint: data.user?.defaultPickupPoint,
      },
    };
  } catch (error) {
    if (
      import.meta.env.DEV &&
      error instanceof ApiError &&
      (error.status === 0 || error.status === 404 || error.status === 501)
    ) {
      return {
        mode: 'dev-local',
        newUser: false,
        user: buildDevUserFromToken(idToken),
      };
    }

    if (error instanceof ApiError) {
      throw new Error(mapApiErrorMessage(error), { cause: error });
    }

    throw error instanceof Error
      ? error
      : new Error('Nie udało się dokończyć logowania przez Google.');
  }
}

export function disableGoogleAutoSelect(): void {
  try {
    window.google?.accounts?.id?.disableAutoSelect();
  } catch {
    // ignore if GIS script is not loaded
  }
}

export { logoutAuth };
