# Compone las dos fotos de cada brazalete a partir de su original:
#   image-sources/<slug>.<ext>  →  public/products/<slug>-1.webp     (ficha y portada)
#                                  public/products/<slug>-card.webp  (tarjeta, burbuja, miniatura)
#
# Las originales son fotos de ambiente (la mano con el brazalete) y el brazalete
# cae en el tercio de abajo, justo donde la web apoya el widget de pedido. Así
# que la foto no se usa tal cual:
#
#   -1     La foto sube hasta dejar el brazalete un poco por encima del centro, y
#          lo que queda libre abajo se funde a blanco: ahí va el widget.
#   -card  Un recorte 3:4 cerrado sobre el brazalete, centrada.
#
# Las dos salen de 896 x 1200. Después corre `python scripts/build-images.py`
# para sacar los anchos pequeños.
#
# Dos originales no son de ambiente sino de producto: el brazalete entero,
# cerrado en aro, llenando una foto cuadrada. A todo el ancho no cabría en un
# teléfono (la pantalla recorta los lados de la foto), así que se achica
# (`fit`) y lo que falta alrededor se rellena alargando su propio fondo, ya
# desenfocado: sigue siendo la misma foto, con más aire.
#
# Uso (desde apps/web):  python scripts/compose-photos.py
# Para una foto nueva, agrega su entrada a PHOTOS con el centro del brazalete.
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

WEB = Path(__file__).resolve().parent.parent
SOURCES = WEB.parent.parent / 'image-sources'
PRODUCTS = WEB / 'public/products'

WIDTH, HEIGHT = 896, 1200
WEBP = {'quality': 88, 'method': 6}

# A qué altura de la foto principal queda el centro del brazalete (0 arriba,
# 1 abajo). El widget de pedido tapa desde 0.66 hacia abajo en un teléfono.
BRACELET_AT = 0.47
# Cuántos píxeles tarda la foto en fundirse al blanco de la página.
FADE = 220

# Hasta dónde se mezcla el borde de una foto de producto con su fondo alargado.
FEATHER = 56

# Por foto: `center` es el centro del brazalete en la original, en fracción
# del ancho y del alto; `card` es el ancho del recorte de la tarjeta, en
# fracción del ancho de la original; `zoom` acerca la foto principal.
#
# Las de producto llevan `fit` en vez de `zoom`: qué parte del ancho ocupa la
# original, ya achicada, y `at`, a qué altura queda el centro del aro (más
# arriba que BRACELET_AT, porque el aro entero es alto). Su `card` es lo mismo
# que `fit`, para la tarjeta: ahí el aro va entero y centrado, porque cerrada
# sobre un trozo la burbuja de color quedaría casi vacía.
PHOTOS = {
    'brazalete-zafiro': {'center': (0.51, 0.725), 'card': 0.62, 'zoom': 1.15},
    'brazalete-navidad': {'center': (0.51, 0.725), 'card': 0.62, 'zoom': 1.15},
    'brazalete-rubi': {'center': (0.51, 0.735), 'card': 0.80, 'zoom': 1.0},
    'brazalete-esmeralda': {'center': (0.565, 0.65), 'card': 0.80, 'zoom': 1.0},
    'brazalete-rosa': {'center': (0.575, 0.655), 'card': 0.80, 'zoom': 1.0},
    'brazalete-cristal': {'center': (0.52, 0.745), 'card': 0.80, 'zoom': 1.0},
    'brazalete-vitral': {'center': (0.555, 0.50), 'fit': 0.70, 'at': 0.40, 'card': 0.92},
    'brazalete-primavera': {'center': (0.50, 0.52), 'fit': 0.70, 'at': 0.40, 'card': 0.92},
}


def source(slug: str) -> Image.Image:
    found = sorted(SOURCES.glob(f'{slug}.*'))
    if not found:
        raise SystemExit(f'Falta image-sources/{slug}.(jpg|webp|png)')
    return Image.open(found[0]).convert('RGB')


def main_photo(image: Image.Image, center: tuple[float, float], zoom: float) -> Image.Image:
    """La foto a todo el ancho, subida para que el brazalete quede en BRACELET_AT,
    y fundida a blanco donde se acaba."""
    scale = WIDTH * zoom / image.width
    scaled = image.resize(
        (round(image.width * scale), round(image.height * scale)), Image.LANCZOS
    )
    left = round(center[0] * scaled.width - WIDTH / 2)
    left = max(0, min(left, scaled.width - WIDTH))
    top = round(center[1] * scaled.height - BRACELET_AT * HEIGHT)
    top = max(0, top)

    canvas = np.full((HEIGHT, WIDTH, 3), 255, dtype=np.float32)
    rows = min(HEIGHT, scaled.height - top)
    photo = np.asarray(scaled.crop((left, top, left + WIDTH, top + rows)), dtype=np.float32)

    # 1 donde manda la foto, 0 donde ya es blanco: baja con suavidad al final.
    keep = np.ones(rows, dtype=np.float32)
    if rows < HEIGHT:
        fade = min(FADE, rows)
        ramp = np.linspace(1, 0, fade)
        keep[rows - fade :] = ramp * ramp * (3 - 2 * ramp)
    keep = keep[:, None, None]
    canvas[:rows] = photo * keep + 255 * (1 - keep)
    return Image.fromarray(canvas.round().astype(np.uint8))


def framed_photo(
    image: Image.Image, center: tuple[float, float], fit: float, at: float, fade: bool
) -> Image.Image:
    """Una foto de producto, achicada para que el aro quepa en un teléfono: el
    centro del aro va al medio y a la altura `at`, y alrededor sigue su propio
    fondo, alargado desde los bordes y desenfocado. Con `fade`, abajo se funde
    a blanco."""
    scale = WIDTH * fit / image.width
    scaled = image.resize(
        (round(image.width * scale), round(image.height * scale)), Image.LANCZOS
    )
    if scaled.width > WIDTH or scaled.height > HEIGHT:
        raise SystemExit('La foto no cabe: baja `fit` o `card`')
    # Si el aro no está en el medio de la original y no hay sitio para
    # centrarlo, la foto se arrima al borde: queda un poco descentrado.
    left = round(WIDTH / 2 - center[0] * scaled.width)
    left = max(0, min(left, WIDTH - scaled.width))
    top = round(at * HEIGHT - center[1] * scaled.height)
    top = max(0, min(top, HEIGHT - scaled.height))
    right, bottom = left + scaled.width, top + scaled.height

    # El fondo: los bordes de la foto, estirados hasta llenar el cuadro.
    stretched = np.pad(
        np.asarray(scaled),
        ((top, HEIGHT - bottom), (left, WIDTH - right), (0, 0)),
        mode='edge',
    )
    backdrop = np.asarray(
        Image.fromarray(stretched).filter(ImageFilter.GaussianBlur(FEATHER * 0.8)),
        dtype=np.float32,
    )

    # 1 donde manda la foto, 0 donde ya es fondo: se mezclan en el borde.
    def ramp(length: int, start: int, end: int) -> np.ndarray:
        inside = np.minimum(np.arange(length) - start, end - 1 - np.arange(length))
        t = np.clip(inside / FEATHER, 0, 1)
        return t * t * (3 - 2 * t)

    photo = (ramp(HEIGHT, top, bottom)[:, None] * ramp(WIDTH, left, right)[None, :])[..., None]
    canvas = stretched.astype(np.float32) * photo + backdrop * (1 - photo)

    if fade:
        # Abajo, donde se apoya el widget de pedido, todo se funde a blanco.
        start = bottom - FEATHER
        t = np.clip((np.arange(HEIGHT) - start) / FADE, 0, 1)
        white = (t * t * (3 - 2 * t))[:, None, None]
        canvas = canvas * (1 - white) + 255 * white
    return Image.fromarray(canvas.round().astype(np.uint8))


def card_photo(image: Image.Image, center: tuple[float, float], width: float) -> Image.Image:
    """Recorte 3:4 con el brazalete en el centro, sin salirse de la foto."""
    w = width * image.width
    h = w * HEIGHT / WIDTH
    cx, cy = center[0] * image.width, center[1] * image.height
    # Si el recorte no cabe hacia abajo, sube: el brazalete queda algo más baja.
    top = min(max(0, cy - h / 2), image.height - h)
    left = min(max(0, cx - w / 2), image.width - w)
    box = (round(left), round(top), round(left + w), round(top + h))
    return image.crop(box).resize((WIDTH, HEIGHT), Image.LANCZOS)


def main() -> None:
    PRODUCTS.mkdir(parents=True, exist_ok=True)
    for slug, spec in PHOTOS.items():
        image = source(slug)
        if 'fit' in spec:
            main = framed_photo(image, spec['center'], spec['fit'], spec['at'], fade=True)
            card = framed_photo(image, spec['center'], spec['card'], 0.5, fade=False)
        else:
            main = main_photo(image, spec['center'], spec['zoom'])
            card = card_photo(image, spec['center'], spec['card'])
        main.save(PRODUCTS / f'{slug}-1.webp', 'WEBP', **WEBP)
        card.save(PRODUCTS / f'{slug}-card.webp', 'WEBP', **WEBP)
        print(f'  {slug}: {image.width} x {image.height}')
    print(f'OK {len(PHOTOS)} brazaletes. Ahora: python scripts/build-images.py')


if __name__ == '__main__':
    main()
