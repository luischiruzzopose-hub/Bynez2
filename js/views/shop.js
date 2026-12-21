import { CATEGORIES } from '../config.js';
import { applyFilters, filterOptions, categoryLabel, brandFromSlug, brandSlug } from '../lib/catalog.js';
import { productCard } from '../components/card.js';
import { openPanel, closePanel } from '../components/panels.js';
import { reveal } from '../components/fx.js';
import { $, $$, esc } from '../lib/utils.js';

const KEYS = ['cat', 'brand', 'gender', 'size', 'color', 'price'];
const GROUPS = [
  ['cat', 'Categoría'],
  ['brand', 'Marca'],
  ['gender', 'Para'],
  ['size', 'Talle'],
  ['color', 'Color'],
  ['price', 'Precio'],
];

export function stateFrom(route, params) {
  const s = { q: params.get('q') || '', sort: params.get('sort') || 'featured' };
  KEYS.forEach((k) => (s[k] = (params.get(k) || '').split(',').filter(Boolean)));
  if (route.name === 'categoria' && route.arg) s.cat = [route.arg];
  if (route.name === 'marca' && route.arg) s.brand = [brandFromSlug(route.arg)].filter(Boolean);
  return s;
}

function toHash(s) {
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  KEYS.forEach((k) => s[k].length && p.set(k, s[k].join(',')));
  if (s.sort && s.sort !== 'featured') p.set('sort', s.sort);
  const qs = p.toString();
  return `#/coleccion${qs ? `?${qs}` : ''}`;
}

function labelFor(key, val, opts) {
  if (key === 'cat') return categoryLabel(val);
  if (key === 'gender') return opts.genders.find((g) => g.id === val)?.label || val;
  if (key === 'price') return opts.prices.find((r) => r.id === val)?.label || val;
  if (key === 'size') return `Talle ${val}`;
  return val;
}

function optionsFor(key, opts) {
  switch (key) {
    case 'cat': return opts.categories.map((c) => [c.id, c.label]);
    case 'brand': return opts.brands.map((b) => [b, b]);
    case 'gender': return opts.genders.map((g) => [g.id, g.label]);
    case 'size': return opts.sizes.map((s) => [s, s]);
    case 'color': return opts.colors.map((c) => [c, c]);
    default: return opts.prices.map((r) => [r.id, r.label]);
  }
}

export function shopView(route, params) {
  const s = stateFrom(route, params);
  const opts = filterOptions();
  const list = applyFilters(s);
  const single = route.name === 'categoria' ? categoryLabel(route.arg) : route.name === 'marca' ? s.brand[0] : null;
  const title = single || (s.q ? `“${s.q}”` : 'Colección');
  const activeCat = route.name === 'categoria' ? route.arg : s.cat.length === 1 && !s.brand.length ? s.cat[0] : '';
  const chips = KEYS.flatMap((k) =>
    s[k]
      .filter(() => !(route.name === 'categoria' && k === 'cat') && !(route.name === 'marca' && k === 'brand'))
      .map((v) => `<button type="button" class="chip chip--on" data-unset="${k}" data-val="${esc(v)}">${esc(labelFor(k, v, opts))} ✕</button>`),
  );
  const nFilters = KEYS.reduce((n, k) => n + s[k].length, 0) - (route.name === 'categoria' || route.name === 'marca' ? 1 : 0);

  return `
  <section class="shop wrap">
    <header class="shop__head">
      <span class="mono">${route.name === 'marca' ? 'Marca' : 'Colección'}</span>
      <h1 class="display display--xl">${esc(title)}</h1>
    </header>
    <nav class="tabs" aria-label="Categorías">
      <button type="button" class="tabs__filter" data-open-filters>Filtrar${nFilters > 0 ? ` (${nFilters})` : ''}</button>
      <a href="#/coleccion" class="${!activeCat && route.name === 'tienda' && !s.cat.length ? 'is-active' : ''}">Todo</a>
      ${CATEGORIES.map((c) => `<a href="#/categoria/${c.id}" class="${activeCat === c.id ? 'is-active' : ''}">${c.label}</a>`).join('')}
    </nav>
    <div class="toolbar">
      <form class="field field--search" data-shop-search role="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" name="q" value="${esc(s.q)}" placeholder="Buscar — remera, jean, gorra…" aria-label="Buscar productos" autocomplete="off">
      </form>
      <button type="button" class="btn btn--line" data-open-filters>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>
        Filtrar${nFilters > 0 ? ` (${nFilters})` : ''}
      </button>
      <label class="field field--select">
        <span class="sr-only">Ordenar</span>
        <select data-sort aria-label="Ordenar productos">
          <option value="featured" ${s.sort === 'featured' ? 'selected' : ''}>Destacados</option>
          <option value="price-asc" ${s.sort === 'price-asc' ? 'selected' : ''}>Precio: menor a mayor</option>
          <option value="price-desc" ${s.sort === 'price-desc' ? 'selected' : ''}>Precio: mayor a menor</option>
          <option value="name" ${s.sort === 'name' ? 'selected' : ''}>Nombre A–Z</option>
        </select>
      </label>
    </div>
    <div class="shop__meta">
      <span class="mono">${list.length} producto${list.length === 1 ? '' : 's'}</span>
      ${chips.length ? `<div class="chips">${chips.join('')}<button type="button" class="chip chip--ghost" data-clear-all>Limpiar</button></div>` : ''}
    </div>
    ${
      list.length
        ? `<div class="grid">${list.map((p, i) => `<div data-reveal>${productCard(p, { eager: i < 4 })}</div>`).join('')}</div>`
        : `<div class="empty"><p class="display display--md">Sin resultados</p><p>Probá con otra búsqueda o sacá algún filtro.</p><a href="#/coleccion" class="btn btn--light">Ver todo</a></div>`
    }
  </section>`;
}

export function mountShop(root, route, params) {
  const s = stateFrom(route, params);
  const go = (next) => {
    // Al filtrar desde una categoría o marca, se pasa a la tienda general con ese filtro activo.
    location.hash = toHash(next);
  };

  $('[data-shop-search]', root).addEventListener('submit', (e) => {
    e.preventDefault();
    go({ ...s, q: e.target.q.value.trim() });
  });
  $('[data-sort]', root).addEventListener('change', (e) => go({ ...s, sort: e.target.value }));
  $$('[data-unset]', root).forEach((b) =>
    b.addEventListener('click', () => go({ ...s, [b.dataset.unset]: s[b.dataset.unset].filter((v) => v !== b.dataset.val) })),
  );
  $('[data-clear-all]', root)?.addEventListener('click', () => {
    const base = { q: '', sort: s.sort };
    KEYS.forEach((k) => (base[k] = []));
    if (route.name === 'categoria') base.cat = s.cat;
    if (route.name === 'marca') base.brand = s.brand;
    go(base);
  });
  $$('[data-open-filters]', root).forEach((b) => b.addEventListener('click', () => openFilters(s)));
  reveal(root);
}

// Panel lateral de filtros: se arma con el estado actual y aplica al confirmar.
function openFilters(s) {
  const panel = $('#filters');
  const opts = filterOptions();
  const draft = Object.fromEntries(KEYS.map((k) => [k, [...s[k]]]));
  const body = $('.drawer__body', panel);
  const apply = $('[data-apply]', panel);

  const draw = () => {
    body.innerHTML = GROUPS.map(
      ([k, label]) => `
      <fieldset class="fgroup">
        <legend class="mono">${label}</legend>
        <div class="fgroup__opts">${optionsFor(k, opts)
          .map(
            ([v, l]) =>
              `<button type="button" class="opt ${draft[k].includes(v) ? 'is-on' : ''}" aria-pressed="${draft[k].includes(v)}" data-k="${k}" data-v="${esc(v)}">${esc(l)}</button>`,
          )
          .join('')}</div>
      </fieldset>`,
    ).join('');
    const n = applyFilters({ ...s, ...draft }).length;
    apply.textContent = `Ver ${n} resultado${n === 1 ? '' : 's'}`;
  };

  body.onclick = (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    const { k, v } = b.dataset;
    draft[k] = draft[k].includes(v) ? draft[k].filter((x) => x !== v) : [...draft[k], v];
    draw();
  };
  $('[data-reset]', panel).onclick = () => {
    KEYS.forEach((k) => (draft[k] = []));
    draw();
  };
  apply.onclick = () => {
    closePanel(panel);
    location.hash = toHash({ ...s, ...draft });
  };
  draw();
  openPanel(panel);
}

export { brandSlug };
