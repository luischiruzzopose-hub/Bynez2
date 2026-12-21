import { CATEGORIES } from '../config.js';
import { search, categoryLabel } from '../lib/catalog.js';
import { $, esc, img, priceLabel } from '../lib/utils.js';
import { openPanel, closePanel } from './panels.js';

const QUICK = ['Remera', 'Jean', 'Buzo', 'Bermuda', 'Gorra', 'Bikini', 'Roxy', 'Quiksilver'];

export function initSearch() {
  const el = $('#search');
  const input = $('input', el);
  const results = $('.search__results', el);
  $('.search__chips', el).innerHTML = QUICK.map((q) => `<button type="button" class="chip" data-q="${q}">${q}</button>`).join('');

  const render = () => {
    const q = input.value.trim();
    if (q.length < 2) {
      results.innerHTML = `<div class="search__cats">${CATEGORIES.map(
        (c) => `<a href="#/categoria/${c.id}" data-go>${c.label}</a>`,
      ).join('')}</div>`;
      return;
    }
    const found = search(q);
    results.innerHTML = found.length
      ? `<p class="search__count">${found.length} resultado${found.length > 1 ? 's' : ''}</p>
         <ul class="search__list">${found
           .slice(0, 8)
           .map(
             (p) => `<li><a href="#/producto/${p.id}" data-go>
               <img src="${img(p.variants[0].images[0], 's')}" alt="" width="480" height="640" loading="lazy">
               <span class="search__name">${esc(p.name)}<small>${esc(p.brand)} · ${categoryLabel(p.cat)}</small></span>
               <span class="search__price">${priceLabel(p)}</span></a></li>`,
           )
           .join('')}</ul>
         ${found.length > 8 ? `<a class="link-arrow" href="#/coleccion?q=${encodeURIComponent(q)}" data-go>Ver los ${found.length} resultados</a>` : ''}`
      : `<p class="search__count">No encontramos productos para “${esc(q)}”.</p>`;
  };

  input.addEventListener('input', render);
  $('form', el).addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    closePanel(el);
    location.hash = `#/coleccion?q=${encodeURIComponent(q)}`;
  });
  el.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-q]');
    if (chip) {
      input.value = chip.dataset.q;
      render();
      input.focus();
    }
    if (e.target.closest('[data-go]')) closePanel(el);
  });
  render();
}

export const openSearch = () => openPanel($('#search'));
