import { LOOKS } from '../config.js';
import { $ } from '../lib/utils.js';

// Pantalla de carga: un anillo alrededor del logo que se completa a medida que
// se descargan las fotos de los looks. Al terminar, el color del look se expande
// desde el centro y deja ver la web.
export function runLoader() {
  const el = $('#loader');
  if (!el) return Promise.resolve();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  const MIN = reduced ? 300 : 1300;
  const MAX = 5000;
  const num = $('[data-loader-n]', el);
  const bar = $('.loader__bar', el);

  // Qué look se ve primero (para usar su color al salir).
  const m = location.hash.match(/look=(\d+)/);
  const first = LOOKS[Math.min(Math.max(0, (m ? Number(m[1]) : 1) - 1), LOOKS.length - 1)];
  const onHome = !location.hash || /^#\/?(\?|$)/.test(location.hash);
  const urls = onHome && first
    ? [`looks/${first.imagen}.webp`, ...LOOKS.map((l) => `looks/${l.imagen}-s.webp`)]
    : ['logo.webp'];

  let loaded = 0;
  let shown = 0;
  let target = 0;
  const bump = () => {
    loaded += 1;
    target = Math.round((loaded / urls.length) * 100);
  };
  urls.forEach((u) => {
    const im = new Image();
    im.onload = im.onerror = bump;
    im.src = u;
  });
  if (document.fonts?.ready) document.fonts.ready.then(() => {});

  document.documentElement.classList.add('is-loading');

  return new Promise((resolve) => {
    const tick = (t) => {
      const elapsed = t - start;
      // El número avanza suave hacia el progreso real, sin pasar el tiempo mínimo.
      const timeCap = Math.min(100, (elapsed / MIN) * 100);
      const goal = Math.min(target, timeCap);
      shown += (goal - shown) * 0.12;
      if (goal - shown < 0.5) shown = goal;
      const v = Math.round(shown);
      num.textContent = String(v).padStart(2, '0');
      bar.style.strokeDashoffset = 100 - v;
      const done = (v >= 100 && elapsed >= MIN) || elapsed >= MAX;
      if (!done) return requestAnimationFrame(tick);
      num.textContent = '100';
      bar.style.strokeDashoffset = 0;
      el.style.setProperty('--wipe', onHome && first ? first.fondo : '#f3f1ec');
      el.classList.add('is-done');
      setTimeout(() => {
        document.documentElement.classList.remove('is-loading');
        document.body.classList.add('is-loaded');
        el.classList.add('is-gone');
        resolve();
      }, reduced ? 50 : 750);
      setTimeout(() => el.remove(), reduced ? 100 : 1500);
    };
    requestAnimationFrame(tick);
  });
}
