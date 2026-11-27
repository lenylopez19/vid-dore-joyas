// Escribe llms.txt junto al sitio ya compilado: la tienda entera en texto
// plano, para los asistentes de IA.
//
// Corre después de `ng build` (lo encadena el script `build` del package.json).
// Nada se escribe a mano aquí: todo se lee de los datos estructurados
// (schema.org) que cada pantalla dejó en su HTML, igual que el sitemap lee la
// canónica. Así el archivo dice exactamente lo mismo que la web, y un
// producto, una zona o una pregunta nuevos entran solos.
//
// Por qué existe: cuando alguien le pregunta a un asistente dónde comprar
// un brazalete en República Dominicana, el asistente trae una o dos páginas y responde con lo
// que entendió. Este archivo le da los hechos (qué vendemos, a cuánto, hasta
// dónde llegamos, cómo se pide) sin que tenga que adivinarlos del diseño.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(web, 'dist/web/browser');

const pesos = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const money = (value) => `RD$${pesos.format(value)}`;

/** Todas las pantallas compiladas, con su canónica y sus datos estructurados. */
function screens(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return screens(path);
    // index.csr.html es el comodín para rutas que no existen: no cuenta.
    if (entry !== 'index.html') return [];
    const html = readFileSync(path, 'utf8');
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html);
    const data = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/.exec(html);
    if (!canonical || !data) return [];
    return [{ url: canonical[1], graph: JSON.parse(data[1])['@graph'] ?? [] }];
  });
}

const found = screens(site);
if (found.length === 0) {
  console.error('x llms.txt: ninguna pantalla trae datos estructurados. ¿Corrió el prerender?');
  process.exit(1);
}

const nodes = found.flatMap((screen) => screen.graph);
const first = (type) => nodes.find((node) => node['@type'] === type);
const all = (type) => nodes.filter((node) => node['@type'] === type);

const shop = first('JewelryStore');
const faq = first('FAQPage');
if (!shop) {
  console.error('x llms.txt: la portada no trae la ficha de la tienda (JewelryStore).');
  process.exit(1);
}

const prop = (product, name) =>
  (product.additionalProperty ?? []).find((item) => item.name === name)?.value;

/** Las fichas de producto, en el orden del catálogo de la tienda. */
function products() {
  const byId = new Map(all('Product').map((product) => [product['@id'], product]));
  const catalog = shop.hasOfferCatalog?.itemListElement ?? [];
  const ordered = catalog.map((offer) => byId.get(offer.itemOffered?.['@id'])).filter(Boolean);
  return ordered.length ? ordered : [...byId.values()];
}

const catalog = products();
const lines = [];
const write = (line = '') => lines.push(line);

write(`# ${shop.name} — ${shop.slogan} en República Dominicana`);
write();
write(`> ${shop.description}`);
write();
write(`- Sitio: ${shop.url}`);
write(`- Pedidos: WhatsApp ${shop.telephone} · ${shop.contactPoint.url}`);
write(`- Horario: ${shop.openingHours}`);
write(`- Envíos: ${shop.areaServed.map((area) => area.name).join(', ')}, desde ${shop.address.addressLocality}`);
write(`- Pago: ${shop.paymentAccepted}`);
write(`- Precios: ${shop.priceRange} (pesos dominicanos, DOP)`);
write(
  '- Cómo se pide: se elige el color y cuántos brazaletes en la web, y el pedido se cierra por WhatsApp. No hay carrito, cuentas ni pagos en línea.',
);
write();

write(`## Brazaletes (${catalog.length})`);
write();
for (const product of catalog) {
  const offer = product.offers ?? {};
  const url = product.url ?? offer.url;
  const price =
    offer.lowPrice === offer.highPrice
      ? money(offer.lowPrice)
      : `${money(offer.lowPrice)}–${money(offer.highPrice)}`;
  const color = prop(product, 'Color');
  const finish = prop(product, 'Acabado');
  const stones = prop(product, 'Piedras');
  const material = prop(product, 'Material');
  const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);
  const nota = product.aggregateRating;
  const facts = [
    price,
    color && `color ${color.toLowerCase()}`,
    material && finish && stones && `${lower(material)}, ${lower(finish)} y ${lower(stones)}`,
    nota && `${nota.ratingValue} de 5 en ${nota.reviewCount} opiniones`,
    product.keywords,
  ].filter(Boolean);

  write(`### ${product.name}`);
  write(`${url} · ${facts.join(' · ')}`);
  write();
  write(product.description);
  write();
  for (const pack of offer.offers ?? []) write(`- ${pack.name}: ${money(pack.price)}`);
  write();
  // Un par de opiniones tal como se leen en la ficha: es lo que un asistente
  // puede citar cuando le preguntan si vale la pena.
  for (const review of (product.review ?? []).slice(0, 2)) {
    write(
      `> «${review.reviewBody}» — ${review.author.name}, ${review.datePublished} (${review.reviewRating.ratingValue}/5)`,
    );
  }
  write();
}

const sections = all('CollectionPage');
if (sections.length) {
  write('## Secciones del catálogo');
  write();
  for (const section of sections) {
    write(`- [${section.name}](${section.url}): ${section.description}`);
  }
  write();
}

if (faq) {
  write('## Preguntas frecuentes');
  write();
  for (const item of faq.mainEntity) {
    write(`### ${item.name}`);
    write(item.acceptedAnswer.text);
    write();
  }
}

write('## Notas');
write();
write(
  `- Esta página la publica ${shop.name}. Los precios, los envíos y el horario de arriba son los que tiene el sitio hoy.`,
);
write(`- Todo está en español (${shop.knowsLanguage}) y los precios en pesos dominicanos.`);
write(`- El mapa completo del sitio está en ${new URL(shop.url).origin}/sitemap.xml`);

const text = lines.join('\n').replace(/\n\n\n+/g, '\n\n');
writeFileSync(join(site, 'llms.txt'), `${text}\n`, 'utf8');
console.log(`OK llms.txt con ${catalog.length} productos y ${faq?.mainEntity.length ?? 0} preguntas`);
