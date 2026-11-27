import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import type { PreloadingStrategy, Route } from '@angular/router';
import { EMPTY, Observable, switchMap } from 'rxjs';

/**
 * Trae las pantallas antes de que las pidan.
 *
 * Cada pantalla viaja aparte (`loadComponent` en `app.routes.ts`), así que la
 * primera vez que se abre una hay que ir a buscarla: con la conexión fría son
 * segundos entre el toque y la ficha. Son tres archivos y pesan poco, así que
 * se bajan solos y la ficha abre al instante.
 *
 * Pero no a cualquier precio, que es de lo que trata la regla de carga:
 *   - Primero lo que se ve. Se espera a que la página esté cargada del todo
 *     (`load`: las fotos de arriba incluidas) y a que el navegador tenga un
 *     hueco libre; si no llega el hueco, a los 3 s se va igual.
 *   - Con ahorro de datos o con una red de las lentas no se baja nada: quien
 *     está así prefiere ver el brazalete antes que adelantar trabajo.
 *   - Al compilar no corre: ahí no hay navegador que precargar.
 */
@Injectable({ providedIn: 'root' })
export class IdlePreload implements PreloadingStrategy {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  preload(_route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (!this.browser || stingyNetwork()) return EMPTY;
    return whenIdle().pipe(switchMap(() => load()));
  }
}

/** Si el hueco libre no llega, se deja de esperar. */
const IDLE_TIMEOUT_MS = 3000;

/** Lo que tarda en soltarse donde no hay `requestIdleCallback` (Safari viejo). */
const FALLBACK_MS = 2000;

/** Ahorro de datos, o una red por la que una foto ya cuesta. */
function stingyNetwork(): boolean {
  const net = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return net?.saveData === true || /2g/.test(net?.effectiveType ?? '');
}

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

/** Emite una vez cuando la página ya cargó y el navegador no tiene prisa. */
function whenIdle(): Observable<void> {
  return new Observable((subscriber) => {
    let cancel = () => {};

    const now = () => {
      subscriber.next();
      subscriber.complete();
    };

    const waitForGap = () => {
      if (typeof requestIdleCallback === 'function') {
        const id = requestIdleCallback(now, { timeout: IDLE_TIMEOUT_MS });
        cancel = () => cancelIdleCallback(id);
        return;
      }
      const id = setTimeout(now, FALLBACK_MS);
      cancel = () => clearTimeout(id);
    };

    if (document.readyState === 'complete') waitForGap();
    else {
      addEventListener('load', waitForGap, { once: true });
      cancel = () => removeEventListener('load', waitForGap);
    }

    return () => cancel();
  });
}
