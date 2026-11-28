(function () {
  var hero = document.querySelector('.h3');
  if (!hero) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vid = hero.querySelector('video');

  // Design layer is 1600px wide and scaled to the viewport width
  function scale() { hero.style.setProperty('--s', (document.documentElement.clientWidth / 1600).toFixed(4)); }
  scale(); window.addEventListener('resize', scale);

  // Video: paused for reduced motion
  if (vid) { if (reduce) vid.pause(); else { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } }

  // Reveal: in on enter, out on leave (replays)
  var els = Array.prototype.slice.call(hero.querySelectorAll('.h3-rv'));
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('on'); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('on', e.isIntersecting); });
    }, { threshold: 0.15 });
    els.forEach(function (e) { io.observe(e); });
  }

  // Fixed bar appears once the hero is passed
  var bar = document.getElementById('bar');
  function onScroll() { if (bar) bar.classList.toggle('show', window.scrollY > hero.offsetHeight * 0.8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
