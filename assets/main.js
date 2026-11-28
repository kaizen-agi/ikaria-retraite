(function () {
  var cfg = window.IKARIA || { lang: 'fr', live: {} };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---- Barre de navigation : pleine après le hero, menu mobile
  var nav = $('#nav'), hero = $('#top'), heroImg = $('.hero-img');
  var menuBtn = $('.nav-menu');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? menuBtn.dataset.close : menuBtn.dataset.open;
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('#nav-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  }

  // ---- Entrées au défilement : décalées par parent, une seule fois.
  // Les éléments très bas dans la page démarrent à demi visibles (jamais cachés).
  $$('.sec-head, .intro-text, .round-img, .quote-card, .soft-card, .ecard, .pcard, .dtile, .chap, .music, .sheet, .films-row li, .cta-band .visit').forEach(function (el) { el.classList.add('rv'); });
  var els = $$('.rv, .ph');
  var vh = window.innerHeight;
  els.forEach(function (el) {
    var sibs = $$(':scope > .rv, :scope > .ph', el.parentElement);
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 70 + 'ms');
    if (el.getBoundingClientRect().top + window.scrollY > vh * 7) el.classList.add('soft');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // ---- Chapitres d'Ikaria : le rail suit le chapitre à l'écran
  var railLinks = $$('.rail a'), chaps = $$('.chap');
  if ('IntersectionObserver' in window && chaps.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var i = e.target.getAttribute('data-i');
          railLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-chap') === i); });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    chaps.forEach(function (c) { cio.observe(c); });
  }

  // ---- Expériences signature : sélecteur interactif
  var expBtns = $$('.exp-btn'), expImg = $('#exp-img'), expCap = $('#exp-cap');
  expBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      expBtns.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      var swap = function () {
        expImg.src = b.dataset.src; expImg.alt = b.dataset.alt; expImg.width = b.dataset.w; expImg.height = b.dataset.h;
        expImg.style.objectPosition = b.dataset.pos; expImg.classList.remove('swap');
        expCap.innerHTML = '<strong>' + b.dataset.title + '.</strong> ' + b.dataset.desc;
      };
      if (reduce) { swap(); return; }
      expImg.classList.add('swap');
      var tmp = new Image(); tmp.onload = tmp.onerror = function () { setTimeout(swap, 120); }; tmp.src = b.dataset.src;
    });
  });

  // ---- Piliers : cartes cliquables, détail avec onglets
  var pcards = $$('.pcard'), pdetails = $$('.pdetail');
  pcards.forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.getAttribute('data-p');
      pcards.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      pdetails.forEach(function (d) { d.classList.toggle('on', d.getAttribute('data-p') === i); });
    });
  });
  pdetails.forEach(function (d) {
    var tabs = $$('.tab', d), panes = $$('.pane', d);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var k = t.getAttribute('data-k');
        tabs.forEach(function (o) { o.setAttribute('aria-selected', String(o === t)); });
        panes.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-k') === k); });
      });
    });
  });

  // ---- Journée, de l'aube au soir : la couleur et la scène suivent le défilement
  var day = $('.day'), dayStage = $('.day-stage');
  var stops = [[243, 232, 208], [214, 232, 240], [240, 226, 196], [14, 69, 96]]; // aube, midi, après-midi, soir (palette IKARIA)
  var phases = $$('.phase'), dayImgs = $$('.day-img');
  function mix(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  function dayUpdate() {
    if (!day) return;
    var r = day.getBoundingClientRect(), span = r.height - window.innerHeight;
    var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    var f = p * 3, i = Math.min(2, Math.floor(f)), c = mix(stops[i], stops[i + 1], f - i);
    day.style.setProperty('--day-bg', 'rgb(' + c.join(',') + ')');
    var lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]);
    day.style.setProperty('--day-ink', lum < 120 ? '#F8F1E1' : '#112530');
    var idx = Math.min(3, Math.floor(p * 4));
    phases.forEach(function (el, k) { el.classList.toggle('on', k === idx); });
    dayImgs.forEach(function (el, k) { el.classList.toggle('on', k === idx); });
  }

  // ---- Défilement : parallaxe du hero, barre, journée
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY;
      nav.classList.toggle('solid', y > hero.offsetHeight - 80);
      if (heroImg && !reduce && y < hero.offsetHeight) heroImg.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0) scale(1.04)';
      dayUpdate();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // ---- Horloge d'Ikaria : heure locale et coucher / lever du soleil calculés pour l'île
  var sunEl = $('#sun'), LAT = 37.61, LON = 26.15, RAD = Math.PI / 180;
  function jd(ms) { return ms / 86400000 + 2440587.5; }
  function events(n) {
    var Js = n - LON / 360, M = (357.5291 + 0.98560028 * Js) % 360;
    var C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 0.0003 * Math.sin(3 * M * RAD);
    var L = (M + C + 180 + 102.9372) % 360;
    var Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * RAD) - 0.0069 * Math.sin(2 * L * RAD);
    var sd = Math.sin(L * RAD) * Math.sin(23.4397 * RAD), cd = Math.cos(Math.asin(sd));
    var cw = (Math.sin(-0.833 * RAD) - Math.sin(LAT * RAD) * sd) / (Math.cos(LAT * RAD) * cd);
    var w = Math.acos(Math.max(-1, Math.min(1, cw))) / RAD;
    return { rise: (Jt - w / 360 - 2440587.5) * 86400000, set: (Jt + w / 360 - 2440587.5) * 86400000 };
  }
  function fmtDur(ms) {
    var mins = Math.max(1, Math.round(ms / 60000)), h = Math.floor(mins / 60), m = mins % 60, L = cfg.live;
    return h ? h + ' ' + L.h + ' ' + (m < 10 ? '0' : '') + m : m + ' ' + L.min;
  }
  function tick() {
    if (!sunEl || !cfg.live.now) return;
    var now = Date.now(), n0 = Math.round(jd(now) - 2451545.0), list = [], t;
    for (var k = -1; k <= 2; k++) { var e = events(n0 + k); list.push({ at: e.rise, kind: 'rise' }, { at: e.set, kind: 'set' }); }
    list.sort(function (a, b) { return a.at - b.at; });
    var nxt = list.filter(function (x) { return x.at > now; })[0];
    try { t = new Intl.DateTimeFormat(cfg.lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' }).format(now); } catch (e) { return; }
    if (!nxt) return;
    var L = cfg.live, tail = (nxt.kind === 'set' ? L.set : L.rise).replace('{d}', fmtDur(nxt.at - now));
    sunEl.innerHTML = L.now.replace('{t}', t) + ' ' + tail;
  }
  tick(); setInterval(tick, 30000);

  // ---- Films : chargés et lus seulement à l'écran, muets, en boucle ; image fixe si mouvement réduit
  var vids = $$('.films video');
  if ('IntersectionObserver' in window && !reduce) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  // ---- Formulaire : ouvre la messagerie (site statique, sans serveur)
  // TODO : remplacer CONTACT_EMAIL par l'adresse réelle ou brancher un endpoint.
  var CONTACT_EMAIL = 'contact@example.com';
  var form = $('#form'), status = $('#status');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = new FormData(form), ok = /^\S+@\S+\.\S+$/.test(d.get('email') || '');
    if (!d.get('prenom') || !ok || !form.rgpd.checked) { status.textContent = form.dataset.err; return; }
    var body = (cfg.lang === 'fr' ? 'Prénom' : 'First name') + ': ' + d.get('prenom') + '\n' + 'E-mail: ' + d.get('email') + '\n' +
      (cfg.lang === 'fr' ? 'Profil' : 'Profile') + ': ' + (d.get('profil') || '-') + '\n' + 'Message: ' + (d.get('message') || '-');
    status.textContent = form.dataset.ok;
    window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(form.dataset.subj) + '&body=' + encodeURIComponent(body);
  });
})();
