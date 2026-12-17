# Tutorial: instalar la página con su base de datos (Windows 10)

Esta guía te lleva desde cero hasta tener la página funcionando en tu computador, con su panel de administración y la base de datos PostgreSQL. No necesitas saber de bases de datos: cada paso dice qué hacer y para qué sirve.

## 1. Qué hay en el proyecto

- **Página pública** (`public/index.html`): la página de siempre. Ahora las fotos de la galería, las reseñas y el número de WhatsApp los lee desde la base de datos.
- **Panel de administración** (`public/admin.html`): para agregar y quitar fotos, quitar reseñas y cambiar el número de contacto. Se entra con usuario y contraseña.
- **Servidor** (`server.js`): un programa pequeño hecho con Node.js. Es el único que conversa con la base de datos, así la contraseña de la base nunca queda visible en la página.
- **Base de datos** (carpeta `db/`): el esquema con las tablas y los scripts que la instalan.

Las fotos siguen siendo archivos en `public/assets/gallery`. La base de datos guarda solo sus nombres y su orden.

## 2. Instalar Node.js

1. Entra a **nodejs.org** y descarga la versión que dice **LTS**.
2. Ejecuta el instalador y deja todo por defecto (Next, Next, Install).
3. Comprueba que quedó bien: abre el menú Inicio, escribe **cmd**, abre "Símbolo del sistema" y escribe:

```
node -v
```

Debe mostrar un número de versión, por ejemplo `v22.11.0`. Si dice que no se reconoce el comando, reinicia el computador y prueba otra vez.

## 3. Instalar PostgreSQL y pgAdmin

1. Entra a **postgresql.org/download/windows** y pulsa "Download the installer".
2. Descarga la versión más reciente para Windows x86-64 y ejecútala.
3. Durante la instalación:
   - Deja marcados **PostgreSQL Server**, **pgAdmin 4** y **Command Line Tools**. Puedes desmarcar Stack Builder.
   - Cuando pida una **contraseña para el superusuario (postgres)**, elige una y **anótala en un lugar seguro**. La vas a necesitar.
   - Deja el puerto en **5432**.
   - Lo demás déjalo por defecto.
4. Al terminar puedes cerrar el instalador. PostgreSQL queda funcionando solo en segundo plano cada vez que enciendes el computador.

## 4. Preparar el proyecto

1. Descomprime `hospedaje-rural-pirque.zip` donde quieras, por ejemplo en Documentos.
2. Abre la carpeta `hospedaje-rural-pirque`. En la barra de direcciones del Explorador (donde aparece la ruta) borra el texto, escribe **cmd** y pulsa Enter. Se abre una ventana negra ya ubicada en esa carpeta.
3. Instala las piezas que usa el proyecto (necesita internet, tarda un minuto):

```
npm install
```

4. Crea tu archivo de configuración. En la carpeta hay un archivo llamado `.env.example`. **Cópialo y renombra la copia a `.env`** (sin la palabra example). Si Windows no te deja por no ver las extensiones, en el Explorador abre la pestaña **Vista** y marca "Extensiones de nombre de archivo".
5. Abre `.env` con el Bloc de notas y cambia esta línea por la contraseña que elegiste al instalar PostgreSQL:

```
DB_PASSWORD=la_contraseña_que_elegiste
```

Guarda el archivo. El archivo `.env` es secreto: no lo compartas ni lo subas a internet.

## 5. Crear la base de datos

En la misma ventana negra escribe:

```
npm run setup
```

Este comando hace cuatro cosas, en orden:

1. Crea la base de datos `hospedaje_pirque`.
2. Crea las tablas.
3. Importa las 36 fotos y las 3 reseñas que hoy tiene tu página, y guarda el WhatsApp actual. Esto pasa solo una vez, así que lo que borres después no reaparece.
4. Te pide que elijas tu **usuario y contraseña de administrador**. Al escribir la contraseña no se ve nada en pantalla, es normal. Debe tener al menos 8 caracteres.

Al final aparece "Todo listo".

## 6. Encender la página

```
npm start
```

Deja esa ventana abierta mientras uses la página. Abre el navegador y entra a:

- **La página:** http://localhost:3000
- **El panel de administración:** http://localhost:3000/admin

Para apagar todo, pulsa `Ctrl + C` en la ventana negra. Para volver a encender otro día, repite solo `npm start` desde la carpeta del proyecto.

## 7. Usar el panel de administración

- **Galería:** elige fotos con el botón (JPG, PNG o WEBP, hasta 15 MB cada una). Se agregan al inicio de la galería. Las **6 primeras** son las que cuelgan en la página principal. Para cambiar cuáles son, no hace falta arrastrar nada: en cualquier foto de más abajo toca **Poner en la principal** y elige el lugar (1 a 6) que quieres ocupar; la foto que estaba ahí pasa al lugar de la otra. En una foto de la principal, **Cambiar** hace lo mismo al revés: eliges qué foto la reemplaza. Con las flechas ◀ ▶ ajustas el orden de a un lugar. Al eliminar una foto, el archivo no se pierde: se mueve a la carpeta `papelera` del proyecto (junto a `server.js`), con la hora en su nombre. De cada foto quedan dos archivos, la grande y su miniatura. La papelera no se vacía sola y el panel no tiene botón para restaurar: para recuperar una foto, súbela de nuevo desde el panel.
- **Reseñas:** ves todas las reseñas y puedes eliminar cualquiera. Cada reseña se muestra siempre en el idioma en que se escribió.
- **Contacto:** cambia el número de WhatsApp para toda la página. Escríbelo con código de país y sin espacios, por ejemplo `56912345678`.
- **Mi cuenta:** cambia tu contraseña.

## 8. Ver la base de datos en pgAdmin

pgAdmin es el programa que trae PostgreSQL para mirar la base de datos como si fueran planillas de Excel.

1. Abre el menú Inicio, busca **pgAdmin 4** y ábrelo. La primera vez te pide crear una "contraseña maestra". Es solo para proteger pgAdmin; elige cualquiera y recuérdala.
2. En el panel izquierdo abre **Servers** y luego **PostgreSQL** (con un número de versión). Si pide contraseña, escribe la que elegiste al instalar PostgreSQL.
3. Abre **Databases** y luego **hospedaje_pirque**.
4. Abre **Schemas**, luego **public**, luego **Tables**. Ahí están las cinco tablas.
5. Haz clic derecho sobre una tabla y elige **View/Edit Data → All Rows**. Se abre la tabla completa.

### Qué guarda cada tabla

| Tabla | Qué contiene |
|---|---|
| `resenas` | Una fila por reseña: `nombre`, `pais`, `calificacion`, `opinion`, y además `idioma` y la fecha `creada_en`. |
| `galeria` | Una fila por foto: nombre del archivo, miniatura, tamaño y `posicion` (el orden). |
| `configuracion` | El número de WhatsApp (`clave` = whatsapp). |
| `administradores` | Los usuarios del panel. La contraseña se guarda encriptada (`clave_hash`), por eso no se puede leer. |
| `sesiones` | Quién tiene sesión abierta en el panel. Se llena y se vacía sola. |

Dos detalles que pueden sorprenderte:

- En `resenas`, la columna `pais` guarda el **código de 2 letras** (CL, AR, CA...) y no el nombre completo.
- Puedes editar celdas desde pgAdmin y se reflejan en la página, pero no toques `administradores` ni `sesiones`.

### Hacer consultas

Para preguntarle cosas a la base, haz clic derecho sobre **hospedaje_pirque** y elige **Query Tool**. Escribe una consulta y pulsa el botón de play (▶) o F5:

```sql
-- Todas las reseñas, de la más nueva a la más antigua
SELECT nombre, pais, calificacion, opinion, creada_en FROM resenas ORDER BY creada_en DESC;

-- Promedio de estrellas y cantidad de reseñas
SELECT ROUND(AVG(calificacion), 2) AS promedio, COUNT(*) AS total FROM resenas;

-- Fotos de la galería en el orden en que aparecen
SELECT posicion, archivo FROM galeria ORDER BY posicion;

-- Número de WhatsApp actual
SELECT valor FROM configuracion WHERE clave = 'whatsapp';
```

## 9. Respaldos

Hay dos cosas que respaldar, porque las fotos no viven dentro de la base de datos:

1. **La base de datos.** En pgAdmin, clic derecho sobre **hospedaje_pirque** → **Backup...**. Elige un nombre de archivo, el formato **Plain** y pulsa Backup. Guarda ese archivo en un lugar seguro.
2. **Las fotos.** Copia la carpeta `public/assets/gallery` (y la carpeta `papelera` si quieres conservar las eliminadas).

## 10. Si algo falla

| Lo que ves | Qué hacer |
|---|---|
| `'node' no se reconoce como un comando` | Reinstala Node.js y reinicia el computador. |
| `client password must be a string`, o un aviso de que falta el `.env` o `DB_PASSWORD` | El programa no está leyendo tu contraseña. Revisa que el archivo se llame exactamente `.env` (no `.env.txt` ni `.env.example`), que esté junto a `package.json` y no dentro de otra carpeta, que la línea sea `DB_PASSWORD=tu_clave` sin espacios alrededor del `=`, y que hayas guardado con Ctrl + S. Si tu contraseña tiene `#` o espacios, escríbela entre comillas. |
| `password authentication failed` | La contraseña de `DB_PASSWORD` en `.env` no es la que elegiste al instalar PostgreSQL. Corrígela y repite el comando. |
| `ECONNREFUSED` | PostgreSQL está apagado. Abre el menú Inicio, escribe **Servicios**, busca el que empieza con `postgresql-x64` y pulsa "Iniciar". |
| `EADDRINUSE` (el puerto 3000 está ocupado) | Otro programa usa ese puerto. Cambia `PORT=3000` por `PORT=3001` en `.env` y entra a http://localhost:3001. |
| Aparece "las tablas no existen" al encender | Falta ejecutar `npm run setup`. |
| Olvidé la contraseña del panel | En la carpeta del proyecto ejecuta `npm run admin` y elige una nueva. |
| "Demasiados intentos" al entrar | Espera 15 minutos. Es una protección contra adivinadores de contraseñas. |
| Abrí `index.html` con doble clic y no veo mis cambios | Ya no funciona así. La página se abre desde http://localhost:3000, con `npm start` encendido. |

## 11. Más adelante: subirla a internet

Cuando quieras publicarla, necesitas un hosting que ofrezca **Node.js** y **PostgreSQL** (por ejemplo Render, Railway, un VPS o un hosting con panel de Node). Lo que cambia:

1. **Variables de entorno:** en vez del archivo `.env`, el hosting tiene un lugar para configurarlas. Usa `DATABASE_URL` (te la entrega el hosting), `NODE_ENV=production`, `TRUST_PROXY=1` y, si lo pide, `DB_SSL=true`.
2. **Instalación:** una sola vez, ejecuta `npm run setup` en el hosting para crear las tablas y tu administrador.
3. **Fotos permanentes:** en muchos hostings el disco se borra al reiniciar. Pide un **disco persistente** y apúntalo a `public/assets/gallery`, o avísame y adapto la subida de fotos a un almacenamiento en la nube.
4. **HTTPS:** actívalo siempre. El panel de administración debe usarse solo con el candado.
5. **Contraseña fuerte:** cambia la del administrador por una larga y única desde "Mi cuenta".
