import { booleanAttribute, Component, computed, input } from '@angular/core';
import { PHOTO_HEIGHT, PHOTO_WIDTH, photoSrcSet } from '../core/catalog/photos';

/**
 * Foto de un producto. Siempre 3:4 (o cuadrada, con `square`: la imagen fija
 * del modelo 3D), y siempre del tamaño con que se va a ver:
 * el navegador elige el ancho por `sizes` y el formato por el orden de
 * `<picture>` (AVIF si puede, WebP si no).
 *
 * `sizes` es el ancho con el que se verá la foto, en CSS: `56px` para una
 * miniatura, `60vw` para la tarjeta del catálogo. Sin él, el navegador se
 * lleva la más grande.
 *
 * `priority` es para la única foto que ya se ve al abrir la pantalla: se pide
 * de las primeras y sin esperar. Las demás esperan a acercarse (`lazy`).
 * Ojo: `lazy` con `fetchpriority="low"` no es buena mezcla; Chrome deja la
 * foto sin cargar aunque se esté viendo.
 *
 * Uso:
 *   <ui-photo [src]="product.cardImage" sizes="56px" imgClass="size-full object-cover" />
 */
@Component({
  selector: 'ui-photo',
  template: `
    <picture class="contents">
      <source type="image/avif" [srcset]="avif()" [attr.sizes]="sizes()" />
      <img
        [src]="src()"
        [srcset]="webp()"
        [attr.sizes]="sizes()"
        [attr.alt]="alt()"
        [width]="width"
        [height]="square() ? width : height"
        [attr.loading]="priority() ? null : 'lazy'"
        [attr.fetchpriority]="priority() ? 'high' : null"
        [attr.decoding]="priority() ? null : 'async'"
        [class]="imgClass()"
      />
    </picture>
  `,
  host: { class: 'block' },
})
export class Photo {
  /** La foto original, tal como viene del catálogo. */
  readonly src = input.required<string>();
  /** Con qué ancho se va a ver. */
  readonly sizes = input.required<string>();
  readonly alt = input('');
  /** La foto que ya se ve al abrir: se carga cuanto antes. */
  readonly priority = input(false, { transform: booleanAttribute });
  /** La imagen es cuadrada (896 × 896) y no 3:4: la del modelo 3D. */
  readonly square = input(false, { transform: booleanAttribute });
  /** Clases del `<img>`: el recorte y el encuadre los pone quien la usa. */
  readonly imgClass = input('');

  protected readonly width = PHOTO_WIDTH;
  protected readonly height = PHOTO_HEIGHT;
  protected readonly avif = computed(() => photoSrcSet(this.src(), 'avif'));
  protected readonly webp = computed(() => photoSrcSet(this.src(), 'webp'));
}
