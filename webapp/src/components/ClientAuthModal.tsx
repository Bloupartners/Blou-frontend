import { useEffect, useState, type FormEvent } from 'react';
import { useClientContext } from '../context/clientContextCore';
import { GoogleSignInButton } from './GoogleSignInButton';

type ModalMode = 'login' | 'register';

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
}

export interface ClientAuthModalProps {
  open: boolean;
  initialMode?: ModalMode;
  onClose: () => void;
  onAuthenticated?: () => void;
}

function ClientAuthModalContent({
  initialMode,
  onClose,
  onAuthenticated,
}: {
  initialMode: ModalMode;
  onClose: () => void;
  onAuthenticated?: () => void;
}) {
  const { signInWithGoogle, signInDevGooglePreview, signInWithEmail } = useClientContext();

  const [mode, setMode] = useState<ModalMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const isRegister = mode === 'register';

  function switchMode(next: ModalMode) {
    setMode(next);
    setErrors({});
    setGoogleError(null);
  }

  async function handleGoogleCredential(idToken: string) {
    setGoogleError(null);
    setIsGoogleLoading(true);
    try {
      await signInWithGoogle(idToken);
      onAuthenticated?.();
      onClose();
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

  function handleDevPreview() {
    setGoogleError(null);
    signInDevGooglePreview();
    onAuthenticated?.();
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    signInWithEmail(fullName.trim(), email.trim());
    onAuthenticated?.();
    onClose();
  }

  return (
    <div
      className="webapp-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="webapp-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="webapp-auth-title"
      >
        <div className="webapp-modal-head">
          <span className="blou-wordmark webapp-modal-wordmark" translate="no">
            Blou
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij okno logowania"
            className="webapp-modal-close"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div>
          <h2 id="webapp-auth-title" className="webapp-modal-title">
            {isRegister ? 'Załóż konto klienta' : 'Zaloguj się do Blou'}
          </h2>
          <p className="webapp-modal-lead">
            {isRegister
              ? 'Zamawiaj szybciej na kampusie — wyłącznie dla klientów.'
              : 'Zaloguj się kontem Google lub e-mailem, aby zarządzać zamówieniami.'}
          </p>
        </div>

        <div role="tablist" aria-label="Tryb logowania klienta" className="webapp-auth-tabs">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            onClick={() => switchMode('login')}
            className={`webapp-auth-tab ${!isRegister ? 'webapp-auth-tab--active' : ''}`}
          >
            Zaloguj się
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            onClick={() => switchMode('register')}
            className={`webapp-auth-tab ${isRegister ? 'webapp-auth-tab--active' : ''}`}
          >
            Załóż konto
          </button>
        </div>

        <GoogleSignInButton
          variant="light"
          isLoading={isGoogleLoading}
          onCredential={handleGoogleCredential}
          onDevPreview={handleDevPreview}
        />

        {googleError && (
          <div className="webapp-modal-error" role="alert" aria-live="polite">
            {googleError}
          </div>
        )}

        <div className="webapp-auth-divider" aria-hidden="true">
          <span>lub e-mail i hasło</span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="webapp-modal-form">
          {isRegister && (
            <div>
              <label htmlFor="modal-fullname" className="webapp-field-label">
                IMIĘ I NAZWISKO
              </label>
              <input
                id="modal-fullname"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Jan Kowalski…"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="webapp-input"
              />
              {errors.fullName && <p className="webapp-field-error">{errors.fullName}</p>}
            </div>
          )}

          <div>
            <label htmlFor="modal-email" className="webapp-field-label">
              ADRES E-MAIL
            </label>
            <input
              id="modal-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="jan@student.edu.pl…"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="webapp-input"
            />
            {errors.email && <p className="webapp-field-error">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="modal-password" className="webapp-field-label">
              HASŁO
            </label>
            <input
              id="modal-password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'Minimum 8 znaków…' : '••••••••'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="webapp-input"
            />
            {errors.password && <p className="webapp-field-error">{errors.password}</p>}
          </div>

          <button type="submit" disabled={isGoogleLoading} className="webapp-primary-btn">
            {isRegister ? 'Utwórz konto klienta →' : 'Zaloguj się →'}
          </button>
        </form>

        <p className="webapp-modal-footnote">
          Logowanie przez Google jest dostępne wyłącznie dla klientów zamawiających na{' '}
          <span translate="no">app.blou.pl</span>.
        </p>
      </div>
    </div>
  );
}

export function ClientAuthModal({
  open,
  initialMode = 'login',
  onClose,
  onAuthenticated,
}: ClientAuthModalProps) {
  if (!open) return null;

  return (
    <ClientAuthModalContent
      key={initialMode}
      initialMode={initialMode}
      onClose={onClose}
      onAuthenticated={onAuthenticated}
    />
  );
}
