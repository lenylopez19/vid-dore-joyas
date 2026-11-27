import { booleanAttribute, Component, computed, input } from '@angular/core';

/**
 * La nota de un producto en estrellas. Cinco estrellas apagadas y encima la
 * misma fila en dorado, recortada por ancho: así un 4.8 pinta cuatro llenas y
 * el 80% de la quinta, sin necesidad de media estrella dibujada.
 *
 * El trazo es el de Lucide (`star`), relleno, para que no desentone con los
 * demás iconos. Va aquí y no en `ui/icon.ts` porque esto no es un icono: es
 * una nota, y se repite diez veces por producto.
 *
 * Se lee de una sola vez («4.8 de 5, 12 opiniones»): las estrellas quedan
 * ocultas para el lector de pantalla, que si no diría «estrella» diez veces.
 *
 * Uso:
 *   <ui-stars [rating]="4.8" [count]="12" />            tarjeta: ★★★★★ 4.8 (12)
 *   <ui-stars [rating]="4.8" [count]="12" size="md" long />   ficha: · 12 opiniones
 *   <ui-stars [rating]="5" />                           una opinión: solo estrellas
 */
@Component({
  selector: 'ui-stars',
  template: `
    <span class="relative inline-flex leading-none" role="img" [attr.aria-label]="label()">
      <span class="flex text-base-300" aria-hidden="true">
        @for (star of STARS; track $index) {
          <svg
            [attr.width]="side()"
            [attr.height]="side()"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
            class="block shrink-0"
          >
            <path [attr.d]="PATH" />
          </svg>
        }
      </span>
      <span
        class="absolute inset-y-0 left-0 flex overflow-hidden text-warning"
        aria-hidden="true"
        [style.width.%]="fill()"
      >
        @for (star of STARS; track $index) {
          <svg
            [attr.width]="side()"
            [attr.height]="side()"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
            class="block shrink-0"
          >
            <path [attr.d]="PATH" />
          </svg>
        }
      </span>
    </span>

    @if (count() !== null) {
      <span class="font-medium" [class]="text()">{{ rating() }}</span>
      <span class="text-muted" [class]="text()">{{ tail() }}</span>
    }
  `,
  host: { class: 'inline-flex items-center gap-1.5' },
})
export class Stars {
  /** La media, de 0 a 5: 4.8. */
  readonly rating = input.required<number>();
  /** Cuántas opiniones la sostienen; sin esto solo se ven las estrellas. */
  readonly count = input<number | null>(null);
  /** `sm` en la tarjeta del catálogo, `md` en la ficha. */
  readonly size = input<'sm' | 'md'>('sm');
  /** Escribe «· 12 opiniones» en vez de «(12)». */
  readonly long = input(false, { transform: booleanAttribute });

  protected readonly STARS = [0, 1, 2, 3, 4];
  /** El trazo de la estrella de Lucide (ISC), el mismo de `ui/icon.ts`. */
  protected readonly PATH =
    'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z';

  protected readonly side = computed(() => (this.size() === 'md' ? 17 : 13));
  protected readonly text = computed(() => (this.size() === 'md' ? 'text-[15px]' : 'text-[13px]'));
  protected readonly fill = computed(() => Math.min(Math.max(this.rating(), 0), 5) * 20);

  protected readonly tail = computed(() => {
    const count = this.count() ?? 0;
    if (!this.long()) return `(${count})`;
    return `· ${count} ${count === 1 ? 'opinión' : 'opiniones'}`;
  });

  protected readonly label = computed(() => {
    const count = this.count();
    const nota = `${this.rating()} de 5`;
    if (count === null) return nota;
    return `${nota}, ${count} ${count === 1 ? 'opinión' : 'opiniones'}`;
  });
}
