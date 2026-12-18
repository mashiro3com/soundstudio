import React, { useEffect, useState } from 'react';
import { T, STORE_URL, CONTACT, HOME } from './i18n.js';

function useLang() {
  const [lang, setLang] = useState(() => {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ja' || q === 'en') return q;
    return localStorage.getItem('lang') || 'ja';
  });
  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.title = lang === 'en'
      ? 'Kawaii Sound Studio — Make any sound in your browser cute'
      : 'Kawaii Sound Studio — ブラウザの音を、かわいく自由に';
  }, [lang]);
  return [lang, setLang];
}

function Header({ lang, setLang, t, home }) {
  return (
    <header className="hdr">
      <a className="brand" href="/">
        <img src="/icon.png" alt="" />
        <span>Kawaii Sound Studio</span>
      </a>
      {home && (
        <nav className="nav">
          <a href="#features">{t.nav.features}</a>
          <a href="#shots">{t.nav.shots}</a>
          <a href="#faq">{t.nav.faq}</a>
        </nav>
      )}
      <div className="hdr-right">
        <a className="nav-priv" href="/privacy">{t.nav.privacy}</a>
        <div className="seg" role="group" aria-label="language">
          <button className={lang === 'ja' ? 'on' : ''} onClick={() => setLang('ja')}>日本語</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
      </div>
    </header>
  );
}

function StoreButton({ t, large }) {
  const cls = 'btn primary' + (large ? ' lg' : '');
  return STORE_URL ? (
    <a className={cls} href={STORE_URL}>{t.hero.cta}</a>
  ) : (
    <span className={cls + ' disabled'} aria-disabled="true">{t.hero.soon}</span>
  );
}

function Landing({ t, lang }) {
  const [shot, setShot] = useState(0);
  const dir = lang === 'en' ? 'en' : 'ja';
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="pill">{t.hero.badge}</span>
          <h1>{t.hero.title}</h1>
          <p className="lead">{t.hero.lead}</p>
          <div className="cta-row"><StoreButton t={t} large /></div>
        </div>
        <div className="hero-media">
          <img className="mascot" src="/chibi.png" alt="" />
          <iframe className="promo" src="https://www.youtube-nocookie.com/embed/Jq-LvZBUOo4?rel=0" title={t.hero.video} loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        </div>
      </section>

      <section id="features" className="section">
        <h2>{t.featuresTitle}</h2>
        <div className="grid">
          {t.features.map(([name, desc]) => (
            <article className="card" key={name}>
              <h3>{name}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section alt">
        <h2>{t.viewsTitle}</h2>
        <div className="views">
          {t.views.map(([name, desc], i) => (
            <article className="view" key={name}>
              <img src={`/shots/${dir}/store-0${i === 0 ? 1 : 4}.png`} alt={name} loading="lazy" />
              <h3>{name}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="shots" className="section">
        <h2>{t.shotsTitle}</h2>
        <div className="shot-main">
          <img src={`/shots/${dir}/store-0${shot + 1}.png`} alt={t.shots[shot]} />
        </div>
        <div className="thumbs">
          {t.shots.map((name, i) => (
            <button key={name} className={i === shot ? 'on' : ''} onClick={() => setShot(i)} aria-label={name}>
              <img src={`/shots/${dir}/store-0${i + 1}.png`} alt="" loading="lazy" />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="faq" className="section narrow">
        <h2>{t.faqTitle}</h2>
        {t.faq.map(([q, a]) => (
          <details key={q} className="faq">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <section className="section cta">
        <img src="/chibi.png" alt="" />
        <h2>{t.ctaTitle}</h2>
        <StoreButton t={t} large />
      </section>
    </>
  );
}

function Privacy({ t }) {
  return (
    <main className="section narrow privacy">
      <a className="back" href="/">{t.back}</a>
      <h1>{t.privacyTitle}</h1>
      <p className="muted">{t.updated}</p>
      <ol>
        {t.privacy.map(([h, p]) => (
          <li key={h}><strong>{h}</strong><p>{h === 'お問い合わせ' || h === 'Contact' ? <a href={`mailto:${CONTACT}`}>{CONTACT}</a> : p}</p></li>
        ))}
      </ol>
    </main>
  );
}

export default function App() {
  const [lang, setLang] = useLang();
  const t = T[lang];
  const isPrivacy = location.pathname.replace(/\/+$/, '') === '/privacy';
  return (
    <>
      <div className="bg" aria-hidden="true" />
      <Header lang={lang} setLang={setLang} t={t} home={!isPrivacy} />
      {isPrivacy ? <Privacy t={t} /> : <Landing t={t} lang={lang} />}
      <footer className="ftr">
        <div>
          <a href="/privacy">{t.footer.privacy}</a>
          <a href={`mailto:${CONTACT}`}>{t.footer.contact}</a>
          <a href={HOME}>mashiro3.com</a>
        </div>
        <small>© 2026 Kawaii Sound Studio · {t.footer.made}</small>
      </footer>
    </>
  );
}
