/**
 * Catálogo estático. Mientras no haya API, los productos viven en este
 * archivo: para agregar o cambiar uno, edita PRODUCTS. Las páginas no
 * conocen los datos; solo usan estas funciones.
 */
import { formatDop } from '../money';

export type ProductKind = 'brazalete';

/** El diseño del brazalete. Hoy hay uno; otro modelo trae su sección sola. */
export type CollectionId = 'enredadera';

export interface ProductImage {
  src: string;
  alt: string;
}

/** Un clip corto del brazalete en movimiento: vertical 9:16, sin sonido. */
export interface ProductVideo {
  src: string;
  /** La foto que se ve mientras el video no ha empezado. */
  poster: string;
}

/** Un color en rojo, verde y azul, cada uno de 0 a 1. */
export type GemColor = readonly [number, number, number];

/**
 * El brazalete en tres dimensiones: un modelo dibujado a partir de sus fotos,
 * que gira en la portada. La forma es la del diseño (`ui/model/`); aquí va lo
 * que cambia de un color a otro.
 */
export interface ProductModel {
  /**
   * El color de las piedras del modelo: uno, o dos o tres que se turnan de
   * piedra en piedra. No es un color de la interfaz, es el del brazalete, como
   * el de su foto.
   */
  gems: readonly GemColor[];
  /**
   * La imagen fija del modelo: cuadrada, sin fondo, con el brazalete en la
   * pose en que arranca el giro. Es lo que se ve mientras el modelo llega, y
   * sale del propio modelo con `node scripts/build-model-posters.mjs`.
   */
  poster: string;
  /**
   * El brazalete «puesto»: otra imagen sacada del modelo, de canto y sin la
   * mitad de atrás, que abraza el extremo del widget de pedido como si este
   * lo llevara puesto. Sale del mismo script que `poster`.
   */
  worn: string;
}

/** Cuántos brazaletes se llevan de una vez: uno, o un pack con descuento. */
export interface ProductPack {
  id: string;
  /** Como se lee: "2 brazaletes". */
  label: string;
  /** Lo mismo en corto, para la pastilla del selector: "2 piezas". */
  short: string;
  /** Cuántos brazaletes trae. */
  units: number;
  /** Precio en pesos dominicanos del pack entero: lo que se cobra hoy. */
  price: number;
  /**
   * Solo en los packs con descuento: lo que costarían esos brazaletes comprados
   * uno por uno, que se muestra tachado junto a `price`. Tiene que ser mayor
   * que `price`. Para quitar el descuento, borra este campo.
   */
  regularPrice?: number;
}

/** Los iconos que puede llevar un motivo; cada uno existe en `ui/icon.ts`. */
export type HighlightIcon =
  | 'sparkle'
  | 'gem'
  | 'shield'
  | 'skin'
  | 'feather'
  | 'clasp'
  | 'gift';

/** Un motivo para elegir el brazalete: lo que es y lo que se siente al llevarlo. */
export interface ProductHighlight {
  icon: HighlightIcon;
  /** Lo que es, en dos o tres palabras: "Baño dorado". */
  title: string;
  /** Lo que eso significa para quien lo lleva, en una línea. */
  text: string;
}

export interface Product {
  slug: string;
  name: string;
  kind: ProductKind;
  collections: readonly CollectionId[];
  /** El color de los cristales, como se lee: "Azul zafiro". */
  color: string;
  /** De qué es por dentro: "Acero inoxidable". */
  material: string;
  /** El dorado: "Baño de oro 18K". */
  finish: string;
  /** Qué son las piedras. Son circonias, no gemas: se dice tal cual. */
  stones: string;
  /** Cómo cierra: "Broche de caja". */
  clasp: string;
  /** La frase del color, en grande sobre la descripción: lo que dice de quien lo lleva. */
  mood: string;
  /**
   * Lo primero que se lee en la ficha. Vende la emoción, no la ficha técnica:
   * cómo se ve puesto y qué se siente al llevarlo. Los datos (color, acabado,
   * piedras) ya salen en sus secciones.
   */
  description: string;
  /** Con qué combinarla: una idea concreta para ese color. */
  styling: string;
  /** Por qué elegirlo: brillo, baño de oro, ligero… con su porqué. */
  highlights: readonly ProductHighlight[];
  /**
   * Fotos verticales (3:4). La primera es la principal: el brazalete puesto, un
   * poco por encima del centro, con la parte de abajo fundida a blanco para
   * el widget de pedido (`scripts/compose-photos.py`).
   */
  images: readonly ProductImage[];
  /** Un recorte cerrado sobre el brazalete: tarjeta, burbuja y miniatura. */
  cardImage: string;
  /**
   * El modelo 3D que gira en la portada y en la ficha, delante de la foto, y
   * en la tarjeta del catálogo y la miniatura del pedido. Es un dibujo del
   * brazalete, no una foto, y la tienda lo llama «Modelo 3D». Sin él, en todos
   * esos sitios va la foto.
   */
  model?: ProductModel;
  /**
   * El brazalete en movimiento, si ese color ya tiene clip. Es una animación
   * hecha a partir de su foto (no una grabación), y la ficha lo dice.
   */
  video?: ProductVideo;
  /**
   * Adorno de la ficha: una imagen suelta y recortada sobre nada, que se apoya
   * encima de la página al lado de las listas. Es decoración: no se lee ni se
   * toca. Si el producto no la trae, la ficha no pinta nada.
   */
  decorImage?: string;
  packs: readonly ProductPack[];
  defaultPackId: string;
  /** Cómo es el brazalete, en frases cortas. */
  details: readonly string[];
  occasions: readonly string[];
  care: readonly string[];
  /** Sale en el carrusel de la portada. */
  featured: boolean;
  /**
   * Lleva el distintivo «Más pedido». Es para el color que de verdad más sale:
   * uno, a lo sumo dos. Si lo llevan todos, deja de decir algo.
   */
  bestSeller?: boolean;
}

/** Cómo se llama cada tipo y en qué ruta vive su sección: `/brazaletes`. */
export const KIND_LABEL: Record<ProductKind, { one: string; many: string; path: string }> = {
  brazalete: { one: 'Brazalete', many: 'Brazaletes', path: 'brazaletes' },
};

export const COLLECTION_LABEL: Record<CollectionId, string> = {
  enredadera: 'Enredadera',
};

/**
 * Los precios, ya confirmados.
 * El pack cuesta menos que sus brazaletes sueltos, y `regularPrice` es
 * exactamente eso: el precio de una por la cantidad.
 */
const UNIT_PRICE = 1450;

const PACKS: readonly ProductPack[] = [
  { id: 'uno', label: '1 brazalete', short: '1 pieza', units: 1, price: UNIT_PRICE },
  {
    id: 'dos',
    label: '2 brazaletes',
    short: '2 piezas',
    units: 2,
    price: 2600,
    regularPrice: UNIT_PRICE * 2,
  },
  {
    id: 'tres',
    label: '3 brazaletes',
    short: '3 piezas',
    units: 3,
    price: 3600,
    regularPrice: UNIT_PRICE * 3,
  },
];

/**
 * LA FICHA DEL FABRICANTE. Todo lo que la tienda dice del brazalete sale de
 * aquí, y esto sale de la ficha del proveedor: acero inoxidable, baño de oro de 18 quilates de 0,3 micras,
 * circonias de talla ovalada engastadas y conformidad con la norma europea
 * REACH. El fabricante declara su acero inoxidable hipoalergénico y
 * resistente al óxido. El largo no viene en la ficha: no se publica hasta
 * medirlo.
 */
const MATERIAL = 'Acero inoxidable';
const FINISH = 'Baño de oro 18K';
const STONES = 'Circonias de talla ovalada';
const CLASP = 'Broche de caja';

const CARE = [
  'El acero no se oxida: puedes lavarte las manos con él puesto sin miedo.',
  'Para que el dorado dure más, quítatelo en la piscina, la playa y la ducha.',
  'Póntelo después del perfume y las cremas.',
  'Límpialo con un paño suave y guárdalo separado de otras piezas.',
];

/**
 * Lo que distingue al brazalete, contado para quien lo va a llevar: primero
 * lo que se siente, y dentro el dato que lo sostiene.
 */
export const HIGHLIGHTS: readonly ProductHighlight[] = [
  {
    icon: 'sparkle',
    title: 'Brilla con cada gesto',
    text: 'Circonias de talla ovalada que atrapan la luz cada vez que mueves la mano.',
  },
  {
    icon: 'gem',
    title: 'Baño de oro 18K',
    text: 'El dorado cálido de las joyas de siempre, el que combina con todo lo que ya usas.',
  },
  {
    icon: 'shield',
    title: 'Acero que no se oxida',
    text: 'Por dentro es acero inoxidable: ni se pone negro ni te deja la muñeca verde.',
  },
  {
    icon: 'skin',
    title: 'Amable con tu piel',
    text: 'Acero hipoalergénico, pensado para llevarlo todo el día aunque tu piel sea sensible.',
  },
  {
    icon: 'feather',
    title: 'Ligero y cómodo',
    text: 'Tan liviano que se te olvida que lo llevas, hasta que alguien te lo elogia.',
  },
  {
    icon: 'clasp',
    title: 'Cierre seguro',
    text: 'Un broche de caja que se abrocha firme: se queda contigo todo el día.',
  },
];

/** Los colores de las piedras que comparten varios brazaletes. */
const RUBY: GemColor = [0.72, 0.01, 0.03];
const EMERALD: GemColor = [0.01, 0.42, 0.15];
const ROSE: GemColor = [1, 0.42, 0.6];
const CRYSTAL: GemColor = [0.97, 0.98, 1];
/** El verde del Vitral tira a oliva, y su violeta es oscuro, casi azul. */
const OLIVE: GemColor = [0.1, 0.27, 0.02];
const VIOLET: GemColor = [0.15, 0.1, 0.4];
/** El lila del Primavera: un violeta claro, de pastel. */
const LILAC: GemColor = [0.56, 0.45, 0.86];

/** Lo que cambia de un color a otro; lo demás es igual en todas. */
function bracelet(color: {
  slug: string;
  name: string;
  color: string;
  /** El color en minúscula, para las frases: "color zafiro". */
  tone: string;
  mood: string;
  description: string;
  styling: string;
  alt: string;
  occasions: readonly string[];
  /** El color de sus piedras en el modelo 3D: uno, o dos o tres que se turnan. */
  gems: readonly GemColor[];
  /** Si ya tiene clip en `public/videos/<slug>.mp4` con su `-poster.webp`. */
  hasVideo?: boolean;
}): Product {
  return {
    slug: color.slug,
    name: color.name,
    kind: 'brazalete',
    collections: ['enredadera'],
    color: color.color,
    material: MATERIAL,
    finish: FINISH,
    stones: STONES,
    clasp: CLASP,
    mood: color.mood,
    description: color.description,
    styling: color.styling,
    highlights: HIGHLIGHTS,
    images: [{ src: `products/${color.slug}-1.webp`, alt: color.alt }],
    cardImage: `products/${color.slug}-card.webp`,
    model: {
      gems: color.gems,
      poster: `products/${color.slug}-model.webp`,
      worn: `products/${color.slug}-worn.webp`,
    },
    ...(color.hasVideo
      ? {
          video: {
            src: `videos/${color.slug}.mp4`,
            poster: `videos/${color.slug}-poster.webp`,
          },
        }
      : {}),
    packs: PACKS,
    defaultPackId: 'uno',
    details: [
      'Diseño de enredadera: un tallo dorado con hojas a los lados',
      `Circonias ovaladas y en forma de hoja, ${color.tone}`,
      'Piedras engastadas una a una, no pegadas',
      'Acero inoxidable con baño de oro de 18 quilates',
      'Broche de caja con seguro',
      'Cumple la norma europea REACH para piezas en contacto con la piel',
    ],
    occasions: color.occasions,
    care: CARE,
    featured: true,
  };
}

export const PRODUCTS: readonly Product[] = [
  bracelet({
    slug: 'brazalete-zafiro',
    name: 'Brazalete Zafiro',
    color: 'Azul zafiro',
    tone: 'color zafiro',
    mood: 'Elegancia que se nota desde lejos',
    description:
      'Un azul profundo que no necesita presentación. Cristales color zafiro sobre una enredadera dorada que abraza la muñeca: serena de día, protagonista de noche. Para la que entra a un lugar y, sin decir nada, ya dijo algo.',
    styling:
      'Con blanco, con denim o con ese vestido negro: el azul hace el resto. Por sí solo ya se ve elegante; junto a un reloj dorado, impecable.',
    alt: 'Brazalete dorado de enredadera con cristales azul zafiro, puesto en la muñeca',
    occasions: ['Noche especial', 'Aniversario', 'Para ti'],
    gems: [[0.03, 0.1, 0.62]],
    hasVideo: true,
  }),
  bracelet({
    slug: 'brazalete-rubi',
    name: 'Brazalete Rubí',
    color: 'Rojo rubí',
    tone: 'color rubí',
    mood: 'Para la que no pide permiso',
    description:
      'Rojo intenso, de los que aceleran el pulso. Cristales color rubí entre hojas doradas para la que quiere que la miren dos veces, y para quien quiere decirle a alguien: pienso en ti.',
    styling:
      'Con labios rojos y ropa neutra es puro carácter. Con negro, de noche, no hay quien no lo vea.',
    alt: 'Brazalete dorado de enredadera con cristales rojo rubí, puesto en la muñeca',
    occasions: ['San Valentín', 'Aniversario', 'Para enamorar'],
    gems: [RUBY],
  }),
  bracelet({
    slug: 'brazalete-esmeralda',
    name: 'Brazalete Esmeralda',
    color: 'Verde esmeralda',
    tone: 'color esmeralda',
    mood: 'El verde que lo eleva todo',
    description:
      'Hay colores que parecen heredados. Cristales color esmeralda sobre dorado: fresco, distinto y con ese aire de joya de familia que hace que te pregunten de dónde lo sacaste.',
    styling:
      'Con tonos tierra, beige o blanco se ve carísimo. Combínalo con aretes dorados sencillos y deja que hable solo.',
    alt: 'Brazalete dorado de enredadera con cristales verde esmeralda, puesto en la muñeca',
    occasions: ['Cumpleaños', 'Graduación', 'Día de las Madres'],
    gems: [EMERALD],
  }),
  bracelet({
    slug: 'brazalete-rosa',
    name: 'Brazalete Rosa',
    color: 'Rosa',
    tone: 'color rosa',
    mood: 'Dulce, pero nunca tímida',
    description:
      'Un rosa suave que ilumina sin gritar. Cristales rosados sobre la enredadera dorada: el que te pones una mañana cualquiera y ya no te quitas, porque te hace sentir bonita sin esfuerzo.',
    styling:
      'Con colores pastel, con blanco o con jeans y una camiseta. Es el más fácil de llevar a diario.',
    alt: 'Brazalete dorado de enredadera con cristales rosados, puesto en la muñeca',
    occasions: ['Cumpleaños', 'Quince años', 'Amistad'],
    gems: [ROSE],
  }),
  bracelet({
    slug: 'brazalete-cristal',
    name: 'Brazalete Cristal',
    color: 'Cristal',
    tone: 'transparentes',
    mood: 'Brillo puro, combina con todo',
    description:
      'Luz y nada más. Cristales transparentes que brillan como brilla una copa al brindar: el que va con el vestido de fiesta, con el traje de novia y con los jeans del domingo.',
    styling:
      'No hay con qué no combine. Si vas a llevar dos, este es el que acompaña a cualquier otro color.',
    alt: 'Brazalete dorado de enredadera con cristales transparentes, puesto en la muñeca',
    occasions: ['Boda', 'Graduación', 'Todos los días'],
    gems: [CRYSTAL],
  }),
  bracelet({
    slug: 'brazalete-navidad',
    name: 'Brazalete Navidad',
    color: 'Rojo y verde',
    tone: 'rojas y verdes',
    mood: 'La Navidad, en tu muñeca',
    description:
      'Rojo y verde entre hojas doradas: diciembre hecho brazalete. Para el angelito, para mamá o para estrenarlo tú en la cena del 24, cuando la mesa está llena y todo brilla un poco más.',
    styling:
      'Con rojo, con verde, con blanco o con dorado: está hecho para las fotos de diciembre.',
    alt: 'Brazalete dorado de enredadera con cristales rojos y verdes, puesto en la muñeca',
    occasions: ['Navidad', 'Angelito', 'Cena de fin de año'],
    gems: [RUBY, EMERALD],
    hasVideo: true,
  }),
  bracelet({
    slug: 'brazalete-vitral',
    name: 'Brazalete Vitral',
    color: 'Rojo, verde y violeta',
    tone: 'rojas, verdes y violetas',
    mood: 'Todos los colores, una sola joya',
    description:
      'Rojo, verde y violeta entre hojas doradas, como la luz que atraviesa un vitral. Para la que no quiere elegir un solo color: cada piedra es distinta de la de al lado, y juntas se ven como una joya de las de antes.',
    styling:
      'Con negro, con blanco o con un solo color liso: deja que los colores los ponga él. Va con cualquiera de tus anillos dorados.',
    alt: 'Brazalete dorado de enredadera con cristales rojos, verdes y violetas, sobre tela satinada',
    occasions: ['Cumpleaños', 'Fiesta', 'Para ti'],
    gems: [RUBY, OLIVE, VIOLET],
  }),
  bracelet({
    slug: 'brazalete-primavera',
    name: 'Brazalete Primavera',
    color: 'Rosa, lila y cristal',
    tone: 'rosadas, lilas y transparentes',
    mood: 'Suave como una mañana de abril',
    description:
      'Rosa, lila y cristal sobre la enredadera dorada: tres tonos claros que se llevan como un ramo recién hecho. Delicado sin ser tímido, de los que hacen que te miren la mano cuando hablas.',
    styling:
      'Con tonos pastel, con blanco o con lino. Es el que mejor acompaña un vestido de flores o uñas en nude.',
    alt: 'Brazalete dorado de enredadera con cristales rosados, lilas y transparentes',
    occasions: ['Día de las Madres', 'Quince años', 'Bautizo'],
    gems: [ROSE, CRYSTAL, LILAC],
  }),
];

export function findProduct(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function findPack(product: Product, packId: string): ProductPack | undefined {
  return product.packs.find((pack) => pack.id === packId);
}

/** El pack que se muestra y se pide cuando no se ha elegido otro. */
export function defaultPack(product: Product): ProductPack {
  return findPack(product, product.defaultPackId) ?? product.packs[0];
}

/** La primera letra en minúscula, para meter un dato en medio de una frase. */
export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** Línea corta bajo el nombre: "Azul zafiro · baño de oro 18K". */
export function productSummary(product: Product): string {
  return `${product.color} · ${lowerFirst(product.finish)}`;
}

/** Lo que se ahorra con este pack, en pesos; 0 si no tiene descuento. */
export function savings(pack: ProductPack): number {
  return pack.regularPrice && pack.regularPrice > pack.price ? pack.regularPrice - pack.price : 0;
}

/** El descuento de este pack, en porcentaje entero; 0 si no tiene. */
export function discountPercent(pack: ProductPack): number {
  const saved = savings(pack);
  return saved && pack.regularPrice ? Math.round((saved / pack.regularPrice) * 100) : 0;
}

/** El precio sin descuento ya formateado ("RD$2,900"), solo si el pack lo tiene. */
export function regularPriceLabel(pack: ProductPack): string | null {
  return savings(pack) > 0 && pack.regularPrice ? formatDop(pack.regularPrice) : null;
}

/**
 * Lo que dice el distintivo de oferta con este pack a la vista. Si el pack
 * tiene descuento, cuánto se ahorra ("Ahorras RD$750"); si no, cuál es el que
 * más conviene ("3 por RD$3,600"). `null` si ningún pack tiene descuento.
 */
export function offerLabel(product: Product, pack: ProductPack): string | null {
  if (savings(pack) > 0) return `Ahorras ${formatDop(savings(pack))}`;
  const offered = product.packs.filter((other) => savings(other) > 0);
  if (offered.length === 0) return null;
  const best = offered.reduce((a, b) => (savings(b) > savings(a) ? b : a));
  return `${best.units} por ${formatDop(best.price)}`;
}

/** Tipos de producto que tienen al menos un producto, en el orden del catálogo. */
export function availableKinds(): ProductKind[] {
  return [...new Set(PRODUCTS.map((product) => product.kind))];
}

/** Diseños que aparecen en al menos un producto, en el orden del catálogo. */
export function availableCollections(): CollectionId[] {
  return [...new Set(PRODUCTS.flatMap((product) => product.collections))];
}

/** Los colores del catálogo, en su orden: "Azul zafiro", "Rojo rubí"… */
export function availableColors(): string[] {
  return [...new Set(PRODUCTS.map((product) => product.color))];
}

/** El precio más bajo y el más alto de todo el catálogo, en pesos. */
export function catalogPriceRange(): { low: number; high: number } {
  const all = PRODUCTS.flatMap((product) => product.packs.map((pack) => pack.price));
  return { low: Math.min(...all), high: Math.max(...all) };
}
