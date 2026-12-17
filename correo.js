// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
// Envío de correos (códigos de verificación y recordatorio de reseña).
// Si falta nodemailer o la configuración SMTP, el sitio sigue funcionando: solo no se envían correos.
let nodemailer = null;
try { nodemailer = require('nodemailer'); } catch (e) { /* se avisa más abajo */ }

let transporte = null;

function configurado() {
  return !!(nodemailer && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function motivoNoConfigurado() {
  if (!nodemailer) return 'Falta instalar nodemailer (ejecuta: npm install).';
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return 'Faltan SMTP_HOST, SMTP_USER o SMTP_PASS en el archivo .env.';
  return null;
}

function obtener() {
  if (transporte) return transporte;
  const puerto = Number(process.env.SMTP_PORT || 587);
  const seguro = process.env.SMTP_SECURE ? String(process.env.SMTP_SECURE).toLowerCase() === 'true' : puerto === 465;
  transporte = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: puerto,
    secure: seguro,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
  return transporte;
}

async function enviar({ para, asunto, texto, html }) {
  if (!configurado()) throw new Error('correo_no_configurado');
  const de = process.env.MAIL_FROM || `Hospedaje Rural Pirque <${process.env.SMTP_USER}>`;
  await obtener().sendMail({ from: de, to: para, subject: asunto, text: texto, html });
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Plantilla visual sencilla, con los colores de la página.
function plantilla({ titulo, parrafos, boton, pie }) {
  const ps = parrafos.map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#3A2E22">${p}</p>`).join('');
  const bt = boton
    ? `<p style="margin:22px 0"><a href="${esc(boton.url)}" style="display:inline-block;background:#A8522A;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:99px">${esc(boton.texto)}</a></p>`
    : '';
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#F6F1E4">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F6F1E4"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#ffffff;border:1px solid #D6D0C8;border-radius:18px">
<tr><td style="padding:28px 28px 8px;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:bold;color:#A8522A">${esc(titulo)}</td></tr>
<tr><td style="padding:8px 28px 24px;font-family:Arial,Helvetica,sans-serif">${ps}${bt}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #D6D0C8;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#7A7536">${pie}</td></tr>
</table></td></tr></table></body></html>`;
}

const TXT = {
  es: {
    codeSubject: (c) => `Tu código para dejar una reseña: ${c}`,
    codeTitle: 'Tu código de verificación',
    codeP1: 'Usa este código para confirmar tu correo y dejar tu reseña en Hospedaje Rural Pirque:',
    codeP2: 'Dura 10 minutos. Si tú no lo pediste, puedes ignorar este mensaje con tranquilidad.',
    foot: 'Hospedaje Rural Pirque · Región Metropolitana, Chile',
    thxSubject: 'Gracias por hospedarte con nosotros 🌿',
    thxTitle: '¡Gracias por tu visita! 🌿',
    thx: (url) => [
      '¡Hola! 😊',
      'Esperamos que hayas descansado y disfrutado tu estadía en Hospedaje Rural Pirque. Fue un gusto recibirte.',
      'Si te nace y tienes un ratito, nos encantaría saber cómo te fue. Ya puedes dejar una reseña en nuestra página, con fotos si quieres compartirlas. Es totalmente opcional y no hay apuro: puedes hacerlo cuando te acomode.',
      'Para dejarla, te pediremos este mismo correo y te enviaremos un código de verificación.',
    ],
    btn: 'Dejar mi reseña (opcional)',
    bye: 'Con cariño, el equipo de Hospedaje Rural Pirque 🏡',
    link: 'Enlace directo:',
  },
  en: {
    codeSubject: (c) => `Your code to leave a review: ${c}`,
    codeTitle: 'Your verification code',
    codeP1: 'Use this code to confirm your email and leave your review for Hospedaje Rural Pirque:',
    codeP2: "It lasts 10 minutes. If you didn't ask for it, you can safely ignore this message.",
    foot: 'Hospedaje Rural Pirque · Metropolitan Region, Chile',
    thxSubject: 'Thank you for staying with us 🌿',
    thxTitle: 'Thank you for your visit! 🌿',
    thx: (url) => [
      'Hello! 😊',
      'We hope you rested well and enjoyed your stay at Hospedaje Rural Pirque. It was a pleasure to host you.',
      "If you feel like it and have a moment, we'd love to hear how it went. You can now leave a review on our website, with photos if you'd like to share them. It's completely optional and there's no rush: do it whenever suits you.",
      "To leave it, we'll ask for this same email address and send you a verification code.",
    ],
    btn: 'Leave my review (optional)',
    bye: 'Warmly, the Hospedaje Rural Pirque team 🏡',
    link: 'Direct link:',
  },
  pt: {
    codeSubject: (c) => `Seu código para deixar uma avaliação: ${c}`,
    codeTitle: 'Seu código de verificação',
    codeP1: 'Use este código para confirmar seu e-mail e deixar sua avaliação do Hospedaje Rural Pirque:',
    codeP2: 'Ele vale por 10 minutos. Se você não o pediu, pode ignorar esta mensagem tranquilamente.',
    foot: 'Hospedaje Rural Pirque · Região Metropolitana, Chile',
    thxSubject: 'Obrigado por se hospedar conosco 🌿',
    thxTitle: 'Obrigado pela sua visita! 🌿',
    thx: (url) => [
      'Olá! 😊',
      'Esperamos que você tenha descansado e aproveitado a estadia no Hospedaje Rural Pirque. Foi um prazer receber você.',
      'Se você quiser e tiver um tempinho, adoraríamos saber como foi. Agora você já pode deixar uma avaliação no nosso site, com fotos se quiser compartilhá-las. É totalmente opcional e sem pressa: faça quando for melhor para você.',
      'Para deixá-la, vamos pedir este mesmo e-mail e enviar um código de verificação.',
    ],
    btn: 'Deixar minha avaliação (opcional)',
    bye: 'Com carinho, a equipe do Hospedaje Rural Pirque 🏡',
    link: 'Link direto:',
  },
};
const tx = (l) => TXT[l] || TXT.es;

async function enviarCodigo(para, codigo, idioma) {
  const t = tx(idioma);
  const grande = `<span style="display:inline-block;font-size:32px;letter-spacing:8px;font-weight:bold;color:#A8522A;background:#F6F1E4;border-radius:12px;padding:10px 18px">${esc(codigo)}</span>`;
  await enviar({
    para,
    asunto: t.codeSubject(codigo),
    texto: `${t.codeP1}\n\n${codigo}\n\n${t.codeP2}\n\n${t.foot}`,
    html: plantilla({ titulo: t.codeTitle, parrafos: [esc(t.codeP1), grande, esc(t.codeP2)], pie: esc(t.foot) }),
  });
}

async function enviarRecordatorio(para, urlResenas, idioma) {
  const t = tx(idioma);
  const ps = t.thx(urlResenas);
  await enviar({
    para,
    asunto: t.thxSubject,
    texto: `${ps.join('\n\n')}\n\n${t.link} ${urlResenas}\n\n${t.bye}`,
    html: plantilla({
      titulo: t.thxTitle,
      parrafos: [...ps.map(esc), esc(t.bye)],
      boton: { url: urlResenas, texto: t.btn },
      pie: esc(t.foot),
    }),
  });
}

module.exports = { configurado, motivoNoConfigurado, enviarCodigo, enviarRecordatorio };
