/* Cinematic layer: Lenis (sole smooth-scroll engine) + GSAP ScrollTrigger.
   Everything here is an enhancement: the page is complete without it. */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll: Lenis only, wired to ScrollTrigger
  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    // anchors go through Lenis so the menu and CTAs glide
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        var el = id.length > 1 && document.querySelector(id);
        if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0, duration: 1.4 }); }
      });
    });
    window.__lenis = lenis;
  }

  // Big headings: word-by-word masked reveal (accessible name kept)
  function split(el) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(/\s+/).forEach(function (w, i, arr) {
      var m = document.createElement('span'), s = document.createElement('span');
      m.className = 'word-m'; m.setAttribute('aria-hidden', 'true'); s.textContent = w; m.appendChild(s);
      el.appendChild(m);
    });
    return el.querySelectorAll('.word-m > span');
  }
  document.querySelectorAll('.pil-intro h2, .panel-text h2, .panel-text h3, .scene-text h2, .films-head h2, .exps-head h2, .manifesto h2, .statement, .verse').forEach(function (el) {
    var words = split(el);
    gsap.from(words, { yPercent: 110, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  // Panels: image drifts, text rises
  document.querySelectorAll('.panel').forEach(function (p) {
    var im = p.querySelector('.panel-img');
    if (im) gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    var rest = p.querySelectorAll('.panel-text > :not(h2):not(h3)');
    if (rest.length) gsap.from(rest, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1,
      scrollTrigger: { trigger: p, start: 'top 60%', once: true } });
  });
  document.querySelectorAll('.scene .panel-img').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
