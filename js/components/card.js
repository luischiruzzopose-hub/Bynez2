import { sizesFor } from '../config.js';
import { colorInfo } from '../data/colors.js';
import { hasColors, categoryLabel } from '../lib/catalog.js';
import { esc, picture, priceLabel } from '../lib/utils.js';

// Tarjeta de producto (colección, relacionados, portada).
export function productCard(p, { eager = false, sizes } = {}) {
  const v = p.variants[0];
  const second = v.images[1] || p.variants[1]?.images[0];
  const url = `#/producto/${p.id}`;
  const quickSizes = sizesFor(p);
  const showColors = hasColors(p) && p.variants.length > 1;

  return `
  <article class="card" data-id="${p.id}">
    <div class="card__media">
      ${picture(v.images[0], `${p.name} — ${v.color}`, { eager, sizes, cls: 'card__img' })}
      ${second ? picture(second, `${p.name} — otra vista`, { sizes, cls: 'card__img card__img--alt' }) : ''}
      <a class="card__link" href="${url}" aria-label="${esc(p.name)}"></a>
      <div class="quick">
        <p>${quickSizes.length > 1 ? 'Agregar talle' : 'Agregar'}</p>
        <div class="quick__sizes">${quickSizes
          .map((s) => `<button type="button" data-quick="${p.id}" data-size="${esc(s)}">${esc(s)}</button>`)
          .join('')}</div>
      </div>
    </div>
    <div class="card__info">
      <p class="card__meta">${esc(p.brand)} · ${esc(categoryLabel(p.cat))}</p>
      <a class="card__name" href="${url}">${esc(p.name)}</a>
      <p class="card__price ${p.price == null ? 'is-ask' : ''}">${priceLabel(p)}</p>
      ${
        showColors
          ? `<div class="card__dots">${p.variants
              .slice(0, 6)
              .map((x) => `<span class="dot" style="--c:${colorInfo(x.color)?.hex || '#999'}" title="${esc(x.color)}"></span>`)
              .join('')}${p.variants.length > 6 ? `<small>+${p.variants.length - 6}</small>` : ''}</div>`
          : ''
      }
    </div>
  </article>`;
}
