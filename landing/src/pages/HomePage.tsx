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
              {/* Left Animated Twilight Delivery Cinema */}
              <div className="lp-cinema-stage">
                <div className="lp-cinema-badge">
                  <span className="lp-cinema-pulse" aria-hidden="true" />
                  <span>W TRASIE · DOSTAWA NA KAMPUS</span>
                </div>

                <svg
                  viewBox="0 0 640 360"
                  className="lp-cinema-svg"
                  role="img"
                  aria-label="Animowany bordowy van Blou jadący z jedzeniem pod drzwi akademika"
                >
                  <defs>
                    <linearGradient id="twilightSky" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#260A13" />
                      <stop offset="58%" stopColor="#3D1220" />
                      <stop offset="100%" stopColor="#5C202E" />
                    </linearGradient>
                    <radialGradient id="sunsetAura" cx="76%" cy="32%" r="48%">
                      <stop offset="0%" stopColor="#F5CFA8" stopOpacity="0.42" />
                      <stop offset="55%" stopColor="#C9735B" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#3D1220" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="headlightCone" x1="0%" y1="50%" x2="100%" y2="50%">
                      <stop offset="0%" stopColor="#FFE8BE" stopOpacity="0.52" />
                      <stop offset="100%" stopColor="#FFE8BE" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="vanBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#772334" />
                      <stop offset="55%" stopColor="#5B1624" />
                      <stop offset="100%" stopColor="#3F0D18" />
                    </linearGradient>
                  </defs>

                  {/* Sky & Soft Warm Dusk */}
                  <rect width="640" height="360" fill="url(#twilightSky)" />
                  <rect width="640" height="290" fill="url(#sunsetAura)" />
                  <circle cx="512" cy="84" r="24" fill="#F6DFC2" opacity="0.22" />
                  <circle cx="512" cy="84" r="14" fill="#FBEBD6" opacity="0.42" />

                  {/* Slow Far Campus Skyline (Parallax Loop) */}
                  <g className="lp-skyline-far" fill="#2E0E18" opacity="0.72">
                    <rect x="20" y="156" width="54" height="106" rx="4" />
                    <rect x="92" y="128" width="66" height="134" rx="4" />
                    <rect x="180" y="168" width="48" height="94" rx="4" />
                    <rect x="248" y="138" width="76" height="124" rx="4" />
                    <rect x="348" y="150" width="58" height="112" rx="4" />
                    <rect x="424" y="118" width="84" height="144" rx="4" />
                    <rect x="528" y="148" width="64" height="114" rx="4" />

                    <rect x="660" y="156" width="54" height="106" rx="4" />
                    <rect x="732" y="128" width="66" height="134" rx="4" />
                    <rect x="820" y="168" width="48" height="94" rx="4" />
                    <rect x="888" y="138" width="76" height="124" rx="4" />
                    <rect x="988" y="150" width="58" height="112" rx="4" />
                    <rect x="1064" y="118" width="84" height="144" rx="4" />
                    <rect x="1168" y="148" width="64" height="114" rx="4" />
                  </g>

                  {/* Mid Campus Buildings + Warm Lit Dorm Windows */}
                  <g className="lp-skyline-mid">
                    <rect x="55" y="176" width="78" height="86" rx="4" fill="#37111D" />
                    <rect x="70" y="192" width="12" height="14" rx="2" fill="#F7D2A2" opacity="0.65" />
                    <rect x="92" y="192" width="12" height="14" rx="2" fill="#F7D2A2" opacity="0.45" />
                    <rect x="70" y="216" width="12" height="14" rx="2" fill="#F7D2A2" opacity="0.55" />

                    <rect x="275" y="162" width="96" height="100" rx="4" fill="#33101B" />
                    <rect x="292" y="180" width="14" height="16" rx="2" fill="#F7D2A2" opacity="0.7" />
                    <rect x="316" y="180" width="14" height="16" rx="2" fill="#F7D2A2" opacity="0.5" />
                    <rect x="340" y="180" width="14" height="16" rx="2" fill="#A9C2E2" opacity="0.45" />
                    <rect x="292" y="206" width="14" height="16" rx="2" fill="#F7D2A2" opacity="0.55" />

                    <rect x="490" y="168" width="86" height="94" rx="4" fill="#37111D" />
                    <rect x="506" y="186" width="14" height="14" rx="2" fill="#F7D2A2" opacity="0.75" />
                    <rect x="530" y="186" width="14" height="14" rx="2" fill="#F7D2A2" opacity="0.4" />

                    <rect x="695" y="176" width="78" height="86" rx="4" fill="#37111D" />
                    <rect x="710" y="192" width="12" height="14" rx="2" fill="#F7D2A2" opacity="0.65" />
                    <rect x="915" y="162" width="96" height="100" rx="4" fill="#33101B" />
                    <rect x="932" y="180" width="14" height="16" rx="2" fill="#F7D2A2" opacity="0.7" />
                    <rect x="1130" y="168" width="86" height="94" rx="4" fill="#37111D" />
                    <rect x="1146" y="186" width="14" height="14" rx="2" fill="#F7D2A2" opacity="0.75" />
                  </g>

                  {/* Street Surface & Cobblestone Strip */}
                  <rect x="0" y="260" width="640" height="100" fill="#1E0910" />
                  <line x1="0" y1="260" x2="640" y2="260" stroke="#7A4550" strokeWidth="2" />

                  {/* Fast Scrolling Road Dashes */}
                  <g className="lp-road-dashes" fill="#E8C9A4" opacity="0.38">
                    <rect x="10" y="290" width="44" height="4" rx="2" />
                    <rect x="96" y="290" width="44" height="4" rx="2" />
                    <rect x="182" y="290" width="44" height="4" rx="2" />
                    <rect x="268" y="290" width="44" height="4" rx="2" />
                    <rect x="354" y="290" width="44" height="4" rx="2" />
                    <rect x="440" y="290" width="44" height="4" rx="2" />
                    <rect x="526" y="290" width="44" height="4" rx="2" />
                    <rect x="612" y="290" width="44" height="4" rx="2" />
                    <rect x="698" y="290" width="44" height="4" rx="2" />
                    <rect x="784" y="290" width="44" height="4" rx="2" />
                    <rect x="870" y="290" width="44" height="4" rx="2" />
                    <rect x="956" y="290" width="44" height="4" rx="2" />
                    <rect x="1042" y="290" width="44" height="4" rx="2" />
                    <rect x="1128" y="290" width="44" height="4" rx="2" />
                    <rect x="1214" y="290" width="44" height="4" rx="2" />
                  </g>

                  {/* Destination Pin Ahead of Truck */}
                  <g transform="translate(556, 212)">
                    <circle cx="0" cy="40" r="14" fill="#A9C2E2" opacity="0.22" />
                    <path
                      d="M0 0 C-10 0 -17 8 -17 17 C-17 29 0 42 0 42 C0 42 17 29 17 17 C17 8 10 0 0 0 Z"
                      fill="#A9C2E2"
                    />
                    <circle cx="0" cy="17" r="6" fill="#260A13" />
                  </g>

                  {/* Headlight Beam */}
                  <polygon points="444,218 616,192 616,262 444,234" fill="url(#headlightCone)" />

                  {/* Vintage Burgundy Corrugated Blou Van */}
                  <g className="lp-van-body">
                    {/* Ground Shadow */}
                    <ellipse cx="298" cy="264" rx="154" ry="12" fill="#0B0306" opacity="0.68" />

                    {/* Rear & Front Bumpers in Baby Blue */}
                    <rect x="136" y="242" width="22" height="9" rx="4" fill="#A9C2E2" />
                    <rect x="434" y="242" width="24" height="9" rx="4" fill="#A9C2E2" />

                    {/* Main Corrugated Van Body */}
                    <path
                      d="M148 118 Q148 104 164 104 L384 104 Q414 104 424 128 L442 176 Q448 188 448 206 L448 242 Q448 248 440 248 L154 248 Q148 248 148 240 Z"
                      fill="url(#vanBodyGrad)"
                      stroke="#913749"
                      strokeWidth="1.5"
                    />

                    {/* Baby-Blue Upper Accent Molding Strip */}
                    <rect x="150" y="120" width="212" height="4" rx="2" fill="#A9C2E2" opacity="0.85" />

                    {/* Classic Corrugated Side Ribs */}
                    <g stroke="#340913" strokeWidth="2.5" opacity="0.7">
                      <line x1="156" y1="186" x2="364" y2="186" />
                      <line x1="156" y1="194" x2="364" y2="194" />
                      <line x1="156" y1="202" x2="364" y2="202" />
                      <line x1="156" y1="210" x2="364" y2="210" />
                      <line x1="156" y1="218" x2="364" y2="218" />
                      <line x1="156" y1="226" x2="364" y2="226" />
                    </g>

                    {/* Side Sliding Door Line */}
                    <rect
                      x="266"
                      y="174"
                      width="68"
                      height="68"
                      rx="3"
                      fill="none"
                      stroke="#2B0710"
                      strokeWidth="2"
                    />
                    <rect x="276" y="190" width="12" height="5" rx="2" fill="#E8C9A4" opacity="0.7" />

                    {/* Cream Painted "Blou" Logo on Van Side */}
                    <text
                      x="252"
                      y="165"
                      textAnchor="middle"
                      fill="#F3DEC4"
                      fontSize="38"
                      style={{ fontFamily: "'Lobster', cursive" }}
                    >
                      Blou
                    </text>

                    {/* Cabin Window + Warm Glow */}
                    <path
                      d="M372 128 L412 128 L428 168 L372 168 Z"
                      fill="#200810"
                      stroke="#A9C2E2"
                      strokeWidth="2"
                    />
                    <path d="M378 134 L406 134 L418 162 L378 162 Z" fill="#F2C89B" opacity="0.28" />

                    {/* Front Headlight Lamp */}
                    <circle cx="445" cy="216" r="8" fill="#FFF0D4" stroke="#A9C2E2" strokeWidth="2" />

                    {/* Wheel Arches */}
                    <path d="M168 248 A30 30 0 0 1 228 248 Z" fill="#19050B" />
                    <path d="M366 248 A30 30 0 0 1 426 248 Z" fill="#19050B" />

                    {/* Rear Spinning Wheel */}
                    <g transform="translate(198, 248)">
                      <g className="lp-wheel-spin">
                        <circle r="24" fill="#141418" />
                        <circle r="14" fill="#A9C2E2" />
                        <circle r="6" fill="#E8E4DC" />
                        <line x1="-12" y1="0" x2="12" y2="0" stroke="#536A88" strokeWidth="2" />
                        <line x1="0" y1="-12" x2="0" y2="12" stroke="#536A88" strokeWidth="2" />
                      </g>
                    </g>

                    {/* Front Spinning Wheel */}
                    <g transform="translate(396, 248)">
                      <g className="lp-wheel-spin">
                        <circle r="24" fill="#141418" />
                        <circle r="14" fill="#A9C2E2" />
                        <circle r="6" fill="#E8E4DC" />
                        <line x1="-12" y1="0" x2="12" y2="0" stroke="#536A88" strokeWidth="2" />
                        <line x1="0" y1="-12" x2="0" y2="12" stroke="#536A88" strokeWidth="2" />
                      </g>
                    </g>
                  </g>
                </svg>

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
