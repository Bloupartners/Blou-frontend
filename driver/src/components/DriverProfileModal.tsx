import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useDriverContext } from '../context/driverContextCore';

interface DriverProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export function DriverProfileModal({ open, onClose }: DriverProfileModalProps) {
  const { session, changeDriverPassword, updateDriverAvatar, removeDriverAvatar } =
    useDriverContext();

  const [avatarNotice, setAvatarNotice] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [busyAvatar, setBusyAvatar] = useState(false);

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passNotice, setPassNotice] = useState('');
  const [passError, setPassError] = useState('');
  const [busyPass, setBusyPass] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAvatarNotice('');
    setAvatarError('');
    setPassNotice('');
    setPassError('');
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !session) return null;

  const initials = session.driverName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  async function handleAvatarPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError('');
    setAvatarNotice('');
    setBusyAvatar(true);
    const res = await updateDriverAvatar(file);
    setBusyAvatar(false);
    if (res.ok) setAvatarNotice(res.message);
    else setAvatarError(res.message);
  }

  async function handlePasswordSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPassNotice('');
    setPassError('');

    if (newPass.trim().length < 6) {
      setPassError('Nowe hasło musi mieć co najmniej 6 znaków.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('Nowe hasła nie są identyczne.');
      return;
    }

    setBusyPass(true);
    const res = await changeDriverPassword(currentPass, newPass);
    setBusyPass(false);
    if (res.ok) {
      setPassNotice(res.message);
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    } else {
      setPassError(res.message);
    }
  }

  return (
    <div
      className="drv-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="drv-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drv-profile-title"
      >
        <div className="drv-modal__head">
          <div>
            <p className="drv-eyebrow">PROFIL DOSTAWCY</p>
            <h2 id="drv-profile-title" className="drv-modal__title">
              {session.driverName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="drv-beige-outline-btn drv-btn-sm"
            aria-label="Zamknij profil"
          >
            Zamknij
          </button>
        </div>

        {/* Zdjęcie profilowe */}
        <section className="drv-profile-section">
          <div className="drv-profile-avatar-row">
            <span className="drv-profile-avatar-lg">
              {session.avatarUrl ? (
                <img src={session.avatarUrl} alt={session.driverName} />
              ) : (
                initials
              )}
            </span>
            <div className="drv-profile-avatar-meta">
              <strong>Zdjęcie profilowe</strong>
              <p>Zdjęcie jest widoczne również w panelu Twojej restauracji.</p>
              <div className="drv-profile-avatar-btns">
                <label className="drv-gold-btn drv-btn-sm drv-upload-btn">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarPick}
                    className="drv-sr-only"
                  />
                  {busyAvatar ? 'Zapisywanie…' : session.avatarUrl ? 'Zmień zdjęcie' : 'Dodaj zdjęcie'}
                </label>
                {session.avatarUrl && (
                  <button
                    type="button"
                    onClick={async () => {
                      await removeDriverAvatar();
                      setAvatarNotice('Zdjęcie zostało usunięte.');
                    }}
                    className="drv-beige-outline-btn drv-btn-sm"
                  >
                    Usuń
                  </button>
                )}
              </div>
            </div>
          </div>
          {avatarNotice && <p className="drv-notice">{avatarNotice}</p>}
          {avatarError && <p className="drv-error">{avatarError}</p>}
        </section>

        {/* Dane konta */}
        <section className="drv-profile-section">
          <dl className="drv-profile-kv">
            <div>
              <dt>Email służbowy</dt>
              <dd>{session.email}</dd>
            </div>
            {session.partnerName && (
              <div>
                <dt>Restauracja</dt>
                <dd>{session.partnerName}</dd>
              </div>
            )}
            {session.vehicle && (
              <div>
                <dt>Środek transportu</dt>
                <dd>{session.vehicle}</dd>
              </div>
            )}
            {(session.routeFrom || session.routeTo) && (
              <div>
                <dt>Trasa pracy</dt>
                <dd>
                  {session.routeFrom || '—'} → {session.routeTo || '—'}
                </dd>
              </div>
            )}
            {session.phone && (
              <div>
                <dt>Telefon</dt>
                <dd>{session.phone}</dd>
              </div>
            )}
          </dl>
        </section>

        {/* Zmiana hasła */}
        <section className="drv-profile-section">
          <h3 className="drv-profile-subtitle">Zmiana hasła</h3>
          {session.mustChangePassword && (
            <p className="drv-invite-note">
              Logujesz się hasłem tymczasowym nadanym przez restaurację. Ustaw swoje prywatne hasło poniżej.
            </p>
          )}
          <form onSubmit={handlePasswordSubmit} className="drv-profile-pass-form">
            <div className="drv-field">
              <label htmlFor="drv-cur-pass" className="drv-label">
                OBECNE HASŁO
              </label>
              <input
                id="drv-cur-pass"
                type="password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                className="drv-input"
                required
              />
            </div>
            <div className="drv-field-grid-2">
              <div className="drv-field">
                <label htmlFor="drv-new-pass" className="drv-label">
                  NOWE HASŁO
                </label>
                <input
                  id="drv-new-pass"
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="drv-input"
                  required
                />
              </div>
              <div className="drv-field">
                <label htmlFor="drv-confirm-pass" className="drv-label">
                  POWTÓRZ HASŁO
                </label>
                <input
                  id="drv-confirm-pass"
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="drv-input"
                  required
                />
              </div>
            </div>
            {passError && <p className="drv-error">{passError}</p>}
            {passNotice && <p className="drv-notice">{passNotice}</p>}
            <button type="submit" disabled={busyPass} className="drv-gold-btn">
              {busyPass ? 'Zapisywanie…' : 'Zapisz nowe hasło'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
