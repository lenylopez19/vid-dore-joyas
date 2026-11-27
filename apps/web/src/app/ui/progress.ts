import { ApplicationRef, Component, effect, ElementRef, inject, input } from '@angular/core';
import type { NavigationPhase } from '../core/navigation';

/**
 * Barra de avance pegada al borde de arriba. Es el «ya va»: sale cuando un
 * toque no se puede atender al instante —la app todavía se está adoptando, o
 * la pantalla que viene hay que traerla de la red— y se va en cuanto hay algo
 * que ver. Un hilo, del color de acento, sin números ni porcentajes: no se
 * sabe cuánto falta y no se finge saberlo.
 *
 * El estado va en `data-phase` y el aspecto lo pone el CSS (`styles.css`), no
 * este componente. Así la barra ya viene en el HTML pintado del compilador y
 * puede avisar antes de que corra el primer JavaScript: mientras la app se
 * adopta, un toque le pone `data-phase="waking"` desde `index.html`.
 *
 * Esa marca de fuera es también el motivo de que la fase se escriba a mano y
 * no con `[attr.data-phase]`: Angular no la puso, así que tampoco la
 * desharía. Se escribe cada vez que la fase cambia y, además, en cuanto la
 * app queda lista (`whenStable`), que es justo cuando la marca deja de ser
 * verdad.
 *
 * Uso: <ui-progress [phase]="navigation.phase()" />
 */
@Component({
  selector: 'ui-progress',
  template: `<span class="block h-full w-full bg-primary"></span>`,
  host: {
    class: 'pointer-events-none fixed inset-x-0 block h-[3px]',
    'data-phase': 'idle',
    'aria-hidden': 'true',
  },
})
export class Progress {
  readonly phase = input<NavigationPhase>('idle');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    effect(() => this.write(this.phase()));
    void inject(ApplicationRef)
      .whenStable()
      .then(() => this.write(this.phase()));
  }

  private write(phase: NavigationPhase): void {
    this.host.nativeElement.setAttribute('data-phase', phase);
  }
}
