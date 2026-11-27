import { booleanAttribute, Component, input } from '@angular/core';
import { Icon } from './icon';

/**
 * Distintivo sobre un producto: un gancho corto que se lee de un vistazo.
 * Hay dos, y cada uno tiene su color para no confundirse:
 *   - `best-seller`, en negro con el corazón relleno en rojo: «Más pedido».
 *     Da confianza: otras ya lo eligieron.
 *   - `offer`, en el rosa de acento: la oferta. Es el único rosa de la interfaz,
 *     así que el ojo va ahí, y se repite en la etiqueta del tamaño rebajado.
 * No es un botón: solo informa. El texto va dentro.
 * Uso: <ui-badge kind="offer">3 por RD$3,600</ui-badge>
 */
@Component({
  selector: 'ui-badge',
  imports: [Icon],
  template: `
    <ui-icon
      [name]="kind() === 'offer' ? 'offer' : 'heart'"
      [class.text-heart]="kind() !== 'offer'"
      [filled]="kind() !== 'offer'"
      [size]="14"
    />
    <ng-content />
  `,
  host: {
    class:
      'inline-flex h-7 shrink-0 items-center gap-1 rounded-full pr-2.5 pl-2 text-[13px] leading-none font-medium whitespace-nowrap',
    '[class]':
      'kind() === "offer" ? "bg-accent text-accent-content" : "bg-neutral text-neutral-content"',
  },
})
export class Badge {
  readonly kind = input.required<'best-seller' | 'offer'>();
}

/**
 * Los distintivos de un producto, en fila: «Más pedido» y la oferta. Es el
 * mismo en la tarjeta del catálogo y en el widget de pedido, para que digan lo
 * mismo en todas partes. Si el producto no lleva ninguno, no ocupa sitio.
 * `offer` es el texto de la oferta, que sale de `offerLabel` (core/catalog).
 * Uso: <ui-product-badges [bestSeller]="product.bestSeller" [offer]="offer" />
 */
@Component({
  selector: 'ui-product-badges',
  imports: [Badge],
  template: `
    @if (bestSeller()) {
      <ui-badge kind="best-seller">Más pedido</ui-badge>
    }
    @if (offer(); as text) {
      <ui-badge kind="offer">{{ text }}</ui-badge>
    }
  `,
  host: {
    class: 'flex-wrap gap-1.5',
    '[class]': 'bestSeller() || offer() ? "flex" : "hidden"',
  },
})
export class ProductBadges {
  readonly bestSeller = input(false, { transform: booleanAttribute });
  readonly offer = input<string | null>(null);
}
