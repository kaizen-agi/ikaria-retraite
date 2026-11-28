(function () {
  var cfg = window.IKARIA || { lang: 'fr', live: {} };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Barre : devient pleine après le hero
  var nav = document.getElementById('nav');
  var hero = document.getElementById('top');
  function onScroll() {
    nav.classList.toggle('solid', window.scrollY > hero.offsetHeight - 80);
    verbs();
  }

  // Entrées : décalage par parent, une seule fois
  var els = document.querySelectorAll('.rv, .ph');
  els.forEach(function (el) {
    var sibs = el.parentElement.querySelectorAll(':scope > .rv, :scope > .ph');
    var i = Array.prototype.indexOf.call(sibs, el);
    el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // Panneaux « verbes » : léger zoom lié au défilement (transform uniquement)
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-verb]'));
  function verbs() {
    if (reduce) return;
    var vh = window.innerHeight;
    panels.forEach(function (p) {
      var r = p.getBoundingClientRect();
      var span = r.height + vh;
      var prog = Math.min(1, Math.max(0, (vh - r.top) / span));
      p.querySelector('.verb-bg').style.setProperty('--s', (1.02 + prog * 0.1).toFixed(4));
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', verbs);
  onScroll();

  // Horloge d'Ikaria : heure locale et coucher / lever du soleil, calculés pour l'île
  var sunEl = document.getElementById('sun');
  var LAT = 37.61, LON = 26.15, RAD = Math.PI / 180;
  function jd(ms) { return ms / 86400000 + 2440587.5; }
  function events(n) {
    var Js = n + LON / 360;
    var M = (357.5291 + 0.98560028 * Js) % 360;
    var C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 0.0003 * Math.sin(3 * M * RAD);
    var L = (M + C + 180 + 102.9372) % 360;
    var Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * RAD) - 0.0069 * Math.sin(2 * L * RAD);
    var sd = Math.sin(L * RAD) * Math.sin(23.4397 * RAD);
    var cd = Math.cos(Math.asin(sd));
    var cw = (Math.sin(-0.833 * RAD) - Math.sin(LAT * RAD) * sd) / (Math.cos(LAT * RAD) * cd);
    var w = Math.acos(Math.max(-1, Math.min(1, cw))) / RAD;
    return { rise: (Jt - w / 360 - 2440587.5) * 86400000, set: (Jt + w / 360 - 2440587.5) * 86400000 };
  }
  function fmtDur(ms) {
    var mins = Math.max(1, Math.round(ms / 60000));
    var h = Math.floor(mins / 60), m = mins % 60, L = cfg.live;
    return h ? h + ' ' + L.h + ' ' + (m < 10 ? '0' : '') + m : m + ' ' + L.min;
  }
  function tick() {
    if (!sunEl || !cfg.live.now) return;
    var now = Date.now();
    var n = Math.ceil(jd(now) - 2451545.0 + 0.0008);
    var today = events(n), next = events(n + 1);
    var t;
    try {
      t = new Intl.DateTimeFormat(cfg.lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' }).format(now);
    } catch (e) { return; }
    var L = cfg.live, tail;
    if (now < today.rise) tail = L.rise.replace('{d}', fmtDur(today.rise - now));
    else if (now < today.set) tail = L.set.replace('{d}', fmtDur(today.set - now));
    else tail = L.rise.replace('{d}', fmtDur(next.rise - now));
    sunEl.innerHTML = L.now.replace('{t}', t) + ' ' + tail;
  }
  tick(); setInterval(tick, 30000);

  // Formulaire : ouvre la messagerie (site statique, sans serveur)
  // TODO : remplacer CONTACT_EMAIL par l'adresse réelle ou brancher un endpoint.
  var CONTACT_EMAIL = 'contact@example.com';
  var form = document.getElementById('form');
  var status = document.getElementById('status');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = new FormData(form);
    var ok = /^\S+@\S+\.\S+$/.test(d.get('email') || '');
    if (!d.get('prenom') || !ok || !form.rgpd.checked) { status.textContent = form.dataset.err; return; }
    var body = (cfg.lang === 'fr' ? 'Prénom' : 'First name') + ': ' + d.get('prenom') + '\n' +
      'E-mail: ' + d.get('email') + '\n' + (cfg.lang === 'fr' ? 'Profil' : 'Profile') + ': ' + (d.get('profil') || '-') + '\n' +
      'Message: ' + (d.get('message') || '-');
    status.textContent = form.dataset.ok;
    window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(form.dataset.subj) + '&body=' + encodeURIComponent(body);
  });
})();
