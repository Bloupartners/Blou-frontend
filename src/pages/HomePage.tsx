import { Link } from 'react-router-dom';
import { Logo } from '../components/layout/Logo';
import '../components/layout/layout.css';

export function HomePage() {
  return (
    <div className="blou-page">
      <div className="blou-hero-stage">
        {/* Subtle burgundy botanical leaf silhouettes behind the hero & cards */}
        <svg
          className="blou-bg-leaf blou-bg-leaf--bottom-left"
          viewBox="0 0 260 320"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M42 315C44 220 82 128 156 46C146 82 140 120 144 156C174 134 202 108 220 76C205 122 182 158 148 186C184 176 218 154 244 124C218 176 178 214 130 232C168 232 204 222 232 202C196 246 146 268 96 270C80 288 62 304 42 315Z"
            fill="#401A25"
          />
          <path
            d="M28 290C8 236 10 176 34 126C36 164 46 196 66 220C54 180 56 138 78 100C78 146 86 184 106 214C78 242 52 268 28 290Z"
            fill="#401A25"
          />
        </svg>

        <svg
          className="blou-bg-leaf blou-bg-leaf--top-right"
          viewBox="0 0 180 180"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M30 140C42 74 90 30 156 18C136 68 96 116 30 140Z"
            fill="#3E1823"
          />
        </svg>

        <svg
          className="blou-bg-leaf blou-bg-leaf--mid-right"
          viewBox="0 0 220 340"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M210 20C140 42 78 98 44 172C84 156 124 148 164 152C122 182 82 214 52 254C96 244 136 244 176 254C132 284 96 312 68 336L215 336L210 20Z"
            fill="#401A25"
          />
        </svg>

        {/* Photographic garnish elements */}
        <img
          src="/blou-parsley-tl.png"
          alt=""
          aria-hidden="true"
          width="196"
          height="148"
          className="blou-garnish blou-garnish--parsley-tl"
        />
        <img
          src="/blou-spices-top.png"
          alt=""
          aria-hidden="true"
          width="190"
          height="84"
          className="blou-garnish blou-garnish--spices-top"
        />
        <img
          src="/blou-peppercorns-left.png"
          alt=""
          aria-hidden="true"
          width="140"
          height="160"
          className="blou-garnish blou-garnish--peppercorns-left"
        />
        <img
          src="/blou-peppercorns-right.png"
          alt=""
          aria-hidden="true"
          width="150"
          height="150"
          className="blou-garnish blou-garnish--peppercorns-right"
        />

        <header className="blou-topbar">
          <div className="blou-container blou-topbar__inner">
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
                <svg
                  className="blou-login-pill__icon"
                  viewBox="0 0 20 20"
                  width="18"
                  height="18"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="7.5" r="3" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M4.8 15.8C5.9 13.7 7.8 12.6 10 12.6C12.2 12.6 14.1 13.7 15.2 15.8"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </header>

        <section className="blou-hero">
          <div className="blou-container blou-hero__grid">
            <div className="blou-hero__content">
              <h1 className="blou-hero__title">
                Jedzenie prosto
                <br />
                pod drzwi akademika
              </h1>
              <p className="blou-hero__lead">
                Szybka dostawa Twoich ulubionych dań na kampusie.
              </p>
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
              <img
                src="/blou-box.png"
                alt="Otwarty lunch box Blou z łososiem, jajkiem, edamame, warzywami i smoothie"
                width="600"
                height="465"
                fetchPriority="high"
                className="blou-hero__box-img"
              />
            </div>
          </div>
        </section>

        <section id="dla-studentow" className="blou-cards-band">
          <div className="blou-container">
            <div className="blou-cards-grid">
              <article className="blou-feature-card blou-feature-card--blush">
                <div className="blou-feature-card__top">
                  <div className="blou-feature-card__icon" aria-hidden="true">
                    <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
                      <circle cx="18" cy="18" r="13.5" stroke="currentColor" strokeWidth="1.8" />
                      <path
                        d="M18 10.5V18L22.5 21"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h2 className="blou-feature-card__title">
                    Szybciej niż okienko
                    <br />
                    między wykładami
                  </h2>
                </div>
                <Link
                  to="/vendors"
                  className="blou-feature-card__btn blou-feature-card__btn--bronze"
                >
                  Sprawdź czas
                </Link>
              </article>

              <article className="blou-feature-card blou-feature-card--sand">
                <div className="blou-feature-card__top">
                  <div className="blou-feature-card__icon" aria-hidden="true">
                    <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
                      <path
                        d="M6.5 11.5C6.5 9.84315 7.84315 8.5 9.5 8.5H25.5C27.1569 8.5 28.5 9.84315 28.5 11.5V14.5H23.5C21.8431 14.5 20.5 15.8431 20.5 17.5V19.5C20.5 21.1569 21.8431 22.5 23.5 22.5H28.5V25.5C28.5 27.1569 27.1569 28.5 25.5 28.5H9.5C7.84315 28.5 6.5 27.1569 6.5 25.5V11.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9 8.5L23.5 5.8C24.7 5.58 25.8 6.5 25.8 7.72V8.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M20.5 17.5C20.5 15.8431 21.8431 14.5 23.5 14.5H29.5V22.5H23.5C21.8431 22.5 20.5 21.1569 20.5 19.5V17.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <circle cx="24.5" cy="18.5" r="1.2" fill="currentColor" />
                    </svg>
                  </div>
                  <h2 className="blou-feature-card__title">
                    Studenckie ceny,
                    <br />
                    zero ukrytych opłat
                  </h2>
                </div>
                <Link
                  to="/vendors"
                  className="blou-feature-card__btn blou-feature-card__btn--cream"
                >
                  Zobacz cennik
                </Link>
              </article>

              <article className="blou-feature-card blou-feature-card--plum">
                <div className="blou-feature-card__top">
                  <div className="blou-feature-card__icon" aria-hidden="true">
                    <svg viewBox="0 0 36 36" width="34" height="34" fill="none">
                      <path
                        d="M6.5 18.5H29.5C29.5 24.5 24.4 29 18 29C11.6 29 6.5 24.5 6.5 18.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M12.5 29H23.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M9.5 18.5C9.5 15.2 11.8 13.5 14 14.2C15.2 12 18.2 11.4 20.4 13C22.4 11.8 25.5 12.8 26.5 15.5C27.2 16.5 27.3 17.6 27 18.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                      <path
                        d="M23.5 13.2L26.8 8.2"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                      <circle cx="15.5" cy="16" r="1.1" fill="currentColor" />
                      <circle cx="21" cy="15.8" r="1.1" fill="currentColor" />
                    </svg>
                  </div>
                  <h2 className="blou-feature-card__title">
                    Świeże bowle i smoothie
                    <br />
                    prosto pod wydział
                  </h2>
                </div>
                <Link
                  to="/vendors"
                  className="blou-feature-card__btn blou-feature-card__btn--peach"
                >
                  Odkryj menu
                </Link>
              </article>
            </div>
          </div>
        </section>
      </div>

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
            <div className="blou-partner-box__copy">
              <p className="blou-eyebrow blou-eyebrow--sand">LOKALE PARTNERSKIE</p>
              <h2 className="blou-partner-box__title">Dołącz do sieci Blou przy kampusie.</h2>
              <p className="blou-partner-box__desc">
                Zarządzaj ofertą, dostawami i terminami w panelu dla lokali.
              </p>
            </div>
            <Link to="/login" className="blou-btn-sand">
              Panel lokalu →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
