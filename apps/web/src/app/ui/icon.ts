import { booleanAttribute, Component, computed, input } from '@angular/core';
import {
  LucideArrowLeft,
  LucideArrowRight,
  LucideCheck,
  LucideClock,
  LucideDroplets,
  LucideDynamicIcon,
  LucideFeather,
  LucideGem,
  LucideGift,
  LucideHandHeart,
  LucideHeart,
  LucideHouse,
  LucideLayoutGrid,
  LucideLock,
  LucideMapPin,
  LucidePalette,
  LucideShare2,
  LucideShieldCheck,
  LucideSparkles,
  LucideSun,
  LucideTag,
  LucideTriangleAlert,
  LucideTrash2,
  LucideTruck,
  LucideWallet,
} from '@lucide/angular';

/**
 * Set único de iconos de la tienda: Lucide (licencia ISC). Para usar un icono
 * nuevo, agrégalo a este mapa. El de WhatsApp es la única marca: Lucide no
 * incluye logotipos, así que su trazo está abajo (Simple Icons, CC0).
 */
const ICONS = {
  back: LucideArrowLeft,
  catalog: LucideLayoutGrid,
  check: LucideCheck,
  clasp: LucideLock,
  clock: LucideClock,
  color: LucidePalette,
  delete: LucideTrash2,
  feather: LucideFeather,
  gem: LucideGem,
  gift: LucideGift,
  heart: LucideHeart,
  home: LucideHouse,
  next: LucideArrowRight,
  offer: LucideTag,
  payment: LucideWallet,
  pin: LucideMapPin,
  share: LucideShare2,
  shield: LucideShieldCheck,
  skin: LucideHandHeart,
  sparkle: LucideSparkles,
  sun: LucideSun,
  truck: LucideTruck,
  warn: LucideTriangleAlert,
  water: LucideDroplets,
} as const;

export type IconName = keyof typeof ICONS | 'whatsapp';

const WHATSAPP_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

@Component({
  selector: 'ui-icon',
  imports: [LucideDynamicIcon],
  template: `
    @if (name() === 'whatsapp') {
      <svg
        viewBox="0 0 24 24"
        [attr.width]="size()"
        [attr.height]="size()"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path [attr.d]="whatsappPath" />
      </svg>
    } @else {
      <svg
        [lucideIcon]="icon()"
        [size]="size()"
        [strokeWidth]="1.75"
        aria-hidden="true"
        focusable="false"
      ></svg>
    }
  `,
  host: {
    class: 'inline-flex shrink-0 items-center justify-center',
    '[class]': 'filled() ? filledClass : ""',
  },
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20);
  /**
   * Relleno del color del texto en vez de solo el trazo. Los detalles
   * interiores (el ojal de la etiqueta) quedan en claro para que se sigan
   * viendo. Uso: <ui-icon name="offer" filled class="text-accent" />
   */
  readonly filled = input(false, { transform: booleanAttribute });

  protected readonly filledClass =
    '[&_svg]:fill-current [&_circle]:fill-base-100 [&_circle]:stroke-base-100';

  protected readonly whatsappPath = WHATSAPP_PATH;
  protected readonly icon = computed(() => {
    const name = this.name();
    return name === 'whatsapp' ? ICONS.gem : ICONS[name];
  });
}
