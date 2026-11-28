// Génère index.html (FR) et en/index.html (EN). Usage : node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fr, en } from './content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const credits = JSON.parse(readFileSync(join(root, 'assets/img/credits.json'), 'utf8'));
const dims = Object.fromEntries(credits.map(c => [c.file.split('/').pop().replace('.jpg', ''), c]));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function img(c, name, alt, { cls = '', pos = '50% 50%', lazy = true, style = '' } = {}) {
  const d = dims[name];
  return `<img class="${cls}" src="${c.base}assets/img/${name}.jpg" width="${d.width}" height="${d.height}" alt="${alt}" ${lazy ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'} style="object-position:${pos};${style}">`;
}

function creditsHtml() {
  return credits.map(d =>
    `<a href="${d.page}">“${esc(d.title)}”</a> ${d.creator}, <a href="${d.licenseUrl}">${d.license}</a>`).join(' · ');
}

function page(c) {
  const lang = c.lang;
  const pillars = c.pillars.items.map(p => `
      <article class="row rv">
        <div class="row-text">
          <h3>${p.t}</h3>
          ${p.lines.map(([a, b]) => `<p><strong>${a}</strong> ${b}</p>`).join('\n          ')}
        </div>
        <div class="row-img" style="width:${p.w}px;aspect-ratio:${p.ratio}">${img(c, p.img, p.alt, { pos: p.pos, cls: 'ph' })}</div>
      </article>`).join('');

  const verbs = c.verbs.items.map((v, i) => `
    <article class="verb" data-verb>
      <div class="stick">
        ${img(c, v.img, v.alt, { pos: v.pos, cls: 'verb-bg' })}
        <h2 class="verb-word">${v.v}</h2>
        <p class="verb-line">${v.s}</p>
      </div>
    </article>`).join('');

  const groups = c.program.groups.map(([g, items]) => `
        <section class="grp">
          <h3>${g}</h3>
          ${items.map(([n, d]) => `<p class="it"><span>${n}</span><small>${d}</small></p>`).join('\n          ')}
        </section>`).join('');

  const faq = c.faq.items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n        ');

  const who = c.who.items.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('\n        ');

  const cols = c.footer.cols.map(([h, items]) => `
      <div><p class="fh">${h}</p>${items.map(i => {
        let [t, href] = i.split('|');
        if (href === '__OTHER__') href = c.other;
        return href ? `<a href="${href}"${href === c.other ? ` hreflang="${lang === 'fr' ? 'en' : 'fr'}"` : ''}>${t}</a>` : `<span>${t}</span>`;
      }).join('')}</div>`).join('');

  return `<!DOCTYPE html>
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
<meta name="theme-color" content="#173B4A">
<link rel="icon" href="${c.base}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://api.fontshare.com">
<link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=switzer@400,500&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${c.base}assets/img/nas-beach.jpg">
<link rel="stylesheet" href="${c.base}assets/style.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#contenu">${c.skip}</a>

<header class="nav" id="nav">
  <a class="wm" href="#top" aria-label="IKARIA">IKARIA</a>
  <nav aria-label="${lang === 'fr' ? 'Navigation principale' : 'Main navigation'}">
    <a href="#piliers">${c.nav.piliers}</a>
    <a href="#faq">${c.nav.faq}</a>
    <a href="#contact">${c.nav.prog}</a>
    <a href="${c.other}" hreflang="${lang === 'fr' ? 'en' : 'fr'}" lang="${lang === 'fr' ? 'en' : 'fr'}">${c.otherLabel}</a>
  </nav>
</header>

<main id="contenu">

<section class="hero" id="top">
  ${img(c, 'nas-beach', c.hero.alt, { cls: 'hero-img', pos: '50% 38%', lazy: false })}
  <h1>
    <span class="line l1"><span class="line-in">${c.hero.l1}</span></span>
    <span class="line l2"><span class="line-in">${c.hero.l2}</span></span>
  </h1>
  <div class="hero-sub">
    <p>${c.hero.sub}</p>
    <a class="btn" href="#contact">${c.hero.cta}</a>
  </div>
</section>

<section class="intro" aria-labelledby="intro-h">
  <div class="intro-head">
    <h2 id="intro-h" class="rv">${c.intro.h}</h2>
    <div class="caps rv">
      <p>${c.intro.cap1}</p>
      <p id="sun" data-fallback="${c.intro.live.fallback}">${c.intro.live.fallback}</p>
    </div>
  </div>
  <div class="pano">${img(c, 'messakti-sunset', c.intro.alt, { cls: 'ph', pos: '50% 52%' })}</div>
</section>

<section class="manifesto" aria-labelledby="man-h">
  <div class="split">
    <h2 id="man-h" class="rv">${c.manifesto.h}</h2>
    <div class="man-body">
      <p class="statement rv">${c.manifesto.statement}</p>
      ${c.manifesto.verses.map(v => `<p class="verse rv">${v}</p>`).join('\n      ')}
      <p class="rv">${c.manifesto.close}</p>
      <p class="rv">${c.manifesto.why}</p>
      <p class="note rv">${c.manifesto.note}</p>
    </div>
  </div>
</section>

<section class="pillars" id="piliers" aria-labelledby="pil-h">
  <div class="split">
    <div class="pil-head">
      <h2 id="pil-h" class="rv">${c.pillars.h}</h2>
      <p class="lead rv">${c.pillars.lead}</p>
    </div>
    <div class="rows">${pillars}
    </div>
  </div>
</section>

<section class="verbs" aria-label="${c.verbs.label}">${verbs}
</section>

<section class="myth" aria-labelledby="myth-h">
  <div class="split">
    <div>
      <h2 id="myth-h" class="rv">${c.myth.h}</h2>
      <p class="soft rv">${c.myth.p}</p>
    </div>
    <div class="myth-body">
      ${c.myth.items.map(([a, b]) => `<p class="rv"><strong>${a}</strong> ${b}</p>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="program" id="programme" aria-labelledby="prog-h">
  <div class="prog-photo">${img(c, 'karavostamo', c.program.alt, { cls: 'ph', pos: '60% 50%' })}</div>
  <div class="card-wrap">
    <div class="sheet rv">
      <h2 id="prog-h">${c.program.h}</h2>
      <p class="sheet-note">${c.program.note}</p>${groups}
      <p class="sheet-end">${c.program.end1}<br>${c.program.end2}</p>
    </div>
  </div>
</section>

<section class="who" aria-labelledby="who-h">
  <div class="split">
    <div>
      <h2 id="who-h">${c.who.h}</h2>
      <p class="lead">${c.who.lead}</p>
    </div>
    <ul class="who-list">
        ${who}
    </ul>
  </div>
</section>

<section class="faq" id="faq" aria-labelledby="faq-h">
  <div class="faq-text">
    <h2 id="faq-h">${c.faq.h}</h2>
    <dl class="facts">${c.faq.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="acc">
        ${faq}
    </div>
    <a class="btn" href="#contact">${c.faq.cta}</a>
  </div>
  <div class="faq-photos">
    <div class="tall">${img(c, 'kerame-evdilos', c.faq.alt1, { cls: '', pos: '50% 70%' })}</div>
    <div class="sq">${img(c, 'messakti-sunset', c.faq.alt2, { cls: '', pos: '35% 50%' })}</div>
  </div>
</section>

<section class="contact" id="contact" aria-labelledby="con-h">
  ${img(c, 'nas-beach', c.contact.alt, { cls: 'contact-bg', pos: '40% 75%' })}
  <div class="visit">
    <h2 id="con-h">${c.contact.h}</h2>
    <p class="soft">${c.contact.p}</p>
    <form id="form" novalidate data-err="${c.contact.err}" data-ok="${c.contact.ok}" data-subj="${c.contact.subj}">
      <label>${c.contact.first}<input name="prenom" autocomplete="given-name" required></label>
      <label>${c.contact.email}<input type="email" name="email" autocomplete="email" required></label>
      <label>${c.contact.who}
        <select name="profil">${c.contact.whoOpts.map((o, i) => `<option${i ? '' : ' value=""'}>${o}</option>`).join('')}</select>
      </label>
      <label>${c.contact.msg}<textarea name="message" rows="3"></textarea></label>
      <label class="check"><input type="checkbox" name="rgpd" required><span>${c.contact.consent}</span></label>
      <button class="btn block" type="submit">${c.contact.send}</button>
      <p class="status" id="status" role="status"></p>
    </form>
  </div>
</section>

</main>

<footer class="footer">
  <div class="foot-cols">${cols}
  </div>
  <div class="foot-bottom">
    <p class="wordmark" aria-hidden="true">IKARIA</p>
    <p class="legal">${c.footer.legal}</p>
    <p class="legal credits">${c.footer.pictures} : ${creditsHtml()}</p>
    <p class="legal">${c.footer.copy}</p>
  </div>
</footer>

<script>window.IKARIA={lang:"${lang}",live:${JSON.stringify(c.intro.live)}}</script>
<script src="${c.base}assets/main.js"></script>
</body>
</html>
`;
}

writeFileSync(join(root, 'index.html'), page(fr));
mkdirSync(join(root, 'en'), { recursive: true });
writeFileSync(join(root, 'en/index.html'), page(en));
console.log('built index.html and en/index.html');
