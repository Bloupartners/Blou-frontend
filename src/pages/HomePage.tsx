import { Link } from 'react-router-dom';
import { Logo } from '../components/layout/Logo';
import '../components/layout/layout.css';

export function HomePage() {
  return (
    <div className="blou-page">
      <header className="blou-topbar">
        <div className="blou-topbar__inner">
          <nav aria-label="Nawigacja strony głównej" className="blou-nav">
            <a href="#jak-to-dziala" className="blou-nav__link">
              Jak to działa
            </a>
            <a href="#lokale" className="blou-nav__link">
              Lokale
            </a>
          </nav>

          <div className="blou-topbar__logo">
            <Logo to="/" />
          </div>

          <div className="blou-topbar__right">
            <a href="#dla-studentow" className="blou-nav__link">
              Dla studentów
            </a>
            <Link to="/login" className="blou-login-pill">
              <span>Zaloguj się</span>
              <span className="blou-login-pill__icon" aria-hidden="true">
                ◦
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="blou-hero">
          <div>
            <h1 className="blou-hero__title">
              <span>Jedzenie prosto</span>
              <br />
              <span>pod drzwi akademika</span>
            </h1>
            <p className="blou-hero__lead">Szybka dostawa Twoich ulubionych dań na kampusie.</p>
            <div className="blou-hero__cta-row">
              <Link to="/vendors" className="blou-btn-sand">
                Zamów teraz
              </Link>
              <Link to="/vendors" className="blou-btn-ghost-pill">
                Sprawdź menu
              </Link>
            </div>
          </div>

          <div className="blou-hero__visual">
            <div className="blou-hero__box-card">
              <img
                src="/menu-bowl.jpg"
                alt="Świeży lunch box Blou z łososiem, warzywami i smoothie"
                className="blou-hero__box-img"
              />
              <div className="blou-hero__box-footer">
                <span className="blou-hero__box-brand">Blou</span>
                <span className="blou-hero__box-tag">Świeże boxy na kampusie</span>
              </div>
            </div>
          </div>
        </section>

        <section id="dla-studentow" className="blou-cards-band">
          <div className="blou-cards-grid">
            <article className="blou-feature-card blou-feature-card--blush">
              <div>
                <div className="blou-feature-card__icon" aria-hidden="true">
                  🕒
                </div>
                <h2 className="blou-feature-card__title">
                  Szybciej niż okienko między wykładami
                </h2>
              </div>
              <Link to="/vendors" className="blou-feature-card__btn blou-feature-card__btn--dark">
                Sprawdź czas
              </Link>
            </article>

            <article className="blou-feature-card blou-feature-card--sand">
              <div>
                <div className="blou-feature-card__icon" aria-hidden="true">
                  👛
                </div>
                <h2 className="blou-feature-card__title">Studenckie ceny, zero ukrytych opłat</h2>
              </div>
              <Link to="/vendors" className="blou-feature-card__btn blou-feature-card__btn--dark">
                Zobacz cennik
              </Link>
            </article>

            <article className="blou-feature-card blou-feature-card--plum">
              <div>
                <div className="blou-feature-card__icon" aria-hidden="true">
                  🥗
                </div>
                <h2 className="blou-feature-card__title">
                  Świeże bowle i smoothie prosto pod wydział
                </h2>
              </div>
              <Link to="/vendors" className="blou-feature-card__btn blou-feature-card__btn--light">
                Odkryj menu
              </Link>
            </article>
          </div>
        </section>

        <section className="blou-lower-band">
          <div className="blou-lower-inner">
            <div id="jak-to-dziala" className="blou-panel">
              <p className="blou-eyebrow">JAK TO DZIAŁA</p>
              <h2 className="blou-h2">Trzy kroki między wykładami.</h2>
              <div className="blou-steps">
                <article className="blou-step">
                  <span className="blou-step__num">01</span>
                  <h3 className="blou-step__title">Wybierasz box lub bowl</h3>
                  <p className="blou-step__desc">
                    Przeglądasz studenckie menu Blou i zamawiasz w kilkanaście sekund.
                  </p>
                </article>
                <article className="blou-step">
                  <span className="blou-step__num">02</span>
                  <h3 className="blou-step__title">Lokale przygotowują na czas</h3>
                  <p className="blou-step__desc">
                    Partnerskie punkty szykują jedzenie świeżo pod Twoje okienko.
                  </p>
                </article>
                <article className="blou-step">
                  <span className="blou-step__num">03</span>
                  <h3 className="blou-step__title">Odbierasz przy kampusie</h3>
                  <p className="blou-step__desc">
                    Szybki odbiór pod akademikiem lub wydziałem bez stania w kolejkach.
                  </p>
                </article>
              </div>
            </div>

            <div id="lokale" className="blou-partner-box">
              <div style={{ maxWidth: '580px' }}>
                <p
                  className="blou-eyebrow"
                  style={{ color: 'var(--blou-sand)', marginBottom: '8px' }}
                >
                  LOKALE PARTNERSKIE
                </p>
                <h2
                  style={{
                    margin: '0 0 8px',
                    fontFamily: 'var(--font-family-display)',
                    fontSize: '30px',
                    color: 'var(--blou-cream)',
                  }}
                >
                  Dołącz do sieci Blou przy kampusie.
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: '14px',
                    color: 'rgba(248, 242, 232, 0.82)',
                    lineHeight: 1.5,
                  }}
                >
                  Zarządzaj ofertą, dostawami i terminami w panelu dla lokali.
                </p>
              </div>
              <Link to="/login" className="blou-btn-sand">
                Panel lokalu →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}