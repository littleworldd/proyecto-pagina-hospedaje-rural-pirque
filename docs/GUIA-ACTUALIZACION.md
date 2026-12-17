# Guía de actualización: reservas con correo, reseñas verificadas y fotos

Todo se sube con WinSCP. Solo hay que usar la terminal (SSH) **una vez**, para instalar una pieza nueva.

## 1. Subir los archivos (WinSCP)

Arrastra estos archivos a la carpeta del sitio en el hosting, respetando las carpetas y **reemplazando** los que ya existen:

- `server.js`, `correo.js` (nuevo), `package.json`, `.env.example`
- `db/schema.sql`, `db/migrar.js` (nuevo), `db/setup.js`, `db/seed-resenas.json`
- `public/index.html`, `public/admin.html`
- `public/js/main.js`, `public/js/admin.js`
- `public/css/styles.css`, `public/css/admin.css`

**No toques** `.env`, `node_modules`, `papelera` ni `public/assets`.
La carpeta de fotos de reseñas (`public/assets/reviews`) se crea sola.

## 2. Instalar la pieza de correo (una sola vez, por SSH)

Conéctate por SSH al hosting, entra a la carpeta del proyecto (la que contiene `package.json`) y ejecuta:

```
npm install
```

## 3. Configurar el correo (editar `.env` con WinSCP)

1. En el panel de alwaysdata crea una casilla de correo (Correo → Casillas → Agregar). Desde ella saldrán los códigos y los agradecimientos.
2. Abre el archivo `.env` del hosting y agrega estas líneas con tus datos. El servidor de salida (SMTP) lo ves en la misma sección de Correo de alwaysdata:

```
SMTP_HOST=smtp-TUCUENTA.alwaysdata.net
SMTP_PORT=587
SMTP_USER=la_direccion_completa_de_la_casilla
SMTP_PASS=la_contraseña_de_esa_casilla
MAIL_FROM=Hospedaje Rural Pirque <la_direccion_completa_de_la_casilla>
SITE_URL=https://la-direccion-de-tu-pagina
```

`SITE_URL` es la dirección pública de la página, sin "/" al final. Es el enlace que va dentro del correo de reseña.

## 4. Reiniciar el sitio

En alwaysdata: Web → Sitios → reiniciar. Al arrancar, el servidor **actualiza la base de datos solo** (agrega las tablas nuevas) y borra **una única vez** las 3 reseñas de ejemplo. Las fotos de la galería no se tocan.

> Si alguna vez llegó una reseña real a la página antes de esta actualización, también se borraría (no tiene correo). Si tienes dudas, haz antes una copia de la base de datos desde alwaysdata (Bases de datos → exportar).

## 5. Probar que todo funciona

1. En la página, elige fechas y personas y pulsa "Reservar por WhatsApp": pedirá un correo (usa uno tuyo) y luego abre WhatsApp con el mensaje.
2. Entra a `/admin` → pestaña **Reservas**: la solicitud aparece como *pendiente*. Pulsa **Confirmar reserva** (pregunta antes) y deja una nota si quieres.
3. Pulsa **Enviar recordatorio ahora**: te llega el correo amable con el enlace. Así compruebas que el correo está bien configurado.
4. En la página, sección de reseñas: escribe tu correo, recibe el código, verifica y publica una reseña con fotos.
5. En `/admin` → **Reseñas** ves el correo de quien la escribió y puedes quitar fotos sueltas o la reseña completa.

## Cómo funciona

- **Reserva:** el correo es **opcional**. Si el huésped lo deja (debe llevar @), la solicitud se guarda en el panel con cabaña, fechas, personas y comidas. Si no lo deja, igual se abre WhatsApp y la reserva igual aparece en el panel, marcada como "Sin correo". La dueña puede agregarle un correo después desde la misma tarjeta (y, si la reserva ya está confirmada, darle acceso a reseñas en ese mismo paso).
- **Acceso a reseñas:** lo da la dueña al confirmar la reserva (o a mano en la pestaña **Correos**, siempre con confirmación). Se puede quitar cuando quiera.
- **Recordatorio:** el día de salida a las 18:00 (hora de Chile) se envía un correo amable, una sola vez, invitando a dejar la reseña. Es opcional para el huésped. Si el servidor estaba apagado a esa hora, lo envía en cuanto vuelve (hasta 3 días después).
- **Reseñar:** el huésped escribe su correo, recibe un código de 6 dígitos (dura 10 minutos; puede pedir otro cada 1 minuto) y, verificado, publica. Entre una reseña y otra deben pasar 5 minutos (se avisa antes de empezar). Hasta 3 fotos por reseña, de máximo 5 MB.
- **Sin correo configurado** la página sigue funcionando, pero no se pueden enviar códigos ni recordatorios; el panel muestra un aviso amarillo.
