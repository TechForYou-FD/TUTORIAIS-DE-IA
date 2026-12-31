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
      const tick = () => {
        const [n, full] = parts[pi];
        ci++;
        n.nodeValue = full.slice(0, ci);
        if (ci >= full.length) { pi++; ci = 0; if (pi < parts.length) place(); }
        if (pi < parts.length) setTimeout(tick, full[ci - 1] === ' ' ? speed * .5 : speed + Math.random() * speed * .6);
        else { caret.classList.add('done'); el.style.minHeight = ''; setTimeout(() => { caret.remove(); el.removeAttribute('aria-label'); }, 3200); }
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
    function zap() {
      if (!soundOn || !ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1500, t + .12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + .02); g.gain.exponentialRampToValueAtTime(0.0001, t + .18);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .2);
      setTimeout(() => whoosh(.7), 10);
    }

    softWhoosh = () => whoosh(.45);
    const HOVER_SEL = 'a, button, summary, .chip, .tab-btn, ' + CARD_SEL;
    document.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target.closest(HOVER_SEL);
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
      whoosh(el.matches('a,button,summary,.chip,.tab-btn') ? .8 : 1);
    });
    document.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      const el = e.target.closest(HOVER_SEL);
      if (el) setTimeout(() => whoosh(1), 0);
    }, { passive: true });
    document.addEventListener('click', e => {
      const el = e.target.closest('.btn, .cta, .copy-btn, .btn-main, .btn-primary, .mini-copy, summary, .nav-drop-btn, .rdrop > button');
      if (el) zap();
    });

    /* botão para ligar/desligar o som */
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fx-sound';
    const paint = () => { b.setAttribute('aria-pressed', String(soundOn)); b.innerHTML = (soundOn ? '🔊' : '🔇') + '<span>' + (soundOn ? 'Som ligado' : 'Som desligado') + '</span>'; b.title = soundOn ? 'Desligar os sons' : 'Ligar os sons'; };
    paint();
    b.addEventListener('click', () => { soundOn = !soundOn; try { localStorage.setItem('tfy-sound', soundOn ? 'on' : 'off'); } catch (e) {} paint(); unlock(); if (soundOn) setTimeout(() => whoosh(1), 30); });
    document.body.appendChild(b);
  });
})();
