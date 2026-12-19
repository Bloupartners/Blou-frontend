import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/layout/Logo';
import { buildExternalUrl } from '../utils/domains';
import '../components/layout/layout.css';
import './HomePageV3.css';

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  title: string;
  subtitle: string;
  tag: string;
  price: string;
  isCutout: boolean;
}

interface MenuCategory {
  id: string;
  name: string;
  description: string;
  image: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'box',
    image: '/blou-box.png',
    alt: 'Otwarty lunch box Blou z łososiem, jajkiem, edamame, warzywami i smoothie',
    title: 'Blou Lunch Box',
    subtitle: 'Łosoś, jajko, edamame i świeże smoothie',
    tag: 'Bestseller',
    price: '34 zł',
    isCutout: true,
  },
  {
    id: 'bowle',
    image: '/menu-bowle.jpg',
    alt: 'Świeży Poke Bowl z łososiem, awokado, edamame i ryżem',
    title: 'Świeże Bowle',
    subtitle: 'Poke z łososiem, kremowym awokado i ryżem',
    tag: 'Bowle',
    price: '34 zł',
    isCutout: false,
  },
  {
    id: 'wrapy',
    image: '/menu-wrapy.jpg',
    alt: 'Chrupiące wrapy z grillowanym kurczakiem i warzywami',
    title: 'Chrupiące Wrapy',
    subtitle: 'Grillowany kurczak, warzywa i sos sezamowy',
    tag: 'Wrapy',
    price: '26 zł',
    isCutout: false,
  },
  {
    id: 'bagietki',
    image: '/menu-bagietki.jpg',
    alt: 'Rzemieślnicza bagietka z szynką, serem i świeżymi warzywami',
    title: 'Rzemieślnicze Bagietki',
    subtitle: 'Wypiekane rano, idealne między wykładami',
    tag: 'Bagietki',
    price: '22 zł',
    isCutout: false,
  },
  {
    id: 'salatki',
    image: '/menu-salatki.jpg',
    alt: 'Sezonowa sałatka Cezar podana w ekologicznej misce',
    title: 'Sezonowe Sałatki',
    subtitle: 'Cezar, grecka i chrupiące dodatki w misce',
    tag: 'Sałatki',
    price: '28 zł',
    isCutout: false,
  },
  {
    id: 'kanapki',
    image: '/menu-kanapki.jpg',
    alt: 'Tostowana kanapka klubowa na ciepło',
    title: 'Kanapki Klubowe',
    subtitle: 'Tostowane na ciepło z chrupiącym pieczywem',
    tag: 'Kanapki',
    price: '24 zł',
    isCutout: false,
  },
  {
    id: 'sushi',
    image: '/menu-sushi.jpg',
    alt: 'Zestaw świeżego sushi maki i nigiri w pudełku na wynos',
    title: 'Zestawy Sushi',
    subtitle: 'Świeże maki i nigiri gotowe na wynos',
    tag: 'Sushi',
    price: '38 zł',
    isCutout: false,
  },
];

const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'bowle',
    name: 'Bowle',
    description: 'Poke, bowle wege i z kurczakiem.',
    image: '/menu-bowle.jpg',
  },
  {
    id: 'wrapy',
    name: 'Wrapy',
    description: 'Wrapy z kurczakiem i warzywami.',
    image: '/menu-wrapy.jpg',
  },
  {
    id: 'bagietki',
    name: 'Bagietki',
    description: 'Chrupiące bagietki z szynką i serem.',
    image: '/menu-bagietki.jpg',
  },
  {
    id: 'salatki',
    name: 'Sałatki',
    description: 'Cezar, grecka i sezonowe miski.',
    image: '/menu-salatki.jpg',
  },
  {
    id: 'kanapki',
    name: 'Kanapki',
    description: 'Kanapki klubowe i tosty na ciepło.',
    image: '/menu-kanapki.jpg',
  },
  {
    id: 'sushi',
    name: 'Sushi',
    description: 'Zestawy maki i nigiri na wynos.',
    image: '/menu-sushi.jpg',
  },
];

const STEPS = [
  {
    title: '01. Wybierz coś dobrego',
    text: 'Przeglądaj świeże bowle, wrapy i kanapki.',
  },
  {
    title: '02. Zamów po swojemu',
    text: 'Wybierz ulubione składniki i opłać w sekundę.',
  },
  {
    title: '03. Odbierz pod akademikiem',
    text: 'Dostarczamy prosto na kampus, bez czekania.',
  },
];

export function HomePage() {
  const webAppUrl = buildExternalUrl('webapp');
  const partnerRegisterUrl = buildExternalUrl('partners', '/register');

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3800);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentSlide = HERO_SLIDES[activeSlide] ?? HERO_SLIDES[0];

  function handlePrevSlide() {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }

  function handleNextSlide() {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }

  return (
    <div className="lp">
      {/* HERO */}
      <section className="lp-hero">
        <header className="lp-header">
          <nav aria-label="Nawigacja strony głównej" className="lp-nav">
            <a href="#o-nas" className="lp-nav__link">
              O nas
            </a>
            <a href="#jak-dzialamy" className="lp-nav__link">
              Jak działamy
            </a>
            <a href="#dla-restauracji" className="lp-nav__link">
              Dla restauracji
            </a>
            <a href="#kontakt" className="lp-nav__link">
              Kontakt
            </a>
          </nav>

          <div className="lp-header__logo">
            <Logo to="/" />
          </div>

          <div className="lp-header__actions">
            <Link to="/login" className="lp-header__login">
              Zaloguj się
            </Link>
            <a href={webAppUrl} className="lp-btn-blue lp-btn-blue--sm">
              Złóż zamówienie
            </a>
          </div>
        </header>

        <div className="lp-hero__grid">
          <div className="lp-hero__content">
            <h1 className="lp-hero__title">
              Jedzenie prosto
              <br />
              pod drzwi akademika
            </h1>
            <p className="lp-hero__lead">
              Szybka dostawa świeżych posiłków na kampus
              <br />i do akademików.
            </p>
            <a href={webAppUrl} className="lp-btn-blue">
              Zamów teraz
            </a>
          </div>

          <div className="lp-hero__visual">
            <div
              className="lp-slideshow"
              role="region"
              aria-roledescription="carousel"
              aria-label="Prezentacja dań Blou"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
            >
              <div className="lp-slideshow__stage">
                {HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <div
                      key={slide.id}
                      className={`lp-slide ${isActive ? 'lp-slide--active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        width="600"
                        height="497"
                        fetchPriority={idx === 0 ? 'high' : 'auto'}
                        className={
                          slide.isCutout ? 'lp-slide__img lp-slide__img--cutout' : 'lp-slide__img lp-slide__img--photo'
                        }
                      />
                    </div>
                  );
                })}

                <div className="lp-slideshow__controls">
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    className="lp-slideshow__arrow"
                    aria-label="Poprzednie danie"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    className="lp-slideshow__arrow"
                    aria-label="Następne danie"
                  >
                    ›
                  </button>
                </div>

                <div className="lp-slideshow__caption">
                  <div className="lp-slideshow__caption-main">
                    <span className="lp-slideshow__tag">{currentSlide.tag}</span>
                    <strong className="lp-slideshow__title">{currentSlide.title}</strong>
                    <span className="lp-slideshow__sub">{currentSlide.subtitle}</span>
                  </div>
                  <span className="lp-slideshow__price">{currentSlide.price}</span>
                </div>
              </div>

              <div className="lp-slideshow__dots" role="tablist" aria-label="Wybierz slajd z daniem">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSlide}
                    aria-label={`Pokaż: ${slide.title}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`lp-slideshow__dot ${
                      idx === activeSlide ? 'lp-slideshow__dot--active' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UNIFIED SEAMLESS PINK-TO-BEIGE GRADIENT CANVAS */}
      <div className="lp-light-canvas">
        {/* DOBRE RZECZY SĄ BLISKO + KROKI */}
        <section id="o-nas" className="lp-pink">
          <div className="lp-container">
            <h2 className="lp-h2">Dobre rzeczy są blisko</h2>
            <p className="lp-subtitle">Świeże dania na wynos, idealne między zajęciami.</p>

            <div id="jak-dzialamy" className="lp-steps">
              {STEPS.map((step) => (
                <article key={step.title} className="lp-glass-card">
                  <h3 className="lp-glass-card__title">{step.title}</h3>
                  <p className="lp-glass-card__text">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* VIDEO-STYLE BLOU TRUCK BANNER IN PINK-TO-BEIGE TRANSITION */}
        <section className="lp-delivery-showcase" aria-label="Animacja dostawy Blou na kampus">
          <div className="lp-container">
            <div className="lp-delivery-card">
              {/* Left Photorealistic Driving Van Cinema */}
              <div className="lp-cinema-stage">
                <div className="lp-cinema-badge">
                  <span className="lp-cinema-pulse" aria-hidden="true" />
                  <span>W TRASIE · DOSTAWA NA KAMPUS</span>
                </div>

                <div
                  className="lp-van-cinema"
                  role="img"
                  aria-label="Animowany bordowy van Blou jadący brukowaną ulicą z jedzeniem pod drzwi akademika"
                >
                  {/* Seamless looping blurred European street & café storefronts */}
                  <div className="lp-van-bg-track" aria-hidden="true">
                    <img
                      src="/blou-van-street-loop.jpg"
                      alt=""
                      className="lp-van-bg-img"
                      draggable={false}
                    />
                  </div>

                  {/* Faster parallax foreground cobblestone road strip */}
                  <div className="lp-van-road-track" aria-hidden="true">
                    <img
                      src="/blou-van-road-loop.jpg"
                      alt=""
                      className="lp-van-road-img"
                      draggable={false}
                    />
                  </div>

                  {/* Grounded driving van rig */}
                  <div className="lp-van-rig" aria-hidden="true">
                    <div className="lp-van-shadow" />
                    <div className="lp-van-exhaust">
                      <span className="lp-van-puff lp-van-puff--1" />
                      <span className="lp-van-puff lp-van-puff--2" />
                      <span className="lp-van-puff lp-van-puff--3" />
                    </div>

                    <div className="lp-van-chassis">
                      <img
                        src="/blou-van-body.png"
                        alt=""
                        className="lp-van-body-img"
                        draggable={false}
                      />
                      <div className="lp-van-wheel lp-van-wheel--rear">
                        <img
                          src="/blou-van-wheel-rear.png"
                          alt=""
                          className="lp-van-wheel-spin"
                          draggable={false}
                        />
                      </div>
                      <div className="lp-van-wheel lp-van-wheel--front">
                        <img
                          src="/blou-van-wheel-front.png"
                          alt=""
                          className="lp-van-wheel-spin"
                          draggable={false}
                        />
                      </div>
                      <div className="lp-van-headlight-glow" />
                    </div>
                  </div>

                  {/* Subtle cinematic framing vignette for badge & HUD contrast */}
                  <div className="lp-van-vignette" aria-hidden="true" />
                </div>

                {/* Bottom Frosted Route Progress HUD */}
                <div className="lp-cinema-hud">
                  <span>Kuchnia Blou</span>
                  <div className="lp-cinema-track" aria-hidden="true">
                    <div className="lp-cinema-fill" />
                  </div>
                  <strong>Pod drzwi akademika · ~15 min</strong>
                </div>
              </div>

              {/* Right Polish Editorial Panel */}
              <div className="lp-delivery-copy">
                <p className="lp-delivery-eyebrow">DOSTAWA BLOU NA KAMPUS</p>
                <h2 className="lp-delivery-title">
                  Jesteśmy w drodze z dobrym jedzeniem
                </h2>
                <p className="lp-delivery-text">
                  Nasz charakterystyczny van i kurierzy ruszają prosto z lokalnych kuchni pod drzwi
                  Twojego akademika. Świeże bowle, chrupiące wrapy i ciepłe posiłki docierają
                  dokładnie wtedy, gdy masz przerwę między zajęciami.
                </p>

                <ul className="lp-delivery-highlights">
                  <li>
                    <strong>15–25 min</strong>
                    <span>Czas dojazdu na kampus</span>
                  </li>
                  <li>
                    <strong>Na ciepło</strong>
                    <span>Prosto z lokalnej kuchni</span>
                  </li>
                  <li>
                    <strong>0 zł ukrytych</strong>
                    <span>Ceny studenckie i jasna dostawa</span>
                  </li>
                </ul>

                <div className="lp-delivery-actions">
                  <a href={webAppUrl} className="lp-btn-blue">
                    Zamów teraz →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MENU KATEGORIE + PARTNER CTA */}
        <section className="lp-cream">
          <div className="lp-container">
            <h2 className="lp-h2 lp-h2--small">Co dziś zjesz?</h2>

            <div className="lp-menu-grid">
              {MENU_CATEGORIES.map((cat) => (
                <article key={cat.id} className="lp-menu-card">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    width="400"
                    height="300"
                    loading="lazy"
                    className="lp-menu-card__img"
                  />
                  <div className="lp-menu-card__body">
                    <h3 className="lp-menu-card__title">{cat.name}</h3>
                    <p className="lp-menu-card__desc">{cat.description}</p>
                    <a href={webAppUrl} className="lp-menu-card__link">
                      Zobacz menu →
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div id="dla-restauracji" className="lp-partner">
              <h2 className="lp-partner__title">
                Gotujesz dobrze?
                <br />
                Daj się poznać studentom.
              </h2>
              <a href={partnerRegisterUrl} className="lp-partner__btn">
                Dołącz jako restauracja →
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
