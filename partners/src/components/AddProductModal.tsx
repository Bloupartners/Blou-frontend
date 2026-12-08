import { useEffect, useState, type FormEvent } from 'react';
import { type PartnerProductCategory } from '../context/partnerContextCore';

export interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitProduct: (product: {
    name: string;
    description: string;
    category: PartnerProductCategory;
    netPrice: number;
    grossPrice: number;
    stock: number;
    pickupWindow: string;
  }) => void;
}

const CATEGORIES: PartnerProductCategory[] = ['Dania główne', 'Zupy', 'Wege', 'Desery'];

export function AddProductModal({ open, onClose, onSubmitProduct }: AddProductModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PartnerProductCategory>('Dania główne');
  const [grossPrice, setGrossPrice] = useState('');
  const [stock, setStock] = useState('15');
  const [pickupWindow, setPickupWindow] = useState('12:00–15:00');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsedPrice = Number(grossPrice.replace(',', '.'));
    const parsedStock = Number(stock);

    if (!name.trim() || !description.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Uzupełnij nazwę, opis oraz poprawną cenę brutto.');
      return;
    }

    onSubmitProduct({
      name: name.trim(),
      description: description.trim(),
      category,
      grossPrice: parsedPrice,
      netPrice: Number((parsedPrice / 1.08).toFixed(2)),
      stock: Number.isNaN(parsedStock) ? 0 : Math.max(0, Math.floor(parsedStock)),
      pickupWindow: pickupWindow.trim() || '12:00–15:00',
    });

    setName('');
    setDescription('');
    setGrossPrice('');
    setStock('15');
    setError('');
    onClose();
  }

  return (
    <div
      className="partners-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
    >
      <div className="partners-modal">
        <div className="partners-card__head">
          <h2 id="add-product-title" className="partners-h2">
            Dodaj nowe danie
          </h2>
          <button type="button" onClick={onClose} className="partners-ghost-btn">
            Zamknij
          </button>
        </div>

        <form onSubmit={handleSubmit} className="partners-form-grid">
          <div className="partners-field partners-field--full">
            <label htmlFor="prod-name" className="partners-label">
              NAZWA DANIA
            </label>
            <input
              id="prod-name"
              placeholder="np. Makaron z truflą…"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="partners-input"
            />
          </div>

          <div className="partners-field partners-field--full">
            <label htmlFor="prod-desc" className="partners-label">
              KRÓTKI OPIS
            </label>
            <textarea
              id="prod-desc"
              placeholder="Składniki widoczne dla klientów w Web App…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="partners-textarea"
            />
          </div>

          <div className="partners-field">
            <label htmlFor="prod-cat" className="partners-label">
              KATEGORIA
            </label>
            <select
              id="prod-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as PartnerProductCategory)}
              className="partners-select"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="partners-field">
            <label htmlFor="prod-price" className="partners-label">
              CENA BRUTTO (PLN)
            </label>
            <input
              id="prod-price"
              inputMode="decimal"
              placeholder="28,00…"
              value={grossPrice}
              onChange={(e) => setGrossPrice(e.target.value)}
              className="partners-input"
            />
          </div>

          <div className="partners-field">
            <label htmlFor="prod-stock" className="partners-label">
              LICZBA PORCJI
            </label>
            <input
              id="prod-stock"
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="partners-input"
            />
          </div>

          <div className="partners-field">
            <label htmlFor="prod-window" className="partners-label">
              OKNO ODBIORU
            </label>
            <input
              id="prod-window"
              value={pickupWindow}
              onChange={(e) => setPickupWindow(e.target.value)}
              className="partners-input"
            />
          </div>

          {error && <p className="partners-error partners-field--full">{error}</p>}

          <div className="partners-field--full" style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="partners-primary-btn">
              Zapisz produkt
            </button>
            <button type="button" onClick={onClose} className="partners-ghost-btn">
              Anuluj
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
