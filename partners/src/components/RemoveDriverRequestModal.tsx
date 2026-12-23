import { useEffect, useState, type FormEvent } from 'react';
import type { PartnerCourier } from '../context/partnerContextCore';

interface RemoveDriverRequestModalProps {
  courier: PartnerCourier | null;
  onClose: () => void;
  onSubmit: (input: { courierId: string; reason: string; note?: string }) => Promise<void>;
}

const REMOVAL_REASONS = [
  'Zakończenie współpracy',
  'Zmiana lokalu / grafiku',
  'Naruszenie zasad dostaw',
  'Inny powód',
];

export function RemoveDriverRequestModal({
  courier,
  onClose,
  onSubmit,
}: RemoveDriverRequestModalProps) {
  const [reason, setReason] = useState(REMOVAL_REASONS[0]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!courier) return;
    setReason(REMOVAL_REASONS[0]);
    setNote('');
  }, [courier]);

  useEffect(() => {
    if (!courier) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [courier, onClose]);

  if (!courier) return null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!courier) return;
    setSubmitting(true);
    try {
      await onSubmit({
        courierId: courier.id,
        reason,
        note: note.trim() || undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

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
        aria-labelledby="remove-driver-modal-title"
      >
        <div className="partners-card__head">
          <div>
            <p className="partners-eyebrow" style={{ marginBottom: '4px' }}>
              PROŚBA DO ADMINISTRATORA
            </p>
            <h2 id="remove-driver-modal-title" className="partners-h2">
              Usuń dostawcę: {courier.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="partners-btn-secondary partners-btn-sm"
          >
            Anuluj
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="partners-banner partners-banner--gold">
            <strong>Wymagana akceptacja administratora Blou</strong>
            <span>
              Usunięcie dostawcy trafia najpierw do panelu administratora. Po zatwierdzeniu konto
              zostanie trwale wyłączone i usunięte z listy aktywnych kurierów.
            </span>
          </div>

          <div className="partners-field" style={{ marginBottom: '16px' }}>
            <label htmlFor="rem-reason" className="partners-label">
              POWÓD USUNIĘCIA
            </label>
            <select
              id="rem-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="partners-select"
            >
              {REMOVAL_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="partners-field">
            <label htmlFor="rem-note" className="partners-label">
              DODATKOWE INFORMACJE (OPCJONALNIE)
            </label>
            <textarea
              id="rem-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Np. data ostatniej zmiany lub uwagi dla zespołu Blou…"
              className="partners-textarea"
            />
          </div>

          <div className="partners-invite-actions" style={{ justifyContent: 'flex-end', marginTop: '20px' }}>
            <button type="button" onClick={onClose} className="partners-btn-secondary">
              Anuluj
            </button>
            <button type="submit" disabled={submitting} className="partners-btn-danger-solid">
              {submitting ? 'Wysyłanie prośby…' : 'Wyślij prośbę o usunięcie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
