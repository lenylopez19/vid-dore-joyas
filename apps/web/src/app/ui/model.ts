import {
  afterNextRender,
  booleanAttribute,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { BraceletStudio, Rgb } from './model/renderer';
import { Photo } from './photo';

/** Más densidad que esta no se nota en un brazalete que gira, y cuesta batería. */
const MAX_DENSITY = 2;

/** Lo que hace falta para pintar el modelo de un brazalete (`model` del producto). */
export interface ModelSource {
  /** El color de las piedras: uno, o dos que se alternan. */
  gems: readonly Rgb[];
  /** La imagen fija del modelo: el mismo brazalete, en la pose en que arranca. */
  poster: string;
  /** El brazalete «puesto», de canto: la imagen que abraza el extremo del widget de pedido. */
  worn: string;
}

/**
 * El brazalete en tres dimensiones, girando despacio, con el oro reflejando y
 * las piedras destellando. Es un modelo dibujado a partir de las fotos (no una
 * foto ni una grabación) y la pantalla que lo usa lo dice.
 *
 * Siempre es un cuadrado, con el aro centrado a un 40 % del alto y la sombra
 * debajo; el tamaño y el sitio los pone quien lo usa.
 *
 * Lo primero que se ve es su imagen fija (`poster`), que llega con la página:
 * es el mismo modelo, en la misma pose en que arranca el giro. El código que
 * pinta (`ui/model/`) se pide aparte la primera vez que un modelo entra en
 * pantalla, y cuando ya hay un cuadro pintado ocupa el sitio de la imagen:
 * como son iguales, no se nota el cambio, solo que empieza a moverse.
 *
 * Solo gira mientras se ve. Con «reducir movimiento», o si este navegador no
 * puede (sin WebGL 2), se queda la imagen fija y no se pide nada.
 *
 * Uso:
 *   <ui-model class="w-64" [gems]="model.gems" [poster]="model.poster"
 *     sizes="256px" label="Brazalete Zafiro, modelo 3D girando" />
 */
@Component({
  selector: 'ui-model',
  imports: [Photo],
  // El cuadrado va dentro: así quien usa el modelo puede colocarlo como
  // quiera (también con `absolute`) sin pelearse con lo de aquí.
  template: `
    <span class="relative block aspect-square">
      <ui-photo
        class="absolute inset-0"
        [class.invisible]="painted()"
        [src]="poster()"
        [sizes]="sizes()"
        [priority]="priority()"
        square
        imgClass="size-full"
      />
      <canvas
        #stage
        class="absolute inset-0 size-full"
        [class.invisible]="!painted()"
        aria-hidden="true"
      ></canvas>
    </span>
  `,
  host: {
    class: 'block',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
})
export class Model {
  readonly gems = input.required<readonly Rgb[]>();
  readonly poster = input.required<string>();
  /** Con qué ancho se va a ver, como en `ui-photo`. */
  readonly sizes = input.required<string>();
  /** Qué se ve, para quien no lo ve. Vacío si a su lado ya lo dice el texto. */
  readonly label = input('');
  /** El modelo que ya se ve al abrir la pantalla: su imagen fija se pide de las primeras. */
  readonly priority = input(false, { transform: booleanAttribute });
  /** En pausa no gira ni gasta: para cuando hay otra cosa encima. */
  readonly paused = input(false, { transform: booleanAttribute });

  /** Ya hay un cuadro pintado: el lienzo toma el sitio de la imagen fija. */
  protected readonly painted = signal(false);

  private readonly stage = viewChild.required<ElementRef<HTMLCanvasElement>>('stage');
  private readonly destroyRef = inject(DestroyRef);

  private studio: BraceletStudio | null = null;
  private context: CanvasRenderingContext2D | null = null;
  /** Ya se pidió el código que pinta: no se pide dos veces. */
  private asked = false;
  /** No se puede pintar (o ya no): se queda lo que haya a la vista. */
  private dead = false;
  private visible = false;
  private frame = 0;
  /** Segundos de giro. Empieza en 0, la pose de la imagen fija, y al volver de una pausa sigue donde iba. */
  private turned = 0;
  private last = 0;
  /** Ya está en el navegador: al compilar las pantallas no hay lienzo que pintar. */
  private live = false;

  constructor() {
    afterNextRender(() => {
      const canvas = this.stage().nativeElement;
      this.live = true;
      // Con «reducir movimiento» la imagen fija ya es todo lo que hay que ver.
      this.dead = matchMedia('(prefers-reduced-motion: reduce)').matches;

      const seen = new IntersectionObserver(
        ([entry]) => {
          this.visible = entry?.isIntersecting ?? false;
          this.sync();
        },
        { threshold: 0.05 },
      );
      seen.observe(canvas);

      const sized = new ResizeObserver(() => this.fit());
      sized.observe(canvas);

      this.destroyRef.onDestroy(() => {
        seen.disconnect();
        sized.disconnect();
        cancelAnimationFrame(this.frame);
        this.dead = true;
      });
    });

    // Al pasar de un color a otro, el mismo modelo cambia de piedras; y al
    // pausar o reanudar desde fuera, se detiene o sigue.
    effect(() => {
      this.gems();
      this.paused();
      if (this.painted()) this.paint();
      this.sync();
    });
  }

  /** Pone en marcha o detiene el giro según se vea o no. */
  private sync(): void {
    if (!this.live) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.visible || this.paused() || this.dead) return;
    if (!this.studio) {
      void this.load();
      return;
    }
    this.last = performance.now();
    const tick = (now: number) => {
      // El primer cuadro es la pose de la imagen fija: el giro arranca desde
      // ahí. Y si la pestaña estuvo en segundo plano, no da un salto.
      if (this.painted()) this.turned += Math.min((now - this.last) / 1000, 0.1);
      this.last = now;
      if (this.paint()) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private async load(): Promise<void> {
    if (this.asked) return;
    this.asked = true;
    try {
      const { braceletStudio } = await import('./model/renderer');
      this.studio = braceletStudio();
      this.context = this.stage().nativeElement.getContext('2d');
    } catch {
      this.studio = null;
    }
    if (!this.studio || !this.context) {
      this.dead = true;
      return;
    }
    this.fit();
    this.sync();
  }

  /** Pinta el cuadro de ahora. Si no se pudo, ya no se intenta más. */
  private paint(): boolean {
    if (!this.studio || !this.context || this.dead) return false;
    if (this.studio.paint(this.context, this.gems(), this.turned)) {
      if (!this.painted()) this.painted.set(true);
      return true;
    }
    this.dead = true;
    return false;
  }

  /** Ajusta los píxeles del lienzo al sitio que ocupa en la pantalla. */
  private fit(): void {
    if (!this.studio) return;
    const canvas = this.stage().nativeElement;
    const density = Math.min(devicePixelRatio || 1, MAX_DENSITY);
    const size = Math.max(1, Math.round(canvas.clientWidth * density));
    if (canvas.width === size && canvas.height === size) return;
    canvas.width = canvas.height = size;
    // Cambiar el tamaño borra el lienzo: si ya se veía, se repinta en el acto.
    if (this.painted()) this.paint();
  }
}
