// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
const bcrypt = require('bcryptjs');
const { Client } = require('pg');
const { config, verificarConfig } = require('./connection');
const { preguntar } = require('./prompt');

const USUARIO_OK = /^[A-Za-z0-9_.-]{3,30}$/;

async function pedirDatos(usuarioSugerido) {
  let usuario = process.env.ADMIN_USER || usuarioSugerido;
  while (!usuario) {
    const u = (await preguntar('Elige un nombre de usuario (3 a 30 letras o números, sin espacios): ')).trim();
    if (USUARIO_OK.test(u)) usuario = u; else console.log('  ✗ Usa solo letras, números, punto, guion o guion bajo (3 a 30 caracteres).');
  }
  let clave = process.env.ADMIN_PASSWORD;
  while (!clave) {
    const c1 = await preguntar('Elige una contraseña (mínimo 8 caracteres; no se verá al escribir): ', { oculto: true });
    if (c1.length < 8 || c1.length > 72) { console.log('  ✗ Debe tener entre 8 y 72 caracteres.'); continue; }
    const c2 = await preguntar('Repite la contraseña: ', { oculto: true });
    if (c1 !== c2) { console.log('  ✗ Las contraseñas no coinciden. Intenta otra vez.'); continue; }
    clave = c1;
  }
  return { usuario, clave };
}

async function crearOCambiar(db, usuarioSugerido) {
  const { usuario, clave } = await pedirDatos(usuarioSugerido);
  const hash = await bcrypt.hash(clave, 12);
  await db.query(
    `INSERT INTO administradores (usuario, clave_hash) VALUES ($1, $2)
     ON CONFLICT (usuario) DO UPDATE SET clave_hash = EXCLUDED.clave_hash`,
    [usuario, hash]
  );
  await db.query(`DELETE FROM sesiones WHERE admin_id = (SELECT id FROM administradores WHERE usuario = $1)`, [usuario]);
  console.log(`✔ Listo. Ya puedes entrar a admin.html con el usuario "${usuario}".`);
}

module.exports = { crearOCambiar };

if (require.main === module) {
  (async () => {
    const problema = verificarConfig();
    if (problema) { console.error('✗ ' + problema + '\n'); process.exit(1); }
    const db = new Client(config());
    try {
      await db.connect();
      const r = await db.query('SELECT usuario FROM administradores ORDER BY id');
      if (r.rowCount) console.log(`Administradores actuales: ${r.rows.map((x) => x.usuario).join(', ')}\nEscribe uno de esos nombres para cambiarle la contraseña, o un nombre nuevo para crear otro administrador.\n`);
      await crearOCambiar(db);
    } catch (e) {
      console.error('✗ No se pudo completar:', e.message);
      process.exitCode = 1;
    } finally {
      await db.end().catch(() => {});
    }
  })();
}
