// Prepara el sitio compilado para GitHub Pages: lo copia a dist/web/pages con
// cada pantalla guardada como `x.html` en vez de `x/index.html`.
//
// Corre después de `pnpm build` (lo llama el despliegue, `pnpm build:pages`).
//
// Por qué: las direcciones canónicas, el sitemap y los enlaces que se
// comparten van sin barra final (`/producto/brazalete-zafiro`). GitHub Pages
// sirve `brazalete-zafiro.html` directo en esa dirección, pero si la pantalla
// es `brazalete-zafiro/index.html` responde con una redirección a la versión
// con barra: un salto de más en cada enlace de WhatsApp o de un anuncio.
//
// De paso deja `404.html`: es lo que Pages sirve para las rutas que no
// existen como archivo, y ahí va la app sin pintar, que lleva a la portada.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const built = join(web, 'dist/web/browser');
const pages = join(web, 'dist/web/pages');

if (!existsSync(join(built, 'index.html'))) {
  console.error('x build-pages: no hay sitio compilado. Corre antes `pnpm build`.');
  process.exit(1);
}

/** Todos los archivos del sitio compilado, con su ruta desde la raíz. */
function files(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? files(path) : [relative(built, path)];
  });
}

/** Dónde va cada archivo: las pantallas pierden su carpeta, lo demás no cambia. */
function target(file) {
  const folder = dirname(file);
  const isScreen = file.endsWith('index.html') && folder !== '.';
  return isScreen ? `${folder}.html` : file;
}

let screens = 0;
for (const file of files(built)) {
  const to = join(pages, target(file));
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(join(built, file), to);
  if (to.endsWith('.html') && target(file) !== file) screens += 1;
}
copyFileSync(join(built, 'index.csr.html'), join(pages, '404.html'));

console.log(`OK sitio para GitHub Pages en dist/web/pages (${screens} pantallas sin barra final)`);
