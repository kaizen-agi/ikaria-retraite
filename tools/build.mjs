// Génère index.html (FR) et en/index.html (EN). Usage : node tools/build.mjs
// Système visuel : papier crème, serif éditoriale, cartes douces, bleu profond (références IKARIA).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fr, en } from './content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const credits = JSON.parse(readFileSync(join(root, 'assets/img/credits.json'), 'utf8'));
const dims = Object.fromEntries(credits.map(c => [c.file.split('/').pop().replace('.jpg', ''), c]));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attrEsc = s => s.replace(/"/g, '&quot;');
const used = new Set();

function img(c, name, alt, { cls = '', pos = '50% 50%', lazy = true } = {}) {
  const d = dims[name]; used.add(name);
  return `<img class="${cls}" src="${c.base}assets/img/${name}.jpg" width="${d.width}" height="${d.height}" alt="${attrEsc(alt)}" ${lazy ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'} style="object-position:${pos}">`;
}

// Icônes d'interface au trait fin (24px)
const I = {
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c3-5 6-8 10-10"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 2 5 5"/>',
  sun: '<circle cx="12" cy="14" r="4"/><path d="M12 4v3M4.5 9l2 2M19.5 9l-2 2M2 18h3M19 18h3"/>',
  mountain: '<path d="M2 19l7-11 4 6 3-4 6 9z"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  lotus: '<path d="M12 20c-4 0-7-3-8-8 3 0 6 1.5 8 4 2-2.500 5-4 8-4-1 5-4 8-8 8z"/><path d="M12 16c-2-3-2-7 0-10 2 3 2 7 0 10z"/>',
  moon: '<path d="M20 14A8 8 0 019.500 4 8 8 0 1020 14z"/>',
  bowl: '<path d="M3 11h18a9 9 0 01-18 0z"/><path d="M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>',
  wing: '<path d="M3 15c4 1 8-1 11-6 2-3 5-3 7-3-1 6-5 11-11 11-3 0-5-1-7-2z"/>',
  grape: '<circle cx="9" cy="9" r="2.500"/><circle cx="15" cy="9" r="2.500"/><circle cx="12" cy="14" r="2.500"/><path d="M12 3c0 2 1 3 3 3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.5"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',
  run: '<circle cx="14" cy="5" r="2"/><path d="M9 21l3-6 3 2 2 4M12 15l-1-5 4-1 3 4M8 11l3-2"/>',
};
const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const arrow = ic('arrow', 'ic arr');
const pillarIcons = ['run', 'leaf', 'users', 'lotus'];
const dayIcons = ['sun', 'lotus', 'mountain', 'moon'];
const factIcons = ['pin', 'users', 'calendar', 'leaf'];
const archIcons = ['leaf', 'mountain', 'music'];
const wordIcons = ['wing', 'sun', 'grape'];

function page(c) {
  used.clear();
  const lang = c.lang, other = lang === 'fr' ? 'en' : 'fr';

  const navLinks = c.nav.links.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('');
  const rail = c.story.chapters.map((ch, i) => `<li><a href="#chap-${i}" data-chap="${i}">${ch.k}</a></li>`).join('');
  const chapters = c.story.chapters.map((ch, i) => `
      <article class="chap" id="chap-${i}" data-i="${i}">
        <figure class="chap-fig">
          <div class="chap-img">${img(c, ch.img, ch.alt, { pos: ch.pos })}</div>
          <figcaption>${ch.cap}</figcaption>
        </figure>
        <div class="chap-text">
          <h3>${ch.k}</h3>
          <p class="tag">${ch.tag}</p>
          <p>${ch.t}</p>
        </div>
      </article>`).join('');

  const arch = c.manifesto.arch.map(([a, b], i) => `<li class="card soft-card">${ic(archIcons[i] || 'leaf', 'ic ic-gold')}<h3>${a}</h3><p>${b}</p></li>`).join('');

  const pCards = c.pillars.items.map((p, i) => `
      <li><button type="button" class="pcard" data-p="${i}" aria-pressed="${i === 0}">
        <span class="pimg">${img(c, p.img, p.alt, { pos: p.pos })}<span class="badge-n">0${i + 1}</span></span>
        <span class="pbody">${ic(pillarIcons[i], 'ic ic-gold')}<span class="ptitle">${p.t}</span></span>
      </button></li>`).join('');
  const pDetails = c.pillars.items.map((p, i) => `
    <div class="pdetail${i === 0 ? ' on' : ''}" data-p="${i}">
      <div class="pd-img">${img(c, p.img, p.alt, { pos: p.pos })}</div>
      <div class="pd-text">
        <p class="num">0${i + 1} —</p>
        <h3>${p.t}</h3>
        <div class="tabs" role="tablist">${p.lines.map(([a], k) => `<button type="button" role="tab" class="tab" aria-selected="${k === 0}" data-k="${k}">${a}</button>`).join('')}</div>
        ${p.lines.map(([a, b], k) => `<p class="pane${k === 0 ? ' on' : ''}" role="tabpanel" data-k="${k}">${b}</p>`).join('')}
      </div>
    </div>`).join('');

  const dayTiles = c.day.phases.map(([when, word, text, hear, see, im, alt, pos], i) => `
      <li class="dtile">
        <div class="dimg">${img(c, im, alt, { pos })}</div>
        <span class="dicon">${ic(dayIcons[i], 'ic')}</span>
        <p class="when">${when}</p>
        <h3>${word}</h3>
        <p>${text}</p>
        <p class="hs"><strong>${c.day.hear}</strong> ${hear}. <strong>${c.day.see}</strong> ${see}.</p>
      </li>`).join('');

  const expCards = c.exps.items.map(([t, d, im, alt, pos]) => `
      <li class="card ecard"><div class="eimg">${img(c, im, alt, { pos })}</div><div class="ebody"><h3>${t}</h3><p>${d}</p></div></li>`).join('');

  const groups = c.program.groups.map(([g, items]) => `
        <section class="grp">
          <h3>${g}</h3>
          ${items.map(([n, d]) => `<p class="it"><span>${n}</span><small>${d}</small></p>`).join('\n          ')}
        </section>`).join('');

  const faq = c.faq.items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n        ');
  const who = c.who.items.map(([t, d]) => `<li class="card soft-card"><h3>${t}</h3><p>${d}</p></li>`).join('\n        ');
  const roles = c.guides.roles.map(([t, d]) => `<li class="card soft-card"><h3>${t}</h3><p>${d}</p></li>`).join('');
  const facts = c.faq.facts.slice(0, 4).map(([k, v], i) => `<li>${ic(factIcons[i], 'ic ic-gold')}<p><small>${k}</small><b>${v}</b></p></li>`).join('');
  const words = c.together.words.map((w, i) => `<li>${ic(wordIcons[i % 3], 'ic ic-gold')}<span>${w}</span></li>`).join('');

  const cols = c.footer.cols.map(([h, items]) => `
      <div><p class="fh">${h}</p>${items.map(i => {
        let [t, href] = i.split('|');
        if (href === '__OTHER__') href = c.other;
        return href ? `<a href="${href}"${href === c.other ? ` hreflang="${other}"` : ''}>${t}</a>` : `<span>${t}</span>`;
      }).join('')}</div>`).join('');

  const soundChapters = c.sound.chapters.split('|').map((n, i) =>
    `<li><button type="button" class="s-chap" data-chap="${i}" aria-pressed="${i === 0}">${n}</button></li>`).join('');
  const films = c.films.items.map(([n, cap]) => `<li><video muted loop playsinline preload="none" poster="${c.base}assets/video/${n}.jpg" data-src="${c.base}assets/video/${n}.mp4" aria-label="${attrEsc(cap)}"></video><p>${cap}</p></li>`).join('');

  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${c.desc}">
<link rel="canonical" href="${c.root}">
<link rel="alternate" hreflang="fr" href="https://kaizen-agi.github.io/ikaria-retraite/">
<link rel="alternate" hreflang="en" href="https://kaizen-agi.github.io/ikaria-retraite/en/">
<link rel="alternate" hreflang="x-default" href="https://kaizen-agi.github.io/ikaria-retraite/">
<meta property="og:title" content="${c.ogTitle}">
<meta property="og:description" content="${c.ogDesc}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://kaizen-agi.github.io/ikaria-retraite/assets/img/nas-beach.jpg">
<meta name="theme-color" content="#F8F4EA">
<link rel="icon" href="${c.base}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Source+Sans+3:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${c.base}assets/img/ikaria-coast.jpg">
<link rel="stylesheet" href="${c.base}assets/style.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#contenu">${c.skip}</a>

<header class="nav" id="nav">
  <a class="wm" href="#top" aria-label="IKARIA">IKARIA</a>
  <nav class="nav-links" id="nav-links" aria-label="${c.navLabel}">${navLinks}</nav>
  <a class="nav-lang" href="${c.other}" hreflang="${other}" lang="${other}">${c.otherLabel}</a>
  <a class="btn btn-primary nav-cta" href="#contact">${c.nav.cta}${arrow}</a>
  <button class="nav-menu" type="button" aria-expanded="false" aria-controls="nav-links" data-open="${c.menu}" data-close="${c.menuClose}"><span class="bars3" aria-hidden="true"></span><span class="sr">${c.menu}</span></button>
</header>

<main id="contenu">

<section class="hero" id="top">
  <div class="hero-frame">
    ${img(c, 'ikaria-coast', c.pillars.items[0].alt, { cls: 'hero-img', pos: '50% 62%', lazy: false })}
    <div class="hero-copy">
      <h1><span class="h1a">${c.hero.l1}</span> <span class="h1b">${c.hero.l2}</span></h1>
      <span class="rule" aria-hidden="true"></span>
      <p class="hero-sub">${c.hero.sub}</p>
      <div class="actions">
        <a class="btn btn-primary" href="#contact">${c.nav.cta}${arrow}</a>
        <a class="btn btn-ghost" href="#programme">${c.hero.cta}</a>
      </div>
    </div>
    <ul class="infobar">${facts}</ul>
  </div>
</section>

<section class="intro" id="experience" aria-labelledby="intro-h">
  <div class="wrap two">
    <div class="intro-text">
      <h2 id="intro-h" class="sec-title">${c.intro.h}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="caps">${c.intro.cap1}</p>
      <p class="clock" id="sun">${c.intro.live.fallback}</p>
    </div>
    <figure class="round-img">${img(c, 'messakti-sunset', c.intro.alt, { pos: '50% 52%' })}</figure>
  </div>
</section>

<section class="manifesto" aria-labelledby="man-h">
  <div class="wrap">
    <div class="two top">
      <div class="man-text">
        <h2 id="man-h" class="sec-title">${c.manifesto.h}</h2>
        <span class="rule" aria-hidden="true"></span>
        <p class="statement">${c.manifesto.statement}</p>
        ${c.manifesto.verses.map(v => `<p class="verse">${v}</p>`).join('\n        ')}
        <p>${c.manifesto.close}</p>
        <p class="note">${c.manifesto.note}</p>
      </div>
      <blockquote class="quote-card"><span class="qmark" aria-hidden="true">“</span><p>${c.story.close1} ${c.story.close2}</p></blockquote>
    </div>
    <h3 class="sub-title">${c.manifesto.archH}</h3>
    <ul class="grid3 arch">${arch}</ul>
  </div>
</section>

<section class="story" id="${c.story.id}" aria-labelledby="story-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="story-h" class="sec-title">${c.story.h}</h2><span class="rule" aria-hidden="true"></span><p class="lead">${c.story.head}</p></div>
    <div class="story-grid">
      <nav class="rail" aria-label="${c.story.rail}"><ol>${rail}</ol></nav>
      <div class="chaps">${chapters}</div>
    </div>
  </div>
</section>

<section class="pillars" id="${c.pillars.id}" aria-labelledby="pil-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="pil-h" class="sec-title">${c.pillars.h}</h2><span class="rule" aria-hidden="true"></span><p class="lead">${c.pillars.lead}</p></div>
    <ul class="pcards">${pCards}</ul>
    <div class="pdetails card">${pDetails}</div>
  </div>
</section>

<section class="daysec" id="${c.day.id}" aria-labelledby="day-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="day-h" class="sec-title">${c.day.h}</h2><span class="rule" aria-hidden="true"></span></div>
    <ol class="dtiles">${dayTiles}</ol>
    <p class="note">${c.day.note}</p>
  </div>
</section>

<section class="exps" aria-labelledby="exp-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="exp-h" class="sec-title">${c.exps.h}</h2><span class="rule" aria-hidden="true"></span><p class="badge">${c.exps.badge}</p></div>
    <ul class="grid3 cards">${expCards}</ul>
    <p class="note">${c.exps.note}</p>
  </div>
</section>

<section class="harmony" id="${c.harmony.id}" aria-labelledby="harm-h">
  <div class="wrap two">
    <div class="harm-text">
      <h2 id="harm-h" class="sec-title">${c.harmony.h}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="lead">${c.harmony.head}</p>
      <p class="second">${c.harmony.second}</p>
      <p>${c.harmony.p}</p>
      <div class="music card">
        <p class="music-h">${c.harmony.listH}</p>
        <ul class="moments">${c.harmony.list.map(i => `<li>${i}</li>`).join('')}</ul>
        <button class="btn btn-primary" type="button" data-sound-open>${ic('play', 'ic')}${c.harmony.listen}</button>
        <p class="note">${c.harmony.note}</p>
      </div>
    </div>
    <div class="duo">
      <figure class="round-img">${img(c, c.harmony.img1, c.harmony.alt1, { pos: '50% 40%' })}<figcaption>${c.harmony.cap1}</figcaption></figure>
      <figure class="round-img">${img(c, c.harmony.img2, c.harmony.alt2, { pos: '50% 35%' })}<figcaption>${c.harmony.cap2}</figcaption></figure>
    </div>
  </div>
</section>

<section class="together" id="${c.together.id}" aria-labelledby="tog-h">
  <div class="wrap two">
    <div class="duo">
      <figure class="round-img">${img(c, c.together.img1, c.together.alt1, { pos: '50% 50%' })}<figcaption>${c.together.cap1}</figcaption></figure>
      <figure class="round-img">${img(c, c.together.img2, c.together.alt2, { pos: '50% 40%' })}<figcaption>${c.together.cap2}</figcaption></figure>
    </div>
    <div class="tog-text">
      <h2 id="tog-h" class="sec-title">${c.together.h}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p>${c.together.p}</p>
      <ul class="words">${words}</ul>
    </div>
  </div>
</section>

<section class="films" id="${c.films.id}" aria-labelledby="films-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="films-h" class="sec-title">${c.films.h}</h2><span class="rule" aria-hidden="true"></span><p class="lead">${c.films.lead}</p></div>
    <ul class="films-row">${films}</ul>
  </div>
</section>

<section class="program" id="${c.program.id}" aria-labelledby="prog-h">
  <div class="wrap two">
    <figure class="round-img tall">${img(c, c.program.img, c.program.alt, { pos: c.program.pos })}</figure>
    <div class="sheet card">
      <h2 id="prog-h" class="sec-title">${c.program.h}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="sheet-note">${c.program.note}</p>${groups}
      <p class="sheet-end">${c.program.end1}<br>${c.program.end2}</p>
    </div>
  </div>
</section>

<section class="guides" id="${c.guides.id}" aria-labelledby="guides-h">
  <div class="wrap two top">
    <div class="guides-text">
      <h2 id="guides-h" class="sec-title">${c.guides.h}</h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="lead">${c.guides.p}</p>
      <a class="btn btn-ghost" href="${c.guides.url}" rel="noopener" target="_blank">${c.guides.cta}${arrow}</a>
    </div>
    <ul class="roles">${roles}</ul>
  </div>
</section>

<section class="who" aria-labelledby="who-h">
  <div class="wrap">
    <div class="sec-head"><h2 id="who-h" class="sec-title">${c.who.h}</h2><span class="rule" aria-hidden="true"></span><p class="lead">${c.who.lead}</p></div>
    <ul class="grid3">${who}</ul>
  </div>
</section>

<section class="faq" id="faq" aria-labelledby="faq-h">
  <div class="wrap two top">
    <div class="faq-text">
      <h2 id="faq-h" class="sec-title">${c.faq.h}</h2>
      <span class="rule" aria-hidden="true"></span>
      <dl class="facts">${c.faq.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="acc">
        ${faq}
      </div>
    </div>
    <div class="faq-photos">
      <figure class="round-img">${img(c, 'kerame-evdilos', c.faq.alt1, { pos: '50% 70%' })}</figure>
      <figure class="round-img">${img(c, 'messakti-sunset', c.faq.alt2, { pos: '35% 50%' })}</figure>
    </div>
  </div>
</section>

<section class="contact" id="${c.contact.id}" aria-labelledby="con-h">
  <div class="wrap">
    <div class="cta-band">
      ${img(c, 'nas-beach', c.contact.alt, { cls: 'contact-bg', pos: '40% 75%' })}
      <div class="visit card">
        <h2 id="con-h" class="sec-title">${c.contact.h}</h2>
        <span class="rule" aria-hidden="true"></span>
        <p class="soft">${c.contact.p}</p>
        <form id="form" novalidate data-err="${attrEsc(c.contact.err)}" data-ok="${attrEsc(c.contact.ok)}" data-subj="${attrEsc(c.contact.subj)}">
          <label>${c.contact.first}<input name="prenom" autocomplete="given-name" required></label>
          <label>${c.contact.email}<input type="email" name="email" autocomplete="email" required></label>
          <label>${c.contact.who}
            <select name="profil">${c.contact.whoOpts.map((o, i) => `<option${i ? '' : ' value=""'}>${o}</option>`).join('')}</select>
          </label>
          <label>${c.contact.msg}<textarea name="message" rows="3"></textarea></label>
          <label class="check"><input type="checkbox" name="rgpd" required><span>${c.contact.consent}</span></label>
          <button class="btn btn-primary block" type="submit">${c.contact.send}${arrow}</button>
          <p class="status" id="status" role="status"></p>
        </form>
      </div>
    </div>
  </div>
</section>

</main>

<footer class="footer">
  <div class="wrap">
    <div class="foot-cols">${cols}
    </div>
    <div class="foot-bottom">
      <p class="wordmark" aria-hidden="true">IKARIA</p>
      <p class="legal">${c.footer.legal}</p>
      <p class="legal credits">${c.footer.pictures} : CREDITS</p>
      <p class="legal">${c.footer.copy}</p>
    </div>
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

<script>window.IKARIA={lang:"${lang}",live:${JSON.stringify(c.intro.live)}}</script>
<script src="${c.base}assets/main.js" defer></script>
<script src="${c.base}assets/sound.js" defer></script>
</body>
</html>
`;
  const credHtml = credits.filter(d => used.has(d.file.split('/').pop().replace('.jpg', '')))
    .map(d => `<a href="${d.page}">“${esc(d.title)}”</a> ${d.creator}, <a href="${d.licenseUrl}">${d.license}</a>`).join('; ');
  return html.replace('CREDITS', credHtml);
}

writeFileSync(join(root, 'index.html'), page(fr));
mkdirSync(join(root, 'en'), { recursive: true });
writeFileSync(join(root, 'en/index.html'), page(en));
console.log('built index.html and en/index.html');
