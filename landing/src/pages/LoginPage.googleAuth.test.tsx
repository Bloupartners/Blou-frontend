import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_KEY } from '../api/client';
import { AppProvider } from '../context/AppContext';
import { decodeJwtPayload, exchangeGoogleIdToken } from '../utils/googleAuth';
import { LoginPage } from './LoginPage';

function makeFakeJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  return `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode(payload)}.sig`;
}

function renderLogin(initialMode: 'login' | 'register' = 'login') {
  return render(
    <MemoryRouter>
      <AppProvider>
        <LoginPage initialMode={initialMode} />
      </AppProvider>
    </MemoryRouter>
  );
}

describe('Client-only Google Sign-In', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders Google Sign-In button for Client login and hides it for Driver login', () => {
    renderLogin('login');

    expect(screen.getByRole('button', { name: /kontynuuj z google/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /kurier \/ dostawca/i }));
    expect(screen.queryByRole('button', { name: /kontynuuj z google/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^klient/i }));
    expect(screen.getByRole('button', { name: /kontynuuj z google/i })).toBeInTheDocument();
  });

  it('renders Google Sign-In button on Client registration', () => {
    renderLogin('register');
    expect(screen.getByRole('button', { name: /kontynuuj z google/i })).toBeInTheDocument();
  });

  it('decodes UTF-8 Polish characters from a Google JWT payload', () => {
    const token = makeFakeJwt({
      sub: '123456',
      email: 'lukasz.zak@gmail.com',
      email_verified: true,
      name: 'Łukasz Żak',
      picture: 'https://lh3.googleusercontent.com/avatar.png',
    });

    const decoded = decodeJwtPayload(token);
    expect(decoded.name).toBe('Łukasz Żak');
    expect(decoded.email).toBe('lukasz.zak@gmail.com');
    expect(decoded.email_verified).toBe(true);
  });

  it('exchanges Google token with backend and stores accessToken', async () => {
    const token = makeFakeJwt({
      sub: 'g-1',
      email: 'anna@gmail.com',
      name: 'Anna Nowak',
      email_verified: true,
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          accessToken: 'blou-access-jwt',
          tokenType: 'Bearer',
          expiresIn: 900,
          newUser: true,
          user: {
            id: 'u-1',
            fullName: 'Anna Nowak',
            email: 'anna@gmail.com',
            avatarUrl: 'https://lh3.googleusercontent.com/anna.png',
            roles: ['CUSTOMER'],
            emailVerified: true,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await exchangeGoogleIdToken(token, 'LANDING');
    expect(result.mode).toBe('backend');
    expect(result.newUser).toBe(true);
    expect(result.user.fullName).toBe('Anna Nowak');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('blou-access-jwt');

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/v1\/auth\/google$/);
    expect(init.credentials).toBe('include');
    expect(JSON.parse(String(init.body))).toEqual({ idToken: token, clientType: 'LANDING' });
  });

  it('shows customer-only error on 403 GOOGLE_AUTH_CUSTOMERS_ONLY', async () => {
    const token = makeFakeJwt({ sub: 'g-2', email: 'partner@restauracja.pl' });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            title: 'Forbidden',
            status: 403,
            code: 'GOOGLE_AUTH_CUSTOMERS_ONLY',
            detail: 'Google Sign-In is enabled only for customer accounts.',
          }),
          { status: 403, headers: { 'Content-Type': 'application/problem+json' } }
        )
      )
    );

    await expect(exchangeGoogleIdToken(token, 'LANDING')).rejects.toThrow(
      /wyłącznie dla kont klientów/i
    );
  });

  it('falls back to dev-local preview when backend returns 404 in dev', async () => {
    const token = makeFakeJwt({
      sub: 'g-3',
      email: 'student@gmail.com',
      name: 'Maja Wiśniewska',
      email_verified: true,
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 404 }))
    );

    const result = await exchangeGoogleIdToken(token, 'LANDING');
    expect(result.mode).toBe('dev-local');
    expect(result.user.fullName).toBe('Maja Wiśniewska');
    expect(result.user.email).toBe('student@gmail.com');
  });
});
