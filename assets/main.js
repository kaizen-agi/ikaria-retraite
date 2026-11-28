(function () {
  var nav = document.getElementById('nav');
  var onScroll = function () { nav.classList.toggle('solid', window.scrollY > 40); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // Formulaire : ouvre le client mail avec les infos pré-remplies (site statique, sans serveur).
  // TODO: remplacer CONTACT_EMAIL par l'adresse réelle, ou brancher un endpoint (Formspree, WPCode...).
  var CONTACT_EMAIL = 'contact@example.com';
  var form = document.getElementById('form');
  var status = document.getElementById('status');
  var lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  var T = {
    fr: { err: 'Merci de renseigner votre prénom, un e-mail valide et d\'accepter d\'être recontacté(e).',
          ok: 'Votre messagerie s\'ouvre. Il ne reste qu\'à envoyer.',
          subj: 'Demande de programme IKARIA', n: 'Prénom', e: 'E-mail', p: 'Profil', m: 'Message' },
    en: { err: 'Please enter your first name, a valid e-mail and accept to be contacted.',
          ok: 'Your mail app is opening. Just press send.',
          subj: 'IKARIA programme request', n: 'First name', e: 'E-mail', p: 'Profile', m: 'Message' }
  }[lang];
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = new FormData(form);
    var okMail = /^\S+@\S+\.\S+$/.test(d.get('email') || '');
    if (!d.get('prenom') || !okMail || !form.rgpd.checked) { status.textContent = T.err; return; }
    var body = T.n + ': ' + d.get('prenom') + '\n' + T.e + ': ' + d.get('email') + '\n' +
               T.p + ': ' + (d.get('profil') || '-') + '\n' + T.m + ': ' + (d.get('message') || '-');
    status.textContent = T.ok;
    window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(T.subj) +
                           '&body=' + encodeURIComponent(body);
  });
})();
