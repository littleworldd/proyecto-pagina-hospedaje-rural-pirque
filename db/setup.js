// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { config, nombreBD, usaUrl, verificarConfig } = require('./connection');
const { crearOCambiar } = require('./admin');
const { migrar } = require('./migrar');

const WHATSAPP_INICIAL = process.env.WHATSAPP || '56932755654';

function ayudaConexion(e) {
  console.error('\n✗ No pude conectarme a PostgreSQL: ' + (e.message || e.code));
  if (e.code === '28P01' || /password authentication failed/i.test(e.message)) console.error('  → La contraseña (DB_PASSWORD en el archivo .env) no coincide con la que elegiste al instalar PostgreSQL.');
  else if (e.code === 'ECONNREFUSED') console.error('  → PostgreSQL no está encendido o el puerto no es el 5432. En Windows: abre "Servicios" y revisa que "postgresql-x64-..." esté en ejecución.');
  else if (/does not exist/.test(e.message)) console.error('  → La base de datos no existe. Revisa DB_NAME en .env.');
  console.error('  Más ayuda en TUTORIAL.md, sección "Si algo falla".\n');
}

async function crearBaseSiFalta() {
  if (usaUrl()) return;
  const nombre = nombreBD();
  if (!/^[a-z0-9_]+$/.test(nombre)) throw new Error('DB_NAME solo puede tener minúsculas, números y guion bajo.');
  const admin = new Client(config('postgres'));
  await admin.connect();
  try {
    const r = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [nombre]);
    if (r.rowCount) console.log(`• La base "${nombre}" ya existe.`);
    else { await admin.query(`CREATE DATABASE "${nombre}" ENCODING 'UTF8'`); console.log(`✔ Base de datos "${nombre}" creada.`); }
  } finally { await admin.end(); }
}

async function main() {
  console.log('\n=== Instalación de la base de datos de Hospedaje Rural Pirque ===\n');
  const problema = verificarConfig();
  if (problema) { console.error('✗ ' + problema + '\n'); process.exit(1); }
  try { await crearBaseSiFalta(); } catch (e) { ayudaConexion(e); process.exit(1); }

  const db = new Client(config());
  try { await db.connect(); } catch (e) { ayudaConexion(e); process.exit(1); }

  try {
    await migrar(db);
    console.log('✔ Tablas listas: resenas, fotos de reseñas, galeria, reservas, correos, configuracion, administradores, sesiones.');

    const ya = await db.query(`SELECT 1 FROM configuracion WHERE clave = 'semilla_cargada'`);
    if (!ya.rowCount) {
      await db.query('BEGIN');
      const galeria = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed-galeria.json'), 'utf8'));
      for (const g of galeria) {
        await db.query(
          `INSERT INTO galeria (archivo, miniatura, ancho, alto, rotacion, encuadre, titulo_idx, posicion)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (archivo) DO NOTHING`,
          [g.archivo, g.miniatura, g.ancho, g.alto, g.rotacion, g.encuadre, g.titulo_idx, g.posicion]
        );
      }
      const resenas = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed-resenas.json'), 'utf8'));
      for (let i = 0; i < resenas.length; i++) {
        const r = resenas[i];
        await db.query(
          `INSERT INTO resenas (nombre, pais, calificacion, opinion, idioma, creada_en)
           VALUES ($1,$2,$3,$4,$5, now() - make_interval(days => $6::int))`,
          [r.nombre, r.pais, r.calificacion, r.opinion, r.idioma, i + 3]
        );
      }
      await db.query(`INSERT INTO configuracion (clave, valor) VALUES ('whatsapp', $1) ON CONFLICT (clave) DO NOTHING`, [WHATSAPP_INICIAL]);
      await db.query(`INSERT INTO configuracion (clave, valor) VALUES ('semilla_cargada', '1')`);
      await db.query('COMMIT');
      console.log(`✔ Importadas ${galeria.length} fotos de la galería, ${resenas.length} reseñas y el WhatsApp ${WHATSAPP_INICIAL}.`);
    } else {
      console.log('• Las fotos y reseñas iniciales ya estaban importadas (no se vuelven a importar).');
    }

    const adm = await db.query('SELECT usuario FROM administradores ORDER BY id');
    if (adm.rowCount) console.log(`• Ya existe el administrador "${adm.rows[0].usuario}". Si olvidaste la contraseña, usa: npm run admin`);
    else { console.log('\nAhora crea tu usuario para entrar al panel de administración:\n'); await crearOCambiar(db); }

    console.log('\n✔ Todo listo. Para encender la página: npm start\n');
  } catch (e) {
    await db.query('ROLLBACK').catch(() => {});
    console.error('\n✗ Algo falló durante la instalación:', e.message, '\n');
    process.exitCode = 1;
  } finally {
    await db.end().catch(() => {});
  }
}

main();
