/**
 * Cómo se presenta cada pantalla fuera de la tienda: en Google y en la vista
 * previa de WhatsApp.
 *
 * Aquí se arma el texto (título y descripción), la dirección canónica, la foto
 * para compartir y los datos estructurados de schema.org. Todo sale del
 * catálogo y de `shop.ts`: las páginas solo dicen qué pantalla son.
 *
 * Como las pantallas se guardan ya pintadas al compilar, esto queda escrito en
 * el HTML y el buscador lo ve sin ejecutar nada.
 */
import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, type MetaDefinition, Title } from '@angular/platform-browser';
import { type Category } from './catalog/categories';
import {
  catalogPriceRange,
  COLLECTION_LABEL,
  KIND_LABEL,
  lowerFirst,
  PRODUCTS,
  type Product,
} from './catalog/catalog';
import { FAQ } from './faq';
import { formatDop } from './money';
import { productRating, productReviews } from './reviews';
import { SHOP } from './shop';
import { contactLink } from './whatsapp';

/** Lo que necesita una pantalla para presentarse afuera. */
export interface PageSeo {
  title: string;
  /** Una o dos frases: es lo que se lee bajo el título en Google. */
  description: string;
  /** Ruta dentro del sitio, empezando por barra: '/', '/producto/brazalete-zafiro'. */
  path: string;
  /** Foto cuadrada de la vista previa (`scripts/build-images.py`). */
  image: string;
  imageAlt: string;
  type: 'website' | 'product';
  /** Datos estructurados de schema.org. */
  data: readonly Record<string, unknown>[];
}

/** Lado de la foto de la vista previa, en píxeles. */
const SHARE_SIZE = 1200;

/** Dirección completa de una ruta de la tienda. */
export function siteUrl(path: string): string {
  return `${SHOP.site}${path}`;
}

/** Dirección completa de un archivo de `public/`. */
function assetUrl(src: string): string {
  return `${SHOP.site}/${src.replace(/^\//, '')}`;
}

/** La foto cuadrada que se ve al compartir el producto. */
function shareImage(product: Product): string {
  return `products/${product.slug}-share.jpg`;
}

function productPath(product: Product): string {
  return `/producto/${product.slug}`;
}

/** Enumera en español: "1, 2 o 3". */
function listWithOr(values: readonly (string | number)[]): string {
  if (values.length < 2) return String(values[0] ?? '');
  return `${values.slice(0, -1).join(', ')} o ${values[values.length - 1]}`;
}

function prices(product: Product): { low: number; high: number } {
  const all = product.packs.map((pack) => pack.price);
  return { low: Math.min(...all), high: Math.max(...all) };
}

/** Lo que cuesta pedir, de un brazalete al pack mayor: "RD$1,450–RD$3,600". */
function catalogPriceRangeText(): string {
  const { low, high } = catalogPriceRange();
  return `${formatDop(low)}–${formatDop(high)}`;
}

/**
 * La nota del brazalete, o `null` mientras no tenga opiniones suficientes. Nunca
 * se publica una media sin las opiniones que la sostienen debajo.
 */
function ratingData(product: Product): Record<string, unknown> | null {
  const rating = productRating(product);
  if (!rating) return null;
  return {
    '@type': 'AggregateRating',
    ratingValue: rating.average,
    reviewCount: rating.count,
    bestRating: 5,
    worstRating: 1,
  };
}

/** Las opiniones del brazalete, tal como se leen en su ficha. */
function reviewsData(product: Product): readonly Record<string, unknown>[] {
  return productReviews(product).map((review) => ({
    '@type': 'Review',
    author: { '@type': 'Person', name: review.name },
    datePublished: review.date,
    reviewBody: review.text,
    reviewRating: {
      '@type': 'Rating',
      ratingValue: review.rating,
      bestRating: 5,
      worstRating: 1,
    },
  }));
}

/** Hasta dónde se envía: todo el país. Es lo que Google muestra como cobertura. */
function areaServedData(): readonly Record<string, unknown>[] {
  return [{ '@type': 'Country', name: SHOP.country }];
}

/** La tienda, una sola vez: el resto de los datos la señalan con este id. */
const SHOP_ID = siteUrl('/#tienda');

function shopData(): Record<string, unknown> {
  return {
    '@type': 'JewelryStore',
    '@id': SHOP_ID,
    name: SHOP.name,
    description: `${SHOP.tagline}. ${SHOP.deliveryDetail}`,
    url: SHOP.site,
    image: assetUrl(shareImage(PRODUCTS[0])),
    telephone: `+${SHOP.whatsapp}`,
    openingHours: SHOP.hoursSchema,
    paymentAccepted: SHOP.payment,
    currenciesAccepted: 'DOP',
    priceRange: catalogPriceRangeText(),
    slogan: SHOP.tagline,
    knowsLanguage: 'es-DO',
    areaServed: areaServedData(),
    // Por dónde se pide: el pedido se cierra por WhatsApp, no en la web.
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Pedidos por WhatsApp',
      telephone: `+${SHOP.whatsapp}`,
      url: contactLink(),
      availableLanguage: ['es', 'Spanish'],
    },
    potentialAction: {
      '@type': 'OrderAction',
      name: 'Pedir por WhatsApp',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: contactLink(),
        actionPlatform: [
          'https://schema.org/DesktopWebPlatform',
          'https://schema.org/MobileWebPlatform',
        ],
      },
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: SHOP.cityFull,
      addressRegion: SHOP.region,
      addressCountry: 'DO',
    },
  };
}

/** Migas: Inicio › dónde se está. */
function breadcrumbData(name: string, path: string): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl('/') },
      { '@type': 'ListItem', position: 2, name, item: siteUrl(path) },
    ],
  };
}

/** Una lista de productos, con su enlace y su foto. */
function itemListData(name: string, products: readonly Product[]): Record<string, unknown> {
  return {
    '@type': 'ItemList',
    name,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: siteUrl(productPath(product)),
      image: assetUrl(product.cardImage),
    })),
  };
}

function productData(product: Product): Record<string, unknown> {
  const { low, high } = prices(product);
  const rating = ratingData(product);
  return {
    ...(rating ? { aggregateRating: rating, review: reviewsData(product) } : {}),
    '@type': 'Product',
    '@id': siteUrl(`${productPath(product)}#producto`),
    name: product.name,
    description: `${product.mood}. ${product.description}`,
    image: product.images.map((image) => assetUrl(image.src)),
    category: KIND_LABEL[product.kind].one,
    // Como también se busca: el nombre dice «brazalete», mucha gente escribe «pulsera».
    alternateName: product.name.replace(KIND_LABEL[product.kind].one, 'Pulsera'),
    brand: { '@type': 'Brand', name: SHOP.name },
    sku: product.slug,
    itemCondition: 'https://schema.org/NewCondition',
    inLanguage: 'es-DO',
    color: product.color,
    material: `${product.material}, ${lowerFirst(product.finish)}, ${lowerFirst(product.stones)}`,
    // Cómo es y para qué se regala: lo que alguien escribe al buscar.
    keywords: [
      KIND_LABEL[product.kind].one,
      ...product.collections.map((collection) => COLLECTION_LABEL[collection]),
      product.color,
      product.material,
      product.finish,
      'Hipoalergénica',
      'Pulsera',
      `Pulsera ${product.color.toLowerCase()}`,
      ...product.occasions,
      `Brazaletes en ${SHOP.country}`,
    ].join(', '),
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Color', value: product.color },
      { '@type': 'PropertyValue', name: 'Material', value: product.material },
      { '@type': 'PropertyValue', name: 'Acabado', value: product.finish },
      { '@type': 'PropertyValue', name: 'Piedras', value: product.stones },
      { '@type': 'PropertyValue', name: 'Cierre', value: product.clasp },
      { '@type': 'PropertyValue', name: 'Cómo llevarlo', value: product.styling },
      { '@type': 'PropertyValue', name: 'Brazaletes por pedido', value: listWithOr(product.packs.map((pack) => pack.units)) },
      { '@type': 'PropertyValue', name: 'Detalles', value: product.details.join(', ') },
    ],
    offers: {
      '@type': 'AggregateOffer',
      url: siteUrl(productPath(product)),
      priceCurrency: 'DOP',
      lowPrice: low,
      highPrice: high,
      offerCount: product.packs.length,
      availability: 'https://schema.org/InStock',
      seller: { '@id': SHOP_ID },
      areaServed: areaServedData(),
      // Un precio por pack: así no hay que adivinar qué cuesta llevar dos o tres.
      offers: product.packs.map((pack) => ({
        '@type': 'Offer',
        name: `${product.name} · ${pack.label}`,
        sku: `${product.slug}-${pack.id}`,
        url: siteUrl(productPath(product)),
        priceCurrency: 'DOP',
        price: pack.price,
        availability: 'https://schema.org/InStock',
        seller: { '@id': SHOP_ID },
      })),
    },
  };
}

/**
 * El catálogo como oferta de la tienda: cada brazalete con su enlace, su foto
 * y su precio más bajo. Va solo en la portada, que es la pantalla que alguien
 * (o un asistente de IA) lee primero para saber qué vendemos y a cuánto.
 */
function offerCatalogData(): Record<string, unknown> {
  return {
    '@type': 'OfferCatalog',
    name: `Brazaletes de ${SHOP.name}`,
    numberOfItems: PRODUCTS.length,
    itemListElement: PRODUCTS.map((product) => ({
      '@type': 'Offer',
      url: siteUrl(productPath(product)),
      priceCurrency: 'DOP',
      price: prices(product).low,
      availability: 'https://schema.org/InStock',
      itemOffered: {
        '@id': siteUrl(`${productPath(product)}#producto`),
        '@type': 'Product',
        ...(ratingData(product) ? { aggregateRating: ratingData(product) } : {}),
        name: product.name,
        description: product.description,
        image: assetUrl(product.cardImage),
        url: siteUrl(productPath(product)),
      },
    })),
  };
}

/**
 * Las preguntas frecuentes, tal como se leen en la portada. Es la parte que
 * un asistente de IA puede citar palabra por palabra cuando le preguntan
 * dónde comprar un brazalete, cuánto cuesta el envío o cómo se paga.
 */
function faqData(): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': siteUrl('/#preguntas'),
    inLanguage: 'es-DO',
    mainEntity: FAQ.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

/** La portada: la tienda, el sitio y la lista de productos. */
export function homeSeo(): PageSeo {
  return {
    title: `${SHOP.name} · ${SHOP.tagline}`,
    description: `Brazaletes y pulseras de acero inoxidable con baño de oro 18K y cristales, desde ${formatDop(catalogPriceRange().low)}. No se oxidan. Envío a todo el país, pagas al recibir.`,
    path: '/',
    image: shareImage(PRODUCTS[0]),
    imageAlt: `Brazaletes de ${SHOP.name}`,
    type: 'website',
    data: [
      { ...shopData(), hasOfferCatalog: offerCatalogData() },
      {
        '@type': 'WebSite',
        '@id': siteUrl('/#sitio'),
        name: SHOP.name,
        url: SHOP.site,
        inLanguage: 'es-DO',
        publisher: { '@id': SHOP_ID },
      },
      itemListData(`Catálogo de ${SHOP.name}`, PRODUCTS),
      faqData(),
    ],
  };
}

/** La ficha de un producto. */
export function productSeo(product: Product): PageSeo {
  const { low } = prices(product);
  return {
    title: `${product.name} · ${SHOP.name}`,
    description: `${product.name}: pulsera de acero con ${lowerFirst(product.finish)} y cristales en ${product.color.toLowerCase()}, desde ${formatDop(low)}. No se oxida. Envío a todo el país.`,
    path: productPath(product),
    image: shareImage(product),
    imageAlt: product.images[0].alt,
    type: 'product',
    data: [
      shopData(),
      productData(product),
      breadcrumbData(product.name, productPath(product)),
    ],
  };
}

/** Una sección del catálogo: los brazaletes, un diseño… */
export function categorySeo(category: Category): PageSeo {
  const [first] = category.products;
  const low = Math.min(...category.products.flatMap((product) => prices(product).low));
  const count = category.products.length;
  const what = count === 1 ? 'opción' : 'opciones';
  const path = `/${category.path}`;
  return {
    title: `${category.heading} · ${SHOP.name}`,
    description: `${category.name}: ${count} ${what} desde ${formatDop(low)}. Envío a toda ${SHOP.country} y pagas al recibir. Pide por WhatsApp.`,
    path,
    image: shareImage(first),
    imageAlt: first.images[0].alt,
    type: 'website',
    data: [
      shopData(),
      {
        '@type': 'CollectionPage',
        '@id': siteUrl(path),
        name: category.heading,
        description: category.intro,
        url: siteUrl(path),
        isPartOf: { '@id': siteUrl('/#sitio') },
        mainEntity: itemListData(category.heading, category.products),
      },
      breadcrumbData(category.name, path),
    ],
  };
}

/**
 * Escribe en el `<head>` lo que dice `PageSeo`. Al compilar queda dentro del
 * HTML de cada pantalla; al navegar se reescribe.
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly doc = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);

  apply(page: PageSeo): void {
    const url = siteUrl(page.path);
    const image = assetUrl(page.image);

    this.title.setTitle(page.title);
    const tags: MetaDefinition[] = [
      { name: 'description', content: page.description },
      { property: 'og:type', content: page.type },
      { property: 'og:site_name', content: SHOP.name },
      { property: 'og:locale', content: SHOP.locale },
      { property: 'og:title', content: page.title },
      { property: 'og:description', content: page.description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: String(SHARE_SIZE) },
      { property: 'og:image:height', content: String(SHARE_SIZE) },
      { property: 'og:image:alt', content: page.imageAlt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: page.title },
      { name: 'twitter:description', content: page.description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: page.imageAlt },
    ];
    for (const tag of tags) this.meta.updateTag(tag);

    this.link('canonical', url);
    this.structuredData(page.data);
  }

  /** Un `<link>` por relación, que se reescribe al cambiar de pantalla. */
  private link(rel: string, href: string): void {
    const head = this.doc.head;
    const link = head.querySelector(`link[rel="${rel}"]`) ?? head.appendChild(this.doc.createElement('link'));
    link.setAttribute('rel', rel);
    link.setAttribute('href', href);
  }

  private structuredData(data: readonly Record<string, unknown>[]): void {
    const head = this.doc.head;
    const type = 'application/ld+json';
    const script =
      head.querySelector(`script[type="${type}"]`) ?? head.appendChild(this.doc.createElement('script'));
    script.setAttribute('type', type);
    // Con el `<` escapado ningún texto del catálogo puede cerrar el script.
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(
      /</g,
      '\\u003c',
    );
  }
}
