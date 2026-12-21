import { STORE, sizesFor } from '../config.js';
import { byId, related, categoryLabel, genderName, hasColors, brandSlug } from '../lib/catalog.js';
import { colorInfo } from '../data/colors.js';
import { cart } from '../lib/store.js';
import { productCard } from '../components/card.js';
import { openCart } from '../components/cartDrawer.js';
import { toast, reveal } from '../components/fx.js';
import { $, $$, esc, picture, priceLabel, formatPrice, whatsappLink } from '../lib/utils.js';

export function productView(id, params) {
  const p = byId(id);
  if (!p) return null;
  const vi = Math.min(Number(params.get('color')) || 0, p.variants.length - 1);
  const v = p.variants[vi];
  const sizes = sizesFor(p);
  const colors = hasColors(p);
  const rel = related(p);

  return `
  <section class="pdp wrap" data-pdp="${p.id}" data-variant="${vi}">
    <div class="buybar" data-buybar aria-hidden="true">
      <div class="buybar__info">
        <strong>${esc(p.name)}</strong>
        <span>${priceLabel(p)} · <span data-bb-size>${sizes.length === 1 ? `Talle ${esc(sizes[0])}` : 'Elegí talle'}</span></span>
      </div>
      <button type="button" class="buybar__btn" data-bb-add tabindex="-1">Agregar</button>
    </div>
    <nav class="crumbs mono" aria-label="Ruta">
      <a href="#/coleccion">Colección</a><span>/</span><a href="#/categoria/${p.cat}">${categoryLabel(p.cat)}</a><span>/</span><span aria-current="page">${esc(p.name)}</span>
    </nav>
    <div class="pdp__grid">
      <div class="gallery" data-gallery>${gallery(p, v)}</div>
      <div class="pdp__info">
        <div class="pdp__sticky">
          <p class="mono"><a href="#/marca/${brandSlug(p.brand)}">${esc(p.brand)}</a> — ${categoryLabel(p.cat)}</p>
          <h1 class="display display--pdp">${esc(p.name)}</h1>
          <p class="pdp__price ${p.price == null ? 'is-ask' : ''}">${priceLabel(p)}</p>
          ${p.price == null ? '<p class="pdp__note">Este modelo todavía no tiene precio publicado. Agregalo al pedido o consultanos por WhatsApp.</p>' : ''}

          ${
            colors
              ? `<div class="opt-block">
                  <p class="mono">Color <span data-color-name>${esc(v.color)}</span></p>
                  <div class="colors">${p.variants
                    .map(
                      (x, i) => `<button type="button" class="color-opt ${i === vi ? 'is-on' : ''}" data-variant-btn="${i}" aria-pressed="${i === vi}">
                        <span class="dot" style="--c:${colorInfo(x.color)?.hex || '#777'}"></span>${esc(x.color)}</button>`,
                    )
                    .join('')}</div>
                </div>`
              : ''
          }

          <div class="opt-block">
            <p class="mono">${sizes.length > 1 ? 'Elegí tu talle' : 'Talle'} <span class="pdp__error" data-size-error hidden>— seleccioná un talle</span></p>
            <div class="sizes">${sizes
              .map((s) => `<button type="button" class="size-opt ${sizes.length === 1 ? 'is-on' : ''}" data-size-btn="${esc(s)}" aria-pressed="${sizes.length === 1}">${esc(s)}</button>`)
              .join('')}</div>
          </div>

          <div class="opt-block">
            <p class="mono">Cantidad</p>
            <div class="qty">
              <button type="button" data-q="-1" aria-label="Restar">−</button>
              <span data-qty-val aria-live="polite">1</span>
              <button type="button" data-q="1" aria-label="Sumar">+</button>
            </div>
          </div>

          <div class="pdp__actions">
            <button type="button" class="btn btn--light btn--block" data-add>Agregar a la bolsa</button>
            <a class="btn btn--line btn--block" data-wa href="#">
              <svg viewBox="0 0 24 24" aria-hidden="true" class="wa-ico"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.1-4.7-4-4.9-4.2-.1-.2-1.2-1.6-1.2-3s.7-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.2.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.3Z"/></svg>
              ${p.price == null ? 'Consultar por WhatsApp' : 'Comprar por WhatsApp'}
            </a>
          </div>
          <ul class="perks">
            <li><span class="spark">✦</span> Pedido confirmado en persona por WhatsApp</li>
            <li><span class="spark">✦</span> Te confirmamos stock del talle antes de pagar</li>
            ${STORE.freeShippingFrom ? `<li><span class="spark">✦</span> Envío gratis en compras desde ${formatPrice(STORE.freeShippingFrom)}</li>` : ''}
            <li><span class="spark">✦</span> Retiro en tienda o envío a todo el país</li>
          </ul>

          <details class="acc" open>
            <summary>Detalles</summary>
            <dl class="specs">
              <div><dt>Marca</dt><dd>${esc(p.brand)}</dd></div>
              <div><dt>Categoría</dt><dd>${categoryLabel(p.cat)}</dd></div>
              <div><dt>Para</dt><dd>${genderName(p.gender)}</dd></div>
              ${colors ? `<div><dt>Colores</dt><dd>${p.variants.map((x) => esc(x.color)).join(', ')}</dd></div>` : ''}
              <div><dt>Talles</dt><dd>${sizes.join(' · ')}</dd></div>
              ${p.codes.length ? `<div><dt>Código</dt><dd>${p.codes.join(', ')}</dd></div>` : ''}
            </dl>
          </details>
          <details class="acc">
            <summary>Cómo comprar</summary>
            <p>Agregá los productos a la bolsa con color y talle. Al finalizar, se abre WhatsApp con el pedido armado para que ${esc(STORE.name)} te confirme stock, forma de pago y envío.</p>
          </details>
        </div>
      </div>
    </div>
  </section>
  ${
    rel.length
      ? `<section class="section wrap">
          <header class="section__head" data-reveal><h2 class="display">También<br>te puede gustar</h2>
          <div class="section__aside"><a class="link-arrow" href="#/categoria/${p.cat}">Ver ${categoryLabel(p.cat).toLowerCase()}</a></div></header>
          <div class="grid">${rel.map((x) => `<div data-reveal>${productCard(x)}</div>`).join('')}</div>
        </section>`
      : ''
  }`;
}

function gallery(p, v) {
  const imgs = v.images;
  return `
    <div class="gallery__main" data-cursor="Zoom">
      <div class="gallery__track" data-track>
        ${imgs
          .map(
            (im, i) => `<figure class="gallery__slide">${picture(im, `${p.name} — ${v.color}, foto ${i + 1}`, {
              eager: i === 0,
              sizes: '(max-width: 900px) 100vw, 55vw',
            })}</figure>`,
          )
          .join('')}
      </div>
      ${imgs.length > 1 ? `<div class="gallery__count mono"><span data-cur>1</span> / ${imgs.length}</div>` : ''}
      ${imgs.length > 1 ? `<div class="gallery__dots" aria-hidden="true">${imgs.map((_, i) => `<span class="${i === 0 ? 'is-on' : ''}"></span>`).join('')}</div>` : ''}
    </div>
    ${
      imgs.length > 1
        ? `<div class="gallery__thumbs">${imgs
            .map(
              (im, i) => `<button type="button" class="${i === 0 ? 'is-on' : ''}" data-thumb="${i}" aria-label="Ver foto ${i + 1}">
                <img src="${im}-s.webp" alt="" width="480" height="640" loading="lazy"></button>`,
            )
            .join('')}</div>`
        : ''
    }`;
}

function bindGallery(root) {
  const track = $('[data-track]', root);
  if (!track) return;
  const thumbs = $$('[data-thumb]', root);
  const cur = $('[data-cur]', root);
  const slides = track.children.length;
  const setActive = (i) => {
    thumbs.forEach((t, j) => t.classList.toggle('is-on', j === i));
    if (cur) cur.textContent = i + 1;
    $$('.gallery__dots span', root).forEach((d, j) => d.classList.toggle('is-on', j === i));
  };
  thumbs.forEach((t) =>
    t.addEventListener('click', () => track.scrollTo({ left: track.clientWidth * Number(t.dataset.thumb), behavior: 'smooth' })),
  );
  track.addEventListener('scroll', () => setActive(Math.round(track.scrollLeft / track.clientWidth)), { passive: true });
  // Zoom al hacer clic (escritorio).
  $$('.gallery__slide', root).forEach((s) =>
    s.addEventListener('click', (e) => {
      if (!matchMedia('(hover: hover)').matches) return;
      s.classList.toggle('is-zoom');
      const r = s.getBoundingClientRect();
      s.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
      s.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
    }),
  );
  $$('.gallery__slide', root).forEach((s) =>
    s.addEventListener('pointermove', (e) => {
      if (!s.classList.contains('is-zoom')) return;
      const r = s.getBoundingClientRect();
      s.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
      s.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
    }),
  );
  return slides;
}

export function mountProduct(root) {
  const sec = $('[data-pdp]', root);
  const p = byId(sec.dataset.pdp);
  let vi = Number(sec.dataset.variant);
  const sizes = sizesFor(p);
  let size = sizes.length === 1 ? sizes[0] : null;
  let qty = 1;
  const err = $('[data-size-error]', root);

  bindGallery(root);

  $$('[data-variant-btn]', root).forEach((b) =>
    b.addEventListener('click', () => {
      vi = Number(b.dataset.variantBtn);
      $$('[data-variant-btn]', root).forEach((x) => {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-pressed', x === b);
      });
      $('[data-color-name]', root).textContent = p.variants[vi].color;
      $('[data-gallery]', root).innerHTML = gallery(p, p.variants[vi]);
      bindGallery(root);
      history.replaceState(null, '', `#/producto/${p.id}${vi ? `?color=${vi}` : ''}`);
    }),
  );

  $$('[data-size-btn]', root).forEach((b) =>
    b.addEventListener('click', () => {
      size = b.dataset.sizeBtn;
      $$('[data-size-btn]', root).forEach((x) => {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-pressed', x === b);
      });
      err.hidden = true;
      const bb = $('[data-bb-size]', root);
      if (bb) bb.textContent = `Talle ${size}`;
    }),
  );

  $$('[data-q]', root).forEach((b) =>
    b.addEventListener('click', () => {
      qty = Math.max(1, Math.min(20, qty + Number(b.dataset.q)));
      $('[data-qty-val]', root).textContent = qty;
    }),
  );

  const needSize = () => {
    if (size) return false;
    err.hidden = false;
    $('.sizes', root).classList.remove('shake');
    void $('.sizes', root).offsetWidth;
    $('.sizes', root).classList.add('shake');
    $('.sizes', root).scrollIntoView({ block: 'center', behavior: 'smooth' });
    return true;
  };

  $('[data-add]', root).addEventListener('click', () => {
    if (needSize()) return;
    cart.add({ id: p.id, color: p.variants[vi].color, size, qty });
    toast('Agregado a la bolsa');
    openCart();
  });

  $('[data-wa]', root).addEventListener('click', (e) => {
    e.preventDefault();
    if (needSize()) return;
    const color = p.variants[vi].color;
    const price = p.price == null ? 'precio a confirmar' : formatPrice(p.price * qty);
    const msg = `Hola ${STORE.name}! Me interesa:\n\n• ${qty} × ${p.name} (${p.brand}) — ${color !== 'Único' ? `${color} / ` : ''}Talle ${size} — ${price}\n\n¿Tienen stock?`;
    window.open(whatsappLink(msg), '_blank', 'noopener');
  });

  // Barra de compra fija en celular: aparece cuando el botón principal sale de la pantalla.
  const bar = $('[data-buybar]', root);
  const mainBtn = $('[data-add]', root);
  const bbBtn = $('[data-bb-add]', bar);
  bbBtn.addEventListener('click', () => mainBtn.click());
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([en]) => {
      if (!bar.isConnected) return io.disconnect();
      const show = !en.isIntersecting;
      bar.classList.toggle('is-on', show);
      bar.setAttribute('aria-hidden', String(!show));
      bbBtn.tabIndex = show ? 0 : -1;
    });
    io.observe(mainBtn);
  }

  reveal(root);
}
