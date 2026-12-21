import { LOOKS, STORE, CATEGORIES, sizesFor } from '../config.js';
import { byId, categoryLabel, PRODUCTS, countBy } from '../lib/catalog.js';
import { cart } from '../lib/store.js';
import { openPanel, closePanel } from '../components/panels.js';
import { productCard } from '../components/card.js';
import { toast, reveal, isReduced } from '../components/fx.js';
import { $, $$, esc, img, formatPrice, mapsLink } from '../lib/utils.js';

const NUM = ['Cero', 'Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once', 'Doce'];

// Une cada pieza del look con su producto y su color.
function pieces(look) {
  return look.piezas
    .map((pz) => {
      const p = byId(pz.id);
      if (!p) return null;
      const vi = Math.max(0, p.variants.findIndex((v) => v.color === pz.color));
      return { ...pz, p, vi, v: p.variants[vi] };
    })
    .filter(Boolean);
}

const darker = (hex, k = 0.82) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((x) => Math.round(x * k));
  return `rgb(${c.join(',')})`;
};

export function runwayView(params) {
  if (!LOOKS.length) return '<section class="wrap pad-top"><p>No hay looks cargados.</p></section>';
  const active = Math.min(Math.max(0, (Number(params.get('look')) || 1) - 1), LOOKS.length - 1);
  const L = LOOKS[active];
  const n = LOOKS.length;
  const title = `${NUM[n] || n} looks, un estilo.`;

  return `
  <section class="runway" data-runway data-active="${active}" style="--bg:${L.fondo};--word:${darker(L.fondo)}">
    <p class="runway__word" data-word aria-hidden="true">${esc(L.palabra)}</p>
    <div class="runway__floor" data-floor>
      ${LOOKS.map(
        (l, i) => `
        <figure class="model" data-model="${i}" style="--i:${i}">
          <button type="button" class="model__hit" data-pick="${i}" aria-label="Ver look ${i + 1}: ${esc(l.palabra)}"></button>
          <img src="looks/${l.imagen}.webp" alt="Look ${i + 1} en ${esc(l.palabra)}" width="500" height="1400" ${i === active ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
          <div class="model__dots">
            ${pieces(l)
              .map(
                (pz, k) => `<button type="button" class="hotspot" style="left:${pz.x}%;top:${pz.y}%" data-hot="${k}" aria-label="${esc(pz.p.name)}">
                  <span class="hotspot__n">${k + 1}</span><span class="hotspot__label">${esc(pz.p.name)}</span></button>`,
              )
              .join('')}
          </div>
        </figure>`,
      ).join('')}
    </div>
    <div class="runway__foot">
      <div class="runway__intro">
        <h1>${title}</h1>
        <p>Cada uno en su color. Tocá un punto para ver la prenda.</p>
      </div>
      <div class="runway__nav">
        <button type="button" class="arrow" data-step="-1" aria-label="Look anterior">←</button>
        <div class="thumbs" role="tablist" aria-label="Looks">
          ${LOOKS.map(
            (l, i) => `<button type="button" role="tab" class="thumb ${i === active ? 'is-on' : ''}" data-pick="${i}" aria-selected="${i === active}" aria-label="Look ${i + 1}">
              <img src="looks/${l.imagen}-s.webp" alt="" width="60" height="168" loading="lazy"></button>`,
          ).join('')}
        </div>
        <button type="button" class="arrow" data-step="1" aria-label="Look siguiente">→</button>
      </div>
      <button type="button" class="runway__cta" data-open-look>Ver este look <span>→</span></button>
    </div>
  </section>

  <section class="home-cats wrap" data-reveal>
    <div class="sec-head">
      <h2>La colección</h2>
      <a class="link" href="#/coleccion">Ver las ${PRODUCTS.length} piezas →</a>
    </div>
    <div class="cat-pills">
      ${CATEGORIES.map((c) => `<a class="pill" href="#/categoria/${c.id}">${c.label}<small>${countBy((p) => p.cat === c.id)}</small></a>`).join('')}
    </div>
    <div class="grid">${PRODUCTS.filter((p) => p.price != null)
      .slice(0)
      .sort((a, b) => b.variants.length - a.variants.length)
      .slice(0, 8)
      .map((p) => `<div data-reveal>${productCard(p)}</div>`)
      .join('')}</div>
  </section>

  ${
    STORE.address
      ? `<section class="home-store wrap" data-reveal>
          <div>
            <p class="eyebrow">Tienda física</p>
            <h2>${esc(STORE.address)}</h2>
            <p>Retirá tu pedido sin costo o vení a probarte. Envíos a Montevideo y al interior${STORE.freeShippingFrom ? `, gratis desde ${formatPrice(STORE.freeShippingFrom)}` : ''}.</p>
          </div>
          <div class="home-store__actions">
            <a class="pill-btn" href="${mapsLink()}" target="_blank" rel="noopener">Cómo llegar</a>
            <a class="pill-btn pill-btn--ghost" href="#/tienda-fisica">Cómo comprar</a>
          </div>
        </section>`
      : ''
  }`;
}

export function mountRunway(root) {
  const sec = $('[data-runway]', root);
  const models = $$('[data-model]', sec);
  const thumbs = $$('.thumb', sec);
  const word = $('[data-word]', sec);
  let active = Number(sec.dataset.active);

  const layout = () => {
    const w = sec.clientWidth;
    const mobile = w < 760;
    const gap = mobile ? w * 0.34 : Math.min(w * 0.135, 250);
    const n = models.length;
    models.forEach((m, i) => {
      // Desplazamiento circular: siempre hay looks a ambos lados.
      let o = (((i - active) % n) + n) % n;
      if (o > n / 2) o -= n;
      const a = Math.abs(o);
      const hidden = a > (mobile ? 1 : 3);
      const s = o === 0 ? 1 : Math.max(0.62, 0.84 - (a - 1) * 0.08);
      const x = o * gap + Math.sign(o) * (mobile ? w * 0.06 : gap * 0.25);
      const jump = Math.abs(o - (m._o ?? o)) > 2;
      m._o = o;
      if (jump) m.style.transition = 'none';
      m.style.transform = `translateX(calc(-50% + ${x}px)) scale(${s})`;
      if (jump) requestAnimationFrame(() => (m.style.transition = ''));
      m.style.opacity = hidden ? 0 : o === 0 ? 1 : Math.max(0.25, 0.75 - (a - 1) * 0.2);
      m.style.filter = o === 0 ? 'none' : `blur(${Math.min(a * 1.6, 4)}px) saturate(0.85)`;
      m.style.zIndex = 20 - a;
      m.style.pointerEvents = hidden ? 'none' : '';
      m.classList.toggle('is-active', o === 0);
    });
  };

  const setActive = (i, push = true) => {
    active = (i + LOOKS.length) % LOOKS.length;
    const L = LOOKS[active];
    sec.style.setProperty('--bg', L.fondo);
    sec.style.setProperty('--word', darker(L.fondo));
    word.classList.remove('is-in');
    void word.offsetWidth;
    word.textContent = L.palabra;
    word.classList.add('is-in');
    thumbs.forEach((t, k) => {
      t.classList.toggle('is-on', k === active);
      t.setAttribute('aria-selected', k === active);
    });
    thumbs[active].scrollIntoView({ block: 'nearest', inline: 'center', behavior: isReduced() ? 'auto' : 'smooth' });
    document.documentElement.style.setProperty('--look-accent', L.fondo);
    layout();
    if (push) history.replaceState(null, '', `#/?look=${active + 1}`);
  };

  sec.addEventListener('click', (e) => {
    const hot = e.target.closest('[data-hot]');
    if (hot) {
      const m = hot.closest('[data-model]');
      if (Number(m.dataset.model) === active) {
        openLook(active, Number(hot.dataset.hot));
        return;
      }
    }
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      const i = Number(pick.dataset.pick);
      if (i === active && pick.classList.contains('model__hit')) openLook(active);
      else setActive(i);
      return;
    }
    const step = e.target.closest('[data-step]');
    if (step) setActive(active + Number(step.dataset.step));
    if (e.target.closest('[data-open-look]')) openLook(active);
  });

  // Deslizar con el dedo en celulares.
  let sx = null;
  sec.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
  sec.addEventListener('touchend', (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 45) setActive(active + (dx < 0 ? 1 : -1));
    sx = null;
  });

  const onKey = (e) => {
    if (!document.body.contains(sec) || document.documentElement.classList.contains('is-locked')) return;
    if (e.key === 'ArrowRight') setActive(active + 1);
    if (e.key === 'ArrowLeft') setActive(active - 1);
  };
  document.addEventListener('keydown', onKey);
  const ro = new ResizeObserver(layout);
  ro.observe(sec);

  setActive(active, false);
  requestAnimationFrame(() => sec.classList.add('is-ready'));

  // Pista "deslizá" la primera vez en celular.
  let seen = false;
  try {
    seen = localStorage.getItem('bynez-swipe-hint') === '1';
  } catch { /* sin almacenamiento */ }
  if (!seen && matchMedia('(max-width: 760px)').matches) {
    const hint = document.createElement('p');
    hint.className = 'swipe-hint';
    hint.innerHTML = '<span>←</span> Deslizá para ver más looks <span>→</span>';
    sec.append(hint);
    const off = () => {
      hint.classList.add('is-off');
      setTimeout(() => hint.remove(), 500);
      try {
        localStorage.setItem('bynez-swipe-hint', '1');
      } catch { /* sin almacenamiento */ }
    };
    setTimeout(off, 5200);
    sec.addEventListener('touchstart', off, { once: true, passive: true });
  }
  reveal(root);

  return () => {
    document.removeEventListener('keydown', onKey);
    ro.disconnect();
  };
}

// ---------- Panel "En este look" ----------
function openLook(index, focusPiece = null) {
  const L = LOOKS[index];
  const pz = pieces(L);
  const panel = $('#look');
  const box = $('[data-look-box]', panel);
  const chosen = pz.map((x) => (sizesFor(x.p).length === 1 ? sizesFor(x.p)[0] : null));
  let open = focusPiece;

  const sec = $('[data-runway]');
  const model = sec && $(`[data-model="${index}"]`, sec);
  const zoomTo = (k) => {
    if (!sec) return;
    sec.classList.add('is-zoom');
    const y = k == null ? 40 : pz[k].y;
    sec.style.setProperty('--zy', `${y}%`);
    sec.style.setProperty('--zs', k == null ? 1.35 : 1.9);
    $$('.model', sec).forEach((m) => m.classList.toggle('is-zoomed', m === model));
  };

  const total = pz.reduce((s, x) => s + (x.p.price || 0), 0);
  const pending = pz.filter((x) => x.p.price == null).length;

  const draw = () => {
    box.innerHTML = `
      <span class="sheet-handle" aria-hidden="true"></span>
      <div class="dp-head">
        <h2>En este look <small>${pz.length} ${pz.length === 1 ? 'pieza' : 'piezas'}</small></h2>
        <button type="button" class="dp-close" data-dismiss aria-label="Cerrar">×</button>
      </div>
      <div class="dp-body">
        <ol class="look-list">
          ${pz
            .map((x, k) => {
              const sizes = sizesFor(x.p);
              return `<li class="look-item ${open === k ? 'is-open' : ''}" data-item="${k}">
                <div class="look-item__row">
                  <a class="look-item__img" href="#/producto/${x.p.id}?color=${x.vi}"><img src="${img(x.v.images[0], 's')}" alt="${esc(x.p.name)}" width="480" height="640" loading="lazy"><span>${k + 1}</span></a>
                  <div class="look-item__txt">
                    <p class="look-item__cat">${esc(categoryLabel(x.p.cat))} · ${esc(x.p.brand)}</p>
                    <a class="look-item__name" href="#/producto/${x.p.id}?color=${x.vi}">${esc(x.p.name)}</a>
                    <p class="look-item__price">${x.p.price == null ? 'Consultar precio' : formatPrice(x.p.price)}${x.v.color !== 'Único' ? ` · ${esc(x.v.color)}` : ''}</p>
                  </div>
                  <button type="button" class="plus" data-toggle="${k}" aria-expanded="${open === k}" aria-label="${open === k ? 'Cerrar' : 'Elegir talle'} de ${esc(x.p.name)}">${open === k ? '−' : '+'}</button>
                </div>
                <div class="look-item__more">
                  <p class="dp-label">${sizes.length > 1 ? 'Talle' : 'Talle único'} <em data-err="${k}" hidden>— elegí un talle</em></p>
                  <div class="size-pills">${sizes
                    .map((s) => `<button type="button" class="${chosen[k] === s ? 'is-on' : ''}" data-size="${k}" data-val="${esc(s)}">${esc(s)}</button>`)
                    .join('')}</div>
                  <button type="button" class="pill-btn pill-btn--accent" data-add="${k}">Agregar a la bolsa</button>
                </div>
              </li>`;
            })
            .join('')}
        </ol>
      </div>
      ${
        pz.length > 1
          ? `<div class="dp-foot look-foot">
              <div class="look-foot__top"><div><p class="look-foot__title">Completá el look</p><p class="look-foot__sub">Todas las piezas, un toque.</p></div></div>
              <button type="button" class="pill-btn pill-btn--accent pill-btn--split" data-add-all>
                <span>Agregar look completo</span><span>${formatPrice(total)}${pending ? ' + a confirmar' : ''}</span>
              </button>
            </div>`
          : ''
      }`;
  };

  const flagMissing = (k) => {
    open = k;
    draw();
    $(`[data-err="${k}"]`, box).hidden = false;
    $(`[data-item="${k}"]`, box).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    zoomTo(k);
  };

  box.onclick = (e) => {
    const t = e.target.closest('button, a');
    if (!t) return;
    if (t.matches('a')) return closeLook();
    if (t.dataset.toggle != null) {
      const k = Number(t.dataset.toggle);
      open = open === k ? null : k;
      draw();
      zoomTo(open);
    }
    if (t.dataset.size != null) {
      chosen[Number(t.dataset.size)] = t.dataset.val;
      draw();
    }
    if (t.dataset.add != null) {
      const k = Number(t.dataset.add);
      if (!chosen[k]) return flagMissing(k);
      cart.add({ id: pz[k].p.id, color: pz[k].v.color, size: chosen[k], qty: 1 });
      toast(`${pz[k].p.name} · Talle ${chosen[k]} en la bolsa`);
    }
    if (t.hasAttribute('data-add-all')) {
      const miss = chosen.findIndex((c) => !c);
      if (miss > -1) return flagMissing(miss);
      pz.forEach((x, k) => cart.add({ id: x.p.id, color: x.v.color, size: chosen[k], qty: 1 }));
      toast('Look completo en la bolsa');
    }
    if (t.hasAttribute('data-dismiss')) closeLook();
  };

  draw();
  if (!box.dataset.drag) {
    box.dataset.drag = '1';
    let y0 = null;
    let dy = 0;
    box.addEventListener('touchstart', (e) => {
      const body = $('.dp-body', box);
      if (!e.target.closest('.dp-head') && body && body.scrollTop > 0) return;
      if (!matchMedia('(max-width: 760px)').matches) return;
      y0 = e.touches[0].clientY;
      dy = 0;
      box.style.transition = 'none';
    }, { passive: true });
    box.addEventListener('touchmove', (e) => {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      if (dy > 0) box.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    box.addEventListener('touchend', () => {
      if (y0 == null) return;
      box.style.transition = '';
      box.style.transform = '';
      if (dy > 90) closeLook();
      y0 = null;
    });
  }
  panel.style.setProperty('--accent', L.fondo);
  openPanel(panel);
  zoomTo(open);
}

export function closeLook() {
  closePanel($('#look'));
}

export function unzoom() {
  const sec = $('[data-runway]');
  if (sec) {
    sec.classList.remove('is-zoom');
    $$('.model', sec).forEach((m) => m.classList.remove('is-zoomed'));
  }
}
