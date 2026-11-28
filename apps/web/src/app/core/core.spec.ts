import { describe, expect, it } from 'vitest';
import {
  catalogPriceRange,
  defaultPack,
  discountPercent,
  findPack,
  findProduct,
  HIGHLIGHTS,
  offerLabel,
  PRODUCTS,
  regularPriceLabel,
  savings,
  type CollectionId,
  type Product,
} from './catalog/catalog';
import {
  CATEGORIES,
  COLLECTION_PATH,
  findCategory,
  productCategories,
} from './catalog/categories';
import { FAQ } from './faq';
import { formatDop } from './money';
import {
  MIN_REVIEWS,
  productRating,
  productReviews,
  REVIEWS,
  reviewDate,
  type Review,
} from './reviews';
import { categorySeo, homeSeo, productSeo } from './seo';
import { SHOP } from './shop';
import { CLOSING, MANIFESTO, MODEL, MOMENTS, MOTION, MOTION_CLIPS, SEALS, VERSUS } from './story';
import { orderMessage, toOrderItem, whatsappLink } from './whatsapp';

const [first] = PRODUCTS;

describe('Catálogo', () => {
  it('cada producto tiene slug único, fotos y un pack por defecto que existe', () => {
    expect(new Set(PRODUCTS.map((product) => product.slug)).size).toBe(PRODUCTS.length);
    for (const product of PRODUCTS) {
      expect(product.images.length).toBeGreaterThan(0);
      expect(findPack(product, product.defaultPackId)).toBeDefined();
      expect(product.packs.every((pack) => pack.price > 0)).toBe(true);
    }
  });

  it('el clip de un color lleva su video y su foto de portada', () => {
    for (const product of PRODUCTS) {
      if (!product.video) continue;
      expect(product.video.src).toBe(`videos/${product.slug}.mp4`);
      expect(product.video.poster).toBe(`videos/${product.slug}-poster.webp`);
    }
  });

  it('el modelo 3D de un color lleva sus piedras: de uno a tres colores, de 0 a 1', () => {
    for (const product of PRODUCTS) {
      if (!product.model) continue;
      const { gems, poster } = product.model;
      // La imagen fija desde la que arranca el giro.
      expect(poster).toBe(`products/${product.slug}-model.webp`);
      // Y la que abraza el extremo del widget de pedido.
      expect(product.model.worn).toBe(`products/${product.slug}-worn.webp`);
      expect(gems.length).toBeGreaterThanOrEqual(1);
      expect(gems.length).toBeLessThanOrEqual(3);
      for (const gem of gems) {
        expect(gem.length).toBe(3);
        expect(gem.every((channel) => channel >= 0 && channel <= 1)).toBe(true);
      }
    }
  });

  it('llevar más brazaletes nunca sale más caro por unidad', () => {
    for (const product of PRODUCTS) {
      const perUnit = product.packs.map((pack) => pack.price / pack.units);
      expect(perUnit).toEqual([...perUnit].sort((a, b) => b - a));
    }
  });

  it('formatea pesos sin decimales', () => {
    expect(formatDop(3400)).toBe('RD$3,400');
  });
});

describe('Ganchos: más pedido y oferta', () => {
  // Un producto de mentira con el descuento en un solo pack: no depende de
  // los precios que tenga hoy el catálogo.
  const one = { id: 'uno', label: '1 brazalete', short: '1 pieza', units: 1, price: 1100 };
  const two = {
    id: 'dos',
    label: '2 brazaletes',
    short: '2 piezas',
    units: 2,
    price: 1900,
    regularPrice: 2200,
  };
  const three = { id: 'tres', label: '3 brazaletes', short: '3 piezas', units: 3, price: 3300 };
  const onSale: Product = { ...first, packs: [one, two, three] };

  it('el pack con descuento dice cuánto se ahorra', () => {
    expect(savings(two)).toBe(300);
    expect(discountPercent(two)).toBe(14);
    expect(regularPriceLabel(two)).toBe('RD$2,200');
    expect(offerLabel(onSale, two)).toBe('Ahorras RD$300');
  });

  it('en otro pack dice cuál conviene, y no tacha ningún precio', () => {
    expect(savings(one)).toBe(0);
    expect(regularPriceLabel(one)).toBeNull();
    expect(offerLabel(onSale, one)).toBe('2 por RD$1,900');
  });

  it('sin descuento no hay distintivo, aunque el precio normal esté mal puesto', () => {
    const plain: Product = {
      ...first,
      packs: [one, two, three].map(({ id, label, short, units, price }) => ({
        id,
        label,
        short,
        units,
        price,
      })),
    };
    expect(offerLabel(plain, plain.packs[0])).toBeNull();
    expect(savings({ ...two, price: 2200, regularPrice: 2200 })).toBe(0);
    expect(savings({ ...two, price: 2200, regularPrice: 1900 })).toBe(0);
  });

  it('en el catálogo, el precio tachado es el de esos brazaletes sueltos', () => {
    for (const product of PRODUCTS) {
      const unit = defaultPack(product).price / defaultPack(product).units;
      for (const pack of product.packs) {
        if (pack.regularPrice === undefined) continue;
        expect(pack.regularPrice).toBeGreaterThan(pack.price);
        expect(pack.regularPrice).toBe(unit * pack.units);
      }
    }
  });

  it('«Más pedido» distingue: no lo llevan todos los productos', () => {
    const bestSellers = PRODUCTS.filter((product) => product.bestSeller);
    expect(bestSellers.length).toBeLessThan(PRODUCTS.length);
  });

  it('el pedido por WhatsApp cobra el precio del pack', () => {
    expect(toOrderItem(onSale, two, 1).total).toBe(1900);
    expect(toOrderItem(onSale, two, 1).quantity).toBe(2);
    expect(toOrderItem(onSale, two, 2).total).toBe(3800);
  });
});

describe('Pedido por WhatsApp', () => {
  it('el mensaje lleva el brazalete, el color, cuántos son y el total', () => {
    const product = findProduct('brazalete-zafiro')!;
    const pack = findPack(product, 'dos')!;
    const message = orderMessage([toOrderItem(product, pack, 1)]);

    expect(message).toContain(`¡Hola, ${SHOP.name}!`);
    expect(message).toContain(`• 2 × Brazalete Zafiro (azul zafiro): ${formatDop(pack.price)}`);
    expect(message).toContain(`Total: ${formatDop(pack.price)}`);
    expect(message).toContain('combinar colores');
  });

  it('con un solo brazalete no habla de combinar colores', () => {
    const item = toOrderItem(first, defaultPack(first), 1);
    expect(item.quantity).toBe(1);
    expect(orderMessage([item])).not.toContain('combinar');
  });

  it('el enlace abre el chat de la tienda con el texto codificado', () => {
    const link = whatsappLink('Hola, ¿tienen la rosa?\nGracias');
    expect(link.startsWith(`https://wa.me/${SHOP.whatsapp}?text=`)).toBe(true);
    expect(decodeURIComponent(link.split('?text=')[1])).toBe('Hola, ¿tienen la rosa?\nGracias');
    expect(SHOP.whatsapp).toMatch(/^\d{10,15}$/);
  });
});

describe('SEO', () => {
  it('cada pantalla trae título, descripción corta y su ruta', () => {
    const pages = [homeSeo(), ...PRODUCTS.map(productSeo), ...CATEGORIES.map(categorySeo)];
    for (const page of pages) {
      expect(page.title).toContain(SHOP.name);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(page.path.startsWith('/')).toBe(true);
      expect(page.image).toMatch(/^products\/.+-share\.jpg$/);
    }
  });

  it('la ficha describe el producto para Google: precios, fotos y vendedor', () => {
    const product = findProduct('brazalete-zafiro')!;
    const [, data] = productSeo(product).data as Record<string, any>[];
    const prices = product.packs.map((pack) => pack.price);

    expect(data['@type']).toBe('Product');
    expect(data['name']).toBe(product.name);
    expect(data['image']).toHaveLength(product.images.length);
    expect(data['image'][0].startsWith(`${SHOP.site}/`)).toBe(true);
    expect(data['offers']['priceCurrency']).toBe('DOP');
    expect(data['offers']['lowPrice']).toBe(Math.min(...prices));
    expect(data['offers']['highPrice']).toBe(Math.max(...prices));
    expect(data['offers']['url']).toBe(`${SHOP.site}/producto/${product.slug}`);
  });

  it('la portada se presenta como joyería con su catálogo', () => {
    const types = homeSeo().data.map((item) => (item as Record<string, string>)['@type']);
    expect(types).toEqual(['JewelryStore', 'WebSite', 'ItemList', 'FAQPage']);
  });

  it('la ficha publica el precio de cada pack, no solo el rango', () => {
    for (const product of PRODUCTS) {
      const [, data] = productSeo(product).data as Record<string, any>[];
      const offers = data['offers']['offers'] as Record<string, any>[];

      expect(offers).toHaveLength(product.packs.length);
      expect(offers.map((offer) => offer['price'])).toEqual(product.packs.map((pack) => pack.price));
      expect(new Set(offers.map((offer) => offer['sku'])).size).toBe(product.packs.length);
      expect(offers.every((offer) => offer['priceCurrency'] === 'DOP')).toBe(true);
      expect(data['sku']).toBe(product.slug);
      expect(data['color']).toBe(product.color);
      expect(data['material']).toContain(product.material);
      expect(data['keywords']).toContain(SHOP.country);
    }
  });

  it('la tienda dice cuánto cuesta pedir, cómo se pide y qué vende', () => {
    const [shop] = homeSeo().data as Record<string, any>[];
    const { low, high } = catalogPriceRange();

    expect(shop['priceRange']).toBe(`${formatDop(low)}–${formatDop(high)}`);
    expect(shop['contactPoint']['url']).toContain(SHOP.whatsapp);
    expect(shop['potentialAction']['@type']).toBe('OrderAction');
    expect(shop['hasOfferCatalog']['itemListElement']).toHaveLength(PRODUCTS.length);
    expect(shop['knowsLanguage']).toBe('es-DO');
    expect(shop['areaServed']).toEqual([{ '@type': 'Country', name: SHOP.country }]);
  });

  // Las preguntas se escriben una vez en core/faq.ts: la portada las muestra
  // y los datos estructurados las repiten para quien no lee la pantalla.
  it('las preguntas frecuentes salen enteras en los datos estructurados', () => {
    const faq = (homeSeo().data as Record<string, any>[]).find(
      (item) => item['@type'] === 'FAQPage',
    )!;

    expect(FAQ.length).toBeGreaterThanOrEqual(5);
    expect(faq['mainEntity']).toHaveLength(FAQ.length);
    for (const [index, item] of FAQ.entries()) {
      expect(item.question.endsWith('?')).toBe(true);
      expect(item.answer.length).toBeGreaterThan(40);
      expect(faq['mainEntity'][index]['name']).toBe(item.question);
      expect(faq['mainEntity'][index]['acceptedAnswer']['text']).toBe(item.answer);
    }
  });

  it('las preguntas dicen dónde comprar, cuánto cuesta y hasta dónde llega', () => {
    const text = FAQ.map((item) => `${item.question} ${item.answer}`).join(' ');

    expect(text).toContain(SHOP.country);
    expect(text).toContain(SHOP.name);
    expect(text).toContain('WhatsApp');
    expect(text).toContain(formatDop(catalogPriceRange().low));
    expect(text).toContain(SHOP.hours);
  });
});

describe('Lo que se dice del brazalete', () => {
  // La voz de la tienda no puede prometer lo que la ficha del fabricante no
  // dice: ni oro macizo, ni cifras de clientas, ni garantías sin política.
  const said = [
    MANIFESTO.heading,
    MANIFESTO.text,
    VERSUS.heading,
    VERSUS.intro,
    CLOSING.heading,
    CLOSING.text,
    MOTION.heading,
    MOTION.text,
    MOTION.note,
    MOTION.notes,
    ...MOTION_CLIPS.map((clip) => clip.label),
    ...SEALS.flatMap((seal) => [seal.title, seal.text]),
    ...VERSUS.rows.flatMap((row) => [row.topic, row.theirs, row.ours]),
    ...MOMENTS.flatMap((moment) => [moment.title, moment.text]),
    ...HIGHLIGHTS.flatMap((highlight) => [highlight.title, highlight.text]),
    ...PRODUCTS.flatMap((product) => [product.mood, product.description, product.styling]),
    ...FAQ.map((item) => item.answer),
  ].join(' ');

  it('cada color tiene su frase, su descripción y cómo llevarla', () => {
    for (const product of PRODUCTS) {
      expect(product.mood.length).toBeGreaterThan(10);
      expect(product.description.length).toBeGreaterThan(80);
      expect(product.styling.length).toBeGreaterThan(40);
      expect(product.material).toBe('Acero inoxidable');
      expect(product.finish).toBe('Baño de oro 18K');
    }
    expect(new Set(PRODUCTS.map((product) => product.mood)).size).toBe(PRODUCTS.length);
  });

  it('dice de qué está hecha, con las palabras de la ficha', () => {
    expect(said).toContain('acero inoxidable');
    expect(said).toContain('oro 18K');
    expect(said).toContain('No es oro macizo');
  });

  it('el clip se presenta como lo que es: una animación, no una grabación', () => {
    expect(MOTION.note).toMatch(/animación/i);
    expect(`${MOTION.heading} ${MOTION.text} ${MOTION.note}`).not.toMatch(/video real|sin filtros|grabad/i);
  });

  it('cada video de «Míralo en movimiento» trae su portada, lo que dice y a dónde lleva', () => {
    // El clip de cada color que lo tiene, y además los videos de redes.
    const withClip = PRODUCTS.filter((product) => product.video).map((product) => product.slug);
    expect(MOTION_CLIPS.slice(0, withClip.length).map((clip) => clip.id)).toEqual(withClip);
    expect(new Set(MOTION_CLIPS.map((clip) => clip.id)).size).toBe(MOTION_CLIPS.length);
    for (const clip of MOTION_CLIPS) {
      expect(clip.src).toMatch(/^videos\/[a-z0-9-]+\.mp4$/);
      expect(clip.poster).toBe(clip.src.replace(/\.mp4$/, '-poster.webp'));
      expect(clip.label.length).toBeGreaterThan(10);
      expect(clip.cta.length).toBeGreaterThan(3);
      if (clip.slug) expect(findProduct(clip.slug)).toBeDefined();
    }
    expect(MOTION.notes).toMatch(/animaci/i);
  });

  it('el video de los colores dice cuántos colores hay de verdad', () => {
    // El número va pintado dentro del video: si cambia el catálogo, se rehace
    // el video (`FOTOS.md`) y después lo que dice aquí.
    const colors = MOTION_CLIPS.find((clip) => clip.id === 'reel-colores');
    if (colors) expect(colors.label).toContain(`«${PRODUCTS.length} colores.`);
  });

  it('el modelo 3D se llama por su nombre, y la foto es la foto', () => {
    expect(MODEL.model).toMatch(/modelo 3d/i);
    expect(MODEL.model).not.toMatch(/foto|video/i);
    expect(MODEL.photo).toMatch(/foto/i);
  });

  it('no inventa cifras, urgencias ni garantías', () => {
    expect(said).not.toMatch(/\d+\s?%/);
    expect(said).not.toMatch(/garant[ií]a|reembolso|devoluci[oó]n/i);
    expect(said).not.toMatch(/últimas unidades|quedan \d|solo por hoy|se agota/i);
    expect(said).not.toMatch(/piedras? preciosas? (reales|aut[eé]nticas)|oro s[oó]lido/i);
  });
});

describe('Opiniones', () => {
  it('cada opinión es de un producto que existe, con nota, fecha y texto', () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const review of REVIEWS) {
      expect(findProduct(review.slug)).toBeDefined();
      expect(review.rating).toBeGreaterThanOrEqual(1);
      expect(review.rating).toBeLessThanOrEqual(5);
      expect(review.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(review.date <= today).toBe(true);
      expect(review.name.length).toBeGreaterThan(1);
      expect(review.text.length).toBeGreaterThan(30);
    }
  });

  it('las de un brazalete son suyas y van de la más nueva a la más vieja', () => {
    for (const product of PRODUCTS) {
      const reviews = productReviews(product);
      const dates = reviews.map((review) => review.date);

      expect(reviews.every((review) => review.slug === product.slug)).toBe(true);
      expect(dates).toEqual([...dates].sort().reverse());
    }
  });

  // Una media de una sola opinión no es una media: hasta MIN_REVIEWS no se
  // muestra nota, ni en pantalla ni en los datos estructurados.
  it('la nota es la media de sus opiniones y no sale con menos de tres', () => {
    for (const product of PRODUCTS) {
      const reviews = productReviews(product);
      const rating = productRating(product);

      if (reviews.length < MIN_REVIEWS) {
        expect(rating).toBeNull();
        continue;
      }
      const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
      expect(rating!.count).toBe(reviews.length);
      expect(rating!.average).toBe(Math.round(average * 10) / 10);
      expect(rating!.average).toBeLessThanOrEqual(5);
    }
  });

  it('la ficha publica la media junto a las opiniones que la sostienen', () => {
    for (const product of PRODUCTS) {
      const [, data] = productSeo(product).data as Record<string, any>[];
      const rating = productRating(product);
      const reviews = productReviews(product);

      if (!rating) {
        expect(data['aggregateRating']).toBeUndefined();
        expect(data['review']).toBeUndefined();
        continue;
      }
      expect(data['aggregateRating']['ratingValue']).toBe(rating.average);
      expect(data['aggregateRating']['reviewCount']).toBe(rating.count);
      expect(data['review']).toHaveLength(rating.count);
      expect(data['review'][0]['author']['name']).toBe(reviews[0].name);
      expect(data['review'][0]['reviewBody']).toBe(reviews[0].text);
      expect(data['review'][0]['datePublished']).toBe(reviews[0].date);
    }
  });

  it('la fecha se lee en español', () => {
    const review: Review = {
      slug: first.slug,
      name: 'Lorena',
      place: 'Jardines',
      date: '2026-10-28',
      rating: 5,
      text: 'Una opinión de prueba: no sale en la tienda.',
    };
    expect(reviewDate(review)).toBe('octubre de 2026');
  });
});

// Las secciones salen del catálogo, así que las pruebas recorren las que haya:
// hoy todas son brazaletes del mismo diseño y no hay ninguna (sería la portada
// con otro nombre); en cuanto entre otro diseño, estas pruebas lo cubren solas.
describe('Secciones del catálogo', () => {
  it('cada sección tiene ruta propia, productos, y ninguna repite el catálogo entero', () => {
    const paths = CATEGORIES.map((category) => category.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const category of CATEGORIES) {
      expect(category.products.length).toBeGreaterThan(0);
      expect(category.products.length).toBeLessThan(PRODUCTS.length);
      expect(findCategory(category.path)).toBe(category);
      expect(productCategories(category.products[0])).toContain(category);
    }
  });

  it('la sección de un diseño lleva solo productos de ese diseño', () => {
    const prefix = `${COLLECTION_PATH}/`;
    for (const category of CATEGORIES) {
      if (!category.path.startsWith(prefix)) continue;
      const collection = category.path.slice(prefix.length) as CollectionId;
      expect(category.products.every((product) => product.collections.includes(collection))).toBe(
        true,
      );
    }
  });

  it('su ficha para Google apunta a su ruta y lista sus productos', () => {
    for (const category of CATEGORIES) {
      const page = categorySeo(category);
      const [, collection] = page.data as Record<string, any>[];

      expect(page.path).toBe(`/${category.path}`);
      expect(collection['@type']).toBe('CollectionPage');
      expect(collection['url']).toBe(`${SHOP.site}/${category.path}`);
      expect(collection['mainEntity']['itemListElement']).toHaveLength(category.products.length);
    }
  });
});
