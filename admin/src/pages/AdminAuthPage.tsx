import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useAdminAuth } from '../context/adminAuthCore';
import { processAvatarFile } from '../utils/authStorage';

export function AdminAuthPage() {
  const {
    hasRegisteredAccounts,
    logoutReason,
    clearLogoutReason,
    registerAdmin,
    loginAdmin,
  } = useAdminAuth();

  const landingUrl =
    (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [mode, setMode] = useState<'register' | 'login'>(
    hasRegisteredAccounts ? 'login' : 'register'
  );
  const [fullName, setFullName] = useState('');
  const [roleTitle, setRoleTitle] = useState('Operations Administrator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  function switchMode(next: 'register' | 'login') {
    setMode(next);
    setError('');
    setNotice('');
    clearLogoutReason();
  }

  async function handleAvatarPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const processed = await processAvatarFile(file);
      setAvatarPreview(processed);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid image file.');
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setNotice('');
    clearLogoutReason();
    setBusy(true);

    try {
      if (mode === 'register') {
        const res = await registerAdmin({
          fullName,
          email,
          password,
          roleTitle,
          avatarDataUrl: avatarPreview,
        });
        if (!res.ok) {
          setError(res.message || 'Registration failed.');
        } else {
          setPassword('');
          setMode('login');
          setNotice(
            res.message ||
              'Registration complete! Log in with your new credentials to access the dashboard.'
          );
        }
      } else {
        const res = await loginAdmin({ email, password });
        if (!res.ok) {
          setError(res.message || 'Login failed.');
        }
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="adm-auth-shell">
      <header className="adm-auth-topbar">
        <a href={landingUrl} className="adm-brand-slot" aria-label="Blou Home">
          <img src="/apple-touch-icon.png" alt="Blou logo" width="32" height="32" className="adm-brand-logo" />
          <span className="adm-brand-text">
            <span className="adm-wordmark" translate="no">
              Blou
            </span>
            <small className="adm-brand-sub">Admin Console</small>
          </span>
        </a>
        <span className="adm-domain-chip">admin.blou.pl · 15m inactivity lock</span>
      </header>

      <main className="adm-auth-main">
        <div className="adm-auth-card" role="region" aria-labelledby="adm-auth-title">
          <div className="adm-auth-head">
            <img
              src="/apple-touch-icon.png"
              alt="Blou crest"
              width="40"
              height="40"
              className="adm-auth-crest"
            />
            <div>
              <p className="adm-eyebrow">BLOU DATA ADMINISTRATION</p>
              <h1 id="adm-auth-title" className="adm-auth-title">
                {mode === 'register' ? 'Register Administrator' : 'Welcome back'}
              </h1>
            </div>
          </div>

          <p className="adm-auth-subtitle">
            {mode === 'register'
              ? 'First create an administrator account, then log in to unlock active clientele, partner contracts, sales, and revenue.'
              : 'Log in with your registered administrator credentials. Sessions stay remembered until 15 minutes of inactivity.'}
          </p>

          <div role="tablist" aria-label="Administrator auth mode" className="adm-auth-tabs">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`adm-auth-tab ${mode === 'register' ? 'adm-auth-tab--active' : ''}`}
            >
              1. Register
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`adm-auth-tab ${mode === 'login' ? 'adm-auth-tab--active' : ''}`}
            >
              2. Log In
            </button>
          </div>

          {logoutReason === 'inactivity' && (
            <div className="adm-banner adm-banner--coral" role="alert">
              Session locked after 15 minutes of inactivity. Log in again to continue.
            </div>
          )}

          {notice && (
            <div className="adm-banner adm-banner--success" role="status" aria-live="polite">
              {notice}
            </div>
          )}

          {error && (
            <div className="adm-banner adm-banner--coral" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="adm-auth-form">
            {mode === 'register' && (
              <>
                <div className="adm-field">
                  <label htmlFor="adm-reg-name" className="adm-label">
                    FULL NAME
                  </label>
                  <input
                    id="adm-reg-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Daniel Kowalski…"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="adm-input"
                  />
                </div>

                <div className="adm-field">
                  <label htmlFor="adm-reg-role" className="adm-label">
                    ADMIN ROLE TITLE
                  </label>
                  <input
                    id="adm-reg-role"
                    name="roleTitle"
                    type="text"
                    placeholder="Operations Administrator…"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="adm-input"
                  />
                </div>

                <div className="adm-field">
                  <span className="adm-label">PROFILE PICTURE (OPTIONAL · EDITABLE LATER)</span>
                  <div className="adm-avatar-picker">
                    <div className="adm-avatar-preview">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar preview" width="44" height="44" />
                      ) : (
                        <span>{(fullName.trim()[0] || 'A').toUpperCase()}</span>
                      )}
                    </div>
                    <label className="adm-pill-btn adm-pill-btn--ghost">
                      Upload from computer
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarPick}
                        className="adm-sr-file"
                      />
                    </label>
                  </div>
                </div>
              </>
            )}

            <div className="adm-field">
              <label htmlFor="adm-email" className="adm-label">
                WORK EMAIL
              </label>
              <input
                id="adm-email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                placeholder="admin@blou.pl…"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="adm-input"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="adm-password" className="adm-label">
                PASSWORD
              </label>
              <input
                id="adm-password"
                name="password"
                type="password"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                placeholder={mode === 'register' ? 'Minimum 8 characters…' : '••••••••••'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="adm-input"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="adm-pill-btn adm-pill-btn--coral adm-auth-submit"
            >
              {busy
                ? 'Please wait…'
                : mode === 'register'
                  ? 'Register Administrator Account →'
                  : 'Log In to Admin Dashboard →'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
