import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Icon, type IconName } from './icon';

export type ButtonVariant = 'primary' | 'soft' | 'ghost' | 'whatsapp' | 'whatsapp-frosted';

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  // Botón principal: píldora oscura (neutral) con texto claro.
  primary: 'btn-neutral',
  soft: 'border-transparent bg-base-200 text-base-content hover:bg-base-300',
  ghost: 'btn-ghost text-base-content',
  // El único botón de color de la tienda: lleva al chat de WhatsApp.
  whatsapp: 'border-transparent bg-whatsapp text-whatsapp-content hover:brightness-95',
  // El mismo, en cristal verde, para ir sobre la foto del destacado.
  'whatsapp-frosted': 'frosted-whatsapp text-whatsapp-content hover:brightness-105',
};

/**
 * Botón en píldora. Mide al menos 44 px de alto (lo fija el tema).
 * Uso: <a uiButton variant="whatsapp" size="lg" icon="whatsapp">Pedir</a>
 */
@Component({
  selector: 'button[uiButton], a[uiButton]',
  imports: [Icon],
  template: `
    @if (icon(); as iconName) {
      <ui-icon [name]="iconName" [size]="size() === 'lg' ? 22 : 18" />
    }
    <ng-content />
  `,
  host: { '[class]': 'classes()' },
})
export class Button {
  readonly variant = input<ButtonVariant>('soft');
  readonly size = input<'md' | 'lg'>('md');
  readonly icon = input<IconName>();
  readonly block = input(false, { transform: booleanAttribute });
  /** Respira y brilla para que no se pase de largo (`attention` en styles.css). */
  readonly attention = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(
    () =>
      `btn font-medium transition duration-150 ${VARIANT_CLASS[this.variant()]}` +
      (this.size() === 'lg' ? ' btn-lg px-5 text-[15px] sm:text-base' : '') +
      (this.block() ? ' btn-block' : '') +
      (this.attention() ? ' attention' : ''),
  );
}

const ICON_BUTTON_CLASS = {
  // Sobre la foto del producto.
  frosted: 'frosted text-base-content',
  soft: 'border-transparent bg-base-200 text-base-content hover:bg-base-300',
  // Dentro de una barra flotante gris.
  raised: 'border-transparent bg-base-100 text-base-content hover:bg-base-300',
} as const;

/**
 * Botón redondo de icono. Exige una etiqueta accesible.
 * Uso: <button uiIconButton icon="share" label="Compartir"></button>
 */
@Component({
  selector: 'button[uiIconButton], a[uiIconButton]',
  imports: [Icon],
  template: `<ui-icon [name]="icon()" [size]="size() === 'lg' ? 22 : 20" />`,
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
  },
})
export class IconButton {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly variant = input<keyof typeof ICON_BUTTON_CLASS>('soft');
  readonly size = input<'md' | 'lg'>('md');

  protected readonly classes = computed(
    () =>
      `btn btn-circle shrink-0 transition duration-150 ${ICON_BUTTON_CLASS[this.variant()]}` +
      (this.size() === 'lg' ? ' btn-lg' : ''),
  );
}
