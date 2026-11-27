import type { Product, ProductPack } from './catalog/catalog';
import { formatDop } from './money';
import { SHOP } from './shop';

/** Un renglón del pedido tal como se escribe en el mensaje. */
export interface OrderItem {
  name: string;
  /** "azul zafiro" */
  detail: string;
  /** Cuántos brazaletes son en total. */
  quantity: number;
  total: number;
}

/** `count` es cuántas veces se lleva el pack: casi siempre, una. */
export function toOrderItem(product: Product, pack: ProductPack, count: number): OrderItem {
  return {
    name: product.name,
    detail: product.color.toLowerCase(),
    quantity: pack.units * count,
    total: pack.price * count,
  };
}

/**
 * Texto del pedido que la clienta envía por WhatsApp. Lleva todo lo que la
 * tienda necesita para confirmar: brazaletes, color, cantidades y total. Con
 * más de un brazalete, deja dicho que los colores se pueden combinar.
 */
export function orderMessage(items: readonly OrderItem[]): string {
  const total = items.reduce((sum, item) => sum + item.total, 0);
  const bracelets = items.reduce((sum, item) => sum + item.quantity, 0);
  const lines = items.map(
    (item) => `• ${item.quantity} × ${item.name} (${item.detail}): ${formatDop(item.total)}`,
  );
  return [
    `¡Hola, ${SHOP.name}! Quiero hacer este pedido:`,
    '',
    ...lines,
    '',
    `Total: ${formatDop(total)}`,
    ...(bracelets > 1 ? ['', 'Si quiero combinar colores, les digo cuáles por aquí.'] : []),
    '',
    '¿Me confirman disponibilidad y el envío a mi zona?',
  ].join('\n');
}

/** Enlace que abre el chat de la tienda con el texto ya escrito. */
export function whatsappLink(text: string): string {
  return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** Enlace para escribir a la tienda sin un pedido armado. */
export function contactLink(): string {
  return whatsappLink(`¡Hola, ${SHOP.name}! Quiero información sobre sus brazaletes.`);
}
