/**
 * Lo que dicen quienes ya pidieron. Van aquí, en `core/`, porque se usan en
 * tres sitios: la tarjeta del catálogo, la ficha del producto y los datos
 * estructurados que leen Google y los asistentes de IA (`seo.ts`).
 *
 * Reglas, y no son de estilo:
 *   - Solo se publica lo que alguien escribió de verdad, con su permiso. Se
 *     corrigen tildes, nada más.
 *   - Cada opinión lleva fecha: una reseña sin fecha no vale nada.
 *   - Con menos de `MIN_REVIEWS` no se muestra nota. Una media de una sola
 *     opinión no es una media, y «5.0 · 1 opinión» vende menos que callarse.
 *   - Nunca se inventan ni se compran. El sitio no es donde se presumen
 *     estrellas: eso es el perfil de Google Business.
 */
import { type Product } from './catalog/catalog';

export interface Review {
  /** El producto que pidieron: `slug` de `PRODUCTS`. */
  slug: string;
  /** Nombre de pila, como aceptó que se publicara. */
  name: string;
  /** Sector o ciudad: «Jardines», «Santo Domingo». */
  place: string;
  /** El día que la escribió: '2026-10-28'. */
  date: string;
  rating: 1 | 2 | 3 | 4 | 5;
  /** Lo que escribió, tal cual. */
  text: string;
  /**
   * DE EJEMPLO: solo las inventadas que vienen con la plantilla, para ver la
   * pantalla mientras no hay reales. Bórralas; `pnpm test` falla si siguen
   * aquí cuando `SHOP.site` ya no es el dominio de ejemplo.
   */
  example?: true;
}

/** Desde cuántas opiniones se muestra la nota de un producto. */
export const MIN_REVIEWS = 3;

/**
 * Las opiniones, en cualquier orden: se ordenan solas por fecha.
 *
 * Todavía no hay ninguna: la tienda es nueva. Se recogen por WhatsApp a los
 * pocos días de la entrega, pidiendo permiso para publicarlas con el nombre
 * de pila. Mientras un color tenga menos de `MIN_REVIEWS`, no muestra nota.
 *
 *   {
 *     slug: 'brazalete-zafiro',
 *     name: 'Lorena',
 *     place: 'Jardines',
 *     date: '2026-12-03',
 *     rating: 5,
 *     text: 'Lo que escribió, tal cual.',
 *   },
 */
export const REVIEWS: readonly Review[] = [];

/** La nota de un producto: la media y cuántas opiniones la sostienen. */
export interface Rating {
  /** Media de 1 a 5, con un decimal: 4.8. */
  average: number;
  count: number;
}

/** Las opiniones de un producto, de la más nueva a la más vieja. */
export function productReviews(product: Product): readonly Review[] {
  // `filter` ya devuelve una lista nueva: ordenarla no toca REVIEWS.
  return REVIEWS.filter((review) => review.slug === product.slug).sort((a, b) =>
    b.date.localeCompare(a.date),
  );
}

/** La nota de un producto, o `null` si todavía no hay opiniones suficientes. */
export function productRating(product: Product): Rating | null {
  const reviews = productReviews(product);
  if (reviews.length < MIN_REVIEWS) return null;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length };
}

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** La fecha como se lee bajo la opinión: «octubre de 2026». */
export function reviewDate(review: Review): string {
  const [year, month] = review.date.split('-');
  return `${MONTHS[Number(month) - 1]} de ${year}`;
}

/** «4.8 · 12 opiniones», para quien no ve las estrellas. */
export function ratingLabel(rating: Rating): string {
  return `${rating.average} de 5, ${rating.count} ${rating.count === 1 ? 'opinión' : 'opiniones'}`;
}
