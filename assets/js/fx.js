/* TechForYou · movimento e som partilhados por todas as páginas */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const doc = document.documentElement;

  /* ---------- tema sempre escuro ---------- */
  try { localStorage.setItem('tfy-theme', 'dark'); } catch (e) {}
  doc.setAttribute('data-theme', 'dark');

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  let softWhoosh = () => {};
  let keyTick = () => {};
  ready(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#040a1f');

    /* ---------- fundo com linhas de circuito ---------- */
    const W = 1600, H = 1000;
    const paths = [
      'M0 180 H260 L320 240 H560', 'M1600 140 H1320 L1260 200 H1040 L1000 160 H880',
      'M0 640 H180 L240 580 H420 L470 630 H640', 'M1600 560 H1420 L1360 620 H1180',
      'M300 1000 V880 L360 820 H620 L680 760', 'M1240 1000 V900 L1180 840 H980',
      'M760 0 V90 L820 150 H1000', 'M140 0 V120 L200 180', 'M1600 860 H1480 L1430 810 H1300',
      'M0 900 H120 L170 850 H260'
    ];
    const nodes = [[560,240],[880,160],[640,630],[1180,620],[680,760],[980,840],[1000,150],[200,180],[1300,810],[260,850]];
    const svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="fxPulse" x1="0" x2="1"><stop offset="0" stop-color="#4cc3ff" stop-opacity="0"/><stop offset=".6" stop-color="#4cc3ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
      ${paths.map(d => `<path class="ln" d="${d}"/>`).join('')}
      ${paths.map((d, i) => `<path class="pulse" d="${d}" style="animation-delay:${(-i * 1.7).toFixed(1)}s;animation-duration:${6 + (i % 4)}s"/>`).join('')}
      ${nodes.map(([x, y], i) => `<circle class="node" cx="${x}" cy="${y}" r="3.2" style="animation-delay:${(i * .4).toFixed(1)}s"/>`).join('')}
    </svg>`;
    const circ = document.createElement('div');
    circ.className = 'fx-circuit';
    circ.innerHTML = svg;
    document.body.prepend(circ);

    /* ondas de azul mais claro que se mexem ao descer a página */
    const waves = document.createElement('div');
    waves.className = 'fx-waves'; waves.setAttribute('aria-hidden', 'true');
    const wave = (y, a, c, o) => `<path d="M0 ${y} C 360 ${y - a}, 720 ${y + a}, 1440 ${y} S 2520 ${y - a}, 2880 ${y} V 1400 H 0 Z" fill="${c}" fill-opacity="${o}"/>`;
    waves.innerHTML = [
      ['w1', 520, 90, '#2b7fff', .10],
      ['w2', 700, 120, '#3d8bff', .08],
      ['w3', 900, 80, '#5aa8ff', .07]
    ].map(([k, y, a, c, o]) => `<svg class="${k}" viewBox="0 0 2880 1400" preserveAspectRatio="none">${wave(y, a, c, o)}</svg>`).join('');
    document.body.prepend(waves);
    let wraf = 0;
    const moveWaves = () => {
      wraf = 0;
      const y = scrollY;
      waves.style.setProperty('--s1', (-(y * .12) % 1440) + 'px');
      waves.style.setProperty('--s2', (-(y * .22) % 1440) + 'px');
      waves.style.setProperty('--s3', (-(y * .34) % 1440) + 'px');
      waves.style.setProperty('--v', Math.sin(y / 600) * 30 + 'px');
    };
    addEventListener('scroll', () => { if (!wraf) wraf = requestAnimationFrame(moveWaves); }, { passive: true });
    moveWaves();

    /* luz que segue o rato */
    if (finePointer && !reduced) {
      const spot = document.createElement('div');
      spot.className = 'fx-spot';
      document.body.appendChild(spot);
      let x = 0, y = 0, raf = 0;
      addEventListener('pointermove', e => {
        x = e.clientX; y = e.clientY; spot.classList.add('on');
        if (!raf) raf = requestAnimationFrame(() => { spot.style.transform = `translate(${x}px,${y}px)`; raf = 0; });
      }, { passive: true });
      document.addEventListener('pointerleave', () => spot.classList.remove('on'));
    }

    /* ---------- títulos a escrever (typewriter) ---------- */
    function typewrite(el, speed) {
      if (el.dataset.fxTyped) return;
      el.dataset.fxTyped = '1';
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const parts = [];
      while (walker.nextNode()) { const n = walker.currentNode; if (n.nodeValue.length) parts.push([n, n.nodeValue]); }
      if (!parts.length) return;
      el.style.minHeight = el.offsetHeight + 'px';
      parts.forEach(([n]) => (n.nodeValue = ''));
      const caret = document.createElement('span');
      caret.className = 'fx-caret';
      caret.setAttribute('aria-hidden', 'true');
      el.setAttribute('aria-label', parts.map(p => p[1]).join('').replace(/\s+/g, ' ').trim());
      let pi = 0, ci = 0;
      const place = () => { const n = parts[pi][0]; n.parentNode.insertBefore(caret, n.nextSibling); };
      place();
      el.classList.add('fx-typing');
      const tick = () => {
        const [n, full] = parts[pi];
        ci++;
        n.nodeValue = full.slice(0, ci);
        if (ci % 2 === 0 && full[ci - 1] !== ' ') keyTick();
        if (ci >= full.length) { pi++; ci = 0; if (pi < parts.length) place(); }
        if (pi < parts.length) setTimeout(tick, full[ci - 1] === ' ' ? speed * .5 : speed + Math.random() * speed * .6);
        else { caret.classList.add('done'); el.classList.remove('fx-typing'); el.style.minHeight = ''; setTimeout(() => { caret.remove(); el.removeAttribute('aria-label'); }, 3200); }
      };
      setTimeout(tick, 120);
    }

    const heads = [...document.querySelectorAll('main h1, .hero h1, main h2, section h2')].filter((h, i, a) => a.indexOf(h) === i && !h.closest('.gate-card'));
    const isShown = el => { if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return false; let n = el; while (n && n !== document.body) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < .6) return false; n = n.parentElement; } return true; };
    const startWhenShown = (el, tries = 0) => {
      if (isShown(el) || tries > 40) { softWhoosh(); typewrite(el, el.tagName === 'H1' ? 60 : 42); }
      else setTimeout(() => startWhenShown(el, tries + 1), 120);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { io.unobserve(e.target); setTimeout(() => startWhenShown(e.target), 250); }
      }), { threshold: .5 });
      heads.forEach(h => io.observe(h));
    }

    /* ---------- entrada dos cartões ao fazer scroll ---------- */
    const CARD_SEL = '.res-card,.card,.ccard,.topic,.risk,.plat,.help,.signal,.aspect,.tool-card,.howto-card,.hc,.demo-card,.step,.think-item,.compare-col,.worked,.video-card,.tutorial-card,.rules li,.quick-link,.idx,.steps li';
    if ('IntersectionObserver' in window) {
      const rio = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('fx-in'); rio.unobserve(e.target); }
      }), { threshold: .08, rootMargin: '0px 0px -40px 0px' });
      const prep = el => {
        if (el.dataset.fxRev || el.closest('[data-animate]')) return;
        el.dataset.fxRev = '1';
        const sibs = [...el.parentElement.children];
        el.style.setProperty('--fx-d', (Math.min(sibs.indexOf(el), 8) * 0.06).toFixed(2) + 's');
        el.classList.add('fx-reveal');
        rio.observe(el);
      };
      document.querySelectorAll(CARD_SEL).forEach(prep);
      new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
        if (n.nodeType !== 1) return;
        if (n.matches(CARD_SEL)) prep(n);
        n.querySelectorAll && n.querySelectorAll(CARD_SEL).forEach(prep);
      }))).observe(document.body, { childList: true, subtree: true });
    }

    /* ---------- som "whoosh" ---------- */
    let ctx = null, noise = null, soundOn = true, last = 0;
    try { soundOn = localStorage.getItem('tfy-sound') !== 'off'; } catch (e) {}
    const unlock = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        noise = ctx.createBuffer(1, ctx.sampleRate * .6, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, unlock, { passive: true, capture: true }));

    function whoosh(strength = 1) {
      if (!soundOn || !ctx) return;
      if (ctx.state !== 'running') { ctx.resume().then(() => { if (ctx.state === 'running') whoosh(strength); }).catch(() => {}); return; }
      const now = performance.now();
      if (now - last < 110) return;
      last = now;
      const t = ctx.currentTime, dur = .34;
      const src = ctx.createBufferSource(); src.buffer = noise;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(350, t); bp.frequency.exponentialRampToValueAtTime(2600, t + dur * .7);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09 * strength, t + .07);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      let node = src.connect(bp).connect(g);
      if (pan) { pan.pan.setValueAtTime(-.4, t); pan.pan.linearRampToValueAtTime(.4, t + dur); node = node.connect(pan); }
      node.connect(ctx.destination);
      src.start(t); src.stop(t + dur + .02);
    }
    /* "tling" suave, tipo sininho de vidro */
    let lastTling = 0;
    function zap() {
      if (!soundOn || !ctx) return;
      if (ctx.state !== 'running') { ctx.resume().then(() => { if (ctx.state === 'running') zap(); }).catch(() => {}); return; }
      const now = performance.now(); if (now - lastTling < 120) return; lastTling = now;
      const t = ctx.currentTime;
      const f = 1567.98; // sempre o mesmo sininho (sol)
      const out = ctx.createGain(); out.gain.value = 1;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
      out.connect(lp).connect(ctx.destination);
      [[1, .06, 1.1], [2.76, .018, .45], [5.4, .006, .22]].forEach(([mult, vol, dec]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f * mult;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + .006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        o.connect(g).connect(out); o.start(t); o.stop(t + dec + .05);
      });
    }

    /* som pequenino de teclado enquanto os títulos se escrevem */
    let lastTick = 0;
    keyTick = () => {
      if (!soundOn || !ctx || ctx.state !== 'running') return;
      const now = performance.now(); if (now - lastTick < 60) return; lastTick = now;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource(); src.buffer = noise;
      const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 3200 + Math.random() * 1400; hp.Q.value = 2.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + .045);
      src.connect(hp).connect(g).connect(ctx.destination);
      src.start(t, Math.random() * .5); src.stop(t + .05);
    };
    softWhoosh = () => {};
    /* whoosh + luz só quando se clica em alguma coisa */
    const CLICK_SEL = 'a, button, summary, .chip, .tab-btn, ' + CARD_SEL;
    document.addEventListener('click', e => {
      const el = e.target.closest(CLICK_SEL);
      if (!el || el.classList.contains('fx-sound')) return;
      zap();
      el.classList.remove('fx-flash'); void el.offsetWidth; el.classList.add('fx-flash');
      setTimeout(() => el.classList.remove('fx-flash'), 700);
    });

    /* botão para ligar/desligar o som */
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fx-sound';
    const paint = () => { b.setAttribute('aria-pressed', String(soundOn)); b.innerHTML = (soundOn ? '🔊' : '🔇') + '<span>' + (soundOn ? 'Som ligado' : 'Som desligado') + '</span>'; b.title = soundOn ? 'Desligar os sons' : 'Ligar os sons'; };
    paint();
    b.addEventListener('click', () => { soundOn = !soundOn; try { localStorage.setItem('tfy-sound', soundOn ? 'on' : 'off'); } catch (e) {} paint(); unlock(); if (soundOn) setTimeout(zap, 30); });
    document.body.appendChild(b);
  });
})();
