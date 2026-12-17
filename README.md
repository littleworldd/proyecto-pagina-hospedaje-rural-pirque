<div align="center">

<img src="docs/diseno/logo-final.png" alt="Logo Hospedaje Rural Pirque" width="420">

# Hospedaje Rural Pirque — Sitio web con reservas y panel de administración

**Proyecto de título (Capstone PTY4614) · Ingeniería en Informática · Duoc UC, Sede San Bernardo**

Aplicación web *full stack* hecha para un cliente real: un hospedaje rural en Pirque, Chile.<br>
Reservas conectadas a WhatsApp, reseñas verificadas por correo, panel de administración para la dueña y opciones de accesibilidad, en tres idiomas.

[![Sitio en producción](https://img.shields.io/badge/Sitio_en_vivo-hospedajeruralpirque.alwaysdata.net-B5481F?style=for-the-badge)](https://hospedajeruralpirque.alwaysdata.net)
[![Presentación](https://img.shields.io/badge/Presentación-PDF-6B6B2A?style=for-the-badge)](docs/presentacion/Presentacion-Hospedaje-Rural-Pirque.pdf)
[![Licencia](https://img.shields.io/badge/Licencia-Todos_los_derechos_reservados-8B1E1E?style=for-the-badge)](LICENSE)

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![Figma](https://img.shields.io/badge/Figma-F24E1E?style=flat-square&logo=figma&logoColor=white)

</div>

---

![Portada del sitio](docs/capturas/01-portada.jpg)

## Contenido

- [El problema](#el-problema)
- [Funcionalidades](#funcionalidades)
- [Capturas](#capturas)
- [Tecnologías y lenguajes](#tecnologías-y-lenguajes)
- [Arquitectura](#arquitectura)
- [Modelo de datos](#modelo-de-datos)
- [Seguridad](#seguridad)
- [Automatizaciones](#automatizaciones)
- [Instalación local](#instalación-local)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Metodología](#metodología)
- [Autor](#autor)

## El problema

| Antes | Después |
|---|---|
| Página antigua y difícil de navegar | Sitio moderno, rápido y responsivo |
| Solo en español: se perdían turistas extranjeros | Español, inglés y portugués |
| Reservas sin registro ni gestión | Cada solicitud queda guardada y se gestiona desde un panel |
| Reseñas sin control | Solo pueden opinar huéspedes reales, verificados por correo |

## Funcionalidades

**Sitio público**
- 🌎 **Tres idiomas** (ES / EN / PT), con detección automática del idioma del navegador.
- 📅 **Reserva guiada en 3 pasos** (fechas, personas y comidas): la solicitud se guarda en la base de datos y se abre **WhatsApp con el mensaje ya escrito**.
- ⭐ **Reseñas verificadas**: el huésped confirma su correo con un código de 6 dígitos y puede subir hasta 3 fotos.
- 🖼️ **Galería** administrable, con miniaturas generadas automáticamente.
- ♿ **Panel de accesibilidad** con 10 ajustes: tamaño de texto, alto contraste, modo oscuro, escala de grises, letra legible, espaciado, resaltar enlaces, cursor grande, regla de lectura y quitar animaciones. Se recuerda por dispositivo.
- 🧭 **Tutorial interactivo** que enseña paso a paso cómo reservar.
- 📱 Diseño **responsivo** (computador, tablet y celular).

**Panel de administración** (`/admin`)
- Reservas pendientes y confirmadas, con notas internas.
- Moderación de reseñas y control de qué correos pueden opinar.
- Gestión de fotos de la galería, alojamientos y experiencias (subir, ordenar, reemplazar).
- Cambio del número de WhatsApp de contacto y de la contraseña del administrador.
- Actualización **en vivo** (sin recargar) y sección de **ayuda con buscador** pensada para una usuaria no técnica.

## Capturas

| Alojamientos | Galería |
|---|---|
| ![Alojamientos](docs/capturas/03-alojamientos.jpg) | ![Galería](docs/capturas/04-galeria.jpg) |
| **Experiencias** | **Accesibilidad** |
| ![Experiencias](docs/capturas/05-experiencias.jpg) | ![Panel de accesibilidad](docs/capturas/06-accesibilidad.jpg) |
| **Reseñas verificadas** | **Versión móvil** |
| ![Reseñas](docs/capturas/07-resenas-verificadas.jpg) | <img src="docs/capturas/02-version-movil.jpg" alt="Versión móvil" width="260"> |

**Panel de administración** *(capturas tomadas en un entorno local con datos de ejemplo)*

| Reservas | Fotos | Ayuda |
|---|---|---|
| ![Panel de reservas](docs/capturas/08-panel-reservas.jpg) | ![Panel de fotos](docs/capturas/09-panel-fotos.jpg) | ![Panel de ayuda](docs/capturas/10-panel-ayuda.jpg) |

> 📄 La presentación completa del proyecto está en [`docs/presentacion`](docs/presentacion/Presentacion-Hospedaje-Rural-Pirque.pdf) (PDF y PowerPoint).

## Tecnologías y lenguajes

| Capa | Tecnología | Uso en el proyecto |
|---|---|---|
| **Front-end** | HTML5, CSS3, JavaScript (ES6+) | Sitio y panel sin frameworks, i18n propio, accesibilidad, tutorial interactivo |
| **Back-end** | Node.js + Express | API REST con rutas públicas y de administración, tareas programadas |
| **Base de datos** | PostgreSQL (SQL) | 11 tablas relacionales, creación y migración automáticas |
| **Imágenes** | Sharp | Redimensión, rotación y miniaturas de las fotos subidas |
| **Archivos** | Multer | Subida de fotos al panel y a las reseñas |
| **Correo** | Nodemailer (SMTP) | Códigos de verificación y correos de agradecimiento |
| **Seguridad** | bcrypt, crypto (SHA-256) | Contraseñas cifradas, sesiones y códigos con hash |
| **Integración** | WhatsApp (`wa.me`) | Mensaje de reserva armado automáticamente |
| **Diseño** | Figma, Photoshop | Prototipos UI/UX e identidad visual |
| **Despliegue** | alwaysdata | Hosting de Node.js + PostgreSQL con HTTPS |

**Código escrito para el proyecto (aprox.):** ~3.800 líneas de JavaScript · ~1.400 de CSS · ~430 de HTML · ~110 de SQL.

## Arquitectura

```mermaid
flowchart LR
    A["🌐 Navegador<br/>HTML · CSS · JS<br/>ES / EN / PT"] -- HTTPS --> B["⚙️ Servidor Node.js<br/>Express · API REST<br/>tareas programadas"]
    B -- SQL --> C[("🗄️ PostgreSQL<br/>11 tablas")]
    B -- SMTP --> D["✉️ Correo<br/>Nodemailer"]
    B --> E["🖼️ Fotos<br/>Sharp"]
    A -- "wa.me" --> F["💬 WhatsApp"]
```

Aplicación de tres capas. El navegador nunca habla directo con la base de datos: todo pasa por la API, así las credenciales solo viven en el servidor (variables de entorno).

## Modelo de datos

```mermaid
erDiagram
    reservas }o--o| correos_resena : "correo"
    resenas ||--o{ resena_fotos : "tiene"
    administradores ||--o{ sesiones : "inicia"
    correos_resena ||--o| codigos_resena : "verifica"
    correos_resena ||--o{ sesiones_resena : "abre"
    galeria
    tarjeta_fotos
    configuracion
```

| Grupo | Tablas |
|---|---|
| Reservas y correos | `reservas`, `correos_resena` |
| Reseñas | `resenas`, `resena_fotos`, `codigos_resena`, `sesiones_resena` |
| Contenido | `galeria`, `tarjeta_fotos`, `configuracion` |
| Administración | `administradores`, `sesiones` |

El esquema completo está en [`db/schema.sql`](db/schema.sql).

## Seguridad

- Contraseñas de administrador cifradas con **bcrypt** (factor 12); los tokens de sesión y los códigos de verificación se guardan solo como **hash SHA-256**.
- Cookies de sesión `HttpOnly` + `SameSite=Strict`, con expiración.
- **Límite de intentos** de inicio de sesión por IP y bloqueo temporal.
- **Anti-bots** en el formulario de reserva (campo trampa y tiempo mínimo) y límite de reservas por IP.
- Códigos de verificación con vencimiento y máximo de 5 intentos.
- Cabeceras de seguridad (`Content-Security-Policy`, `X-Frame-Options`, `noindex` en el panel) y validación de todos los datos de entrada.
- Credenciales fuera del código: se leen de un archivo `.env` que **no se sube al repositorio** (ver [`.env.example`](.env.example)).

## Automatizaciones

- 🗄️ **Base de datos autoinstalable**: `npm run setup` crea la base, las tablas y los datos iniciales; las migraciones se aplican solas al encender el servidor.
- ✉️ **Correo de agradecimiento automático**: el día de salida, a las 18:00 (hora de Chile), el huésped con reserva confirmada recibe un correo invitándolo a dejar su reseña. Si el envío falla, se reintenta.
- 🔐 **Códigos de verificación** enviados por correo al dejar una reseña.
- 💬 **Mensaje de WhatsApp** generado con las fechas, personas, comidas y alojamiento elegidos.
- 🖼️ **Miniaturas** de cada foto creadas automáticamente al subirla.
- 🔄 **Panel en vivo**: las reservas nuevas aparecen sin recargar la página.

## Instalación local

> ⚠️ Estas instrucciones documentan cómo se instala el sistema y son para uso autorizado (la clienta, su soporte técnico o evaluación académica). El código no tiene licencia de uso libre: ver [Licencia](#licencia).

**Requisitos:** Node.js 18.17 o superior y PostgreSQL.

```bash
git clone https://github.com/littleworldd/proyecto-pagina-hospedaje-rural-pirque.git
cd proyecto-pagina-hospedaje-rural-pirque
npm install
cp .env.example .env      # completa tus datos de PostgreSQL
npm run setup             # crea la base de datos y tu usuario administrador
npm start                 # abre http://localhost:3000
```

- Panel de administración: `http://localhost:3000/admin`
- Cambiar o crear un administrador: `npm run admin`
- El envío de correos es opcional en local; se activa completando las variables `SMTP_*` del `.env`.

Guía paso a paso para Windows (pensada para alguien sin experiencia): [`docs/TUTORIAL-INSTALACION.md`](docs/TUTORIAL-INSTALACION.md).

## Estructura del repositorio

```
├── server.js              # API REST (Express), seguridad y tareas programadas
├── correo.js              # Envío de correos (Nodemailer)
├── db/
│   ├── schema.sql         # Esquema de la base de datos
│   ├── setup.js           # Instalación de la base y datos iniciales
│   ├── migrar.js          # Migraciones automáticas
│   ├── admin.js           # Crear / cambiar administrador
│   └── connection.js      # Configuración de la conexión
├── public/
│   ├── index.html         # Sitio público
│   ├── admin.html         # Panel de administración
│   ├── css/               # Estilos del sitio, panel, accesibilidad y tutorial
│   ├── js/                # Lógica del sitio, panel, i18n, accesibilidad, tutorial
│   └── assets/            # Imágenes, íconos y fotos
└── docs/
    ├── capturas/          # Capturas de pantalla
    ├── presentacion/      # Presentación del proyecto (PDF y PPTX)
    ├── diseno/            # Logo y evolución de la identidad visual
    ├── TUTORIAL-INSTALACION.md
    └── GUIA-ACTUALIZACION.md
```

## Metodología

Trabajo **ágil con enfoque Kanban** y reuniones quincenales de una hora con la clienta para levantar requerimientos y validar avances. Planificación inicial de 18 semanas en tres fases: planificación y diseño → desarrollo e integración → despliegue y cierre.

Ajustes durante el proyecto: se cambió MySQL por **PostgreSQL** por compatibilidad con el hosting, se agregó el **portugués** y se sumaron las reseñas verificadas con fotos, los correos automáticos y el panel de accesibilidad.

**Resultado:** sitio operativo en producción, validado por la clienta.

### Identidad visual

Nuevo logo e ícono diseñados por Juan Pablo Caro a partir de los requerimientos de la clienta.

![Evolución del logo](docs/diseno/evolucion-logo.jpg)

Paleta: terracota · oliva · mostaza · crema · café.

## Autor

**Juan Pablo Caro** · Ingeniería en Informática, Duoc UC
Desarrollo e identidad visual (logo)

[![GitHub](https://img.shields.io/badge/GitHub-littleworldd-181717?style=flat-square&logo=github)](https://github.com/littleworldd)

## Licencia

**© 2026 Juan Pablo Caro. Todos los derechos reservados.**

Este repositorio es **público solo como portafolio**: puedes ver el código, pero no copiarlo, modificarlo, reutilizarlo ni usarlo comercialmente sin autorización escrita del autor. Las fotografías, el logo y la marca *Hospedaje Rural Pirque* pertenecen a su dueña. Detalles en [`LICENSE`](LICENSE).

¿Te interesa un sistema así para tu hospedaje, cabañas o negocio turístico? Contáctame a través de [mi perfil de GitHub](https://github.com/littleworldd).
