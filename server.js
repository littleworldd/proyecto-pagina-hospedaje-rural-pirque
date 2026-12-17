// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const sharp = require('sharp');
const { Pool } = require('pg');
sharp.cache(false);
sharp.concurrency(1);
const { config, verificarConfig } = require('./db/connection');
const { migrar } = require('./db/migrar');
const mailer = require('./correo');

const problemaConfig = verificarConfig();
if (problemaConfig) { console.error('\n✗ ' + problemaConfig + '\n'); process.exit(1); }

const PORT = Number(process.env.PORT || process.env.ALWAYSDATA_HTTPD_PORT || 3000);
const PROD = process.env.NODE_ENV === 'production';
// alwaysdata entrega la dirección IPv6 en la variable IP (y el puerto en PORT): hay que escuchar justo ahí
const HOST = process.env.HOST || process.env.IP || process.env.ALWAYSDATA_HTTPD_IP || (PROD ? '0.0.0.0' : '127.0.0.1');
const PUBLIC = path.join(__dirname, 'public');
const GALLERY_DIR = path.join(PUBLIC, 'assets', 'gallery');
const THUMB_DIR = path.join(GALLERY_DIR, 't');
const EXP_DIR = path.join(PUBLIC, 'assets', 'exp');
const REV_DIR = path.join(PUBLIC, 'assets', 'reviews');
const REV_THUMB_DIR = path.join(REV_DIR, 't');
const TRASH_DIR = path.join(__dirname, 'papelera');
const SESSION_HOURS = 8;

const pool = new Pool(config());
pool.on('error', (e) => console.error('Error en la conexión a la base de datos:', e.message));

const app = express();
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.disable('x-powered-by');

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const limpiar = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
const DUMMY_HASH = bcrypt.hashSync('contrasena-falsa-para-igualar-tiempos', 12);

function getCookie(req, nombre) {
  for (const parte of (req.headers.cookie || '').split(';')) {
    const i = parte.indexOf('=');
    if (i > 0 && parte.slice(0, i).trim() === nombre) {
      try { return decodeURIComponent(parte.slice(i + 1).trim()); } catch (e) { return null; }
    }
  }
  return null;
}

function limitador({ max, windowMs }) {
  const registro = new Map();
  setInterval(() => {
    const ahora = Date.now();
    for (const [k, v] of registro) { const f = v.filter((t) => ahora - t < windowMs); f.length ? registro.set(k, f) : registro.delete(k); }
  }, 60 * 1000).unref();
  return {
    bloqueado(k) { const ahora = Date.now(); const f = (registro.get(k) || []).filter((t) => ahora - t < windowMs); registro.set(k, f); return f.length >= max; },
    anotar(k) { const f = registro.get(k) || []; f.push(Date.now()); registro.set(k, f); },
    olvidar(k) { registro.delete(k); },
    restante(k) { const f = registro.get(k) || []; return f.length ? Math.max(0, Math.ceil((f[f.length - 1] + windowMs - Date.now()) / 1000)) : 0; },
  };
}
const limLogin = limitador({ max: 5, windowMs: 15 * 60 * 1000 });

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
  next();
});
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use(express.json({ limit: '20kb' }));

const ADMIN_CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob: https://flagcdn.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
app.use(['/admin', '/admin.html'], (req, res, next) => {
  res.set({ 'Content-Security-Policy': ADMIN_CSP, 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' });
  next();
});
app.get('/admin', (req, res) => res.sendFile(path.join(PUBLIC, 'admin.html')));

async function requireAdmin(req, res, next) {
  try {
    const token = getCookie(req, 'adm');
    if (!token) return res.status(401).json({ error: 'auth' });
    const r = await pool.query(
      `SELECT a.id, a.usuario FROM sesiones s JOIN administradores a ON a.id = s.admin_id
       WHERE s.token_hash = $1 AND s.expira > now()`, [sha(token)]);
    if (!r.rowCount) return res.status(401).json({ error: 'auth' });
    if (!['GET', 'HEAD'].includes(req.method) && req.get('X-Requested-With') !== 'admin') return res.status(403).json({ error: 'csrf' });
    req.admin = r.rows[0];
    req.tokenHash = sha(token);
    next();
  } catch (e) { next(e); }
}

app.post('/api/admin/login', async (req, res, next) => {
  try {
    const ip = req.ip;
    if (limLogin.bloqueado(ip)) return res.status(429).json({ error: 'demasiados_intentos' });
    const usuario = limpiar(req.body && req.body.usuario);
    const clave = String((req.body && req.body.clave) || '');
    if (!usuario || !clave || usuario.length > 30 || clave.length > 200) { limLogin.anotar(ip); return res.status(401).json({ error: 'credenciales' }); }

    const r = await pool.query('SELECT id, clave_hash FROM administradores WHERE usuario = $1', [usuario]);
    const existe = r.rowCount === 1;
    const coincide = await bcrypt.compare(clave, existe ? r.rows[0].clave_hash : DUMMY_HASH);
    if (!existe || !coincide) { limLogin.anotar(ip); return res.status(401).json({ error: 'credenciales' }); }

    limLogin.olvidar(ip);
    await pool.query('DELETE FROM sesiones WHERE expira < now()');
    const token = crypto.randomBytes(32).toString('hex');
    await pool.query('INSERT INTO sesiones (token_hash, admin_id, expira) VALUES ($1, $2, now() + make_interval(hours => $3::int))', [sha(token), r.rows[0].id, SESSION_HOURS]);
    res.cookie('adm', token, { httpOnly: true, sameSite: 'strict', secure: req.secure, maxAge: SESSION_HOURS * 3600 * 1000, path: '/' });
    res.json({ ok: true, usuario });
  } catch (e) { next(e); }
});

app.post('/api/admin/logout', requireAdmin, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM sesiones WHERE token_hash = $1', [req.tokenHash]);
    res.clearCookie('adm', { path: '/' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.get('/api/admin/me', requireAdmin, (req, res) => res.json({ usuario: req.admin.usuario }));

app.put('/api/admin/password', requireAdmin, async (req, res, next) => {
  try {
    const actual = String((req.body && req.body.actual) || '');
    const nueva = String((req.body && req.body.nueva) || '');
    if (nueva.length < 8 || nueva.length > 72) return res.status(400).json({ error: 'clave_corta' });
    const r = await pool.query('SELECT clave_hash FROM administradores WHERE id = $1', [req.admin.id]);
    if (!r.rowCount || !(await bcrypt.compare(actual, r.rows[0].clave_hash))) return res.status(400).json({ error: 'clave_actual' });
    await pool.query('UPDATE administradores SET clave_hash = $1 WHERE id = $2', [await bcrypt.hash(nueva, 12), req.admin.id]);
    await pool.query('DELETE FROM sesiones WHERE admin_id = $1 AND token_hash <> $2', [req.admin.id, req.tokenHash]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.get('/api/config', async (req, res, next) => {
  try {
    const r = await pool.query(`SELECT valor FROM configuracion WHERE clave = 'whatsapp'`);
    res.json({ whatsapp: r.rowCount ? r.rows[0].valor : null });
  } catch (e) { next(e); }
});

app.put('/api/admin/config', requireAdmin, async (req, res, next) => {
  try {
    const numero = String((req.body && req.body.whatsapp) || '').replace(/[\s+\-().]/g, '');
    if (!/^[1-9]\d{7,14}$/.test(numero)) return res.status(400).json({ error: 'numero_invalido' });
    await pool.query(
      `INSERT INTO configuracion (clave, valor) VALUES ('whatsapp', $1)
       ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor`, [numero]);
    res.json({ ok: true, whatsapp: numero });
  } catch (e) { next(e); }
});

// ===================== Reservas, correos y reseñas =====================
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function normCorreo(v) {
  const c = limpiar(v).toLowerCase();
  return c.length <= 120 && EMAIL_OK.test(c) ? c : null;
}
function fechaISO(v) {
  const s = limpiar(v);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === s ? s : null;
}
const ESPERA_RESENA_MS = 5 * 60 * 1000;
const REENVIO_MS = 60 * 1000;
const CODIGO_MINUTOS = 10;
const SESION_RESENA_MIN = 60;
const HORA_RECORDATORIO = Math.min(23, Math.max(0, Number(process.env.RECORDATORIO_HORA || 18)));
const limReserva = limitador({ max: 8, windowMs: 60 * 60 * 1000 });
const limReservaCorto = limitador({ max: 1, windowMs: 2 * 60 * 1000 }); // 1 reserva nueva cada 2 minutos por IP
const TOPE_DIARIO = Number(process.env.RESERVAS_MAX_DIA) || 30; // reservas nuevas aceptadas en 24 horas
const limCodigoIp = limitador({ max: 10, windowMs: 60 * 60 * 1000 });
const limCodigoCorreo = limitador({ max: 6, windowMs: 60 * 60 * 1000 });
const limVerificar = limitador({ max: 20, windowMs: 15 * 60 * 1000 });

let sitioDetectado = null;
app.use((req, res, next) => {
  if (!process.env.SITE_URL && !sitioDetectado && req.get('host')) sitioDetectado = `${req.protocol}://${req.get('host')}`;
  next();
});
const urlSitio = () => String(process.env.SITE_URL || sitioDetectado || '').replace(/\/+$/, '');

app.post('/api/reservations', async (req, res, next) => {
  try {
    const ip = req.ip;
    const b = req.body || {};
    // Anti-bots: un campo oculto que una persona nunca llena, y un tiempo mínimo desde que se abrió la página.
    // Si falla, se responde "ok" sin guardar nada, para que el bot no sepa que fue descartado.
    if (limpiar(b.web) || !(Number(b.t) >= 3000)) return res.status(201).json({ ok: true });
    if (limReserva.bloqueado(ip)) return res.status(429).json({ error: 'espera' });
    const crudo = limpiar(b.correo);
    const correo = crudo ? normCorreo(crudo) : null; // el correo es opcional
    const cabana = limpiar(b.cabana).slice(0, 60);
    const llegada = fechaISO(b.llegada);
    const salida = fechaISO(b.salida);
    const huespedes = limpiar(b.huespedes).slice(0, 80);
    const idioma = ['es', 'en', 'pt'].includes(b.l) ? b.l : 'es';
    // Una reserva necesita al menos 1 adulto o adulto mayor (no se aceptan reservas solo de niños).
    if (!(Number(b.adultos) >= 1)) return res.status(400).json({ error: 'sin_adulto' });
    if ((crudo && !correo) || !cabana || !llegada || !salida || salida <= llegada || !huespedes) return res.status(400).json({ error: 'datos_invalidos' });
    const almuerzo = b.almuerzo === true, cena = b.cena === true;
    // Misma solicitud repetida (por ejemplo, al volver a pulsar el botón): se actualiza en vez de duplicarla.
    const ya = correo
      ? await pool.query(`SELECT id FROM reservas WHERE correo = $1 AND cabana = $2 AND llegada = $3 AND salida = $4 AND estado = 'pendiente' LIMIT 1`, [correo, cabana, llegada, salida])
      : await pool.query(`SELECT id FROM reservas WHERE correo IS NULL AND cabana = $1 AND llegada = $2 AND salida = $3 AND huespedes = $4 AND almuerzo = $5 AND cena = $6 AND estado = 'pendiente' LIMIT 1`, [cabana, llegada, salida, huespedes, almuerzo, cena]);
    if (ya.rowCount) {
      await pool.query('UPDATE reservas SET huespedes = $2, almuerzo = $3, cena = $4, idioma = $5 WHERE id = $1', [ya.rows[0].id, huespedes, almuerzo, cena, idioma]);
    } else {
      // Reserva nueva: se aplican los límites (la misma solicitud repetida no cuenta).
      if (limReservaCorto.bloqueado(ip)) return res.status(429).json({ error: 'espera_corta', segundos: limReservaCorto.restante(ip) });
      const hoy = await pool.query("SELECT count(*)::int AS n FROM reservas WHERE creada_en > now() - interval '24 hours'");
      if (hoy.rows[0].n >= TOPE_DIARIO) return res.status(429).json({ error: 'tope_dia' });
      limReserva.anotar(ip); limReservaCorto.anotar(ip);
      await pool.query(
        'INSERT INTO reservas (correo, cabana, llegada, salida, huespedes, almuerzo, cena, idioma) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [correo, cabana, llegada, salida, huespedes, almuerzo, cena, idioma]);
    }
    if (correo) await pool.query('INSERT INTO correos_resena (correo) VALUES ($1) ON CONFLICT (correo) DO NOTHING', [correo]);
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

// ---- Verificación del correo para reseñar ----
app.post('/api/reviews/code', async (req, res, next) => {
  try {
    const ip = req.ip;
    if (limCodigoIp.bloqueado(ip)) return res.status(429).json({ error: 'espera' });
    const b = req.body || {};
    const correo = normCorreo(b.correo);
    if (!correo) return res.status(400).json({ error: 'correo_invalido' });
    const idioma = ['es', 'en', 'pt'].includes(b.l) ? b.l : 'es';
    limCodigoIp.anotar(ip);

    const c = await pool.query('SELECT acceso FROM correos_resena WHERE correo = $1', [correo]);
    if (!c.rowCount || !c.rows[0].acceso) return res.status(403).json({ error: 'sin_acceso' });
    if (!mailer.configurado()) { console.error('No se puede enviar el código:', mailer.motivoNoConfigurado()); return res.status(503).json({ error: 'correo_no_disponible' }); }

    const prev = await pool.query(
      `SELECT GREATEST(0, EXTRACT(EPOCH FROM (enviado_en + make_interval(secs => $2::int) - now())) * 1000)::int AS ms FROM codigos_resena WHERE correo = $1`,
      [correo, REENVIO_MS / 1000]);
    if (prev.rowCount && prev.rows[0].ms > 0) return res.status(429).json({ error: 'reenvio', espera_ms: prev.rows[0].ms });
    if (limCodigoCorreo.bloqueado(correo)) return res.status(429).json({ error: 'espera' });
    limCodigoCorreo.anotar(correo);

    const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    await pool.query(
      `INSERT INTO codigos_resena (correo, codigo_hash, intentos, expira, enviado_en)
       VALUES ($1, $2, 0, now() + make_interval(mins => $3::int), now())
       ON CONFLICT (correo) DO UPDATE SET codigo_hash = EXCLUDED.codigo_hash, intentos = 0, expira = EXCLUDED.expira, enviado_en = now()`,
      [correo, sha(correo + ':' + codigo), CODIGO_MINUTOS]);
    try {
      await mailer.enviarCodigo(correo, codigo, idioma);
    } catch (e) {
      console.error('No se pudo enviar el código a', correo, '-', e.message);
      await pool.query('DELETE FROM codigos_resena WHERE correo = $1', [correo]).catch(() => {});
      return res.status(502).json({ error: 'envio_fallido' });
    }
    res.json({ ok: true, reenvio_ms: REENVIO_MS, minutos: CODIGO_MINUTOS });
  } catch (e) { next(e); }
});

async function esperaRestante(db, correo) {
  const r = await db.query(
    `SELECT GREATEST(0, EXTRACT(EPOCH FROM (max(creada_en) + make_interval(secs => $2::int) - now())) * 1000)::int AS ms FROM resenas WHERE correo = $1`,
    [correo, ESPERA_RESENA_MS / 1000]);
  return r.rows[0].ms || 0;
}

app.post('/api/reviews/verify', async (req, res, next) => {
  try {
    const ip = req.ip;
    if (limVerificar.bloqueado(ip)) return res.status(429).json({ error: 'espera' });
    const b = req.body || {};
    const correo = normCorreo(b.correo);
    const codigo = limpiar(b.codigo);
    if (!correo || !/^\d{6}$/.test(codigo)) return res.status(400).json({ error: 'datos_invalidos' });
    limVerificar.anotar(ip);

    const r = await pool.query('SELECT codigo_hash, intentos, expira > now() AS vigente FROM codigos_resena WHERE correo = $1', [correo]);
    if (!r.rowCount || !r.rows[0].vigente) return res.status(400).json({ error: 'codigo_vencido' });
    if (r.rows[0].intentos >= 5) { await pool.query('DELETE FROM codigos_resena WHERE correo = $1', [correo]); return res.status(429).json({ error: 'codigo_intentos' }); }
    await pool.query('UPDATE codigos_resena SET intentos = intentos + 1 WHERE correo = $1', [correo]);
    const esperado = Buffer.from(String(r.rows[0].codigo_hash).trim(), 'hex');
    const recibido = Buffer.from(sha(correo + ':' + codigo), 'hex');
    if (esperado.length !== recibido.length || !crypto.timingSafeEqual(esperado, recibido)) {
      return res.status(400).json({ error: 'codigo_incorrecto', restantes: Math.max(0, 4 - r.rows[0].intentos) });
    }
    const c = await pool.query('SELECT acceso FROM correos_resena WHERE correo = $1', [correo]);
    if (!c.rowCount || !c.rows[0].acceso) return res.status(403).json({ error: 'sin_acceso' });

    await pool.query('DELETE FROM codigos_resena WHERE correo = $1', [correo]);
    await pool.query('DELETE FROM sesiones_resena WHERE expira < now()');
    const token = crypto.randomBytes(32).toString('hex');
    await pool.query('INSERT INTO sesiones_resena (token_hash, correo, expira) VALUES ($1, $2, now() + make_interval(mins => $3::int))', [sha(token), correo, SESION_RESENA_MIN]);
    res.json({ ok: true, token, correo, espera_ms: await esperaRestante(pool, correo) });
  } catch (e) { next(e); }
});

async function sesionResena(req, res, next) {
  try {
    const token = String(req.get('X-Review-Token') || '');
    if (!/^[0-9a-f]{64}$/.test(token)) return res.status(401).json({ error: 'sesion' });
    const r = await pool.query(
      `SELECT s.correo, COALESCE(c.acceso, false) AS acceso FROM sesiones_resena s
       LEFT JOIN correos_resena c ON c.correo = s.correo WHERE s.token_hash = $1 AND s.expira > now()`, [sha(token)]);
    if (!r.rowCount) return res.status(401).json({ error: 'sesion' });
    if (!r.rows[0].acceso) return res.status(403).json({ error: 'sin_acceso' });
    req.correoResena = r.rows[0].correo;
    next();
  } catch (e) { next(e); }
}

app.get('/api/reviews/session', sesionResena, async (req, res, next) => {
  try { res.json({ ok: true, correo: req.correoResena, espera_ms: await esperaRestante(pool, req.correoResena) }); }
  catch (e) { next(e); }
});

const SQL_RESENA = `r.id, r.nombre AS n, r.pais AS cc, r.calificacion AS s, r.opinion AS t, r.idioma AS l, r.creada_en AS d,
  COALESCE((SELECT json_agg(json_build_object('f', f.archivo, 't', f.miniatura) ORDER BY f.posicion, f.id) FROM resena_fotos f WHERE f.resena_id = r.id), '[]'::json) AS ph`;

app.get('/api/reviews', async (req, res, next) => {
  try {
    const r = await pool.query(`SELECT ${SQL_RESENA} FROM resenas r ORDER BY r.creada_en DESC, r.id DESC`);
    res.json(r.rows);
  } catch (e) { next(e); }
});

const uploadResena = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)),
});
function subirFotosResena(req, res, next) {
  uploadResena.array('fotos', 3)(req, res, (err) => {
    if (!err) return next();
    const codigo = err.code === 'LIMIT_FILE_SIZE' ? 'archivo_grande' : (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') ? 'muchas_fotos' : 'subida';
    res.status(400).json({ error: codigo });
  });
}
async function procesarFotoResena(buffer) {
  const base = 'v' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
  const archivo = base + '.jpg';
  const origen = sharp(buffer).rotate().flatten({ background: '#ffffff' });
  await origen.clone().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 80 }).toFile(path.join(REV_DIR, archivo));
  await origen.clone().resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 75 }).toFile(path.join(REV_THUMB_DIR, archivo));
  return { archivo, miniatura: 't/' + archivo };
}
async function descartarFotosResena(lista) {
  for (const f of lista) { await aPapelera(f.archivo, REV_DIR); await aPapelera(f.miniatura, REV_DIR); }
}

app.post('/api/reviews', sesionResena, subirFotosResena, async (req, res, next) => {
  const subidas = [];
  try {
    const b = req.body || {};
    const correo = req.correoResena;
    const nombre = limpiar(b.n);
    const pais = limpiar(b.cc).toUpperCase();
    const calificacion = Number(b.s);
    const opinion = limpiar(b.t);
    const idioma = ['es', 'en', 'pt'].includes(b.l) ? b.l : 'es';
    if (!nombre || nombre.length > 30 || !/^[A-Z]{2}$/.test(pais) || !Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5 || !opinion || opinion.length > 300) {
      return res.status(400).json({ error: 'datos_invalidos' });
    }
    const falta = await esperaRestante(pool, correo);
    if (falta > 0) return res.status(429).json({ error: 'espera', espera_ms: falta });

    try {
      for (const f of req.files || []) subidas.push(await procesarFotoResena(f.buffer));
    } catch (e) {
      console.warn('Foto de reseña no válida:', e.message);
      await descartarFotosResena(subidas);
      return res.status(400).json({ error: 'imagen_invalida' });
    }

    const cli = await pool.connect();
    let id = null, enEspera = 0;
    try {
      await cli.query('BEGIN');
      await cli.query('SELECT pg_advisory_xact_lock(hashtext($1))', [correo]);
      enEspera = await esperaRestante(cli, correo);
      if (enEspera > 0) {
        await cli.query('ROLLBACK');
      } else {
        const r = await cli.query(
          'INSERT INTO resenas (nombre, pais, calificacion, opinion, idioma, correo) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
          [nombre, pais, calificacion, opinion, idioma, correo]);
        id = r.rows[0].id;
        for (let i = 0; i < subidas.length; i++) {
          await cli.query('INSERT INTO resena_fotos (resena_id, archivo, miniatura, posicion) VALUES ($1,$2,$3,$4)', [id, subidas[i].archivo, subidas[i].miniatura, i]);
        }
        await cli.query('COMMIT');
      }
    } catch (e) {
      await cli.query('ROLLBACK').catch(() => {});
      await descartarFotosResena(subidas);
      throw e;
    } finally { cli.release(); }

    if (enEspera > 0) { await descartarFotosResena(subidas); return res.status(429).json({ error: 'espera', espera_ms: enEspera }); }
    const full = await pool.query(`SELECT ${SQL_RESENA} FROM resenas r WHERE r.id = $1`, [id]);
    res.status(201).json({ ok: true, review: full.rows[0], espera_ms: ESPERA_RESENA_MS });
  } catch (e) { next(e); }
});

// ---- Administración: reseñas ----
app.get('/api/admin/reviews', requireAdmin, async (req, res, next) => {
  try {
    const r = await pool.query(
      `SELECT r.id, r.nombre AS n, r.pais AS cc, r.calificacion AS s, r.opinion AS t, r.idioma AS l, r.creada_en AS d, r.correo,
         COALESCE((SELECT json_agg(json_build_object('id', f.id, 'f', f.archivo, 't', f.miniatura) ORDER BY f.posicion, f.id) FROM resena_fotos f WHERE f.resena_id = r.id), '[]'::json) AS ph
       FROM resenas r ORDER BY r.creada_en DESC, r.id DESC`);
    res.json(r.rows);
  } catch (e) { next(e); }
});

app.delete('/api/admin/reviews/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const fotos = await pool.query('SELECT archivo, miniatura FROM resena_fotos WHERE resena_id = $1', [id]);
    const r = await pool.query('DELETE FROM resenas WHERE id = $1', [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    await descartarFotosResena(fotos.rows.filter((f) => /^[\w.-]+$/.test(f.archivo) && /^t\/[\w.-]+$/.test(f.miniatura)));
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.delete('/api/admin/reviews/:id/photos/:fid', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10), fid = parseInt(req.params.fid, 10);
    if (!Number.isInteger(id) || !Number.isInteger(fid)) return res.status(400).json({ error: 'id_invalido' });
    const r = await pool.query('DELETE FROM resena_fotos WHERE id = $1 AND resena_id = $2 RETURNING archivo, miniatura', [fid, id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    await descartarFotosResena(r.rows.filter((f) => /^[\w.-]+$/.test(f.archivo) && /^t\/[\w.-]+$/.test(f.miniatura)));
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---- Administración: reservas ----
const SQL_RESERVA = `r.id, r.correo, r.cabana, to_char(r.llegada, 'YYYY-MM-DD') AS llegada, to_char(r.salida, 'YYYY-MM-DD') AS salida,
  r.huespedes, r.almuerzo, r.cena, r.idioma, r.estado, r.nota, r.recordatorio_enviado, r.creada_en, r.confirmada_en, COALESCE(c.acceso, false) AS acceso`;

app.get('/api/admin/reservations', requireAdmin, async (req, res, next) => {
  try {
    const r = await pool.query(
      `SELECT ${SQL_RESERVA} FROM reservas r LEFT JOIN correos_resena c ON c.correo = r.correo
       ORDER BY (r.estado = 'pendiente') DESC, r.creada_en DESC`);
    res.json(r.rows);
  } catch (e) { next(e); }
});

app.get('/api/admin/mail-status', requireAdmin, (req, res) => {
  res.json({ ok: mailer.configurado(), motivo: mailer.motivoNoConfigurado(), hora: HORA_RECORDATORIO });
});

async function darAcceso(correo) {
  await pool.query(
    `INSERT INTO correos_resena (correo, acceso, acceso_desde) VALUES ($1, true, now())
     ON CONFLICT (correo) DO UPDATE SET acceso = true,
       acceso_desde = CASE WHEN correos_resena.acceso THEN correos_resena.acceso_desde ELSE now() END`, [correo]);
}

app.post('/api/admin/reservations/:id/confirm', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const r = await pool.query(`UPDATE reservas SET estado = 'confirmada', confirmada_en = COALESCE(confirmada_en, now()) WHERE id = $1 RETURNING correo`, [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    if (r.rows[0].correo) await darAcceso(r.rows[0].correo);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.put('/api/admin/reservations/:id/email', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const correo = normCorreo(req.body && req.body.correo);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    if (!correo) return res.status(400).json({ error: 'correo_invalido' });
    const r = await pool.query('UPDATE reservas SET correo = $2 WHERE id = $1 AND correo IS NULL RETURNING estado', [id, correo]);
    if (!r.rowCount) {
      const ex = await pool.query('SELECT 1 FROM reservas WHERE id = $1', [id]);
      return res.status(ex.rowCount ? 409 : 404).json({ error: ex.rowCount ? 'ya_tiene_correo' : 'no_existe' });
    }
    await pool.query('INSERT INTO correos_resena (correo) VALUES ($1) ON CONFLICT (correo) DO NOTHING', [correo]);
    // En una reserva ya confirmada, agregar el correo puede dar el acceso a reseñas en el mismo paso.
    if (r.rows[0].estado === 'confirmada' && req.body.acceso === true) await darAcceso(correo);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.put('/api/admin/reservations/:id/note', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const nota = limpiar(req.body && req.body.nota);
    if (nota.length > 1000) return res.status(400).json({ error: 'nota_larga' });
    const r = await pool.query('UPDATE reservas SET nota = $2 WHERE id = $1', [id, nota]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    res.json({ ok: true, nota });
  } catch (e) { next(e); }
});

app.delete('/api/admin/reservations/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const r = await pool.query('DELETE FROM reservas WHERE id = $1', [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

async function mandarRecordatorio(reserva) {
  const base = urlSitio();
  if (!base) throw new Error('sin_url_sitio');
  await mailer.enviarRecordatorio(reserva.correo, base + '/#resenas', reserva.idioma);
}

app.post('/api/admin/reservations/:id/remind', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const r = await pool.query(
      `SELECT r.id, r.correo, r.idioma, r.estado, COALESCE(c.acceso, false) AS acceso FROM reservas r LEFT JOIN correos_resena c ON c.correo = r.correo WHERE r.id = $1`, [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    if (r.rows[0].estado !== 'confirmada' || !r.rows[0].acceso) return res.status(400).json({ error: 'sin_acceso' });
    if (!mailer.configurado()) return res.status(503).json({ error: 'correo_no_disponible' });
    try { await mandarRecordatorio(r.rows[0]); }
    catch (e) { console.error('No se pudo enviar el recordatorio:', e.message); return res.status(502).json({ error: 'envio_fallido' }); }
    await pool.query('UPDATE reservas SET recordatorio_enviado = now() WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---- Administración: correos con acceso a reseñas ----
app.get('/api/admin/emails', requireAdmin, async (req, res, next) => {
  try {
    const r = await pool.query(
      `SELECT c.id, c.correo, c.acceso, c.acceso_desde, c.creado_en,
         (SELECT count(*) FROM reservas r WHERE r.correo = c.correo)::int AS reservas,
         (SELECT count(*) FROM reservas r WHERE r.correo = c.correo AND r.estado = 'confirmada')::int AS confirmadas,
         (SELECT count(*) FROM resenas s WHERE s.correo = c.correo)::int AS resenas
       FROM correos_resena c ORDER BY c.acceso DESC, c.creado_en DESC`);
    res.json(r.rows);
  } catch (e) { next(e); }
});

app.post('/api/admin/emails', requireAdmin, async (req, res, next) => {
  try {
    const correo = normCorreo(req.body && req.body.correo);
    if (!correo) return res.status(400).json({ error: 'correo_invalido' });
    await darAcceso(correo);
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

app.post('/api/admin/emails/:id/access', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const dar = req.body && req.body.acceso;
    if (!Number.isInteger(id) || typeof dar !== 'boolean') return res.status(400).json({ error: 'datos_invalidos' });
    const r = await pool.query(
      `UPDATE correos_resena SET acceso = $2, acceso_desde = CASE WHEN $2 AND NOT acceso THEN now() WHEN $2 THEN acceso_desde ELSE NULL END
       WHERE id = $1 RETURNING correo`, [id, dar]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    if (!dar) {
      await pool.query('DELETE FROM sesiones_resena WHERE correo = $1', [r.rows[0].correo]);
      await pool.query('DELETE FROM codigos_resena WHERE correo = $1', [r.rows[0].correo]);
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.delete('/api/admin/emails/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const r = await pool.query('DELETE FROM correos_resena WHERE id = $1 RETURNING correo', [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    const correo = r.rows[0].correo;
    await pool.query('DELETE FROM reservas WHERE correo = $1', [correo]);
    await pool.query('DELETE FROM sesiones_resena WHERE correo = $1', [correo]);
    await pool.query('DELETE FROM codigos_resena WHERE correo = $1', [correo]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---- Recordatorio automático: el día de salida a las 18:00 (hora de Chile) ----
let revisando = false;
async function revisarRecordatorios() {
  if (revisando || !mailer.configurado() || !urlSitio()) return;
  revisando = true;
  try {
    const r = await pool.query(
      `SELECT r.id, r.correo, r.idioma FROM reservas r JOIN correos_resena c ON c.correo = r.correo
       WHERE r.estado = 'confirmada' AND r.recordatorio_enviado IS NULL AND c.acceso
         AND r.salida >= (now() AT TIME ZONE 'America/Santiago')::date - 3
         AND (r.salida < (now() AT TIME ZONE 'America/Santiago')::date
              OR (r.salida = (now() AT TIME ZONE 'America/Santiago')::date
                  AND EXTRACT(hour FROM now() AT TIME ZONE 'America/Santiago') >= $1::int))`, [HORA_RECORDATORIO]);
    for (const x of r.rows) {
      const marca = await pool.query('UPDATE reservas SET recordatorio_enviado = now() WHERE id = $1 AND recordatorio_enviado IS NULL RETURNING id', [x.id]);
      if (!marca.rowCount) continue;
      try { await mandarRecordatorio(x); console.log('Recordatorio de reseña enviado (reserva ' + x.id + ').'); }
      catch (e) {
        console.error('No se pudo enviar el recordatorio de la reserva ' + x.id + ' (se reintenta):', e.message);
        await pool.query('UPDATE reservas SET recordatorio_enviado = NULL WHERE id = $1', [x.id]).catch(() => {});
      }
    }
  } catch (e) { console.error('Error revisando recordatorios:', e.message); }
  finally { revisando = false; }
}

app.get('/api/gallery', async (req, res, next) => {
  try {
    const r = await pool.query(
      `SELECT archivo AS f, miniatura AS t, ancho AS w, alto AS h, rotacion::float AS r, encuadre AS p, titulo_idx AS ci
       FROM galeria ORDER BY posicion, id`);
    res.json(r.rows);
  } catch (e) { next(e); }
});

app.get('/api/admin/gallery', requireAdmin, async (req, res, next) => {
  try {
    const r = await pool.query('SELECT id, archivo, miniatura, ancho, alto FROM galeria ORDER BY posicion, id');
    res.json(r.rows);
  } catch (e) { next(e); }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 12 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)),
});
function subirFotos(req, res, next) {
  upload.array('fotos', 12)(req, res, (err) => {
    if (!err) return next();
    const codigo = err.code === 'LIMIT_FILE_SIZE' ? 'archivo_grande' : (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') ? 'muchos_archivos' : 'subida';
    res.status(400).json({ error: codigo });
  });
}

async function procesarFoto(buffer) {
  const base = 'u' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
  const archivo = base + '.jpg';
  const origen = sharp(buffer).rotate().flatten({ background: '#ffffff' });
  await origen.clone().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(path.join(GALLERY_DIR, archivo));
  const info = await origen.clone().resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 78 }).toFile(path.join(THUMB_DIR, archivo));
  return { archivo, miniatura: 't/' + archivo, ancho: info.width, alto: info.height };
}

async function aPapelera(rel, base = GALLERY_DIR) {
  try {
    const origen = path.resolve(base, rel);
    if (!origen.startsWith(base + path.sep)) return;
    await fsp.mkdir(TRASH_DIR, { recursive: true });
    await fsp.rename(origen, path.join(TRASH_DIR, Date.now() + '-' + rel.replace(/[\\/]/g, '_')));
  } catch (e) {
    if (e.code !== 'ENOENT') console.warn('No pude mover a la papelera:', rel, e.message);
  }
}

app.post('/api/admin/gallery', requireAdmin, subirFotos, async (req, res, next) => {
  try {
    const archivos = req.files || [];
    if (!archivos.length) return res.status(400).json({ error: 'sin_archivos' });
    const m = await pool.query('SELECT COALESCE(MIN(posicion), 1) AS m FROM galeria');
    const inicio = Number(m.rows[0].m) - archivos.length;
    let agregadas = 0;
    const fallidas = [];
    for (let i = 0; i < archivos.length; i++) {
      let f = null;
      try {
        f = await procesarFoto(archivos[i].buffer);
        const rot = Math.round((1.2 + Math.random() * 1.6) * (Math.random() < 0.5 ? -1 : 1) * 10) / 10;
        await pool.query(
          'INSERT INTO galeria (archivo, miniatura, ancho, alto, rotacion, posicion) VALUES ($1, $2, $3, $4, $5, $6)',
          [f.archivo, f.miniatura, f.ancho, f.alto, rot, inicio + i]);
        agregadas++;
      } catch (e) {
        console.warn('Foto no válida:', archivos[i].originalname, e.message);
        if (f) { await aPapelera(f.archivo); await aPapelera(f.miniatura); }
        fallidas.push(archivos[i].originalname);
      }
    }
    if (!agregadas) return res.status(400).json({ error: 'imagen_invalida', fallidas });
    res.status(201).json({ ok: true, agregadas, fallidas });
  } catch (e) { next(e); }
});

app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const r = await pool.query('DELETE FROM galeria WHERE id = $1 RETURNING archivo, miniatura', [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    const { archivo, miniatura } = r.rows[0];
    if (/^[\w.-]+$/.test(archivo)) await aPapelera(archivo);
    if (miniatura && /^t\/[\w.-]+$/.test(miniatura)) await aPapelera(miniatura);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

async function guardarOrden(ids) {
  await pool.query(
    'UPDATE galeria g SET posicion = x.p FROM unnest($1::int[], $2::int[]) AS x(id, p) WHERE g.id = x.id',
    [ids, ids.map((_, k) => k + 1)]);
}

app.post('/api/admin/gallery/:id/move', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const dir = req.body && req.body.dir;
    if (!Number.isInteger(id) || !['up', 'down'].includes(dir)) return res.status(400).json({ error: 'datos_invalidos' });
    const r = await pool.query('SELECT id FROM galeria ORDER BY posicion, id');
    const ids = r.rows.map((x) => x.id);
    const i = ids.indexOf(id);
    if (i < 0) return res.status(404).json({ error: 'no_existe' });
    const j = dir === 'up' ? i - 1 : i + 1;
    if (j >= 0 && j < ids.length) {
      [ids[i], ids[j]] = [ids[j], ids[i]];
      await guardarOrden(ids);
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.post('/api/admin/gallery/:id/swap', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const con = parseInt(req.body && req.body.con, 10);
    if (!Number.isInteger(id) || !Number.isInteger(con) || id === con) return res.status(400).json({ error: 'datos_invalidos' });
    const r = await pool.query('SELECT id FROM galeria ORDER BY posicion, id');
    const ids = r.rows.map((x) => x.id);
    const i = ids.indexOf(id);
    const j = ids.indexOf(con);
    if (i < 0 || j < 0) return res.status(404).json({ error: 'no_existe' });
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await guardarOrden(ids);
    res.json({ ok: true });
  } catch (e) { next(e); }
});


// ---- Fotos de las tarjetas (Experiencias y talleres, Alojamientos) ----
const TARJETAS = ['luna', 'arena', 'cultura', 'huerta', 'cocina', 'kine', 'c1', 'c2', 'c3', 'c4'];
const MAX_FOTOS_TARJETA = 8;

app.get('/api/cards', async (req, res, next) => {
  try {
    const r = await pool.query('SELECT tarjeta, archivo FROM tarjeta_fotos ORDER BY posicion, id');
    const out = {};
    for (const x of r.rows) (out[x.tarjeta] = out[x.tarjeta] || []).push(x.archivo);
    res.json(out);
  } catch (e) { next(e); }
});

app.get('/api/admin/cards', requireAdmin, async (req, res, next) => {
  try {
    const r = await pool.query('SELECT id, tarjeta, archivo FROM tarjeta_fotos ORDER BY posicion, id');
    res.json(r.rows);
  } catch (e) { next(e); }
});

app.post('/api/admin/cards/:clave', requireAdmin, subirFotos, async (req, res, next) => {
  try {
    const clave = req.params.clave;
    if (!TARJETAS.includes(clave)) return res.status(400).json({ error: 'datos_invalidos' });
    const archivos = req.files || [];
    if (!archivos.length) return res.status(400).json({ error: 'sin_archivos' });
    const c = await pool.query('SELECT COUNT(*)::int AS n, COALESCE(MAX(posicion), 0) AS m FROM tarjeta_fotos WHERE tarjeta = $1', [clave]);
    if (c.rows[0].n + archivos.length > MAX_FOTOS_TARJETA) return res.status(400).json({ error: 'tarjeta_llena' });
    let pos = Number(c.rows[0].m), agregadas = 0;
    const fallidas = [];
    await fsp.mkdir(EXP_DIR, { recursive: true });
    for (const a of archivos) {
      try {
        const archivo = 'u' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex') + '.jpg';
        await sharp(a.buffer).rotate().flatten({ background: '#ffffff' })
          .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(path.join(EXP_DIR, archivo));
        await pool.query('INSERT INTO tarjeta_fotos (tarjeta, archivo, posicion) VALUES ($1, $2, $3)', [clave, archivo, ++pos]);
        agregadas++;
      } catch (e) { console.warn('Foto de tarjeta no válida:', a.originalname, e.message); fallidas.push(a.originalname); }
    }
    if (!agregadas) return res.status(400).json({ error: 'imagen_invalida', fallidas });
    res.status(201).json({ ok: true, agregadas, fallidas });
  } catch (e) { next(e); }
});

app.delete('/api/admin/cards/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id_invalido' });
    const r = await pool.query('DELETE FROM tarjeta_fotos WHERE id = $1 RETURNING archivo', [id]);
    if (!r.rowCount) return res.status(404).json({ error: 'no_existe' });
    // Las fotos originales del sitio no se mueven; solo las subidas desde el panel van a la papelera.
    if (/^u[\w.-]+$/.test(r.rows[0].archivo)) await aPapelera(r.rows[0].archivo, EXP_DIR);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.post('/api/admin/cards/:id/move', requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const dir = req.body && req.body.dir;
    if (!Number.isInteger(id) || !['up', 'down'].includes(dir)) return res.status(400).json({ error: 'datos_invalidos' });
    const f = await pool.query('SELECT tarjeta FROM tarjeta_fotos WHERE id = $1', [id]);
    if (!f.rowCount) return res.status(404).json({ error: 'no_existe' });
    const r = await pool.query('SELECT id FROM tarjeta_fotos WHERE tarjeta = $1 ORDER BY posicion, id', [f.rows[0].tarjeta]);
    const ids = r.rows.map((x) => x.id), i = ids.indexOf(id), j = dir === 'up' ? i - 1 : i + 1;
    if (j >= 0 && j < ids.length) {
      [ids[i], ids[j]] = [ids[j], ids[i]];
      await pool.query('UPDATE tarjeta_fotos g SET posicion = x.p FROM unnest($1::int[], $2::int[]) AS x(id, p) WHERE g.id = x.id', [ids, ids.map((_, k) => k + 1)]);
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'no_existe' }));
app.use(express.static(PUBLIC));

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'json_invalido' });
  if (err && err.type === 'entity.too.large') return res.status(413).json({ error: 'muy_grande' });
  console.error('Error:', err);
  res.status(500).json({ error: 'servidor' });
});

(async () => {
  try {
    await pool.query('SELECT 1 FROM configuracion LIMIT 1');
  } catch (e) {
    if (e.code === '42P01') console.error('\n✗ La base de datos existe pero todavía no tiene las tablas. Ejecuta primero:  npm run setup\n');
    else if (e.code === '28P01') console.error('\n✗ La contraseña de PostgreSQL (DB_PASSWORD en el archivo .env) no es correcta.\n');
    else if (e.code === 'ECONNREFUSED') console.error('\n✗ No hay conexión con PostgreSQL. Revisa que esté encendido (Servicios de Windows → postgresql).\n');
    else if (e.code === '3D000') console.error('\n✗ La base de datos no existe todavía. Ejecuta primero:  npm run setup\n');
    else console.error('\n✗ No pude conectar con la base de datos:', e.message, '\n');
    process.exit(1);
  }
  try { await migrar(pool); } catch (e) { console.error('\n✗ No pude actualizar la base de datos:', e.message, '\n'); process.exit(1); }
  await fsp.mkdir(THUMB_DIR, { recursive: true });
  await fsp.mkdir(REV_THUMB_DIR, { recursive: true });
  app.listen(PORT, HOST, () => {
    console.log('\n✔ Hospedaje Rural Pirque está encendido');
    console.log(`  Página:         http://localhost:${PORT}`);
    console.log(`  Escuchando en:  [${HOST}]:${PORT}`);
    console.log(`  Administración: http://localhost:${PORT}/admin\n`);
    console.log('  (Para apagarlo: Ctrl + C)\n');
    if (!mailer.configurado()) console.warn('  ⚠ Correo sin configurar: ' + mailer.motivoNoConfigurado() + ' Hasta entonces no se envían códigos ni recordatorios.\n');
  });
  setTimeout(revisarRecordatorios, 30 * 1000).unref();
  setInterval(revisarRecordatorios, 10 * 60 * 1000).unref();
})();
