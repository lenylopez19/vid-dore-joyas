import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  defaultPack,
  offerLabel,
  productSummary,
  regularPriceLabel,
  type Product,
} from '../../core/catalog/catalog';
import { otherCategories, type Category } from '../../core/catalog/categories';
import { categorySeo, Seo } from '../../core/seo';
import { SHOP } from '../../core/shop';
import { contactLink } from '../../core/whatsapp';
import { Button, Chip, DopPipe, Icon, ProductCard, SiteFooter } from '../../ui';

/**
 * Una sección del catálogo: los brazaletes, un diseño… Es la pantalla a la que
 * llega quien busca «brazaletes dorados» en Google, así que empieza por decir
 * qué hay y termina en el botón de WhatsApp.
 *
 * La sección llega de la ruta (`data`), que se arma con `CATEGORIES`.
 */
@Component({
  selector: 'app-category-page',
  imports: [RouterLink, Button, Chip, DopPipe, Icon, ProductCard, SiteFooter],
  template: `
    <main
      class="mx-auto min-h-dvh max-w-6xl px-5 pt-top-clear pb-[max(2rem,env(safe-area-inset-bottom))]"
    >
      <nav aria-label="Dónde estás">
        <a routerLink="/" class="inline-flex min-h-11 items-center gap-1.5 text-[15px] text-muted">
          <ui-icon name="back" [size]="18" />
          Inicio
        </a>
      </nav>

      <h1 class="mt-1 text-3xl leading-tight font-medium text-balance">
        {{ category().heading }}
      </h1>
      <p class="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{{ category().intro }}</p>

      <ul class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
        @for (product of category().products; track product.slug) {
          <li>
            <ui-product-card
              [name]="product.name"
              [detail]="summary(product)"
              [price]="price(product) | dop"
              [regularPrice]="regularPrice(product)"
              [bestSeller]="product.bestSeller"
              [offer]="offer(product)"
              [image]="product.cardImage"
              [model]="product.model ?? null"
              [link]="['/producto', product.slug]"
            />
          </li>
        }
      </ul>

      @if (others().length > 0) {
        <section class="mt-12" aria-labelledby="more-heading">
          <h2 id="more-heading" class="text-xl font-medium">Más brazaletes</h2>
          <div class="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 scrollbar-none">
            <a uiChip routerLink="/">Todo el catálogo</a>
            @for (other of others(); track other.path) {
              <a uiChip [routerLink]="'/' + other.path">{{ other.name }}</a>
            }
          </div>
        </section>
      }

      <section class="mt-12 flex flex-col items-start gap-4 rounded-3xl bg-base-200 p-6 sm:p-8">
        <p class="max-w-xl text-[17px] leading-relaxed">
          ¿No sabes cuál elegir? Escríbenos y te ayudamos: respondemos
          {{ shop.hours.toLowerCase() }}
        </p>
        <a
          uiButton
          variant="whatsapp"
          size="lg"
          icon="whatsapp"
          [href]="contactLink"
          target="_blank"
          rel="noopener"
        >
          Escríbenos por WhatsApp
        </a>
      </section>
    </main>

    <ui-site-footer />
  `,
})
export class CategoryPage {
  constructor() {
    const seo = inject(Seo);
    // Lo que ven Google y la vista previa de WhatsApp de esta sección.
    effect(() => seo.apply(categorySeo(this.category())));
  }

  /** Llega de la ruta: la arma `CATEGORIES`. */
  readonly category = input.required<Category>();

  protected readonly shop = SHOP;
  protected readonly contactLink = contactLink();
  protected readonly others = computed(() => otherCategories(this.category()));

  protected summary(product: Product): string {
    return productSummary(product);
  }

  protected price(product: Product): number {
    return defaultPack(product).price;
  }

  /** El precio sin descuento, tachado en la tarjeta: solo si el pack que se muestra lo tiene. */
  protected regularPrice(product: Product): string | null {
    return regularPriceLabel(defaultPack(product));
  }

  /** Lo que dice el distintivo de oferta de la tarjeta; vacío si no hay oferta. */
  protected offer(product: Product): string | null {
    return offerLabel(product, defaultPack(product));
  }
}
