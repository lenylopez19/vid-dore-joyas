# Tienda de brazaletes: guía para agentes

## Qué es
Tienda de brazaletes para República Dominicana. Muestra el catálogo y cada
pedido se cierra por WhatsApp: no hay carrito. Hoy es **solo el front y es
estático**: los productos viven en un archivo, no hay API, cuentas ni pagos.
Comparte diseño y base de código con la tienda de flores (`flower-shop`).

- Interfaz en español. Código, archivos y rutas internas en inglés (la URL
  que ve el cliente va en español: `/producto/:slug`).
- Tres pantallas: la portada (destacadas, colores y catálogo), la sección
  del catálogo (`/brazaletes`, `/colecciones/enredadera`; solo existen cuando
  hay más de un diseño) y la ficha del producto.
- Hoy se vende un solo diseño, el brazalete Enredadera, en ocho colores: cada
  color es un producto. Se lleva uno, o un pack de dos o tres con descuento.
- El brazalete es de acero inoxidable con baño de oro 18K y circonias de talla
  ovalada. La ficha del fabricante
  está resumida al principio de `core/catalog/catalog.ts`.
- Moneda: pesos dominicanos, se muestra `RD$3,400`.
- Pensada primero para teléfono; en escritorio se adapta.
- Cómo levantar y probar: `README.md`.
- Dejar la tienda igual en otra máquina: `docs/instalar-en-otra-maquina.md`.

## Estructura
```
apps/web                    Angular 22 + Tailwind CSS 4 + daisyUI 5.
  src/app/core/             Datos y lógica, sin interfaz.
    shop.ts                 Nombre, WhatsApp, zonas de envío, horario y pago.
    catalog/catalog.ts      Los productos (PRODUCTS), los packs y sus tipos.
    catalog/categories.ts   Las secciones con pantalla propia (CATEGORIES).
    catalog/photos.ts       Los anchos de cada foto y sus `srcset`.
    seo.ts                  Qué ven Google, WhatsApp y los asistentes de IA.
    story.ts                La voz de la tienda: la promesa, los sellos, la
                            comparación y los momentos (portada y ficha), y
                            los videos de «Míralo en movimiento».
    faq.ts                  Las preguntas frecuentes (portada y FAQPage).
    reviews.ts              Las opiniones y la nota de cada brazalete.
    whatsapp.ts             Texto del pedido y enlace wa.me.
  src/app/ui/               Kit de interfaz. Único lugar con clases de daisyUI.
    photo.ts                Único sitio con <img>: elige ancho y formato.
    clip.ts                 El clip del brazalete en movimiento (ui-clip).
    model.ts                El brazalete en 3D, girando (ui-model).
    model/                  Lo que lo pinta, sin librerías: la forma
                            (enredadera.ts), la luz y los materiales
                            (shaders.ts) y el motor, uno para toda la
                            pantalla (renderer.ts). Se baja aparte, al verse.
    stars.ts                La nota en estrellas (ui-stars).
    badge.ts                Los distintivos del producto: «Más pedido» y el pack.
    footer.ts               El pie, con los enlaces a las secciones.
  src/app/pages/            home (portada), category (sección) y product.
  src/app.routes.server.ts  Qué rutas se guardan ya pintadas al compilar.
  src/styles/themes.css     Único archivo con colores.
apps/metrics                El contador de visitas y toques a WhatsApp
                            (Cloudflare Worker + D1) y su resumen.
  public/products/          Fotos de los productos y la imagen fija de su
                            modelo 3D: la original y sus tamaños.
  public/videos/            El clip de cada color que lo tiene y los videos
                            de redes (`reel-*`), cada uno con su portada.
  public/fonts/             La letra ya recortada (build-font.py).
  scripts/                  check-style-rules.mjs, compose-photos.py,
                            build-model-posters.mjs, build-images.py,
                            build-font.py, build-sitemap.mjs y build-llms.mjs
                            (los dos últimos corren solos con `pnpm build`).
image-sources/              Fotos originales, una por brazalete.
```

## Comandos
pnpm se usa a través de Corepack: `corepack pnpm <comando>` funciona siempre;
con `corepack enable` basta `pnpm <comando>`.

| Tarea | Comando |
|---|---|
| Instalar dependencias | `pnpm install` |
| Levantar la web (puerto 4600) | `pnpm dev` |
| Reglas de interfaz y pruebas | `pnpm test` |
| Revisar tipos | `pnpm typecheck` |
| Compilar | `pnpm build` |
| Preparar lo compilado para GitHub Pages | `pnpm build:pages` |

Después de cambiar código de Angular, compila (`pnpm build`): la compilación
revisa las plantillas.

## Tareas frecuentes
| Tarea | Dónde |
|---|---|
| Agregar o cambiar un color | `PRODUCTS` en `core/catalog/catalog.ts` (una llamada a `bracelet`) |
| Cambiar los precios | `UNIT_PRICE` y `PACKS` en `core/catalog/catalog.ts` |
| Cambiar la frase, la descripción o el «cómo llevarla» de un color | `mood`, `description` y `styling` en su `bracelet(...)` (`core/catalog/catalog.ts`) |
| Cambiar los motivos («Por qué te va a enamorar») | `HIGHLIGHTS` en `core/catalog/catalog.ts` |
| Cambiar la promesa, los sellos, la comparación o los momentos | `core/story.ts` |
| Marcar un producto como «Más pedido» | `bestSeller: true` en el producto (`core/catalog/catalog.ts`) |
| Cambiar el descuento de un pack | En ese pack de `PACKS`: `price` es lo que se cobra y `regularPrice` lo que costarían esos brazaletes sueltas. Para quitarlo, borra `regularPrice` |
| Cambiar el número de WhatsApp, nombre, zona, horario o la dirección del sitio | `core/shop.ts` |
| Cambiar el título o la descripción que salen en Google | `core/seo.ts` |
| Cambiar el texto del pedido que llega por WhatsApp | `orderMessage` en `core/whatsapp.ts` |
| Cambiar o agregar una pregunta frecuente | `FAQ` en `core/faq.ts` |
| Publicar una opinión de un cliente | `REVIEWS` en `core/reviews.ts` |
| Cambiar el color de las piedras del modelo 3D | `gems` en su `bracelet(...)` (`core/catalog/catalog.ts`): rojo, verde y azul, de 0 a 1. Después, rehacer su imagen fija |
| Cambiar la forma del modelo 3D (piedras, tallo, broche) | `ui/model/enredadera.ts`. Después, rehacer las imágenes fijas |
| Cambiar el oro, la luz, el giro o los destellos del modelo 3D | `ui/model/shaders.ts` (materiales y luz) y `ui/model/renderer.ts` (cámara, pose, giro, destellos). Después, rehacer las imágenes fijas |
| Rehacer las imágenes del modelo 3D (la fija y la «puesta» del widget) | `node scripts/build-model-posters.mjs` y `python scripts/build-images.py` (`FOTOS.md`) |
| Agregar o quitar un video de «Míralo en movimiento» | `REELS` en `core/story.ts` y su archivo en `public/videos/` (`FOTOS.md`) |
| Cambiar o agregar fotos | `FOTOS.md`: original en `image-sources/`, su entrada en `scripts/compose-photos.py`, y `python scripts/compose-photos.py` y `python scripts/build-images.py` |
| Cambiar colores | `src/styles/themes.css` |
| Usar un icono nuevo | Agrégalo al mapa de `ui/icon.ts` |
| Usar otro componente de daisyUI | Agrégalo a `include` del `@plugin "daisyui"` en `styles/themes.css` |
| Agregar otro diseño de brazalete | Un `CollectionId` nuevo y sus productos: su sección sale sola (`core/catalog/categories.ts`) |

## Qué recurso usar
| Tarea | Recurso |
|---|---|
| Componentes, signals, rutas o pruebas de Angular | Skill `angular-developer`; MCP `angular-cli` |
| Clases, componentes o temas de daisyUI | Skill `daisyui`; MCP `daisyui`; https://daisyui.com/llms.txt |
| Utilidades de Tailwind CSS 4 | https://tailwindcss.com/docs |
| Pruebas | https://vitest.dev/llms.txt |
| Iconos | https://lucide.dev/guide/packages/angular |

Antes de escribir código de una tecnología, lee su documentación actual.

## Reglas del proyecto
Las cinco primeras se comprueban solas con `pnpm test`
(`apps/web/scripts/check-style-rules.mjs`).

- **Interfaz.** Las clases de daisyUI solo aparecen dentro de
  `apps/web/src/app/ui/`. Las páginas usan esos componentes.
- **Colores.** Solo colores semánticos del tema y los tokens propios
  (`muted`, `stage-*`, `whatsapp`). Nada de colores fijos de
  Tailwind, valores hex ni estilos en línea de color fuera de `themes.css`.
- **Tailwind CSS 4** se configura en CSS: no existe `tailwind.config.js`.
- **Fotos en `<ui-photo>`.** El único `<img>` del proyecto es el suyo.
- **Fotos completas.** Cada foto de `public/products/` tiene sus cuatro anchos
  y, la `-card`, su cuadrada para compartir: `python scripts/build-images.py`.
  Cada color con modelo 3D tiene sus dos imágenes (`<slug>-model.webp` y
  `<slug>-worn.webp`).
  Las dos fotos de cada brazalete salen de su original con
  `python scripts/compose-photos.py`.
- **Datos fuera de las páginas.** Los productos y los datos de la tienda solo
  se escriben en `core/`. Las páginas no llevan nombres, precios ni teléfonos.
  Cuando haya API, cambia `core/catalog` y las páginas no se tocan.
- **Pedido por WhatsApp.** Todo enlace a WhatsApp sale de `core/whatsapp.ts`.
  El mensaje lleva el brazalete, el color, cuántos son y el total; con más de
  una, deja dicho que los colores se pueden combinar.
- **Packs.** Se lleva un brazalete, o un pack de dos o de tres que sale más
  barato por unidad. El precio tachado de un pack (`regularPrice`) es el de
  esos mismos brazaletes comprados sueltos, ni un peso más: `pnpm test` lo
  comprueba. No se tachan precios «de antes» que nunca se cobraron.
- **Widget de pedido.** Las pastillas de cuántos brazaletes y la ficha en cristal son un
  solo componente (`ui/product.ts`, `ui-product-picker`): el mismo en la
  portada, sobre la foto de la ficha y en la barra flotante de abajo. En su
  extremo izquierdo lleva el brazalete «puesto» (regla «Modelo 3D»). En la
  ficha, el botón de pedir del widget que se está viendo respira, abre un halo
  verde y lo cruza un brillo para llamar la atención (`attention`, en
  `styles.css`); en la portada, no.
- **Ganchos.** Hay dos, y salen del catálogo: «Más pedido» (`bestSeller`) y
  el pack (`regularPrice` en los packs con descuento). Se pintan con
  `ui-product-badges` (`ui/badge.ts`), el mismo en la tarjeta y en el widget
  de pedido; el texto sale de `offerLabel` («3 por RD$3,600», «Ahorras
  RD$750»). El rosa de acento es solo de ese distintivo. Tienen que ser
  verdad: «Más pedido» lo lleva el color que más sale (uno, a lo sumo dos;
  hoy ninguno, porque la tienda es nueva) y `price` es siempre lo que se
  cobra y lo que va en el pedido.
- **Se vende con emoción y con la verdad.** La tienda habla de lo que se
  siente al llevarla (cada color tiene su frase, `mood`; la portada, su
  promesa y sus momentos), y cada afirmación sobre el brazalete sale de la
  ficha del fabricante:
  - Sí se dice: acero inoxidable, que no se oxida ni mancha la piel; baño de
    oro de 18 quilates; circonias de talla ovalada, engastadas; acero
    hipoalergénico (lo declara el fabricante) y conformidad con REACH.
  - Se dice tal cual: es un baño sobre acero, no oro macizo, y las piedras
    son circonias. Los nombres (Zafiro, Rubí, Esmeralda) son el color.
  - El acero no se oxida con el agua, pero el baño se cuida: no se promete
    «a prueba de agua». El largo no viene en la ficha: no se publica hasta
    medir el brazalete.
  - Nunca: porcentajes de clientas satisfechas, reseñas inventadas, cuentas
    regresivas, «quedan 3», ni garantías o devoluciones que la tienda no
    haya decidido ofrecer. `pnpm test` revisa las más obvias.
  - La comparación (`VERSUS`) habla de la «bisutería común» en general, con
    «suele» y «puede»: no nombra ni describe a ninguna tienda.
- **Opiniones.** Viven en `core/reviews.ts`, y de ahí salen las tres cosas a
  la vez: las estrellas de la tarjeta del catálogo, la sección «Lo que dicen»
  de la ficha y el `aggregateRating` del schema. Las reglas no son de estilo:
  - Solo se publica lo que alguien escribió de verdad, con su permiso y con
    fecha. Se corrigen tildes, nada más. Nunca se inventan ni se compran.
  - Con menos de `MIN_REVIEWS` (tres) no se muestra nota: una media de una
    sola opinión no es una media.
  - Nunca una media sin las opiniones debajo, ni en pantalla ni en el schema.
  - En la tienda (`JewelryStore`) no va `aggregateRating`: Google ignora las
    valoraciones que un negocio se pone a sí mismo, y es la señal que hace
    desconfiar. Las estrellas que cuentan son las del perfil de Google
    Business; las del sitio solo acompañan.
  - Hoy no hay ninguna: la tienda es nueva y `REVIEWS` está vacío. Si se
    agregan de muestra, van con `example: true`; `pnpm test` falla si siguen
    ahí cuando `SHOP.site` ya no es el dominio de ejemplo.
  - Las estrellas son `ui-stars` (`ui/stars.ts`), en el dorado del tema
    (`warning`), y es el único sitio donde se usa ese color.
- **Dinero.** Enteros en pesos; se formatea con `formatDop` o el pipe `dop`.
- **Legibilidad.** Texto pequeño con contraste 4.5:1: el texto secundario usa
  `text-muted`, no opacidades bajas.
- **Táctil.** Controles de 44 × 44 px o más, campos con letra de 16 px o más,
  nada que dependa de pasar el cursor.
- **Movimiento.** Las animaciones respetan `prefers-reduced-motion`.
- **Carga.** La página tiene que verse al instante, también con datos lentos:
  - Las pantallas se guardan ya pintadas al compilar (`outputMode: static`),
    así que el HTML llega con los brazaletes dentro y el JavaScript solo los
    adopta (hidratación). Nada de código que necesite `window`,
    `getComputedStyle` ni `ResizeObserver` al construir un componente: eso va
    en `afterNextRender` o detrás de `isPlatformBrowser`.
  - Toda foto va en `<ui-photo>` (`ui/photo.ts`): es el único `<img>` del
    proyecto. Lleva siempre `sizes` con el ancho real con que se verá, y
    `priority` solo la que ya se ve al abrir la pantalla. Nunca `lazy` con
    `fetchpriority="low"`: Chrome deja la foto sin cargar.
  - De daisyUI solo entra en el CSS lo que se usa (`include` en `themes.css`).
  - La letra es la recortada de `public/fonts/`, y se precarga en
    `index.html`. Nada de fuentes ni scripts de otros dominios.
  - Las demás pantallas se bajan solas cuando el navegador queda desocupado
    (`preload.ts`), para que el toque no espere a la red. Nunca antes de que
    la página esté cargada del todo, y nunca con ahorro de datos o red lenta:
    primero se ve el brazalete, después se adelanta trabajo.
- **Esperas con aviso.** Ninguna espera se queda muda: cada pantalla se trae
  de la red la primera vez que se abre, y con mala señal son segundos. El
  estado del cambio de pantalla vive en `core/navigation.ts`.
  - **El aviso va en lo que se tocó.** El elemento que recibió el toque queda
    marcado con `data-busy` mientras su pantalla viene en camino: una tarjeta
    o una diapositiva (`surface`) se cubre con un velo y le gira un aro
    encima; una pastilla, una miniatura o un enlace del pie (`inline`) se
    apaga y respira. Lo marca `index.html`, que es también el único sitio que
    decide qué toque hace esperar (enlace nuestro, a otra pantalla, en esta
    pestaña), y lo quita `core/navigation.ts` cuando la pantalla llega o
    falla. El aspecto está en `styles.css`.
  - Todo sale a los 160 ms, no antes: casi todos los cambios de pantalla son
    instantáneos y un velo que va y viene en un pestañeo es un parpadeo, no
    un aviso.
  - La barra de arriba (`ui/progress.ts`) es el respaldo, no el aviso: sale
    cuando no hay elemento que apagar —volver atrás, el teclado— y mientras la
    app se adopta. Con la app viva y un elemento marcado se queda quieta
    (`barPhase`): dos avisos para una sola espera son uno de más.
  - Si pasa de 2,2 s se suma el aviso de red lenta, y si no llegó, el de
    reintentar (`ui-notice`).
  - La barra se esconde con `data-phase`, nunca se muestra con él: al
    compilar, el CSS que viaja dentro del HTML se queda solo con las reglas
    que casan con lo que ya hay pintado, y una regla escrita para un estado
    que todavía no existe se perdería. Por eso mismo el aspecto de `data-busy`
    no viaja ahí: no pasa nada, porque la hoja entera llega con la página y
    ese rato lo cubre la barra.
  - Mientras la app se adopta no hay JavaScript propio que avise: ese aviso lo
    enciende el toque desde `index.html`, con la fase `waking`, que se apaga
    sola si la app no llega a tomar el mando. En cuanto la app está lista
    marca el `<html>` con `data-ready` y la barra deja de encenderse desde
    ahí.
- **Medición.** Lo único que se mide es de dónde llega cada visita y cuántas
  tocan WhatsApp, para saber qué canal vende. Lo manda un script corto de
  `index.html` (sin cookies ni datos personales, solo en el dominio de la
  tienda) a un contador propio en Cloudflare, `apps/metrics` (Worker + D1,
  `npx wrangler deploy` desde esa carpeta). El origen sale de `?utm_source=`:
  todo enlace que se publique en redes lo lleva (`facebook`, `marketplace`,
  `grupos`, `whatsapp`, `instagram`, `tiktok`…). El resumen por origen:
  `sh apps/metrics/resumen.sh 7`. Nada de Google Analytics ni píxeles de
  otros.
- **«Pulsera» para quien busca.** La tienda le dice «brazalete» al producto
  en nombres, textos y direcciones. La palabra «pulsera» aparece solo donde
  ayuda a que la encuentren: el subtítulo de la tienda (`tagline`), las
  descripciones para Google, las palabras clave y `alternateName` del
  producto (`core/seo.ts`) y dos preguntas frecuentes. No se usa en lo demás.
- **Buscadores y compartir.** Lo que se ve en Google y en la vista previa de
  WhatsApp sale de `core/seo.ts`, y cada pantalla lo aplica con `Seo.apply()`:
  título, descripción, dirección canónica, Open Graph y datos estructurados
  (schema.org). Nada de meta etiquetas sueltas en las páginas ni en
  `index.html`. Cada diseño y cada tipo con productos tiene su pantalla
  (`CATEGORIES`): la ruta, el prerender y el sitemap salen del catálogo, y se
  enlazan desde el pie y desde la ficha. No se hace pantalla de lo que ya es
  el catálogo entero (por eso hoy no hay ninguna). Cada pantalla lleva un solo `<h1>`; en la portada va oculto
  (`sr-only`) porque ahí el título lo dicen los brazaletes. Las direcciones que
  salen afuera son completas y se arman con `SHOP.site`. `sitemap.xml`,
  `robots.txt` y `llms.txt` los escribe `pnpm build` leyendo las canónicas y
  los datos estructurados de cada pantalla, así que un producto nuevo entra
  solo.
- **Asistentes de IA.** Que un asistente sepa recomendar la tienda es parte
  del trabajo de `core/seo.ts`: no hay nada aparte que mantener.
  - La portada publica la tienda entera: `JewelryStore` con horario, envíos,
    pago, rango de precios y `hasOfferCatalog` (cada brazalete con su precio
    más bajo).
  - Cada ficha publica un `Offer` por pack, no solo el rango, más `sku`,
    `color`, `material`, `keywords` y `additionalProperty` (color, acabado,
    piedras, detalles).
  - Las preguntas frecuentes se escriben una sola vez en `core/faq.ts`: la
    portada las muestra a la vista y `seo.ts` las publica como `FAQPage`.
    Nunca se publica una pregunta que no se lea en pantalla.
  - `llms.txt` (en la raíz del sitio) es la tienda en texto plano para los
    asistentes; `build-llms.mjs` lo arma leyendo el schema.org ya compilado,
    así que no se escribe a mano ni puede contradecir a la web.
  - La nota viaja con el brazalete: `aggregateRating` en la ficha y en el catálogo
    de la portada, y un par de opiniones citadas en `llms.txt`.
  - `robots.txt` nombra a los rastreadores de los buscadores y de los
    asistentes, y les deja leer y citar todo el sitio.
  - Todo lo de arriba tiene que ser cierto: precio, envío y horario salen de
    `core/`. Nada de reseñas, valoraciones ni premios inventados.
- **Estilo.** Elegante, bonito, evocador y emocionante, dirigido a mujeres.
  Limpio y con mucho aire: los brazaletes son el único color de la pantalla.
- **Fotos.** Realistas, con luz suave: el brazalete puesto en la muñeca, sin
  rostro; nada de ilustraciones ni recortes pegados. El Vitral y el Primavera
  todavía no tienen foto puesta: van con la foto de producto del proveedor
  (el aro entero, sobre tela o sobre blanco), achicada y con su fondo alargado
  para que quepa en un teléfono (`fit` en `compose-photos.py`); se cambian
  cuando haya una en la muñeca. Cada producto parte de
  una original en `image-sources/` y de ella salen dos fotos verticales 3:4
  (896 × 1200) con `python scripts/compose-photos.py`:
  1. `<slug>-1`: la foto a todo el ancho, con el brazalete un poco por encima
     del centro y la parte de abajo fundida a blanco. Es la segunda imagen
     de la portada y la ficha, detrás del modelo 3D, y el blanco de abajo es donde se apoya el widget de pedido:
     el brazalete nunca queda tapado por las pastillas.
  2. `<slug>-card` (`cardImage`): un recorte cerrado sobre el brazalete, para
     las burbujas de color y lo que se comparte; y para la tarjeta del
     catálogo y la miniatura del pedido si el producto no trae modelo 3D.
  `decorImage` es opcional y hoy ningún producto lo trae. `--theme-stage-*`
  es el tono que queda detrás de las fotos en pantallas anchas. El
  procedimiento completo está en `FOTOS.md`.
- **Clips.** Un color puede llevar un clip corto en movimiento (`video` en el
  producto; se activa con `hasVideo: true` en su `bracelet(...)`). El archivo
  va en `public/videos/<slug>.mp4` (vertical 9:16, unos 8 s, sin texto) con
  su portada `<slug>-poster.webp`. Se pinta con `ui-clip` (`ui/clip.ts`): no
  se baja con la página, arranca en silencio al verse y se pausa al salir;
  con «reducir movimiento» o ahorro de datos no arranca solo. Sale en la
  ficha de ese color y en la fila «Míralo en movimiento» de la portada
  (`MOTION_CLIPS` en `core/story.ts`): primero el clip de cada color que lo
  tiene y después los videos de redes (`REELS`, `public/videos/reel-*.mp4`),
  que son esos mismos clips con una frase encima y un cierre con el nombre y
  el WhatsApp de la tienda (el de los colores no parte de un clip: es la foto
  de cada color, una tras otra). Ese cierre va pintado dentro del video: si
  cambia el número, se rehacen; y lo que dice cada uno tiene que seguir
  siendo cierto (el de los colores dice «8 colores»: al agregar o quitar un
  color, se rehace). Los clips son
  animaciones generadas a partir de la foto del producto, no grabaciones, y
  la tienda lo dice junto al video (`MOTION.note` en `core/story.ts`): no se
  quita esa línea ni se presentan como video real. Un clip donde el
  brazalete cambia de forma o de piedras no se publica. Los originales, los
  cuadros iniciales y los videos para redes están en `marca/video/` (los clips
  y los finales no se suben al repositorio: pesan mucho).
- **Modelo 3D.** El brazalete en tres dimensiones, girando y destellando
  (`ui-model`, `ui/model.ts`), es la primera imagen del brazalete en toda la
  tienda: en cada destacado de la portada y en la ficha (con la foto de
  segunda, a un toque en el interruptor «Modelo 3D / Foto», `ui-switch`; sus
  opciones son `MODEL_VIEWS`, en `core/story.ts`) y en la tarjeta del
  catálogo. El widget de pedido no lleva el modelo, sino una imagen sacada de
  él (abajo, «Puesto en el widget»). Las burbujas de «Elige tu color» y lo que
  se comparte o ve Google siguen siendo fotos.
  - Es un modelo dibujado con números a partir de las fotos
    (`ui/model/enredadera.ts`), no una foto ni una grabación, y la tienda lo
    llama por su nombre (`MODEL` en `core/story.ts`): «Modelo 3D», nunca
    «foto» ni «video». Es la única ilustración del brazalete que se admite.
  - Tiene que parecerse al brazalete: ovaladas en engaste de cuatro uñas,
    tallo ondulado con dos hojas por tramo y broche de caja. La ficha del
    fabricante no trae medidas ni cuántas piedras lleva; las del modelo salen
    de las fotos. Si el brazalete real es distinto, se corrige el modelo.
  - De un color a otro cambia `gems` en su `bracelet(...)`: uno, dos o tres
    colores, que se turnan de piedra en piedra (cada piedra lleva su turno,
    `GEM_TURNS` en `ui/model/enredadera.ts`). Son los colores de las piedras, como los de su foto, no de la interfaz:
    por eso viven en el catálogo y no en `themes.css`. Igual el oro y la luz
    de `ui/model/shaders.ts`.
  - **Imagen fija.** Lo primero que se ve de cada modelo es su imagen
    (`model.poster`, `public/products/<slug>-model.webp`: cuadrada, sin
    fondo), que llega con la página; la del primer destacado y la de la ficha
    son la `priority`. Es el mismo modelo en la pose en que arranca el giro
    (`START`), así que cuando el modelo ya está pintado ocupa su sitio sin que
    se note: solo empieza a moverse. La pinta el propio código del modelo, con
    `node scripts/build-model-posters.mjs` (necesita Chrome) y después
    `python scripts/build-images.py`. **Hay que rehacerla cada vez que cambie
    la forma, la luz, la cámara, la pose o el color de las piedras**: si no,
    se nota el salto. `pnpm test` avisa si a un color le falta, no si quedó
    vieja.
  - **Puesto en el widget.** En el extremo izquierdo de la ficha en cristal
    del widget de pedido (`ui-product-picker`) el brazalete va «puesto»:
    `model.worn` (`<slug>-worn.webp`), otra imagen sacada del modelo, con el
    aro de canto y solo su mitad de delante (`WORN` en
    `ui/model/renderer.ts`). Es más alta que la ficha, así que asoma por
    arriba y por abajo como si la rodeara, y su sombra cae sobre el cristal.
    Es una imagen y no el modelo a propósito: el widget sale en cada
    destacado y en la barra de abajo, y ahí un modelo girando costaría de más
    para lo que se ve. Sale del mismo script que la imagen fija y se rehace
    con ella.
  - No pesa en la carga. Va sin librerías (WebGL 2 a mano) y el código que
    pinta es un trozo aparte de unos 6 kB que se pide cuando un modelo entra
    en pantalla. Con «reducir movimiento», o si el navegador no puede con él,
    se queda la imagen fija y no se pide nada.
  - Un solo motor para toda la pantalla (`braceletStudio`, en
    `ui/model/renderer.ts`): el navegador da pocos lienzos 3D a la vez y en
    la portada hay más de una docena de modelos. El motor pinta en un lienzo
    escondido y copia el resultado al lienzo normal de cada `ui-model`. Nada
    de un lienzo WebGL por modelo.
  - `ui-model` es siempre un cuadrado, con el aro a un 40 % del alto y la
    sombra debajo; el tamaño y el sitio se los pone quien lo usa.
  - Solo gira mientras se ve y mientras es lo elegido (`paused`). En la ficha
    hay un solo modelo grande: al pasar de un color a otro cambia de piedras,
    no se vuelve a crear; y si se eligió la foto, se sigue viendo la foto en
    el color siguiente.
  - Los destellos no son al azar: saltan cuando la mesa de una piedra devuelve
    un foco a quien mira (`FLASHES` en `ui/model/renderer.ts`).
- **Bordes del navegador en blanco.** En el iPhone, Safari pinta la franja de
  arriba y la de abajo con el fondo de la página. Las fotos llegan hasta el
  borde y no tienen un fondo liso que igualar, así que ninguna pantalla cambia
  ese color: se queda en el blanco del tema. No se usa `uiTopColor` (sigue en
  `ui/chrome.ts` por si un día hay un escenario de color liso, como en
  flower-shop): con el tono del escenario salían dos franjas marrones.
- **Commits** pequeños, uno por paso.

## Versiones
Las mismas que flower-shop y Costeo de Pedidos: Angular 22.2, Tailwind CSS 4.3,
daisyUI 5.8, TypeScript 6.0.3, Vitest 5.1, pnpm 12.18 y Node 24.
