// Comprueba las reglas de interfaz del proyecto. Corre con `pnpm test`.
//
// 1. Las clases de componentes de daisyUI solo aparecen dentro de src/app/ui/.
// 2. Fuera de src/styles/themes.css no hay colores fijos: ni colores de la
//    paleta de Tailwind (bg-red-500, text-white), ni valores hex, ni estilos
//    en línea de color.
// 3. Las fotos van siempre en <ui-photo>: el único <img> es el suyo.
// 4. Cada foto de public/products/ tiene sus tamaños (scripts/build-images.py),
//    y cada color con modelo 3D, su imagen fija (scripts/build-model-posters.mjs).
// 5. No existe tailwind.config.js (Tailwind CSS 4 se configura en CSS).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const posix = (path) => path.split(sep).join('/');

function listFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return listFiles(path);
    return /\.(ts|html|css)$/.test(entry) ? [path] : [];
  });
}

// Clases de componentes de daisyUI 5 (https://daisyui.com/llms.txt).
const DAISY_COMPONENTS = [
  'accordion', 'alert', 'avatar', 'badge', 'breadcrumbs', 'btn', 'card', 'carousel', 'chat',
  'checkbox', 'collapse', 'countdown', 'diff', 'divider', 'dock', 'drawer', 'dropdown', 'fab',
  'fieldset', 'file-input', 'filter', 'footer', 'hero', 'indicator', 'input', 'join', 'kbd',
  'label', 'link', 'list', 'loading', 'mask', 'menu', 'mockup', 'modal', 'navbar', 'pagination',
  'progress', 'radial-progress', 'radio', 'range', 'rating', 'select', 'skeleton', 'stack',
  'stat', 'stats', 'status', 'steps', 'swap', 'tab', 'tabs', 'table', 'textarea', 'timeline',
  'toast', 'toggle', 'tooltip', 'validator', 'floating-label', 'glass',
];
const daisyClass = new RegExp(
  `^(?:[a-z-]+:)*(?:${DAISY_COMPONENTS.join('|')})(?:-[a-z0-9-]+)?$`,
);
// Utilidades de Tailwind que empiezan igual que un componente de daisyUI.
const TAILWIND_LOOKALIKES = /^(?:[a-z-]+:)*(?:table-(?:auto|fixed|cell|row|column|caption)|list-(?:none|disc|decimal|inside|outside)|mask-[a-z-]+|select-(?:none|text|all|auto)|tab-size-\d+)$/;

const PALETTE =
  'red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|stone|white|black';
const fixedColor = new RegExp(
  `\\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|shadow|accent|caret|placeholder)-(?:(?:${PALETTE})(?:-\\d{2,3})?|neutral-\\d{2,3})\\b`,
);
const hexColor = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/;
const inlineColor = /style\s*=\s*["'][^"']*(?:color|background|border-color|fill|stroke)\s*:/i;
const boundColor = /\[style\.(?:color|background|backgroundColor|background-color|borderColor|border-color|fill|stroke)\]/;

const problems = [];
const report = (file, line, message) =>
  problems.push(`${posix(relative(root, file))}:${line}  ${message}`);

for (const file of listFiles(src)) {
  const path = posix(relative(src, file));
  // themes.css declara los colores. index.html solo los repite en <meta name=theme-color>,
  // que el navegador lee antes de cargar el CSS y no admite variables.
  const isThemeFile = path === 'styles/themes.css' || path === 'index.html';
  const inUiKit = path.startsWith('app/ui/');
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);

  lines.forEach((line, index) => {
    const number = index + 1;
    if (!isThemeFile) {
      // &#123; y similares son entidades HTML, no colores.
      if (hexColor.test(line.replace(/&#\w+;/g, ''))) report(file, number, 'valor hex de color');
      if (fixedColor.test(line)) report(file, number, 'color fijo de Tailwind');
      if (inlineColor.test(line) || boundColor.test(line)) report(file, number, 'estilo en línea de color');
    }
    // Las fotos pasan por <ui-photo>, que elige ancho y formato.
    if (path !== 'app/ui/photo.ts' && /<img/.test(line)) {
      report(file, number, '<img> fuera de ui/photo.ts: usa <ui-photo>');
    }
    if (!inUiKit && path.startsWith('app/')) {
      for (const match of line.matchAll(/\b(?:class|routerLinkActive)\s*=\s*"([^"]*)"/g)) {
        for (const token of match[1].split(/\s+/)) {
          if (daisyClass.test(token) && !TAILWIND_LOOKALIKES.test(token)) {
            report(file, number, `clase de daisyUI fuera de ui/: "${token}"`);
          }
        }
      }
    }
  });
}

// Las fotos: de cada original salen sus anchos, y de la `-card` la cuadrada
// para compartir. Si falta alguna, el sitio sirve una foto enorme o un enlace
// roto en WhatsApp: hay que correr `python scripts/build-images.py`.
const PHOTO_WIDTHS = [224, 448, 640, 896];
const products = join(root, 'public/products');
if (existsSync(products)) {
  const files = new Set(readdirSync(products));
  for (const file of files) {
    const match = /^(.+)\.webp$/.exec(file);
    if (!match || PHOTO_WIDTHS.some((width) => match[1].endsWith(`-${width}`))) continue;
    const base = match[1];
    const expected = PHOTO_WIDTHS.flatMap((width) => [
      `${base}-${width}.avif`,
      ...(width === 896 ? [] : [`${base}-${width}.webp`]),
    ]);
    if (base.endsWith('-card')) expected.push(`${base.replace(/-card$/, '')}-share.jpg`);
    for (const name of expected) {
      if (!files.has(name)) {
        problems.push(`public/products/${name}  falta: corre python scripts/build-images.py`);
      }
    }
  }
}

// El modelo 3D arranca desde su imagen fija: sin ella, la tarjeta del
// catálogo y la miniatura del pedido salen vacías mientras el modelo llega.
const catalog = join(src, 'app/core/catalog/catalog.ts');
if (existsSync(catalog) && existsSync(products)) {
  const source = readFileSync(catalog, 'utf8');
  if (source.includes('-model.webp')) {
    for (const [, slug] of source.matchAll(/slug:\s*'([^']+)'/g)) {
      for (const image of [`${slug}-model.webp`, `${slug}-worn.webp`]) {
        if (!existsSync(join(products, image))) {
          problems.push(
            `public/products/${image}  falta: corre node scripts/build-model-posters.mjs`,
          );
        }
      }
    }
  }
}

// Las opiniones de ejemplo que vienen con la plantilla son inventadas. En
// cuanto el sitio deja de ser el de ejemplo (core/shop.ts), publicarlas sería
// engañar a quien compra: aquí se avisa para que se borren.
const EXAMPLE_SITE = 'https://viddore.do';
const shop = join(src, 'app/core/shop.ts');
const reviews = join(src, 'app/core/reviews.ts');
if (existsSync(shop) && existsSync(reviews)) {
  const site = /site:\s*'([^']+)'/.exec(readFileSync(shop, 'utf8'))?.[1];
  const examples = (readFileSync(reviews, 'utf8').match(/example:\s*true/g) ?? []).length;
  if (site && site !== EXAMPLE_SITE && examples > 0) {
    problems.push(
      `app/core/reviews.ts  ${examples} opinión(es) de ejemplo con el sitio ya en ${site}: bórralas, solo se publican reseñas reales`,
    );
  }
}

for (const name of ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.cjs', 'tailwind.config.mjs']) {
  if (existsSync(join(root, name))) problems.push(`${name}  no debe existir: Tailwind CSS 4 se configura en CSS`);
}

if (problems.length > 0) {
  console.error(`✖ Reglas de interfaz: ${problems.length} problema(s)\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log('✔ Reglas de interfaz: daisyUI solo en ui/, sin colores fijos, sin <img> suelto y con todos los tamaños de cada foto.');
