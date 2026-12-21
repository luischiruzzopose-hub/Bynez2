import { STORE, CATEGORIES, BRANDS } from './config.js';
import { byId, categoryLabel, brandFromSlug, brandSlug } from './lib/catalog.js';
import { cart } from './lib/store.js';
import { $, $$, whatsappLink, mapsLink } from './lib/utils.js';
import { initPanels, openPanel, closeAll } from './components/panels.js';
import { initCart, openCart } from './components/cartDrawer.js';
import { initSearch, openSearch } from './components/search.js';
import { initHeader, reveal, toast } from './components/fx.js';
import { runwayView, mountRunway, unzoom } from './views/runway.js';
import { shopView, mountShop } from './views/shop.js';
import { productView, mountProduct } from './views/product.js';
import { helpView } from './views/help.js';
import { runLoader } from './components/loader.js';

const main = $('#main');
const metaDesc = $('meta[name="description"]');
const DEFAULT_DESC = metaDesc.content;
let cleanup = null;

function parse() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  const [name = '', arg = ''] = path.split('/');
  return { route: { name: name || 'home', arg: decodeURIComponent(arg) }, params: new URLSearchParams(qs) };
}

function setMeta(title, desc = DEFAULT_DESC) {
  document.title = title ? `${title} — ${STORE.name}` : `${STORE.name} — Tienda multimarca`;
  metaDesc.content = desc;
}

function render() {
  if (location.hash && !location.hash.startsWith('#/')) history.replaceState(null, '', '#/');
  const { route, params } = parse();
  closeAll();
  cleanup?.();
  cleanup = null;
  let html;
  let mount = () => reveal(main);
  document.body.className = document.body.className.replace(/\broute-\S+/g, '').trim();
  document.body.classList.add(`route-${route.name}`);
  $$('[data-tab]').forEach((t) => t.classList.toggle('is-on', t.dataset.tab === route.name || (t.dataset.tab !== 'home' && ['tienda', 'coleccion', 'categoria', 'marca', 'producto'].includes(route.name))));
  $$('[data-nav]').forEach((a) => a.classList.toggle('is-on', a.dataset.nav === route.name || (a.dataset.nav === 'coleccion' && ['categoria', 'marca', 'producto'].includes(route.name))));

  switch (route.name) {
    case 'home':
      html = runwayView(params);
      mount = () => (cleanup = mountRunway(main));
      setMeta('');
      break;
    case 'coleccion':
    case 'categoria':
    case 'marca': {
      if (route.name === 'categoria' && !CATEGORIES.some((c) => c.id === route.arg)) return (location.hash = '#/coleccion');
      if (route.name === 'marca' && !brandFromSlug(route.arg)) return (location.hash = '#/coleccion');
      // La vista de colección usa el nombre de ruta "tienda" internamente.
      const r = route.name === 'coleccion' ? { name: 'tienda', arg: '' } : route;
      html = shopView(r, params);
      mount = () => mountShop(main, r, params);
      const t = route.name === 'categoria' ? categoryLabel(route.arg) : route.name === 'marca' ? brandFromSlug(route.arg) : 'Colección';
      setMeta(t, `${t} en ${STORE.name}: ${BRANDS.join(', ')}. Elegí tu talle y pedí por WhatsApp.`);
      break;
    }
    case 'producto': {
      const p = byId(route.arg);
      html = p && productView(route.arg, params);
      if (!html) return (location.hash = '#/coleccion');
      mount = () => mountProduct(main);
      setMeta(`${p.name} · ${p.brand}`, `${p.name} de ${p.brand}${p.price != null ? ` a $${p.price}` : ''}. ${categoryLabel(p.cat)} en ${STORE.name}.`);
      break;
    }
    case 'tienda-fisica':
      html = helpView();
      setMeta('Tienda física');
      break;
    default:
      location.hash = '#/';
      return;
  }

  main.classList.remove('is-in');
  main.innerHTML = html;
  scrollTo({ top: 0, behavior: 'instant' });
  mount();
  requestAnimationFrame(() => main.classList.add('is-in'));
}

// Agregado rápido desde las tarjetas.
document.addEventListener('click', (e) => {
  const q = e.target.closest('[data-quick]');
  if (q) {
    e.preventDefault();
    const p = byId(q.dataset.quick);
    cart.add({ id: p.id, color: p.variants[0].color, size: q.dataset.size, qty: 1 });
    toast(`${p.name} · Talle ${q.dataset.size} en la bolsa`);
    return;
  }
  if (e.target.closest('[data-open-cart]')) {
    closeAll();
    openCart();
  }
  if (e.target.closest('[data-open-search]')) {
    closeAll();
    openSearch();
  }
  if (e.target.closest('[data-open-menu]')) openPanel($('#menu'));
  if (e.target.closest('#menu a')) closeAll();
});

function buildChrome() {
  $('[data-menu-cats]').innerHTML = CATEGORIES.map((c) => `<a href="#/categoria/${c.id}">${c.label}</a>`).join('');
  $('[data-menu-brands]').innerHTML = BRANDS.map((b) => `<a href="#/marca/${brandSlug(b)}">${b}</a>`).join('');
  const hello = whatsappLink(`Hola ${STORE.name}! Tengo una consulta.`);
  $$('[data-wa-general]').forEach((a) => (a.href = hello));
  const sync = () => $$('[data-cart-badge-n]').forEach((b) => (b.textContent = cart.count()));
  sync();
  cart.subscribe(sync);
  $('#look').addEventListener('panel-closed', unzoom);
  $$('[data-address]').forEach((el) => (el.textContent = STORE.address ? `${STORE.address} · Uruguay` : 'Uruguay'));
}

buildChrome();
const syncTabBadge = () =>
  $$('[data-tab-badge]').forEach((b) => {
    b.textContent = cart.count();
    b.hidden = !cart.count();
  });
syncTabBadge();
cart.subscribe(syncTabBadge);
initPanels();
initCart();
initSearch();
initHeader();
addEventListener('hashchange', render);
render();
runLoader();

export { mapsLink };
