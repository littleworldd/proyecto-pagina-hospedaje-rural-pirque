// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
const fs = require('fs');
const path = require('path');
function usaUrl() { return !!process.env.DATABASE_URL; }
const RAIZ = path.join(__dirname, '..');
const ENV_RUTA = path.join(RAIZ, '.env');
require('dotenv').config({ path: ENV_RUTA });

function ssl() {
  return String(process.env.DB_SSL || '').toLowerCase() === 'true' ? { rejectUnauthorized: false } : undefined;
}

function nombreBD() {
  return process.env.DB_NAME || 'hospedaje_pirque';
}

function config(bd) {
  if (process.env.DATABASE_URL && !bd) {
    return { connectionString: process.env.DATABASE_URL, ssl: ssl() };
  }
  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    database: bd || nombreBD(),
    ssl: ssl(),
  };
}

function verificarConfig() {
  if (usaUrl()) return null;
  if (!fs.existsSync(ENV_RUTA)) {
    const parecido = ['.env.txt', '.env.example', '.env.example.txt'].find((n) => fs.existsSync(path.join(RAIZ, n)) && n !== '.env.example');
    return `No encuentro el archivo ".env" en la carpeta del proyecto:\n    ${RAIZ}\n` +
      (parecido ? `  Existe un archivo llamado "${parecido}": hay que renombrarlo a ".env" (sin nada después).\n` : '') +
      '  Crea un archivo llamado exactamente .env junto a package.json (mira el paso "Crear tu archivo de configuración" del tutorial).';
  }
  const clave = process.env.DB_PASSWORD;
  if (typeof clave !== 'string') {
    return 'El archivo .env existe, pero no tiene la línea DB_PASSWORD=...\n' +
      '  Revisa que esté escrita exactamente así (sin espacios antes ni después del signo =, y sin # al comienzo) y que hayas guardado el archivo con Ctrl + S.';
  }
  if (clave === '' || clave === 'pon_aqui_tu_contrasena') {
    return 'En el archivo .env todavía no pusiste tu contraseña de PostgreSQL.\n' +
      '  Cambia la línea DB_PASSWORD=... por la contraseña que elegiste al instalar PostgreSQL y guarda con Ctrl + S.';
  }
  return null;
}

module.exports = { config, nombreBD, verificarConfig, usaUrl };
