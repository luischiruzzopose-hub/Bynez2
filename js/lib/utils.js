import { STORE } from '../config.js';

const priceFmt = new Intl.NumberFormat(STORE.locale, { maximumFractionDigits: 0 });

export const formatPrice = (n) => `$${priceFmt.format(n)}`;
export const priceLabel = (p) => (p.price == null ? 'Consultar precio' : formatPrice(p.price));

export const normalize = (s = '') =>
  s.toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const img = (name, size = 'm') => `${name}${size === 's' ? '-s' : ''}.webp`;

export function picture(name, alt, { sizes = '(max-width: 760px) 50vw, 25vw', eager = false, cls = '' } = {}) {
  return `<img class="${cls}" src="${img(name, 's')}" srcset="${img(name, 's')} 480w, ${img(name)} 900w"
    sizes="${sizes}" alt="${esc(alt)}" width="900" height="1200" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

export function whatsappLink(text) {
  const base = STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(text)}`;
}

export const pad2 = (n) => String(n).padStart(2, '0');

export function lockScroll(lock) {
  document.documentElement.classList.toggle('is-locked', lock);
}

export const mapsLink = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${STORE.address}, Uruguay`)}`;
