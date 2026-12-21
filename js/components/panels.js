import { $$, lockScroll } from '../lib/utils.js';

// Manejo común de paneles laterales y overlays (carrito, filtros, menú, búsqueda).
let lastFocus = null;
const open = new Set();

export function openPanel(el) {
  if (!el) return;
  lastFocus = document.activeElement;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('is-open'));
  el.setAttribute('aria-hidden', 'false');
  open.add(el);
  lockScroll(true);
  const focusable = el.querySelector('[data-autofocus]') || el.querySelector('button, a, input, select');
  setTimeout(() => focusable?.focus({ preventScroll: true }), 60);
}

export function closePanel(el) {
  if (!el || !open.has(el)) return;
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  open.delete(el);
  setTimeout(() => {
    if (!el.classList.contains('is-open')) el.hidden = true;
  }, 450);
  el.dispatchEvent(new CustomEvent('panel-closed'));
  if (!open.size) lockScroll(false);
  lastFocus?.focus?.({ preventScroll: true });
}

export const closeAll = () => [...open].forEach(closePanel);

export function initPanels() {
  $$('[data-panel]').forEach((panel) => {
    panel.addEventListener('click', (e) => {
      if (e.target === panel || e.target.closest('[data-dismiss]')) closePanel(panel);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
    if (e.key === 'Tab' && open.size) {
      const panel = [...open].pop();
      const f = $$('button:not([disabled]), a[href], input, select', panel).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });
}
