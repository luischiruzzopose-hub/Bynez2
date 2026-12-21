import { byId } from './catalog.js';

const KEY = 'bynez-concept-cart-v1';
const listeners = new Set();

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(data) ? data.filter((i) => byId(i.id)) : [];
  } catch {
    return [];
  }
}

let items = read();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* almacenamiento no disponible: el carrito sigue funcionando en memoria */
  }
  listeners.forEach((fn) => fn(items));
}

const keyOf = (i) => `${i.id}|${i.color}|${i.size}`;

export const cart = {
  get items() {
    return items;
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  add({ id, color, size, qty = 1 }) {
    const k = keyOf({ id, color, size });
    const found = items.find((i) => keyOf(i) === k);
    if (found) found.qty = Math.min(found.qty + qty, 20);
    else items.push({ id, color, size, qty: Math.min(qty, 20) });
    save();
  },
  setQty(key, qty) {
    const it = items.find((i) => keyOf(i) === key);
    if (!it) return;
    if (qty <= 0) items = items.filter((i) => keyOf(i) !== key);
    else it.qty = Math.min(qty, 20);
    save();
  },
  remove(key) {
    items = items.filter((i) => keyOf(i) !== key);
    save();
  },
  clear() {
    items = [];
    save();
  },
  count() {
    return items.reduce((n, i) => n + i.qty, 0);
  },
  totals() {
    let subtotal = 0;
    let pending = 0;
    items.forEach((i) => {
      const p = byId(i.id);
      if (p.price == null) pending += i.qty;
      else subtotal += p.price * i.qty;
    });
    return { subtotal, pending };
  },
  keyOf,
};
