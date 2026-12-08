import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePartnerContext } from '../context/partnerContextCore';

interface RequestErrors {
  companyName?: string;
  nip?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  pickupAddress?: string;
  consent?: string;
}

export function PartnerRegisterPage() {
  const navigate = useNavigate();
  const { profile, submitAccessRequest, approvePreviewAccount } = usePartnerContext();

  const landingUrl = (import.meta.env.VITE_LANDING_URL as string | undefined) || 'http://localhost:5173';

  const [companyName, setCompanyName] = useState(profile.verificationStatus === 'pending' ? profile.companyName : '');
  const [nip, setNip] = useState(profile.verificationStatus === 'pending' ? profile.nip : '');
  const [contactPerson, setContactPerson] = useState(
    profile.verificationStatus === 'pending' ? profile.contactPerson : ''
  );
  const [contactEmail, setContactEmail] = useState(
    profile.verificationStatus === 'pending' ? profile.contactEmail : ''
  );
  const [contactPhone, setContactPhone] = useState(
    profile.verificationStatus === 'pending' ? profile.contactPhone : ''
  );
  const [pickupAddress, setPickupAddress] = useState(
    profile.verificationStatus === 'pending' ? profile.pickupAddress : ''
  );
  const [contractNote, setContractNote] = useState(
    profile.verificationStatus === 'pending' ? profile.contractNote : ''
  );
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<RequestErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(profile.verificationStatus === 'pending');

  function validate(): RequestErrors {
    const next: RequestErrors = {};
    if (!companyName.trim()) next.companyName = 'Podaj nazwę restauracji lub firmy.';
    if (!nip.trim() || nip.replace(/\D/g, '').length < 10) {
      next.nip = 'Podaj poprawny 10-cyfrowy numer NIP.';
    }
    if (!contactPerson.trim()) next.contactPerson = 'Podaj osobę kontaktową.';
    if (!contactEmail.trim() || !contactEmail.includes('@')) {
      next.contactEmail = 'Podaj firmowy adres e-mail.';
    }
    if (!contactPhone.trim()) next.contactPhone = 'Podaj numer telefonu.';
    if (!pickupAddress.trim()) next.pickupAddress = 'Podaj adres odbioru przez kurierów.';
    if (!consent) next.consent = 'Zgoda na weryfikację umowy jest wymagana.';
    return next;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submitAccessRequest({
      companyName: companyName.trim(),
      nip: nip.trim(),
      contactPerson: contactPerson.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      pickupAddress: pickupAddress.trim(),
      contractNote: contractNote.trim() || 'Prośba o weryfikację umowy partnerskiej',
    });
    setIsSubmitted(true);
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
            <Link to="/login" className="partners-ghost-btn">
              Masz zweryfikowane konto? Zaloguj się
            </Link>
            <a href={landingUrl} className="partners-ghost-btn">
              Strona główna
            </a>
          </div>
        </div>
      </header>

      <main className="partners-center-main">
        <div className="partners-auth-card" role="region" aria-labelledby="partner-reg-heading">
          <p className="partners-eyebrow">DOMENA PARTNERSKA · WERYFIKACJA UMOWY</p>

          {!isSubmitted ? (
            <>
              <h1 id="partner-reg-heading" className="partners-h1">
                Zarejestruj się jako dostawca
              </h1>
              <p className="partners-lead">
                Wyślij prośbę o dostęp do panelu partnera. Administratorzy Blou sprawdzą, czy z
                Twoim lokalem została podpisana umowa i czy firma kwalifikuje się do aktywacji
                konta.
              </p>

              <form onSubmit={handleSubmit} noValidate className="partners-form-grid">
                <div className="partners-field partners-field--full">
                  <label htmlFor="req-company" className="partners-label">
                    NAZWA RESTAURACJI / FIRMY
                  </label>
                  <input
                    id="req-company"
                    placeholder="np. Bistro Sąsiedzkie Sp. z o.o.…"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="partners-input"
                  />
                  {errors.companyName && <p className="partners-error">{errors.companyName}</p>}
                </div>

                <div className="partners-field">
                  <label htmlFor="req-nip" className="partners-label">
                    NIP
                  </label>
                  <input
                    id="req-nip"
                    placeholder="525-000-00-00…"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    className="partners-input"
                  />
                  {errors.nip && <p className="partners-error">{errors.nip}</p>}
                </div>

                <div className="partners-field">
                  <label htmlFor="req-person" className="partners-label">
                    OSOBA KONTAKTOWA
                  </label>
                  <input
                    id="req-person"
                    placeholder="Anna Nowak…"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="partners-input"
                  />
                  {errors.contactPerson && <p className="partners-error">{errors.contactPerson}</p>}
                </div>

                <div className="partners-field">
                  <label htmlFor="req-email" className="partners-label">
                    E-MAIL FIRMOWY
                  </label>
                  <input
                    id="req-email"
                    type="email"
                    spellCheck={false}
                    placeholder="kontakt@restauracja.pl…"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="partners-input"
                  />
                  {errors.contactEmail && <p className="partners-error">{errors.contactEmail}</p>}
                </div>

                <div className="partners-field">
                  <label htmlFor="req-phone" className="partners-label">
                    TELEFON KONTAKTOWY
                  </label>
                  <input
                    id="req-phone"
                    type="tel"
                    placeholder="+48 500 000 000…"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="partners-input"
                  />
                  {errors.contactPhone && <p className="partners-error">{errors.contactPhone}</p>}
                </div>

                <div className="partners-field partners-field--full">
                  <label htmlFor="req-address" className="partners-label">
                    ADRES LOKALU / ODBIORU PRZEZ KURIERÓW
                  </label>
                  <input
                    id="req-address"
                    placeholder="ul. Przykładowa 12, Warszawa…"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="partners-input"
                  />
                  {errors.pickupAddress && <p className="partners-error">{errors.pickupAddress}</p>}
                </div>

                <div className="partners-field partners-field--full">
                  <label htmlFor="req-note" className="partners-label">
                    NUMER UMOWY LUB WIADOMOŚĆ DO ADMINISTRATORA
                  </label>
                  <textarea
                    id="req-note"
                    placeholder="Podaj numer podpisanej umowy lub szczegóły współpracy z kampusem…"
                    value={contractNote}
                    onChange={(e) => setContractNote(e.target.value)}
                    className="partners-textarea"
                  />
                </div>

                <div className="partners-field partners-field--full">
                  <label className="partners-check">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    <span>
                      Potwierdzam, że reprezentuję podany lokal i wyrażam zgodę na weryfikację
                      umowy partnerskiej przez administratorów Blou.
                    </span>
                  </label>
                  {errors.consent && <p className="partners-error">{errors.consent}</p>}
                </div>

                <div className="partners-field partners-field--full">
                  <button type="submit" className="partners-primary-btn" style={{ width: '100%' }}>
                    Wyślij prośbę o dostęp →
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              <h1 id="partner-reg-heading" className="partners-h1">
                Zgłoszenie wysłane do weryfikacji
              </h1>
              <div className="partners-banner partners-banner--gold" role="status">
                <strong>Status: W toku — oczekuje na potwierdzenie umowy</strong>
                <span className="partners-lead">
                  Nasz zespół sprawdzi podpisaną umowę dla firmy{' '}
                  <strong>{profile.companyName}</strong>. Po zatwierdzeniu wyślemy dane dostępowe
                  na adres <strong>{profile.contactEmail}</strong>.
                </span>
              </div>

              <div className="partners-summary-list">
                <div>
                  <span className="partners-summary-label">Lokal / Firma</span>
                  <span>{profile.companyName}</span>
                </div>
                <div>
                  <span className="partners-summary-label">NIP</span>
                  <span>{profile.nip}</span>
                </div>
                <div>
                  <span className="partners-summary-label">Adres odbioru</span>
                  <span>{profile.pickupAddress}</span>
                </div>
                <div>
                  <span className="partners-summary-label">Osoba kontaktowa</span>
                  <span>{profile.contactPerson}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    approvePreviewAccount();
                    navigate('/');
                  }}
                  className="partners-primary-btn"
                >
                  Podgląd zatwierdzonego panelu partnera (demo) →
                </button>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="partners-ghost-btn"
                >
                  Edytuj zgłoszenie
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
