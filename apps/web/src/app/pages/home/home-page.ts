import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  availableCollections,
  COLLECTION_LABEL,
  defaultPack,
  findPack,
  HIGHLIGHTS,
  offerLabel,
  PRODUCTS,
  productSummary,
  regularPriceLabel,
  type CollectionId,
  type Product,
  type ProductPack,
} from '../../core/catalog/catalog';
import { FAQ } from '../../core/faq';
import { formatDop } from '../../core/money';
import { productRating } from '../../core/reviews';
import { homeSeo, Seo } from '../../core/seo';
import { DELIVERY_ZONES, SHOP } from '../../core/shop';
import {
  CLOSING,
  MANIFESTO,
  MODEL,
  MODEL_VIEWS,
  MOMENTS,
  MOTION,
  MOTION_CLIPS,
  SEALS,
  VERSUS,
} from '../../core/story';
import { contactLink, orderMessage, toOrderItem, whatsappLink } from '../../core/whatsapp';
import {
  Button,
  Carousel,
  Chip,
  Clip,
  DopPipe,
  Dots,
  Highlight,
  Icon,
  IconButton,
  Model,
  Photo,
  ProductBubble,
  ProductCard,
  ProductPicker,
  Seal,
  SiteFooter,
  Slide,
  Switch,
  Versus,
  type IconName,
} from '../../ui';

type Filter = 'all' | CollectionId;

const STEPS: readonly { icon: IconName; title: string; text: string }[] = [
  { icon: 'gem', title: 'Elige tu color', text: 'Y cuántos quieres: uno, dos o tres.' },
  {
    icon: 'whatsapp',
    title: 'Envíalo por WhatsApp',
    text: 'El pedido ya va escrito: solo tocas enviar.',
  },
  {
    icon: 'truck',
    title: 'Paga al recibir',
    text: `Llega a cualquier parte del país en ${SHOP.deliveryShort}.`,
  },
];

@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    Button,
    Carousel,
    Chip,
    Clip,
    DopPipe,
    Dots,
    Highlight,
    Icon,
    IconButton,
    Model,
    Photo,
    ProductBubble,
    ProductCard,
    ProductPicker,
    Seal,
    SiteFooter,
    Slide,
    Switch,
    Versus,
  ],
  template: `
    <main class="min-h-dvh bg-base-100 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <!-- El título de la pantalla. No se dibuja: en la portada lo dicen las
           brazaletes, pero el buscador y el lector de pantalla lo necesitan. -->
      <h1 class="sr-only">{{ shop.name }} · {{ shop.tagline }}</h1>

      <!-- Escenario: el brazalete destacado, a pantalla casi completa. -->
      <!-- Sin uiTopColor: aquí la foto llega hasta arriba y no tiene un
           fondo liso que igualar, así que los bordes del navegador se quedan
           en el blanco de la página. -->
      <section
        class="relative isolate overflow-hidden bg-linear-to-b from-stage-from via-stage-mid to-base-100"
        aria-label="Destacados"
      >
        <header
          class="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-6xl items-start justify-between gap-4 px-5 pt-top-clear"
        >
          <!-- En cristal: debajo no hay fondo liso, hay foto. -->
          <div class="frosted min-w-0 rounded-3xl px-4 py-2">
            <p class="text-[17px] leading-snug font-medium">{{ shop.name }}</p>
            <p class="text-[13px] leading-snug">{{ shop.deliveryPromise }}</p>
          </div>
          <a
            uiIconButton
            variant="frosted"
            icon="whatsapp"
            label="Escríbenos por WhatsApp"
            [href]="contactLink"
            target="_blank"
            rel="noopener"
          ></a>
        </header>

        <ui-carousel #hero="uiCarousel" label="Brazaletes destacados" [count]="featured.length">
          @for (product of featured; track product.slug; let first = $first) {
            <article
              uiSlide
              class="relative h-[78svh] max-h-192 min-h-132 overflow-hidden md:basis-1/2 xl:basis-1/3 2xl:basis-1/4"
            >
              <a
                [routerLink]="['/producto', product.slug]"
                class="absolute inset-0"
                [attr.aria-label]="'Ver ' + product.name"
              >
                <!-- La foto es la segunda imagen: se ve al elegirla en el
                     interruptor (o siempre, si el producto no trae modelo).
                     Ocupa la pantalla de ancho en el móvil; desde md la
                     diapositiva es media pantalla y la foto va a su altura. -->
                <ui-photo
                  class="size-full transition-opacity duration-500"
                  [class.opacity-0]="showsModel(product)"
                  [src]="product.images[0].src"
                  [alt]="product.images[0].alt"
                  sizes="(min-width: 768px) 59vh, 100vw"
                  [priority]="first && !product.model"
                  imgClass="mx-auto block size-full rise-less object-cover object-top md:w-auto md:fade-x"
                />
                <!-- La primera imagen: el brazalete en 3D, girando. Un cuadrado
                     centrado, con el aro un poco por encima del medio de la
                     diapositiva; abajo queda el widget de pedido. -->
                @if (product.model; as model) {
                  <ui-model
                    class="absolute top-[39%] left-1/2 w-full max-w-[48svh] -translate-x-1/2 -translate-y-[40%] transition-opacity duration-500"
                    [class.opacity-0]="!showsModel(product)"
                    [gems]="model.gems"
                    [poster]="model.poster"
                    sizes="(min-width: 768px) 48vh, 100vw"
                    [priority]="first"
                    [label]="product.name + ', ' + views.model + ' girando'"
                    [paused]="prefersPhoto(product)"
                  />
                }
              </a>
              <div
                class="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-linear-to-b from-transparent to-base-100"
              ></div>

              <!-- Modelo 3D o foto: arriba a la derecha, debajo de la
                   cabecera. Ahí no tapa el brazalete ni en el modelo ni en
                   la foto. -->
              @if (product.model) {
                <div class="pointer-events-none absolute inset-x-5 top-0 flex justify-end pt-top-clear">
                  <ui-switch
                    class="pointer-events-auto mt-17"
                    [label]="views.heading + ' el ' + product.name"
                    [options]="viewOptions"
                    [selected]="prefersPhoto(product) ? 'photo' : 'model'"
                    (pick)="chooseView(product, $event)"
                  />
                </div>
              }

              <div class="absolute inset-x-5 bottom-14 mx-auto flex max-w-md">
                <ui-product-picker
                  [packs]="product.packs"
                  [selectedId]="chosen(product).id"
                  [name]="product.name"
                  [detail]="product.color"
                  [image]="product.cardImage"
                  [model]="product.model ?? null"
                  [link]="['/producto', product.slug]"
                  [orderHref]="orderLink(product)"
                  [orderLabel]="orderLabel(product)"
                  [bestSeller]="product.bestSeller"
                  [offer]="chosenOffer(product)"
                  (pick)="choose(product, $event)"
                />
              </div>
            </article>
          }
        </ui-carousel>

        @if (hero.stops() > 1) {
          <div class="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
            <ui-dots [count]="hero.stops()" [active]="hero.index()" />
          </div>
          <div class="absolute inset-x-6 top-1/2 z-20 hidden justify-between md:flex">
            <button
              uiIconButton
              variant="frosted"
              icon="back"
              label="Anterior"
              [disabled]="hero.index() === 0"
              (click)="hero.goTo(hero.index() - 1)"
            ></button>
            <button
              uiIconButton
              variant="frosted"
              icon="next"
              label="Siguiente"
              [disabled]="hero.index() === hero.stops() - 1"
              (click)="hero.goTo(hero.index() + 1)"
            ></button>
          </div>
        }
      </section>

      <!-- La promesa, en una frase, y los cuatro sellos que quitan el miedo a
           pedir. Sale de core/story.ts. -->
      <section class="mx-auto max-w-6xl px-5 pt-6" aria-labelledby="manifesto-heading">
        <h2
          id="manifesto-heading"
          class="max-w-2xl text-[28px] leading-tight font-medium text-balance sm:text-4xl"
        >
          {{ manifesto.heading }}
        </h2>
        <p class="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{{ manifesto.text }}</p>
        <ul class="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4" role="list">
          @for (seal of seals; track seal.title) {
            <li>
              <ui-seal [icon]="seal.icon" [title]="seal.title">{{ seal.text }}</ui-seal>
            </li>
          }
        </ul>
      </section>

      <!-- Los colores, de un vistazo: cada burbuja lleva a su ficha. -->
      <section
        id="colores"
        class="mx-auto max-w-6xl scroll-mt-4 px-5 pt-8"
        aria-labelledby="colors-heading"
      >
        <h2 id="colors-heading" class="flex min-h-11 items-center text-xl font-medium">
          Elige tu color
        </h2>

        <ul class="-mx-5 mt-3 flex gap-4 overflow-x-auto px-5 pb-2 scrollbar-none" role="list">
          @for (product of products; track product.slug) {
            <li>
              <a [routerLink]="['/producto', product.slug]" class="block w-28 rounded-2xl">
                <ui-product-bubble [image]="product.cardImage">
                  <span class="text-[15px] leading-tight text-balance">{{ product.color }}</span>
                </ui-product-bubble>
              </a>
            </li>
          }
        </ul>
      </section>

      <!-- Catálogo completo, filtrado por diseño cuando haya más de uno. -->
      <section class="mx-auto max-w-6xl px-5 pt-10" aria-labelledby="catalog-heading">
        <h2 id="catalog-heading" class="text-xl font-medium">Catálogo</h2>

        @if (filters.length) {
          <div
            class="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 scrollbar-none"
            role="group"
            aria-label="Filtrar por diseño"
          >
            @for (item of filters; track item.id) {
              <button uiChip [selected]="filter() === item.id" (click)="filter.set(item.id)">
                {{ item.label }}
              </button>
            }
          </div>
        }

        <p class="mt-5 text-center text-sm text-muted" aria-live="polite">
          {{ catalog().length }} {{ catalog().length === 1 ? 'resultado' : 'resultados' }}
        </p>

        <ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
          @for (product of catalog(); track product.slug) {
            <li>
              <ui-product-card
                [name]="product.name"
                [detail]="summary(product)"
                [price]="price(product) | dop"
                [regularPrice]="regularPrice(product)"
                [bestSeller]="product.bestSeller"
                [offer]="offer(product)"
                [rating]="rating(product)"
                [image]="product.cardImage"
                [model]="product.model ?? null"
                [link]="['/producto', product.slug]"
              />
            </li>
          }
        </ul>
      </section>

      <!-- El brazalete en movimiento: una fila con el clip de cada color que
           lo tiene y los videos de redes, cada uno con el enlace a su ficha.
           Sale de core/story (MOTION_CLIPS). Cada video baja solo al verse. -->
      @if (clips.length > 0) {
        <section class="mx-auto max-w-6xl px-5 pt-12" aria-labelledby="motion-heading">
          <h2
            id="motion-heading"
            class="text-[26px] leading-tight font-medium text-balance sm:text-3xl"
          >
            {{ motion.heading }}
          </h2>
          <p class="mt-3 max-w-md text-[17px] leading-relaxed text-muted">{{ motion.text }}</p>

          <ul
            class="-mx-5 mt-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 scrollbar-none"
            role="list"
          >
            @for (clip of clips; track clip.id) {
              <li class="w-56 shrink-0 snap-start sm:w-60">
                <ui-clip [src]="clip.src" [poster]="clip.poster" [label]="clip.label" />
                @if (clip.slug; as slug) {
                  <a uiButton class="mt-3 w-full" [routerLink]="['/producto', slug]">
                    {{ clip.cta }}
                  </a>
                } @else {
                  <a uiButton class="mt-3 w-full" routerLink="/" fragment="colores">
                    {{ clip.cta }}
                  </a>
                }
              </li>
            }
          </ul>
          <p class="mt-2 text-[13px] text-muted">
            {{ clips.length > 1 ? motion.notes : motion.note }}
          </p>
        </section>
      }

      <!-- Por qué este brazalete: lo que se siente, con el dato que lo sostiene.
           Son los mismos motivos de la ficha (core/catalog). -->
      <section class="mx-auto max-w-6xl px-5 pt-12" aria-labelledby="why-heading">
        <h2 id="why-heading" class="text-xl font-medium">Por qué te va a enamorar</h2>
        <ul class="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="list">
          @for (highlight of highlights; track highlight.title) {
            <li>
              <ui-highlight [icon]="highlight.icon" [title]="highlight.title">
                {{ highlight.text }}
              </ui-highlight>
            </li>
          }
        </ul>
      </section>

      <!-- El dolor de siempre y la respuesta. Sale de core/story.ts. -->
      <section class="mx-auto max-w-6xl px-5 pt-12" aria-labelledby="versus-heading">
        <h2
          id="versus-heading"
          class="max-w-2xl text-[26px] leading-tight font-medium text-balance sm:text-3xl"
        >
          {{ versus.heading }}
        </h2>
        <p class="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{{ versus.intro }}</p>
        <ul class="mt-5 grid gap-2 sm:grid-cols-2" role="list">
          @for (row of versus.rows; track row.topic) {
            <li>
              <ui-versus
                [topic]="row.topic"
                [theirs]="row.theirs"
                [theirsLabel]="versus.theirs"
                [oursLabel]="versus.ours"
              >
                {{ row.ours }}
              </ui-versus>
            </li>
          }
        </ul>
      </section>

      <!-- Para cuándo es: para todo, contado en cuatro escenas. -->
      <section class="mx-auto max-w-6xl px-5 pt-12" aria-labelledby="moments-heading">
        <h2 id="moments-heading" class="text-xl font-medium">Hecho para tus momentos</h2>
        <ul class="mt-4 grid gap-2 sm:grid-cols-2" role="list">
          @for (moment of moments; track moment.title) {
            <li>
              <ui-highlight [icon]="moment.icon" [title]="moment.title">
                {{ moment.text }}
              </ui-highlight>
            </li>
          }
        </ul>
      </section>

      <!-- Cómo se pide. -->
      <section class="mx-auto max-w-6xl px-5 pt-12" aria-labelledby="how-heading">
        <h2 id="how-heading" class="text-xl font-medium">Cómo pedir</h2>
        <ol class="mt-4 grid gap-3 sm:grid-cols-3" role="list">
          @for (step of steps; track step.title; let index = $index) {
            <li
              class="flex items-center gap-4 rounded-3xl bg-base-200 p-4 sm:flex-col sm:items-start"
            >
              <span
                class="flex size-12 shrink-0 items-center justify-center rounded-full bg-base-100"
              >
                <ui-icon [name]="step.icon" [size]="22" />
              </span>
              <span>
                <span class="block text-base font-medium">{{ index + 1 }}. {{ step.title }}</span>
                <span class="block text-sm text-muted">{{ step.text }}</span>
              </span>
            </li>
          }
        </ol>
      </section>

      <!-- Hasta dónde llega el pedido, cuándo y qué cuesta llevarlo. Sale de
           core/shop.ts. -->
      <section class="mx-auto max-w-6xl px-5 pt-10" aria-labelledby="zones-heading">
        <h2 id="zones-heading" class="text-xl font-medium">Envíos</h2>
        <p class="mt-2 text-[15px] text-muted">{{ shop.deliveryDetail }}</p>
        <ul class="mt-4 grid gap-3 sm:grid-cols-2" role="list">
          @for (zone of zones; track zone.name) {
            <li class="rounded-3xl bg-base-200 p-4">
              <p class="flex items-center gap-2 text-base font-medium">
                <ui-icon name="pin" [size]="18" />
                {{ zone.name }}
              </p>
              <p class="mt-1 text-[15px]">{{ zone.places }}</p>
              <p class="mt-3 flex items-start gap-2 text-sm text-muted">
                <ui-icon name="clock" [size]="16" class="mt-px shrink-0" />
                {{ zone.when }}
              </p>
              <p class="mt-1 flex items-start gap-2 text-sm text-muted">
                <ui-icon name="truck" [size]="16" class="mt-px shrink-0" />
                {{ zone.cost }}
              </p>
            </li>
          }
        </ul>
      </section>

      <!-- Lo que preguntan antes de pedir. Está escrito aquí, a la vista, y
           sale igual en los datos estructurados (core/seo.ts): es lo que
           citan Google y los asistentes de IA. Sale de core/faq.ts. -->
      <section class="mx-auto max-w-6xl px-5 pt-10" aria-labelledby="faq-heading">
        <h2 id="faq-heading" class="text-xl font-medium">Preguntas frecuentes</h2>
        <dl class="mt-4 grid gap-3 sm:grid-cols-2">
          @for (item of faq; track item.question) {
            <div class="rounded-3xl bg-base-200 p-4">
              <dt class="text-base font-medium">{{ item.question }}</dt>
              <dd class="mt-1 text-[15px] text-muted">{{ item.answer }}</dd>
            </div>
          }
        </dl>
      </section>

      <!-- La última palabra: ya solo falta elegir. -->
      <section class="mx-auto max-w-6xl px-5 pt-12" aria-labelledby="closing-heading">
        <div
          class="flex flex-col items-start gap-4 rounded-4xl bg-neutral p-7 text-neutral-content sm:p-10"
        >
          <h2
            id="closing-heading"
            class="text-[28px] leading-tight font-medium text-balance sm:text-4xl"
          >
            {{ closing.heading }}
          </h2>
          <p class="max-w-xl text-[17px] leading-relaxed">{{ closing.text }}</p>
          <div class="mt-1 flex flex-wrap gap-2">
            <a uiButton size="lg" routerLink="/" fragment="colores">Elegir mi color</a>
            <a
              uiButton
              variant="whatsapp"
              size="lg"
              icon="whatsapp"
              [href]="contactLink"
              target="_blank"
              rel="noopener"
            >
              Escríbenos
            </a>
          </div>
        </div>
      </section>
    </main>

    <ui-site-footer />
  `,
})
export class HomePage {
  constructor() {
    // Lo que ven Google y la vista previa de WhatsApp de esta pantalla.
    inject(Seo).apply(homeSeo());
  }

  protected readonly shop = SHOP;
  protected readonly contactLink = contactLink();
  protected readonly steps = STEPS;
  protected readonly manifesto = MANIFESTO;
  protected readonly seals = SEALS;
  protected readonly highlights = HIGHLIGHTS;
  protected readonly versus = VERSUS;
  protected readonly moments = MOMENTS;
  protected readonly motion = MOTION;
  protected readonly views = MODEL;
  /** Las dos imágenes de cada destacado: primero el modelo 3D, después la foto. */
  protected readonly viewOptions = MODEL_VIEWS;
  /** El primer color que ya tiene clip; sin ninguno, la sección no sale. */
  protected readonly clips = MOTION_CLIPS;
  protected readonly closing = CLOSING;
  protected readonly zones = DELIVERY_ZONES;
  protected readonly faq = FAQ;
  /** La nota del brazalete para su tarjeta; `null` mientras no haya opiniones. */
  protected readonly rating = productRating;
  protected readonly products = PRODUCTS;
  protected readonly featured = PRODUCTS.filter((product) => product.featured);

  /**
   * Filtro por diseño del catálogo de abajo. Con un solo diseño en el catálogo
   * no hay nada que filtrar: las pastillas no salen.
   */
  protected readonly filters: readonly { id: Filter; label: string }[] =
    availableCollections().length > 1
      ? [
          { id: 'all', label: 'Todo' },
          ...availableCollections().map((collection) => ({
            id: collection,
            label: COLLECTION_LABEL[collection],
          })),
        ]
      : [];
  protected readonly filter = signal<Filter>('all');
  protected readonly catalog = computed(() => {
    const filter = this.filter();
    return filter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.collections.includes(filter));
  });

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

  /** Los destacados en los que se pidió ver la foto, por slug. */
  private readonly photos = signal<ReadonlySet<string>>(new Set());

  /** En este destacado se eligió la foto en vez del modelo. */
  protected prefersPhoto(product: Product): boolean {
    return this.photos().has(product.slug);
  }

  /** Lo que se ve ahora es el modelo; si no, la foto. */
  protected showsModel(product: Product): boolean {
    return !!product.model && !this.prefersPhoto(product);
  }

  protected chooseView(product: Product, view: string): void {
    this.photos.update((photos) => {
      const next = new Set(photos);
      if (view === 'photo') next.add(product.slug);
      else next.delete(product.slug);
      return next;
    });
  }

  /** Pack elegido en cada destacado, por slug. Vacío: el de por defecto. */
  private readonly picked = signal<ReadonlyMap<string, string>>(new Map());

  /** El pack que se muestra y se pide en el destacado de este producto. */
  protected chosen(product: Product): ProductPack {
    const packId = this.picked().get(product.slug);
    return (packId && findPack(product, packId)) || defaultPack(product);
  }

  /** El distintivo de oferta del destacado: habla del pack elegido aquí. */
  protected chosenOffer(product: Product): string | null {
    return offerLabel(product, this.chosen(product));
  }

  protected choose(product: Product, packId: string): void {
    this.picked.update((picked) => new Map(picked).set(product.slug, packId));
  }

  /** El pedido de este brazalete, con el pack elegido aquí. */
  protected orderLink(product: Product): string {
    return whatsappLink(orderMessage([toOrderItem(product, this.chosen(product), 1)]));
  }

  /** Lo que oye quien usa lector de pantalla en el botón de pedir. */
  protected orderLabel(product: Product): string {
    const pack = this.chosen(product);
    return `Pedir ${product.name} por WhatsApp, ${pack.label}, ${formatDop(pack.price)}`;
  }
}
