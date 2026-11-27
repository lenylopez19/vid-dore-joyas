import { Component, computed, input, model, output } from '@angular/core';
import { Icon, type IconName } from './icon';

/** Característica del producto: icono, nombre y valor ("Altura · 55–67 cm"). */
@Component({
  selector: 'ui-spec',
  imports: [Icon],
  template: `
    <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-base-100">
      <ui-icon [name]="icon()" [size]="20" />
    </span>
    <span class="min-w-0">
      <span class="block text-[13px] text-muted">{{ label() }}</span>
      <span class="block text-[15px] leading-snug font-medium">{{ value() }}</span>
    </span>
  `,
  host: { class: 'flex items-center gap-3 rounded-3xl bg-base-200 p-4' },
})
export class Spec {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly value = input.required<string>();
}

/**
 * Un motivo para elegir el brazalete: icono, lo que es y, debajo, lo que
 * significa para quien lo lleva ("Ligero · Se te olvida que lo llevas").
 * Uso:
 *   <ui-highlight icon="feather" title="Ligero">Se te olvida que lo llevas.</ui-highlight>
 */
@Component({
  selector: 'ui-highlight',
  imports: [Icon],
  template: `
    <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-base-100">
      <ui-icon [name]="icon()" [size]="20" />
    </span>
    <span class="min-w-0">
      <span class="block text-base leading-snug font-medium">{{ title() }}</span>
      <span class="mt-0.5 block text-[15px] leading-snug text-muted"><ng-content /></span>
    </span>
  `,
  host: { class: 'flex items-center gap-3 rounded-3xl bg-base-200 p-4' },
})
export class Highlight {
  readonly icon = input.required<IconName>();
  readonly title = input.required<string>();
}

/**
 * Un sello de confianza: icono, lo que se promete y su porqué en corto
 * ("Pagas al recibir · Sin tarjeta ni datos en la web"). Van cuatro en fila.
 * Uso: <ui-seal icon="payment" title="Pagas al recibir">Sin tarjeta.</ui-seal>
 */
@Component({
  selector: 'ui-seal',
  imports: [Icon],
  template: `
    <span class="flex size-11 shrink-0 items-center justify-center rounded-full bg-base-200">
      <ui-icon [name]="icon()" [size]="20" />
    </span>
    <span class="min-w-0">
      <span class="block text-[15px] leading-snug font-medium">{{ title() }}</span>
      <span class="mt-0.5 block text-[13px] leading-snug text-muted"><ng-content /></span>
    </span>
  `,
  host: { class: 'flex flex-col items-start gap-2.5' },
})
export class Seal {
  readonly icon = input.required<IconName>();
  readonly title = input.required<string>();
}

/**
 * Un renglón de la comparación: de qué se habla, lo de siempre (apagado y
 * tachado) y lo nuestro (con su visto). Lo de siempre va primero para que lo
 * nuestro se lea como la respuesta.
 * Uso:
 *   <ui-versus topic="En tu piel" theirs="Puede picar" theirsLabel="Bisutería común"
 *     oursLabel="Nuestro brazalete">Acero hipoalergénico</ui-versus>
 */
@Component({
  selector: 'ui-versus',
  imports: [Icon],
  template: `
    <span class="block text-[13px] text-muted">{{ topic() }}</span>
    <span class="mt-2 flex items-start gap-2.5 text-[15px] leading-snug text-muted">
      <span class="mt-px flex size-5 shrink-0 items-center justify-center" aria-hidden="true">
        <span class="h-px w-3 bg-current"></span>
      </span>
      <span>
        <span class="sr-only">{{ theirsLabel() }}: </span>
        <s>{{ theirs() }}</s>
      </span>
    </span>
    <span class="mt-1.5 flex items-start gap-2.5 text-base leading-snug font-medium">
      <span
        class="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-neutral text-neutral-content"
        aria-hidden="true"
      >
        <ui-icon name="check" [size]="13" />
      </span>
      <span>
        <span class="sr-only">{{ oursLabel() }}: </span>
        <ng-content />
      </span>
    </span>
  `,
  host: { class: 'block rounded-3xl bg-base-200 p-4' },
})
export class Versus {
  readonly topic = input.required<string>();
  readonly theirs = input.required<string>();
  readonly theirsLabel = input.required<string>();
  readonly oursLabel = input.required<string>();
}

/** Sección que se abre y se cierra ("Cuidados", "Entrega y pago"). */
@Component({
  selector: 'ui-disclosure',
  imports: [Icon],
  template: `
    <details class="collapse-arrow collapse rounded-3xl bg-base-200">
      <summary class="collapse-title flex min-h-14 items-center gap-3 text-base font-medium">
        @if (icon(); as iconName) {
          <ui-icon [name]="iconName" />
        }
        {{ heading() }}
      </summary>
      <div class="collapse-content text-[15px] leading-relaxed text-base-content/80">
        <ng-content />
      </div>
    </details>
  `,
  host: { class: 'block' },
})
export class Disclosure {
  readonly heading = input.required<string>();
  readonly icon = input<IconName>();
}

/**
 * Aviso que no se va solo: la red va lenta, o algo no se pudo abrir y hay un
 * botón para intentarlo de nuevo. Va donde el `ui-toast`, abajo y centrado,
 * pero se queda hasta que la cosa se resuelve, así que éste sí se puede tocar.
 *
 * Uso:
 *   <ui-notice icon="warn" action="Reintentar" (act)="retry()">
 *     No pudimos abrir esa pantalla.
 *   </ui-notice>
 */
@Component({
  selector: 'ui-notice',
  imports: [Icon],
  template: `
    <div
      class="pointer-events-auto flex min-h-14 max-w-full items-center gap-2.5 rounded-full bg-neutral py-1.5 pl-5 text-[15px] text-neutral-content shadow-xl shadow-base-content/20"
      [class]="action() ? 'pr-1.5' : 'pr-5'"
    >
      <ui-icon [name]="icon()" [size]="18" />
      <span class="min-w-0 text-pretty"><ng-content /></span>
      @if (action(); as label) {
        <button
          type="button"
          class="inline-flex h-11 shrink-0 items-center rounded-full bg-base-100 px-4 font-medium text-base-content"
          (click)="act.emit()"
        >
          {{ label }}
        </button>
      }
    </div>
  `,
  host: {
    class: 'pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4',
    role: 'status',
    'aria-live': 'polite',
  },
})
export class Notice {
  readonly icon = input.required<IconName>();
  /** Texto del botón; sin él, el aviso solo informa. */
  readonly action = input<string | null>(null);
  readonly act = output<void>();
}

@Component({
  selector: 'ui-toast',
  imports: [Icon],
  template: `
    <div
      class="flex min-h-12 items-center gap-2 rounded-full bg-neutral px-5 text-[15px] font-medium text-neutral-content shadow-xl shadow-base-content/20"
    >
      <ui-icon name="check" [size]="18" />
      <ng-content />
    </div>
  `,
  host: {
    class: 'pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4',
    role: 'status',
    'aria-live': 'polite',
  },
})
export class Toast {}
