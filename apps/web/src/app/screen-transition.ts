import type { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

/**
 * La dirección del cambio de pantalla. El router la escribe en `data-screen`
 * del `<html>` y el movimiento sale de ahí (`styles.css`): entrar en una
 * pantalla más adentro sube y volver atrás baja, así que el gesto de volver
 * deshace el de entrar.
 *
 * La marca se queda puesta hasta el siguiente cambio de pantalla: quitarla al
 * terminar cambiaba las animaciones de la foto que ya estaba quieta y la
 * hacía brincar. Por eso el sentido son tokens (`--rise-from` y compañía) y
 * no otras animaciones: un token solo cambia un fotograma que ya pasó.
 */

/** La dirección completa de una pantalla, sin la barra del principio. */
function screenPath(route: ActivatedRouteSnapshot): string {
  const segments: string[] = [];
  for (let node: ActivatedRouteSnapshot | null = route; node; node = node.firstChild) {
    segments.push(...node.url.map((segment) => segment.path));
  }
  return segments.join('/');
}

/** Qué tan adentro está: la portada, una sección del catálogo o una ficha. */
function depth(route: ActivatedRouteSnapshot): number {
  const path = screenPath(route);
  if (path.startsWith('producto/')) return 2;
  return path === '' ? 0 : 1;
}

/**
 * Prepara el cambio de pantalla que acaba de crear el router: con movimiento
 * reducido no hay ninguno, y si no, marca el sentido antes de que se pinte la
 * pantalla que entra.
 */
export function prepareScreenTransition({ transition, from, to }: ViewTransitionInfo): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition.skipTransition();
    return;
  }

  // Bajar a una sección de la misma pantalla (#opiniones) no es cambiar de
  // pantalla: solo se mueve el scroll.
  if (screenPath(to) === screenPath(from)) {
    transition.skipTransition();
    return;
  }

  const back = depth(to) < depth(from);
  document.documentElement.setAttribute('data-screen', back ? 'back' : 'forward');
}
