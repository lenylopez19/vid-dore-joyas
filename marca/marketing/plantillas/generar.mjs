// Piezas para redes, hechas con plantillas HTML y Chrome sin ventana.
// No gasta créditos: parte de las fotos que ya existen.
//
//   node marca/marketing/plantillas/generar.mjs
//
// Deja los JPG en `marca/marketing/piezas/` (no van al repositorio):
//   estado-<color>.jpg      1080 × 1920  estados de WhatsApp, historias
//   venta-<color>.jpg       1080 × 1350  Marketplace y grupos de compra-venta
//   colores.jpg, pack-3.jpg, regalo-navidad.jpg   piezas sueltas
//
// Los precios y los textos salen de la tienda (`apps/web/src/app/core/`):
// si cambian allí, se cambian aquí y se vuelve a correr.
// Chrome sin ventana necesita el sandbox de Bash desactivado en esta máquina.

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..');
const OUT = join(ROOT, 'marca/marketing/piezas');
const TMP = join(OUT, '.html');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CUADROS = join(ROOT, 'marca/video/cuadros');
const PRODUCTS = join(ROOT, 'apps/web/public/products');
const FONT = join(ROOT, 'apps/web/public/fonts/inter-latin.woff2');

const PRICE = 'RD$1,450';
const PACKS = '2 por RD$2,600 · 3 por RD$3,600';
const WHATSAPP = '829-875-9939';
const SITE = 'viddorejoyas.com';

// `light`: foto clara (producto sobre tela o blanco): texto oscuro, sin velo.
// `y`: dónde cae el brazalete en el cuadro vertical, para recortar el 4:5.
const COLORS = [
  { slug: 'zafiro', name: 'Zafiro', mood: 'Elegancia que se nota desde lejos', y: 70 },
  { slug: 'rubi', name: 'Rubí', mood: 'Para la que no pide permiso', y: 72 },
  { slug: 'esmeralda', name: 'Esmeralda', mood: 'El verde que lo eleva todo', y: 70 },
  { slug: 'rosa', name: 'Rosa', mood: 'Dulce, pero nunca tímida', y: 70 },
  { slug: 'cristal', name: 'Cristal', mood: 'Brillo puro, combina con todo', y: 70 },
  { slug: 'navidad', name: 'Navidad', mood: 'La Navidad, en tu muñeca', y: 70 },
  { slug: 'vitral', name: 'Vitral', mood: 'Todos los colores, una sola joya', y: 62, light: true },
  { slug: 'primavera', name: 'Primavera', mood: 'Suave como una mañana de abril', y: 70, light: true },
];

const url = (path) => 'file://' + path;

const base = (w, h, body, extra = '') => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; src: url('${url(FONT)}') format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
html, body { width: ${w}px; height: ${h}px; overflow: hidden; background: #fff; }
body { font-family: Inter, -apple-system, sans-serif; color: #131316; position: relative; }
.serif { font-family: Didot, 'Bodoni 72', 'Playfair Display', Georgia, serif; }
.photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.brand { letter-spacing: .32em; text-transform: uppercase; font-weight: 600; font-size: 26px; }
.pill { display: inline-block; padding: 14px 28px; border-radius: 999px; font-weight: 600; }
${extra}
</style></head><body>${body}</body></html>`;

function estado(c) {
  const dark = !c.light;
  const body = `
<img class="photo" src="${url(join(CUADROS, `brazalete-${c.slug}.jpg`))}">
${dark ? '<div style="position:absolute;inset:0 0 auto 0;height:720px;background:linear-gradient(#000000b0,#00000060 55%,#0000)"></div>' : ''}
<div style="position:absolute;top:150px;left:80px;right:80px;color:${dark ? '#fff' : '#131316'}">
  <div class="brand" style="opacity:.92">Vid Doré Joyas</div>
  <div class="serif" style="font-size:150px;line-height:1;margin-top:34px">${c.name}</div>
  <div class="serif" style="font-size:52px;font-style:italic;margin-top:22px;line-height:1.15">${c.mood}</div>
</div>
<div style="position:absolute;left:56px;right:56px;bottom:70px;background:#ffffffeb;border-radius:44px;padding:40px 44px;box-shadow:0 20px 60px #0003">
  <div style="display:flex;align-items:baseline;justify-content:space-between;gap:20px">
    <div style="font-size:72px;font-weight:700;letter-spacing:-.02em">${PRICE}</div>
    <div style="font-size:30px;font-weight:600;color:#5b5b66;text-align:right">${PACKS}</div>
  </div>
  <div style="font-size:32px;margin-top:18px;color:#3a3a44">Acero inoxidable con baño de oro 18K · circonias</div>
  <div style="font-size:32px;margin-top:8px;color:#3a3a44">Envío a todo el país · <b>pagas al recibir</b></div>
  <div class="pill" style="margin-top:28px;background:#25d366;color:#fff;font-size:38px;width:100%;text-align:center">WhatsApp ${WHATSAPP}</div>
</div>`;
  return base(1080, 1920, body);
}

function venta(c) {
  const body = `
<img class="photo" style="object-position:50% ${c.y}%" src="${url(join(CUADROS, `brazalete-${c.slug}.jpg`))}">
<div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(#0000,#0000008c)"></div>
<div style="position:absolute;left:50px;bottom:50px;right:50px;display:flex;align-items:flex-end;justify-content:space-between;color:#fff">
  <div>
    <div class="serif" style="font-size:84px;line-height:1">${c.name}</div>
    <div style="font-size:32px;margin-top:12px;font-weight:500">Envío a todo el país · pagas al recibir</div>
  </div>
  <div class="pill" style="background:#fff;color:#131316;font-size:46px;padding:18px 34px">${PRICE}</div>
</div>`;
  return base(1080, 1350, body);
}

function colores() {
  const cells = COLORS.map(
    (c) => `<figure style="margin:0;text-align:center">
  <img src="${url(join(PRODUCTS, `brazalete-${c.slug}-card.webp`))}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:28px">
  <figcaption class="serif" style="font-size:40px;margin-top:10px">${c.name}</figcaption></figure>`,
  ).join('');
  const body = `
<div style="padding:70px 60px 0;text-align:center">
  <div class="brand" style="color:#8a6d3b">Vid Doré Joyas</div>
  <div class="serif" style="font-size:88px;line-height:1.05;margin-top:22px">Un brazalete, ocho colores</div>
</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:26px 22px;padding:44px 50px 0">${cells}</div>
<div style="position:absolute;left:0;right:0;bottom:70px;text-align:center">
  <div style="font-size:44px;font-weight:700">${PRICE} · ${PACKS}</div>
  <div style="font-size:32px;margin-top:14px;color:#4a4a55">Combina colores · envío a todo el país · pagas al recibir</div>
  <div class="pill" style="margin-top:24px;background:#25d366;color:#fff;font-size:38px">WhatsApp ${WHATSAPP}</div>
</div>`;
  return base(1080, 1350, body);
}

function pack3() {
  const three = ['rubi', 'esmeralda', 'cristal'].map((s) => COLORS.find((c) => c.slug === s));
  const cells = three
    .map(
      (c) => `<figure style="margin:0;text-align:center;flex:1">
  <img src="${url(join(PRODUCTS, `brazalete-${c.slug}-card.webp`))}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:30px">
  <figcaption class="serif" style="font-size:42px;margin-top:12px">${c.name}</figcaption></figure>`,
    )
    .join('');
  const body = `
<div style="padding:80px 60px 0;text-align:center">
  <div class="brand" style="color:#8a6d3b">Vid Doré Joyas</div>
  <div class="serif" style="font-size:66px;line-height:1.12;margin-top:24px">Uno para ti, uno para tu mamá<br>y uno para tu mejor amiga</div>
</div>
<div style="display:flex;gap:24px;padding:50px 50px 0">${cells}</div>
<div style="position:absolute;left:0;right:0;bottom:110px;text-align:center">
  <div class="pill" style="background:#ee6490;color:#2b0613;font-size:48px;padding:18px 44px">3 por RD$3,600 · ahorras RD$750</div>
  <div style="font-size:32px;margin-top:22px;color:#4a4a55">Eliges los colores · envío a todo el país · pagas al recibir</div>
  <div style="font-size:32px;margin-top:8px;color:#4a4a55">WhatsApp ${WHATSAPP} · ${SITE}</div>
</div>`;
  return base(1080, 1350, body);
}

function regalo() {
  const body = `
<img class="photo" src="${url(join(CUADROS, 'brazalete-navidad.jpg'))}">
<div style="position:absolute;inset:0 0 auto 0;height:760px;background:linear-gradient(#000000b8,#00000060 60%,#0000)"></div>
<div style="position:absolute;top:150px;left:80px;right:80px;color:#fff">
  <div class="brand">Vid Doré Joyas</div>
  <div class="serif" style="font-size:112px;line-height:1.02;margin-top:34px">Dijo que no quería nada…</div>
  <div class="serif" style="font-size:54px;font-style:italic;margin-top:26px">un regalo que se pone ese mismo día 🎁</div>
</div>
<div style="position:absolute;left:56px;right:56px;bottom:70px;background:#ffffffeb;border-radius:44px;padding:40px 44px">
  <div style="font-size:64px;font-weight:700">${PRICE}</div>
  <div style="font-size:32px;margin-top:14px;color:#3a3a44">En Santiago, sale hoy si confirmas antes de las 2:00 p. m.</div>
  <div style="font-size:32px;margin-top:6px;color:#3a3a44">Resto del país: 1 a 2 días hábiles · <b>pagas al recibir</b></div>
  <div class="pill" style="margin-top:28px;background:#25d366;color:#fff;font-size:38px;width:100%;text-align:center">WhatsApp ${WHATSAPP}</div>
</div>`;
  return base(1080, 1920, body);
}

// Chrome sin ventana, manejado por su protocolo de depuración: así la vista
// mide justo lo que se pide (con --screenshot la ventana sale más baja).
async function openChrome() {
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    `--remote-debugging-port=${port}`, `--user-data-dir=${join(TMP, 'perfil')}`, 'about:blank',
  ], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await new Promise((r) => setTimeout(r, 200));
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = list.find((t) => t.type === 'page');
    } catch {}
  }
  if (!target) throw new Error('Chrome no arrancó');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const waiting = new Map();
  const events = [];
  ws.addEventListener('message', (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && waiting.has(msg.id)) {
      waiting.get(msg.id)(msg);
      waiting.delete(msg.id);
    } else if (msg.method) events.push(msg.method);
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const n = ++id;
      waiting.set(n, r);
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  await send('Page.enable');
  return { send, events, close: () => { ws.close(); proc.kill(); } };
}

async function render(chrome, name, html, w, h) {
  const file = join(TMP, `${name}.html`);
  writeFileSync(file, html);
  await chrome.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  chrome.events.length = 0;
  await chrome.send('Page.navigate', { url: url(file) });
  for (let i = 0; i < 100 && !chrome.events.includes('Page.loadEventFired'); i++) {
    await new Promise((r) => setTimeout(r, 50));
  }
  await chrome.send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
  const shot = await chrome.send('Page.captureScreenshot', {
    format: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: w, height: h, scale: 1 },
  });
  writeFileSync(join(OUT, `${name}.jpg`), Buffer.from(shot.result.data, 'base64'));
  console.log('OK', `${name}.jpg`);
}

mkdirSync(TMP, { recursive: true });
const chrome = await openChrome();
try {
  for (const c of COLORS) {
    await render(chrome, `estado-${c.slug}`, estado(c), 1080, 1920);
    await render(chrome, `venta-${c.slug}`, venta(c), 1080, 1350);
  }
  await render(chrome, 'colores', colores(), 1080, 1350);
  await render(chrome, 'pack-3', pack3(), 1080, 1350);
  await render(chrome, 'regalo-navidad', regalo(), 1080, 1920);
} finally {
  chrome.close();
  await new Promise((r) => setTimeout(r, 300));
  rmSync(TMP, { recursive: true, force: true });
}
