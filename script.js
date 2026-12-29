/* ==========================================================================
   IntegraPRO · script.js
   Motor de escenas por geometría, cargador, matriz LED, cilindro 3D, reel,
   sectores, formulario → WhatsApp. Todo degrada con gracia (sin JS = visible).
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Único lugar donde vive el número de WhatsApp ---- */
  const WHATSAPP_NUMBER = "525567871119";

  window.__ipReady = true;

  const doc = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer:fine)').matches;
  const hasIO = 'IntersectionObserver' in window;

  /* ---------------------------------------------------------------
     WhatsApp
  --------------------------------------------------------------- */
  function waUrl(msg) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
  }
  function applyWA() {
    if (!WHATSAPP_NUMBER) { doc.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(a => {
      a.href = waUrl(a.dataset.msg || 'Hola IntegraPRO, quiero cotizar una pantalla LED.');
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
  applyWA();

  /* ---------------------------------------------------------------
     Cargador «Encendido»
  --------------------------------------------------------------- */
  const loader = $('#loader');
  const pct = $('#loader-pct');
  let readyDone = false;
  function setReady() { if (readyDone) return; readyDone = true; doc.classList.add('is-ready'); }
  function runLoader() {
    if (!loader) { setReady(); return; }
    const total = reduce ? 300 : 1600;
    const t0 = performance.now();
    function tick(now) {
      const k = clamp((now - t0) / total, 0, 1);
      if (pct) pct.textContent = String(Math.round(k * 100)).padStart(2, '0') + '%';
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    const tFlash = reduce ? 300 : 1700, tOpen = reduce ? 350 : 1800, tEnd = reduce ? 400 : 2400;
    setTimeout(() => loader.classList.add('flash'), tFlash);
    setTimeout(() => { loader.classList.add('is-open'); setReady(); }, tOpen);
    setTimeout(() => { loader.remove(); }, tEnd);
  }
  runLoader();
  setTimeout(setReady, 3000);

  /* ---------------------------------------------------------------
     Menú móvil
  --------------------------------------------------------------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    doc.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', String(!open));
  }
  if (burger) burger.addEventListener('click', () => setMenu(!doc.classList.contains('menu-open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------------------------------------------------------------
     Preparación de textos: palabras y letras
  --------------------------------------------------------------- */
  function wrapWords(node) {
    Array.from(node.childNodes).forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); }
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
        });
        node.replaceChild(frag, ch);
      } else if (ch.nodeType === 1) { wrapWords(ch); }
    });
  }
  const manifesto = $('[data-words]');
  if (manifesto) wrapWords(manifesto);
  const words = manifesto ? $$('.w', manifesto) : [];

  $$('[data-letters]').forEach(el => {
    const txt = el.textContent.trim();
    el.textContent = '';
    el.setAttribute('aria-hidden', 'true');
    Array.from(txt).forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'l'; s.style.setProperty('--i', i);
      s.textContent = ch;
      el.appendChild(s);
    });
  });

  /* ---------------------------------------------------------------
     Revelados con IntersectionObserver + respaldo por geometría
  --------------------------------------------------------------- */
  const reveals = $$('[data-reveal]');
  function revealEl(el) { el.classList.add('in'); }
  if (hasIO) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { revealEl(e.target); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else { reveals.forEach(revealEl); }
  function revealByGeometry() {
    const vh = window.innerHeight;
    reveals.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .95 && r.bottom > 0) revealEl(el);
    });
  }
  setTimeout(revealByGeometry, 2000);

  /* ---------------------------------------------------------------
     Contadores
  --------------------------------------------------------------- */
  const counters = $$('[data-count]');
  function fmt(el, v) {
    const sep = el.dataset.sep;
    const n = Math.round(v);
    const s = sep ? n.toLocaleString('en-US') : String(n);
    return (el.dataset.prefix || '') + s + (el.dataset.suffix || '');
  }
  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const to = parseFloat(el.dataset.count);
    const from = el.dataset.from ? parseFloat(el.dataset.from) : 0;
    if (reduce) { el.textContent = fmt(el, to); return; }
    const dur = 1800, t0 = performance.now();
    function tick(now) {
      const k = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(el, from + (to - from) * e);
      if (k < 1) requestAnimationFrame(tick); else el.textContent = fmt(el, to);
    }
    el.textContent = fmt(el, from);
    requestAnimationFrame(tick);
  }
  if (hasIO) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
    }), { threshold: .4 });
    counters.forEach(c => cio.observe(c));
  }
  function countersByGeometry() {
    const vh = window.innerHeight;
    counters.forEach(c => {
      if (c.dataset.done) return;
      const r = c.getBoundingClientRect();
      if (r.top < vh * .85 && r.bottom > 0) runCounter(c);
    });
  }

  /* ---------------------------------------------------------------
     Matriz LED (canvas): hero y contacto
  --------------------------------------------------------------- */
  function ledMatrix(canvas, opt) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d');
    const host = opt.host || canvas.parentElement;
    const pal = opt.palette;
    let W = 0, H = 0, dpr = 1, cell = 14, raf = 0, running = false, visible = true;
    const ripples = [];
    const ptr = { x: 0, y: 0, on: false, sx: 0, sy: 0 };
    const t0 = performance.now();

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      cell = W >= 900 ? 18 : 14;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    function colorAt(u) {
      const n = pal.length, f = ((u % 1) + 1) % 1 * n, i = Math.floor(f), k = f - i;
      const c = mix(pal[i % n], pal[(i + 1) % n], k);
      return c;
    }
    function draw(now) {
      const t = ((now || performance.now()) - t0) / 1000 * (opt.speed || 1);
      ctx.clearRect(0, 0, W, H);
      /* Orbe autónomo si no hay puntero */
      let ox, oy;
      if (ptr.on) { ptr.sx += (ptr.x - ptr.sx) * .15; ptr.sy += (ptr.y - ptr.sy) * .15; ox = ptr.sx; oy = ptr.sy; }
      else { const a = (t / 14) * Math.PI * 2; ox = W * (.5 + .38 * Math.sin(a)); oy = H * (.5 + .3 * Math.sin(a * 2 + 1)); }
      const sweepY = (((t % 7) / 7) * (H + 240)) - 120;
      for (let i = ripples.length - 1; i >= 0; i--) { if (t - ripples[i].t > 2.2) ripples.splice(i, 1); }
      const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cell + cell / 2, y = r * cell + cell / 2;
          let v = (Math.sin(x * .012 + t * .9) + Math.sin(y * .015 - t * .7) + Math.sin((x + y) * .008 + t * .5)) / 3;
          v = (v + 1) / 2;
          const dx = x - ox, dy = y - oy;
          v += Math.exp(-(dx * dx + dy * dy) / (2 * 85 * 85)) * .85;
          const sd = y - sweepY; v += Math.exp(-(sd * sd) / (2 * 30 * 30)) * .45;
          for (let k = 0; k < ripples.length; k++) {
            const rp = ripples[k], d = Math.sqrt((x - rp.x) * (x - rp.x) + (y - rp.y) * (y - rp.y));
            const ring = d - (t - rp.t) * 380;
            v += Math.exp(-(ring * ring) / (2 * 28 * 28)) * .9 * (1 - (t - rp.t) / 2.2);
          }
          v = clamp(v, 0, 1);
          const rad = cell * .5 * (.3 + .7 * v);
          const al = .07 + .9 * v * v * v;
          const col = colorAt(t * .05 + x * .0006);
          ctx.fillStyle = 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + al.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
        }
      }
    }
    function loop(now) { if (!running) return; draw(now); raf = requestAnimationFrame(loop); }
    function start() { if (reduce || running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size(); draw();
    window.addEventListener('resize', () => { size(); if (!running) draw(); });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    if (hasIO) {
      new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; visible ? start() : stop(); }), { threshold: 0 }).observe(host);
    }
    if (opt.pointer) {
      host.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect();
        ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
        if (!ptr.on) { ptr.sx = ptr.x; ptr.sy = ptr.y; }
        ptr.on = true;
      });
      host.addEventListener('pointerleave', () => { ptr.on = false; });
      host.addEventListener('pointerdown', e => {
        const r = canvas.getBoundingClientRect();
        ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: ((performance.now() - t0) / 1000) * (opt.speed || 1) });
        if (reduce) draw();
      });
    }
    start();
    return { size, draw };
  }
  const O = [242, 141, 0], L = [158, 194, 61], C = [60, 203, 255], V = [139, 92, 255];
  ledMatrix($('#led-canvas'), { palette: [O, L, C, V], speed: 1, pointer: true, host: $('#inicio') });
  ledMatrix($('#contact-canvas'), { palette: [O, L], speed: .55, pointer: false, host: $('#contacto') });

  /* ---------------------------------------------------------------
     Hero: carrusel de pantalla + inclinación 3D
  --------------------------------------------------------------- */
  const slides = $$('.slide');
  if (slides.length > 1 && !reduce) {
    let cur = 0;
    setInterval(() => {
      if (document.hidden) return;
      const next = (cur + 1) % slides.length;
      const n = slides[next];
      n.classList.add('is-enter');
      setTimeout(() => {
        slides[cur].classList.remove('is-current');
        n.classList.remove('is-enter'); n.classList.add('is-current');
        cur = next;
      }, 920);
    }, 3600);
  }
  const board = $('#board'), hero = $('#inicio');
  if (board && hero && !reduce) {
    if (finePointer) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        board.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg');
        board.style.setProperty('--rx', (-ny * 12).toFixed(2) + 'deg');
      });
      hero.addEventListener('pointerleave', () => { board.style.setProperty('--ry', '0deg'); board.style.setProperty('--rx', '0deg'); });
    } else {
      let heroVis = true;
      if (hasIO) new IntersectionObserver(es => es.forEach(e => heroVis = e.isIntersecting)).observe(hero);
      (function sway(now) {
        if (heroVis) {
          board.style.setProperty('--ry', (Math.sin(now / 1600) * 4).toFixed(2) + 'deg');
          board.style.setProperty('--rx', (Math.cos(now / 2100) * 2).toFixed(2) + 'deg');
        }
        requestAnimationFrame(sway);
      })(0);
    }
  }

  /* Luz del cursor */
  if (finePointer) {
    let tx = -999, ty = -999, cx = -999, cy = -999, started = false;
    window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!started) { started = true; cx = tx; cy = ty; (function f() { cx += (tx - cx) * .12; cy += (ty - cy) * .12; doc.style.setProperty('--cx', cx.toFixed(1) + 'px'); doc.style.setProperty('--cy', cy.toFixed(1) + 'px'); requestAnimationFrame(f); })(); } });
  }

  /* Tarjetas bento: foco que sigue al puntero */
  $$('.bcard').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------------------------------------------------------------
     Instalación: persiana + pasos
  --------------------------------------------------------------- */
  const monitor = $('.inst__monitor');
  const instSec = $('#instalacion');
  const instImgs = monitor ? $$(':scope > img', monitor) : [];
  const blinds = [];
  if (monitor && instImgs.length === 4) {
    instImgs.forEach((img, idx) => {
      if (idx === 0) return;
      const b = document.createElement('div');
      b.className = 'blinds'; b.setAttribute('aria-hidden', 'true'); b.style.setProperty('--k', idx + 1);
      for (let n = 0; n < 8; n++) {
        const s = document.createElement('span'); s.className = 'strip'; s.style.setProperty('--n', n);
        const im = document.createElement('img'); im.src = img.currentSrc || img.src; im.alt = '';
        im.style.objectPosition = img.style.objectPosition;
        s.appendChild(im); b.appendChild(s);
      }
      monitor.appendChild(b); blinds.push(b);
    });
  }
  function layoutStrips() {
    if (!monitor) return;
    const W = monitor.clientWidth, H = monitor.clientHeight;
    $$('.strip', monitor).forEach(s => {
      const n = parseFloat(s.style.getPropertyValue('--n')); const im = s.firstChild;
      im.style.width = W + 'px'; im.style.height = H + 'px'; im.style.left = (-n * W / 8) + 'px';
    });
  }
  layoutStrips();
  const steps = $$('.istep');
  const labels = ['Estructura', 'Cableado y energía', 'Montaje y pruebas', 'Pantalla lista'];
  let curStep = 1;
  function setStep(n) {
    if (n === curStep) return;
    const forward = n > curStep;
    curStep = n;
    if (instSec) instSec.dataset.step = n;
    steps.forEach((s, i) => { s.classList.toggle('is-active', i + 1 === n); s.classList.toggle('is-done', i + 1 < n); });
    blinds.forEach((b, i) => b.classList.toggle('on', i + 2 <= n));
    const cnt = $('#inst-count'), lab = $('#inst-label');
    if (cnt) cnt.textContent = '0' + n + ' / 04';
    if (lab) lab.textContent = labels[n - 1];
    const beam = $('#inst-beam');
    if (beam && !reduce) { beam.classList.remove('go'); void beam.offsetWidth; beam.classList.add('go'); }
    void forward;
  }
  function updateInstSteps() {
    if (!steps.length) return;
    const mid = window.innerHeight * .5;
    let best = 0, bd = 1e9;
    steps.forEach((s, i) => { const r = s.getBoundingClientRect(); const d = Math.abs((r.top + r.height / 2) - mid); if (d < bd) { bd = d; best = i; } });
    setStep(best + 1);
  }
  if (steps[0]) steps[0].classList.add('is-active');

  /* ---------------------------------------------------------------
     Motor de escenas (--p) + efectos ligados al scroll
  --------------------------------------------------------------- */
  const scenes = $$('[data-scene]');
  const dotsLinks = $$('#dots a');
  const dotSections = dotsLinks.map(a => $(a.getAttribute('href')));
  const scards = $$('.scard');
  const pathSteps = $$('.pstep');
  const progress = $('.progress');
  let lastY = window.scrollY, ticking = false;
  const tickerTracks = $$('.ticker__track');
  let speedBoost = 0;

  function update() {
    ticking = false;
    const vh = window.innerHeight;
    /* Escenas */
    scenes.forEach(el => {
      const r = el.getBoundingClientRect();
      let p;
      if (el.dataset.scene === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      else p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      el.style.setProperty('--p', p.toFixed(4));
    });
    /* Progreso de lectura */
    const maxS = Math.max(1, doc.scrollHeight - vh);
    doc.style.setProperty('--scroll', clamp(window.scrollY / maxS, 0, 1).toFixed(4));
    /* Palabras del manifiesto */
    if (words.length) {
      const sc = manifesto.closest('[data-scene]');
      const p = sc ? parseFloat(sc.style.getPropertyValue('--p') || '1') : 1;
      const n = Math.round(clamp((p - .05) / .6, 0, 1) * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    /* Cartas apiladas + parallax interno */
    scards.forEach((c, i) => {
      const next = scards[i + 1];
      let depth = 0;
      if (next) {
        const cr = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
        depth = clamp(1 - (nr.top - cr.top) / Math.max(1, cr.height), 0, 1);
      }
      c.style.setProperty('--depth', depth.toFixed(3));
      const img = $('.scard__fig img', c);
      if (img) {
        const r = c.getBoundingClientRect();
        const off = ((r.top + r.height / 2) - vh / 2) / vh;
        img.style.setProperty('--py', (clamp(off, -1, 1) * -14).toFixed(1) + 'px');
      }
    });
    /* Pasos del proceso */
    const path = $('#path');
    if (path && pathSteps.length) {
      const d = clamp((parseFloat(path.style.getPropertyValue('--p') || '1') - .15) * 1.9, 0, 1);
      pathSteps.forEach((s, i) => s.classList.toggle('on', i === 0 || d >= i * .3 - .02));
    }
    /* Instalación */
    updateInstSteps();
    /* Índice lateral */
    let act = 0;
    dotSections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .5) act = i; });
    dotsLinks.forEach((a, i) => a.classList.toggle('on', i === act));
    /* Cinta: velocidad según scroll */
    const dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY;
    speedBoost = Math.max(speedBoost * .9, Math.min(dy / 12, 4));
    if (!reduce) tickerTracks.forEach(t => { const a = t.getAnimations && t.getAnimations()[0]; if (a) a.playbackRate = 1 + speedBoost; });
    if (!reduce && speedBoost > .05) setTimeout(onScroll, 60);
    /* Respaldos */
    revealByGeometry();
    countersByGeometry();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { layoutStrips(); onScroll(); });
  update();
  window.addEventListener('load', () => { layoutStrips(); update(); });

  /* ---------------------------------------------------------------
     Bento: mantenimiento y ajustes de luz
  --------------------------------------------------------------- */
  const svc = $('#svc-card');
  if (svc) $$('.svc__seg button', svc).forEach(b => b.addEventListener('click', () => {
    svc.dataset.side = b.dataset.side;
    $$('.svc__seg button', svc).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  const lum = $('#lum');
  if (lum) {
    const box = lum.closest('.lum');
    const setL = () => box.style.setProperty('--lum', (lum.value / 100).toFixed(2));
    lum.addEventListener('input', setL); setL();
  }

  /* ---------------------------------------------------------------
     Cilindro 3D
  --------------------------------------------------------------- */
  (function cylinder() {
    const ring = $('#cyl-ring'), stage = $('#cyl-stage');
    if (!ring || !stage) return;
    const srcs = ['assets/img/videowall-curvo.jpg', 'assets/img/evento-pantalla-colgante.jpg', 'assets/img/espectacular-video.jpg'];
    const imgs = [];
    let loaded = 0, failed = false;
    srcs.forEach((s, i) => {
      const im = new Image();
      im.onload = () => { imgs[i] = im; if (++loaded === 3 && !failed) build(); };
      im.onerror = () => { failed = true; };
      im.src = s;
    });
    let rot = 0, vel = 0, dragging = false, lastX = 0, visible = true, built = false;
    function build() {
      built = true;
      ring.textContent = '';
      for (let k = 0; k < 24; k++) {
        const third = Math.floor(k / 8), j = k % 8, im = imgs[third];
        const r = im.naturalWidth / im.naturalHeight;
        let w = 28, h = 28 / r;
        if (h < 18.4) { h = 18.4; w = 18.4 * r; }
        const p = document.createElement('div');
        p.className = 'cyl__p'; p.style.setProperty('--k', k);
        p.style.backgroundImage = 'url("' + srcs[third] + '")';
        p.style.backgroundSize = w + 'em ' + h + 'em';
        p.style.backgroundPosition = (-(j * 3.5 + (w - 28) / 2)) + 'em ' + (-(h - 18.4) / 2) + 'em';
        ring.appendChild(p);
      }
      ring.classList.add('is-3d');
      ring.style.setProperty('--rot', '0deg');
    }
    stage.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; try { stage.setPointerCapture(e.pointerId); } catch (_) {} });
    stage.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; rot += dx * .35; vel = dx * .35; });
    const end = () => { dragging = false; };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    if (hasIO) new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting)).observe(stage);
    let sy = window.scrollY;
    if (reduce) return;
    (function loop() {
      if (built && visible && !document.hidden) {
        const dy = window.scrollY - sy;
        if (!dragging) {
          vel += (0 - vel) * .04;
          rot += .12 * 1 + vel + clamp(dy * .02, -3, 3);
        }
        ring.style.setProperty('--rot', rot.toFixed(2) + 'deg');
      }
      sy = window.scrollY;
      requestAnimationFrame(loop);
    })();
  })();

  /* ---------------------------------------------------------------
     Reel de videos
  --------------------------------------------------------------- */
  (function reel() {
    const track = $('#reel-track');
    if (!track) return;
    const cards = $$('.vcard', track);
    const vids = $$('video', track);
    vids.forEach(v => {
      const card = v.closest('.vcard');
      v.addEventListener('error', () => card.classList.add('is-broken'));
      v.addEventListener('timeupdate', () => { if (v.duration) card.style.setProperty('--vp', (v.currentTime / v.duration).toFixed(3)); });
    });
    if (hasIO && !reduce) {
      const vio = new IntersectionObserver(es => es.forEach(e => {
        const v = $('video', e.target); if (!v) return;
        if (e.intersectionRatio >= .6) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
      }), { root: track, threshold: [0, .6, 1] });
      cards.forEach(c => vio.observe(c));
    }
    function tilt() {
      const tr = track.getBoundingClientRect(), mid = tr.left + tr.width / 2;
      cards.forEach(c => {
        const r = c.getBoundingClientRect();
        const d = ((r.left + r.width / 2) - mid) / (tr.width / 2);
        c.style.setProperty('--ry', (clamp(d, -1, 1) * -7).toFixed(2) + 'deg');
      });
    }
    track.addEventListener('scroll', () => requestAnimationFrame(tilt), { passive: true });
    window.addEventListener('resize', tilt); tilt();
    const step = () => Math.min(360, cards[0].getBoundingClientRect().width + 16);
    const prev = $('#reel-prev'), next = $('#reel-next');
    if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    if (next) next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    /* Arrastre con mouse */
    let down = false, sx = 0, sl = 0;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = track.scrollLeft; track.classList.add('drag'); });
    window.addEventListener('pointermove', e => { if (down) track.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener('pointerup', () => { if (down) { down = false; track.classList.remove('drag'); } });
  })();

  /* ---------------------------------------------------------------
     Sectores
  --------------------------------------------------------------- */
  (function sectors() {
    const wrap = $('#sectors'); if (!wrap) return;
    const data = {
      restaurantes: ['Restaurantes', 'Menús y promociones en movimiento. Te sugerimos indoor o poster LED.', 'mi restaurante'],
      corporativos: ['Corporativos', 'Recepciones, salas y centros de mando con imagen impecable de cerca: indoor de alta resolución.', 'mi corporativo'],
      bares: ['Bares', 'Ambiente, eventos y promociones: indoor y formatos especiales.', 'mi bar'],
      deportivos: ['Centros deportivos', 'Patrocinios, marcadores y energía: indoor u outdoor.', 'mi centro deportivo'],
      colegios: ['Colegios', 'Avisos y eventos con impacto: indoor o pantalla en fachada.', 'mi colegio'],
      malls: ['Malls', 'Publicidad y orientación: indoor y posters LED.', 'mi centro comercial'],
      nocturnos: ['Centros nocturnos', 'Paredes de video y escenarios: indoor y formatos especiales.', 'mi centro nocturno'],
      concesionarias: ['Concesionarias y retail', 'Posters LED sin bisel en piso de venta y vitrinas.', 'mi concesionaria o tienda'],
      aeropuertos: ['Aeropuertos y terminales', 'Pantallas a medida para pasillos y terminales.', 'un aeropuerto o terminal'],
      eventos: ['Eventos y espectaculares', 'Outdoor de alto brillo para autopistas, fachadas y eventos masivos.', 'eventos y espectaculares']
    };
    const btns = $$('.sector', wrap);
    const title = $('#sres-title'), text = $('#sres-text'), cta = $('#sres-cta'), box = $('.sresult');
    btns.forEach((b, idx) => b.addEventListener('click', e => {
      const d = data[b.dataset.k]; if (!d) return;
      btns.forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      title.textContent = d[0]; text.textContent = d[1];
      cta.dataset.msg = 'Hola IntegraPRO, quiero cotizar una pantalla LED para ' + d[2] + '.';
      if (WHATSAPP_NUMBER) cta.href = waUrl(cta.dataset.msg);
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
      if (reduce) return;
      const cols = window.innerWidth >= 900 ? 5 : 2, rows = Math.ceil(btns.length / cols);
      if (window.anime) {
        window.anime({ targets: btns, scale: [1, 1.07, 1], duration: 600, easing: 'easeOutQuad', delay: window.anime.stagger(45, { grid: [cols, rows], from: idx }) });
      } else {
        const rc = [Math.floor(idx / cols), idx % cols];
        btns.forEach((x, i) => {
          const dist = Math.hypot(Math.floor(i / cols) - rc[0], (i % cols) - rc[1]);
          x.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 600, delay: dist * 70 });
        });
      }
    }));
  })();

  /* ---------------------------------------------------------------
     Formulario → WhatsApp
  --------------------------------------------------------------- */
  (function form() {
    const f = $('#form'); if (!f) return;
    const msgEl = $('#form-msg'), fx = $('#form-fx'), btn = $('#form-btn');
    if (!WHATSAPP_NUMBER) { f.addEventListener('submit', e => { e.preventDefault(); }); return; }
    f.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = f.nombre.value.trim();
      const field = f.nombre.closest('.field');
      if (!nombre) {
        field.classList.add('err'); msgEl.classList.remove('ok');
        msgEl.textContent = 'Cuéntanos tu nombre para poder saludarte.'; f.nombre.focus(); return;
      }
      field.classList.remove('err');
      const giro = f.giro.value.trim(), tipo = f.tipo.value, proy = f.proyecto.value.trim();
      let m = 'Hola IntegraPRO, soy ' + nombre + '.';
      if (giro) m += ' Mi giro/empresa: ' + giro + '.';
      m += ' Me interesa: ' + tipo + '.';
      if (proy) m += ' Proyecto: ' + proy;
      msgEl.classList.add('ok'); msgEl.textContent = '¡Listo! Abriendo WhatsApp con tu mensaje…';
      burst(btn);
      setTimeout(() => { window.open(waUrl(m), '_blank', 'noopener'); }, reduce ? 0 : 450);
    });
    f.nombre.addEventListener('input', () => { f.nombre.closest('.field').classList.remove('err'); });
    function burst(src) {
      if (reduce || !fx) return;
      const fr = f.getBoundingClientRect(), br = src.getBoundingClientRect();
      const ox = br.left - fr.left + br.width / 2, oy = br.top - fr.top + br.height / 2;
      const cols = ['#F28D00', '#9EC23D', '#3CCBFF'];
      const dots = [];
      for (let i = 0; i < 28; i++) {
        const d = document.createElement('i');
        d.style.left = ox + 'px'; d.style.top = oy + 'px'; d.style.background = cols[i % 3];
        fx.appendChild(d); dots.push(d);
        const a = (i / 28) * Math.PI * 2, dist = 80 + Math.random() * 140;
        const kf = [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * dist + 'px,' + Math.sin(a) * dist + 'px) scale(.2)', opacity: 0 }];
        d.animate(kf, { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
      }
      setTimeout(() => dots.forEach(d => d.remove()), 1400);
    }
  })();

  /* ---------------------------------------------------------------
     Botón flotante de WhatsApp: etiqueta temporal
  --------------------------------------------------------------- */
  const tip = $('#wa-tip');
  if (tip) { setTimeout(() => tip.classList.add('show'), 4000); setTimeout(() => tip.classList.remove('show'), 10000); }
})();
