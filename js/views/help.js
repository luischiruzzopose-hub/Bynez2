import { STORE } from '../config.js';
import { esc, whatsappLink, mapsLink } from '../lib/utils.js';

const STEPS = [
  ['Elegí', 'Mirá los looks o la colección, filtrá por categoría, marca, talle o precio y abrí la ficha del producto.'],
  ['Armá el pedido', 'Seleccioná color, talle y cantidad, y agregalo a la bolsa. Podés sumar productos de distintas marcas.'],
  ['Enviá por WhatsApp', 'Desde la bolsa tocá “Finalizar por WhatsApp”: se abre el chat con el detalle del pedido ya escrito.'],
  ['Confirmamos', `${STORE.name} te responde con el stock de cada talle, el total, la forma de pago y el envío.`],
];

export function helpView() {
  return `
  <section class="help wrap pad-top">
    <p class="eyebrow">Tienda física</p>
    <h1 class="page-title">${esc(STORE.address || STORE.name)}</h1>
    <div class="help__grid">
      <div class="store-card" data-reveal>
        <p>Retirá tu pedido sin costo: elegí “Retiro en tienda” en la bolsa y coordinamos día y hora por WhatsApp.</p>
        <div class="store-card__actions">
          ${STORE.address ? `<a class="pill-btn" href="${mapsLink()}" target="_blank" rel="noopener">Cómo llegar</a>` : ''}
          <a class="pill-btn pill-btn--ghost" href="${whatsappLink(`Hola ${STORE.name}! Tengo una consulta.`)}" target="_blank" rel="noopener">Escribinos por WhatsApp</a>
        </div>
      </div>
      <div>
        <h2 class="sub-title">Cómo comprar</h2>
        <ol class="steps">
          ${STEPS.map(([t, d], i) => `<li data-reveal><span class="steps__n">0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}
        </ol>
      </div>
    </div>
  </section>`;
}
