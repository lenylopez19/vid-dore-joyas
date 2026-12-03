# Plan de ventas: Vid Doré Joyas

Desde el 2 de diciembre de 2026. Meta: las primeras ventas antes de Navidad,
sin gastar en anuncios hasta saber qué canal trae conversaciones por WhatsApp.

## Qué se vende y cómo

- Brazalete Enredadera, 8 colores. RD$1,450; 2 por RD$2,600; 3 por RD$3,600
  (se combinan colores).
- Pedido por WhatsApp (829-875-9939). Envío a todo el país; en Santiago,
  gratis y el mismo día si se confirma antes de las 2:00 p. m.; pago al
  recibir (efectivo o transferencia).
- Lo que se dice sale de la ficha: acero inoxidable con baño de oro 18K y
  circonias. Nunca «oro» a secas, «a prueba de agua», «quedan pocos»,
  cuentas regresivas ni reseñas que no existan.

## Por qué estos canales

Con pago al recibir y envío desde Santiago, la venta es local y de
confianza: la compradora quiere hablar con alguien y ver la pieza puesta.
Lo que se aprendió con SongAmor (otro negocio de Leny) lo confirma: los
grupos grandes y genéricos trajeron casi nada, las cuentas nuevas de TikTok e
Instagram no tuvieron alcance al principio y Facebook frena a quien se une a
muchos grupos en un día.

## Canales, por orden

| # | Canal | Quién | Qué | Enlace |
|---|---|---|---|---|
| 1 | **Estado de WhatsApp** de Leny | Leny, desde el teléfono | Una historia al día de `piezas/estado-*.jpg` (o un video de `video/finales/`). Es la gente que ya confía en Leny. | `viddorejoyas.com/?utm_source=whatsapp` |
| 2 | **Facebook Marketplace** (Santiago) | Desde el perfil de Leny | Un anuncio por color con `piezas/venta-*.jpg`, a RD$1,450. Renovar los anuncios cada semana. | No admite enlaces: el texto lleva el WhatsApp |
| 3 | **Grupos de compra-venta de Santiago y RD** | Perfil de Leny | Unirse a 2-4 grupos al día como máximo (más frena la cuenta). Publicar `colores.jpg` o `pack-3.jpg` donde se permita vender, una vez por semana por grupo. | `viddorejoyas.com/?utm_source=grupos` |
| 4 | **Página «Vid Doré Joyas»** | Business Suite | El calendario de `marca/campana-redes.md` (programado hasta el 12 dic) + historias de la página con las piezas `estado-*`. | Facebook marca los enlaces solo (`fbclid`) |
| 5 | **Gente cercana** | Leny | Mandar `colores.jpg` a 10-20 contactos que compren regalos de Navidad, uno a uno y sin cadena. | `?utm_source=whatsapp` |
| 6 | Instagram propio de Vid Doré | Leny la crea **desde el teléfono** (desde la web quedó bloqueada la de SongAmor) | Los mismos reels y fotos. | `?utm_source=instagram` |
| 7 | Perfil de Google Business | Leny (pide verificación) | Para quien busque «pulseras Santiago». | `?utm_source=google` |
| — | Anuncio pagado (borrador US$5/día, mensajes a WhatsApp) | **Solo con el sí de Leny** | Encenderlo cuando haya 1-2 semanas de datos de qué foto o video funciona. Corregir antes «6 colores» → «8 colores». | — |

No van: las cuentas de SongAmor (YouTube, TikTok, Instagram, Pinterest), ni
grupos fuera de RD (no se envía fuera del país).

## Cómo se mide

- El sitio cuenta visitas y toques al botón de WhatsApp por origen
  (`?utm_source=` del enlace, o la red que la mandó). Resumen:
  `sh apps/metrics/resumen.sh 7`.
- Las ventas de verdad se cuentan en WhatsApp: al cerrar un pedido, anotar en
  `marca/marketing/ventas.md` la fecha, el color y de dónde vino («¿Dónde nos
  viste?»). Marketplace y el estado de WhatsApp no pasan por el sitio, así
  que esa pregunta es la única forma de saberlo.

## Ritmo

- **Cada día**: una historia (estado de WhatsApp y de la página), responder
  rápido. Revisar el resumen de visitas.
- **Cada semana** (lunes): renovar Marketplace, 1 publicación por grupo,
  informe con números: publicaciones, visitas, toques a WhatsApp, ventas.
- **15 de diciembre**: mirar qué canal trajo conversaciones y decidir si el
  anuncio de US$5/día vale la pena (lo decide Leny).

## Piezas

`node marca/marketing/plantillas/generar.mjs` hace, sin gastar créditos:

- `piezas/estado-<color>.jpg` (1080 × 1920): estados e historias.
- `piezas/venta-<color>.jpg` (1080 × 1350): Marketplace y grupos.
- `piezas/colores.jpg`, `pack-3.jpg` (1080 × 1350) y `regalo-navidad.jpg`
  (1080 × 1920).

Los videos de `marca/video/finales/` son clips animados con IA a partir de
la foto: al publicarlos se dice (en Facebook, la etiqueta de contenido hecho
con IA).
