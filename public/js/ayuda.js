// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
// Contenido de la pestaña "Ayuda". Los textos azules (L) llevan directo a esa parte del panel.
window.AYUDA_FAQ = function (hora) {
  const L = (go, t) => '<a href="#" class="goto" data-go="' + go + '">' + t + '</a>';
  const b = (t) => '<b>' + t + '</b>';
  return [
    { cat: 'Para empezar', items: [
      { q: '¿Para qué sirve cada pestaña de arriba?', a:
        '<p>Arriba hay una fila de botones. Cada uno abre una parte distinta:</p><ul>' +
        '<li>' + L('rsv', 'Reservas') + ': aquí llegan las personas que quieren hospedarse. Ahí las confirmas.</li>' +
        '<li>' + L('res', 'Reseñas') + ': los comentarios que dejan los huéspedes. Puedes borrar los que no quieras.</li>' +
        '<li>' + L('cor', 'Correos') + ': la lista de correos que tienen permiso para dejar reseñas.</li>' +
        '<li>' + L('gal', 'Fotos') + ': todas las fotos de la página (galería, tarjetas de alojamientos y experiencias, y fotos de reseñas). Puedes subir, ordenar y quitar.</li>' +
        '<li>' + L('con', 'Contacto') + ': el número de WhatsApp al que llegan las reservas.</li>' +
        '<li>' + L('cta', 'Mi cuenta') + ': para cambiar tu contraseña.</li></ul>' +
        '<p>Toca cualquiera de los textos azules y te llevo directo ahí. Después aparece un botón “← Volver a la Ayuda” para regresar.</p>' },
      { q: '¿Cómo entro y cómo salgo del panel?', a:
        '<p>Para entrar, escribe tu usuario y contraseña y toca el botón ' + b('Entrar') + '. Para salir, toca ' + L(':logout', 'Cerrar sesión') + ' (arriba a la derecha).</p>' +
        '<p>Si te olvidas de cerrar sesión no pasa nada: el panel se cierra solo después de unas 8 horas. Si te equivocas 5 veces seguidas con la contraseña, el sistema te hace esperar 15 minutos antes de intentar de nuevo; es una protección, no un desperfecto.</p>' },
      { q: '¿Cómo cambio mi contraseña?', a:
        '<p>Ve a ' + L('cta:pwForm', 'Mi cuenta') + '. Escribe tu contraseña actual, luego la nueva (dos veces) y toca ' + b('Cambiar contraseña') + '.</p>' +
        '<p>Elige una que puedas recordar y que no sea fácil de adivinar (no uses fechas de cumpleaños ni “1234”). Anótala en un lugar seguro.</p>' },
      { q: 'Olvidé mi contraseña, ¿qué hago?', a:
        '<p>Desde la pantalla no se puede recuperar. Pídele a la persona que instaló la página que la restablezca (ella ejecuta el comando ' + b('npm run admin') + ' en el servidor). Dile que olvidaste la contraseña del panel y listo.</p>' },
      { q: '¿Puedo usar el panel desde el celular?', a:
        '<p>Sí. Funciona igual en celular, tablet o computador. En el celular las pestañas se pueden deslizar hacia el lado si no caben todas.</p>' },
      { q: '¿Tengo que recargar la página para ver reservas nuevas?', a:
        '<p>No. El panel se actualiza solo cada pocos segundos. Arriba a la derecha ves el aviso verde <b>“En vivo”</b>. Cuando llega una reserva o una reseña nueva, aparece un mensaje abajo y la tarjeta se agrega sola.</p>' +
        '<p>Si ves el aviso rojo <b>“Sin conexión, reintentando…”</b>, revisa tu internet; en cuanto vuelva, se pone al día solo. Mientras estés escribiendo una nota o un correo, el panel espera a que termines para no interrumpirte.</p>' },
      { q: '¿Cómo veo cómo está quedando la página para los visitantes?', a:
        '<p>Toca ' + L(':', 'Ver la página') + ' (arriba, bajo el título “Panel de administración”). Se abre en otra pestaña, así no pierdes el panel.</p>' }
    ] },
    { cat: 'Reservas', items: [
      { q: '¿Cómo llegan las reservas y qué significa “pendiente”?', a:
        '<p>Cuando un visitante toca “Reservar por WhatsApp” en la página, se le abre WhatsApp con un mensaje listo para enviarte, y al mismo tiempo la solicitud queda anotada en ' + L('rsv:lhPend', 'Reservas → Pendientes') + '.</p>' +
        '<p>“Pendiente” significa que todavía <b>tú no has confirmado</b> que esa reserva es real. Es normal que aparezcan reservas que luego no se concretan.</p>' +
        '<p>El número rojo que ves en la pestaña ' + L('rsv', 'Reservas') + ' es la cantidad de reservas pendientes por revisar.</p>' },
      { q: '¿Cómo confirmo una reserva?', a:
        '<p>Cuando hables con el huésped por WhatsApp y acuerden todo, entra a ' + L('rsv:lhPend', 'Reservas') + ', busca su tarjeta y toca ' + b('Confirmar reserva') + '. Te saldrá un recuadro para estar segura; toca el botón verde para aceptar.</p>' +
        '<p>La tarjeta pasa a ' + L('rsv:lhConf', 'Confirmadas') + '. Si el huésped dejó su correo, además queda con permiso para dejar una reseña.</p>' },
      { q: '¿Qué pasa si no confirmo una reserva?', a:
        '<p>Nada malo: queda en Pendientes. Pero ese huésped <b>no recibirá el correo de agradecimiento</b> ni podrá dejar reseña, porque eso solo se activa con reservas confirmadas.</p>' },
      { q: '¿Para qué sirven las notas de una reserva?', a:
        '<p>Son apuntes tuyos (por ejemplo “llega con una mascota” o “pagó la mitad”). Solo tú las ves; los huéspedes no.</p>' +
        '<p>Escribe en el cuadro de la tarjeta y <b>luego toca ' + b('Guardar nota') + '</b>. Si no lo tocas, la nota no se guarda.</p>' },
      { q: 'Una reserva dice “Sin correo”, ¿cómo le agrego uno?', a:
        '<p>Es normal: poner el correo es opcional para el huésped. Para agregarlo, ve a ' + L('rsv:lhPend', 'Reservas') + ', busca la tarjeta que dice “Sin correo”, escribe el correo en el cuadro y toca ' + b('Agregar correo') + ' (o ' + b('Agregar correo y dar acceso') + ' si ya está confirmada).</p>' +
        '<p>Revisa bien que esté escrito sin errores (por ejemplo, que tenga la @ y el “.com”). Pregúntale el correo por WhatsApp si no lo tienes.</p>' },
      { q: '¿Qué pasa si el huésped cambia la fecha o cancela?', a:
        '<p>El panel <b>no permite cambiar las fechas</b> de una reserva. Lo más simple es: si cancela, toca ' + b('Eliminar') + ' en su tarjeta; si cambia de fecha, elimina la reserva y pídele que haga una nueva desde la página (o avísale a quien administra la página).</p>' +
        '<p>Importante: si no la eliminas, el correo de agradecimiento se enviará igual el día de salida que figure en la tarjeta. Si no quieres que se envíe, ve a ' + L('cor', 'Correos') + ' y toca ' + b('Quitar acceso') + ' a ese correo; más adelante puedes volver a darle acceso.</p>' },
      { q: '¿Cómo elimino una reserva?', a:
        '<p>En la tarjeta de la reserva, toca ' + b('Eliminar') + ' y acepta el aviso. Ojo: <b>no se puede recuperar</b>. Úsalo para pruebas, reservas repetidas o canceladas.</p>' }
    ] },
    { cat: 'Correos y permiso para reseñas', items: [
      { q: '¿Cómo agrego un correo?', a:
        '<p>Hay dos formas:</p><ol>' +
        '<li><b>Desde una reserva:</b> en ' + L('rsv:lhPend', 'Reservas') + ', en la tarjeta “Sin correo”, escribe el correo y toca ' + b('Agregar correo') + '.</li>' +
        '<li><b>Desde la lista de correos:</b> ve a ' + L('cor:mailForm', 'Correos') + ', escribe el correo en el cuadro de arriba y toca ' + b('Agregar y dar acceso') + '. Te pedirá confirmar.</li></ol>' +
        '<p>Un correo agregado a mano en Correos le da permiso para reseñar, pero <b>no recibe el correo automático</b> de agradecimiento (ese solo sale para reservas confirmadas). Esa persona igual puede entrar a la página y pedir su código.</p>' },
      { q: '¿Qué significa “Con acceso” y “Sin acceso”?', a:
        '<p>“Con acceso” quiere decir que ese correo <b>puede dejar reseñas</b>. “Sin acceso”, que no. Lo ves en ' + L('cor:lhCor', 'Correos registrados') + '.</p>' },
      { q: '¿Cómo doy o quito el permiso para reseñar?', a:
        '<p>En ' + L('cor:lhCor', 'Correos') + ', cada correo tiene un botón: ' + b('Dar acceso a reseñas') + ' o ' + b('Quitar acceso') + '. Siempre te pedirá confirmar antes de hacer el cambio.</p>' +
        '<p>Puedes cambiarlo cuantas veces quieras. Quitar el acceso no borra reseñas que ya se publicaron.</p>' },
      { q: '¿Cómo elimino un correo de la lista?', a:
        '<p>En ' + L('cor:lhCor', 'Correos') + ' toca ' + b('Eliminar') + ' junto al correo y confirma. Se borran también las reservas ligadas a ese correo; las reseñas ya publicadas se mantienen.</p>' },
      { q: '¿Los correos de los huéspedes se ven en la página pública?', a:
        '<p>No. Los correos solo los ves tú aquí en el panel. Los visitantes de la página nunca los ven.</p>' }
    ] },
    { cat: 'Correo de agradecimiento (reseñas)', items: [
      { q: '¿Cuándo y cómo se envía el correo que invita a dejar reseña?', a:
        '<p>Es automático. El <b>día de salida</b> del huésped, a las ' + hora + ' (hora de Chile), se le envía un correo, <b>una sola vez</b>, invitándolo a dejar su reseña con un enlace directo. Es opcional para el huésped.</p>' +
        '<p>Para que salga, la reserva debe estar ' + L('rsv:lhConf', 'confirmada') + ', tener un correo y tener acceso a reseñas. Si el sistema estuvo apagado ese día, lo envía al volver (hasta 3 días después).</p>' },
      { q: '¿Puedo enviar el correo antes o volver a enviarlo?', a:
        '<p>Sí. En ' + L('rsv:lhConf', 'Reservas → Confirmadas') + ', toca ' + b('Enviar recordatorio ahora') + ' en la tarjeta y confirma. Sirve si el huésped dice que no le llegó.</p>' },
      { q: 'El huésped dice que no le llegó el correo, ¿qué hago?', a:
        '<ol><li>Pídele que mire en <b>Spam</b> o <b>Correo no deseado</b>.</li>' +
        '<li>Revisa en ' + L('rsv', 'Reservas') + ' que su correo esté bien escrito. Si tiene un error, agrégale el correcto (ver “¿Cómo agrego un correo?”).</li>' +
        '<li>Toca ' + b('Enviar recordatorio ahora') + ' para reenviarlo.</li></ol>' },
      { q: 'Un huésped no puede dejar su reseña, ¿qué reviso?', a:
        '<ul><li>Que su correo esté en ' + L('cor:lhCor', 'Correos') + ' y diga “Con acceso”.</li>' +
        '<li>Que escriba <b>exactamente el mismo correo</b> en la página.</li>' +
        '<li>Que ingrese el código de 6 números que le llega al correo (dura 10 minutos; puede pedir otro cada 1 minuto).</li>' +
        '<li>Que hayan pasado 5 minutos desde su última reseña (la página se lo avisa).</li></ul>' },
      { q: 'Me aparece un aviso amarillo de “correo no configurado”', a:
        '<p>Significa que el sistema todavía no puede enviar correos (ni códigos ni agradecimientos). No es algo que puedas arreglar desde aquí: avísale a la persona que instaló la página. Mientras tanto, todo lo demás funciona. El aviso aparece arriba en ' + L('rsv:mailWarn', 'Reservas') + '.</p>' }
    ] },
    { cat: 'Reseñas', items: [
      { q: '¿Cuándo se publica una reseña?', a:
        '<p>Inmediatamente, apenas el huésped la envía. No necesitas aprobarla. Las ves todas en ' + L('res', 'Reseñas') + ', junto al correo de quien la escribió.</p>' },
      { q: '¿Cómo borro una reseña o una foto de una reseña?', a:
        '<p>En ' + L('res:lhRes', 'Reseñas') + ' toca ' + b('Eliminar') + ' en la reseña completa, o la ✕ pequeña sobre una foto para borrar solo esa foto. Siempre te preguntará antes de borrar.</p>' +
        '<p>Las fotos borradas se guardan en la carpeta “papelera” del servidor por si fuera necesario recuperarlas; para eso pide ayuda a quien administra la página.</p>' },
      { q: '¿Puedo editar o responder una reseña?', a:
        '<p>No, el panel solo permite verlas y borrarlas. Una persona puede dejar varias reseñas, con 5 minutos de espera entre una y otra, y hasta 3 fotos por reseña.</p>' }
    ] },
    { cat: 'Fotos de la galería (las fotos grandes)', items: [
      { q: '¿Cómo subo fotos nuevas?', a:
        '<ol><li>Ve a ' + L('gal:drop', 'Fotos → Galería') + '.</li><li>Toca ' + b('Elegir fotos') + ' y selecciona una o varias (hasta 12 a la vez).</li>' +
        '<li>Revisa que se vean abajo y toca ' + b('Subir fotos') + '.</li></ol>' +
        '<p>Formatos: JPG, PNG o WEBP, de hasta 15 MB cada una. Si te equivocaste al elegir, toca ' + b('Quitar todas') + ' y empieza de nuevo. Las fotos nuevas aparecen al comienzo.</p>' },
      { q: '¿Cómo cambio el orden de las fotos o la foto principal?', a:
        '<p>En ' + L('gal:lhGal', 'Fotos en la galería') + ' cada foto tiene flechas ◀ ▶ para moverla, y el botón ' + b('Poner en la principal') + ' para dejarla de primera. Las primeras 6 fotos son las que se ven de portada en la página.</p>' },
      { q: '¿Cómo reemplazo o elimino una foto?', a:
        '<p>En ' + L('gal:lhGal', 'Fotos en la galería') + ' toca ' + b('Cambiar') + ' para poner otra en su lugar, o ' + b('Eliminar') + ' para quitarla. Las eliminadas van a la carpeta “papelera” del servidor.</p>' },
      { q: 'No me deja subir una foto, ¿por qué?', a:
        '<p>Lo más común: pesa más de 15 MB, o es de formato HEIC (el de algunos iPhone). Prueba sacando la foto en formato JPG, o enviándola por WhatsApp a ti misma y descargándola (WhatsApp la convierte a JPG).</p>' }
    ] },
    { cat: 'Fotos de las tarjetas (alojamientos, experiencias y talleres)', items: [
      { q: '¿Cómo cambio la foto de una experiencia, por ejemplo el Baño de Luna?', a:
        '<ol><li>Ve a ' + L('gal', 'Fotos') + ' y toca el botón grande ' + b('Tarjetas') + '.</li>' +
        '<li>Busca la tarjeta que quieres cambiar (por ejemplo ' + L('gal:tar-luna', 'Baño de Luna') + ').</li>' +
        '<li>Toca ' + b('＋ Agregar foto') + ' y elige la foto nueva en tu celular o computador. Se sube sola.</li>' +
        '<li>Para que la nueva sea la <b>portada</b> (la que se ve primero), toca las flechas ◀ ▶ hasta dejarla en el lugar 1. Si ya no quieres la foto antigua, toca ' + b('Quitar') + ' en ella.</li></ol>' +
        '<p>Los cambios se ven en la página al recargarla.</p>' },
      { q: '¿Cómo pongo más de una foto en la misma tarjeta?', a:
        '<p>Igual que arriba: toca ' + b('＋ Agregar foto') + ' las veces que quieras (hasta <b>8 fotos</b> por tarjeta). Cuando una tarjeta tiene 2 o más fotos, en la página aparecen unos <b>puntitos y flechas</b>, y las fotos también pasan solas cada 5 segundos. En el celular se pueden deslizar con el dedo.</p>' +
        '<p>Un ejemplo es el ' + L('gal:tar-arena', 'Baño de Arena Volcánica') + ', que ya viene con dos fotos.</p>' },
      { q: '¿Cómo cambio las fotos de la Suite y de las habitaciones?', a:
        '<p>Las tarjetas de alojamiento ya tienen su foto. Para cambiarlas o agregar más, ve a ' + L('gal', 'Fotos') + ' → ' + b('Tarjetas') + ', baja hasta ' + b('Alojamientos') + ' y busca la ' + L('gal:tar-c1', 'Habitación Suite') + ', la ' + L('gal:tar-c2', 'Pieza Matrimonial') + ', la ' + L('gal:tar-c3', 'Habitación Doble') + ' o la ' + L('gal:tar-c4', 'Habitación Triple') + '. Toca ' + b('＋ Agregar foto') + ' para sumar una, o ' + b('Quitar') + ' para sacar la anterior.</p>' },
      { q: '¿Cómo cambio cuál foto se ve primero en una tarjeta?', a:
        '<p>La foto marcada con la etiqueta ' + b('Portada') + ' es la primera. Para cambiarla, mueve otra foto al lugar 1 con las flechas ◀ ▶ que tiene debajo.</p>' },
      { q: 'Quité una foto de una tarjeta, ¿se perdió para siempre?', a:
        '<p>Si la habías subido tú desde el panel, el archivo se guarda en la carpeta “papelera” del proyecto, así que se puede recuperar pidiéndole ayuda a la persona que instaló la página. Las fotos originales de la página no se borran del servidor, solo dejan de mostrarse.</p>' },
      { q: 'Subí una foto pero no la veo en la página', a:
        '<p>Prueba esto, en orden:</p><ol><li>Recarga la página de los visitantes (en el computador, ' + b('Ctrl + F5') + '; en el celular, cierra y vuelve a abrir el navegador).</li>' +
        '<li>Revisa en ' + L('gal', 'Fotos') + ' → ' + b('Tarjetas') + ' que la foto aparezca en la tarjeta correcta.</li>' +
        '<li>Si tiene varias fotos, la nueva puede estar al final: pasa a la siguiente con la flecha ›.</li></ol>' },
      { q: 'Me sale “Cada tarjeta admite hasta 8 fotos”', a:
        '<p>Esa tarjeta ya está llena. Toca ' + b('Quitar') + ' en alguna foto que no necesites y luego agrega la nueva.</p>' },
      { q: '¿Cómo veo o quito las fotos que suben los huéspedes en sus reseñas?', a:
        '<p>Ve a ' + L('gal', 'Fotos') + ' y toca el botón grande ' + b('Reseñas') + '. Ahí aparecen todas juntas, con el nombre de quien la subió. Toca la foto para verla en grande, o ' + b('Quitar foto') + ' para sacarla (la reseña con su comentario se mantiene).</p>' +
        '<p>También puedes hacerlo desde ' + L('res', 'Reseñas') + ', en cada comentario.</p>' }
    ] },
    { cat: 'Contacto', items: [
      { q: '¿Cómo cambio el número de WhatsApp de las reservas?', a:
        '<p>Ve a ' + L('con:waForm', 'Contacto') + '. Escribe el número con <b>56 al inicio y luego los 9 dígitos</b>, todo junto, sin “+” ni espacios (ejemplo: 56912345678). Toca ' + b('Probar en WhatsApp') + ' para comprobar que abre el chat correcto y, si está bien, toca ' + b('Guardar número') + '.</p>' }
    ] },
    { cat: 'Si algo sale mal', items: [
      { q: 'Hice un cambio y no lo veo en la página', a:
        '<p>Cierra la pestaña de la página y ábrela de nuevo, o en el computador presiona <b>Ctrl + F5</b>. A veces el navegador guarda una copia antigua.</p>' },
      { q: 'Me sale “Tu sesión expiró” o “No hay conexión con el servidor”', a:
        '<p>“Sesión expiró”: vuelve a entrar con tu usuario y contraseña. “Sin conexión”: revisa tu internet y recarga la página. Si sigue, avisa a quien administra la página.</p>' },
      { q: '¿Puedo recuperar algo que borré?', a:
        '<p>Las reservas, correos y reseñas borradas no se pueden recuperar desde el panel. Las fotos se guardan en la carpeta “papelera” del servidor, y quien administra la página puede devolverlas. Por eso el panel siempre te pide confirmar antes de borrar.</p>' },
      { q: '¿A quién le pido ayuda si no resuelvo algo?', a:
        '<p>A la persona que instaló la página. Le sirve mucho que le mandes una captura de pantalla de lo que ves (en el celular: botón de encendido + bajar volumen a la vez) y que le cuentes qué querías hacer.</p>' }
    ] }
  ];
};
