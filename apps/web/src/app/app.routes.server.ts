import { RenderMode, type ServerRoute } from '@angular/ssr';
import { PRODUCTS } from './core/catalog/catalog';

/**
 * Qué se guarda ya pintado al compilar: todo. La tienda es estática, así que
 * cada pantalla se genera una vez y se publica como un HTML, sin servidor.
 * Las fichas salen del catálogo: una por producto.
 */
export const serverRoutes: ServerRoute[] = [
  {
    path: 'producto/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => PRODUCTS.map((product) => ({ slug: product.slug })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
