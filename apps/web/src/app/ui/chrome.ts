import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Directive, inject, input, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';

/** Tokens del tema que pueden tocar el borde de arriba de la pantalla. */
export type TopColorToken = 'stage-from' | 'stage-mid';

/** Variable del tema que lee la barra del navegador, por token. */
const VAR: Record<TopColorToken, string> = {
  'stage-from': '--stage-from',
  'stage-mid': '--stage-mid',
};

/**
 * Color del borde de arriba de la pantalla. iOS pinta con él la franja del
 * reloj y el navegador su barra: sin esto, una pantalla que empieza con el
 * escenario gris queda con una franja blanca encima.
 * El color vive en el CSS (`body[data-top]`); aquí solo se marca cuál toca.
 * Uso: <section uiTopColor="stage-from">
 */
@Directive({ selector: '[uiTopColor]' })
export class TopColor implements OnInit, OnDestroy {
  readonly uiTopColor = input.required<TopColorToken>();
  private readonly doc = inject(DOCUMENT);

  /** Al prerenderizar no hay estilos calculados: la marca sí, el color no. */
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  ngOnInit(): void {
    this.doc.body.setAttribute('data-top', this.uiTopColor());
    this.theme(VAR[this.uiTopColor()]);
  }

  ngOnDestroy(): void {
    this.doc.body.removeAttribute('data-top');
    this.theme('--color-base-100');
  }

  private theme(variable: string): void {
    if (!this.browser) return;
    const color = getComputedStyle(this.doc.documentElement).getPropertyValue(variable).trim();
    if (color) this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }
}
