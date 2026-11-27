import { afterNextRender, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

/**
 * Avisa cuando el elemento entra o sale de la pantalla. La ficha del producto
 * lo usa para sacar abajo el widget de pedido en cuanto el de arriba se va.
 * Uso: <div uiInView (inView)="visible.set($event)">
 */
@Directive({ selector: '[uiInView]' })
export class InView {
  /** Verdadero mientras se vea alguna parte del elemento. */
  readonly inView = output<boolean>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const observer = new IntersectionObserver(
        ([entry]) => this.inView.emit(entry?.isIntersecting ?? true),
        { threshold: 0 },
      );
      observer.observe(this.host.nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
