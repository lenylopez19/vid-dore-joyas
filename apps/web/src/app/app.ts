import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navigation } from './core/navigation';
import { Notifier } from './core/notifier';
import { Notice, Progress, Toast } from './ui';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Notice, Progress, Toast],
  template: `
    <!--
      Los avisos de que algo está en camino. El primero no se ve aquí: es el
      elemento que recibió el toque, que se apaga mientras su pantalla llega
      (index.html y styles.css). La barra es para cuando no hay elemento que
      apagar —volver atrás, el teclado— y para el rato en que la app se está
      adoptando: va siempre en el HTML, sin condición, para llegar pintada del
      compilador y poder avisar antes del primer JavaScript. Los avisos de
      abajo solo salen cuando la espera se hace larga o cuando algo no llegó.
    -->
    <ui-progress [phase]="navigation.barPhase()" />

    <router-outlet />

    @switch (navigation.phase()) {
      @case ('slow') {
        <ui-notice icon="clock">La red va lenta. Un momento…</ui-notice>
      }
      @case ('error') {
        <ui-notice icon="warn" action="Reintentar" (act)="navigation.retry()">
          No pudimos abrir esa pantalla.
        </ui-notice>
      }
    }

    @if (notifier.message(); as message) {
      <ui-toast>{{ message }}</ui-toast>
    }
  `,
})
export class App {
  protected readonly navigation = inject(Navigation);
  protected readonly notifier = inject(Notifier);
}
