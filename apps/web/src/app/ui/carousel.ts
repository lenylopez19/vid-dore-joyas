import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

/** Lo que hay que arrastrar para que cuente como pasar de foto. */
const SWIPE = 40;
/** Píxeles de tolerancia antes de considerar que fue arrastre y no un toque. */
const SLOP = 6;
/** Margen para devolver el ajuste cuando el navegador no avisa del final. */
const SETTLE_MS = 600;

/**
 * Carrusel que se desliza con el dedo (scroll con ajuste) y también
 * arrastrando con el ratón. Cada diapositiva decide su ancho, así que en
 * pantallas anchas pueden verse varias a la vez. Expone la diapositiva
 * visible, cuántas caben y `goTo()` para flechas o puntos.
 * Uso:
 *   <ui-carousel #photos="uiCarousel" label="Fotos" [count]="3">
 *     <img uiSlide class="md:basis-1/2" … />
 *   </ui-carousel>
 *   <ui-dots [count]="photos.stops()" [active]="photos.index()" />
 */
@Component({
  selector: 'ui-carousel',
  exportAs: 'uiCarousel',
  template: `<ng-content />`,
  host: {
    class: 'flex cursor-grab overflow-x-auto overscroll-x-contain scrollbar-none',
    '[class]': 'hostClass()',
    role: 'region',
    'aria-roledescription': 'carrusel',
    '[attr.aria-label]': 'label()',
    tabindex: '0',
    '(scroll)': 'sync()',
    '(pointerdown)': 'begin($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'release($event)',
    '(pointercancel)': 'release($event)',
    '(dragstart)': 'cancelNativeDrag($event)',
  },
})
export class Carousel {
  readonly label = input.required<string>();
  /** Cuántas diapositivas lleva dentro: con esto sabe dónde está el final. */
  readonly count = input.required<number>();

  /** La primera de las diapositivas que se ven. */
  readonly index = signal(0);
  /** Cuántas caben a la vez; cambia con el ancho de la pantalla. */
  readonly perView = signal(1);
  /** Posiciones a las que llega el carrusel: una por cada punto. */
  readonly stops = computed(() => Math.max(1, this.count() - this.perView() + 1));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Mientras se arrastra: cambia el cursor y bloquea la selección de texto. */
  private readonly dragging = signal(false);
  /** Mientras dura el arrastre y el deslizamiento final, el ajuste estorba. */
  private readonly loose = signal(false);

  protected readonly hostClass = computed(() => {
    const snap = this.loose() ? '' : 'snap-x snap-mandatory';
    return this.dragging() ? `${snap} cursor-grabbing select-none` : snap;
  });

  /** Posición del puntero y del scroll al apretar el botón. */
  private origin = 0;
  private from = 0;
  /** Botón apretado, aunque todavía no se haya movido lo suficiente. */
  private pressed = false;
  /** Hubo arrastre: el clic que viene después no debe abrir el enlace. */
  private swiped = false;
  private settling?: ReturnType<typeof setTimeout>;

  constructor() {
    const destroyRef = inject(DestroyRef);

    // Medir y escuchar es cosa del navegador: al prerenderizar no hay ancho
    // que medir y el carrusel sale quieto en su primera diapositiva.
    afterNextRender(() => {
      // En captura, para llegar antes que el enlace que cubre la diapositiva.
      this.host.addEventListener(
        'click',
        (event) => {
          if (!this.swiped) return;
          this.swiped = false;
          event.preventDefault();
          event.stopPropagation();
        },
        { capture: true },
      );

      // Al cambiar el ancho cambia cuántas diapositivas caben y dónde quedan.
      const sizes = new ResizeObserver(() => this.measure());
      sizes.observe(this.host);
      destroyRef.onDestroy(() => sizes.disconnect());
    });

    destroyRef.onDestroy(() => clearTimeout(this.settling));
  }

  /** Lo que avanza el carrusel de una diapositiva a la siguiente. */
  private step(): number {
    const first = this.host.firstElementChild as HTMLElement | null;
    if (!first) return this.host.clientWidth;
    const second = first.nextElementSibling as HTMLElement | null;
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    return step > 0 ? step : this.host.clientWidth;
  }

  private measure(): void {
    const width = this.host.clientWidth;
    const step = this.step();
    if (width > 0 && step > 0) this.perView.set(Math.max(1, Math.round(width / step)));
    this.sync();
  }

  protected sync(): void {
    const step = this.step();
    if (step > 0) this.index.set(Math.round(this.host.scrollLeft / step));
  }

  /** El dedo ya desliza solo; esto es para el ratón y el lápiz. */
  protected begin(event: PointerEvent): void {
    this.swiped = false;
    if (event.pointerType === 'touch' || event.button !== 0) return;
    clearTimeout(this.settling);
    this.origin = event.clientX;
    this.from = this.host.scrollLeft;
    this.pressed = true;
  }

  protected move(event: PointerEvent): void {
    if (!this.pressed) return;
    const distance = event.clientX - this.origin;

    // El arrastre no empieza hasta pasar el umbral: así un clic sigue siendo
    // un clic y llega al enlace de la diapositiva.
    if (!this.dragging()) {
      if (Math.abs(distance) <= SLOP) return;
      this.swiped = true;
      this.dragging.set(true);
      this.loose.set(true);
      this.host.setPointerCapture(event.pointerId);
      getSelection()?.removeAllRanges();
    }

    this.host.scrollLeft = this.from - distance;
  }

  protected release(event: PointerEvent): void {
    if (!this.pressed) return;
    this.pressed = false;
    if (!this.dragging()) return;
    this.dragging.set(false);
    if (this.host.hasPointerCapture(event.pointerId)) {
      this.host.releasePointerCapture(event.pointerId);
    }

    const step = this.step();
    if (step <= 0) {
      this.loose.set(false);
      return;
    }

    const start = Math.round(this.from / step);
    const distance = event.clientX - this.origin;
    const nearest = Math.round(this.host.scrollLeft / step);
    // Un empujón corto también pasa de foto.
    const target =
      Math.abs(distance) > SWIPE && nearest === start ? start - Math.sign(distance) : nearest;

    this.goTo(target);
    this.settling = setTimeout(() => this.loose.set(false), SETTLE_MS);
  }

  /** Sin esto el navegador intenta arrastrar la foto en vez del carrusel. */
  protected cancelNativeDrag(event: Event): void {
    event.preventDefault();
  }

  goTo(index: number): void {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.host.scrollTo({
      left: Math.min(Math.max(index, 0), this.stops() - 1) * this.step(),
      behavior: reduced ? 'auto' : 'smooth',
    });
  }
}

/**
 * Cada panel del carrusel. Por defecto ocupa todo el ancho; con una base por
 * tamaño de pantalla (`md:basis-1/2`) caben varios a la vez. Crece solo
 * cuando sobra sitio, para que pocas diapositivas no dejen un hueco.
 */
@Directive({
  selector: '[uiSlide]',
  host: { class: 'shrink-0 grow basis-full snap-start' },
})
export class Slide {}

/** Puntos del carrusel. Solo indican la posición: se avanza deslizando o con las flechas. */
@Component({
  selector: 'ui-dots',
  template: `
    @for (dot of dots(); track dot) {
      <span
        class="h-1.5 rounded-full transition-all duration-200"
        [class]="dot === active() ? 'w-5 bg-base-content/85' : 'w-1.5 bg-base-content/30'"
      ></span>
    }
  `,
  host: {
    class: 'frosted inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2',
    'aria-hidden': 'true',
  },
})
export class Dots {
  readonly count = input.required<number>();
  readonly active = input(0);
  protected readonly dots = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
