# Hace los tamaños de cada foto: public/products/<foto>-<ancho>.webp y .avif
#
# Las fotos del catálogo son de 896 x 1200, pero casi nunca se ven así: la
# miniatura del pedido mide 56 px y la tarjeta del catálogo unos 220. Servir
# la grande para eso es gastar medio megabyte de más, así que de cada foto
# salen cuatro anchos y dos formatos, y el navegador se lleva el que necesita
# (lo elige con `srcset`; lo arma `core/catalog/photos.ts`).
#
# AVIF pesa un tercio menos que WebP a la misma calidad; el WebP queda de
# respaldo para navegadores viejos. El ancho mayor en WebP es la propia foto
# original, que no se toca.
#
# También pasan por aquí las imágenes fijas del modelo 3D (`<slug>-model.webp`,
# cuadradas y sin fondo), que salen de `node scripts/build-model-posters.mjs`.
#
# Uso (desde apps/web):  python scripts/build-images.py
# Con `--force` rehace también las que ya están al día.
import sys
from pathlib import Path

import numpy as np
from PIL import Image

WEB = Path(__file__).resolve().parent.parent
PRODUCTS = WEB / 'public/products'

# Anchos en píxeles. 224 para miniaturas y burbujas, 448 para la tarjeta del
# catálogo, 640 y 896 para la foto grande (896 cubre un móvil a 2x).
WIDTHS = (224, 448, 640, 896)
# Lo que mide cada original: las fotos, 3:4; la imagen del modelo 3D, cuadrada.
PHOTO = (896, 1200)
MODEL = (896, 896)
WEBP = {'quality': 82, 'method': 6}
AVIF = {'quality': 70, 'speed': 1}

# La foto cuadrada que se ve al compartir el enlace por WhatsApp: el centro de
# la `-card`, que ya trae el brazalete centrada. Va en JPEG porque es el formato
# que entienden todas las vistas previas.
SHARE = 1200
SHARE_JPEG = {'quality': 86, 'optimize': True, 'progressive': True}


def masters() -> list[Path]:
    """Las fotos originales: las que no llevan `-<ancho>` en el nombre."""
    sizes = {str(width) for width in WIDTHS}
    return sorted(
        path for path in PRODUCTS.glob('*.webp') if path.stem.rsplit('-', 1)[-1] not in sizes
    )


def resized(image: Image.Image, width: int) -> Image.Image:
    """Reduce la foto. Con transparencia, mezcla sobre alfa premultiplicado:
    si no, el color de fuera del recorte se cuela en el borde y deja halo."""
    size = (width, round(width * image.height / image.width))
    if image.mode != 'RGBA':
        return image.convert('RGB').resize(size, Image.LANCZOS)

    source = np.asarray(image, dtype=np.float32) / 255
    alpha = source[:, :, 3:4]
    premultiplied = np.concatenate([source[:, :, :3] * alpha, alpha], axis=2)
    small = np.asarray(
        Image.fromarray((premultiplied * 255).round().astype(np.uint8), 'RGBA').resize(
            size, Image.LANCZOS
        ),
        dtype=np.float32,
    ) / 255
    small_alpha = np.clip(small[:, :, 3:4], 1e-5, None)
    color = np.clip(small[:, :, :3] / small_alpha, 0, 1)
    out = np.concatenate([color, small[:, :, 3:4]], axis=2)
    return Image.fromarray((out * 255).round().astype(np.uint8), 'RGBA')


def share(master: Path, image: Image.Image) -> Path:
    """La foto cuadrada de la vista previa, a partir de la `-card`."""
    target = PRODUCTS / f'{master.stem.removesuffix("-card")}-share.jpg'
    top = (image.height - image.width) // 2
    square = image.convert('RGB').crop((0, top, image.width, top + image.width))
    square.resize((SHARE, SHARE), Image.LANCZOS).save(target, 'JPEG', **SHARE_JPEG)
    return target


def main() -> None:
    force = '--force' in sys.argv[1:]
    found = masters()
    if not found:
        sys.exit(f'No hay fotos en {PRODUCTS}')

    written = 0
    total = 0
    for master in found:
        stamp = master.stat().st_mtime
        image = Image.open(master)
        expected = MODEL if master.stem.endswith(('-model', '-worn')) else PHOTO
        if image.size != expected:
            print(f'  ! {master.name}: mide {image.size}, se esperaba {expected}')
        cache: dict[int, Image.Image] = {}
        for width in WIDTHS:
            # El ancho mayor en WebP ya es la foto original.
            formats = [('avif', AVIF)] if width == 896 else [('webp', WEBP), ('avif', AVIF)]
            for suffix, options in formats:
                target = PRODUCTS / f'{master.stem}-{width}.{suffix}'
                total += 1
                if not force and target.exists() and target.stat().st_mtime >= stamp:
                    continue
                if width not in cache:
                    cache[width] = resized(image, width) if width != 896 else image
                cache[width].save(target, suffix.upper(), **options)
                written += 1

        if master.stem.endswith('-card'):
            preview = PRODUCTS / f'{master.stem.removesuffix("-card")}-share.jpg'
            total += 1
            if force or not preview.exists() or preview.stat().st_mtime < stamp:
                share(master, image)
                written += 1
        print(f'  {master.name}')

    weight = sum(path.stat().st_size for path in PRODUCTS.iterdir()) / 1024
    print(f'OK {len(found)} fotos, {total} tamaños ({written} nuevos), {weight:.0f} kB en total')


if __name__ == '__main__':
    main()
