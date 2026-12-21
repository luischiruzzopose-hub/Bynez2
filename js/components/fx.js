import { $, $$ } from '../lib/utils.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isReduced = () => reduced;

// Aparición suave de bloques al hacer scroll.
let io;
export function reveal(root = document) {
  const els = $$('[data-reveal]:not(.is-in)', root);
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('is-in'));
    return;
  }
  io ||= new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      }),
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
  );
  els.forEach((e, i) => {
    e.style.setProperty('--d', `${(i % 4) * 60}ms`);
    io.observe(e);
  });
}

let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  $('span', t).textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 2200);
}

// Encabezado: fondo sólido al bajar fuera de la pasarela.
export function initHeader() {
  const h = $('[data-top]');
  const update = () => h.classList.toggle('is-solid', scrollY > 20);
  addEventListener('scroll', update, { passive: true });
  update();
}
