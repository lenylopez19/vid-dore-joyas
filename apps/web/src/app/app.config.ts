import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { IdlePreload } from './preload';
import { prepareScreenTransition } from './screen-transition';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Las pantallas llegan ya pintadas del compilador: Angular las adopta en
    // vez de volver a dibujarlas, y se queda con los toques que haya dado
    // quien mira mientras tanto (`withEventReplay`).
    provideClientHydration(withEventReplay()),
    provideRouter(
      routes,
      // El slug de /producto/:slug llega como input del componente.
      withComponentInputBinding(),
      // Vuelve donde estabas al volver atrás, y baja hasta la sección cuando
      // la dirección trae ancla (#opiniones, desde la nota del brazalete).
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      // Transición entre pantallas: la pantalla entera se mueve y la foto,
      // que es su propia capa, se mueve menos (styles.css). Entrar sube y
      // volver atrás baja (screen-transition.ts). Con movimiento reducido no
      // hay transición.
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: prepareScreenTransition,
      }),
      // Las demás pantallas se bajan solas cuando el navegador queda
      // desocupado, para que el toque no tenga que esperar a la red
      // (preload.ts).
      withPreloading(IdlePreload),
    ),
  ],
};
