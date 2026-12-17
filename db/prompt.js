// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
const readline = require('readline');
const { Writable } = require('stream');

function preguntar(texto, { oculto = false } = {}) {
  return new Promise((resolve) => {
    const salida = new Writable({
      write(chunk, enc, cb) { if (!this.silenciada) process.stdout.write(chunk, enc); cb(); },
    });
    const rl = readline.createInterface({ input: process.stdin, output: salida, terminal: true });
    process.stdout.write(texto);
    salida.silenciada = oculto;
    rl.question('', (resp) => {
      salida.silenciada = false;
      rl.close();
      if (oculto) process.stdout.write('\n');
      resolve(resp);
    });
  });
}

module.exports = { preguntar };
