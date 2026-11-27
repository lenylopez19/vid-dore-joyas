/**
 * Los tamaños de cada foto.
 *
 * Las fotos del catálogo son de 896 × 1200, pero casi nunca se ven así: la
 * miniatura del pedido mide 56 px y la tarjeta del catálogo unos 220. De cada
 * foto salen cuatro anchos, en AVIF (un tercio menos que WebP) y en WebP de
 * respaldo, con `python scripts/build-images.py`. Aquí se arman los `srcset`
 * para que el navegador se lleve solo el que necesita.
 *
 * El ancho mayor en WebP es la propia foto original, así que no se repite.
 */

/** Anchos disponibles, en píxeles. */
export const PHOTO_WIDTHS = [224, 448, 640, 896] as const;

/** El ancho de la foto original, la que viven en `images` y `cardImage`. */
export const PHOTO_WIDTH = 896;
export const PHOTO_HEIGHT = 1200;

/**
 * `srcset` de una foto del catálogo en un formato.
 * `photoSrcSet('products/brazalete-zafiro-1.webp', 'avif')` →
 * `'products/brazalete-zafiro-1-224.avif 224w, …, products/brazalete-zafiro-1-896.avif 896w'`
 */
export function photoSrcSet(src: string, format: 'avif' | 'webp'): string {
  const base = src.replace(/\.webp$/, '');
  return PHOTO_WIDTHS.map((width) =>
    format === 'webp' && width === PHOTO_WIDTH
      ? `${src} ${width}w`
      : `${base}-${width}.${format} ${width}w`,
  ).join(', ');
}
