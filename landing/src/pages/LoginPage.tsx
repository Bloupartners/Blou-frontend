import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';
import { Logo } from '../components/layout/Logo';
import { useAppContext } from '../context/appContextCore';
import { buildExternalUrl, getPortalHostLabel, redirectToPortal } from '../utils/domains';
import { exchangeGoogleIdToken } from '../utils/googleAuth';
import './LoginPage.css';

type AuthMode = 'login' | 'register';
type LoginRole = 'client' | 'driver';

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  consent?: string;
}

export interface LoginPageProps {
  initialMode?: AuthMode;
}

export function LoginPage({ initialMode = 'login' }: LoginPageProps) {
  const { loginAs } = useAppContext();

  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);
  const [loginRole, setLoginRole] = useState<LoginRole>('client');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(true);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const isRegister = authMode === 'register';
  const showGoogleAuth = isRegister || loginRole === 'client';
  const partnersLoginUrl = buildExternalUrl('partners');
  const partnerRegisterUrl = buildExternalUrl('partners', '/register');

  function switchMode(nextMode: AuthMode) {
    setAuthMode(nextMode);
    setErrors({});
    setGoogleError(null);
    setForgotNotice(false);
  }

  async function handleGoogleCredential(idToken: string) {
    setGoogleError(null);
    setIsGoogleLoading(true);
    try {
      const result = await exchangeGoogleIdToken(idToken, 'LANDING');
      loginAs({
        userName: result.user.fullName,
        role: 'client',
      });
      setIsRedirecting(true);
      const query: Record<string, string> = {
        user: result.user.fullName,
        email: result.user.email,
        provider: 'google',
      };
      if (result.user.avatarUrl) {
        query.avatar = result.user.avatarUrl;
      }
      if (result.mode === 'dev-local') {
        query.pendingSync = 'true';
      }
      window.setTimeout(() => {
        redirectToPortal('webapp', '/', query);
      }, 260);
    } catch (err) {
      setGoogleError(
        err instanceof Error
          ? err.message
          : 'Nie udało się dokończyć logowania przez Google. Spróbuj ponownie.'
      );
    } finally {
      setIsGoogleLoading(false);
    }
  }

  function handleDevGooglePreview() {
    setGoogleError(null);
    loginAs({
      userName: 'Jan Kowalski',
      role: 'client',
    });
    setIsRedirecting(true);
    window.setTimeout(() => {
      redirectToPortal('webapp', '/', {
        user: 'Jan Kowalski',
        email: 'jan.kowalski@gmail.com',
        provider: 'google',
        pendingSync: 'true',
      });
    }, 260);
  }

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};

    if (isRegister && !fullName.trim()) {
      nextErrors.fullName = 'Podaj imię i nazwisko.';
    }

    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Podaj poprawny adres e-mail.';
    }

    if (!password.trim() || (isRegister && password.trim().length < 8)) {
      nextErrors.password = isRegister
        ? 'Hasło musi mieć minimum 8 znaków.'
        : 'Wpisz swoje hasło.';
    }

    if (isRegister && !consent) {
      nextErrors.consent = 'Zgoda na regulamin jest wymagana do założenia konta.';
    }

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const derivedName =
      fullName.trim() ||
      email.split('@')[0]?.trim() ||
      (loginRole === 'driver' ? 'Kurier Blou' : 'Klient Blou');

    if (isRegister) {
      loginAs({
        userName: derivedName,
        role: 'client',
      });
      setIsRedirecting(true);
      window.setTimeout(() => {
        redirectToPortal('webapp', '/', { user: derivedName, email: email.trim() });
      }, 260);
      return;
    }

    if (loginRole === 'driver') {
      setIsRedirecting(true);
      window.setTimeout(() => {
        redirectToPortal('driver', '/', { user: derivedName, email: email.trim() });
      }, 260);
      return;
    }

    loginAs({
      userName: derivedName,
      role: 'client',
    });
    setIsRedirecting(true);
    window.setTimeout(() => {
      redirectToPortal('webapp', '/', { user: derivedName, email: email.trim() });
    }, 260);
  }

  if (isRedirecting) {
    const targetLabel =
      !isRegister && loginRole === 'driver'
        ? getPortalHostLabel('driver')
        : getPortalHostLabel('webapp');

    return (
      <div className="view-loader" role="status" aria-live="polite">
        <Logo variant="light" />
        <p className="view-loader__label">PRZEKIEROWANIE DO {targetLabel}</p>
        <div className="view-loader__track">
          <div className="view-loader__bar" />
        </div>
      </div>
    );
  }

  return (
    <div className="blou-auth-screen">
      <header className="blou-auth-topbar">
        <div className="blou-auth-topbar__inner">
          <Logo to="/" />
          <nav aria-label="Nawigacja strony głównej" className="blou-auth-topbar__nav">
            <Link to="/#lokalne-menu" className="blou-nav__link">
              Lokalne menu
            </Link>
            <Link to="/#jak-to-dziala" className="blou-nav__link">
              Jak to działa
            </Link>
            <a href={partnerRegisterUrl} className="blou-nav__link">
              Dla restauracji
            </a>
          </nav>
          <div className="blou-auth-topbar__actions">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`blou-auth-topbar__tab ${!isRegister ? 'blou-auth-topbar__tab--active' : ''}`}
            >
              Zaloguj się
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`blou-auth-topbar__tab ${isRegister ? 'blou-auth-topbar__tab--active' : ''}`}
            >
              Załóż konto
            </button>
          </div>
        </div>
      </header>

      <div className="blou-auth-center">
        <div className="blou-auth-card" role="region" aria-labelledby="auth-heading">
          <div className="blou-auth-card__brand">
            <Logo to="/" />
          </div>

          <h1 id="auth-heading" className="blou-auth-card__title">
            {isRegister ? 'Załóż konto klienta' : 'Witaj ponownie'}
          </h1>
          <p className="blou-auth-card__lead">
            {isRegister
              ? 'Dobre jedzenie na kampusie zaczyna się od jednego konta.'
              : 'Zaloguj się, aby zamawiać na kampusie lub obsługiwać dostawy.'}
          </p>

          <div role="tablist" aria-label="Tryb autoryzacji" className="blou-auth-tabs">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => switchMode('login')}
              className={`blou-auth-tab ${!isRegister ? 'blou-auth-tab--active' : ''}`}
            >
              Zaloguj się
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => switchMode('register')}
              className={`blou-auth-tab ${isRegister ? 'blou-auth-tab--active' : ''}`}
            >
              Załóż konto
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="blou-auth-form">
            {!isRegister && (
              <div className="blou-auth-field">
                <span className="blou-auth-label">LOGUJĘ SIĘ DO PORTALU</span>
                <div role="group" aria-label="Wybór portalu logowania" className="blou-role-grid">
                  <button
                    type="button"
                    aria-pressed={loginRole === 'client'}
                    onClick={() => setLoginRole('client')}
                    className={`blou-role-btn ${loginRole === 'client' ? 'blou-role-btn--active' : ''}`}
                  >
                    <span className="blou-role-btn__name">Klient</span>
                    <span className="blou-role-btn__domain">{getPortalHostLabel('webapp')}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={loginRole === 'driver'}
                    onClick={() => {
                      setLoginRole('driver');
                      setGoogleError(null);
                    }}
                    className={`blou-role-btn ${loginRole === 'driver' ? 'blou-role-btn--active' : ''}`}
                  >
                    <span className="blou-role-btn__name">Kurier / Dostawca</span>
                    <span className="blou-role-btn__domain">{getPortalHostLabel('driver')}</span>
                  </button>
                </div>
              </div>
            )}

            {showGoogleAuth && (
              <div className="blou-auth-google-section">
                <GoogleSignInButton
                  variant="dark"
                  isLoading={isGoogleLoading}
                  onCredential={handleGoogleCredential}
                  onDevPreview={handleDevGooglePreview}
                />
                {googleError && (
                  <p className="blou-auth-error" role="alert" aria-live="polite">
                    {googleError}
                  </p>
                )}
                <div className="blou-auth-divider" aria-hidden="true">
                  <span>lub e-mail i hasło</span>
                </div>
              </div>
            )}

            {isRegister && (
              <div className="blou-auth-field">
                <label htmlFor="auth-fullname" className="blou-auth-label">
                  IMIĘ I NAZWISKO
                </label>
                <input
                  id="auth-fullname"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Jan Kowalski…"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="blou-auth-input"
                />
                {errors.fullName && <p className="blou-auth-error">{errors.fullName}</p>}
              </div>
            )}

            <div className="blou-auth-field">
              <label htmlFor="auth-email" className="blou-auth-label">
                ADRES E-MAIL
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                placeholder="jan@example.pl…"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="blou-auth-input"
              />
              {errors.email && <p className="blou-auth-error">{errors.email}</p>}
            </div>

            <div className="blou-auth-field">
              <label htmlFor="auth-password" className="blou-auth-label">
                HASŁO
              </label>
              <input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder={isRegister ? 'Minimum 8 znaków…' : '••••••••••'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="blou-auth-input"
              />
              {errors.password && <p className="blou-auth-error">{errors.password}</p>}
            </div>

            {!isRegister && (
              <div className="blou-auth-inline-row">
                <button
                  type="button"
                  onClick={() => setForgotNotice(true)}
                  className="blou-auth-text-btn"
                >
                  Nie pamiętasz hasła?
                </button>
              </div>
            )}

            {forgotNotice && (
              <p className="blou-auth-note" role="status" aria-live="polite">
                Link do zresetowania hasła zostanie wysłany na podany adres e-mail po podłączeniu
                API.
              </p>
            )}

            {isRegister && (
              <div className="blou-auth-field">
                <label className="blou-auth-check">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>Akceptuję regulamin i politykę prywatności Blou.</span>
                </label>
                {errors.consent && <p className="blou-auth-error">{errors.consent}</p>}
              </div>
            )}

            <button type="submit" className="blou-btn-sand blou-auth-submit">
              {isRegister
                ? 'Utwórz konto klienta →'
                : loginRole === 'driver'
                  ? 'Zaloguj do panelu kuriera →'
                  : 'Zaloguj do Web App →'}
            </button>
          </form>

          <div className="blou-auth-footer-links">
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="blou-auth-text-btn"
            >
              {isRegister ? 'Masz już konto? Zaloguj się' : 'Nie masz konta? Załóż konto klienta'}
            </button>

            <p className="blou-auth-domain-hint">
              {isRegister
                ? 'Rejestracja restauracji odbywa się wyłącznie przez przycisk „Dołącz jako partner” w domenie partnerskiej.'
                : 'Po zalogowaniu nastąpi przekierowanie do wybranej domeny.'}
            </p>

            <a href={partnersLoginUrl} className="blou-auth-partner-link">
              Prowadzisz restaurację? Przejdź do {getPortalHostLabel('partners')} →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
