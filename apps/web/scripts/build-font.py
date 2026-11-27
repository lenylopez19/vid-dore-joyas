# Hace la fuente de la tienda: public/fonts/inter-latin.woff2
#
# Parte de la Inter variable de @fontsource-variable/inter y le quita todo lo
# que la tienda no usa, sin tocar los trazos (misma letra, menos bytes):
#
#   * solo el eje de grosor 400-600 (la web usa normal y medium);
#   * solo el alfabeto latino: ASCII, latin-1, latin extendido A, comillas y
#     guiones tipográficos y símbolos de moneda. Si algún texto trae una letra
#     de fuera (griego, cirílico), el navegador la pinta con la fuente del
#     sistema: no se ve un cuadrado.
#
# Uso (desde apps/web):  python scripts/build-font.py
# Necesita `fonttools` y `brotli`:  pip install "fonttools[woff]"
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

WEB = Path(__file__).resolve().parent.parent
SOURCE = WEB / 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'
TARGET = WEB / 'public/fonts/inter-latin.woff2'
WEIGHTS = 'wght=400:600'
UNICODES = 'U+0020-007E,U+00A0-00FF,U+0100-017F,U+2000-206F,U+20A0-20BF'


def run(*args: str) -> None:
    subprocess.run([sys.executable, '-m', *args], check=True, stdout=subprocess.DEVNULL)


def main() -> None:
    if not SOURCE.exists():
        sys.exit(f'No está la fuente de origen: {SOURCE}\nCorre antes `pnpm install`.')
    with TemporaryDirectory() as tmp:
        partial = Path(tmp) / 'inter-partial.ttf'
        run('fontTools.varLib.instancer', str(SOURCE), WEIGHTS, '-o', str(partial))
        run(
            'fontTools.subset',
            str(partial),
            f'--unicodes={UNICODES}',
            '--layout-features=*',
            '--flavor=woff2',
            f'--output-file={TARGET}',
        )
    before, after = SOURCE.stat().st_size, TARGET.stat().st_size
    print(f'OK {TARGET.relative_to(WEB)}: {after / 1024:.1f} kB (origen {before / 1024:.1f} kB)')


if __name__ == '__main__':
    main()
