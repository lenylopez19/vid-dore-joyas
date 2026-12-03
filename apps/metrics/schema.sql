-- Un renglón por evento: 'visita' (una por pestaña) o 'whatsapp' (cada toque).
CREATE TABLE IF NOT EXISTS ev (
  ts   INTEGER NOT NULL,  -- milisegundos UTC
  e    TEXT NOT NULL,     -- visita | whatsapp
  src  TEXT NOT NULL,     -- de dónde vino: facebook, marketplace, whatsapp, google, directo…
  path TEXT,              -- pantalla: /, /producto/brazalete-zafiro…
  sid  TEXT,              -- id al azar de la pestaña (se borra al cerrarla)
  dev  TEXT               -- celular | compu
);
CREATE INDEX IF NOT EXISTS ev_ts ON ev (ts);
