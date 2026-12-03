#!/bin/sh
# Resumen por origen: visitas (pestañas) y toques a WhatsApp.
# Uso: sh resumen.sh [días]   (por defecto, 7)
cd "$(dirname "$0")"
DAYS="${1:-7}"
npx --yes wrangler@4 d1 execute viddore-metricas --remote --command "
SELECT src AS origen,
       COUNT(DISTINCT CASE WHEN e='visita' THEN sid END) AS visitas,
       SUM(e='whatsapp') AS toques_whatsapp,
       COUNT(DISTINCT CASE WHEN e='whatsapp' THEN sid END) AS personas_que_tocaron
FROM ev
WHERE ts > (strftime('%s','now') - $DAYS*86400) * 1000
GROUP BY src ORDER BY visitas DESC;"
