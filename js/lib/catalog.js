import { PRODUCTS } from '../data/products.js';
import { CATEGORIES, GENDERS, BRANDS, PRICE_RANGES, sizesFor } from '../config.js';
import { colorInfo } from '../data/colors.js';
import { normalize } from './utils.js';

const catLabel = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
const genderLabel = Object.fromEntries(GENDERS.map((g) => [g.id, g.label]));

// Índice de búsqueda precalculado por producto.
const INDEX = new Map(
  PRODUCTS.map((p) => [
    p.id,
    normalize([p.name, p.brand, catLabel[p.cat], genderLabel[p.gender] || 'unisex', ...p.variants.map((v) => v.color), ...p.codes].join(' ')),
  ]),
);

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const categoryLabel = (id) => catLabel[id] || id;
export const genderName = (id) => genderLabel[id] || 'Unisex';
export const countBy = (fn) => PRODUCTS.filter(fn).length;
export const brandSlug = (b) => normalize(b).replace(/[^a-z0-9]+/g, '-');
export const brandFromSlug = (s) => BRANDS.find((b) => brandSlug(b) === s);

export function colorFamilies(p) {
  return [...new Set(p.variants.map((v) => colorInfo(v.color)?.family).filter(Boolean))];
}

export function hasColors(p) {
  return !(p.variants.length === 1 && p.variants[0].color === 'Único');
}

export function search(q, list = PRODUCTS) {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return list;
  return list.filter((p) => terms.every((t) => INDEX.get(p.id).includes(t)));
}

// Opciones disponibles para el panel de filtros.
export function filterOptions() {
  const sizes = new Set();
  const families = new Set();
  PRODUCTS.forEach((p) => {
    sizesFor(p).forEach((s) => sizes.add(s));
    colorFamilies(p).forEach((f) => families.add(f));
  });
  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '8', '10', '12', '14', '16', '36', '38', '40', '42', '44', '46', 'Único'];
  return {
    categories: CATEGORIES.filter((c) => PRODUCTS.some((p) => p.cat === c.id)),
    brands: BRANDS.filter((b) => PRODUCTS.some((p) => p.brand === b)),
    genders: GENDERS,
    sizes: sizeOrder.filter((s) => sizes.has(s)),
    colors: [...families].sort(),
    prices: PRICE_RANGES,
  };
}

// state: { q, cat[], brand[], gender[], size[], color[], price[], sort }
export function applyFilters(state) {
  let list = search(state.q || '');
  const has = (arr) => arr && arr.length;
  if (has(state.cat)) list = list.filter((p) => state.cat.includes(p.cat));
  if (has(state.brand)) list = list.filter((p) => state.brand.includes(p.brand));
  if (has(state.gender))
    list = list.filter((p) => state.gender.includes(p.gender) || (p.gender === 'unisex' && state.gender.some((g) => g !== 'ninos')));
  if (has(state.size)) list = list.filter((p) => sizesFor(p).some((s) => state.size.includes(s)));
  if (has(state.color)) list = list.filter((p) => colorFamilies(p).some((f) => state.color.includes(f)));
  if (has(state.price)) {
    const ranges = PRICE_RANGES.filter((r) => state.price.includes(r.id));
    list = list.filter((p) => p.price != null && ranges.some((r) => p.price >= r.min && p.price <= r.max));
  }
  const sorted = [...list];
  switch (state.sort) {
    case 'price-asc':
      sorted.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      break;
    case 'price-desc':
      sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      break;
    case 'name':
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'));
      break;
    default:
      // Destacados: primero los productos con precio publicado.
      sorted.sort((a, b) => (a.price == null) - (b.price == null));
  }
  return sorted;
}

export function related(p, n = 4) {
  const same = PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat);
  const brand = same.filter((x) => x.brand === p.brand);
  const rest = same.filter((x) => x.brand !== p.brand);
  return [...brand, ...rest].sort((a, b) => (a.price == null) - (b.price == null)).slice(0, n);
}

export { PRODUCTS };
