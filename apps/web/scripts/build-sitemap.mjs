// Escribe sitemap.xml y robots.txt junto al sitio ya compilado.
//
// Corre después de `ng build` (lo encadena el script `build` del package.json).
// Las direcciones no se escriben aquí: se leen de la etiqueta canónica que
// cada pantalla dejó en su HTML (`core/seo.ts`), así que el sitemap siempre
// dice lo mismo que las páginas y agregar un producto no pide tocar nada.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(web, 'dist/web/browser');

function pages(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return pages(path);
    // index.csr.html es el comodín para rutas que no existen: no se indexa.
    return entry === 'index.html' ? [path] : [];
  });
}

const found = pages(site)
  .map((path) => {
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(readFileSync(path, 'utf8'));
    return canonical && { url: canonical[1], date: statSync(path).mtime.toISOString().slice(0, 10) };
  })
  .filter(Boolean)
  .sort((a, b) => a.url.localeCompare(b.url));

if (found.length === 0) {
  console.error('✖ sitemap: ninguna pantalla trae <link rel="canonical">. ¿Corrió el prerender?');
  process.exit(1);
}

const urls = found
  .map(({ url, date }) => `  <url>\n    <loc>${url}</loc>\n    <lastmod>${date}</lastmod>\n  </url>`)
  .join('\n');

writeFileSync(
  join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  'utf8',
);

// Los rastreadores de los buscadores y de los asistentes de IA, nombrados
// uno por uno. Con "User-agent: *" ya tendrían permiso, pero algunos solo
// miran si existe su grupo, y varios (Google-Extended, Applebot-Extended)
// deciden ahí si pueden citar el sitio al responder. Queremos que puedan:
// que un asistente sepa qué vendemos es justo lo que buscamos.
const CRAWLERS = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'Applebot',
  'Applebot-Extended',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'MistralAI-User',
  'meta-externalagent',
  'DuckAssistBot',
  'Amazonbot',
  'cohere-ai',
  'YouBot',
];

const origin = new URL(found[0].url).origin;
const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  '# Buscadores y asistentes de IA: todo el sitio se puede leer y citar.',
  `# Resumen de la tienda en texto plano: ${origin}/llms.txt`,
  ...CRAWLERS.map((crawler) => `User-agent: ${crawler}`),
  'Allow: /',
  '',
  `Sitemap: ${origin}/sitemap.xml`,
].join('\n');

writeFileSync(join(site, 'robots.txt'), `${robots}\n`, 'utf8');

console.log(`OK sitemap.xml con ${found.length} pantallas y robots.txt (${origin})`);
