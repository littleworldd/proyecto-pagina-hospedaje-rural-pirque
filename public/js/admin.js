// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PORTADA = 6;
  const MAX_FOTOS = 12, MAX_MB = 15;
  const state = { gallery: [], cards: [], reviews: [], files: [], reservas: [], correos: [], mail: { ok: true, hora: 18 } };

  const ERRORES = {
    auth: 'Tu sesión expiró. Inicia sesión de nuevo.',
    credenciales: 'Usuario o contraseña incorrectos.',
    demasiados_intentos: 'Demasiados intentos fallidos. Espera 15 minutos e inténtalo de nuevo.',
    numero_invalido: 'El número no es válido. Escríbelo con código de país y sin espacios, por ejemplo 56912345678.',
    clave_corta: 'La contraseña nueva debe tener entre 8 y 72 caracteres.',
    clave_actual: 'La contraseña actual no es correcta.',
    archivo_grande: `Una de las fotos pesa más de ${MAX_MB} MB.`,
    muchos_archivos: `Puedes subir hasta ${MAX_FOTOS} fotos a la vez.`,
    sin_archivos: 'No se recibió ninguna foto válida. Usa archivos JPG, PNG o WEBP.',
    imagen_invalida: 'No se pudo leer ninguna de las imágenes. Prueba con otros archivos.',
    tarjeta_llena: 'Cada tarjeta admite hasta 8 fotos. Quita alguna antes de agregar más.',
    correo_invalido: 'El correo no es válido (debe incluir @).',
    ya_tiene_correo: 'Esa reserva ya tiene un correo.',
    nota_larga: 'La nota es demasiado larga (máximo 1000 caracteres).',
    no_existe: 'Ese elemento ya no existe. Actualiza la página.',
    sin_acceso: 'Ese correo no tiene acceso a reseñas.',
    correo_no_disponible: 'El envío de correos no está configurado todavía (mira el aviso amarillo en Reservas).',
    envio_fallido: 'No se pudo enviar el correo. Revisa los datos SMTP del archivo .env.',
    network: 'No hay conexión con el servidor. Revisa que esté encendido (npm start).',
  };
  const mensaje = (e) => ERRORES[e && e.code] || 'Algo salió mal. Inténtalo de nuevo.';

  async function api(ruta, { method = 'GET', json, body } = {}) {
    const opts = { method, credentials: 'same-origin', headers: { 'X-Requested-With': 'admin' } };
    if (json !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(json); }
    else if (body) opts.body = body;
    let r;
    try { r = await fetch(ruta, opts); } catch (e) { throw { code: 'network' }; }
    let datos = null;
    try { datos = await r.json(); } catch (e) { }
    if (r.status === 401 && ruta !== '/api/admin/login') { mostrarLogin(); throw { code: 'auth' }; }
    if (!r.ok) throw { code: (datos && datos.error) || 'servidor', datos };
    return datos;
  }

  let toastT;
  function aviso(texto, malo) {
    const t = $('#toast'); t.textContent = texto; t.classList.toggle('bad', !!malo); t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, malo ? 6000 : 3500);
  }
  function confirmar(titulo, texto, textoOk, suave) {
    return new Promise((resolve) => {
      const m = $('#confirm'); $('#cTitle').textContent = titulo; $('#cText').textContent = texto; $('#cOk').textContent = textoOk; $('#cOk').className = 'btn ' + (suave ? 'primary' : 'danger');
      m.hidden = false; $('#cNo').focus();
      const fin = (v) => { m.hidden = true; $('#cOk').onclick = $('#cNo').onclick = null; m.onclick = null; document.removeEventListener('keydown', tecla); resolve(v); };
      const tecla = (e) => { if (e.key === 'Escape') fin(false); };
      document.addEventListener('keydown', tecla);
      $('#cOk').onclick = () => fin(true); $('#cNo').onclick = () => fin(false);
      m.onclick = (e) => { if (e.target === m) fin(false); };
    });
  }

  function mostrarLogin() { $('#panel').hidden = true; $('#login').hidden = false; $('#lPass').value = ''; setTimeout(() => $('#lUser').focus(), 0); }
  async function mostrarPanel(usuario) {
    $('#login').hidden = true; $('#panel').hidden = false; $('#who').textContent = usuario;
    await cargarTodo();
    vivoIniciar();
  }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const usuario = $('#lUser').value.trim(), clave = $('#lPass').value;
    const err = $('#lErr'); err.hidden = true;
    if (!usuario || !clave) { err.textContent = 'Escribe tu usuario y tu contraseña.'; err.hidden = false; return; }
    const btn = $('#lBtn'); btn.disabled = true;
    try { const r = await api('/api/admin/login', { method: 'POST', json: { usuario, clave } }); await mostrarPanel(r.usuario); }
    catch (x) { err.textContent = mensaje(x); err.hidden = false; $('#lPass').select(); }
    finally { btn.disabled = false; }
  });

  $('#logout').addEventListener('click', async () => {
    try { await api('/api/admin/logout', { method: 'POST' }); } catch (e) { }
    mostrarLogin();
  });

  const tabs = [...document.querySelectorAll('[role=tab]')];
  let ayudaScroll = 0;
  function irA(nombre, desdeAyuda) {
    if (desdeAyuda) ayudaScroll = window.scrollY;
    $('#backHelp').hidden = !(desdeAyuda && nombre !== 'ayu');
    tabs.forEach((t) => { const on = t.dataset.tab === nombre; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#tab-' + t.dataset.tab).hidden = !on; });
  }
  // Textos azules: llevan a otra parte del panel
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a.goto'); if (!a) return;
    e.preventDefault();
    const [tab, id] = a.dataset.go.split(':');
    const desde = !$('#tab-ayu').hidden;
    if (tab === '' && id === '') { window.open('/', '_blank'); return; }
    if (tab) irA(tab, desde);
    const el = id ? document.getElementById(id) : null;
    const caja = el && el.closest('[data-sub-box]'); if (caja) verSub(caja.dataset.subBox);
    window.scrollTo(0, 0);
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ block: 'center' });
        el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2600);
      }, 30);
    }
  });
  $('#backHelp').addEventListener('click', () => { irA('ayu'); window.scrollTo(0, ayudaScroll); });
  const sinTilde = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function dibujarAyuda() {
    const q = sinTilde($('#ayuQ').value.trim());
    let html = '', total = 0;
    window.AYUDA_FAQ(hora2(state.mail.hora)).forEach((c) => {
      const its = c.items.filter((it) => !q || sinTilde(it.q + ' ' + it.a.replace(/<[^>]+>/g, ' ')).includes(q));
      if (!its.length) return; total += its.length;
      html += '<section class="faqcat"><h3>' + c.cat + '</h3><div class="faq">' +
        its.map((it) => '<details' + (q ? ' open' : '') + '><summary>' + it.q + '</summary><div class="ans">' + it.a + '</div></details>').join('') + '</div></section>';
    });
    $('#ayuList').innerHTML = html; $('#ayuEmpty').hidden = total > 0;
  }
  $('#ayuQ').addEventListener('input', dibujarAyuda);
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => irA(t.dataset.tab));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); irA(n.dataset.tab);
    });
  });

  async function cargarTodo() {
    try {
      const [g, r, c, rs, co, ms, tj] = await Promise.all([api('/api/admin/gallery'), api('/api/admin/reviews'), api('/api/config'), api('/api/admin/reservations'), api('/api/admin/emails'), api('/api/admin/mail-status'), api('/api/admin/cards')]);
      state.cards = tj;
      state.gallery = g; state.reviews = r; state.reservas = rs; state.correos = co; state.mail = ms;
      dibujarGaleria(); dibujarTarjetas(); dibujarResenas(); dibujarReservas(); dibujarCorreos(); dibujarAyuda(); vivoGuardar();
      $('#waNum').value = c.whatsapp || ''; actualizarWa();
    } catch (e) { if (e.code !== 'auth') aviso(mensaje(e), true); }
  }


  // ===== Actualización en vivo =====
  // Cada pocos segundos se pregunta al servidor si hay algo nuevo y solo se redibuja lo que cambió.
  // No se interrumpe a quien esté escribiendo ni mientras hay un cuadro de confirmación abierto.
  const vivo = { sig: {}, t: null, fallos: 0, activo: false };
  const sigDe = (o) => JSON.stringify(o);
  function vivoGuardar() { vivo.sig = { r: sigDe(state.reviews), rs: sigDe(state.reservas), co: sigDe(state.correos), ms: sigDe(state.mail) }; }
  function vivoEstado(s) { const e = $('#live'); e.dataset.s = s; $('#liveT').textContent = s === 'ok' ? 'En vivo' : 'Sin conexión, reintentando…'; }
  function vivoOcupado() {
    const a = document.activeElement;
    return !$('#confirm').hidden || !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#tab-rsv, #tab-cor'));
  }
  async function vivoTick() {
    if ($('#panel').hidden || document.hidden) return;
    try {
      const [r, rs, co, ms] = await Promise.all([api('/api/admin/reviews'), api('/api/admin/reservations'), api('/api/admin/emails'), api('/api/admin/mail-status')]);
      vivo.fallos = 0; vivoEstado('ok');
      if (vivoOcupado()) return; // se vuelve a intentar en el próximo ciclo
      const nuevas = rs.filter((x) => !state.reservas.some((y) => y.id === x.id) && x.estado === 'pendiente').length;
      const nuevasR = r.filter((x) => !state.reviews.some((y) => y.id === x.id)).length;
      const cambio = { r: sigDe(r) !== vivo.sig.r, rs: sigDe(rs) !== vivo.sig.rs, co: sigDe(co) !== vivo.sig.co, ms: sigDe(ms) !== vivo.sig.ms };
      if (cambio.r) { state.reviews = r; dibujarResenas(); }
      if (cambio.rs || cambio.co || cambio.ms) { state.reservas = rs; state.correos = co; state.mail = ms; dibujarReservas(); dibujarCorreos(); dibujarAyuda(); }
      vivoGuardar();
      if (nuevas) aviso(nuevas === 1 ? 'Llegó una nueva reserva' : 'Llegaron ' + nuevas + ' nuevas reservas');
      else if (nuevasR) aviso(nuevasR === 1 ? 'Hay una nueva reseña' : 'Hay ' + nuevasR + ' nuevas reseñas');
    } catch (e) {
      if (e && e.code === 'auth') return;
      vivo.fallos++; vivoEstado('off');
    }
  }
  function vivoCiclo() {
    clearTimeout(vivo.t);
    vivo.t = setTimeout(async () => { await vivoTick(); vivoCiclo(); }, Math.min(30000, 5000 * Math.pow(2, Math.min(vivo.fallos, 3))));
  }
  function vivoIniciar() {
    if (vivo.activo) return; vivo.activo = true; vivoCiclo();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) vivoTick(); });
    addEventListener('online', vivoTick);
  }

  // ===== Fotos: galería / tarjetas / reseñas =====
  function verSub(n) {
    document.querySelectorAll('[data-sub-box]').forEach((b) => { b.hidden = b.dataset.subBox !== n; });
    document.querySelectorAll('.subbtn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sub === n));
  }
  document.querySelectorAll('.subbtn').forEach((b) => b.addEventListener('click', () => verSub(b.dataset.sub)));

  const TARJETAS = [
    { grupo: 'Alojamientos (“Elige dónde descansar”)', items: [['c1', 'Habitación Suite'], ['c2', 'Pieza Matrimonial'], ['c3', 'Habitación Doble'], ['c4', 'Habitación Triple']] },
    { grupo: 'Experiencias y talleres', items: [['luna', 'Baño de Luna'], ['arena', 'Baño de Arena Volcánica'], ['cultura', 'Cultura y costumbres de Chile'], ['huerta', 'Hidroponía'], ['cocina', 'Cocina tradicional'], ['kine', 'Ejercicios de movimiento corporal']] },
  ];
  const MAX_TARJETA = 8;
  function dibujarTarjetas() {
    $('#tarList').innerHTML = TARJETAS.map((g) => `<h3 class="tgroup">${esc(g.grupo)}</h3>` + g.items.map(([k, nombre]) => {
      const f = state.cards.filter((x) => x.tarjeta === k);
      return `<section class="tcard" id="tar-${k}" aria-label="Fotos de ${esc(nombre)}">
        <div class="thead"><h4>${esc(nombre)}</h4>
          <button class="btn primary" type="button" data-add="${k}" ${f.length >= MAX_TARJETA ? 'disabled' : ''}>＋ Agregar foto</button></div>
        ${f.length ? `<div class="tfotos">${f.map((p, i) => `<figure class="tfoto">
          <div class="gimg"><img src="assets/exp/${esc(p.archivo)}" alt="Foto ${i + 1} de ${esc(nombre)}" loading="lazy"><span class="gnum">${i + 1}</span>${i === 0 ? '<span class="gtag">Portada</span>' : ''}</div>
          <div class="gbtns">
            <button class="btn ghost mv" type="button" data-tact="up" data-id="${p.id}" aria-label="Mover la foto ${i + 1} de ${esc(nombre)} antes" ${i === 0 ? 'disabled' : ''}>◀</button>
            <button class="btn ghost mv" type="button" data-tact="down" data-id="${p.id}" aria-label="Mover la foto ${i + 1} de ${esc(nombre)} después" ${i === f.length - 1 ? 'disabled' : ''}>▶</button>
            <button class="btn danger" type="button" data-tact="del" data-id="${p.id}" aria-label="Quitar la foto ${i + 1} de ${esc(nombre)}">Quitar</button>
          </div></figure>`).join('')}</div>` : `<p class="tvacio">Esta tarjeta no tiene fotos. En la página se ve un recuadro de color. Toca “Agregar foto” para poner una.</p>`}
      </section>`;
    }).join('')).join('');
  }
  let tarActiva = null;
  $('#tarList').addEventListener('click', async (e) => {
    const a = e.target.closest('button[data-add]');
    if (a && !a.disabled) { tarActiva = a.dataset.add; $('#tarIn').click(); return; }
    const b = e.target.closest('button[data-tact]'); if (!b || b.disabled) return;
    const id = +b.dataset.id, act = b.dataset.tact;
    try {
      if (act === 'del') {
        const ok = await confirmar('¿Quitar esta foto?', 'Dejará de verse en la tarjeta de la página. Si la subiste tú, el archivo queda guardado en la carpeta “papelera” del proyecto.', 'Quitar foto');
        if (!ok) return;
        await api('/api/admin/cards/' + id, { method: 'DELETE' }); aviso('Foto quitada');
      } else await api(`/api/admin/cards/${id}/move`, { method: 'POST', json: { dir: act } });
      state.cards = await api('/api/admin/cards'); dibujarTarjetas();
      const nueva = document.querySelector(`button[data-tact="${act}"][data-id="${id}"]`); if (nueva && !nueva.disabled) nueva.focus();
    } catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
  });
  $('#tarIn').addEventListener('change', async (e) => {
    const lista = [...e.target.files].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= MAX_MB * 1024 * 1024);
    const k = tarActiva; e.target.value = '';
    if (!k) return;
    if (!lista.length) { aviso('Elige fotos en formato JPG, PNG o WEBP de hasta ' + MAX_MB + ' MB.', true); return; }
    const caja = $('#tar-' + k); const btn = caja && caja.querySelector('[data-add]');
    if (btn) { btn.disabled = true; btn.textContent = 'Subiendo… un momento'; }
    const fd = new FormData(); lista.forEach((f) => fd.append('fotos', f));
    try {
      const r = await api('/api/admin/cards/' + k, { method: 'POST', body: fd });
      aviso(r.agregadas === 1 ? 'Foto agregada' : r.agregadas + ' fotos agregadas');
    } catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
    try { state.cards = await api('/api/admin/cards'); dibujarTarjetas(); } catch (x) { }
  });

  function dibujarFotosRes() {
    const fs = [];
    state.reviews.forEach((r) => (r.ph || []).forEach((f) => fs.push({ r, f })));
    $('#frCount').textContent = fs.length + (fs.length === 1 ? ' foto' : ' fotos');
    $('#frEmpty').hidden = fs.length > 0;
    $('#frGrid').innerHTML = fs.map(({ r, f }) => `<figure class="gcard">
      <a class="gimg" href="assets/reviews/${esc(f.f)}" target="_blank" rel="noopener" aria-label="Ver la foto grande de la reseña de ${esc(r.n)}"><img src="assets/reviews/${esc(f.t)}" alt="Foto de la reseña de ${esc(r.n)}" loading="lazy"></a>
      <div class="frcap">Reseña de <b>${esc(r.n)}</b> · ${esc(fechaCorta(r.d))}</div>
      <div class="gbtns"><button class="btn danger" type="button" data-fid="${f.id}" data-rid="${r.id}" aria-label="Quitar esta foto de la reseña de ${esc(r.n)}">Quitar foto</button></div></figure>`).join('');
  }
  $('#frGrid').addEventListener('click', async (e) => {
    const d = e.target.closest('button[data-fid]'); if (!d) return;
    const r = state.reviews.find((x) => x.id === +d.dataset.rid); if (!r) return;
    const ok = await confirmar('¿Quitar esta foto?', `La foto dejará de verse en la reseña de ${r.n}. La reseña se mantiene.`, 'Quitar foto');
    if (!ok) return;
    try { await api(`/api/admin/reviews/${r.id}/photos/${d.dataset.fid}`, { method: 'DELETE' }); state.reviews = await api('/api/admin/reviews'); dibujarResenas(); aviso('Foto quitada'); }
    catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
  });

  function dibujarGaleria() {
    const g = state.gallery;
    $('#gCount').textContent = g.length + (g.length === 1 ? ' foto' : ' fotos');
    $('#gEmpty').hidden = g.length > 0;
    let html = '';
    g.forEach((p, i) => {
      if (i === PORTADA) html += '<div class="gsep">Desde aquí solo se ven en “Ver todas las fotos”</div>';
      const principal = i < PORTADA;
      const sinOtras = principal && g.length <= PORTADA;
      html += `<figure class="gcard">
        <div class="gimg"><img src="assets/gallery/${esc(p.miniatura || p.archivo)}" alt="Foto ${i + 1} de la galería" loading="lazy">
          <span class="gnum">${i + 1}</span>${principal ? '<span class="gtag">En portada</span>' : ''}</div>
        <div class="gbtns">
          <button class="btn ${principal ? 'ghost' : 'primary'} gmain" type="button" data-act="${principal ? 'change' : 'feature'}" data-id="${p.id}" ${sinOtras ? 'disabled' : ''}>${principal ? 'Cambiar' : 'Poner en la principal'}</button>
          <button class="btn ghost mv" type="button" data-act="up" data-id="${p.id}" aria-label="Mover la foto ${i + 1} antes" ${i === 0 ? 'disabled' : ''}>◀</button>
          <button class="btn ghost mv" type="button" data-act="down" data-id="${p.id}" aria-label="Mover la foto ${i + 1} después" ${i === g.length - 1 ? 'disabled' : ''}>▶</button>
          <button class="btn danger" type="button" data-act="del" data-id="${p.id}" aria-label="Eliminar la foto ${i + 1}">Eliminar</button>
        </div></figure>`;
    });
    $('#gGrid').innerHTML = html;
  }

  function elegirFoto(titulo, texto, foto, opciones) {
    return new Promise((resolve) => {
      const m = $('#swap');
      $('#sTitle').textContent = titulo;
      $('#sText').textContent = texto;
      $('#sPrev').src = 'assets/gallery/' + (foto.miniatura || foto.archivo);
      $('#sGrid').innerHTML = opciones.map((o) => `<button type="button" class="sopt" data-id="${o.p.id}" aria-label="Lugar ${o.n}"><img src="assets/gallery/${esc(o.p.miniatura || o.p.archivo)}" alt="" loading="lazy"><span class="gnum">${o.n}</span></button>`).join('');
      m.hidden = false;
      const primera = $('#sGrid').querySelector('.sopt');
      if (primera) primera.focus();
      const fin = (v) => { m.hidden = true; $('#sNo').onclick = null; $('#sGrid').onclick = null; m.onclick = null; document.removeEventListener('keydown', tecla); resolve(v); };
      const tecla = (e) => { if (e.key === 'Escape') fin(null); };
      document.addEventListener('keydown', tecla);
      $('#sNo').onclick = () => fin(null);
      $('#sGrid').onclick = (e) => { const b = e.target.closest('.sopt'); if (b) fin(+b.dataset.id); };
      m.onclick = (e) => { if (e.target === m) fin(null); };
    });
  }

  $('#gGrid').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-act]'); if (!b || b.disabled) return;
    const id = +b.dataset.id, act = b.dataset.act;
    const g = state.gallery, pos = g.findIndex((x) => x.id === id), foto = g[pos];
    try {
      if (act === 'del') {
        const ok = await confirmar('¿Eliminar esta foto?', 'Dejará de verse en la página. El archivo no se pierde: queda guardado en la carpeta “papelera” del proyecto.', 'Eliminar foto');
        if (!ok) return;
        await api('/api/admin/gallery/' + id, { method: 'DELETE' });
        aviso('Foto eliminada');
      } else if (act === 'feature') {
        const con = await elegirFoto('¿En qué lugar de la principal la pones?', 'Toca el lugar que quieres ocupar. La foto que está ahí pasará al lugar de esta.', foto, g.slice(0, PORTADA).map((p, i) => ({ p, n: i + 1 })));
        if (con === null) return;
        await api(`/api/admin/gallery/${id}/swap`, { method: 'POST', json: { con } });
        aviso(`Foto puesta en el lugar ${g.findIndex((x) => x.id === con) + 1} de la principal`);
      } else if (act === 'change') {
        const con = await elegirFoto('¿Qué foto quieres poner en este lugar?', `Esta es la foto ${pos + 1} de la principal. Toca la foto que la reemplaza: esta pasará al lugar de la que elijas.`, foto, g.slice(PORTADA).map((p, i) => ({ p, n: PORTADA + i + 1 })));
        if (con === null) return;
        await api(`/api/admin/gallery/${id}/swap`, { method: 'POST', json: { con } });
        aviso(`Listo: la foto elegida ahora está en el lugar ${pos + 1} de la principal`);
      } else {
        await api(`/api/admin/gallery/${id}/move`, { method: 'POST', json: { dir: act } });
      }
      state.gallery = await api('/api/admin/gallery'); dibujarGaleria();
      const nueva = document.querySelector(`button[data-act="${act}"][data-id="${id}"]`);
      if (nueva && !nueva.disabled) nueva.focus();
    } catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
  });

  const urls = [];
  function dibujarCola() {
    urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    const f = state.files;
    $('#queue').hidden = !f.length;
    $('#queueList').innerHTML = f.map((file, i) => { const u = URL.createObjectURL(file); urls.push(u); return `<li><img src="${u}" alt=""><small title="${esc(file.name)}">${esc(file.name)}</small><button type="button" data-q="${i}" aria-label="Quitar ${esc(file.name)}">×</button></li>`; }).join('');
    $('#upBtn').textContent = f.length === 1 ? 'Subir 1 foto' : `Subir ${f.length} fotos`;
    $('#upMsg').textContent = '';
  }
  function agregarArchivos(lista) {
    const malos = [];
    for (const file of lista) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { malos.push(`${file.name} (formato no válido)`); continue; }
      if (file.size > MAX_MB * 1024 * 1024) { malos.push(`${file.name} (pesa más de ${MAX_MB} MB)`); continue; }
      if (state.files.length >= MAX_FOTOS) { malos.push(`${file.name} (máximo ${MAX_FOTOS} a la vez)`); continue; }
      state.files.push(file);
    }
    dibujarCola();
    if (malos.length) aviso('No se agregaron: ' + malos.join(', '), true);
  }
  $('#pick').addEventListener('click', () => $('#fileIn').click());
  $('#fileIn').addEventListener('change', (e) => { agregarArchivos([...e.target.files]); e.target.value = ''; });
  $('#queueList').addEventListener('click', (e) => { const b = e.target.closest('button[data-q]'); if (!b) return; state.files.splice(+b.dataset.q, 1); dibujarCola(); });
  $('#upClear').addEventListener('click', () => { state.files = []; dibujarCola(); });
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => agregarArchivos([...e.dataTransfer.files]));

  $('#upBtn').addEventListener('click', async () => {
    if (!state.files.length) return;
    const btn = $('#upBtn'); btn.disabled = true; $('#upMsg').textContent = 'Subiendo… puede tardar unos segundos.';
    const fd = new FormData(); state.files.forEach((f) => fd.append('fotos', f));
    try {
      const r = await api('/api/admin/gallery', { method: 'POST', body: fd });
      aviso((r.agregadas === 1 ? 'Foto agregada' : `${r.agregadas} fotos agregadas`) + (r.fallidas.length ? `. No se pudieron leer: ${r.fallidas.join(', ')}` : ''), r.fallidas.length > 0);
      state.files = []; dibujarCola();
      state.gallery = await api('/api/admin/gallery'); dibujarGaleria();
    } catch (x) { $('#upMsg').textContent = ''; if (x.code !== 'auth') aviso(mensaje(x), true); }
    finally { btn.disabled = false; }
  });

  let paises = null;
  try { paises = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) { }
  const nombrePais = (cc) => { try { return (paises && paises.of(cc)) || cc; } catch (e) { return cc; } };
  const fechaCorta = (d) => { try { return new Date(d).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } };
  const IDIOMAS = { es: 'Español', en: 'Inglés', pt: 'Portugués' };

  function dibujarResenas() {
    const r = state.reviews;
    $('#rCount').textContent = r.length + (r.length === 1 ? ' reseña' : ' reseñas');
    $('#rEmpty').hidden = r.length > 0;
    dibujarFotosRes();
    $('#rList').innerHTML = r.map((x) => `<li class="ritem">
      <img class="flag" src="https://flagcdn.com/w80/${esc(String(x.cc).toLowerCase())}.png" alt="">
      <div>
        <div class="rhead"><b>${esc(x.n)}</b><span class="stars" aria-label="${x.s} de 5 estrellas">${'★'.repeat(x.s)}${'☆'.repeat(5 - x.s)}</span></div>
        <div class="rmeta">${esc(nombrePais(x.cc))} · ${esc(IDIOMAS[x.l] || x.l)} · ${esc(fechaCorta(x.d))}</div>
        <div class="rmail">${x.correo ? 'Correo: <b>' + esc(x.correo) + '</b>' : '<i>Sin correo (reseña antigua)</i>'}</div>
        <p class="rtext">${esc(x.t)}</p>
        ${(x.ph && x.ph.length) ? `<ul class="rphl">${x.ph.map((f) => `<li><a href="assets/reviews/${esc(f.f)}" target="_blank" rel="noopener"><img src="assets/reviews/${esc(f.t)}" alt="Foto de la reseña de ${esc(x.n)}" loading="lazy"></a><button type="button" class="rphdel" data-rid="${x.id}" data-fid="${f.id}" aria-label="Quitar esta foto de la reseña de ${esc(x.n)}">×</button></li>`).join('')}</ul>` : ''}
      </div>
      <button class="btn danger" type="button" data-id="${x.id}" aria-label="Eliminar la reseña de ${esc(x.n)}">Eliminar</button></li>`).join('');
  }
  $('#rList').addEventListener('click', async (e) => {
    const d = e.target.closest('button[data-fid]');
    if (d) {
      const r = state.reviews.find((x) => x.id === +d.dataset.rid); if (!r) return;
      const ok = await confirmar('¿Quitar esta foto?', `La foto dejará de verse en la reseña de ${r.n}. La reseña se mantiene.`, 'Quitar foto');
      if (!ok) return;
      try { await api(`/api/admin/reviews/${r.id}/photos/${d.dataset.fid}`, { method: 'DELETE' }); state.reviews = await api('/api/admin/reviews'); dibujarResenas(); aviso('Foto quitada'); }
      catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
      return;
    }
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const r = state.reviews.find((x) => x.id === +b.dataset.id); if (!r) return;
    const ok = await confirmar('¿Eliminar esta reseña?', `La reseña de ${r.n} dejará de verse en la página, junto con sus fotos. Esta acción no se puede deshacer.`, 'Eliminar reseña');
    if (!ok) return;
    try {
      await api('/api/admin/reviews/' + r.id, { method: 'DELETE' });
      state.reviews = await api('/api/admin/reviews'); dibujarResenas(); dibujarCorreos(); aviso('Reseña eliminada');
    } catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
  });

  // ---------- Reservas ----------
  const dia = (iso) => { try { return new Date(iso + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return iso; } };
  const noches = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
  const fechaHora = (d) => { try { return new Date(d).toLocaleString('es-CL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const hora2 = (h) => String(h).padStart(2, '0') + ':00';

  function tarjetaReserva(x) {
    const conf = x.estado === 'confirmada';
    const n = noches(x.llegada, x.salida);
    let estado = '';
    if (conf) {
      if (!x.correo) estado = '⚠️ Esta reserva no tiene correo, así que no puede dejar reseñas ni recibir el recordatorio. Agrega un correo más abajo para darle acceso.';
      else if (x.recordatorio_enviado) estado = `✉️ Correo de reseña enviado el ${esc(fechaHora(x.recordatorio_enviado))}.`;
      else if (!x.acceso) estado = '⚠️ Este correo no tiene acceso a reseñas, así que no se enviará el recordatorio.';
      else estado = `✉️ El ${esc(dia(x.salida))} a las ${hora2(state.mail.hora)} (hora de Chile) se le enviará el correo para dejar su reseña.`;
    }
    return `<li class="rcard ${conf ? 'conf' : 'pend'}" data-rid="${x.id}">
      <div class="rtop"><div class="rtitle"><b>${esc(x.cabana)}</b><span class="badge ${conf ? 'ok' : 'wait'}">${conf ? 'Confirmada' : 'Pendiente'}</span>${conf && x.acceso ? '<span class="badge acc">Puede reseñar</span>' : ''}</div><span class="rmeta">Solicitada el ${esc(fechaHora(x.creada_en))}</span></div>
      <dl class="rdl">
        <div class="wide"><dt>Habitación elegida</dt><dd>${esc(x.cabana)}</dd></div>
        <div><dt>Llegada</dt><dd>${esc(dia(x.llegada))}</dd></div>
        <div><dt>Salida</dt><dd>${esc(dia(x.salida))} <small>(${n} ${n === 1 ? 'noche' : 'noches'})</small></dd></div>
        <div><dt>Huéspedes</dt><dd>${esc(x.huespedes)}</dd></div>
        <div><dt>Comidas</dt><dd>Desayuno incluido · Almuerzo: ${x.almuerzo ? 'sí' : 'no'} · Cena: ${x.cena ? 'sí' : 'no'}</dd></div>
        <div class="wide"><dt>Correo</dt><dd>${x.correo ? `<a href="mailto:${esc(x.correo)}">${esc(x.correo)}</a>` : `<span class="nomail">Sin correo (el huésped no quiso dejarlo)</span>
          <div class="addmail-row"><input type="email" maxlength="120" data-email="${x.id}" placeholder="correo@ejemplo.com" autocomplete="off" aria-label="Correo para esta reserva">
          <button class="btn ${conf ? 'primary' : 'ghost'}" type="button" data-ra="email" data-id="${x.id}">${conf ? 'Agregar correo y dar acceso' : 'Agregar correo'}</button></div>
          <small class="hint">${conf ? 'Al agregarlo, podrá dejar reseñas y recibirá el recordatorio.' : 'Al confirmar la reserva, ese correo podrá dejar reseñas.'}</small>`}</dd></div>
      </dl>
      ${estado ? `<p class="rstatus">${estado}</p>` : ''}
      <label class="notelab">Nota (solo la ves tú): cambios o detalles de esta reserva
        <textarea rows="2" maxlength="1000" data-nota="${x.id}" placeholder="Ej.: llegan más tarde, piden cuna, cambiaron una fecha…">${esc(x.nota)}</textarea></label>
      <div class="row">
        <button class="btn ghost" type="button" data-ra="nota" data-id="${x.id}">Guardar nota</button>
        ${conf ? `<button class="btn ghost" type="button" data-ra="remind" data-id="${x.id}" ${x.acceso ? '' : 'disabled'}>Enviar recordatorio ahora</button>` : `<button class="btn primary" type="button" data-ra="confirm" data-id="${x.id}">Confirmar reserva</button>`}
        <button class="btn danger" type="button" data-ra="del" data-id="${x.id}">Eliminar</button>
      </div></li>`;
  }

  function dibujarReservas() {
    // conserva lo que se esté escribiendo en las notas mientras se redibuja
    const borrador = {};
    document.querySelectorAll('#tab-rsv textarea[data-nota]').forEach((t) => { const r = state.reservas.find((x) => x.id === +t.dataset.nota); if (r && t.value !== r.nota) borrador[t.dataset.nota] = t.value; });
    const borradorMail = {};
    document.querySelectorAll('#tab-rsv input[data-email]').forEach((t) => { if (t.value) borradorMail[t.dataset.email] = t.value; });
    const pend = state.reservas.filter((x) => x.estado === 'pendiente'), conf = state.reservas.filter((x) => x.estado !== 'pendiente');
    $('#rsvPend').innerHTML = pend.map(tarjetaReserva).join('');
    $('#rsvConf').innerHTML = conf.map(tarjetaReserva).join('');
    Object.keys(borrador).forEach((id) => { const t = document.querySelector(`textarea[data-nota="${id}"]`); if (t) t.value = borrador[id]; });
    Object.keys(borradorMail).forEach((id) => { const t = document.querySelector(`input[data-email="${id}"]`); if (t) t.value = borradorMail[id]; });
    $('#rsvPCount').textContent = pend.length + (pend.length === 1 ? ' solicitud' : ' solicitudes');
    $('#rsvCCount').textContent = conf.length + (conf.length === 1 ? ' reserva' : ' reservas');
    $('#rsvPEmpty').hidden = pend.length > 0; $('#rsvCEmpty').hidden = conf.length > 0;
    const pill = $('#rsvPill'); pill.hidden = !pend.length; pill.textContent = pend.length;
    const w = $('#mailWarn');
    w.hidden = !!state.mail.ok;
    if (!state.mail.ok) w.textContent = '⚠️ El envío de correos todavía no está configurado, así que no se pueden enviar códigos de verificación ni recordatorios. ' + (state.mail.motivo || '') + ' Mira la guía de instalación para dejarlo listo.';
  }

  async function recargarReservas() {
    [state.reservas, state.correos] = await Promise.all([api('/api/admin/reservations'), api('/api/admin/emails')]);
    dibujarReservas(); dibujarCorreos();
  }

  async function accionReserva(e) {
    const b = e.target.closest('button[data-ra]'); if (!b || b.disabled) return;
    const id = +b.dataset.id, act = b.dataset.ra, x = state.reservas.find((r) => r.id === id); if (!x) return;
    try {
      if (act === 'nota') {
        const t = document.querySelector(`textarea[data-nota="${id}"]`);
        const r = await api(`/api/admin/reservations/${id}/note`, { method: 'PUT', json: { nota: t.value } });
        x.nota = r.nota; aviso('Nota guardada');
        return;
      }
      if (act === 'email') {
        const inp = document.querySelector(`input[data-email="${id}"]`);
        const correo = inp.value.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) { aviso(ERRORES.correo_invalido, true); inp.focus(); return; }
        const conf = x.estado === 'confirmada';
        const ok = await confirmar(conf ? '¿Dar acceso a reseñas?' : '¿Agregar este correo?',
          conf ? `¿Seguro que quieres agregar el correo "${correo}" a esta reserva y darle acceso para hacer reseñas?` : `¿Agregar el correo "${correo}" a esta reserva? Cuando confirmes la reserva, ese correo podrá hacer reseñas.`,
          conf ? 'Sí, dar acceso' : 'Agregar correo', true);
        if (!ok) return;
        await api(`/api/admin/reservations/${id}/email`, { method: 'PUT', json: { correo, acceso: conf } });
        aviso(conf ? 'Correo agregado. ' + correo + ' ya puede hacer reseñas.' : 'Correo agregado a la reserva');
      } else if (act === 'confirm') {
        const ok = await confirmar('¿Confirmar esta reserva?', x.correo ? `Se marcará como confirmada y se le dará acceso para hacer reseñas a "${x.correo}". El ${dia(x.salida)} a las ${hora2(state.mail.hora)} recibirá un correo recordándole que puede dejar su reseña (es opcional).` : 'Se marcará como confirmada. Como esta reserva no tiene correo, todavía no podrá dejar reseñas: puedes agregarle un correo después, desde esta misma tarjeta.', x.correo ? 'Confirmar y dar acceso' : 'Confirmar reserva', true);
        if (!ok) return;
        await api(`/api/admin/reservations/${id}/confirm`, { method: 'POST' });
        aviso(x.correo ? 'Reserva confirmada. ' + x.correo + ' ya puede hacer reseñas.' : 'Reserva confirmada');
      } else if (act === 'remind') {
        const ok = await confirmar('¿Enviar el correo ahora?', `Se enviará a "${x.correo}" un correo invitándolo a dejar su reseña${x.recordatorio_enviado ? ' (ya se le había enviado antes)' : ''}.`, 'Enviar correo', true);
        if (!ok) return;
        await api(`/api/admin/reservations/${id}/remind`, { method: 'POST' });
        aviso('Correo enviado a ' + x.correo);
      } else if (act === 'del') {
        const ok = await confirmar('¿Eliminar esta reserva?', `Se borrará la solicitud ${x.correo ? 'de "' + x.correo + '"' : 'sin correo'} (${x.cabana}, ${dia(x.llegada)}). No se puede deshacer.${x.correo ? ' El acceso a reseñas de ese correo no cambia.' : ''}`, 'Eliminar reserva');
        if (!ok) return;
        await api(`/api/admin/reservations/${id}`, { method: 'DELETE' });
        aviso('Reserva eliminada');
      }
      await recargarReservas();
    } catch (err) { if (err.code !== 'auth') aviso(mensaje(err), true); }
  }
  $('#rsvPend').addEventListener('click', accionReserva);
  $('#rsvConf').addEventListener('click', accionReserva);

  // ---------- Correos ----------
  function dibujarCorreos() {
    const c = state.correos;
    $('#cCount').textContent = c.length + (c.length === 1 ? ' correo' : ' correos');
    $('#cEmpty').hidden = c.length > 0;
    $('#cList').innerHTML = c.map((x) => `<li class="rcard mailrow">
      <div class="rtop"><div class="rtitle"><b>${esc(x.correo)}</b><span class="badge ${x.acceso ? 'ok' : 'off'}">${x.acceso ? 'Con acceso' : 'Sin acceso'}</span></div></div>
      <div class="rmeta">${x.reservas} ${x.reservas === 1 ? 'reserva' : 'reservas'} (${x.confirmadas} ${x.confirmadas === 1 ? 'confirmada' : 'confirmadas'}) · ${x.resenas} ${x.resenas === 1 ? 'reseña' : 'reseñas'} · Registrado el ${esc(fechaCorta(x.creado_en))}${x.acceso && x.acceso_desde ? ' · Acceso desde el ' + esc(fechaCorta(x.acceso_desde)) : ''}</div>
      <div class="row">
        ${x.acceso ? `<button class="btn ghost" type="button" data-ca="revoke" data-id="${x.id}">Quitar acceso</button>` : `<button class="btn primary" type="button" data-ca="grant" data-id="${x.id}">Dar acceso a reseñas</button>`}
        <button class="btn danger" type="button" data-ca="del" data-id="${x.id}">Eliminar</button>
      </div></li>`).join('');
  }
  $('#cList').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-ca]'); if (!b) return;
    const id = +b.dataset.id, act = b.dataset.ca, x = state.correos.find((c) => c.id === id); if (!x) return;
    try {
      if (act === 'grant') {
        const ok = await confirmar('¿Dar acceso a reseñas?', `¿Seguro que quieres darle acceso para hacer reseñas a "${x.correo}"?`, 'Sí, dar acceso', true);
        if (!ok) return;
        await api(`/api/admin/emails/${id}/access`, { method: 'POST', json: { acceso: true } }); aviso('Acceso otorgado a ' + x.correo);
      } else if (act === 'revoke') {
        const ok = await confirmar('¿Quitar el acceso?', `¿Seguro que quieres quitarle a "${x.correo}" el acceso para hacer reseñas? Ya no podrá publicar y no recibirá el recordatorio.`, 'Sí, quitar acceso');
        if (!ok) return;
        await api(`/api/admin/emails/${id}/access`, { method: 'POST', json: { acceso: false } }); aviso('Acceso quitado a ' + x.correo);
      } else {
        const ok = await confirmar('¿Eliminar este correo?', `Se borrará "${x.correo}" y también sus solicitudes de reserva. Sus reseñas ya publicadas no se borran. No se puede deshacer.`, 'Eliminar correo');
        if (!ok) return;
        await api(`/api/admin/emails/${id}`, { method: 'DELETE' }); aviso('Correo eliminado');
      }
      await recargarReservas();
    } catch (err) { if (err.code !== 'auth') aviso(mensaje(err), true); }
  });
  $('#mailForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const correo = $('#mailNew').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) { aviso(ERRORES.correo_invalido, true); return; }
    const ok = await confirmar('¿Dar acceso a reseñas?', `¿Seguro que quieres darle acceso para hacer reseñas a "${correo}"?`, 'Sí, dar acceso', true);
    if (!ok) return;
    try { await api('/api/admin/emails', { method: 'POST', json: { correo } }); $('#mailNew').value = ''; aviso('Acceso otorgado a ' + correo); await recargarReservas(); }
    catch (err) { if (err.code !== 'auth') aviso(mensaje(err), true); }
  });

  const soloDigitos = (v) => v.replace(/[\s+\-().]/g, '');
  function actualizarWa() {
    const n = soloDigitos($('#waNum').value);
    const ok = /^[1-9]\d{7,14}$/.test(n);
    $('#waShow').textContent = ok ? `Los visitantes llegarán a wa.me/${n}` : (n ? 'Todavía no es un número válido.' : '');
    const a = $('#waTest'); a.href = ok ? `https://wa.me/${n}` : '#'; a.setAttribute('aria-disabled', ok ? 'false' : 'true'); a.style.pointerEvents = ok ? '' : 'none'; a.style.opacity = ok ? '' : '.45';
  }
  $('#waNum').addEventListener('input', actualizarWa);
  $('#waForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const n = soloDigitos($('#waNum').value);
    if (!/^[1-9]\d{7,14}$/.test(n)) { aviso(ERRORES.numero_invalido, true); return; }
    const btn = $('#waSave'); btn.disabled = true;
    try { const r = await api('/api/admin/config', { method: 'PUT', json: { whatsapp: n } }); $('#waNum').value = r.whatsapp; actualizarWa(); aviso('Número guardado'); }
    catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
    finally { btn.disabled = false; }
  });

  $('#pwForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const actual = $('#pwCur').value, nueva = $('#pwNew').value, otra = $('#pwNew2').value;
    if (!actual) { aviso('Escribe tu contraseña actual.', true); return; }
    if (nueva.length < 8 || nueva.length > 72) { aviso(ERRORES.clave_corta, true); return; }
    if (nueva !== otra) { aviso('Las contraseñas nuevas no coinciden.', true); return; }
    const btn = $('#pwSave'); btn.disabled = true;
    try { await api('/api/admin/password', { method: 'PUT', json: { actual, nueva } }); e.target.reset(); aviso('Contraseña cambiada'); }
    catch (x) { if (x.code !== 'auth') aviso(mensaje(x), true); }
    finally { btn.disabled = false; }
  });

  (async () => {
    try { const r = await api('/api/admin/me'); await mostrarPanel(r.usuario); }
    catch (e) { mostrarLogin(); if (e.code === 'network') { const er = $('#lErr'); er.textContent = mensaje(e); er.hidden = false; } }
  })();
})();
