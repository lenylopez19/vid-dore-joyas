import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';

/**
 * Un clip corto del brazalete en movimiento: vertical (9:16), sin sonido y en
 * bucle, como un reel.
 *
 * Pesa un par de megas, así que no se baja con la página: el navegador solo
 * pide la foto de portada (`poster`), y el video empieza a bajar cuando se ve
 * en pantalla. Se pausa al salir. Con «reducir movimiento» o con ahorro de
 * datos no arranca solo: salen los controles y lo pone quien quiera verlo.
 *
 * Uso:
 *   <ui-clip src="videos/brazalete-zafiro.mp4" poster="videos/brazalete-zafiro-poster.webp"
 *     label="Brazalete Zafiro en movimiento" />
 */
@Component({
  selector: 'ui-clip',
  template: `
    <video
      #player
      class="size-full object-cover"
      [src]="src()"
      [poster]="poster()"
      [attr.aria-label]="label()"
      [controls]="manual()"
      preload="none"
      loop
      muted
      playsinline
    ></video>
  `,
  host: { class: 'block aspect-9/16 overflow-hidden rounded-3xl bg-base-200' },
})
export class Clip {
  readonly src = input.required<string>();
  /** La foto que se ve mientras el video no ha empezado. */
  readonly poster = input.required<string>();
  /** Qué se ve en el clip, para quien no lo ve. */
  readonly label = input.required<string>();

  /** No arranca solo: se muestran los controles. */
  protected readonly manual = signal(false);

  private readonly player = viewChild.required<ElementRef<HTMLVideoElement>>('player');
  private readonly destroyRef = inject(DestroyRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    afterNextRender(() => {
      if (!this.browser) return;
      const video = this.player().nativeElement;
      // Angular escribe `muted` como atributo; el navegador solo deja arrancar
      // sin toque un video que está en silencio de verdad.
      video.muted = true;

      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const saving =
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ===
        true;
      if (calm || saving) {
        this.manual.set(true);
        return;
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) void video.play().catch(() => this.manual.set(true));
          else video.pause();
        },
        { threshold: 0.5 },
      );
      observer.observe(video);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
