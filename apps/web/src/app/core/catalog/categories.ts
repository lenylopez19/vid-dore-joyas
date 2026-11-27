/**
 * Las secciones del catálogo que tienen pantalla propia: por tipo
 * (`/brazaletes`) y por diseño (`/colecciones/enredadera`).
 *
 * Salen del propio catálogo, así que agregar un producto con un diseño nuevo
 * crea su pantalla sola: la ruta, el prerender y el sitemap vienen detrás.
 * No se hace pantalla de lo que ya es el catálogo entero (hoy todas son
 * brazaletes del mismo diseño): sería la portada con otro nombre.
 */
import { SHOP } from '../shop';
import {
  availableCollections,
  availableKinds,
  COLLECTION_LABEL,
  KIND_LABEL,
  PRODUCTS,
  type CollectionId,
  type Product,
  type ProductKind,
} from './catalog';

export interface Category {
  /** Ruta dentro del sitio, sin barra al inicio: 'brazaletes', 'colecciones/enredadera'. */
  path: string;
  /** Nombre corto, para los enlaces y las migas: 'Brazaletes', 'Enredadera'. */
  name: string;
  /** Encabezado de la pantalla, y título en el buscador. */
  heading: string;
  /** Un párrafo que presenta la selección. */
  intro: string;
  /** Los productos que entran, en el orden del catálogo. */
  products: readonly Product[];
}

/** Dónde vive la sección de cada diseño. */
export const COLLECTION_PATH = 'colecciones';

function kindCategory(kind: ProductKind): Category {
  const { many, path } = KIND_LABEL[kind];
  return {
    path,
    name: many,
    heading: `${many} de acero con baño de oro 18K en ${SHOP.country}`,
    intro: `Todos nuestros ${many.toLowerCase()}, de acero inoxidable con baño de oro 18K y circonias. Enviamos a todo el país y pagas al recibir: elige tu color y pide por WhatsApp.`,
    products: PRODUCTS.filter((product) => product.kind === kind),
  };
}

function collectionCategory(collection: CollectionId): Category {
  const label = COLLECTION_LABEL[collection];
  return {
    path: `${COLLECTION_PATH}/${collection}`,
    name: label,
    heading: `Brazaletes ${label} en ${SHOP.country}`,
    intro: `El diseño ${label}, en todos sus colores. Enviamos a todo el país y pagas al recibir: elige tu color y pide por WhatsApp.`,
    products: PRODUCTS.filter((product) => product.collections.includes(collection)),
  };
}

/** Las secciones con pantalla propia: primero los tipos, luego los diseños. */
export const CATEGORIES: readonly Category[] = [
  ...availableKinds().map(kindCategory),
  ...availableCollections().map(collectionCategory),
].filter((category) => category.products.length < PRODUCTS.length);

export function findCategory(path: string): Category | undefined {
  return CATEGORIES.find((category) => category.path === path);
}

/** Las secciones en las que aparece un producto, para enlazarlas en su ficha. */
export function productCategories(product: Product): readonly Category[] {
  return CATEGORIES.filter((category) => category.products.includes(product));
}

/** Las demás secciones, para enlazarlas al pie de una pantalla. */
export function otherCategories(category: Category): readonly Category[] {
  return CATEGORIES.filter((other) => other.path !== category.path);
}
