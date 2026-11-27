import { Location } from '@angular/common';
import { Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { findPack, findProduct, offerLabel, PRODUCTS } from '../../core/catalog/catalog';
import { productCategories } from '../../core/catalog/categories';
import { Notifier } from '../../core/notifier';
import { formatDop } from '../../core/money';
import { productRating, productReviews, reviewDate, type Review } from '../../core/reviews';
import { productSeo, Seo } from '../../core/seo';
import { DELIVERY_ZONES, SHOP } from '../../core/shop';
import { MODEL, MODEL_VIEWS, MOTION, SEALS, VERSUS } from '../../core/story';
import { orderMessage, toOrderItem, whatsappLink } from '../../core/whatsapp';
import {
  ActionBar,
  Button,
  Carousel,
  Chip,
  Clip,
  Disclosure,
  Dots,
  Highlight,
  Icon,
  IconButton,
  Model,
  Photo,
  ProductBubble,
  Seal,
  SiteFooter,
  Slide,
  Spec,
  Stars,
  InView,
  ProductPicker,
  Switch,
  Tag,
  Versus,
} from '../../ui';

@Component({
  selector: 'app-product-page',
  imports: [
    RouterLink,
    ActionBar,
    Button,
    Carousel,
    Chip,
    Clip,
    Disclosure,
    Dots,
    Highlight,
    Icon,
    IconButton,
    Model,
    Photo,
    ProductBubble,
    Seal,
    SiteFooter,
    Stars,
    Slide,
    Spec,
    InView,
    ProductPicker,
    Switch,
    Tag,
    Versus,
  ],
  template: `
    @if (view(); as view) {
      <main
        class="bg-base-100 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pt-8"
      >
        <!-- Escenario: la foto a pantalla casi completa y todo lo demas en
             cristal encima, como el destacado de la portada. -->
        <section
          class="relative isolate overflow-hidden bg-stage-mid lg:sticky lg:top-8 lg:h-[min(50rem,calc(100svh-4rem))] lg:rounded-4xl"
          aria-label="Fotos"
        >
          <div
            class="absolute inset-x-0 top-0 z-20 flex items-center gap-2 px-5 pt-top-clear lg:pt-5"
          >
            <button
              uiIconButton
              variant="frosted"
              icon="back"
              label="Volver"
              (click)="back()"
            ></button>
            <p class="frosted flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[15px]">
              <ui-icon name="truck" [size]="18" />
              {{ shop.deliveryShort }}
            </p>
            <button
              uiIconButton
              variant="frosted"
              icon="share"
              label="Compartir"
              class="ml-auto"
              (click)="share()"
            ></button>
          </div>

          <ui-carousel
            #photos="uiCarousel"
            [label]="'Fotos de ' + view.product.name"
            [count]="view.product.images.length"
            class="h-[80svh] max-h-216 min-h-132 transition-opacity duration-500 lg:h-full"
            [class.opacity-0]="showsModel()"
          >
            @for (image of view.product.images; track image.src; let first = $first) {
              <!-- Cada foto ocupa el ancho del carrusel: la pantalla en el
                   móvil, media hoja desde lg. -->
              <ui-photo
                uiSlide
                class="h-full"
                [src]="image.src"
                [alt]="image.alt"
                sizes="(min-width: 1024px) 34rem, 100vw"
                [priority]="first && !view.product.model"
                imgClass="size-full rise-less object-cover"
              />
            }
          </ui-carousel>

          <!-- La primera imagen: el brazalete en 3D, girando, como en la
               portada: un cuadrado centrado sobre las fotos. Al pasar a otro
               color es el mismo modelo con otras piedras. -->
          @if (view.product.model; as model) {
            <ui-model
              class="pointer-events-none absolute top-[39%] left-1/2 w-full max-w-[48svh] -translate-x-1/2 -translate-y-[40%] transition-opacity duration-500"
              [class.opacity-0]="!showsModel()"
              [gems]="model.gems"
              [poster]="model.poster"
              sizes="(min-width: 1024px) 34rem, 100vw"
              priority
              [label]="view.product.name + ', ' + views.model + ' girando'"
              [paused]="prefersPhoto()"
            />
            <!-- Modelo 3D o foto, debajo de los botones de arriba. -->
            <div
              class="pointer-events-none absolute inset-x-5 top-0 z-20 flex justify-end pt-top-clear lg:pt-5"
            >
              <ui-switch
                class="pointer-events-auto mt-14"
                [label]="views.heading + ' el ' + view.product.name"
                [options]="viewOptions"
                [selected]="prefersPhoto() ? 'photo' : 'model'"
                (pick)="prefersPhoto.set($event === 'photo')"
              />
            </div>
          }

          @if (view.product.images.length > 1 && !showsModel()) {
            <div class="absolute inset-x-5 top-1/2 z-20 hidden justify-between md:flex">
              <button
                uiIconButton
                variant="frosted"
                icon="back"
                label="Foto anterior"
                [disabled]="photos.index() === 0"
                (click)="photos.goTo(photos.index() - 1)"
              ></button>
              <button
                uiIconButton
                variant="frosted"
                icon="next"
                label="Foto siguiente"
                [disabled]="photos.index() === photos.stops() - 1"
                (click)="photos.goTo(photos.index() + 1)"
              ></button>
            </div>
          }

          <!-- Los puntos y el widget de pedido, el mismo de la portada. -->
          <div
            class="absolute inset-x-5 bottom-10 z-20 mx-auto flex max-w-md flex-col items-center gap-2 lg:bottom-5"
            uiInView
            (inView)="pickerInView.set($event)"
          >
            @if (view.product.images.length > 1 && !showsModel()) {
              <ui-dots [count]="photos.stops()" [active]="photos.index()" />
            }

            <ui-product-picker
              heading="h1"
              [attention]="pickerInView()"
              [packs]="view.product.packs"
              [selectedId]="view.pack.id"
              [name]="view.product.name"
              [detail]="view.product.color"
              [image]="view.product.cardImage"
              [model]="view.product.model ?? null"
              [orderHref]="orderLink() ?? ''"
              [orderLabel]="orderLabel()"
              [bestSeller]="view.product.bestSeller"
              [offer]="offer()"
              (pick)="packId.set($event)"
            />
          </div>
        </section>

        <!-- Hoja con la información: sube sobre el escenario con esquinas redondas. -->
        <div
          class="relative z-10 -mt-7 rounded-t-4xl bg-base-100 px-5 pt-7 pb-12 lg:mt-0 lg:rounded-none lg:px-0 lg:pt-4"
        >
          @if (rating(); as nota) {
            <a
              [routerLink]="['/producto', view.product.slug]"
              fragment="opiniones"
              class="mb-3 inline-flex min-h-11 items-center"
            >
              <ui-stars [rating]="nota.average" [count]="nota.count" size="md" long />
            </a>
          }
          <!-- Primero lo que dice de quien lo lleva; después, el brazalete. -->
          <p class="text-[26px] leading-tight font-medium text-balance">{{ view.product.mood }}</p>
          <p class="mt-3 text-[17px] leading-relaxed">{{ view.product.description }}</p>

          <!-- Los sellos que quitan el miedo a pedir. Sale de core/story.ts. -->
          <ul class="mt-7 grid grid-cols-2 gap-x-4 gap-y-5" role="list">
            @for (seal of seals; track seal.title) {
              <li>
                <ui-seal [icon]="seal.icon" [title]="seal.title">{{ seal.text }}</ui-seal>
              </li>
            }
          </ul>

          <section class="mt-10" aria-labelledby="specs-heading">
            <h2 id="specs-heading" class="text-xl font-medium">Características</h2>
            <!-- Primero lo que enamora (el brillo, el dorado, lo ligero que es…),
                 cada cosa con su porqué; debajo, los datos del brazalete. -->
            <ul class="mt-4 grid gap-2" role="list">
              @for (highlight of view.product.highlights; track highlight.title) {
                <li>
                  <ui-highlight [icon]="highlight.icon" [title]="highlight.title">
                    {{ highlight.text }}
                  </ui-highlight>
                </li>
              }
            </ul>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <ui-spec icon="color" label="Color" [value]="view.product.color" />
              <ui-spec icon="shield" label="Material" [value]="view.product.material" />
              <ui-spec icon="gem" label="Acabado" [value]="view.product.finish" />
              <ui-spec icon="sparkle" label="Piedras" [value]="view.product.stones" />
              <ui-spec icon="clasp" label="Cierre" [value]="view.product.clasp" />
              <ui-spec icon="truck" label="Envío" [value]="shop.deliveryShort" />
            </div>
          </section>

          <!-- Con qué ponérsela: una idea concreta para este color. -->
          <section class="mt-10" aria-labelledby="styling-heading">
            <h2 id="styling-heading" class="text-xl font-medium">Cómo llevarlo</h2>
            <p class="mt-3 text-[17px] leading-relaxed">{{ view.product.styling }}</p>
          </section>

          <!-- El brazalete en movimiento, si este color ya tiene clip. -->
          @if (view.product.video; as video) {
            <section class="mt-10" aria-labelledby="motion-heading">
              <h2 id="motion-heading" class="text-xl font-medium">{{ motion.heading }}</h2>
              <p class="mt-2 text-[15px] leading-relaxed text-muted">{{ motion.text }}</p>
              <ui-clip
                class="mx-auto mt-4 w-full max-w-xs"
                [src]="video.src"
                [poster]="video.poster"
                [label]="view.product.name + ' en movimiento'"
              />
              <p class="mt-2 text-center text-[13px] text-muted">{{ motion.note }}</p>
            </section>
          }

          <!-- «Detalles» e «Ideal para» son listas cortas y les sobra sitio al
               lado: ahí se apoya el adorno, si el producto lo trae. En el
               teléfono va chico y en la esquina de abajo; en pantalla ancha,
               grande y arriba. -->
          <div class="relative">
            <section class="mt-10" aria-labelledby="details-heading">
              <h2 id="details-heading" class="text-xl font-medium">Detalles</h2>
              <ul class="mt-4 grid gap-3" role="list">
                @for (item of view.product.details; track item) {
                  <li class="flex items-center gap-3 text-[15px]">
                    <span
                      class="flex size-7 shrink-0 items-center justify-center rounded-full bg-base-200"
                    >
                      <ui-icon name="check" [size]="15" />
                    </span>
                    {{ item }}
                  </li>
                }
              </ul>
            </section>

            <section class="mt-10" aria-labelledby="occasions-heading">
              <h2 id="occasions-heading" class="text-xl font-medium">Ideal para</h2>
              <!-- En móvil el adorno se apoya en la esquina: las pastillas se
                   apartan para que ninguna quede debajo. -->
              <ul
                class="mt-4 flex flex-wrap gap-2"
                [class]="view.product.decorImage ? 'pr-28 sm:pr-0' : ''"
                role="list"
              >
                @for (occasion of view.product.occasions; track occasion) {
                  <li>
                    <ui-tag>{{ occasion }}</ui-tag>
                  </li>
                }
              </ul>
            </section>

            @if (view.product.decorImage; as decor) {
              <div
                class="petal-lift pointer-events-none absolute -right-4 bottom-0 w-32 rotate-12 sm:top-2 sm:bottom-auto sm:-right-3 sm:w-56 sm:rotate-6 lg:w-64"
                aria-hidden="true"
              >
                <ui-photo
                  [src]="decor"
                  sizes="(min-width: 1024px) 256px, (min-width: 640px) 224px, 128px"
                  imgClass="w-full"
                />
              </div>
            }
          </div>

          <!-- Lo que escribió quien ya lo pidió. Sale de core/reviews.ts y es
               lo mismo que publican los datos estructurados (core/seo.ts). -->
          @if (reviews().length > 0) {
            <section id="opiniones" class="mt-10 scroll-mt-20" aria-labelledby="reviews-heading">
              <h2 id="reviews-heading" class="text-xl font-medium">Lo que dicen</h2>
              <ul class="mt-4 grid gap-3 sm:grid-cols-2" role="list">
                @for (review of shownReviews(); track review.name + review.date) {
                  <li class="rounded-3xl bg-base-200 p-4">
                    <ui-stars [rating]="review.rating" />
                    <p class="mt-2 text-[15px]">{{ review.text }}</p>
                    <p class="mt-3 text-[13px] text-muted">
                      {{ review.name }} · {{ review.place }} · {{ date(review) }}
                    </p>
                  </li>
                }
              </ul>
              @if (shownReviews().length < reviews().length) {
                <p class="mt-4">
                  <button uiButton (click)="allReviews.set(true)">
                    Ver las {{ reviews().length }} opiniones
                  </button>
                </p>
              }
            </section>
          }

          <!-- El dolor de siempre y la respuesta. Sale de core/story.ts. -->
          <section class="mt-10" aria-labelledby="versus-heading">
            <h2 id="versus-heading" class="text-xl font-medium text-balance">
              {{ versus.heading }}
            </h2>
            <p class="mt-2 text-[15px] leading-relaxed text-muted">{{ versus.intro }}</p>
            <ul class="mt-4 grid gap-2" role="list">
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

          <div class="mt-10 grid gap-2">
            <ui-disclosure heading="Cuidados" icon="water">
              <ul class="grid list-disc gap-1.5 pl-5">
                @for (tip of view.product.care; track tip) {
                  <li>{{ tip }}</li>
                }
              </ul>
            </ui-disclosure>
            <ui-disclosure heading="Envío y pago" icon="truck">
              <p>{{ shop.deliveryDetail }}</p>
              <!-- Hasta dónde llega el pedido, cuándo y qué cuesta. Sale de
                   core/shop.ts. -->
              <ul class="mt-3 grid gap-3" role="list">
                @for (zone of zones; track zone.name) {
                  <li class="rounded-2xl bg-base-100 p-3">
                    <p class="flex items-center gap-2 font-medium">
                      <ui-icon name="pin" [size]="17" />
                      {{ zone.name }}
                    </p>
                    <p class="mt-1">{{ zone.places }}</p>
                    <p class="mt-1 text-sm text-muted">{{ zone.when }} · {{ zone.cost }}</p>
                  </li>
                }
              </ul>
              <p class="mt-3">Horario: {{ shop.hours }}</p>
              <p class="mt-2">Pago: {{ shop.payment }}</p>
            </ui-disclosure>
          </div>

          @if (others().length > 0) {
            <section class="mt-10" aria-labelledby="more-heading">
              <h2 id="more-heading" class="text-xl font-medium">Otros colores</h2>
              <ul class="-mx-5 mt-4 flex gap-4 overflow-x-auto px-5 scrollbar-none" role="list">
                @for (other of others(); track other.slug) {
                  <li>
                    <a [routerLink]="['/producto', other.slug]" class="block w-28 rounded-2xl">
                      <ui-product-bubble [image]="other.cardImage">
                        <span class="text-[15px] leading-tight text-balance">{{ other.color }}</span>
                      </ui-product-bubble>
                    </a>
                  </li>
                }
              </ul>

              @if (categories().length > 0) {
                <!-- Las secciones del catálogo a las que pertenece: desde aquí
                     se sigue viendo brazaletes, y Google las encuentra. -->
                <div class="mt-5 flex flex-wrap gap-2">
                  @for (category of categories(); track category.path) {
                    <a uiChip [routerLink]="'/' + category.path">
                      Más {{ category.name.toLowerCase() }}
                    </a>
                  }
                </div>
              }
            </section>
          }
        </div>
      </main>

      <!-- Con hueco abajo: aquí la barra de pedido flota sobre el pie. -->
      <ui-site-footer clear />

      <!-- El mismo widget abajo, en cuanto el de la foto se va de la pantalla. -->
      <ui-action-bar [pill]="false" [shown]="!pickerInView()">
        <ui-product-picker
          [attention]="!pickerInView()"
          [packs]="view.product.packs"
          [selectedId]="view.pack.id"
          [name]="view.product.name"
          [detail]="view.product.color"
          [image]="view.product.cardImage"
          [model]="view.product.model ?? null"
          [paused]="pickerInView()"
          [orderHref]="orderLink() ?? ''"
          [orderLabel]="orderLabel()"
          [bestSeller]="view.product.bestSeller"
          [offer]="offer()"
          (pick)="packId.set($event)"
        />
      </ui-action-bar>
    } @else {
      <main class="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5">
        <ui-icon name="gem" [size]="40" />
        <h1 class="text-2xl font-medium">No encontramos este brazalete</h1>
        <p class="text-center text-muted">Puede que ya no esté en el catálogo.</p>
        <a uiButton variant="primary" routerLink="/">Ver el catálogo</a>
      </main>
    }
  `,
})
export class ProductPage {
  constructor() {
    const seo = inject(Seo);
    // Cada producto se presenta con lo suyo, también al pasar de uno a otro.
    effect(() => {
      const product = this.product();
      if (product) seo.apply(productSeo(product));
    });
  }

  private readonly notifier = inject(Notifier);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /** Llega de la ruta /producto/:slug. */
  readonly slug = input.required<string>();

  protected readonly shop = SHOP;
  protected readonly zones = DELIVERY_ZONES;
  protected readonly seals = SEALS;
  protected readonly versus = VERSUS;
  protected readonly motion = MOTION;

  private readonly product = computed(() => findProduct(this.slug()));
  /** Al cambiar de producto vuelve su pack por defecto. */
  protected readonly packId = linkedSignal(() => this.product()?.defaultPackId ?? '');

  protected readonly view = computed(() => {
    const product = this.product();
    const pack = product && (findPack(product, this.packId()) ?? product.packs[0]);
    return product && pack ? { product, pack } : null;
  });
  protected readonly views = MODEL;
  protected readonly viewOptions = MODEL_VIEWS;
  /** Se eligió ver la foto; se respeta al pasar de un color a otro. */
  protected readonly prefersPhoto = signal(false);
  /** Lo que se ve ahora es el modelo; si no, las fotos. */
  protected readonly showsModel = computed(
    () => !this.prefersPhoto() && !!this.product()?.model,
  );

  /** Mientras se vea el widget sobre la foto, el de abajo se queda escondido. */
  protected readonly pickerInView = signal(true);

  /** Cuántas opiniones se ven antes de pedir el resto. */
  private readonly FIRST_REVIEWS = 4;
  /** La nota del brazalete; `null` mientras no haya opiniones suficientes. */
  protected readonly rating = computed(() => {
    const product = this.product();
    return product ? productRating(product) : null;
  });
  protected readonly reviews = computed(() => {
    const product = this.product();
    return product ? productReviews(product) : [];
  });
  /** Al cambiar de producto, vuelven a verse solo las primeras. */
  protected readonly allReviews = linkedSignal<readonly Review[], boolean>({
    source: this.reviews,
    computation: () => false,
  });
  protected readonly shownReviews = computed(() =>
    this.allReviews() ? this.reviews() : this.reviews().slice(0, this.FIRST_REVIEWS),
  );
  protected readonly date = reviewDate;

  /** El distintivo de oferta: habla del pack elegido. Vacío si no hay oferta. */
  protected readonly offer = computed(() => {
    const view = this.view();
    return view ? offerLabel(view.product, view.pack) : null;
  });

  /** Lo que oye quien usa lector de pantalla en el botón de pedir. */
  protected readonly orderLabel = computed(() => {
    const view = this.view();
    if (!view) return 'Pedir por WhatsApp';
    return `Pedir ${view.product.name} por WhatsApp, ${view.pack.label}, ${formatDop(view.pack.price)}`;
  });
  protected readonly orderLink = computed(() => {
    const view = this.view();
    if (!view) return null;
    return whatsappLink(orderMessage([toOrderItem(view.product, view.pack, 1)]));
  });
  protected readonly others = computed(() =>
    PRODUCTS.filter((product) => product.slug !== this.slug()),
  );
  /** Las secciones del catálogo en las que está este producto. */
  protected readonly categories = computed(() => {
    const product = this.product();
    return product ? productCategories(product) : [];
  });

  /** Vuelve a la pantalla anterior; si se entró directo al producto, al catálogo. */
  protected back(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if ((state?.navigationId ?? 1) > 1) this.location.back();
    else void this.router.navigateByUrl('/');
  }

  protected async share(): Promise<void> {
    const product = this.product();
    if (!product) return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${product.name} · ${SHOP.name}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        this.notifier.show('Enlace copiado');
      }
    } catch {
      // La persona cerró el menú de compartir: no hay nada que avisar.
    }
  }
}
