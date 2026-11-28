# Tienda de brazaletes

Catálogo de brazaletes con pedido por WhatsApp. Interfaz en español y precios en
pesos dominicanos (RD$). Es solo el front y es estático: los productos están
en un archivo y no hay servidor. Tiene el mismo diseño y la misma base que la
tienda de flores (`flower-shop`).

## Requisitos

| Herramienta | Versión | Nota |
|---|---|---|
| Node.js | 24 LTS o superior | |
| pnpm | 12.18 | No hace falta instalarlo: viene fijado en `package.json` y lo activa Corepack (incluido con Node). |

Activa pnpm una vez (crea el comando `pnpm`):

```bash
corepack enable
```

Si prefieres no hacerlo, antepón `corepack` a cada comando: `corepack pnpm dev`.

## Levantar

```bash
pnpm install
```

```bash
pnpm dev
```

La web queda en http://localhost:4600 (puerto fijo, para no chocar con
flower-shop en el 4400 ni con costeo-reventa en el 4500). Se detiene con Ctrl+C.

## Abrir con Docker

Para tenerla siempre abierta sin terminal (por ejemplo, para mostrarla):

```bash
docker compose up -d --build
```

Queda en http://localhost:8083 y aparece en Docker Desktop como
`pulseras-shop`. Muestra el código de cuando se construyó: después de cambiar
algo, repite el comando. Para trabajar en el código usa `pnpm dev`.

## Pantallas

| Ruta | Qué muestra |
|---|---|
| `/` | Portada: los brazaletes destacados, la promesa y los sellos, los colores, el catálogo, por qué enamora, la comparación con la bisutería común, los momentos, cómo pedir, envíos y preguntas frecuentes. |
| `/producto/:slug` | La foto, el selector de cuántos brazaletes, la frase del color, características, cómo llevarlo, la comparación y el botón **Pedir**. |
| `/brazaletes`, `/colecciones/:diseño` | Una sección del catálogo. Salen solas cuando el catálogo tenga más de un diseño; hoy no hay ninguna. |

No hay carrito: se elige el color y cuántas (1, 2 o 3; el pack sale más
barato) y se pide. Al tocar **Pedir** se abre WhatsApp con el mensaje ya
escrito: brazalete, color, cantidad y total.

## Antes de publicar

El nombre (Vid Doré Joyas), el WhatsApp y los precios ya son los reales. Se
cambian en `name` y `whatsapp` de `apps/web/src/app/core/shop.ts` (el número
va con código de país y solo dígitos) y en `UNIT_PRICE` y `PACKS` de
`apps/web/src/app/core/catalog/catalog.ts`; el nombre se repite en
`src/index.html` y `public/manifest.webmanifest`. Los envíos también están
confirmados (`DELIVERY_ZONES` en `core/shop.ts`), y la dirección del sitio es
la real (`site` en `core/shop.ts`: `https://viddorejoyas.com`; de ahí salen la
dirección canónica, la vista previa al compartir y el `sitemap.xml`). Esto
otro sigue pendiente:

1. **Horario y pago.** `hours` y `payment` en `core/shop.ts`.
2. **Fotos.** Cuatro de las ocho originales son pequeñas (432 px de ancho) y
   se ven suaves en pantallas grandes, y dos (Vitral y Primavera) son la foto
   de producto del proveedor, no el brazalete puesto en la muñeca. Para cambiarlas, sigue
   [FOTOS.md](FOTOS.md).
3. **Opiniones.** `core/reviews.ts` está vacío a propósito: solo se publican
   reseñas reales. Con tres o más de un color, aparecen las estrellas solas.
4. **Largo del brazalete.** No viene en la ficha del fabricante, así que el
   sitio no lo dice. Mide uno y agrégalo a la ficha y a las preguntas
   frecuentes: es de lo primero que preguntan.
5. **Garantía y cambios.** El sitio no promete ninguna. Si decides ofrecer
   una (por ejemplo, cambio si llega con defecto), se agrega en
   `core/story.ts` y en `core/faq.ts`.

## Pruebas

```bash
pnpm test
```

Comprueba las reglas de interfaz (sin clases de daisyUI fuera de `ui/`, sin
colores fijos, todas las fotos con sus tamaños) y corre las pruebas del
catálogo, los packs, el mensaje de WhatsApp y lo que la tienda afirma de la
brazalete (que diga de qué está hecha y no invente cifras ni garantías).

## Compilar

```bash
pnpm build
```

Deja el sitio estático en `apps/web/dist/web/browser`, con cada pantalla ya
pintada en su propio HTML. Se puede subir a cualquier hosting de archivos
estáticos; para las rutas que no existan como archivo, que sirva
`index.csr.html`. La compilación deja también `sitemap.xml`, `robots.txt` y
`llms.txt`.

## Publicar

El sitio vive en GitHub Pages, en https://viddorejoyas.com. Cada cambio que
llega a `main` se publica solo: `.github/workflows/deploy.yml` corre las
pruebas, compila, prepara el resultado para Pages (`pnpm build:pages`: cada
pantalla como `x.html`, para que las direcciones sin barra final no
redirijan) y sube `apps/web/dist/web/pages`. El avance se ve en la
pestaña Actions del repositorio (`lenylopez19/vid-dore-joyas`).

```bash
git push
```

El dominio se compró en Spaceship y apunta a GitHub Pages con estos registros
DNS: cuatro `A` en la raíz (`185.199.108.153`, `185.199.109.153`,
`185.199.110.153`, `185.199.111.153`) y un `CNAME` de `www` a
`lenylopez19.github.io`. `apps/web/public/CNAME` le dice a GitHub qué dominio
es: no se borra.

Las reglas del proyecto y la guía para agentes están en [AGENTS.md](AGENTS.md).
Para dejar la tienda igual en otra computadora, sigue
[docs/instalar-en-otra-maquina.md](docs/instalar-en-otra-maquina.md).
