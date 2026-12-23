import { useEffect, useRef, useState } from 'react';
import { getGoogleClientId, loadGoogleGsiScript } from '../../utils/googleAuth';

export interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => Promise<void> | void;
  onDevPreview?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  variant?: 'light' | 'dark';
  label?: string;
}

function GoogleMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={{ flexShrink: 0 }}
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function GoogleSignInButton({
  onCredential,
  onDevPreview,
  disabled = false,
  isLoading = false,
  variant = 'dark',
  label = 'Kontynuuj z Google',
}: GoogleSignInButtonProps) {
  const clientId = getGoogleClientId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  const [sdkError, setSdkError] = useState<string | null>(null);
  const [showSetupHint, setShowSetupHint] = useState(false);

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;

    let cancelled = false;
    setSdkError(null);

    loadGoogleGsiScript()
      .then((googleId) => {
        if (cancelled || !containerRef.current) return;

        googleId.initialize({
          client_id: clientId,
          ux_mode: 'popup',
          context: 'signin',
          auto_select: false,
          callback: (response) => {
            if (response.credential) {
              void onCredentialRef.current(response.credential);
            } else {
              setSdkError('Google nie zwrócił tokenu logowania. Spróbuj ponownie.');
            }
          },
        });

        containerRef.current.innerHTML = '';
        googleId.renderButton(containerRef.current, {
          type: 'standard',
          theme: variant === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          locale: 'pl',
          width: 320,
          logo_alignment: 'left',
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setSdkError(
          err instanceof Error
            ? err.message
            : 'Nie udało się załadować przycisku logowania Google.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, variant]);

  const isDisabled = disabled || isLoading;

  if (clientId && !sdkError) {
    return (
      <div className={`google-auth-block google-auth-block--${variant}`}>
        <div
          ref={containerRef}
          className={`google-gsi-slot ${isDisabled ? 'google-gsi-slot--disabled' : ''}`}
          aria-busy={isLoading}
        />
        {isLoading && (
          <p className="google-auth-status" role="status" aria-live="polite">
            Logowanie przez Google…
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`google-auth-block google-auth-block--${variant}`}>
      <button
        type="button"
        disabled={isDisabled}
        onClick={() => setShowSetupHint(true)}
        className={`google-auth-btn google-auth-btn--${variant}`}
      >
        <GoogleMark />
        <span>{isLoading ? 'Logowanie przez Google…' : label}</span>
      </button>

      {sdkError && (
        <p className="google-auth-hint" role="alert" aria-live="polite">
          {sdkError}
        </p>
      )}

      {showSetupHint && !sdkError && (
        <div className="google-auth-hint" role="status" aria-live="polite">
          <p className="google-auth-hint__text">
            Aby uruchomić prawdziwe okno logowania Google, wpisz{' '}
            <code translate="no">VITE_GOOGLE_CLIENT_ID</code> w pliku <code translate="no">.env</code>{' '}
            (szczegóły w <code translate="no">BACKEND_GOOGLE_AUTH_SPEC.md</code>).
          </p>
          {import.meta.env.DEV && onDevPreview && (
            <button
              type="button"
              disabled={isDisabled}
              onClick={onDevPreview}
              className="google-auth-dev-btn"
            >
              Testuj podgląd konta Google (dev)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
