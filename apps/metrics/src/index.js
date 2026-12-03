/**
 * Contador de Vid Doré. Recibe lo que manda el sitio con `sendBeacon`
 * (texto plano, sin cookies) y lo guarda en D1. Solo acepta lo que viene de
 * la tienda: otro origen, un bot o un evento desconocido se ignoran.
 */
const ORIGINS = new Set(['https://viddorejoyas.com', 'https://www.viddorejoyas.com']);
const EVENTS = new Set(['visita', 'whatsapp']);
const BOTS = /bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit/i;

const clean = (v, max) =>
  typeof v === 'string' ? v.toLowerCase().replace(/[^a-z0-9_./\-]/g, '').slice(0, max) : '';

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { 'Access-Control-Allow-Origin': ORIGINS.has(origin) ? origin : 'https://viddorejoyas.com' };
    const url = new URL(request.url);

    if (request.method !== 'POST' || url.pathname !== '/ev') return new Response(null, { status: 204, headers });
    if (!ORIGINS.has(origin) || BOTS.test(request.headers.get('User-Agent') || '')) {
      return new Response(null, { status: 204, headers });
    }

    let body;
    try {
      body = JSON.parse((await request.text()).slice(0, 2000));
    } catch {
      return new Response(null, { status: 204, headers });
    }
    const e = clean(body.e, 20);
    if (!EVENTS.has(e)) return new Response(null, { status: 204, headers });

    await env.DB.prepare('INSERT INTO ev (ts, e, src, path, sid, dev) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(Date.now(), e, clean(body.src, 40) || 'directo', clean(body.path, 120), clean(body.sid, 16), body.dev === 'compu' ? 'compu' : 'celular')
      .run();
    return new Response(null, { status: 204, headers });
  },
};
