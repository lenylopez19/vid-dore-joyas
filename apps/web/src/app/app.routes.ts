import type { ResolveFn, Routes } from '@angular/router';
import { findProduct } from './core/catalog/catalog';
import { CATEGORIES } from './core/catalog/categories';
import { categorySeo, homeSeo, productSeo } from './core/seo';
import { SHOP } from './core/shop';

const productTitle: ResolveFn<string> = (route) => {
  const product = findProduct(route.paramMap.get('slug') ?? '');
  return product ? productSeo(product).title : `Producto · ${SHOP.name}`;
};

export const routes: Routes = [
  {
    // Portada: destacados, populares y el catálogo completo.
    path: '',
    pathMatch: 'full',
    title: homeSeo().title,
    loadComponent: () => import('./pages/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'producto/:slug',
    title: productTitle,
    loadComponent: () => import('./pages/product/product-page').then((m) => m.ProductPage),
  },
  // Una pantalla por sección del catálogo: /brazaletes, /colecciones/enredadera…
  // Salen del catálogo (`CATEGORIES`), así que un diseño nuevo trae la suya.
  ...CATEGORIES.map((category) => ({
    path: category.path,
    title: categorySeo(category).title,
    data: { category },
    loadComponent: () => import('./pages/category/category-page').then((m) => m.CategoryPage),
  })),
  { path: '**', redirectTo: '' },
];
