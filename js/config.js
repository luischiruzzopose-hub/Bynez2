// Configuración general de la tienda.
// Editá estos valores para adaptar la web sin tocar el resto del código.

export const STORE = {
  name: 'Bynez',
  shortName: 'Bynez',
  tagline: 'Tienda multimarca de ropa urbana',
  country: 'Uruguay',
  // Número de WhatsApp con código de país y sin "+" ni espacios. Ej: 59899123456
  // Si queda vacío, WhatsApp abre el mensaje para elegir el contacto.
  // Se edita en /ajustes.js
  whatsapp: (window.BYNEZ_AJUSTES?.whatsapp || '').replace(/\D/g, ''),
  instagram: (window.BYNEZ_AJUSTES?.instagram || '').replace(/^@/, ''),
  address: window.BYNEZ_AJUSTES?.direccionTienda || '',
  freeShippingFrom: Number(window.BYNEZ_AJUSTES?.envioGratisDesde) || 0,
  delivery: window.BYNEZ_AJUSTES?.entrega || [
    { id: 'retiro', nombre: 'Retiro en tienda', detalle: 'Sin costo.', costo: 0, pideDireccion: false },
  ],
  locale: 'es-UY',
  currency: 'UYU',
};

export const CATEGORIES = [
  { id: 'remeras', label: 'Remeras' },
  { id: 'musculosas', label: 'Musculosas' },
  { id: 'camisas', label: 'Camisas y chalecos' },
  { id: 'buzos', label: 'Buzos y camperas' },
  { id: 'jeans', label: 'Jeans' },
  { id: 'pantalones', label: 'Pantalones' },
  { id: 'bermudas', label: 'Bermudas y shorts' },
  { id: 'bano', label: 'Trajes de baño' },
  { id: 'gorras', label: 'Gorras' },
];

export const GENDERS = [
  { id: 'hombre', label: 'Hombre' },
  { id: 'mujer', label: 'Mujer' },
  { id: 'ninos', label: 'Niños' },
];

export const BRANDS = ['Bynez', 'Quiksilver', 'Roxy', 'DC Shoes', 'N+', 'Kristobelga'];

export const PRICE_RANGES = [
  { id: 'r1', label: 'Hasta $1.000', min: 0, max: 999 },
  { id: 'r2', label: '$1.000 – $1.999', min: 1000, max: 1999 },
  { id: 'r3', label: '$2.000 – $2.499', min: 2000, max: 2499 },
  { id: 'r4', label: '$2.500 o más', min: 2500, max: Infinity },
];

// Talles que se ofrecen según el tipo de prenda. Ajustalos a tu stock real.
export function sizesFor(product) {
  if (product.cat === 'gorras') return ['Único'];
  if (product.gender === 'ninos') return ['8', '10', '12', '14', '16'];
  if (product.cat === 'jeans') return ['36', '38', '40', '42', '44', '46'];
  if (product.gender === 'mujer') return ['XS', 'S', 'M', 'L', 'XL'];
  return ['S', 'M', 'L', 'XL', 'XXL'];
}

// Looks de la pasarela: se editan en /looks.js
export const LOOKS = (window.BYNEZ_LOOKS || []).filter((l) => l && l.imagen && Array.isArray(l.piezas));

export const DEPARTAMENTOS = ['Artigas', 'Canelones', 'Cerro Largo', 'Colonia', 'Durazno', 'Flores', 'Florida', 'Lavalleja', 'Maldonado',
  'Paysandú', 'Río Negro', 'Rivera', 'Rocha', 'Salto', 'San José', 'Soriano', 'Tacuarembó', 'Treinta y Tres'];
