// Génère index.html (FR) et en/index.html (EN) : version 2 (nuit + champagne).
// Usage : node tools/build-v2.mjs   (l'ancienne version claire est conservée dans le tag git v1-light)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fr as frC, en as enC } from './content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const credits = JSON.parse(readFileSync(join(root, 'assets/img/credits.json'), 'utf8'));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const a = s => s.replace(/"/g, '&quot;');

const T = {
  fr: {
    lang: 'fr', base: '', other: 'en/', otherCode: 'en', otherLabel: 'EN', locale: 'fr-FR', root: 'https://kaizen-agi.github.io/ikaria-retraite/',
    title: 'IKARIA | Immersion en Zone Bleue | The Art of Living Longer',
    desc: "IKARIA : une immersion en petit groupe sur l'île grecque d'Ikaria, entre sagesse antique et science de la longévité. Recevez le programme.",
    skip: 'Aller au contenu', nav: 'Navigation principale', menu: 'Menu',
    links: ['L\'expérience', 'La journée', 'Les lieux', 'Réserver'], cta: 'Réserver ma place',
    cap: 'Au-dessus du bruit, la mer Égée.', h1: ['The Art of', 'Living Longer.'],
    sub: "Une immersion en petit groupe sur l'île grecque d'Ikaria, entre sagesse antique et science de la longévité.",
    discover: 'Découvrir', scroll: 'Faire défiler',
    heroAlt: "Crique d'Ikaria au coucher du soleil, mer Égée, falaises sombres et vagues turquoise",
    aboutH: 'Une autre façon de vivre.',
    aboutP: "Ikaria n'est pas simplement un séjour. C'est une immersion dans un cadre de vie : le corps retrouve sa place, l'alimentation redevient simple, le lien humain passe au premier plan, le sens retrouve toute son importance.",
    feat: [['Le mouvement', "Des marches, de la mobilité douce et des activités en plein air, adaptées à chacun."], ["L'alimentation", 'Des repas de cuisine méditerranéenne locale, partagés à table.'], ['Le lien humain', 'Des rencontres avec des habitants, de la musique, des tables partagées.'], ['Le sens', "Des temps de pause, d'écoute et d'introspection guidée, toujours facultatifs."]],
    disclaim: "IKARIA n'est ni une expérience religieuse, ni un traitement médical, ni une promesse d'allonger la durée de vie.",
    dayH: 'Une journée à Ikaria.', dayAlt: "Plage de Messakti à Ikaria au coucher du soleil, baigneurs, parasols de paille et mer Égée", dayCap: "Messakti, côte nord d'Ikaria.",
    day: [['Aube', 'Un réveil en douceur, la lumière sur la mer.'], ['Matin', 'Mouvement et présence, au rythme de chacun.'], ['Après-midi', "Marche, baignade, découverte d'un village."], ['Soir', 'Table partagée, musique, rencontres.']],
    sunLabel: 'Soleil', sunFallback: "Le soleil se couche chaque soir sur l'Égée.",
    dayNote: "Un exemple de journée, pour ressentir le rythme du séjour. Le programme détaillé est communiqué avec la réservation.", getProg: 'Recevoir le programme',
    placesH: "L'île, de village en village.",
    places: [['karavostamo', 'Les villages', 'Des maisons de pierre accrochées aux collines.', "Village de Karavostamo, côte sud d'Ikaria", '50% 60%'], ['kampos', 'Les panigiria', "Les fêtes traditionnelles de l'île : musique, danse, repas partagés.", "Longue table festive éclairée la nuit devant une chapelle de pierre blanche à Kampos, Ikaria", '50% 50%'], ['ikaria-coast', 'La mer', 'Des criques claires, loin des foules.', "Falaise de granite clair au bord d'une eau turquoise à Ikaria", '50% 60%'], ['icarus-statue', 'La légende', 'Icare, selon la mythologie : une histoire, pas un fait historique.', "Statue d'Icare au port d'Agios Kirykos", '50% 50%']],
    filmsH: 'Ikaria en mouvement.',
    films: [['ikaria-vie', 'Les criques, le port, la fête du village.'], ['crique-bleue', 'Une eau turquoise, un bateau, rien d’autre.'], ['coucher-feuillage', 'Le soleil qui descend derrière les feuillages.'], ['coucher-mer', 'Le dernier éclat sur la mer.']],
    leadH: 'Menée par Patrick Gorce.',
    leadP: "Coach longévité, auteur de « Les 4 Piliers de la Longévité », percussionniste et expert des Zones Bleues. Il explore depuis plus de 40 ans les traditions ancestrales et les sciences de la santé.",
    leadCta: 'Découvrir Patrick Gorce', leadUrl: 'https://www.coachlongevite.fr/',
    passH: 'Votre place à Ikaria.', passP: 'Sans engagement : nous vous répondons personnellement, avec le programme confirmé.', passNote: 'Les dates, le tarif et les conditions sont communiqués avec le programme.',
    ticket: 'Demande de place', first: 'Prénom', email: 'E-mail', from: 'De', fromPh: 'Votre ville', to: 'Vers', toVal: 'Ikaria, mer Égée', msg: 'Un mot (facultatif)',
    consent: "J'accepte d'être recontacté(e) à propos d'IKARIA.", send: 'Envoyer ma demande', err: 'Merci de renseigner votre prénom, un e-mail valide et d’accepter.', ok: 'Votre messagerie va s’ouvrir.', subj: 'Demande de place IKARIA',
    foot: "Les mythes sont présentés comme des mythes. Les études sur les Zones Bleues sont observationnelles et ne prouvent pas qu'une habitude précise prolonge la vie.",
    credits: 'Crédits photographiques', up: 'Retour en haut',
    live: { now: 'À Ikaria, il est {t}.', set: 'Coucher du soleil dans {d}.', rise: 'Lever du soleil dans {d}.', h: 'h', min: 'min' },
  },
  en: {
    lang: 'en', base: '../', other: '../', otherCode: 'fr', otherLabel: 'FR', locale: 'en-GB', root: 'https://kaizen-agi.github.io/ikaria-retraite/en/',
    title: 'IKARIA | Blue Zone Immersion | The Art of Living Longer',
    desc: 'IKARIA: a small-group immersion on the Greek island of Ikaria, where ancient wisdom meets modern longevity science. Get the programme.',
    skip: 'Skip to content', nav: 'Main navigation', menu: 'Menu',
    links: ['The experience', 'The day', 'The places', 'Book'], cta: 'Book my place',
    cap: 'Above the noise, the Aegean.', h1: ['The Art of', 'Living Longer.'],
    sub: 'A small-group immersion on the Greek island of Ikaria, where ancient wisdom meets modern longevity science.',
    discover: 'Discover', scroll: 'Scroll',
    heroAlt: 'Ikaria cove at sunset, Aegean Sea, dark cliffs and turquoise waves',
    aboutH: 'Another way of living.',
    aboutP: 'Ikaria is not simply a stay. It is an immersion in a way of life: the body finds its place again, food becomes simple again, human connection takes centre stage, and meaning matters again.',
    feat: [['Movement', 'Walks, gentle mobility and outdoor activities, adapted to everyone.'], ['Food', 'Local Mediterranean meals, shared at the table.'], ['Human connection', 'Meetings with residents, music, shared tables.'], ['Meaning', 'Time to pause, listen and reflect, always optional.']],
    disclaim: 'IKARIA is neither a religious experience, nor a medical treatment, nor a promise to extend lifespan.',
    dayH: 'A day on Ikaria.', dayAlt: 'Messakti beach on Ikaria at sunset, swimmers, straw parasols and the Aegean Sea', dayCap: 'Messakti, on the north coast of Ikaria.',
    day: [['Dawn', 'A gentle wake-up, light on the sea.'], ['Morning', 'Movement and presence, at your own pace.'], ['Afternoon', 'Walking, swimming, discovering a village.'], ['Evening', 'A shared table, music, encounters.']],
    sunLabel: 'Sun', sunFallback: 'On Ikaria, the sun sets over the Aegean every evening.',
    dayNote: 'An example day, to feel the rhythm of the stay. The detailed programme is shared at booking.', getProg: 'Get the programme',
    placesH: 'The island, village by village.',
    places: [['karavostamo', 'The villages', 'Stone houses clinging to the hills.', 'Karavostamo village, south coast of Ikaria', '50% 60%'], ['kampos', 'The panigiria', "The island's traditional feasts: music, dance, shared meals.", 'Long festive table lit at night in front of a white stone chapel at Kampos, Ikaria', '50% 50%'], ['ikaria-coast', 'The sea', 'Clear coves, away from the crowds.', 'Pale granite cliff beside turquoise water on Ikaria', '50% 60%'], ['icarus-statue', 'The legend', 'Icarus, according to mythology: a tale, not a historical fact.', 'Statue of Icarus at Agios Kirykos harbour', '50% 50%']],
    filmsH: 'Ikaria in motion.',
    films: [['ikaria-vie', 'The coves, the harbour, the village feast.'], ['crique-bleue', 'Turquoise water, one boat, nothing else.'], ['coucher-feuillage', 'The sun going down behind the foliage.'], ['coucher-mer', 'The last glow on the sea.']],
    leadH: 'Led by Patrick Gorce.',
    leadP: 'Longevity coach, author of “Les 4 Piliers de la Longévité”, percussionist and Blue Zones expert. For over 40 years he has explored ancestral traditions and the health sciences.',
    leadCta: 'Meet Patrick Gorce', leadUrl: 'https://www.coachlongevite.fr/',
    passH: 'Your place on Ikaria.', passP: 'No commitment: we reply personally, with the confirmed programme.', passNote: 'Dates, price and terms are shared with the programme.',
    ticket: 'Place request', first: 'First name', email: 'E-mail', from: 'From', fromPh: 'Your city', to: 'To', toVal: 'Ikaria, Aegean Sea', msg: 'A note (optional)',
    consent: 'I agree to be contacted about IKARIA.', send: 'Send my request', err: 'Please enter your first name, a valid e-mail and accept.', ok: 'Your mail app will open.', subj: 'IKARIA place request',
    foot: 'Myths are presented as myths. Blue Zone studies are observational and do not prove that any single habit extends life.',
    credits: 'Photo credits', up: 'Back to top',
    live: { now: 'On Ikaria it is {t}.', set: 'Sunset in {d}.', rise: 'Sunrise in {d}.', h: 'h', min: 'min' },
  },
};

function page(t) {
  const c = t.lang === 'fr' ? frC : enC;
  const B0 = t.base;
  const img = (n, alt, pos) => {
    const d = credits.find(x => x.file.endsWith('/' + n + '.jpg'));
    return `<img src="${B0}assets/img/${n}.jpg" width="${d.width}" height="${d.height}" loading="lazy" decoding="async" alt="${a(alt)}" style="object-position:${pos}">`;
  };
  const used = new Set(['nas-beach', 'messakti-sunset', ...t.places.map(p => p[0])]);
  const cred = credits.filter(d => used.has(d.file.split('/').pop().replace('.jpg', '')))
    .map(d => `<a href="${d.page}">“${esc(d.title)}”</a> ${d.creator}, <a href="${d.licenseUrl}">${d.license}</a>`).join('; ');
  const B = t.base;
  const soundChapters = c.sound.chapters.split('|').map((n, i) => `<li><button type="button" class="s-chap" data-chap="${i}" aria-pressed="${i === 0}">${n}</button></li>`).join('');
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${t.desc}">
<link rel="canonical" href="${t.root}">
<link rel="alternate" hreflang="fr" href="https://kaizen-agi.github.io/ikaria-retraite/">
<link rel="alternate" hreflang="en" href="https://kaizen-agi.github.io/ikaria-retraite/en/">
<link rel="alternate" hreflang="x-default" href="https://kaizen-agi.github.io/ikaria-retraite/">
<meta property="og:title" content="${a(t.title)}">
<meta property="og:description" content="${a(t.desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://kaizen-agi.github.io/ikaria-retraite/assets/img/nas-beach.jpg">
<meta name="theme-color" content="#0B1822">
<link rel="icon" href="${B}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${B}assets/img/nas-beach.jpg">
<link rel="stylesheet" href="${B}assets/v2.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>

<header class="bar" id="bar">
  <a class="wm" href="#top" aria-label="IKARIA">IKARIA</a>
  <nav class="links" id="links" aria-label="${t.nav}">
    <a href="#experience"><span>01</span> ${t.links[0]}</a>
    <a href="#journee"><span>02</span> ${t.links[1]}</a>
    <a href="#lieux"><span>03</span> ${t.links[2]}</a>
    <a href="#reserver"><span>04</span> ${t.links[3]}</a>
    <a class="lang" href="${t.other}" hreflang="${t.otherCode}" lang="${t.otherCode}">${t.otherLabel}</a>
  </nav>
  <a class="btn btn-gold bar-cta" href="#reserver">${t.cta}</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="links"><span class="sr">${t.menu}</span><i></i></button>
</header>

<main id="main">

<section class="hero" id="top">
  <div class="layer l-back" data-speed="0.18"><img src="${B}assets/img/nas-beach.jpg" width="1920" height="1437" alt="${a(t.heroAlt)}" fetchpriority="high"></div>
  <div class="haze h1" data-speed="0.32" aria-hidden="true"></div>
  <div class="haze h2" data-speed="0.5" aria-hidden="true"></div>
  <div class="hero-copy">
    <p class="cap-top">${t.cap}</p>
    <h1><span>${t.h1[0]}</span> <span>${t.h1[1]}</span></h1>
    <p class="hero-sub">${t.sub}</p>
    <div class="actions">
      <a class="btn btn-gold" href="#reserver">${t.cta}</a>
      <a class="btn btn-line" href="#experience">${t.discover}</a>
    </div>
  </div>
  <a class="cue" href="#experience"><span>${t.scroll}</span><i aria-hidden="true"></i></a>
</section>

<section class="about" id="experience" aria-labelledby="about-h">
  <div class="wrap">
    <div class="about-head rv">
      <h2 id="about-h">${t.aboutH}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="reading" data-reading>${t.aboutP}</p>
    </div>
    <div class="steps" data-steps>
      <div class="steps-list">
        <span class="track" aria-hidden="true"><i class="track-fill"></i></span>
        <ol>${t.feat.map(([h, p], i) => `
          <li class="step${i === 0 ? ' on' : ''}" data-i="${i}">
            <figure class="step-pic">${img(c.pillars.items[i].img, c.pillars.items[i].alt, c.pillars.items[i].pos)}</figure>
            <span class="n">0${i + 1}</span><h3>${h}</h3><p>${p}</p>
          </li>`).join('')}
        </ol>
      </div>
      <div class="stage" aria-hidden="true">${t.feat.map((_, i) => `<span class="stage-img${i === 0 ? ' on' : ''}" data-i="${i}">${img(c.pillars.items[i].img, '', c.pillars.items[i].pos)}</span>`).join('')}</div>
    </div>
    <p class="note rv">${t.disclaim}</p>
  </div>
</section>

<section class="day" id="journee" aria-labelledby="day-h">
  <div class="wrap split">
    <figure class="pic rv">
      <img src="${B}assets/img/messakti-sunset.jpg" width="1920" height="1437" loading="lazy" decoding="async" alt="${a(t.dayAlt)}">
      <figcaption>${t.dayCap}</figcaption>
    </figure>
    <div class="spec rv">
      <h2 id="day-h">${t.dayH}</h2>
      <span class="rule" aria-hidden="true"></span>
      <dl>${t.day.map(([k, v]) => `
        <div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
        <div><dt>${t.sunLabel}</dt><dd id="sun">${t.sunFallback}</dd></div>
      </dl>
      <p class="note">${t.dayNote}</p>
      <a class="btn btn-line" href="#reserver">${t.getProg}</a>
    </div>
  </div>
</section>

<section class="places" id="lieux" aria-labelledby="places-h">
  <div class="wrap">
    <div class="about-head rv"><h2 id="places-h">${t.placesH}</h2><span class="rule" aria-hidden="true"></span></div>
    <ul class="tiles">${t.places.map(([n, h, p, alt, pos]) => {
      const d = credits.find(x => x.file.endsWith('/' + n + '.jpg'));
      return `
      <li class="rv"><img src="${B}assets/img/${n}.jpg" width="${d.width}" height="${d.height}" loading="lazy" decoding="async" alt="${a(alt)}" style="object-position:${pos}"><h3>${h}</h3><p>${p}</p></li>`;
    }).join('')}
    </ul>
  </div>
</section>

<section class="films" aria-labelledby="films-h">
  <div class="wrap">
    <div class="about-head rv"><h2 id="films-h">${t.filmsH}</h2><span class="rule" aria-hidden="true"></span></div>
    <ul class="reels">${t.films.map(([n, cap]) => `
      <li><video muted loop playsinline preload="none" poster="${B}assets/video/${n}.jpg" data-src="${B}assets/video/${n}.mp4" aria-label="${a(cap)}"></video></li>`).join('')}
    </ul>
  </div>
</section>

<section class="lead-sec" aria-labelledby="lead-h">
  <div class="wrap about-head rv">
    <h2 id="lead-h">${t.leadH}</h2>
    <span class="rule" aria-hidden="true"></span>
    <p>${t.leadP}</p>
    <a class="btn btn-line" href="${t.leadUrl}" rel="noopener" target="_blank">${t.leadCta}</a>
  </div>
</section>

<section class="pass" id="reserver" aria-labelledby="pass-h">
  <div class="wrap split">
    <div class="pass-copy rv">
      <h2 id="pass-h">${t.passH}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p>${t.passP}</p>
      <p class="note">${t.passNote}</p>
    </div>
    <form class="ticket rv" id="form" novalidate data-err="${a(t.err)}" data-ok="${a(t.ok)}" data-subj="${a(t.subj)}">
      <div class="ticket-top"><span>IKARIA</span><span>${t.ticket}</span></div>
      <label>${t.first}<input name="prenom" autocomplete="given-name" required></label>
      <label>${t.email}<input type="email" name="email" autocomplete="email" required></label>
      <div class="row">
        <label>${t.from}<input name="depart" placeholder="${a(t.fromPh)}"></label>
        <label>${t.to}<input value="${a(t.toVal)}" readonly tabindex="-1"></label>
      </div>
      <label>${t.msg}<textarea name="message" rows="3"></textarea></label>
      <label class="check"><input type="checkbox" name="rgpd" required><span>${t.consent}</span></label>
      <button class="btn btn-gold block" type="submit">${t.send}</button>
      <p class="status" id="status" role="status"></p>
    </form>
  </div>
</section>

</main>

<footer class="foot">
  <div class="wrap">
    <p class="wordmark" aria-hidden="true">IKARIA</p>
    <p>${t.disclaim} ${t.foot}</p>
    <p>${t.credits} : ${cred}</p>
    <p><a href="#top">${t.up}</a></p>
  </div>
</footer>

<div class="sound" id="sound">
  <button class="sound-main" id="sound-main" type="button" aria-expanded="false" aria-controls="sound-panel">
    <span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <span class="sound-label">${c.sound.label}</span>
  </button>
  <div class="sound-panel" id="sound-panel" hidden>
    <div class="sound-row">
      <button type="button" class="s-play" id="s-play" data-play="${c.sound.play}" data-pause="${c.sound.pause}">${c.sound.play}</button>
      <button type="button" class="s-mute" id="s-mute" aria-pressed="false" data-mute="${c.sound.mute}" data-unmute="${c.sound.unmute}">${c.sound.mute}</button>
      <button type="button" class="s-close" id="s-close">${c.sound.close}</button>
    </div>
    <p class="sound-h" id="sound-h">${c.sound.chapterLabel}</p>
    <ol class="s-chaps" aria-labelledby="sound-h">${soundChapters}</ol>
    <p class="sound-note">${c.sound.note}</p>
  </div>
</div>

<script>window.IKARIA=${JSON.stringify({ lang: t.lang, locale: t.locale, live: t.live })}</script>
<script src="${B}assets/v2.js" defer></script>
<script src="${B}assets/sound.js" defer></script>
</body>
</html>
`;
}

// v3 : même page, avec l'en-tête plein écran (vidéo, marque, titre sur deux lignes, navigation en pilules)
function page3(t0, main = false) {
  const t = main ? t0 : { ...t0, base: '../' + t0.base, root: 'https://kaizen-agi.github.io/ikaria-retraite/v2/' + (t0.lang === 'en' ? 'en/' : '') };
  const B = t.base;
  const pills = (cls) => t.links.map((l, i) => {
    const id = ['experience', 'journee', 'lieux', 'reserver'][i];
    return `<li><div class="h3-rv"${cls ? '' : ` style="--dl:${480 + i * 90}ms"`}><a class="h3-pill" href="#${id}"><span class="h3-fill"></span><span class="h3-lab"><span>${l}</span><span aria-hidden="true">${l}</span></span></a></div></li>`;
  }).join('');
  const lines = (m) => t.h1.map((l, i) => `<div class="h3-rv" style="--dl:${200 + i * 120}ms"><span class="ln">${l.toUpperCase()}</span></div>`).join('');
  const hero = `<section class="h3" id="top">
  <video class="h3-video" src="${B}assets/video/hero-ikaria.mp4" poster="${B}assets/video/hero-ikaria.jpg" autoplay muted loop playsinline preload="auto" aria-label="${a(t.heroAlt)}"></video>
  <div class="h3-layer">
    <div class="h3-col">
      <div class="h3-rv"><a class="h3-brand" href="#top">IKARIA</a></div>
      <h1 class="h3-h1">${lines()}</h1>
      <nav class="h3-nav" aria-label="${t.nav}"><ul>${pills()}</ul></nav>
    </div>
  </div>
  <div class="h3-wash" aria-hidden="true"></div>
  <div class="h3-mob">
    <div class="h3-rv"><a class="h3-brand" href="#top">IKARIA</a></div>
    <p class="h3-h1" role="presentation">${lines()}</p>
    <nav aria-label="${t.nav}"><ul>${pills(true)}</ul></nav>
  </div>
</section>`;
  let h = page(t);
  h = h.replace(/<section class="hero" id="top">[\s\S]*?<\/section>/, hero);
  h = h.replace('</head>', `${main ? '' : '<meta name="robots" content="noindex">\n'}<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Outfit:wght@300;400&display=swap" rel="stylesheet">\n<link rel="stylesheet" href="${B}assets/v3-hero.css">\n</head>`);
  h = h.replace('<header class="bar" id="bar">', '<header class="bar late" id="bar">');
  h = h.replace(`<script src="${B}assets/v2.js" defer></script>`, `<script src="${B}assets/v2.js" defer></script>\n<script src="${B}assets/v3-hero.js" defer></script>`);
  h = h.replace(/<link rel="preload" as="image"[^>]*>\n/, '');
  return h;
}

// Site principal = v3 (en-tête vidéo). La v2 reste consultable sous /v2/.
const redirect = (to) => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="https://kaizen-agi.github.io/ikaria-retraite/"><meta name="robots" content="noindex"><title>IKARIA</title></head><body><a href="${to}">IKARIA</a></body></html>`;
mkdirSync(join(root, 'en'), { recursive: true });
mkdirSync(join(root, 'v2/en'), { recursive: true });
mkdirSync(join(root, 'v3/en'), { recursive: true });
writeFileSync(join(root, 'index.html'), page3(T.fr, true));
writeFileSync(join(root, 'en/index.html'), page3(T.en, true));
const noidx = h => h.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
writeFileSync(join(root, 'v2/index.html'), noidx(page(Object.assign({}, T.fr, { base: '../', root: 'https://kaizen-agi.github.io/ikaria-retraite/v2/' }))));
writeFileSync(join(root, 'v2/en/index.html'), noidx(page(Object.assign({}, T.en, { base: '../../', root: 'https://kaizen-agi.github.io/ikaria-retraite/v2/en/' }))));
writeFileSync(join(root, 'v3/index.html'), redirect('../'));
writeFileSync(join(root, 'v3/en/index.html'), redirect('../../en/'));
console.log('built: main = v3 hero (index.html, en/index.html); v2 under /v2/; /v3/ redirects');
