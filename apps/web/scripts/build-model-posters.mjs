// Saca las imágenes fijas del modelo 3D de cada brazalete (896 × 896, sin
// fondo):
//   public/products/<slug>-model.webp  el modelo, como arranca el giro
//   public/products/<slug>-worn.webp   el brazalete «puesto», de canto: el
//                                      que abraza el extremo del widget de pedido
//
// Es lo que se ve mientras el modelo llega, así que tiene que ser el mismo
// brazalete en la misma pose en que arranca el giro. Por eso no se dibuja
// aparte: la pinta el propio código del modelo (src/app/ui/model/), en un
// navegador sin ventana, en el segundo 0 del giro.
//
// Hay que volver a correrlo cada vez que cambie la forma, la luz, la cámara
// o el color de las piedras de un modelo, o al agregar un color. Después,
// los tamaños:  python scripts/build-images.py
//
// Uso (desde apps/web):  node scripts/build-model-posters.mjs
// Necesita Chrome (o Chromium). Si no lo encuentra, o está en otro sitio,
// dile dónde:  CHROME=/ruta/al/chrome node scripts/build-model-posters.mjs
// Sin Chrome a mano, abre en cualquier navegador la dirección que imprime.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = join(root, 'src/app');
const publicDir = join(root, 'public');

/** El lado de la imagen: el ancho mayor de las fotos del catálogo. */
const SIZE = 896;
const WAIT_MS = 60_000;

// La página que pinta. Carga el catálogo y el motor tal como están en el
// proyecto (el servidor de abajo se los da ya traducidos a JavaScript), pinta
// cada modelo en el segundo 0 y devuelve la imagen.
const PAGE = `<!doctype html>
<meta charset="utf-8">
<title>Imágenes fijas del modelo 3D</title>
<script type="module">
  const say = (path, body) => fetch(path, { method: 'POST', body });
  try {
    const { PRODUCTS } = await import('/app/core/catalog/catalog');
    const { braceletStudio } = await import('/app/ui/model/renderer');
    const studio = braceletStudio();
    if (!studio) throw new Error('Este navegador no tiene WebGL 2');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = ${SIZE};
    const context = canvas.getContext('2d');
    for (const product of PRODUCTS) {
      if (!product.model) continue;
      // Dos imágenes por color: el modelo en la pose en que arranca el giro,
      // y el brazalete «puesto», el que abraza el extremo del widget de pedido.
      for (const [look, file] of [['turning', product.model.poster], ['worn', product.model.worn]]) {
        if (!studio.paint(context, product.model.gems, 0, look)) throw new Error('No se pudo pintar ' + product.slug);
        const image = await new Promise((done) => canvas.toBlob(done, 'image/webp', 0.92));
        if (!image || image.type !== 'image/webp') throw new Error('Este navegador no guarda WebP');
        await say('/save/' + file, image);
      }
    }
    await say('/done', '');
    document.body.textContent = 'Listo. Ya puedes cerrar esta pestaña.';
  } catch (error) {
    await say('/fail', String(error?.stack ?? error));
    document.body.textContent = String(error);
  }
</script>`;

/** El archivo TypeScript de `src/app` que corresponde a una dirección `/app/...`. */
function source(path) {
  const file = normalize(join(app, path.replace(/^\/app\//, '')));
  if (!file.startsWith(app + sep)) return null;
  return [file, `${file}.ts`].find((candidate) => candidate.endsWith('.ts') && existsSync(candidate));
}

function body(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });
}

const saved = [];
let finish;
const finished = new Promise((resolve, reject) => (finish = { resolve, reject }));

const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  try {
    if (request.method === 'GET' && path === '/') {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(PAGE);
    } else if (request.method === 'GET' && path.startsWith('/app/')) {
      const file = source(path);
      if (!file) return void response.writeHead(404).end();
      const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }).end(outputText);
    } else if (request.method === 'POST' && path.startsWith('/save/')) {
      // Solo se escribe donde van las imágenes de los modelos.
      const name = path.slice('/save/'.length);
      if (!/^products\/[a-z0-9-]+-(model|worn)\.webp$/.test(name)) return void response.writeHead(400).end();
      // La que salió igual no se toca: así `build-images.py` no rehace sus
      // tamaños, que es lo que tarda.
      const file = join(publicDir, name);
      const image = await body(request);
      const same = existsSync(file) && readFileSync(file).equals(image);
      if (!same) writeFileSync(file, image);
      saved.push(same ? `${name} (igual que antes)` : name);
      response.writeHead(204).end();
    } else if (request.method === 'POST' && path === '/done') {
      response.writeHead(204).end();
      finish.resolve();
    } else if (request.method === 'POST' && path === '/fail') {
      const reason = (await body(request)).toString('utf8');
      response.writeHead(204).end();
      finish.reject(new Error(reason));
    } else {
      response.writeHead(404).end();
    }
  } catch (error) {
    response.writeHead(500).end();
    finish.reject(error);
  }
});

function findChrome() {
  const candidates = [
    process.env.CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  return candidates.find((candidate) => candidate && existsSync(candidate));
}

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/`;

const chrome = findChrome();
let browser;
let profile;
if (chrome) {
  profile = mkdtempSync(join(tmpdir(), 'model-posters-'));
  browser = spawn(
    chrome,
    [
      '--headless=new',
      '--no-first-run',
      '--no-default-browser-check',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      `--user-data-dir=${profile}`,
      url,
    ],
    { stdio: 'ignore' },
  );
} else {
  console.log(`No encontré Chrome. Abre esta dirección en cualquier navegador:\n  ${url}`);
}

const timer = setTimeout(
  () => finish.reject(new Error(`El navegador no terminó en ${WAIT_MS / 1000} s`)),
  chrome ? WAIT_MS : WAIT_MS * 10,
);

let failed = false;
try {
  await finished;
  for (const name of saved) console.log(`  ${name}`);
  console.log(
    `OK ${saved.length} imágenes del modelo. Ahora sus tamaños: python scripts/build-images.py`,
  );
} catch (error) {
  failed = true;
  console.error(`✖ ${error.message}`);
} finally {
  clearTimeout(timer);
  browser?.kill();
  server.close();
  server.closeAllConnections?.();
  if (profile) rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(failed ? 1 : 0);
