# Cómo se hacen las fotos de los productos

Guía para repetir el mismo resultado al agregar un color o cambiar una foto.
Las reglas de estilo están en [AGENTS.md](AGENTS.md); aquí está el
procedimiento.

Cada brazalete parte de **una foto original**: el brazalete puesto en la muñeca,
vertical (3:4 o 9:16), con luz suave. De ella salen dos fotos de 896 × 1200:

| Archivo | Qué es | Dónde se ve |
|---|---|---|
| `<slug>-1` | La foto a todo el ancho, subida para que el brazalete quede un poco por encima del centro, y fundida a blanco abajo | Portada y ficha: abajo se apoya el widget de pedido |
| `<slug>-card` | Un recorte cerrado sobre el brazalete, centrada | Tarjeta del catálogo, burbujas de color y miniatura del pedido |

El `<slug>` es el del producto en `PRODUCTS` (`core/catalog/catalog.ts`).

Los scripts necesitan Python 3 con `pillow` y `numpy`
(`pip install pillow numpy`).

## 1. Guardar la original

En `image-sources/`, con el nombre del producto: `image-sources/<slug>.jpg`
(o `.webp`, `.png`). Cuanto más grande, mejor: desde 1100 px de ancho se ve
nítida en cualquier pantalla. Cuatro de las actuales miden 432 px y se ven
suaves en pantallas grandes: conviene cambiarlas cuando haya mejores.

## 2. Decir dónde está el brazalete

En `apps/web/scripts/compose-photos.py`, agrega o ajusta la entrada de `PHOTOS`:

```python
'brazalete-zafiro': {'center': (0.51, 0.725), 'card': 0.62, 'zoom': 1.15},
```

- `center`: el centro del brazalete en la original, como fracción del ancho y
  del alto (0.5, 0.5 es el centro de la foto).
- `card`: el ancho del recorte de la tarjeta, como fracción del ancho de la
  original. Más chico, más cerca.
- `zoom`: cuánto se acerca la foto principal. Con 1.0 entra todo el ancho.

**Si la original es una foto de producto** (el aro entero llenando una foto
cuadrada, como la del Vitral y el Primavera), a todo el ancho no cabría en un
teléfono: la pantalla recorta los lados. Su entrada lleva `fit` en vez de
`zoom`:

```python
'brazalete-vitral': {'center': (0.555, 0.50), 'fit': 0.70, 'at': 0.40, 'card': 0.92},
```

- `fit`: qué parte del ancho ocupa la original, ya achicada. Lo que falta
  alrededor es su propio fondo, alargado desde los bordes y desenfocado.
- `at`: a qué altura queda el centro del aro (0 arriba, 1 abajo).
- `card`: lo mismo que `fit`, para la tarjeta: ahí el aro va entero y
  centrado, para que se vea en la burbuja de color.

Es un apaño para tener esos colores en la tienda: cuando haya una foto con el
brazalete puesto, se cambia la original y la entrada vuelve a llevar `zoom`.

## 3. Componer y sacar los tamaños

```bash
python apps/web/scripts/compose-photos.py
```

```bash
python apps/web/scripts/build-images.py
```

El primero deja `<slug>-1.webp` y `<slug>-card.webp` en
`apps/web/public/products/`. El segundo saca de cada una sus cuatro anchos en
AVIF y WebP, y de la `-card` el cuadrado `<slug>-share.jpg` que se ve al
compartir el enlace por WhatsApp. `pnpm test` avisa si a alguna foto le falta
un tamaño.

## 4. Comprobar

Levanta la web (`pnpm dev`) y mira en un teléfono la portada y la ficha: la
brazalete entera tiene que verse **por encima** del widget de pedido, sin que
las pastillas la tapen. Si queda debajo, sube `center` (segundo número más
alto) o baja `BRACELET_AT` en el script.

## El clip en movimiento

Un color puede llevar un clip corto (vertical 9:16, unos 8 segundos, sin
texto ni sonido) que se ve en su ficha y, el primero que haya, en la portada.

1. El primer cuadro sale de la original: `marca/video/cuadros/<slug>.jpg`
   (1080 × 1920). De ahí se genera el clip de imagen a video; los generados
   hasta ahora están en `marca/video/clips/`.
2. Antes de usarlo, míralo entero: si el brazalete cambia de forma, le
   aparecen o le faltan piedras, o la mano se deforma, ese clip no sirve.
3. Copia el clip a `apps/web/public/videos/<slug>.mp4` y su portada (el
   primer cuadro, a 720 × 1280) a `apps/web/public/videos/<slug>-poster.webp`.
4. Pon `hasVideo: true` en ese color (`core/catalog/catalog.ts`).

### Los videos de redes en la portada

La fila «Míralo en movimiento» de la portada lleva, después de los clips de
cada color, los videos que se hicieron para redes (`marca/video/finales/`).
Para agregar uno:

1. Recomprímelo sin sonido a 720 × 1280, H.264, unos 2,2 Mbit/s, y guárdalo
   como `apps/web/public/videos/reel-<nombre>.mp4`. Los originales pesan
   8,5 MB; así quedan en menos de 2. Con ffmpeg:
   `ffmpeg -i entrada.mp4 -an -vf scale=720:1280 -b:v 2200k -movflags +faststart reel-<nombre>.mp4`
2. Su portada es el primer cuadro, a 720 × 1280:
   `apps/web/public/videos/reel-<nombre>-poster.webp`.
3. Agrégalo a `REELS` en `core/story.ts`, con lo que dice el texto del video
   en `label` (es lo que lee quien no lo ve) y el brazalete al que lleva.

El de los colores (`reel-colores`, `marca/video/finales/v4-colores.mp4`) no
sale de un clip: es el cuadro de cada color (`marca/video/cuadros/`, 1080 ×
1920), 0,9 s cada uno y acercándose apenas, con «8 colores. ¿Cuál es el
tuyo?» arriba y el mismo cierre que los demás. Dice cuántos colores hay, así
que al agregar o quitar uno se monta de nuevo, con el cuadro del color nuevo
y el número cambiado. El Vitral y el Primavera van con su foto de producto,
porque todavía no tienen una en la muñeca.

Es una animación hecha a partir de la foto, no una grabación, y la tienda lo
dice junto al video. Cuando haya un video real del brazalete, va en el mismo
sitio y se quita esa nota (`MOTION.note` en `core/story.ts`).

## Fotos nuevas

Si se generan o se toman fotos nuevas, que sigan el estilo de las actuales:
realistas, el brazalete puesto en la muñeca sin que se vea el rostro, luz suave,
fondo claro y desenfocado, manga blanca. Ganan mucho si dejan aire arriba y
abajo del brazalete.

## La imagen fija del modelo 3D

El modelo 3D de cada brazalete arranca desde una imagen suya
(`apps/web/public/products/<slug>-model.webp`, 896 × 896, sin fondo): es lo
que se ve mientras el modelo llega, en la portada, la ficha, la tarjeta del
catálogo y la miniatura del pedido. Tiene que ser idéntica al primer cuadro
del modelo, así que no se dibuja aparte: la pinta el propio código del modelo
en un Chrome sin ventana.

```bash
node apps/web/scripts/build-model-posters.mjs
```

```bash
python apps/web/scripts/build-images.py
```

El primero deja dos imágenes de cada color; el segundo, sus cuatro anchos en
AVIF y WebP. La segunda imagen es `<slug>-worn.webp`: el brazalete «puesto»,
con el aro de canto y solo su mitad de delante, que abraza el extremo
izquierdo del widget de pedido como si este lo llevara puesto. Hay que repetirlos cada vez que cambie algo de `ui/model/` (la
forma, la luz, la cámara, la pose inicial) o el color de las piedras de un
brazalete (`gems`), y al agregar un color. Si la imagen queda vieja, al
cargar el modelo se nota un salto.

Si Chrome está en otro sitio, dile dónde con `CHROME=/ruta/al/chrome`. Sin
Chrome, el script imprime una dirección: ábrela en cualquier navegador y la
página hace el trabajo sola.
