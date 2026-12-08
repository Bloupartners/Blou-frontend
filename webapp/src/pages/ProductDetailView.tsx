import { useState } from 'react';
import { type ClientDish, useClientContext } from '../context/clientContextCore';

interface ProductDetailViewProps {
  dish: ClientDish;
  pickupPoint: string;
  pickupTime: string;
  onBackToMenu: (category?: ClientDish['category']) => void;
  onGoToCart: () => void;
}

function formatPln(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} zł`;
}

export function ProductDetailView({
  dish,
  pickupPoint,
  pickupTime,
  onBackToMenu,
  onGoToCart,
}: ProductDetailViewProps) {
  const { addToCart } = useClientContext();

  const [selectedBase, setSelectedBase] = useState(dish.bases[0] || '');
  const [selectedSauce, setSelectedSauce] = useState(dish.sauces[0] || '');
  const [sauceOpen, setSauceOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  function handleAddConfigured() {
    addToCart(dish.id, {
      quantity: qty,
      base: selectedBase || undefined,
      sauce: selectedSauce || undefined,
    });
    setAddedFeedback(true);
  }

  return (
    <div className="detail-wrap">
      <nav aria-label="Ścieżka powrotu" className="detail-breadcrumb">
        <button type="button" onClick={() => onBackToMenu()} className="detail-breadcrumb__btn">
          Menu
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onBackToMenu(dish.category)}
          className="detail-breadcrumb__btn"
        >
          {dish.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="detail-breadcrumb__current">{dish.name}</span>
      </nav>

      <div className="detail-grid">
        <div className="detail-left">
          <div className="detail-photo-frame">
            <img
              src={dish.image}
              alt={dish.name}
              width="640"
              height="600"
              className="detail-photo"
            />
          </div>

          <div className="detail-trust-bar">
            <span>Świeże składniki</span>
            <span>Pełnia smaku</span>
            <span>Gotowe na Twój dzień</span>
          </div>
        </div>

        <div className="detail-right">
          <p className="detail-eyebrow">
            {dish.category} / {dish.badge}
          </p>

          <h1 className="detail-title">{dish.name}</h1>

          <div className="detail-price-row">
            <strong className="detail-price">{formatPln(dish.price)}</strong>
            <span className="detail-portion">1 porcja</span>
          </div>

          <p className="detail-desc">{dish.detailDesc}</p>

          <div className="detail-section">
            <h2 className="detail-section__title">Twoja baza</h2>
            <p className="detail-section__hint">Wybierz jedną opcję · wymagane</p>

            <div role="radiogroup" aria-label="Twoja baza" className="detail-radio-list">
              {dish.bases.map((base) => {
                const isSelected = selectedBase === base;
                return (
                  <button
                    key={base}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedBase(base)}
                    className={`detail-radio-row ${isSelected ? 'detail-radio-row--active' : ''}`}
                  >
                    <span className="detail-radio-left">
                      <span
                        className={`detail-radio-dot ${isSelected ? 'detail-radio-dot--active' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{base}</span>
                    </span>
                    <span className="detail-radio-price">w cenie</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="detail-sauce-box">
            <button
              type="button"
              aria-expanded={sauceOpen}
              onClick={() => setSauceOpen((open) => !open)}
              className="detail-sauce-toggle"
            >
              <span>
                Sos: <strong>{selectedSauce}</strong>
              </span>
              <span className="detail-sauce-action">{sauceOpen ? 'Gotowe ⌃' : 'Zmień ⌄'}</span>
            </button>

            {sauceOpen && (
              <div className="detail-sauce-options" role="group" aria-label="Wybór sosu">
                {dish.sauces.map((sauce) => (
                  <button
                    key={sauce}
                    type="button"
                    onClick={() => {
                      setSelectedSauce(sauce);
                      setSauceOpen(false);
                    }}
                    className={`detail-sauce-pill ${
                      selectedSauce === sauce ? 'detail-sauce-pill--active' : ''
                    }`}
                  >
                    {sauce}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-action-row">
            <div className="detail-qty-pill" aria-label="Wybierz ilość">
              <button
                type="button"
                aria-label="Zmniejsz ilość"
                onClick={() => setQty((n) => Math.max(1, n - 1))}
                className="detail-qty-btn"
              >
                −
              </button>
              <span className="detail-qty-val">{qty}</span>
              <button
                type="button"
                aria-label="Zwiększ ilość"
                onClick={() => setQty((n) => Math.min(Math.max(1, dish.stock), n + 1))}
                className="detail-qty-btn"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={dish.stock <= 0}
              onClick={handleAddConfigured}
              className="detail-add-btn"
            >
              {dish.stock <= 0
                ? 'Chwilowo niedostępne'
                : `Dodaj do koszyka · ${formatPln(dish.price * qty)}`}
            </button>
          </div>

          {addedFeedback && (
            <div className="webapp-alert" role="status" aria-live="polite">
              <span>
                Dodano <strong>{qty} × {dish.name}</strong> ({selectedBase}, sos: {selectedSauce}) do
                koszyka.
              </span>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" onClick={onGoToCart} className="webapp-pill-cta-sm">
                  Przejdź do koszyka →
                </button>
                <button
                  type="button"
                  onClick={() => onBackToMenu()}
                  className="webapp-ghost-btn"
                >
                  Wróć do menu
                </button>
              </div>
            </div>
          )}

          <p className="detail-pickup-meta">
            Odbiór: <strong>{pickupPoint}</strong>
            <br />
            {pickupTime} · odbiór osobisty 0,00 zł
          </p>
        </div>
      </div>
    </div>
  );
}
