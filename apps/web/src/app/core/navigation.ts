import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ApplicationRef, computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  NavigationStart,
  Router,
} from '@angular/router';

/**
 * En qué anda el cambio de pantalla, para que quien mira sepa que su toque
 * llegó:
 *   idle     nada en camino.
 *   loading  la pantalla viene de la red y tarda un poco: la barra de arriba.
 *   slow     tarda de verdad: además, el aviso de que la red va lenta.
 *   error    no llegó: el aviso con «Reintentar».
 *
 * El aviso principal no es ninguno de estos: es el elemento que recibió el
 * toque, que se apaga mientras su pantalla viene en camino. Lo marca
 * `index.html` (`data-busy`) para poder hacerlo también mientras la app se
 * está adoptando, cuando este código todavía no corre. Lo de aquí es lo que
 * el elemento no puede decir: que la red va lenta, que algo falló, y el «ya
 * va» de un cambio de pantalla que nadie pidió con el dedo (volver atrás, el
 * teclado), donde no hay elemento que apagar.
 */
export type NavigationPhase = 'idle' | 'loading' | 'slow' | 'error';

/**
 * Un cambio de pantalla casi siempre es instantáneo. La barra espera un
 * pestañeo antes de salir: así no parpadea en cada toque y solo se ve cuando
 * de verdad hay que esperar.
 */
const PROGRESS_MS = 160;

/** Pasado esto ya no es «un momento»: hay que decir que la red va lenta. */
const SLOW_MS = 2200;

/**
 * Lo que falló fue traer un trozo del sitio: la red lo cortó, o se publicó
 * una versión nueva y el archivo que pedía esta pestaña ya no está. En los dos
 * casos la salida es recargar, no reintentar por dentro.
 */
const LOAD_ERROR = /dynamically imported module|Loading chunk|module script|Failed to fetch/i;

/**
 * El estado del cambio de pantalla. Cada pantalla se trae de la red la
 * primera vez que se abre (`loadComponent` en `app.routes.ts`): con buena
 * señal no se nota, pero con mala son segundos en los que, sin esto, no pasa
 * nada en pantalla y parece que el toque se perdió.
 */
@Injectable({ providedIn: 'root' })
export class Navigation {
  readonly phase = signal<NavigationPhase>('idle');

  /** La dirección que no se pudo abrir, mientras se pueda reintentar. */
  readonly failed = signal<string | null>(null);

  /**
   * Lo que muestra la barra de arriba: la misma espera, salvo cuando ya la
   * está diciendo el elemento que recibió el toque. Dos avisos para una sola
   * espera son uno de más, y el que está donde mira el ojo gana.
   */
  readonly barPhase = computed<NavigationPhase>(() => (this.onElement() ? 'idle' : this.phase()));

  /** El toque de este cambio de pantalla ya se ve en su elemento. */
  private readonly onElement = signal(false);

  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private timers: ReturnType<typeof setTimeout>[] = [];
  /** Veces que falló seguido, sin que nada llegara en medio. */
  private tries = 0;
  /** Reintentar recargando: el trozo que falta no va a aparecer por dentro. */
  private reload = false;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    // Desde que la app tiene el mando, un toque ya se atiende: el aviso lo da
    // el elemento tocado y `index.html` deja de encender la barra.
    void inject(ApplicationRef)
      .whenStable()
      .then(() => this.doc.documentElement.setAttribute('data-ready', ''));

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) this.start();
      else if (event instanceof NavigationError) this.fail(event.url, event.error);
      else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationSkipped
      ) {
        this.done();
      }
    });
  }

  /**
   * Volver a intentarlo. Si lo que faltó fue un trozo del sitio, se recarga la
   * dirección entera para bajarlo de nuevo; si no, se intenta otra vez por
   * dentro y, si tampoco, recargando.
   */
  retry(): void {
    const url = this.failed();
    if (!url) return;
    this.failed.set(null);
    this.phase.set('idle');
    if (this.reload) this.doc.location.assign(url);
    else void this.router.navigateByUrl(url);
  }

  private start(): void {
    this.clear();
    // Si lo anterior falló, el aviso se va con el toque nuevo: ya no habla de
    // lo que está pasando.
    this.failed.set(null);
    this.phase.set('idle');
    this.onElement.set(this.doc.querySelector('[data-busy]') !== null);
    this.timers = [
      setTimeout(() => this.phase.set('loading'), PROGRESS_MS),
      setTimeout(() => this.phase.set('slow'), SLOW_MS),
    ];
  }

  private done(): void {
    this.clear();
    this.unmark();
    this.phase.set('idle');
    this.tries = 0;
    this.reload = false;
  }

  private fail(url: string, error: unknown): void {
    this.clear();
    // Ya no está en camino: lo que toca decir lo dice el aviso con el botón.
    this.unmark();
    this.tries += 1;
    // Un trozo que no está no va a aparecer por dentro; y si ya falló una vez
    // por dentro, tampoco tiene sentido insistir igual.
    this.reload = this.tries > 1 || LOAD_ERROR.test(String((error as Error)?.message ?? error));
    this.failed.set(url);
    this.phase.set('error');
  }

  private clear(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers = [];
  }

  /** Lo que llegó, llegó: el elemento tocado vuelve a ser uno cualquiera. */
  private unmark(): void {
    for (const marked of this.doc.querySelectorAll('[data-busy]')) {
      marked.removeAttribute('data-busy');
    }
  }
}
