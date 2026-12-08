import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePartnerContext } from '../context/partnerContextCore';

export function PartnerLoginPage() {
  const navigate = useNavigate();
  const { profile, loginPartner } = usePartnerContext();

  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [email, setEmail] = useState(profile.contactEmail || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Podaj firmowy e-mail i hasło do panelu partnera.');
      return;
    }
    loginPartner(email);
    navigate('/');
  }

  return (
    <div className="partners-shell">
      <header className="partners-header">
        <div className="partners-header__inner">
          <a href={landingUrl} className="partners-brand" aria-label="Wróć do Blou">
            <span className="blou-wordmark" translate="no">
              Blou
            </span>
            <span className="partners-domain-badge">partners.blou.pl</span>
          </a>

          <div className="partners-header__right">
            <Link to="/register" className="partners-ghost-btn">
              Wniosek o dostęp partnerski
            </Link>
            <a href={landingUrl} className="partners-ghost-btn">
              Strona główna
            </a>
          </div>
        </div>
      </header>

      <main className="partners-center-main">
        <div className="partners-auth-card" style={{ maxWidth: '450px' }}>
          <p className="partners-eyebrow">PANEL RESTAURACJI I DOSTAWCÓW</p>
          <h1 className="partners-h1">Logowanie partnera</h1>
          <p className="partners-lead">
            Dostęp do panelu produkcyjnego i oferty mają wyłącznie lokale z potwierdzoną umową Blou.
          </p>

          {profile.verificationStatus === 'pending' && (
            <div className="partners-banner partners-banner--gold" role="status">
              <strong>Wniosek w trakcie weryfikacji umowy</strong>
              <span style={{ fontSize: '13px', color: 'var(--blou-text-soft)' }}>
                Dla {profile.companyName} trwa sprawdzanie umowy przez administratorów.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="partners-form-grid">
            <div className="partners-field partners-field--full">
              <label htmlFor="partner-email" className="partners-label">
                E-MAIL FIRMOWY
              </label>
              <input
                id="partner-email"
                type="email"
                spellCheck={false}
                placeholder="kontakt@bistrosasiedzkie.pl…"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="partners-input"
              />
            </div>

            <div className="partners-field partners-field--full">
              <label htmlFor="partner-pass" className="partners-label">
                HASŁO
              </label>
              <input
                id="partner-pass"
                type="password"
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="partners-input"
              />
            </div>

            {error && <p className="partners-error partners-field--full">{error}</p>}

            <div className="partners-field partners-field--full">
              <button type="submit" className="partners-primary-btn" style={{ width: '100%' }}>
                Wejdź do panelu partnera →
              </button>
            </div>
          </form>

          <Link
            to="/register"
            style={{ fontSize: '13px', fontWeight: 700, color: 'var(--blou-sand)' }}
          >
            Nie masz jeszcze zatwierdzonego konta? Złóż wniosek o dostęp →
          </Link>
        </div>
      </main>
    </div>
  );
}
