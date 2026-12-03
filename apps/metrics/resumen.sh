#!/bin/sh
# Resumen por origen: visitas (pestañas) y toques a WhatsApp.
# Uso: sh apps/metrics/resumen.sh [días]   (por defecto, 7)
# Necesita Wrangler con sesión en la cuenta de Cloudflare (npx wrangler login).
cd "$(dirname "$0")"
DAYS="${1:-7}"
npx --yes wrangler@4 d1 execute viddore-metricas --remote --json --command "
SELECT src AS origen,
       COUNT(DISTINCT CASE WHEN e='visita' THEN sid END) AS visitas,
       COUNT(DISTINCT CASE WHEN e='whatsapp' THEN sid END) AS tocaron_whatsapp,
       SUM(e='whatsapp') AS toques
FROM ev
WHERE ts > (strftime('%s','now') - $DAYS*86400) * 1000
GROUP BY src ORDER BY visitas DESC;" 2>/dev/null |
node -e '
let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
  const rows = JSON.parse(s)[0].results;
  console.log("Últimos '"$DAYS"' días");
  if (!rows.length) return console.log("(sin visitas todavía)");
  console.table(rows);
});'
