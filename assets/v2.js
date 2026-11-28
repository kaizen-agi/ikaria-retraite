(function () {
  var cfg = window.IKARIA || { lang: 'fr', locale: 'fr-FR', live: {} };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Barre : fond au défilement, menu mobile
  var bar = $('#bar'), burger = $('.burger');
  burger.addEventListener('click', function () {
    var o = bar.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o));
  });
  $$('#links a').forEach(function (a) { a.addEventListener('click', function () { bar.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });

  // Hero : couches à vitesses différentes
  var hero = $('#top'), layers = $$('[data-speed]');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY;
      bar.classList.toggle('solid', y > 40);
      if (!reduce && y < hero.offsetHeight) layers.forEach(function (l) {
        l.style.transform = 'translate3d(0,' + (y * parseFloat(l.dataset.speed)).toFixed(1) + 'px,0)';
      });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Apparitions, une fois
  var els = $$('.rv');
  els.forEach(function (el) {
    var sibs = $$(':scope > .rv', el.parentElement);
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 90 + 'ms');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  // Texte lu : les mots s'allument au fil du défilement
  var rd = $('[data-reading]'), words = [];
  if (rd) {
    var full = rd.textContent.trim(), parts = full.split(/\s+/);
    rd.setAttribute('aria-label', full);
    rd.textContent = '';
    parts.forEach(function (w, i) {
      var sp = document.createElement('span'); sp.className = 'w'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = w;
      rd.appendChild(sp); if (i < parts.length - 1) rd.appendChild(document.createTextNode(' '));
      words.push(sp);
    });
  }
  // Étapes : ligne qui grandit, étape active, image synchronisée
  var steps = $$('.step'), stageImgs = $$('.stage-img'), listEl = $('.steps-list');
  function sync() {
    var vh = window.innerHeight;
    if (rd && words.length) {
      var r = rd.getBoundingClientRect();
      var p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55 + r.height * 0.4)));
      var n = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('lit', i < n); });
    }
    if (listEl && steps.length) {
      var lr = listEl.getBoundingClientRect(), tot = lr.height - vh * 0.4;
      var pr = Math.min(1, Math.max(0, (vh * 0.5 - lr.top) / Math.max(1, tot)));
      listEl.style.setProperty('--p', pr.toFixed(3));
      var best = 0, bd = 1e9;
      steps.forEach(function (st, i) {
        var sr = st.getBoundingClientRect(), d = Math.abs(sr.top + sr.height / 2 - vh * 0.5);
        if (d < bd) { bd = d; best = i; }
      });
      steps.forEach(function (st, i) { st.classList.toggle('on', i === best); });
      stageImgs.forEach(function (im, i) { im.classList.toggle('on', i === best); });
    }
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
  window.addEventListener('resize', sync);
  sync();

  // Vidéos : chargées et lues à l'écran seulement
  var vids = $$('.reels video');
  if ('IntersectionObserver' in window && !reduce) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  // Horloge d'Ikaria (lever/coucher du soleil calculé)
  var sunEl = $('#sun'), LAT = 37.61, LON = 26.15, R = Math.PI / 180;
  function ev(n) {
    var Js = n - LON / 360, M = (357.5291 + 0.98560028 * Js) % 360;
    var C = 1.9148 * Math.sin(M * R) + 0.02 * Math.sin(2 * M * R) + 0.0003 * Math.sin(3 * M * R);
    var L = (M + C + 180 + 102.9372) % 360;
    var Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * R) - 0.0069 * Math.sin(2 * L * R);
    var sd = Math.sin(L * R) * Math.sin(23.4397 * R), cd = Math.cos(Math.asin(sd));
    var cw = (Math.sin(-0.833 * R) - Math.sin(LAT * R) * sd) / (Math.cos(LAT * R) * cd);
    var w = Math.acos(Math.max(-1, Math.min(1, cw))) / R;
    return { rise: (Jt - w / 360 - 2440587.5) * 86400000, set: (Jt + w / 360 - 2440587.5) * 86400000 };
  }
  function tick() {
    var L = cfg.live; if (!sunEl || !L.now) return;
    var now = Date.now(), n0 = Math.round(now / 86400000 + 2440587.5 - 2451545.0), list = [];
    for (var k = -1; k <= 2; k++) { var e = ev(n0 + k); list.push({ at: e.rise, rise: true }, { at: e.set, rise: false }); }
    list.sort(function (a, b) { return a.at - b.at; });
    var nx = list.filter(function (x) { return x.at > now; })[0]; if (!nx) return;
    var mins = Math.max(1, Math.round((nx.at - now) / 60000)), h = Math.floor(mins / 60), m = mins % 60;
    var t; try { t = new Intl.DateTimeFormat(cfg.locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' }).format(now); } catch (x) { return; }
    var d = h ? h + ' ' + L.h + ' ' + (m < 10 ? '0' : '') + m : m + ' ' + L.min;
    sunEl.textContent = L.now.replace('{t}', t) + ' ' + (nx.rise ? L.rise : L.set).replace('{d}', d);
  }
  tick(); setInterval(tick, 30000);

  // Formulaire : ouvre la messagerie (site statique). TODO : remplacer l'adresse.
  var CONTACT_EMAIL = 'contact@example.com';
  var form = $('#form'), status = $('#status');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = new FormData(form), ok = /^\S+@\S+\.\S+$/.test(d.get('email') || '');
    if (!d.get('prenom') || !ok || !form.rgpd.checked) { status.textContent = form.dataset.err; return; }
    var body = 'Prénom: ' + d.get('prenom') + '\nE-mail: ' + d.get('email') + '\nDe: ' + (d.get('depart') || '-') + '\nMessage: ' + (d.get('message') || '-');
    status.textContent = form.dataset.ok;
    window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(form.dataset.subj) + '&body=' + encodeURIComponent(body);
  });
})();
