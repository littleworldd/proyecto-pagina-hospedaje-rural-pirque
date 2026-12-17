CREATE TABLE IF NOT EXISTS resenas (
  id            SERIAL PRIMARY KEY,
  nombre        VARCHAR(30)  NOT NULL,
  pais          CHAR(2)      NOT NULL,
  calificacion  SMALLINT     NOT NULL
                CHECK (calificacion BETWEEN 1 AND 5),
  opinion       VARCHAR(300) NOT NULL,
  idioma        CHAR(2)      NOT NULL DEFAULT 'es'
                CHECK (idioma IN ('es', 'en', 'pt')),
  creada_en     TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS resenas_fecha_idx ON resenas (creada_en DESC);

CREATE TABLE IF NOT EXISTS galeria (
  id          SERIAL PRIMARY KEY,
  archivo     VARCHAR(120) NOT NULL UNIQUE,
  miniatura   VARCHAR(120),
  ancho       INTEGER      NOT NULL,
  alto        INTEGER      NOT NULL,
  rotacion    NUMERIC(4,1) NOT NULL DEFAULT 0,
  encuadre    VARCHAR(20),
  titulo_idx  SMALLINT,
  posicion    INTEGER      NOT NULL,
  creada_en   TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS galeria_posicion_idx ON galeria (posicion);

CREATE TABLE IF NOT EXISTS configuracion (
  clave  VARCHAR(50) PRIMARY KEY,
  valor  TEXT        NOT NULL
);

CREATE TABLE IF NOT EXISTS administradores (
  id          SERIAL PRIMARY KEY,
  usuario     VARCHAR(30)  NOT NULL UNIQUE,
  clave_hash  VARCHAR(100) NOT NULL,
  creado_en   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sesiones (
  token_hash  CHAR(64)    PRIMARY KEY,
  admin_id    INTEGER     NOT NULL REFERENCES administradores(id) ON DELETE CASCADE,
  expira      TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS sesiones_expira_idx ON sesiones (expira);

-- ===== Reseñas con correo verificado, fotos y reservas =====
ALTER TABLE resenas ADD COLUMN IF NOT EXISTS correo VARCHAR(120);
CREATE INDEX IF NOT EXISTS resenas_correo_idx ON resenas (correo, creada_en DESC);

CREATE TABLE IF NOT EXISTS resena_fotos (
  id         SERIAL PRIMARY KEY,
  resena_id  INTEGER      NOT NULL REFERENCES resenas(id) ON DELETE CASCADE,
  archivo    VARCHAR(120) NOT NULL,
  miniatura  VARCHAR(120) NOT NULL,
  posicion   SMALLINT     NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS resena_fotos_resena_idx ON resena_fotos (resena_id, posicion);

CREATE TABLE IF NOT EXISTS correos_resena (
  id            SERIAL PRIMARY KEY,
  correo        VARCHAR(120) NOT NULL UNIQUE,
  acceso        BOOLEAN      NOT NULL DEFAULT false,
  acceso_desde  TIMESTAMPTZ,
  creado_en     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reservas (
  id                    SERIAL PRIMARY KEY,
  correo                VARCHAR(120),
  cabana                VARCHAR(60)  NOT NULL,
  llegada               DATE         NOT NULL,
  salida                DATE         NOT NULL,
  huespedes             VARCHAR(80)  NOT NULL,
  almuerzo              BOOLEAN      NOT NULL DEFAULT false,
  cena                  BOOLEAN      NOT NULL DEFAULT false,
  idioma                CHAR(2)      NOT NULL DEFAULT 'es' CHECK (idioma IN ('es', 'en', 'pt')),
  estado                VARCHAR(12)  NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada')),
  nota                  TEXT         NOT NULL DEFAULT '',
  recordatorio_enviado  TIMESTAMPTZ,
  creada_en             TIMESTAMPTZ  NOT NULL DEFAULT now(),
  confirmada_en         TIMESTAMPTZ
);
-- Bases ya creadas antes de este cambio: el correo pasa a ser opcional.
ALTER TABLE reservas ALTER COLUMN correo DROP NOT NULL;
CREATE INDEX IF NOT EXISTS reservas_estado_idx ON reservas (estado, salida);
CREATE INDEX IF NOT EXISTS reservas_correo_idx ON reservas (correo);

CREATE TABLE IF NOT EXISTS codigos_resena (
  correo      VARCHAR(120) PRIMARY KEY,
  codigo_hash CHAR(64)    NOT NULL,
  intentos    SMALLINT    NOT NULL DEFAULT 0,
  expira      TIMESTAMPTZ NOT NULL,
  enviado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sesiones_resena (
  token_hash  CHAR(64)     PRIMARY KEY,
  correo      VARCHAR(120) NOT NULL,
  expira      TIMESTAMPTZ  NOT NULL
);
CREATE INDEX IF NOT EXISTS sesiones_resena_expira_idx ON sesiones_resena (expira);

-- ===== Fotos de las tarjetas (Experiencias y talleres, Alojamientos) =====
CREATE TABLE IF NOT EXISTS tarjeta_fotos (
  id         SERIAL PRIMARY KEY,
  tarjeta    VARCHAR(20)  NOT NULL,
  archivo    VARCHAR(120) NOT NULL,
  posicion   INTEGER      NOT NULL DEFAULT 0,
  creada_en  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS tarjeta_fotos_idx ON tarjeta_fotos (tarjeta, posicion, id);
