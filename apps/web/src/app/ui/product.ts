import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatDop } from '../core/money';
import { type Rating } from '../core/reviews';
import { ProductBadges } from './badge';
import { Button } from './button';
import { FrostedOption } from './choice';
import { DopPipe } from './dop.pipe';
import { Icon } from './icon';
import { Model, type ModelSource } from './model';
import { Photo } from './photo';
import { Stars } from './stars';

/**
 * Miniatura redonda: la foto del brazalete recortada en círculo.
 * size="sm" es la versión compacta del pedido.
 */
@Component({
  selector: 'ui-product-bubble',
  imports: [Photo],
  template: `
    <span
      class="block overflow-hidden rounded-full bg-base-200"
      [class]="size() === 'sm' ? 'size-18' : 'size-28'"
    >
      <ui-photo
        class="size-full"
        [src]="image()"
        [sizes]="size() === 'sm' ? '72px' : '112px'"
        imgClass="size-full scale-110 object-cover"
      />
    </span>
    <ng-content />
  `,
  host: { class: 'flex shrink-0 flex-col items-center gap-2.5 text-center' },
})
export class ProductBubble {
  readonly image = input.required<string>();
  readonly size = input<'sm' | 'md'>('md');
}

/**
 * Tarjeta del catálogo: nombre y detalle a la izquierda, foto a la derecha
 * fundida con la tarjeta, y el precio en una píldora. Toda la tarjeta lleva
 * al producto. La foto debe tener fondo claro.
 * Arriba van los distintivos («Más pedido», la oferta) y, si hay oferta, el
 * precio normal tachado encima del de hoy.
 */
@Component({
  selector: 'ui-product-card',
  imports: [RouterLink, Model, Photo, ProductBadges, Stars],
  template: `
    <a
      [routerLink]="link()"
      class="absolute inset-0 z-0 rounded-3xl"
      [attr.aria-label]="name()"
    ></a>
    <!-- Se ve a un 62% del ancho de la tarjeta: una columna en el móvil,
         dos desde sm y tres desde lg, dentro de un máximo de 72rem. -->
    @if (model(); as model) {
      <!-- El brazalete en 3D, a la derecha y centrado: la mitad de la
           tarjeta, para que el nombre no lo pise. -->
      <ui-model
        class="pointer-events-none absolute top-1/2 -right-2 w-[52%] -translate-y-1/2"
        [gems]="model.gems"
        [poster]="model.poster"
        sizes="(min-width: 1024px) 189px, (min-width: 640px) calc(26vw - 14px), calc(52vw - 21px)"
      />
    } @else {
      <ui-photo
        class="pointer-events-none absolute inset-y-0 right-0 h-full w-[62%]"
        [src]="image()"
        sizes="(min-width: 1024px) 232px, (min-width: 640px) calc(31vw - 20px), calc(62vw - 25px)"
        imgClass="size-full origin-right fade-left object-cover transition-transform duration-500 group-hover:scale-105"
      />
    }
    <div class="pointer-events-none relative z-10 flex w-[58%] flex-col items-start p-6">
      <ui-product-badges class="mb-3" [bestSeller]="bestSeller()" [offer]="offer()" />
      <h2 class="text-xl leading-tight font-medium text-balance">{{ name() }}</h2>
      <!-- La nota, solo si el brazalete ya tiene opiniones suficientes. -->
      @if (rating(); as nota) {
        <p class="mt-1.5">
          <ui-stars [rating]="nota.average" [count]="nota.count" />
        </p>
      }
      <p class="mt-2 text-[13px] text-muted">{{ detail() }}</p>
      <p class="mt-auto flex flex-col items-start gap-1.5 pt-4">
        @if (regularPrice(); as was) {
          <s class="pl-4 text-[13px] leading-none text-muted">
            <span class="sr-only">Antes </span>{{ was }}
          </s>
        }
        <span
          class="inline-flex h-11 shrink-0 items-center rounded-full border border-base-300 bg-base-100/80 px-4 text-[15px] font-medium whitespace-nowrap text-base-content"
        >
          @if (regularPrice()) {
            <span class="sr-only">Ahora </span>
          }
          {{ price() }}
        </span>
      </p>
    </div>
  `,
  host: {
    class: 'group relative isolate flex min-h-52 overflow-hidden rounded-3xl bg-base-200',
  },
})
export class ProductCard {
  readonly name = input.required<string>();
  readonly detail = input.required<string>();
  /** Precio ya formateado: "RD$3,400". */
  readonly price = input.required<string>();
  /** Precio normal ya formateado, solo si está en oferta: sale tachado. */
  readonly regularPrice = input<string | null>(null);
  readonly image = input.required<string>();
  /** El modelo 3D del brazalete: si lo trae, va en vez de la foto. */
  readonly model = input<ModelSource | null>(null);
  readonly link = input.required<string | readonly string[]>();
  /** Lleva el distintivo «Más pedido». */
  readonly bestSeller = input(false, { transform: booleanAttribute });
  /** Texto del distintivo de oferta ("3 por RD$3,600"); vacío si no hay. */
  readonly offer = input<string | null>(null);
  /** La nota del brazalete; sin opiniones suficientes va `null` y no se ve nada. */
  readonly rating = input<Rating | null>(null);
}

/** Un pack tal como lo pinta el selector: cuántos brazaletes y precio en pesos. */
export interface PickerPack {
  id: string;
  /** Como se lee: "2 brazaletes". */
  label: string;
  /** Lo mismo en corto, para la pastilla: "2 piezas". */
  short: string;
  price: number;
  /** Lo que costarían sueltos, solo si el pack tiene descuento. */
  regularPrice?: number;
}

/**
 * Widget de pedido sobre la foto: las pastillas de cuántos brazaletes y, debajo,
 * la ficha en cristal con la miniatura, el pack elegido, el precio y el botón
 * de WhatsApp. Es el mismo en el destacado de la portada, en la ficha
 * del producto y en la barra inferior de la ficha, así que vive aquí y las
 * pantallas solo le pasan los datos.
 * `link` lleva a la ficha; dentro de la ficha se deja vacío.
 * Los ganchos van donde se decide: los distintivos justo encima de los packs,
 * la etiqueta rosa en el pack con descuento y el precio de los brazaletes
 * sueltos tachado junto al de hoy.
 */
@Component({
  selector: 'ui-product-picker',
  imports: [
    RouterLink,
    NgTemplateOutlet,
    Button,
    DopPipe,
    FrostedOption,
    Icon,
    Photo,
    ProductBadges,
  ],
  template: `
    <ui-product-badges [bestSeller]="bestSeller()" [offer]="offer()" />

    <!-- Cuántos brazaletes: cambia el precio y el pedido que se envía. -->
    <div class="flex gap-2" role="group" [attr.aria-label]="'Cuántos ' + name()">
      @for (pack of packs(); track pack.id) {
        <button
          uiFrostedOption
          [selected]="pack.id === selected().id"
          [attr.aria-label]="packLabel(pack)"
          (click)="pick.emit(pack.id)"
        >
          <span class="text-[15px] leading-tight font-medium">{{ pack.short }}</span>
          <span class="flex items-center gap-1 text-[13px] leading-tight">
            {{ pack.price | dop }}
            @if (onOffer(pack)) {
              <!-- La etiqueta del distintivo, rellena del mismo rosa: aquí está la
                   oferta. Se mete un poco en el margen (-mr-1) para que la fila de
                   packs siga cabiendo en un teléfono de 360 px. -->
              <ui-icon name="offer" [size]="12" filled class="-mr-1 text-accent" />
            }
          </span>
        </button>
      }
    </div>

    <div class="frosted flex items-center gap-3 rounded-2xl p-2.5">
      @if (link(); as to) {
        <a
          [routerLink]="to"
          class="-my-2.5 -ml-2.5 flex min-w-0 flex-1 items-center gap-3 self-stretch"
        >
          <ng-container [ngTemplateOutlet]="card" />
        </a>
      } @else {
        <span class="-my-2.5 -ml-2.5 flex min-w-0 flex-1 items-center gap-3 self-stretch">
          <ng-container [ngTemplateOutlet]="card" />
        </span>
      }

      <a
        uiButton
        variant="whatsapp-frosted"
        icon="whatsapp"
        class="shrink-0"
        [attention]="attention()"
        [href]="orderHref()"
        target="_blank"
        rel="noopener"
        [attr.aria-label]="orderLabel()"
      >
        Pedir
      </a>
    </div>

    <ng-template #card>
      <!-- El brazalete, puesto en el extremo de la ficha: una imagen sacada
           del modelo 3D (no el modelo, que aquí costaría de más), con el aro
           de canto y solo su mitad de delante. Es más alta que la ficha, así
           que asoma por arriba y por abajo como si la rodeara, y su sombra
           cae sobre el cristal. Si el producto no trae modelo, va la foto
           de borde a borde. -->
      @if (model(); as model) {
        <span class="relative w-11 shrink-0 self-stretch">
          <ui-photo
            class="pointer-events-none absolute top-1/2 left-[82%] aspect-square h-[140%] -translate-1/2 drop-shadow-md drop-shadow-base-content/35"
            [src]="model.worn"
            sizes="107px"
            square
            imgClass="size-full max-w-none"
          />
        </span>
      } @else {
        <span class="w-14 shrink-0 self-stretch overflow-hidden rounded-2xl">
          <ui-photo
            class="size-full"
            [src]="image()"
            sizes="56px"
            imgClass="size-full scale-110 object-cover"
          />
        </span>
      }
      <span class="min-w-0 flex-1">
        @if (heading() === 'h1') {
          <h1 class="line-clamp-2 text-lg leading-tight font-medium text-balance">{{ name() }}</h1>
        } @else {
          <h2 class="line-clamp-2 text-lg leading-tight font-medium text-balance">{{ name() }}</h2>
        }
        <!-- El color primero: si no cabe, lo que se corta es la cantidad, que
             ya dice la pastilla elegida. -->
        <p class="mt-0.5 truncate text-[13px] leading-snug text-muted">
          {{ detail() }} · {{ selected().short }}
        </p>
        <!-- En pantallas muy estrechas el precio normal baja a su propia línea. -->
        <p class="flex flex-wrap items-baseline gap-x-1.5 text-[15px] leading-snug font-medium">
          @if (onOffer(selected())) {
            <span class="sr-only">Ahora</span>
          }
          {{ selected().price | dop }}
          @if (regularPrice(); as was) {
            <s class="text-[13px] font-normal text-muted">
              <span class="sr-only">Antes </span>{{ was | dop }}
            </s>
          }
        </p>
      </span>
    </ng-template>
  `,
  host: { class: 'flex w-full flex-col gap-2' },
})
export class ProductPicker {
  readonly packs = input.required<readonly PickerPack[]>();
  readonly selectedId = input.required<string>();
  readonly name = input.required<string>();
  /** El color del brazalete, para la línea pequeña: "Azul zafiro". */
  readonly detail = input.required<string>();
  readonly image = input.required<string>();
  /**
   * El modelo 3D del brazalete: si lo trae, en vez de la miniatura con la foto
   * va su imagen «puesta» (`worn`) abrazando el extremo de la ficha.
   */
  readonly model = input<ModelSource | null>(null);
  /** Enlace a la ficha del producto; vacío cuando ya se está en ella. */
  readonly link = input<readonly string[] | string | null>(null);
  readonly orderHref = input.required<string>();
  readonly orderLabel = input.required<string>();
  /** La ficha del producto lleva aquí su h1; el resto, h2. */
  readonly heading = input<'h1' | 'h2'>('h2');
  /**
   * El botón de pedir respira y brilla para llamar la atención. Lo lleva el
   * widget que se está viendo en la ficha; en la portada, no.
   */
  readonly attention = input(false, { transform: booleanAttribute });
  /** Lleva el distintivo «Más pedido». */
  readonly bestSeller = input(false, { transform: booleanAttribute });
  /** Texto del distintivo de oferta ("3 por RD$3,600"); vacío si no hay. */
  readonly offer = input<string | null>(null);
  readonly pick = output<string>();

  protected readonly selected = computed(
    () => this.packs().find((pack) => pack.id === this.selectedId()) ?? this.packs()[0],
  );
  /** Lo que costarían sueltos los brazaletes del pack elegido, solo si tiene descuento. */
  protected readonly regularPrice = computed(() => {
    const pack = this.selected();
    return this.onOffer(pack) ? pack.regularPrice : undefined;
  });

  /** Este pack tiene descuento: sueltos costarían más que lo que se cobra. */
  protected onOffer(pack: PickerPack): boolean {
    return pack.regularPrice !== undefined && pack.regularPrice > pack.price;
  }

  /** Lo que oye quien usa lector de pantalla en cada pack. */
  protected packLabel(pack: PickerPack): string {
    const label = `${pack.label}, ${formatDop(pack.price)}`;
    return pack.regularPrice !== undefined && this.onOffer(pack)
      ? `${label}, con descuento, sueltos ${formatDop(pack.regularPrice)}`
      : label;
  }
}
