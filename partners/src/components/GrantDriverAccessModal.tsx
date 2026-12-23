import { useEffect, useState, type FormEvent } from 'react';
import type {
  CourierVehicle,
  GrantCourierAccessInput,
  PartnerCourier,
} from '../context/partnerContextCore';

interface GrantDriverAccessModalProps {
  open: boolean;
  onClose: () => void;
  defaultRouteFrom: string;
  initialCourier?: PartnerCourier | null;
  onGrant: (input: GrantCourierAccessInput) => Promise<PartnerCourier>;
}

const VEHICLE_OPTIONS: CourierVehicle[] = [
  'Rower elektryczny',
  'Rower miejski',
  'Skuter',
  'Samochód osobowy',
  'Samochód dostawczy / Van',
  'Ciężarówka',
];

function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let out = 'Blou-';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function GrantDriverAccessModal({
  open,
  onClose,
  defaultRouteFrom,
  initialCourier,
  onGrant,
}: GrantDriverAccessModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [routeFrom, setRouteFrom] = useState(defaultRouteFrom);
  const [routeTo, setRouteTo] = useState('');
  const [vehicle, setVehicle] = useState<CourierVehicle>('Rower elektryczny');
  const [phone, setPhone] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [tempPassword, setTempPassword] = useState(() => generateTempPassword());
  const [showPassword, setShowPassword] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [createdCourier, setCreatedCourier] = useState<PartnerCourier | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setCopiedLink(false);
    setCopiedAll(false);

    if (initialCourier?.portalAccess?.enabled) {
      setCreatedCourier(initialCourier);
    } else {
      setCreatedCourier(null);
    }

    if (initialCourier) {
      const parts = initialCourier.name.trim().split(/\s+/);
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
      setRouteFrom(initialCourier.routeFrom || defaultRouteFrom);
      setRouteTo(initialCourier.routeTo || initialCourier.currentZone || '');
      setVehicle(
        VEHICLE_OPTIONS.includes(initialCourier.vehicle)
          ? initialCourier.vehicle
          : 'Samochód osobowy'
      );
      setPhone(initialCourier.phone || '');
      setWorkEmail(initialCourier.workEmail || '');
    } else {
      setFirstName('');
      setLastName('');
      setRouteFrom(defaultRouteFrom);
      setRouteTo('');
      setVehicle('Rower elektryczny');
      setPhone('');
      setWorkEmail('');
    }
    setTempPassword(generateTempPassword());
  }, [open, initialCourier, defaultRouteFrom]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setError('Podaj imię i nazwisko dostawcy.');
      return;
    }
    if (!workEmail.trim() || !workEmail.includes('@')) {
      setError('Wprowadź poprawny służbowy adres e-mail.');
      return;
    }
    if (!phone.trim()) {
      setError('Podaj numer telefonu dostawcy.');
      return;
    }
    if (!routeFrom.trim() || !routeTo.trim()) {
      setError('Określ trasę pracy (skąd i dokąd).');
      return;
    }
    if (tempPassword.trim().length < 6) {
      setError('Hasło tymczasowe powinno mieć co najmniej 6 znaków.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const saved = await onGrant({
        courierId: initialCourier?.id,
        firstName,
        lastName,
        routeFrom,
        routeTo,
        vehicle,
        phone,
        workEmail,
        tempPassword: tempPassword.trim(),
      });
      setCreatedCourier(saved);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy(text: string, target: 'link' | 'all') {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    if (target === 'link') {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } else {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2400);
    }
  }

  const inviteUrl = createdCourier?.portalAccess?.inviteUrl || '';
  const inviteEmail = createdCourier?.workEmail || workEmail;
  const invitePassword = createdCourier?.portalAccess?.tempPassword || tempPassword;

  return (
    <div
      className="partners-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="partners-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="grant-driver-modal-title"
      >
        <div className="partners-card__head">
          <div>
            <p className="partners-eyebrow" style={{ marginBottom: '4px' }}>
              {createdCourier ? 'DOSTĘP AKTYWNY' : 'UPRAWNIENIA DOSTAWCY'}
            </p>
            <h2 id="grant-driver-modal-title" className="partners-h2">
              {createdCourier
                ? `Link logowania dla ${createdCourier.name}`
                : 'Nadaj dostęp dostawcy'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="partners-btn-secondary partners-btn-sm"
            aria-label="Zamknij okno"
          >
            Zamknij
          </button>
        </div>

        {!createdCourier ? (
          <form onSubmit={handleSubmit}>
            <div className="partners-banner partners-banner--teal">
              <strong>Natychmiastowe aktywowanie konta</strong>
              <span>
                Dostęp jest zarządzany bezpośrednio przez Twoją restaurację — nie wymaga
                akceptacji przez administratora Blou.
              </span>
            </div>

            <div className="partners-form-grid">
              <div className="partners-field">
                <label htmlFor="drv-grant-first" className="partners-label">
                  IMIĘ
                </label>
                <input
                  id="drv-grant-first"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="np. Michał"
                  className="partners-input"
                  required
                />
              </div>

              <div className="partners-field">
                <label htmlFor="drv-grant-last" className="partners-label">
                  NAZWISKO
                </label>
                <input
                  id="drv-grant-last"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="np. Nowak"
                  className="partners-input"
                  required
                />
              </div>

              <div className="partners-field">
                <label htmlFor="drv-grant-from" className="partners-label">
                  SKĄD (PUNKT ODBIORU)
                </label>
                <input
                  id="drv-grant-from"
                  value={routeFrom}
                  onChange={(e) => setRouteFrom(e.target.value)}
                  placeholder="np. Bistro Sąsiedzkie"
                  className="partners-input"
                  required
                />
              </div>

              <div className="partners-field">
                <label htmlFor="drv-grant-to" className="partners-label">
                  DOKĄD (STREFA / KAMPUS)
                </label>
                <input
                  id="drv-grant-to"
                  value={routeTo}
                  onChange={(e) => setRouteTo(e.target.value)}
                  placeholder="np. DS Riviera · Wydział MiNI"
                  className="partners-input"
                  required
                />
              </div>

              <div className="partners-field">
                <label htmlFor="drv-grant-vehicle" className="partners-label">
                  ŚRODEK TRANSPORTU
                </label>
                <select
                  id="drv-grant-vehicle"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value as CourierVehicle)}
                  className="partners-select"
                >
                  {VEHICLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="partners-field">
                <label htmlFor="drv-grant-phone" className="partners-label">
                  NUMER TELEFONU
                </label>
                <input
                  id="drv-grant-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+48 500 123 456"
                  className="partners-input"
                  required
                />
              </div>

              <div className="partners-field partners-field--full">
                <label htmlFor="drv-grant-email" className="partners-label">
                  EMAIL SŁUŻBOWY
                </label>
                <input
                  id="drv-grant-email"
                  type="email"
                  spellCheck={false}
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder="imie.nazwisko@bistro.pl"
                  className="partners-input"
                  required
                />
              </div>

              <div className="partners-field partners-field--full">
                <label htmlFor="drv-grant-pass" className="partners-label">
                  HASŁO TYMCZASOWE (DO ZMIANY PRZEZ DOSTAWCĘ)
                </label>
                <div className="partners-password-row">
                  <input
                    id="drv-grant-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={tempPassword}
                    onChange={(e) => setTempPassword(e.target.value)}
                    className="partners-input"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="partners-btn-secondary partners-btn-sm"
                  >
                    {showPassword ? 'Ukryj' : 'Pokaż'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTempPassword(generateTempPassword())}
                    className="partners-btn-secondary partners-btn-sm"
                  >
                    Generuj
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <p className="partners-error" style={{ marginTop: '12px' }}>
                {error}
              </p>
            )}

            <div className="partners-invite-actions" style={{ justifyContent: 'flex-end', marginTop: '20px' }}>
              <button type="button" onClick={onClose} className="partners-btn-secondary">
                Anuluj
              </button>
              <button type="submit" disabled={submitting} className="partners-btn-primary">
                {submitting ? 'Tworzenie dostępu…' : 'Utwórz dostęp i link →'}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="partners-banner partners-banner--teal">
              <strong>Konto dostawcy gotowe do wysłania</strong>
              <span>
                Skopiuj poniższy link i wyślij pracownikowi. Po kliknięciu otworzy się dedykowana
                strona logowania wyłącznie dla kurierów/dostawców, gdzie po zalogowaniu może
                zmienić hasło i dodać swoje zdjęcie profilowe.
              </span>
            </div>

            <div className="partners-invite-box">
              <div>
                <span className="partners-label">LINK LOGOWANIA DLA DOSTAWCY</span>
                <div className="partners-invite-link-row" style={{ marginTop: '6px' }}>
                  <code className="partners-invite-code" title={inviteUrl}>
                    {inviteUrl}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(inviteUrl, 'link')}
                    className="partners-btn-primary partners-btn-sm"
                  >
                    {copiedLink ? '✓ Skopiowano!' : 'Kopiuj link'}
                  </button>
                </div>
              </div>

              <div className="partners-invite-creds">
                <div>
                  <span>Email służbowy</span>
                  <strong>{inviteEmail}</strong>
                </div>
                <div>
                  <span>Hasło tymczasowe</span>
                  <strong>{invitePassword}</strong>
                </div>
                <div>
                  <span>Trasa pracy</span>
                  <strong>
                    {createdCourier.routeFrom} → {createdCourier.routeTo}
                  </strong>
                </div>
                <div>
                  <span>Pojazd</span>
                  <strong>{createdCourier.vehicle}</strong>
                </div>
              </div>
            </div>

            <div className="partners-invite-actions">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `Cześć ${createdCourier.name.split(' ')[0]}! Oto Twój dostęp do panelu dostawcy Blou:\nLink logowania: ${inviteUrl}\nEmail: ${inviteEmail}\nHasło tymczasowe: ${invitePassword}\n\nPo zalogowaniu zmień hasło i dodaj zdjęcie w swoim profilu.`,
                    'all'
                  )
                }
                className="partners-btn-secondary"
              >
                {copiedAll ? '✓ Skopiowano wiadomość' : 'Kopiuj dane do wysłania'}
              </button>

              <a
                href={inviteUrl}
                target="_blank"
                rel="noreferrer"
                className="partners-btn-secondary"
              >
                Otwórz stronę logowania ↗
              </a>

              <button
                type="button"
                onClick={onClose}
                className="partners-btn-primary"
                style={{ marginLeft: 'auto' }}
              >
                Gotowe
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
