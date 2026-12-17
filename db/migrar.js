// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
const fs = require('fs');
const path = require('path');

// Deja la base de datos al día. Es seguro ejecutarla muchas veces: solo crea lo que falta
// y nunca toca las reseñas reales ni la galería.
async function migrar(pool) {
  await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  // Una sola vez: las 3 reseñas de ejemplo originales (no tienen correo) se eliminan.
  const ya = await pool.query(`SELECT 1 FROM configuracion WHERE clave = 'resenas_ejemplo_borradas'`);
  if (!ya.rowCount) {
    const r = await pool.query(`DELETE FROM resenas WHERE correo IS NULL`);
    await pool.query(`INSERT INTO configuracion (clave, valor) VALUES ('resenas_ejemplo_borradas', '1') ON CONFLICT (clave) DO NOTHING`);
    if (r.rowCount) console.log(`• Se eliminaron ${r.rowCount} reseñas de ejemplo.`);
  }
  // Una sola vez: las fotos que ya tenían las tarjetas pasan al panel para poder cambiarlas.
  const sem = await pool.query(`SELECT 1 FROM configuracion WHERE clave = 'tarjetas_semilla'`);
  if (!sem.rowCount) {
    const base = [['luna', 'luna.jpg'], ['arena', 'arena.jpg'], ['arena', 'arena2.jpg'], ['cultura', 'cultura.jpg'], ['huerta', 'huerta.jpg'], ['cocina', 'cocina.jpg']];
    for (let i = 0; i < base.length; i++) {
      await pool.query('INSERT INTO tarjeta_fotos (tarjeta, archivo, posicion) VALUES ($1, $2, $3)', [base[i][0], base[i][1], i + 1]);
    }
    await pool.query(`INSERT INTO configuracion (clave, valor) VALUES ('tarjetas_semilla', '1') ON CONFLICT (clave) DO NOTHING`);
  }
  // Una sola vez: la foto del nuevo taller de kinesiología.
  const kin = await pool.query(`SELECT 1 FROM configuracion WHERE clave = 'tarjetas_semilla_kine'`);
  if (!kin.rowCount) {
    await pool.query(`INSERT INTO tarjeta_fotos (tarjeta, archivo, posicion) VALUES ('kine', 'kine.jpg', 7)`);
    await pool.query(`INSERT INTO configuracion (clave, valor) VALUES ('tarjetas_semilla_kine', '1') ON CONFLICT (clave) DO NOTHING`);
  }
  // Una sola vez: las fotos de los 4 alojamientos.
  const cab = await pool.query(`SELECT 1 FROM configuracion WHERE clave = 'tarjetas_semilla_cab'`);
  if (!cab.rowCount) {
    const fotos = [['c1', 'hab-suite.jpg'], ['c2', 'hab-matrimonial.jpg'], ['c3', 'hab-doble.jpg'], ['c4', 'hab-triple.jpg']];
    for (let i = 0; i < fotos.length; i++) await pool.query('INSERT INTO tarjeta_fotos (tarjeta, archivo, posicion) VALUES ($1, $2, $3)', [fotos[i][0], fotos[i][1], 8 + i]);
    await pool.query(`INSERT INTO configuracion (clave, valor) VALUES ('tarjetas_semilla_cab', '1') ON CONFLICT (clave) DO NOTHING`);
  }
}

module.exports = { migrar };
