import {
  booleanAttribute,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { Icon } from './icon';

const SELECTED = 'bg-neutral text-neutral-content';
const UNSELECTED = 'bg-base-200 text-base-content hover:bg-base-300';

/**
 * Píldora para elegir: negra cuando está elegida. Sirve de botón (filtra ahí
 * mismo) y de enlace (lleva a otra pantalla), con el mismo aspecto.
 * Uso: <button uiChip [selected]="filter() === 'todo'">Todo</button>
 *      <a uiChip routerLink="/brazaletes">Brazaletes</a>
 */
@Directive({
  selector: 'button[uiChip], a[uiChip]',
  host: {
    class:
      'inline-flex h-11 shrink-0 cursor-pointer items-center rounded-full px-5 text-[15px] font-medium whitespace-nowrap transition-colors duration-150',
    '[class]': 'selected() ? selectedClass : unselectedClass',
    // El botón dice si está apretado; el enlace, si es la pantalla en la que
    // ya se está. No son lo mismo para quien usa lector de pantalla.
    '[attr.type]': 'isButton ? "button" : null',
    '[attr.aria-pressed]': 'isButton ? selected() : null',
    '[attr.aria-current]': '!isButton && selected() ? "page" : null',
  },
})
export class Chip {
  readonly selected = input(false, { transform: booleanAttribute });
  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';
  protected readonly selectedClass = SELECTED;
  protected readonly unselectedClass = UNSELECTED;
}

/**
 * Opción en tarjeta, con varias líneas (nombre, detalle, precio).
 * Uso: <button uiOption [selected]="…"><span>Mediano</span>…</button>
 */
@Component({
  selector: 'button[uiOption]',
  template: `<ng-content />`,
  host: {
    type: 'button',
    class:
      'flex min-h-24 cursor-pointer flex-col items-start justify-center gap-0.5 rounded-3xl px-4 py-3 text-left transition-colors duration-150',
    '[class]': 'selected() ? selectedClass : unselectedClass',
    '[attr.aria-pressed]': 'selected()',
  },
})
export class OptionCard {
  readonly selected = input(false, { transform: booleanAttribute });
  protected readonly selectedClass = SELECTED;
  protected readonly unselectedClass = UNSELECTED;
}

/**
 * Opción esmerilada sobre la foto: la versión compacta de `uiOption`, con
 * dos líneas (cuántos brazaletes y precio). Al elegirla, el mismo cristal con el filo
 * azul y un círculo del mismo azul con el visto a la derecha.
 * Uso: <button uiFrostedOption [selected]="…"><span>2 brazaletes</span>…</button>
 */
@Component({
  selector: 'button[uiFrostedOption]',
  imports: [Icon],
  template: `
    <span class="flex min-w-0 flex-col items-start gap-0.5">
      <ng-content />
    </span>
    <!-- El visto está siempre; al elegir crece de ancho en vez de aparecer de
         golpe, y así la tarjeta se ensancha con él y la fila acompaña. -->
    <span
      class="check flex h-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-glass text-base-100"
      [class]="selected() ? 'on ml-2 w-5 opacity-100' : 'ml-0 w-0 opacity-0'"
      aria-hidden="true"
    >
      <ui-icon name="check" [size]="13" />
    </span>
  `,
  // El ancho tarda lo mismo en los dos sentidos; la opacidad no: el visto se
  // apaga antes de encogerse y se enciende cuando el círculo ya es redondo,
  // para no verlo achatado. `prefers-reduced-motion` las acorta las dos.
  styles: `
    .check {
      transition:
        width 200ms ease-out,
        margin 200ms ease-out,
        opacity 90ms ease-out;
    }
    .check.on {
      transition:
        width 200ms ease-out,
        margin 200ms ease-out,
        opacity 120ms ease-out 110ms;
    }
  `,
  host: {
    type: 'button',
    class:
      'flex min-h-14 flex-1 cursor-pointer items-center justify-between rounded-2xl px-3 py-2 text-left whitespace-nowrap transition-[color,border-color,background-color,box-shadow,scale] duration-200 ease-out active:scale-95 active:duration-75',
    '[class]': 'selected() ? selectedClass : unselectedClass',
    '[attr.aria-pressed]': 'selected()',
  },
})
export class FrostedOption {
  readonly selected = input(false, { transform: booleanAttribute });
  protected readonly selectedClass = 'frosted-primary text-base-content';
  protected readonly unselectedClass = 'frosted text-base-content';
}

/** Una de las opciones de `ui-switch`. */
export interface SwitchOption {
  id: string;
  label: string;
}

/**
 * Dos o tres opciones en una sola pastilla de cristal, sobre la foto: siempre
 * hay una elegida, en negro. En la portada cambia entre el modelo 3D del
 * brazalete y su foto.
 * Uso: <ui-switch label="Cómo verlo" [options]="views" [selected]="'model'" (pick)="…" />
 */
@Component({
  selector: 'ui-switch',
  template: `
    @for (option of options(); track option.id) {
      <button
        type="button"
        class="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-4 text-[15px] font-medium whitespace-nowrap transition-colors duration-200"
        [class]="option.id === selected() ? 'bg-neutral text-neutral-content' : 'text-base-content'"
        [attr.aria-pressed]="option.id === selected()"
        (click)="pick.emit(option.id)"
      >
        {{ option.label }}
      </button>
    }
  `,
  host: {
    class: 'frosted inline-flex rounded-full p-0.5',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class Switch {
  /** Qué se elige, para quien no lo ve. */
  readonly label = input.required<string>();
  readonly options = input.required<readonly SwitchOption[]>();
  readonly selected = input.required<string>();
  readonly pick = output<string>();
}

/** Etiqueta informativa, no interactiva ("Cumpleaños"). */
@Component({
  selector: 'ui-tag',
  template: `<ng-content />`,
  host: {
    class:
      'inline-flex h-9 items-center rounded-full border border-base-300 px-4 text-sm text-base-content',
  },
})
export class Tag {}
