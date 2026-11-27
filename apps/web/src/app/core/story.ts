/**
 * La voz de la tienda: lo que se dice para enamorar, no para informar.
 *
 * Los datos (precio, material, envío) viven en `catalog.ts` y `shop.ts`; aquí
 * va lo que se siente al llevar el brazalete y por qué este y no otro. Vive en
 * `core/` porque la portada y la ficha cuentan lo mismo con las mismas
 * palabras. Lo que aquí se afirma del brazalete tiene que poder sostenerse
 * con la ficha del fabricante (está resumida en `catalog.ts`): nada de
 * cifras de clientas, reseñas ni promesas que no sean ciertas.
 */
import { SHOP } from './shop';

/** Los iconos que usa esta página; cada uno existe en `ui/icon.ts`. */
type StoryIcon = 'payment' | 'truck' | 'shield' | 'gem' | 'heart' | 'gift' | 'sparkle' | 'sun';

/** Lo primero que se lee bajo las fotos: la promesa, en una frase. */
export const MANIFESTO = {
  heading: 'Brilla sin miedo. Todos los días.',
  text: 'Hay brazaletes que duran dos salidas: se ponen negros, pican y terminan en una gaveta. Este es de los otros. Acero inoxidable por dentro, baño de oro 18K por fuera y cristales que atrapan la luz: hecho para ponértelo un martes cualquiera y sentirte arreglada sin haber hecho nada más.',
} as const;

/** Una garantía corta, de las que quitan el miedo a pedir. */
export interface Seal {
  icon: StoryIcon;
  title: string;
  text: string;
}

/** Las cuatro razones para pedir tranquila, de un vistazo. */
export const SEALS: readonly Seal[] = [
  { icon: 'payment', title: 'Pagas al recibir', text: 'Sin tarjeta ni datos en la web' },
  { icon: 'truck', title: 'Todo el país', text: `Llega en ${SHOP.deliveryShort}` },
  { icon: 'shield', title: 'Acero inoxidable', text: 'No se oxida ni se pone negro' },
  { icon: 'gem', title: 'Oro 18K', text: 'Baño dorado sobre acero' },
];

/** Un renglón de la comparación: lo de siempre, y lo que cambia aquí. */
export interface VersusRow {
  topic: string;
  theirs: string;
  ours: string;
}

/**
 * El dolor de siempre y la respuesta. La columna de la bisutería común habla
 * de lo que suele pasar con las aleaciones baratas, sin nombrar a nadie; la
 * nuestra, solo de lo que dice la ficha del fabricante.
 */
export const VERSUS = {
  heading: '¿Cansada de brazaletes que se ponen negros?',
  intro:
    'Nos ha pasado a todas: lo estrenas, te encanta, y a las dos semanas ya no es el mismo. La diferencia está en lo que no se ve.',
  theirs: 'Bisutería común',
  ours: 'Nuestro brazalete',
  rows: [
    {
      topic: 'Con el sudor y el agua',
      theirs: 'Suele oxidarse y ponerse negro',
      ours: 'El acero inoxidable no se oxida',
    },
    {
      topic: 'En tu piel',
      theirs: 'Puede picar o dejarte la muñeca verde',
      ours: 'Acero hipoalergénico, amable con la piel sensible',
    },
    {
      topic: 'Las piedras',
      theirs: 'Suelen ir pegadas, y con el tiempo se caen',
      ours: 'Engastadas una a una',
    },
    {
      topic: 'El dorado',
      theirs: 'Un color dorado, sin más',
      ours: 'Baño de oro de 18 quilates',
    },
  ] satisfies readonly VersusRow[],
} as const;

/** Un momento para llevarlo: a quién le habla y qué le dice. */
export interface Moment {
  icon: StoryIcon;
  title: string;
  text: string;
}

/** Para cuándo es: la respuesta es «para todo», contada en cuatro escenas. */
export const MOMENTS: readonly Moment[] = [
  {
    icon: 'heart',
    title: 'Para ti, porque sí',
    text: 'No hace falta una fecha. A veces el mejor regalo es el que te haces tú.',
  },
  {
    icon: 'gift',
    title: 'Para ella',
    text: 'Tu mamá, tu hermana, tu mejor amiga: lo abre, se lo pone y sonríe. Así de simple.',
  },
  {
    icon: 'sparkle',
    title: 'Para la noche que esperabas',
    text: 'La cena, la boda, el vestido que tenías guardado. Del brillo se encarga el brazalete.',
  },
  {
    icon: 'sun',
    title: 'Para todos los días',
    text: 'Con jeans o con la ropa del trabajo: lo cotidiano también merece verse bonito.',
  },
];

/**
 * El clip del brazalete en movimiento. Es una animación generada a partir de
 * la foto del producto, no una grabación: `note` lo dice junto al video, para
 * que nadie lo tome por lo que no es.
 */
export const MOTION = {
  heading: 'Míralo en movimiento',
  text: 'Un giro de muñeca y cada cristal atrapa la luz. Así se ve cuando te mueves.',
  note: 'Animación hecha a partir de la foto del brazalete.',
} as const;

/**
 * El brazalete en 3D de la portada y la foto que tiene detrás. El modelo es un
 * dibujo hecho a partir de las fotos, y se llama por su nombre: «Modelo 3D»,
 * nunca «foto» ni «video».
 */
export const MODEL = {
  heading: 'Cómo verlo',
  model: 'Modelo 3D',
  photo: 'Foto',
} as const;

/** Las dos imágenes del brazalete, en su orden: primero el modelo, después la foto. */
export const MODEL_VIEWS = [
  { id: 'model', label: MODEL.model },
  { id: 'photo', label: MODEL.photo },
] as const;

/** La última palabra antes del pie: ya solo falta elegir. */
export const CLOSING = {
  heading: 'Tu color te está esperando',
  text: 'Elígelo hoy y te lo llevamos a la puerta. Pagas cuando lo tengas en la mano.',
} as const;
