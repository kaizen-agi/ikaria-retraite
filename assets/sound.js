/* Expérience sonore optionnelle : composition originale générée dans le navigateur (Web Audio).
   Désactivée par défaut, jamais lancée sans geste de l'utilisateur. Aucun enregistrement tiers. */
(function () {
  var root = document.getElementById('sound');
  if (!root) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  var main = document.getElementById('sound-main'), panel = document.getElementById('sound-panel');
  var play = document.getElementById('s-play'), mute = document.getElementById('s-mute'), close = document.getElementById('s-close');
  var chapBtns = Array.prototype.slice.call(root.querySelectorAll('.s-chap'));
  var bars = Array.prototype.slice.call(root.querySelectorAll('.bars i'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!AC) { root.hidden = true; return; }

  var ctx, master, analyser, bins, seaGain, seaFilt, windGain, verb, timer, nextT = 0, step = 0;
  var state = { playing: false, muted: false, chap: 0 };
  var D = [293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33]; // ré dorien

  // Chapitres : l'aube, la mer Égée, l'esprit d'Apollon, les traditions, le crépuscule
  var CH = [
    { sea: 0.16, wind: 0.05, mode: 'sparse', gap: 2.6, oct: 2, gain: 0.16, lp: 900 },
    { sea: 0.42, wind: 0.07, mode: 'sparse', gap: 4.2, oct: 1, gain: 0.12, lp: 650 },
    { sea: 0.08, wind: 0.03, mode: 'lyre', gap: 0.42, oct: 1, gain: 0.2, lp: 1500 },
    { sea: 0.05, wind: 0.02, mode: 'dance', gap: 0.26, oct: 1, gain: 0.2, lp: 1800 },
    { sea: 0.3, wind: 0.06, mode: 'sparse', gap: 3.4, oct: 0.5, gain: 0.15, lp: 700 }
  ];

  function noise(kind) {
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = kind === 'brown' ? last * 3.5 : w * 0.5; }
    var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s;
  }
  function impulse() {
    var len = ctx.sampleRate * 2.4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    return buf;
  }
  function build() {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    analyser = ctx.createAnalyser(); analyser.fftSize = 64; bins = new Uint8Array(analyser.frequencyBinCount);
    master.connect(analyser); analyser.connect(ctx.destination);
    verb = ctx.createConvolver(); verb.buffer = impulse();
    var vg = ctx.createGain(); vg.gain.value = 0.55; verb.connect(vg); vg.connect(master);
    // mer : bruit brun filtré, houle lente
    var sea = noise('brown'); seaFilt = ctx.createBiquadFilter(); seaFilt.type = 'lowpass'; seaFilt.frequency.value = 520;
    seaGain = ctx.createGain(); seaGain.gain.value = 0;
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 0.35;
    var lfo2 = ctx.createOscillator(), lg2 = ctx.createGain(); lfo2.frequency.value = 0.07; lg2.gain.value = 220;
    lfo.connect(lg); lg.connect(seaGain.gain); lfo2.connect(lg2); lg2.connect(seaFilt.frequency);
    sea.connect(seaFilt); seaFilt.connect(seaGain); seaGain.connect(master);
    // vent : bruit en bande étroite
    var wind = noise('white'), wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 520; wf.Q.value = 0.9;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    var wl = ctx.createOscillator(), wlg = ctx.createGain(); wl.frequency.value = 0.05; wlg.gain.value = 0.03;
    wl.connect(wlg); wlg.connect(windGain.gain);
    wind.connect(wf); wf.connect(windGain); windGain.connect(master);
    [sea, lfo, lfo2, wind, wl].forEach(function (n) { n.start(); });
    applyChapter(true);
  }
  function pluck(freq, t, gain, lp) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = freq; o2.frequency.value = freq * 2.003;
    f.type = 'lowpass'; f.frequency.value = lp;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(master); g.connect(verb);
    o.start(t); o2.start(t); o.stop(t + 2.5); o2.stop(t + 2.5);
  }
  function schedule() {
    var c = CH[state.chap];
    while (nextT < ctx.currentTime + 0.35) {
      var t = Math.max(nextT, ctx.currentTime + 0.02);
      if (c.mode === 'sparse') {
        pluck(D[Math.floor(Math.random() * 5)] * c.oct, t, c.gain, c.lp); nextT += c.gap * (0.7 + Math.random() * 0.8);
      } else if (c.mode === 'lyre') {
        var seq = [0, 2, 4, 2, 5, 4, 2, 0], k = seq[step % seq.length]; pluck(D[k] * c.oct, t, c.gain, c.lp); step++;
        nextT += c.gap * (step % 8 === 0 ? 3 : 1);
      } else { // danse en 7/8 : accents 3+2+2
        var pos = step % 7, accent = pos === 0 || pos === 3 || pos === 5, deg = [0, 2, 4, 4, 2, 4, 5][pos];
        pluck(D[deg] * c.oct * (accent ? 1 : 2), t, accent ? c.gain : c.gain * 0.55, c.lp); step++; nextT += c.gap;
      }
    }
  }
  function applyChapter(instant) {
    var c = CH[state.chap], t = ctx.currentTime, r = instant ? 0.05 : 2.5;
    seaGain.gain.cancelScheduledValues(t); seaGain.gain.setTargetAtTime(c.sea, t, r);
    windGain.gain.setTargetAtTime(c.wind, t, r); nextT = t + 0.2; step = 0;
  }
  function level() { return state.muted ? 0 : 0.8; }
  function fade(to, tc) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(to, ctx.currentTime, tc || 0.6); }
  function ui() {
    root.dataset.state = state.playing ? 'on' : 'off';
    play.textContent = state.playing ? play.dataset.pause : play.dataset.play;
    mute.setAttribute('aria-pressed', String(state.muted));
    mute.textContent = state.muted ? mute.dataset.unmute : mute.dataset.mute;
    chapBtns.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === state.chap)); });
  }
  function draw() {
    if (!state.playing) { bars.forEach(function (b) { b.style.transform = ''; }); return; }
    analyser.getByteFrequencyData(bins);
    bars.forEach(function (b, i) { var v = bins[i * 2 + 1] / 255; b.style.transform = 'scaleY(' + (reduce ? 0.6 : Math.max(0.22, Math.min(1, v * 1.6 + 0.12))).toFixed(2) + ')'; });
    requestAnimationFrame(draw);
  }
  function start() {
    if (!ctx) build();
    var go = function () { state.playing = true; fade(level(), 1.2); clearInterval(timer); timer = setInterval(schedule, 100); ui(); draw(); };
    if (ctx.state === 'suspended') ctx.resume().then(go); else go();
  }
  function pause() {
    state.playing = false; fade(0, 0.25); clearInterval(timer);
    setTimeout(function () { if (!state.playing && ctx) ctx.suspend(); }, 700); ui();
  }
  function openPanel(open) { panel.hidden = !open; main.setAttribute('aria-expanded', String(open)); }

  main.addEventListener('click', function () {
    if (panel.hidden) { openPanel(true); if (!state.playing) start(); } else { openPanel(false); }
  });
  play.addEventListener('click', function () { state.playing ? pause() : start(); });
  mute.addEventListener('click', function () { state.muted = !state.muted; if (ctx && state.playing) fade(level(), 0.15); ui(); });
  close.addEventListener('click', function () { openPanel(false); main.focus(); });
  chapBtns.forEach(function (b) { b.addEventListener('click', function () { state.chap = +b.dataset.chap; if (ctx) applyChapter(false); if (!state.playing) start(); ui(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); main.focus(); } });
  document.querySelectorAll('[data-sound-open]').forEach(function (b) { b.addEventListener('click', function () { openPanel(true); if (!state.playing) start(); }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && state.playing) pause(); });
  ui();
})();
