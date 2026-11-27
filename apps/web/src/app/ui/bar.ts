import { booleanAttribute, Component, input } from '@angular/core';

/**
 * Barra flotante pegada al borde inferior: el sitio del widget de pedido de
 * la ficha. Con `pill` en falso no pone nada detrás: flota
 * y lo que se mete dentro trae su propio cristal. Con `shown` en falso se va
 * hacia abajo y deja de recibir el foco, para aparecer solo cuando hace falta.
 */
@Component({
  selector: 'ui-action-bar',
  template: `
    <div class="pointer-events-auto w-full max-w-md" [class]="pill() ? pillClass : ''">
      <ng-content />
    </div>
  `,
  host: {
    class:
      'pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition duration-200',
    '[class.translate-y-6]': '!shown()',
    '[class.opacity-0]': '!shown()',
    '[attr.inert]': 'shown() ? null : ""',
    '[attr.aria-hidden]': 'shown() ? null : "true"',
  },
})
export class ActionBar {
  readonly pill = input(true, { transform: booleanAttribute });
  readonly shown = input(true, { transform: booleanAttribute });

  protected readonly pillClass =
    'flex items-center gap-1.5 rounded-full border border-base-100/80 bg-base-200/92 p-1.5 shadow-xl shadow-base-content/10 backdrop-blur-xl backdrop-saturate-150';
}
