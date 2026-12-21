# Bynez — Pasarela

Tienda online estática con estilo de pasarela: diez looks sobre fondos de color, con un panel para comprar cada look. Además tiene la colección completa con filtros, la ficha de cada producto, la bolsa con envío y la página de la tienda física.

## Abrir y publicar

- Para verla, hacé doble clic en `index.html`.
- **Vercel**: subí la carpeta y elegí "Other" como framework. No tiene comando de build.
- Las fotos de productos están en `fotos-01` a `fotos-16`, con menos de 100 archivos por carpeta. Son las mismas carpetas de la otra web.

## Lo que vas a editar (todo en la carpeta principal)

- **`ajustes.js`**: WhatsApp, dirección de la tienda, costos y días de envío, y el monto para envío gratis.
- **`productos.js`**: el catálogo y los precios. Con `"price": null` el producto muestra "Consultar precio".
- **`looks.js`**: los looks de la pasarela. En cada uno podés cambiar:
  - la foto (carpeta `looks`),
  - la palabra gigante de fondo,
  - el color de fondo,
  - las prendas que lo forman y dónde va cada punto sobre la foto (`x` e `y` en %).

Guardás el archivo, lo subís y recargás la página.

## Fotos de la pasarela

Las fotos de `looks/` son recortes sin fondo, en formato `.webp` transparente. Cada una tiene dos tamaños: `look-01.webp` y `look-01-s.webp`, que es la miniatura. Para sumar un look nuevo, agregá su foto recortada con ese mismo formato y una entrada en `looks.js`.

## Código (avanzado)

El código fuente está en `js/`. La página usa `js/tienda.min.js`, que se genera con:

```bash
npx esbuild js/app.js --bundle --format=iife --minify --outfile=js/tienda.min.js
```
