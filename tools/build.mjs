// Génère index.html (FR) et en/index.html (EN). Usage : node tools/build.mjs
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

function page(c) {
  used.clear();
  const lang = c.lang, other = lang === 'fr' ? 'en' : 'fr';

  const navLinks = c.nav.links.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('');
  const arch = c.manifesto.arch.map(([a, b]) => `<li class="rv"><h3>${a}</h3><p>${b}</p></li>`).join('');

  const chapters = c.story.chapters.map((ch, i) => `
    <article class="panel" id="chap-${i}">
      ${img(c, ch.img, ch.alt, { pos: ch.pos, cls: 'panel-img', lazy: true })}
      <div class="panel-text">
        <h3>${ch.k}</h3>
        <p><strong class="lbl">${ch.tag}.</strong> ${ch.t}</p>
        <small class="cap">${ch.cap}</small>
      </div>
    </article>`).join('');

  const pillars = c.pillars.items.map(p => `
    <article class="panel">
      ${img(c, p.img, p.alt, { pos: p.pos, cls: 'panel-img', lazy: true })}
      <div class="panel-text">
        <h3 class="rv">${p.t}</h3>
        ${p.lines.map(([a, b]) => `<p class="rv"><strong>${a}</strong> ${b}</p>`).join('')}
      </div>
    </article>`).join('');

  const exps = c.exps.items.map(([t, d, im, alt, pos], i) => {
    const dd = dims[im]; used.add(im);
    return `<li><button type="button" class="exp-btn" data-title="${attrEsc(t)}" data-desc="${attrEsc(d)}" data-src="${c.base}assets/img/${im}.jpg" data-w="${dd.width}" data-h="${dd.height}" data-alt="${attrEsc(alt)}" data-pos="${pos}" aria-pressed="${i === 0}">${t}</button><p class="exp-desc">${d}</p></li>`;
  }).join('');
  const e0 = c.exps.items[0], d0 = dims[e0[2]];

  const phases = c.day.phases.map(([when, word, text, hear, see], i) => `
        <article class="phase${i === 0 ? ' on' : ''}" data-phase="${i}">
          <h3>${word}</h3>
          <p class="when">${when}</p>
          <p>${text}</p>
          <p class="hs"><strong>${c.day.hear}</strong> ${hear}.<br><strong>${c.day.see}</strong> ${see}.</p>
        </article>`).join('');
  const dayImgs = c.day.phases.map(([, , , , , im, alt, pos], i) =>
    img(c, im, alt, { cls: `day-img${i === 0 ? ' on' : ''}`, pos, lazy: i > 0 })).join('');

  const groups = c.program.groups.map(([g, items]) => `
        <section class="grp">
          <h3>${g}</h3>
          ${items.map(([n, d]) => `<p class="it"><span>${n}</span><small>${d}</small></p>`).join('\n          ')}
        </section>`).join('');

  const faq = c.faq.items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n        ');
  const who = c.who.items.map(([t, d]) => `<li class="rv"><h3>${t}</h3><p>${d}</p></li>`).join('\n        ');
  const roles = c.guides.roles.map(([t, d]) => `<li class="rv"><h3>${t}</h3><p>${d}</p></li>`).join('');

  const cols = c.footer.cols.map(([h, items]) => `
      <div><p class="fh">${h}</p>${items.map(i => {
        let [t, href] = i.split('|');
        if (href === '__OTHER__') href = c.other;
        return href ? `<a href="${href}"${href === c.other ? ` hreflang="${other}"` : ''}>${t}</a>` : `<span>${t}</span>`;
      }).join('')}</div>`).join('');

  const soundChapters = c.sound.chapters.split('|').map((n, i) =>
    `<li><button type="button" class="s-chap" data-chap="${i}" aria-pressed="${i === 0}">${n}</button></li>`).join('');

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
<meta name="theme-color" content="#0E4560">
<link rel="icon" href="${c.base}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${c.base}assets/img/nas-beach.jpg">
<link rel="stylesheet" href="${c.base}assets/style.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<div class="preloader" aria-hidden="true"><span>Ikaria</span></div>
<a class="skip" href="#contenu">${c.skip}</a>

<header class="nav" id="nav">
  <a class="wm" href="#top" aria-label="IKARIA"><b>Ikaria</b><span>${c.nav.sub}</span></a>
  <nav class="nav-links" id="nav-links" aria-label="${c.navLabel}"><div class="menu-list">${navLinks}</div><img class="menu-pic" src="${c.base}assets/img/messakti-sunset.jpg" alt="" width="1920" height="1437" loading="lazy" decoding="async"></nav>
  <a class="nav-cta" href="#contact">${c.nav.cta}</a>
  <a class="nav-lang" href="${c.other}" hreflang="${other}" lang="${other}">${c.otherLabel}</a>
  <button class="nav-menu" type="button" aria-expanded="false" aria-controls="nav-links" data-open="${c.menu}" data-close="${c.menuClose}">${c.menu}</button>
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

<section class="intro scene" id="experience" aria-labelledby="intro-h">
  ${img(c, 'messakti-sunset', c.intro.alt, { cls: 'panel-img', pos: '50% 52%' })}
  <div class="scene-text">
    <h2 id="intro-h">${c.intro.h}</h2>
    <div class="caps">
      <p>${c.intro.cap1}</p>
      <p id="sun">${c.intro.live.fallback}</p>
    </div>
  </div>
</section>

<section class="manifesto" aria-labelledby="man-h">
  <div class="split">
    <h2 id="man-h" class="rv">${c.manifesto.h}</h2>
    <div class="man-body">
      <p class="statement rv">${c.manifesto.statement}</p>
      ${c.manifesto.verses.map(v => `<p class="verse rv">${v}</p>`).join('\n      ')}
      <p class="rv">${c.manifesto.close}</p>
      <p class="note rv">${c.manifesto.note}</p>
    </div>
  </div>
  <div class="arch">
    <h3 class="arch-h rv">${c.manifesto.archH}</h3>
    <ul class="arch-list">${arch}</ul>
  </div>
</section>

<section class="story" id="${c.story.id}" aria-labelledby="story-h">
  <div class="pil-intro">
    <h2 id="story-h">${c.story.h}</h2>
    <p class="lead">${c.story.head}</p>
  </div>
  <div class="panels">${chapters}
    <div class="panel panel-close"><p class="story-close"><span>${c.story.close1}</span> <span>${c.story.close2}</span></p></div>
  </div>
</section>

<section class="pillars" id="${c.pillars.id}" aria-labelledby="pil-h">
  <div class="pil-intro">
    <h2 id="pil-h" class="rv">${c.pillars.h}</h2>
    <p class="lead rv">${c.pillars.lead}</p>
  </div>
  <div class="panels">${pillars}
  </div>
</section>

<section class="harmony" id="${c.harmony.id}" aria-labelledby="harm-h">
  <div class="panels">
    <article class="panel">
      ${img(c, c.harmony.img1, c.harmony.alt1, { cls: 'panel-img', pos: '50% 40%' })}
      <div class="panel-text">
        <h2 id="harm-h">${c.harmony.h}</h2>
        <p class="lead">${c.harmony.head}</p>
        <p class="second">${c.harmony.second}</p>
        <p>${c.harmony.p}</p>
        <small class="cap">${c.harmony.cap1}</small>
      </div>
    </article>
    <article class="panel">
      ${img(c, c.harmony.img2, c.harmony.alt2, { cls: 'panel-img', pos: '50% 35%' })}
      <div class="panel-text">
        <h3>${c.harmony.listH}</h3>
        <ul class="moments">${c.harmony.list.map(i => `<li>${i}</li>`).join('')}</ul>
        <button class="btn listen" type="button" data-sound-open>${c.harmony.listen}</button>
        <p class="note">${c.harmony.note}</p>
        <small class="cap">${c.harmony.cap2}</small>
      </div>
    </article>
  </div>
</section>

<section class="together" id="${c.together.id}" aria-labelledby="tog-h">
  <div class="panels">
    <article class="panel">
      ${img(c, c.together.img1, c.together.alt1, { cls: 'panel-img', pos: '50% 50%' })}
      <div class="panel-text">
        <h2 id="tog-h">${c.together.h}</h2>
        <p>${c.together.p}</p>
        <ul class="words">${c.together.words.map(w => `<li>${w}</li>`).join('')}</ul>
        <small class="cap">${c.together.cap1}</small>
      </div>
    </article>
    <article class="panel">
      ${img(c, c.together.img2, c.together.alt2, { cls: 'panel-img', pos: '50% 40%' })}
      <div class="panel-text"><small class="cap">${c.together.cap2}</small></div>
    </article>
  </div>
</section>

<section class="films" id="${c.films.id}" aria-labelledby="films-h">
  <div class="films-head"><h2 id="films-h" class="rv">${c.films.h}</h2><p class="lead rv">${c.films.lead}</p></div>
  <ul class="films-row">${c.films.items.map(([n, cap]) => `<li class="rv"><video muted loop playsinline preload="none" poster="${c.base}assets/video/${n}.jpg" data-src="${c.base}assets/video/${n}.mp4" aria-label="${cap}"></video><p>${cap}</p></li>`).join('')}</ul>
</section>

<section class="exps" aria-labelledby="exp-h">
  <div class="exps-head">
    <h2 id="exp-h" class="rv">${c.exps.h}</h2>
    <p class="badge rv">${c.exps.badge}</p>
  </div>
  <div class="exps-grid">
    <ul class="exp-list">${exps}</ul>
    <figure class="exp-stage">
      <div class="exp-frame"><img id="exp-img" src="${c.base}assets/img/${e0[2]}.jpg" width="${d0.width}" height="${d0.height}" alt="${attrEsc(e0[3])}" loading="lazy" decoding="async" style="object-position:${e0[4]}"></div>
      <figcaption id="exp-cap" aria-live="polite"><strong>${e0[0]}.</strong> ${e0[1]}</figcaption>
    </figure>
  </div>
  <p class="note exps-note">${c.exps.note}</p>
</section>

<section class="day" id="${c.day.id}" aria-labelledby="day-h">
  <div class="day-stage">
    <div class="day-text">
      <h2 id="day-h">${c.day.h}</h2>
      <div class="phases">${phases}
      </div>
      <p class="note">${c.day.note}</p>
    </div>
    <div class="day-pic">${dayImgs}</div>
  </div>
</section>

<section class="program" id="${c.program.id}" aria-labelledby="prog-h">
  <div class="prog-photo">${img(c, c.program.img, c.program.alt, { cls: 'ph', pos: c.program.pos })}</div>
  <div class="card-wrap">
    <div class="sheet rv">
      <h2 id="prog-h">${c.program.h}</h2>
      <p class="sheet-note">${c.program.note}</p>${groups}
      <p class="sheet-end">${c.program.end1}<br>${c.program.end2}</p>
    </div>
  </div>
</section>

<section class="guides" id="${c.guides.id}" aria-labelledby="guides-h">
  <div class="split">
    <div class="guides-text">
      <h2 id="guides-h" class="rv">${c.guides.h}</h2>
      <p class="lead rv">${c.guides.p}</p>
      <a class="btn rv" href="${c.guides.url}" rel="noopener" target="_blank">${c.guides.cta}</a>
    </div>
    <ul class="roles">${roles}</ul>
  </div>
</section>

<section class="who" aria-labelledby="who-h">
  <div class="split">
    <div>
      <h2 id="who-h" class="rv">${c.who.h}</h2>
      <p class="lead rv">${c.who.lead}</p>
    </div>
    <ul class="who-list">
        ${who}
    </ul>
  </div>
</section>

<section class="faq" id="faq" aria-labelledby="faq-h">
  <div class="faq-text">
    <h2 id="faq-h" class="rv">${c.faq.h}</h2>
    <dl class="facts">${c.faq.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="acc">
        ${faq}
    </div>
    <a class="btn" href="#contact">${c.faq.cta}</a>
  </div>
  <div class="faq-photos">
    <div class="tall">${img(c, 'kerame-evdilos', c.faq.alt1, { pos: '50% 70%' })}</div>
    <div class="sq">${img(c, 'messakti-sunset', c.faq.alt2, { pos: '35% 50%' })}</div>
  </div>
</section>

<section class="contact" id="${c.contact.id}" aria-labelledby="con-h">
  ${img(c, 'nas-beach', c.contact.alt, { cls: 'contact-bg', pos: '40% 75%' })}
  <div class="visit rv">
    <h2 id="con-h">${c.contact.h}</h2>
    <p class="soft">${c.contact.p}</p>
    <form id="form" novalidate data-err="${attrEsc(c.contact.err)}" data-ok="${attrEsc(c.contact.ok)}" data-subj="${attrEsc(c.contact.subj)}">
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
    <p class="legal credits">${c.footer.pictures} : CREDITS</p>
    <p class="legal">${c.footer.copy}</p>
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
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="${c.base}assets/main.js" defer></script>
<script src="${c.base}assets/motion.js" defer></script>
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
