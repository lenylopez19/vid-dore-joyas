import { Injectable, signal } from '@angular/core';

const VISIBLE_MS = 2600;

/** Aviso breve en pantalla ("Añadido a tu pedido"). Lo muestra el componente raíz. */
@Injectable({ providedIn: 'root' })
export class Notifier {
  readonly message = signal<string | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  show(text: string): void {
    clearTimeout(this.timer);
    this.message.set(text);
    this.timer = setTimeout(() => this.message.set(null), VISIBLE_MS);
  }
}
