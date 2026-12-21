import { STORE, DEPARTAMENTOS } from '../config.js';
import { byId } from '../lib/catalog.js';
import { cart } from '../lib/store.js';
import { $, $$, esc, formatPrice, img, whatsappLink } from '../lib/utils.js';
import { openPanel, closePanel } from './panels.js';

const drawer = () => $('#cart');
const OPTS = STORE.delivery;
const FREE = STORE.freeShippingFrom;
const KEY = 'bynez-concept-delivery-v1';

// Datos de entrega elegidos (se recuerdan en el navegador del cliente).
let delivery = { id: OPTS[0].id, nombre: '', departamento: '', localidad: '', direccion: '', referencia: '' };
try {
  delivery = { ...delivery, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
} catch { /* sin almacenamiento */ }
if (!OPTS.some((o) => o.id === delivery.id)) delivery.id = OPTS[0].id;

const saveDelivery = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(delivery));
  } catch { /* sin almacenamiento */ }
};
const option = () => OPTS.find((o) => o.id === delivery.id) || OPTS[0];

// Costo de envío según la opción elegida y el monto del pedido.
export function shippingCost(subtotal = cart.totals().subtotal) {
  const o = option();
  if (!o.costo) return 0;
  if (FREE && subtotal >= FREE) return 0;
  return o.costo;
}

export function orderMessage(items) {
  const lines = items.map((i) => {
    const p = byId(i.id);
    const price = p.price == null ? 'precio a confirmar' : formatPrice(p.price * i.qty);
    const color = i.color === 'Único' ? '' : `${i.color} / `;
    return `• ${i.qty} × ${p.name} (${p.brand}) — ${color}Talle ${i.size} — ${price}`;
  });
  const { subtotal, pending } = cart.totals();
  const o = option();
  const ship = shippingCost(subtotal);
  const out = [`Hola ${STORE.name}! Quiero hacer este pedido:`, '', ...lines, '', `Subtotal: ${formatPrice(subtotal)}`];
  out.push(`Envío: ${o.costo ? (ship ? formatPrice(ship) : 'Gratis') : 'Sin costo (retiro)'}`);
  out.push(`Total: ${formatPrice(subtotal + ship)}${pending ? ` + ${pending} artículo${pending > 1 ? 's' : ''} con precio a confirmar` : ''}`);
  out.push('', `Entrega: ${o.nombre}${o.pideDireccion && o.detalle ? ` (${o.detalle.replace(/\.$/, '')})` : ''}`);
  if (!o.pideDireccion && STORE.address) out.push(`Retiro en: ${STORE.address}`);
  if (o.pideDireccion) {
    out.push(`Nombre: ${delivery.nombre}`);
    if (o.pideDepartamento) out.push(`Departamento: ${delivery.departamento}${delivery.localidad ? ` — ${delivery.localidad}` : ''}`);
    out.push(`Dirección: ${delivery.direccion}`);
    if (delivery.referencia) out.push(`Referencia: ${delivery.referencia}`);
  }
  return out.join('\n');
}

function renderShipBar(subtotal) {
  const bar = $('[data-ship-bar]');
  if (!FREE || !cart.items.length) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  const missing = FREE - subtotal;
  const pct = Math.min(100, (subtotal / FREE) * 100);
  $('[data-ship-fill]', bar).style.width = `${pct}%`;
  bar.classList.toggle('is-free', missing <= 0);
  $('[data-ship-text]', bar).innerHTML =
    missing > 0
      ? `Te faltan <strong>${formatPrice(missing)}</strong> para que tu envío sea gratis`
      : '<strong>¡Tu envío es gratis!</strong>';
}

function renderDeliveryOpts() {
  const subtotal = cart.totals().subtotal;
  $('[data-delivery-opts]').innerHTML = OPTS.map((o) => {
    const free = o.costo && FREE && subtotal >= FREE;
    const price = !o.costo ? 'Gratis' : free ? `<s>${formatPrice(o.costo)}</s> Gratis` : formatPrice(o.costo);
    return `<label class="dopt ${o.id === delivery.id ? 'is-on' : ''}">
      <input type="radio" name="entrega" value="${esc(o.id)}" ${o.id === delivery.id ? 'checked' : ''}>
      <span class="dopt__main"><span class="dopt__name">${esc(o.nombre)}</span><span class="dopt__detail">${esc(o.detalle || '')}</span></span>
      <span class="dopt__price">${price}</span>
    </label>`;
  }).join('');
  const o = option();
  $('[data-delivery-fields]').hidden = !o.pideDireccion;
  $('[data-depto-wrap]').hidden = !o.pideDepartamento;
  $('[data-localidad-wrap]').hidden = !o.pideDepartamento;
}

function render() {
  const el = drawer();
  const items = cart.items;
  $('[data-cart-count]', el).textContent = cart.count();
  const list = $('[data-cart-items]', el);
  const foot = $('.cart__foot', el);
  const form = $('[data-delivery]', el);
  const { subtotal, pending } = cart.totals();
  renderShipBar(subtotal);

  if (!items.length) {
    list.innerHTML = `
      <div class="cart__empty">
        <p class="cart__empty-title">Tu bolsa está vacía</p>
        <p>Elegí un talle, sumalo acá y terminá tu pedido por WhatsApp.</p>
        <a href="#/coleccion" class="btn btn--light" data-close>Ir a la tienda</a>
      </div>`;
    foot.hidden = true;
    form.hidden = true;
    return;
  }

  list.innerHTML = `<ul class="cart__list">${items
    .map((i) => {
      const p = byId(i.id);
      const v = p.variants.find((x) => x.color === i.color) || p.variants[0];
      const k = cart.keyOf(i);
      return `
      <li class="line">
        <a href="#/producto/${p.id}" class="line__img" data-close><img src="${img(v.images[0], 's')}" alt="${esc(p.name)}" width="480" height="640" loading="lazy"></a>
        <div class="line__info">
          <div class="line__top">
            <a href="#/producto/${p.id}" class="line__name" data-close>${esc(p.name)}</a>
            <button type="button" class="line__remove" data-remove="${esc(k)}" aria-label="Quitar ${esc(p.name)} de la bolsa">Quitar</button>
          </div>
          <p class="line__meta">${esc(p.brand)}${i.color !== 'Único' ? ` · ${esc(i.color)}` : ''} · Talle ${esc(i.size)}</p>
          <div class="line__bottom">
            <div class="qty qty--sm">
              <button type="button" data-qty="${esc(k)}" data-step="-1" aria-label="Restar una unidad">−</button>
              <span aria-live="polite">${i.qty}</span>
              <button type="button" data-qty="${esc(k)}" data-step="1" aria-label="Sumar una unidad">+</button>
            </div>
            <span class="line__price">${p.price == null ? 'A confirmar' : formatPrice(p.price * i.qty)}</span>
          </div>
        </div>
      </li>`;
    })
    .join('')}</ul>`;

  form.hidden = false;
  renderDeliveryOpts();
  foot.hidden = false;
  renderTotals(subtotal, pending);
}

function renderTotals(subtotal = cart.totals().subtotal, pending = cart.totals().pending) {
  const foot = $('.cart__foot');
  const o = option();
  const ship = shippingCost(subtotal);
  $('[data-subtotal]', foot).textContent = formatPrice(subtotal);
  $('[data-shipping]', foot).textContent = !o.costo ? 'Sin costo' : ship ? formatPrice(ship) : 'Gratis';
  $('[data-total]', foot).textContent = formatPrice(subtotal + ship);
  const note = $('[data-pending]', foot);
  note.hidden = !pending;
  note.textContent = pending ? `${pending} artículo${pending > 1 ? 's' : ''} con precio a confirmar por WhatsApp.` : '';
}

// Revisa que estén los datos de entrega antes de mandar el pedido.
function validDelivery() {
  const o = option();
  const err = $('[data-delivery-error]');
  err.hidden = true;
  $$('.inp.is-bad').forEach((x) => x.classList.remove('is-bad'));
  if (!o.pideDireccion) return true;
  const need = ['nombre', 'direccion', ...(o.pideDepartamento ? ['departamento', 'localidad'] : [])];
  const missing = need.filter((n) => !String(delivery[n] || '').trim());
  if (!missing.length) return true;
  const form = $('[data-delivery]');
  missing.forEach((n) => form.elements[n].closest('.inp').classList.add('is-bad'));
  err.textContent = 'Completá los datos de envío para poder mandar el pedido.';
  err.hidden = false;
  form.elements[missing[0]].focus();
  return false;
}

export function initCart() {
  const el = drawer();
  const form = $('[data-delivery]', el);
  form.elements.departamento.innerHTML = `<option value="">Elegí…</option>${DEPARTAMENTOS.map((d) => `<option>${d}</option>`).join('')}`;
  ['nombre', 'departamento', 'localidad', 'direccion', 'referencia'].forEach((n) => (form.elements[n].value = delivery[n] || ''));

  form.addEventListener('change', (e) => {
    if (e.target.name === 'entrega') {
      delivery.id = e.target.value;
      saveDelivery();
      renderDeliveryOpts();
      renderTotals();
    }
  });
  form.addEventListener('input', (e) => {
    if (e.target.name in delivery) {
      delivery[e.target.name] = e.target.value;
      e.target.closest('.inp')?.classList.remove('is-bad');
      saveDelivery();
    }
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  const badges = () =>
    document.querySelectorAll('[data-cart-badge]').forEach((b) => {
      const n = cart.count();
      b.textContent = n;
      b.hidden = !n;
    });
  render();
  badges();
  cart.subscribe(() => {
    render();
    badges();
  });

  el.addEventListener('click', (e) => {
    const t = e.target.closest('button, a');
    if (!t) return;
    if (t.dataset.remove) cart.remove(t.dataset.remove);
    if (t.dataset.qty) {
      const it = cart.items.find((i) => cart.keyOf(i) === t.dataset.qty);
      if (it) cart.setQty(t.dataset.qty, it.qty + Number(t.dataset.step));
    }
    if (t.hasAttribute('data-checkout')) {
      e.preventDefault();
      if (validDelivery()) window.open(whatsappLink(orderMessage(cart.items)), '_blank', 'noopener');
    }
    if (t.hasAttribute('data-clear')) cart.clear();
    if (t.hasAttribute('data-close')) closePanel(el);
  });
}

export const openCart = () => openPanel(drawer());
