import { booleanAttribute, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIES } from '../core/catalog/categories';
import { deliveryAreasText, SHOP } from '../core/shop';
import { contactLink } from '../core/whatsapp';
import { Icon } from './icon';

/**
 * El pie de la tienda: qué es, adónde envía y adónde se puede ir desde
 * aquí. Es el sitio donde viven en texto los enlaces a las secciones del
 * catálogo, que si no quedarían solo en el sitemap.
 *
 * Con `clear` deja hueco abajo para la barra de pedido que flota en la ficha.
 * Uso: <ui-site-footer /> · <ui-site-footer clear />
 */
@Component({
  selector: 'ui-site-footer',
  imports: [RouterLink, Icon],
  template: `
    <footer class="bg-base-200 px-5 pt-10" [class]="bottom()">
      <div class="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2">
        <div>
          <a routerLink="/" class="text-xl font-medium">{{ shop.name }}</a>
          <p class="mt-1 text-[15px] text-muted">{{ shop.tagline }}.</p>
          <p class="mt-3 text-sm text-muted">Enviamos a {{ areas }}.</p>
          <p class="mt-4 text-sm text-muted">{{ shop.hours }}</p>
          <p class="mt-1 text-sm text-muted">{{ shop.payment }}</p>
        </div>

        <nav aria-labelledby="footer-catalog">
          <h2 id="footer-catalog" class="text-[15px] font-medium">Catálogo</h2>
          <ul class="mt-2 grid text-[15px] text-muted" role="list">
            <li>
              <a routerLink="/" class="inline-flex min-h-10 items-center">Todos los brazaletes</a>
            </li>
            @for (category of categories; track category.path) {
              <li>
                <a [routerLink]="'/' + category.path" class="inline-flex min-h-10 items-center">
                  {{ category.name }}
                </a>
              </li>
            }
          </ul>

          <a
            class="mt-3 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium"
            [href]="contactLink"
            target="_blank"
            rel="noopener"
          >
            <ui-icon name="whatsapp" [size]="18" />
            Escríbenos por WhatsApp
          </a>
        </nav>
      </div>
    </footer>
  `,
  host: { class: 'contents' },
})
export class SiteFooter {
  /** En la ficha, deja sitio a la barra de pedido que flota encima. */
  readonly clear = input(false, { transform: booleanAttribute });

  protected readonly shop = SHOP;
  protected readonly areas = deliveryAreasText();
  protected readonly categories = CATEGORIES;
  protected readonly contactLink = contactLink();
  protected readonly bottom = computed(() =>
    this.clear()
      ? 'pb-[max(12rem,calc(env(safe-area-inset-bottom)+11rem))]'
      : 'pb-[max(3rem,calc(env(safe-area-inset-bottom)+2rem))]',
  );
}
