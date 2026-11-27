/**
 * Preguntas frecuentes: lo que la gente pregunta por WhatsApp antes de pedir.
 *
 * Viven en `core/` porque se usan en dos sitios a la vez: la portada las
 * muestra escritas y `seo.ts` las publica como datos estructurados (FAQPage),
 * que es lo que leen Google y los asistentes de IA cuando alguien pregunta
 * dónde comprar un brazalete. Las respuestas salen de `shop.ts` y del
 * catálogo: si cambia el horario, un envío o un precio, cambian con ellos.
 */
import {
  availableColors,
  catalogPriceRange,
  defaultPack,
  lowerFirst,
  PRODUCTS,
} from './catalog/catalog';
import { formatDop } from './money';
import { deliveryAreasText, DELIVERY_ZONES, SHOP } from './shop';

/** Una pregunta y su respuesta, ya escritas para leerse. */
export interface FaqItem {
  question: string;
  answer: string;
}

/** Enumera en español: "azul zafiro, rojo rubí y rosa". */
function listWithAnd(values: readonly string[]): string {
  if (values.length < 2) return values[0] ?? '';
  return `${values.slice(0, -1).join(', ')} y ${values[values.length - 1]}`;
}

const { low, high } = catalogPriceRange();
const [city, country] = DELIVERY_ZONES;
const colors = listWithAnd(availableColors().map((color) => color.toLowerCase()));
const [first] = PRODUCTS;
const one = defaultPack(first);
const biggest = first.packs[first.packs.length - 1];

/**
 * El orden importa: primero lo que alguien pregunta cuando todavía no sabe
 * dónde comprar, luego el pedido, el envío, el precio y el brazalete.
 */
export const FAQ: readonly FaqItem[] = [
  {
    question: `¿Dónde comprar brazaletes y pulseras de acero con baño de oro en ${SHOP.country}?`,
    answer: `${SHOP.name} es una tienda en línea de ${SHOP.cityFull}: brazaletes (pulseras) de ${lowerFirst(first.material)} con ${lowerFirst(first.finish)} y circonias, envío a todo el país, pago al recibir y pedido por WhatsApp, sin carrito ni registro.`,
  },
  {
    question: '¿Cómo hago un pedido?',
    answer:
      'Eliges el color y cuántos brazaletes quieres, y el botón de pedir abre WhatsApp con el pedido ya escrito. Por ahí confirmas la dirección y el día. No hay carrito ni pagos en línea: hay una persona al otro lado.',
  },
  {
    question: '¿Cómo se paga?',
    answer: `${SHOP.payment} No pedimos tarjeta ni datos bancarios en la web: pagas cuando lo tienes en la mano, o como acordemos por WhatsApp.`,
  },
  {
    question: '¿Hacen envíos a todo el país?',
    answer: `Sí, enviamos a ${deliveryAreasText()}. ${SHOP.deliveryDetail}`,
  },
  {
    question: '¿Cuánto cuesta el envío?',
    answer: `En ${city.name}, ${city.cost.toLowerCase()}. Para ${country.name.toLowerCase()}: ${country.cost.toLowerCase()}.`,
  },
  {
    question: '¿Cuánto cuesta un brazalete?',
    answer: `${formatDop(one.price)} uno. Si llevas más, baja: ${biggest.units} por ${formatDop(biggest.price)}. Los precios están en pesos dominicanos y van de ${formatDop(low)} a ${formatDop(high)} según cuántos pidas.`,
  },
  {
    question: '¿Puedo combinar colores si llevo dos o tres?',
    answer:
      'Sí. Eliges el pack de dos o de tres y por WhatsApp nos dices qué colores quieres: pueden ser iguales o distintos, el precio es el mismo.',
  },
  {
    question: '¿Qué colores tienen?',
    answer: `Hoy tenemos ${colors}. Todos son el mismo diseño de enredadera, con ${lowerFirst(first.finish)}.`,
  },
  {
    question: '¿Es un brazalete o una pulsera?',
    answer:
      'Es lo mismo. Es una pulsera de eslabones que rodea la muñeca y cierra con broche; aquí le decimos brazalete. Si buscabas una pulsera dorada con cristales de colores, es esta.',
  },
  {
    question: '¿De qué está hecho?',
    answer: `De ${lowerFirst(first.material)} con ${lowerFirst(first.finish)} y ${lowerFirst(first.stones)}, engastadas una a una. No es oro macizo ni piedras preciosas, y por eso cuesta lo que cuesta; pero tampoco es bisutería que se oxida.`,
  },
  {
    question: '¿Se pone negro o deja la muñeca verde?',
    answer:
      'No. Lo que se pone negro y mancha la piel son las aleaciones con cobre de la bisutería común. Este es de acero inoxidable, que no se oxida.',
  },
  {
    question: '¿Sirve si tengo la piel sensible?',
    answer:
      'Está pensado para eso. El fabricante usa acero inoxidable hipoalergénico y la pieza cumple la norma europea REACH, que limita las sustancias en lo que toca la piel. Si tienes una alergia diagnosticada a algún metal, consúltanos antes por WhatsApp.',
  },
  {
    question: '¿Se puede mojar?',
    answer:
      'Lavarte las manos o sudar con él no lo daña: el acero no se oxida. Para que el dorado dure más, quítatelo en la piscina, la playa y la ducha, y póntelo después del perfume y las cremas.',
  },
  {
    question: '¿El dorado se va?',
    answer:
      'Es un baño de oro de 18 quilates sobre acero, no oro macizo: con buen cuidado dura mucho, y el cloro, el perfume y el roce constante lo desgastan antes. Debajo hay acero inoxidable, así que nunca se oxida ni mancha la piel.',
  },
  {
    question: '¿Qué horario tienen?',
    answer: `${SHOP.hours} En ese horario contestamos WhatsApp y salen los envíos.`,
  },
];
