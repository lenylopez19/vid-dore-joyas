# Instalar en otra máquina (instrucciones para el agente)

Objetivo: dejar la tienda funcionando en esta máquina **en el mismo estado**
que la original. Lee también `AGENTS.md` (reglas del proyecto) y `README.md`.
No cambies código para lograr esto: si algo falla, diagnostica y repórtalo.

## Estado de origen

| Qué | Valor |
|---|---|
| Base de datos | **No hay.** La tienda es estática: los productos están en `apps/web/src/app/core/catalog/catalog.ts` y las fotos en `apps/web/public/products/`, todo dentro de la repo. |
| `.env` | No se usa. No hay secretos que traer. |
| Comprobado en origen | `pnpm typecheck`, `pnpm test` (30 pruebas) y `pnpm build` pasan. |
| Versiones usadas | Node 24.18, pnpm 12.18 (por Corepack), Python 3.14 (solo para regenerar fotos) |

## Requisitos

- **Node.js 24 LTS o más nuevo** (`node -v`).
- La carpeta del proyecto (`pulseras-shop`), copiada o clonada.
- Puerto `4600` libre (o el que se pase con `--port`).
- **Python 3 con Pillow y NumPy** solo si se van a regenerar las fotos
  (`scripts/compose-photos.py` y `scripts/build-images.py`). Para levantar la tienda no hace falta.

Si falta algo, pídele al usuario que lo instale; no instales software sin
su permiso.

## Pasos

1. Entrar en la carpeta del proyecto:

   ```bash
   cd pulseras-shop
   ```

2. Activar pnpm e instalar dependencias:

   ```bash
   corepack enable
   pnpm install
   ```

   Sin `corepack enable` (por permisos), antepón `corepack` a cada comando:
   `corepack pnpm install`, `corepack pnpm dev`.

3. Levantar:

   ```bash
   pnpm dev
   ```

   La tienda queda en http://localhost:4600. El puerto está fijo en
   `apps/web/angular.json` para no chocar con flower-shop (4400) ni con
   costeo-reventa (4500).

   Para verla desde un teléfono en la misma red: `pnpm dev:lan` y abrir
   `http://<ip-de-la-máquina>:4600`.

## Comprobar que quedó igual

1. Pruebas y compilación (deben pasar sin errores):

   ```bash
   pnpm typecheck
   pnpm test
   pnpm build
   ```

   `pnpm build` termina con «OK sitemap.xml con 7 pantallas…» y
   «OK llms.txt con 6 productos y 15 preguntas».

2. Con `pnpm dev` corriendo, abre http://localhost:4600 y revisa:
   - La portada muestra los seis brazaletes con sus fotos (zafiro, rubí,
     esmeralda, rosa, cristal y Navidad).
   - En una ficha de producto, al elegir 2 o 3 brazaletes cambia el precio, y
     **Pedir** abre WhatsApp con el mensaje escrito.

## Problemas conocidos

- **Fotos que no cargan**: verifica que `apps/web/public/products/` tenga los
  archivos `.avif` y `.webp` (vienen en la repo; no se generan al compilar).
- **La web muestra un módulo viejo o errores raros tras actualizar**: detén
  `pnpm dev`, borra `apps/web/.angular/cache` y vuelve a levantar.
- **Avisos `CRLF will be replaced by LF`** de git en Windows: inofensivos.
- El nombre, el WhatsApp, los precios y la dirección del sitio
  (`https://viddorejoyas.com`) ya son los reales: no los cambies sin que el
  usuario lo pida.
