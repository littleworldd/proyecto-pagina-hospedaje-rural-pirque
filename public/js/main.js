// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
let WHATSAPP = "56932755654";
const CABINS = [
  {id:"c1", es:"Habitación Suite", en:"Suite Room", pt:"Suíte", icon:"🏡", priv:true,
   bath:{"es": "Baño privado", "en": "Private bathroom", "pt": "Banheiro privativo"},
   det:{es:["Cama de 2 plazas para 2 personas", "Cama para un huésped extra, con valor adicional", "Aire acondicionado", "Estacionamiento dentro del recinto", "Áreas de uso común al aire libre: patios y jardines", "Wifi en todo el recinto"],
        en:["Double bed for 2 guests", "Bed for 1 extra guest, at an additional cost", "Air conditioning", "Parking inside the property", "Outdoor common areas: patios and gardens", "Wifi throughout the property"],
        pt:["Cama de casal para 2 pessoas", "Cama para 1 hóspede extra, com valor adicional", "Ar-condicionado", "Estacionamento dentro do local", "Áreas comuns ao ar livre: pátios e jardins", "Wi-Fi em todo o local"]}},
  {id:"c2", es:"Pieza Matrimonial", en:"Double-Bed Room", pt:"Quarto de Casal", icon:"🌿", priv:false,
   bath:{"es": "Baño Compartido en Pasillo", "en": "Shared Bathroom in Hallway", "pt": "Banheiro Compartilhado no Corredor"},
   det:{es:["Cama de 2 plazas para 2 personas", "Aire acondicionado", "Estacionamiento dentro del recinto", "Áreas de uso común al aire libre: patios y jardines", "Wifi en todo el recinto"],
        en:["Double bed for 2 guests", "Air conditioning", "Parking inside the property", "Outdoor common areas: patios and gardens", "Wifi throughout the property"],
        pt:["Cama de casal para 2 pessoas", "Ar-condicionado", "Estacionamento dentro do local", "Áreas comuns ao ar livre: pátios e jardins", "Wi-Fi em todo o local"]}},
  {id:"c3", es:"Habitación Doble", en:"Double Room", pt:"Quarto Duplo", icon:"🌻", priv:false,
   bath:{"es": "Baño Compartido en Pasillo", "en": "Shared Bathroom in Hallway", "pt": "Banheiro Compartilhado no Corredor"},
   det:{es:["Habitación para 2 personas", "Aire acondicionado", "Estacionamiento gratis dentro del recinto", "Áreas de uso común al aire libre: patios y jardines", "Wifi en todo el recinto"],
        en:["Room for 2 guests", "Air conditioning", "Free parking inside the property", "Outdoor common areas: patios and gardens", "Wifi throughout the property"],
        pt:["Quarto para 2 pessoas", "Ar-condicionado", "Estacionamento gratuito dentro do local", "Áreas comuns ao ar livre: pátios e jardins", "Wi-Fi em todo o local"]}},
  {id:"c4", es:"Habitación Triple", en:"Triple Room", pt:"Quarto Triplo", icon:"🌳", priv:false,
   bath:{"es": "Baño Compartido en Pasillo", "en": "Shared Bathroom in Hallway", "pt": "Banheiro Compartilhado no Corredor"},
   det:{es:["Habitación para 3 personas", "Aire acondicionado", "Estacionamiento gratis dentro del recinto", "Áreas de uso común al aire libre: patios y jardines", "Wifi en todo el recinto"],
        en:["Room for 3 guests", "Air conditioning", "Free parking inside the property", "Outdoor common areas: patios and gardens", "Wifi throughout the property"],
        pt:["Quarto para 3 pessoas", "Ar-condicionado", "Estacionamento gratuito dentro do local", "Áreas comuns ao ar livre: pátios e jardins", "Wi-Fi em todo o local"]}}
];
// Fotos de cada tarjeta. Las gestiona la dueña desde el panel (pestaña Fotos); estas son las de respaldo.
const EXP_DEF = {luna:["luna.jpg"], arena:["arena.jpg","arena2.jpg"], cultura:["cultura.jpg"], huerta:["huerta.jpg"], cocina:["cocina.jpg"], kine:["kine.jpg"], c1:["hab-suite.jpg"], c2:["hab-matrimonial.jpg"], c3:["hab-doble.jpg"], c4:["hab-triple.jpg"]};
let CARDS = null;
const cardFotos = k => k ? ((CARDS || EXP_DEF)[k] || []) : [];
const SL_NEXT = {es:"Foto siguiente", en:"Next photo", pt:"Próxima foto"}, SL_PREV = {es:"Foto anterior", en:"Previous photo", pt:"Foto anterior"}, SL_GO = {es:"Ir a la foto", en:"Go to photo", pt:"Ir para a foto"};
function picHTML(k, alt, vacio){
  const f = cardFotos(k);
  if(!f.length) return `<div class="pic" aria-hidden="true">${vacio}</div>`;
  const imgs = f.map((n, i) => `<img src="assets/exp/${n}" alt="${i === 0 ? alt : ""}" loading="lazy" draggable="false" onerror="this.remove()">`).join("");
  if(f.length < 2) return `<div class="pic pimg"${alt ? "" : ' aria-hidden="true"'}>${imgs}</div>`;
  return `<div class="pic pimg carr" role="group" aria-label="${alt}"><div class="slides" tabindex="0">${imgs}</div>
    <button type="button" class="sarr sprev" aria-label="${SL_PREV[lang]}">‹</button><button type="button" class="sarr snext" aria-label="${SL_NEXT[lang]}">›</button>
    <div class="sdots">${f.map((_, i) => `<button type="button" data-i="${i}" aria-label="${SL_GO[lang]} ${i + 1}"></button>`).join("")}</div></div>`;
}
const slideIdx = el => Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
function slideTo(el, i, suave = true){
  const n = el.children.length; i = (i + n) % n;
  if(suave) el.scrollTo({left: i * el.clientWidth, behavior: "smooth"}); else el.scrollLeft = i * el.clientWidth;
}
function slideDots(el){
  const i = slideIdx(el);
  el.parentNode.querySelectorAll(".sdots button").forEach((d, k) => d.classList.toggle("on", k === i));
}
function initSlides(){
  document.querySelectorAll(".carr").forEach(c => {
    const sl = c.querySelector(".slides");
    slideDots(sl);
    sl.addEventListener("scroll", () => slideDots(sl), {passive:true});
    c.addEventListener("click", e => {
      const b = e.target.closest("button"); if(!b) return;
      if(b.classList.contains("sprev")) slideTo(sl, slideIdx(sl) - 1);
      else if(b.classList.contains("snext")) slideTo(sl, slideIdx(sl) + 1);
      else if(b.dataset.i != null) slideTo(sl, +b.dataset.i);
    });
    sl.addEventListener("keydown", e => {
      if(e.key === "ArrowRight"){ e.preventDefault(); slideTo(sl, slideIdx(sl) + 1); }
      if(e.key === "ArrowLeft"){ e.preventDefault(); slideTo(sl, slideIdx(sl) - 1); }
    });
    ["pointerenter", "focusin", "touchstart"].forEach(ev => c.addEventListener(ev, () => { c.dataset.pausa = "1"; }, {passive:true}));
    ["pointerleave", "focusout"].forEach(ev => c.addEventListener(ev, () => { c.dataset.pausa = ""; }));
    c.addEventListener("touchend", () => { setTimeout(() => { c.dataset.pausa = ""; }, 6000); }, {passive:true});
  });
}
// Pasa sola a la foto siguiente cada pocos segundos (solo si la tarjeta se ve y nadie la está tocando).
setInterval(() => {
  if(matchMedia("(prefers-reduced-motion:reduce)").matches || document.hidden) return;
  document.querySelectorAll(".carr").forEach(c => {
    if(c.dataset.pausa) return;
    const r = c.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight) return;
    const sl = c.querySelector(".slides"); slideTo(sl, slideIdx(sl) + 1);
  });
}, 5000);
const REVIEWS = [];
const T = {
es:{nav1:"Alojamientos",nav2:"Experiencia",nav3:"Talleres",nav4:"Reseñas",nav5:"Cerca de ti",
 h1:"Un descanso en el campo, a minutos del centro",sub:"Un rincón de paz en Pirque, con la calidez de un hogar. Wifi incluido para su comodidad.",
 fin:"Llegada",fout:"Salida",fg:"Huéspedes",check:"Ver alojamientos",incl:"Desayuno incluido. Agrega:",mealNote:"Almuerzo y cena tienen un costo adicional; el valor puede consultarse por WhatsApp.",lunch:"Almuerzo",dinner:"Cena",
 cabT:"Elige dónde descansar",cabS:"Todos incluyen desayuno y wifi en todo el recinto. Almuerzo y cena se agregan con costo adicional.",
 book:"Reservar por WhatsApp",night:"por noche",upto:"Hasta {n} personas",
 expT:"Pensado para el descanso",
 feats:[["nature","Naturaleza y calma","Relajación natural, lejos del ruido y cerca de todo."],["wifi","Wifi disponible","Wifi en todo el recinto. Una pausa de lo cotidiano, sin perder la conexión."],["breakfast","Desayuno incluido","Siempre disponible. Almuerzo y cena, con costo adicional."],["home","Como en casa","Atención personal y cercana, atenta a las necesidades de cada huésped."]],
 talT:"Talleres para aprender",talS:"Actividades abiertas a todos los huéspedes.",
 talls:[["Cultura y costumbres de Chile","Un recorrido por las tradiciones, la historia y las costumbres de Chile. Una actividad para todos.","cultura.jpg"],["Hidroponía","Conozca la hidroponía: una forma de cultivar plantas sin tierra, usando agua enriquecida con nutrientes. Un taller que se realiza dentro del hospedaje.","huerta.jpg"],["Cocina tradicional","Preparación de recetas chilenas junto a nuestro equipo.","cocina.jpg"],
 ["Ejercicios de movimiento corporal","Ejercicios para trabajar el cuerpo y recuperar su sistema de movimiento, inspirados en la kinesiología. Una actividad recreativa para tomar conciencia del cuerpo y soltar tensiones; no corresponde a una sesión de atención profesional.","kine.jpg"]],
 nearT:"Todo lo necesario, cerca del hospedaje",near:["Bancos","Cajeros automáticos","Supermercados","Cesfam","Farmacias","Restaurantes"],
 mapT:"Dónde encontrarnos",mapS:"Estamos en Pirque, Región Metropolitana. Así se llega a Hospedaje Rural Pirque.",
 revT:"Lo que dicen nuestros huéspedes",rvForm:"Dejar una reseña",rvCheck:"Revisa tu reseña",rvCheckS:"Así se verá publicada. Conviene revisar que todo esté bien escrito.",rvEdit:"Volver a editar",rvPost:"Publicar",rvWait:"Podrás publicar otra reseña en {t}.",rvName:"Tu nombre",rvCountry:"País",rvPick:"Elige un país",rvStars:"Calificación",rvText:"Tu opinión",rvSend:"Revisar reseña",rvThanks:"¡Gracias! Tu reseña ya está publicada.",foot:"Hospedaje Rural Pirque, Región Metropolitana, Chile",wa:"Contáctenos por WhatsApp",maps:"Ver en Google Maps",
 need:"Para reservar, se requieren fechas de llegada y salida válidas.",
 msg:"Hola, quiero reservar en Hospedaje Rural Pirque.\nAlojamiento: {c}\nLlegada: {i}\nSalida: {o}\nHuéspedes: {g}\nAlmuerzo: {l}\nCena: {d}",yes:"Sí",no:"No",photo:"Foto",chT:"Hospedaje Rural Pirque",chSub:"Respondemos por WhatsApp",chHi:"Buen día. Puede escribir aquí su consulta y se la responderemos por WhatsApp.",chPh:"Escriba su consulta…",chSend:"Enviar",chOpen:"Abrir chat de WhatsApp",chClose:"Cerrar",navBook:"Reservar"},
en:{nav1:"Stays",nav2:"Experience",nav3:"Workshops",nav4:"Reviews",nav5:"Nearby",
 h1:"Rest in the countryside, minutes from downtown",sub:"A peaceful corner of Pirque where we treat you like family. Wifi included, in case you need it.",
 fin:"Check-in",fout:"Check-out",fg:"Guests",check:"See stays",incl:"Breakfast included. Add:",mealNote:"Lunch and dinner have an extra cost. Ask for the price on WhatsApp.",lunch:"Lunch",dinner:"Dinner",
 cabT:"Choose where to rest",cabS:"All stays include breakfast and wifi throughout the property. Lunch and dinner are available for an extra fee.",
 book:"Book via WhatsApp",night:"per night",upto:"Up to {n} guests",
 expT:"Designed for your rest",
 feats:[["nature","Nature and calm","Natural relaxation, away from the noise and close to everything."],["wifi","Wifi available","Wifi throughout the property. Unplug from your routine without losing touch."],["breakfast","Breakfast included","Always ready for you. Lunch and dinner for an extra fee."],["home","Feel at home","We care for your needs with warmth and personal attention."]],
 talT:"Workshops to learn",talS:"Activities open to all guests.",
 talls:[["Chilean culture and customs","Discover Chile's traditions, history and customs. An activity for everyone.","cultura.jpg"],["Hydroponics","Discover hydroponics: a way of growing plants without soil, using water enriched with nutrients. A workshop held within the lodge.","huerta.jpg"],["Traditional cooking","Cook Chilean recipes with us.","cocina.jpg"],
 ["Body movement exercises","Exercises to work on the body and restore your movement system, inspired by kinesiology. A recreational activity to build body awareness and release tension; it is not a professional treatment session.","kine.jpg"]],
 nearT:"Everything you need nearby",near:["Banks","ATMs","Supermarkets","Health center","Pharmacies","Restaurants"],
 mapT:"Where to find us",mapS:"We are in Pirque, Metropolitan Region. This is how to reach Hospedaje Rural Pirque.",
 revT:"What our guests say",rvForm:"Leave a review",rvCheck:"Check your review",rvCheckS:"This is how it will look once posted. Make sure everything is written correctly.",rvEdit:"Back to editing",rvPost:"Post",rvWait:"You can post another review in {t}.",rvName:"Your name",rvCountry:"Country",rvPick:"Select a country",rvStars:"Rating",rvText:"Your review",rvSend:"Review and post",rvThanks:"Thank you! Your review has been posted.",foot:"Hospedaje Rural Pirque, Metropolitan Region, Chile",wa:"Message us on WhatsApp",maps:"View on Google Maps",
 need:"Enter valid check-in and check-out dates to book.",
 msg:"Hello, I would like to book at Hospedaje Rural Pirque.\nStay: {c}\nCheck-in: {i}\nCheck-out: {o}\nGuests: {g}\nLunch: {l}\nDinner: {d}",yes:"Yes",no:"No",photo:"Photo",chT:"Hospedaje Rural Pirque",chSub:"We reply on WhatsApp",chHi:"Hi! 👋 Do you have any questions? Write them here and we will reply on WhatsApp.",chPh:"Type your question…",chSend:"Send",chOpen:"Open WhatsApp chat",chClose:"Close",navBook:"Book now"},
pt:{nav1:"Hospedagens",nav2:"Experiência",nav3:"Oficinas",nav4:"Avaliações",nav5:"Por perto",
 h1:"Descanse no campo, a minutos do centro",sub:"Um cantinho de paz em Pirque onde recebemos você como em casa. Wi-Fi incluído, caso precise.",
 fin:"Chegada",fout:"Saída",fg:"Hóspedes",check:"Ver hospedagens",incl:"Café da manhã incluído. Adicione:",mealNote:"Almoço e jantar têm custo adicional. Pergunte o valor pelo WhatsApp.",lunch:"Almoço",dinner:"Jantar",
 cabT:"Escolha onde descansar",cabS:"Todas incluem café da manhã e Wi-Fi em todo o local. Almoço e jantar têm custo adicional.",
 book:"Reservar pelo WhatsApp",night:"por noite",upto:"Até {n} pessoas",
 expT:"Pensado para o seu descanso",
 feats:[["nature","Natureza e calma","Relaxamento natural, longe do barulho e perto de tudo."],["wifi","Wi-Fi disponível","Wi-Fi em todo o local. Desconecte da rotina sem ficar sem contato."],["breakfast","Café da manhã incluído","Sempre disponível para você. Almoço e jantar com custo adicional."],["home","Como em casa","Cuidamos das suas necessidades com carinho e atenção pessoal."]],
 talT:"Oficinas para aprender",talS:"Atividades abertas a todos os hóspedes.",
 talls:[["Cultura e costumes do Chile","Descubra as tradições, a história e os costumes do Chile. Uma atividade para todos.","cultura.jpg"],["Hidroponia","Conheça a hidroponia: uma forma de cultivar plantas sem terra, usando água enriquecida com nutrientes. Uma oficina realizada dentro da hospedagem.","huerta.jpg"],["Cozinha tradicional","Prepare receitas chilenas com a gente.","cocina.jpg"],
 ["Exercícios de movimento corporal","Exercícios para trabalhar o corpo e recuperar o seu sistema de movimento, inspirados na cinesiologia. Uma atividade recreativa para ganhar consciência corporal e soltar tensões; não corresponde a uma sessão de atendimento profissional.","kine.jpg"]],
 nearT:"Tudo o que você precisa por perto",near:["Bancos","Caixas eletrônicos","Supermercados","Posto de saúde","Farmácias","Restaurantes"],
 mapT:"Onde nos encontrar",mapS:"Estamos em Pirque, Região Metropolitana. Veja como chegar ao Hospedaje Rural Pirque.",
 revT:"O que dizem nossos hóspedes",rvForm:"Deixe sua avaliação",rvCheck:"Revise sua avaliação",rvCheckS:"Assim ela ficará publicada. Confira se está tudo bem escrito.",rvEdit:"Voltar a editar",rvPost:"Publicar",rvWait:"Você poderá publicar outra avaliação em {t}.",rvName:"Seu nome",rvCountry:"País",rvPick:"Escolha um país",rvStars:"Nota",rvText:"Sua opinião",rvSend:"Revisar avaliação",rvThanks:"Obrigado! Sua avaliação foi publicada.",foot:"Hospedaje Rural Pirque, Região Metropolitana, Chile",wa:"Fale conosco pelo WhatsApp",maps:"Ver no Google Maps",
 need:"Informe datas de chegada e saída válidas para reservar.",
 msg:"Olá, quero reservar no Hospedaje Rural Pirque.\nHospedagem: {c}\nChegada: {i}\nSaída: {o}\nHóspedes: {g}\nAlmoço: {l}\nJantar: {d}",yes:"Sim",no:"Não",photo:"Foto",chT:"Hospedaje Rural Pirque",chSub:"Respondemos pelo WhatsApp",chHi:"Olá! 👋 Tem alguma dúvida? Escreva aqui e responderemos pelo WhatsApp.",chPh:"Escreva sua dúvida…",chSend:"Enviar",chOpen:"Abrir chat do WhatsApp",chClose:"Fechar",navBook:"Reservar"}
};

const GAL_FALLBACK = [
 {f:"p01.jpg",t:"t/p01.jpg",w:640,h:480,r:-2.5},
 {f:"p07.jpg",t:"t/p07.jpg",w:640,h:480,r:2},
 {f:"p03.jpg",t:"t/p03.jpg",w:480,h:640,r:-1.5,p:"50% 68%"},
 {f:"p11.jpg",t:"t/p11.jpg",w:480,h:640,r:2.8,p:"50% 27%"},
 {f:"p06.jpg",t:"t/p06.jpg",w:640,h:430,r:-2},
 {f:"p02.jpg",t:"t/p02.jpg",w:640,h:362,r:1.6}
];
let GAL = [];
let REV = [];
let remoteReady = false;
const galPrev = () => Math.min(6, GAL.length);
[["p05",640,640],["p04",480,640],["p13",640,640],["p09",480,640],["p10",640,640],["p08",640,362],["p15",640,640],["p14",640,640],
 ["p16",640,640],["p17",640,480],["p12",338,600],["p18",640,640]]
 .forEach(([n, w, h], i) => GAL_FALLBACK.push({f:n + ".jpg", t:"t/" + n + ".jpg", w, h, r:[-2.2,1.8,-1.4,2.4,-2.6,1.2,-1.8,2.2,-1,2.6,-2.4,1.6][i % 12]}));
[["q01",480,640],["q05",480,640],["q06",480,640],["q07",480,640],["q08",480,640],["q09",480,640],["q10",640,480],
 ["q11",640,480],["q12",640,480],["q13",640,480],["q14",480,640],["q15",480,640],["q16",480,640],["q17",480,640],["q18",480,640],["q19",640,480]]
 .forEach(([n, w, h], i) => GAL_FALLBACK.push({f:n + ".jpg", t:"t/" + n + ".jpg", w, h, r:[1.9,-2.3,2.6,-1.6,2.1,-2.7,1.4,-1.9,2.5,-1.2][i % 10]}));
[["g1",900,471,-2.5],["g2",340,310,2]]
 .forEach(([n, w, h, r], i) => GAL_FALLBACK.push({f:n + ".jpg", w, h, r, ci:i}));
const X = {
es:{all:"Ver las {n} fotos",allT:"Galería de imágenes",allN:"{n} fotos",alt:"Foto {i} de {n}",vSite:"Visitar página oficial",exTag:"Exclusivo · Reserva previa",navG:"Galería",galT:"Conozca el rincón que lo espera",galS:"Toque una foto para verla en grande.",open:"Ver foto",close:"Cerrar",prev:"Anterior",next:"Siguiente",
 cap:["Fachada","La entrada","Techos y eucaliptos","El jardín","El patio","Árboles de otoño"],
 bestT:"Lo mejor de Pirque",vTag:"Imperdible en el valle",vName:"Viña Concha y Toro",vTxt:"Fundada en 1883 por Don Melchor de Concha y Toro, es una de las viñas más famosas de Chile y nació aquí mismo, en Pirque. Incluye un recorrido por sus jardines patrimoniales, la casona y las bodegas históricas, y cierra con una degustación de sus vinos. Los tours se hacen con reserva previa.",vAddr:"Av. Virginia Subercaseaux 210, Pirque",vQ:"Viña Concha y Toro, Pirque",
 f4:["home","Privado y exclusivo","Un servicio privado y exclusivo: la estadía se vive con tranquilidad, intimidad y atención personal."],
 talT:"Experiencias y talleres",talS:"Propuestas propias de Hospedaje Rural Pirque y actividades para los huéspedes.",
 talls:[["Baño de Luna","Un espacio para detenerse, renovarse y soltar bajo la Luna Llena. Combina elementos de la naturaleza con una mirada energética inspirada en la física cuántica, para dejar atrás lo que ya no necesitas y abrir lugar a nuevas intenciones. Solo se realiza durante la Luna Llena.","luna.jpg"],
 ["Baño de Arena Volcánica","Un ritual privado de relajación y bienestar con arena volcánica, en un entorno natural, cálido e íntimo, pensado para reconectar con la tierra. Atención con reserva previa.","arena.jpg"],
 ["Cultura y costumbres de Chile","Un recorrido por las tradiciones, la historia y las costumbres de Chile. Una actividad para todos.","cultura.jpg"],["Hidroponía","Conozca la hidroponía: una forma de cultivar plantas sin tierra, usando agua enriquecida con nutrientes. Un taller que se realiza dentro del hospedaje.","huerta.jpg"],["Cocina tradicional","Preparación de recetas chilenas junto a nuestro equipo.","cocina.jpg"],
 ["Ejercicios de movimiento corporal","Ejercicios para trabajar el cuerpo y recuperar su sistema de movimiento, inspirados en la kinesiología. Una actividad recreativa para tomar conciencia del cuerpo y soltar tensiones; no corresponde a una sesión de atención profesional.","kine.jpg"]],
 near:["Bancos","Cajeros automáticos","Supermercados","Cesfam","Farmacias","Restaurantes"],
 mTxt:"Cocina chilena a las brasas, con carnes generosas y jardín campestre. Muy cerca de las viñas de Pirque.",tTxt:"Bar y restaurante de Pirque. Se recomienda revisar horarios y carta en Google Maps antes de ir."},
en:{all:"See all {n} photos",allT:"Image gallery",allN:"{n} photos",alt:"Photo {i} of {n}",vSite:"Visit official site",exTag:"Exclusive · Booking required",navG:"Gallery",galT:"Take a look at the place waiting for you",galS:"Tap a photo to see it larger.",open:"View photo",close:"Close",prev:"Previous",next:"Next",
 cap:["Front of the lodge","The entrance","Roofs and eucalyptus","The garden","The courtyard","Autumn trees"],
 bestT:"The best of Pirque",vTag:"A must in the valley",vName:"Viña Concha y Toro",vTxt:"Founded in 1883 by Don Melchor de Concha y Toro, it is one of Chile's most famous wineries and was born right here in Pirque. Stroll its heritage gardens, manor house and historic cellars, then end with a tasting of its wines. Tours require advance booking.",vAddr:"Av. Virginia Subercaseaux 210, Pirque",vQ:"Viña Concha y Toro, Pirque",
 f4:["home","Private and exclusive","A private, exclusive service: enjoy your stay with calm, intimacy and personal attention."],
 talT:"Experiences and workshops",talS:"Our own activities at Hospedaje Rural Pirque, plus things to do for guests.",
 talls:[["Moon Bath","A space to pause, renew and let go under the Full Moon. It blends elements of nature with an energetic outlook inspired by quantum physics, to leave behind what you no longer need and make room for new intentions. Held only during the Full Moon.","luna.jpg"],
 ["Volcanic Sand Bath","A private relaxation and wellness ritual with volcanic sand, set in a warm, intimate natural setting and meant to reconnect you with the earth. By prior booking.","arena.jpg"],
 ["Chilean culture and customs","Discover Chile's traditions, history and customs. An activity for everyone.","cultura.jpg"],["Hydroponics","Discover hydroponics: a way of growing plants without soil, using water enriched with nutrients. A workshop held within the lodge.","huerta.jpg"],["Traditional cooking","Cook Chilean recipes with us.","cocina.jpg"],
 ["Body movement exercises","Exercises to work on the body and restore your movement system, inspired by kinesiology. A recreational activity to build body awareness and release tension; it is not a professional treatment session.","kine.jpg"]],
 near:["Banks","ATMs","Supermarkets","Health center","Pharmacies","Restaurants"],
 mTxt:"Chilean grill with generous cuts of meat and a country garden. Very close to Pirque's wineries.",tTxt:"Bar and restaurant in Pirque. Check hours and menu on Google Maps before you go."},
pt:{all:"Ver as {n} fotos",allT:"Galeria de imagens",allN:"{n} fotos",alt:"Foto {i} de {n}",vSite:"Visitar site oficial",exTag:"Exclusivo · Reserva prévia",navG:"Galeria",galT:"Veja o cantinho que espera por você",galS:"Toque numa foto para ver em tamanho maior.",open:"Ver foto",close:"Fechar",prev:"Anterior",next:"Próxima",
 cap:["Fachada","A entrada","Telhados e eucaliptos","O jardim","O pátio","Árvores de outono"],
 bestT:"O melhor de Pirque",vTag:"Imperdível no vale",vName:"Viña Concha y Toro",vTxt:"Fundada em 1883 por Don Melchor de Concha y Toro, é uma das vinícolas mais famosas do Chile e nasceu aqui mesmo, em Pirque. Passeie pelos jardins históricos, pela casa principal e pelas adegas antigas, e termine com uma degustação dos vinhos. Os passeios exigem reserva prévia.",vAddr:"Av. Virginia Subercaseaux 210, Pirque",vQ:"Viña Concha y Toro, Pirque",
 f4:["home","Privado e exclusivo","Um serviço privado e exclusivo: viva sua estadia com tranquilidade, intimidade e atenção pessoal."],
 talT:"Experiências e oficinas",talS:"Propostas próprias do Hospedaje Rural Pirque e atividades para os hóspedes.",
 talls:[["Banho de Lua","Um espaço para parar, se renovar e soltar sob a Lua Cheia. Une elementos da natureza e um olhar energético inspirado na física quântica, para deixar para trás o que não precisa mais e abrir lugar para novas intenções. Só acontece durante a Lua Cheia.","luna.jpg"],
 ["Banho de Areia Vulcânica","Um ritual privado de relaxamento e bem-estar com areia vulcânica, num ambiente natural, acolhedor e íntimo, pensado para reconectar com a terra. Com reserva prévia.","arena.jpg"],
 ["Cultura e costumes do Chile","Descubra as tradições, a história e os costumes do Chile. Uma atividade para todos.","cultura.jpg"],["Hidroponia","Conheça a hidroponia: uma forma de cultivar plantas sem terra, usando água enriquecida com nutrientes. Uma oficina realizada dentro da hospedagem.","huerta.jpg"],["Cozinha tradicional","Prepare receitas chilenas com a gente.","cocina.jpg"],
 ["Exercícios de movimento corporal","Exercícios para trabalhar o corpo e recuperar o seu sistema de movimento, inspirados na cinesiologia. Uma atividade recreativa para ganhar consciência corporal e soltar tensões; não corresponde a uma sessão de atendimento profissional.","kine.jpg"]],
 near:["Bancos","Caixas eletrônicos","Supermercados","Posto de saúde","Farmácias","Restaurantes"],
 mTxt:"Cozinha chilena na brasa, com carnes generosas e jardim campestre. Bem perto das vinícolas de Pirque.",tTxt:"Bar e restaurante em Pirque. Confira horários e cardápio no Google Maps antes de ir."}
};
const TRUST = {
 es:{trustA:"Servicio turístico registrado",trustB:"Sernatur · N° 73132",certT:"Servicio turístico registrado",certS:"Nuestro servicio está registrado en Sernatur, el Servicio Nacional de Turismo de Chile. Registro N° 73132."},
 en:{trustA:"Registered tourism service",trustB:"Sernatur · No. 73132",certT:"Registered tourism service",certS:"Our service is registered with Sernatur, Chile's National Tourism Service. Registration No. 73132."},
 pt:{trustA:"Serviço turístico registrado",trustB:"Sernatur · N° 73132",certT:"Serviço turístico registrado",certS:"Nosso serviço está registrado no Sernatur, o Serviço Nacional de Turismo do Chile. Registro N° 73132."}
};
for(const k in TRUST) Object.assign(T[k], TRUST[k]);
const R2 = {
es:{rvNote:"Solo pueden dejar reseñas los huéspedes que ya se hospedaron con nosotros.",
 gWarn:"Ten en cuenta: entre una reseña y otra debes esperar 5 minutos.",
 gHint:"Para dejar tu reseña, verifica el correo con el que reservaste. Te enviaremos un código de 6 dígitos.",
 gEmailL:"Correo con el que reservaste",gSend:"Enviar código",gSending:"Enviando código…",
 gSent:"Te enviamos un código a {e}. Revisa también la carpeta de spam. Dura 10 minutos.",gAlready:"Ya te enviamos un código hace un momento. Revisa tu correo.",
 gCodeL:"Código de 6 dígitos",gVerify:"Verificar",gVerifying:"Verificando…",gResend:"Reenviar código",gResendIn:"Reenviar en {s} s",gChange:"Usar otro correo",
 gOk:"Correo verificado: {e}",gOut:"Cambiar",gBadCode:"Escribe el código de 6 dígitos que te enviamos.",
 gCodeBad:"El código no es correcto. Intentos restantes: {n}.",gCodeOld:"El código venció o no existe. Pide uno nuevo.",gCodeMany:"Demasiados intentos con ese código. Pide uno nuevo.",
 gNoAccess:"Este correo aún no tiene acceso para dejar reseñas. Si ya te hospedaste con nosotros, escríbenos por WhatsApp y lo activamos.",
 gNoMail:"El envío de códigos no está disponible por ahora. Inténtalo más tarde o escríbenos por WhatsApp.",gFail:"No pudimos enviar el correo. Inténtalo de nuevo en un momento.",
 gSlow:"Demasiados intentos. Inténtalo de nuevo más tarde.",gNet:"No hay conexión con el servidor. Inténtalo de nuevo.",gSession:"Tu verificación venció. Verifica tu correo otra vez.",
 rvPhotos:"Fotos (opcional, hasta 3)",rvAddPhotos:"Agregar fotos",rvPhotoErr:"Solo JPG, PNG o WebP de hasta 5 MB, y máximo 3 fotos.",rvPhotoDel:"Quitar foto",rvPhotoOpen:"Ampliar foto",rvPosting:"Publicando…",
 emT:"Casi listo",emWhy:"Es totalmente opcional. Si lo dejas, solo lo usaremos para darte acceso a dejar una reseña si te hospedas con nosotros. Si prefieres no hacerlo, puedes continuar sin correo.",
 emL:"Tu correo (opcional)",emBad:"Escribe un correo válido (debe incluir @).",emBadOpt:"Si escribes un correo, debe incluir @. También puedes dejarlo vacío.",emGo:"Continuar a WhatsApp",emBack:"Volver",emSaving:"Guardando…",
 emErr:"No pudimos registrar tu solicitud. Revisa tu conexión e inténtalo de nuevo.",emSlow:"Se registraron muchas solicitudes seguidas. Por favor, espere unos minutos antes de intentarlo nuevamente.",emWait:"Para evitar reservas masivas, espera {s} segundos antes de hacer otra reserva.",
 msg:"¡Hola! Me gustaría reservar en Hospedaje Rural Pirque.\n\n*Alojamiento:* {c}\n*Llegada:* {i}\n*Salida:* {o}\n*Huéspedes:* {g}\n*Almuerzo:* {l}\n*Cena:* {d}",msgMail:"\n*Mi correo:* {e}",msgEnd:"\n\n¿Tienen disponibilidad? Muchas gracias."},
en:{rvNote:"Only guests who have already stayed with us can leave reviews.",
 gWarn:"Please note: you must wait 5 minutes between one review and the next.",
 gHint:"To leave your review, verify the email you booked with. We'll send you a 6-digit code.",
 gEmailL:"Email you booked with",gSend:"Send code",gSending:"Sending code…",
 gSent:"We sent a code to {e}. Check your spam folder too. It lasts 10 minutes.",gAlready:"We just sent you a code a moment ago. Check your email.",
 gCodeL:"6-digit code",gVerify:"Verify",gVerifying:"Verifying…",gResend:"Resend code",gResendIn:"Resend in {s} s",gChange:"Use another email",
 gOk:"Email verified: {e}",gOut:"Change",gBadCode:"Enter the 6-digit code we sent you.",
 gCodeBad:"The code is not correct. Attempts left: {n}.",gCodeOld:"The code expired or doesn't exist. Request a new one.",gCodeMany:"Too many attempts with that code. Request a new one.",
 gNoAccess:"This email doesn't have access to leave reviews yet. If you already stayed with us, message us on WhatsApp and we'll enable it.",
 gNoMail:"Code delivery is not available right now. Try again later or message us on WhatsApp.",gFail:"We couldn't send the email. Please try again in a moment.",
 gSlow:"Too many attempts. Please try again later.",gNet:"Can't reach the server. Please try again.",gSession:"Your verification expired. Please verify your email again.",
 rvPhotos:"Photos (optional, up to 3)",rvAddPhotos:"Add photos",rvPhotoErr:"JPG, PNG or WebP only, up to 5 MB each, maximum 3 photos.",rvPhotoDel:"Remove photo",rvPhotoOpen:"Enlarge photo",rvPosting:"Posting…",
 emT:"Almost there",emWhy:"It's completely optional. If you share it, we'll only use it to give you access to leave a review if you stay with us. If you'd rather not, you can continue without an email.",
 emL:"Your email (optional)",emBad:"Enter a valid email (it must include @).",emBadOpt:"If you enter an email it must include @. You can also leave it empty.",emGo:"Continue to WhatsApp",emBack:"Back",emSaving:"Saving…",
 emErr:"We couldn't register your request. Check your connection and try again.",emSlow:"You made too many requests in a row. Wait a while and try again.",emWait:"To prevent mass bookings, please wait {s} seconds before making another booking.",
 msg:"Hi! I'd like to book at Hospedaje Rural Pirque.\n\n*Stay:* {c}\n*Check-in:* {i}\n*Check-out:* {o}\n*Guests:* {g}\n*Lunch:* {l}\n*Dinner:* {d}",msgMail:"\n*My email:* {e}",msgEnd:"\n\nDo you have availability? Thank you so much! :)"},
pt:{rvNote:"Somente hóspedes que já se hospedaram conosco podem deixar avaliações.",
 gWarn:"Atenção: entre uma avaliação e outra você precisa esperar 5 minutos.",
 gHint:"Para deixar sua avaliação, verifique o e-mail com o qual você reservou. Enviaremos um código de 6 dígitos.",
 gEmailL:"E-mail com o qual você reservou",gSend:"Enviar código",gSending:"Enviando código…",
 gSent:"Enviamos um código para {e}. Veja também a caixa de spam. Ele vale por 10 minutos.",gAlready:"Acabamos de enviar um código para você. Confira seu e-mail.",
 gCodeL:"Código de 6 dígitos",gVerify:"Verificar",gVerifying:"Verificando…",gResend:"Reenviar código",gResendIn:"Reenviar em {s} s",gChange:"Usar outro e-mail",
 gOk:"E-mail verificado: {e}",gOut:"Trocar",gBadCode:"Digite o código de 6 dígitos que enviamos.",
 gCodeBad:"O código não está correto. Tentativas restantes: {n}.",gCodeOld:"O código venceu ou não existe. Peça um novo.",gCodeMany:"Muitas tentativas com esse código. Peça um novo.",
 gNoAccess:"Este e-mail ainda não tem acesso para deixar avaliações. Se você já se hospedou conosco, fale pelo WhatsApp e ativaremos.",
 gNoMail:"O envio de códigos não está disponível no momento. Tente mais tarde ou fale conosco pelo WhatsApp.",gFail:"Não foi possível enviar o e-mail. Tente novamente em instantes.",
 gSlow:"Muitas tentativas. Tente novamente mais tarde.",gNet:"Sem conexão com o servidor. Tente novamente.",gSession:"Sua verificação venceu. Verifique seu e-mail novamente.",
 rvPhotos:"Fotos (opcional, até 3)",rvAddPhotos:"Adicionar fotos",rvPhotoErr:"Somente JPG, PNG ou WebP de até 5 MB, no máximo 3 fotos.",rvPhotoDel:"Remover foto",rvPhotoOpen:"Ampliar foto",rvPosting:"Publicando…",
 emT:"Quase lá",emWhy:"É totalmente opcional. Se você informar, usaremos apenas para dar acesso a deixar uma avaliação se você se hospedar conosco. Se preferir não informar, pode continuar sem e-mail.",
 emL:"Seu e-mail (opcional)",emBad:"Digite um e-mail válido (deve incluir @).",emBadOpt:"Se informar um e-mail, ele deve incluir @. Você também pode deixá-lo vazio.",emGo:"Continuar para o WhatsApp",emBack:"Voltar",emSaving:"Salvando…",
 emErr:"Não foi possível registrar sua solicitação. Verifique sua conexão e tente novamente.",emSlow:"Você fez muitas solicitações seguidas. Aguarde um pouco e tente novamente.",emWait:"Para evitar reservas em massa, aguarde {s} segundos antes de fazer outra reserva.",
 msg:"Olá! Quero reservar no Hospedaje Rural Pirque.\n\n*Hospedagem:* {c}\n*Chegada:* {i}\n*Saída:* {o}\n*Hóspedes:* {g}\n*Almoço:* {l}\n*Jantar:* {d}",msgMail:"\n*Meu e-mail:* {e}",msgEnd:"\n\nVocês têm disponibilidade? Muito obrigado! :)"}
};
for(const k in R2) Object.assign(T[k], R2[k]);
for(const k in X){ const x = X[k]; Object.assign(T[k], {uniq:{es:"Experiencia única", en:"Unique experience", pt:"Experiência única"}[k], exTag:x.exTag, navG:x.navG, galT:x.galT, galS:x.galS, bestT:x.bestT, talT:x.talT, talS:x.talS, talls:x.talls}); T[k].feats[3] = x.f4; }
let lang = "es";
const $ = s => document.querySelector(s), money = n => "$" + n.toLocaleString("es-CL");
const CODES = "AF AL DE AD AO AG SA DZ AR AM AU AT AZ BS BH BD BB BE BZ BJ BY BO BA BW BR BN BG BF BI BT CV KH CM CA QA TD CL CN CY CO KM CG CD KP KR CI CR HR CU DK DJ DM EC EG SV AE ER SK SI ES US EE SZ ET RU FJ PH FI FR GA GM GE GH GD GR GT GN GQ GW GY HT HN HU IN ID IQ IR IE IS MH SB IL IT JM JP JO KZ KE KG KI KW LA LS LV LB LR LY LI LT LU MK MG MY MW MV ML MT MA MU MR MX FM MD MC MN ME MZ MM NA NR NP NI NE NG NO NZ OM NL PK PW PA PG PY PE PL PT GB CF CZ DO RW RO WS KN SM VC LC ST SN RS SC SL SG SY SO LK ZA SD SS SE CH SR TH TZ TJ TL TG TO TT TN TM TR TV UA UG UY UZ VU VA VE VN YE ZM ZW PS TW".split(" ");
const flag = cc => `<img class="flag" src="https://flagcdn.com/w80/${cc.toLowerCase()}.png" alt="${cc}" loading="lazy">`;
const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const revPics = r => r.ph && r.ph.length ? `<div class="rpics">${r.ph.map(p => `<button type="button" class="rpic" data-src="${p.u || "assets/reviews/" + esc(p.f)}" aria-label="${T[lang].rvPhotoOpen}"><img src="${p.u || "assets/reviews/" + esc(p.t)}" alt="" loading="lazy"></button>`).join("")}</div>` : "";
const revCard = r => `<article class="card rev"><div class="body"><div class="who">${flag(r.cc)}<div><b>${esc(r.n)}</b><div class="stars" aria-label="${r.s}/5">${"★".repeat(r.s)}${"☆".repeat(5-r.s)}</div></div></div><p${r.l ? ` lang="${r.l}"` : ""}>${esc(r.t)}</p>${revPics(r)}</div></article>`;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const rays = [0,45,90,135,180,225,270,315].map(a => `<line x1="122" y1="8" x2="122" y2="13" transform="rotate(${a} 122 30)"/>`).join("");
const FV = {
nature:`<svg viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" focusable="false"><g class="fv-cloud"><ellipse class="c-wh" cx="34" cy="22" rx="15" ry="5"/><ellipse class="c-wh" cx="45" cy="17" rx="9" ry="5"/></g><circle class="c-mu" cx="122" cy="30" r="11"/><g class="fv-rays s-mu" stroke-width="2.4" stroke-linecap="round">${rays}</g><path class="c-ta" d="M0 84 Q40 54 82 76 T160 70 V110 H0Z"/><g class="fv-tree"><rect class="c-in" x="38" y="58" width="4" height="28"/><ellipse class="c-ol" cx="40" cy="47" rx="15" ry="20"/></g><g class="fv-tree d2"><rect class="c-in" x="71" y="70" width="2.5" height="14"/><ellipse class="c-ru" cx="72" cy="66" rx="8" ry="10"/></g><g class="fv-tree d3"><rect class="c-in" x="104" y="66" width="3" height="18"/><ellipse class="c-mu" cx="105.5" cy="60" rx="10" ry="13"/></g><path class="c-ol" d="M0 94 Q50 70 100 90 T160 86 V110 H0Z"/><path class="s-in" fill="none" stroke-width="1.6" stroke-linecap="round" d="M84 30 q3 -4 6 0 q3 -4 6 0"/></svg>`,
wifi:`<svg viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" focusable="false"><circle class="c-mu" cx="136" cy="22" r="9" opacity=".6"/><path class="c-ta" d="M0 92 Q60 78 120 90 T160 88 V110 H0Z"/><g fill="none" stroke-linecap="round" stroke-width="5"><path class="fv-arc a3 s-ta" d="M44.8 36.4 A46 46 0 0 1 115.2 36.4"/><path class="fv-arc a2 s-mu" d="M55.5 45.4 A32 32 0 0 1 104.5 45.4"/><path class="fv-arc a1 s-ru" d="M66.2 54.4 A18 18 0 0 1 93.8 54.4"/></g><g class="fv-leaf"><path class="c-ol" d="M80 95 C68 88 68 74 80 66 C92 74 92 88 80 95Z"/><path class="s-pa" fill="none" stroke-width="1.6" stroke-linecap="round" d="M80 92 V75"/></g></svg>`,
breakfast:`<svg viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" focusable="false"><circle class="c-mu" cx="28" cy="26" r="20" opacity=".25"/><circle class="c-mu" cx="28" cy="26" r="12"/><rect class="c-ta" x="0" y="91" width="160" height="20"/><ellipse class="c-pa" cx="62" cy="89" rx="36" ry="7"/><ellipse class="s-sa" fill="none" stroke-width="1.5" cx="62" cy="89" rx="27" ry="4.5"/><path class="c-mu" d="M38 85 Q44 62 62 62 Q80 62 86 85 Q79 80 73 83 Q69 72 62 72 Q55 72 51 83 Q45 80 38 85Z"/><path class="s-ru" fill="none" stroke-width="1.5" stroke-linecap="round" opacity=".55" d="M50 66 q2 6 -1 12 M62 63 v14 M74 66 q-2 6 1 12"/><ellipse class="c-sa" cx="111" cy="91" rx="20" ry="4"/><path class="s-ru" fill="none" stroke-width="3.5" stroke-linecap="round" d="M126 70 a6 6 0 0 1 0 12"/><path class="c-ru" d="M96 66 h30 v10 a15 15 0 0 1 -30 0z"/><ellipse class="c-in" cx="111" cy="66" rx="15" ry="3" opacity=".85"/><g fill="none" stroke-width="2.4" stroke-linecap="round" class="s-ta"><path class="fv-steam" d="M104 60 q-5 -7 0 -14 t0 -14"/><path class="fv-steam s2" d="M111 60 q-5 -7 0 -14 t0 -14"/><path class="fv-steam s3" d="M118 60 q-5 -7 0 -14 t0 -14"/></g></svg>`,
home:`<svg viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" focusable="false"><path class="c-ta" d="M0 92 Q80 80 160 92 V110 H0Z"/><rect class="c-in" x="101" y="26" width="8" height="20"/><g class="fv-smoke"><circle class="c-sa" cx="105" cy="21" r="3.5"/><circle class="c-sa" cx="108" cy="14" r="4.5"/><circle class="c-sa" cx="104" cy="6" r="5"/></g><rect class="c-pa s-sa" stroke-width="1.5" x="48" y="52" width="64" height="40" rx="2"/><polygon class="c-ru" points="38,56 80,24 122,56"/><path class="c-pa fv-heart" d="M80 50 C71 44 73 36 79 38 C80 38.6 80 39.5 80 40 C80 39.5 80 38.6 81 38 C87 36 89 44 80 50Z"/><rect class="c-mu fv-glow" x="54" y="66" width="14" height="14" rx="2"/><rect class="c-mu fv-glow" x="92" y="66" width="14" height="14" rx="2"/><path class="s-ru" fill="none" stroke-width="1.5" d="M61 66 v14 M54 73 h14 M99 66 v14 M92 73 h14"/><path class="c-in" d="M74 92 V75 a6 6 0 0 1 12 0 V92Z"/><circle class="c-mu" cx="83" cy="84" r="1.2"/><ellipse class="c-ol" cx="42" cy="91" rx="9" ry="6"/><ellipse class="c-ol" cx="118" cy="91" rx="9" ry="6"/><circle class="c-ru" cx="40" cy="87" r="2"/><circle class="c-mu" cx="120" cy="87" r="2"/></svg>`
};

const DAYS = {
 es:{mf:"Lun–Vie",ms:"Lun–Sáb",mt:"Lun–Jue",fs:"Vie–Sáb",ss:"Sáb–Dom",su:"Dom",all:"Todos los días"},
 en:{mf:"Mon–Fri",ms:"Mon–Sat",mt:"Mon–Thu",fs:"Fri–Sat",ss:"Sat–Sun",su:"Sun",all:"Every day"},
 pt:{mf:"Seg–Sex",ms:"Seg–Sáb",mt:"Seg–Qui",fs:"Sex–Sáb",ss:"Sáb–Dom",su:"Dom",all:"Todos os dias"}
};
const NU = {
 es:{hint:"Pasa el mouse o toca una opción para ver lo más cercano al hospedaje.",foot:"Distancias aproximadas, en línea recta desde el hospedaje.",map:"Ver en Google Maps",pp:"por persona, aprox."},
 en:{hint:"Hover or tap an option to see what is closest to the lodge.",foot:"Approximate distances, in a straight line from the lodge.",map:"View on Google Maps",pp:"per person, approx."},
 pt:{hint:"Passe o mouse ou toque numa opção para ver o mais próximo da hospedagem.",foot:"Distâncias aproximadas, em linha reta desde a hospedagem.",map:"Ver no Google Maps",pp:"por pessoa, aprox."}
};
const IC = {
 bank:'<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/>',
 atm:'<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="6" width="10" height="5" rx="1"/><path d="M8 15h8M8 18h4"/>',
 market:'<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2.5l2 11h10l2-8H7"/>',
 health:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
 pharm:'<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
 food:'<path d="M7 3v8M4.5 3v5a2.5 2.5 0 005 0V3M7 11v10"/><path d="M17 21V3c-2.5 1.5-3.5 4.5-3.5 8h3.5"/>'
};
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const NEAR = [
 {k:"bank", map:1, pl:[
  {n:"BancoEstado · Sucursal Pirque", t:"BancoEstado", a:"Ramón Subercaseaux 230, local 1", km:0.6, ll:[-33.6342816,-70.5706375], u:"https://maps.google.com/maps?cid=12033862643633572125", h:[["mf","9:00–14:00"]]}
 ]},
 {k:"atm", map:1, pl:[
  {n:"BancoEstado · Cajero", t:"BancoEstado", a:"Ramón Subercaseaux 230, local 1", km:0.6, ll:[-33.6342816,-70.5706375], u:"https://maps.google.com/maps?cid=12033862643633572125", h:[["mf","9:00–14:00"]],
   d:{es:"Cajero dentro de la sucursal: solo funciona en horario de banco.",en:"ATM inside the branch: only available during bank hours.",pt:"Caixa eletrônico dentro da agência: só funciona no horário bancário."}},
  {n:"Shell · Cajero 24 horas", t:"Shell 24 h", a:"Av. Concha y Toro 02464", km:0.8, ll:[-33.6340692,-70.5735015], u:"https://maps.google.com/maps?cid=18147692821454598917", h:[["all","24 h"]],
   d:{es:"Cajero en la estación de servicio, disponible a toda hora.",en:"ATM at the service station, available around the clock.",pt:"Caixa eletrônico no posto de gasolina, disponível a qualquer hora."}}
 ]},
 {k:"market", map:1, pl:[
  {n:"Unimarc Pirque", t:"Unimarc", a:"Ramón Subercaseaux 230", km:0.6, ll:[-33.634158,-70.5708205], u:"https://maps.google.com/maps?cid=1960373981756143229", h:[["ms","8:30–21:00"],["su","9:00–21:00"]]}
 ]},
 {k:"health", map:1, pl:[
  {n:"Cesfam Pirque", t:"Cesfam", a:"Av. Virginia Subercaseaux 385", km:0.9, ll:[-33.6373521,-70.5760747], u:"https://maps.google.com/maps?cid=3195791751939405841",
   s:{es:"Centro de Salud Familiar Dr. José Manuel Balmaceda",en:"Family Health Center Dr. José Manuel Balmaceda",pt:"Centro de Saúde da Família Dr. José Manuel Balmaceda"},
   d:{es:"Centro de salud público de la comuna.",en:"The town's public health center.",pt:"Centro de saúde público da comuna."}}
 ]},
 {k:"pharm", map:1, pl:[
  {n:"Farmacias Salcobrand", t:"Salcobrand", a:"Av. Virginia Subercaseaux 447, local 2", km:0.9, ll:[-33.6377714,-70.5769778], u:"https://maps.google.com/maps?cid=1171692420598520001", h:[["ms","9:00–20:30"],["su","9:00–20:00"]]}
 ]},
 {k:"food", map:1, pl:[
  {n:"Paita · Restaurante peruano", t:"Paita", a:"Av. Concha y Toro 02310", km:0.9, ll:[-33.6332675,-70.5737002], u:"https://maps.google.com/maps?cid=17285374707868006070", p:"$15.000 – $40.000", h:[["mt","12:30–23:00"],["fs","12:30–00:00"],["su","12:30–18:00"]],
   d:{es:"Cocina peruana con ceviches, lomo saltado, ají de gallina y pisco sour. Ambiente tranquilo, ideal para familias y grupos. Acepta reservas.",en:"Peruvian cuisine with ceviches, lomo saltado, ají de gallina and pisco sours. Quiet setting, great for families and groups. Takes reservations.",pt:"Cozinha peruana com ceviches, lomo saltado, ají de gallina e pisco sour. Ambiente tranquilo, ótimo para famílias e grupos. Aceita reservas."}},
  {n:"El Manso Toro", t:"Manso Toro", a:"Pirque", q:"El Manso Toro Pirque", u:"https://www.google.com/maps/search/?api=1&query=El+Manso+Toro+Pirque",
   d:{es:X.es.mTxt,en:X.en.mTxt,pt:X.pt.mTxt}},
  {n:"Bar Restorán Tirúa", t:"Tirúa", a:"Pirque", q:"Bar Restorán Tirúa Pirque", u:"https://www.google.com/maps/search/?api=1&query=Bar+Restor%C3%A1n+Tir%C3%BAa+Pirque",
   d:{es:X.es.tTxt,en:X.en.tTxt,pt:X.pt.tTxt}}
 ]}
];
function renderNear(){
  const t = T[lang], u = NU[lang], loc = lang === "en" ? "en-US" : lang === "pt" ? "pt-BR" : "es-CL";
  $("#nearHint").textContent = u.hint;
  $("#near").innerHTML = NEAR.map((c, i) => {
    const label = t.near[i];
    const tabs = c.pl.length > 1 ? `<div class="ptabs" role="tablist">${c.pl.map((p, j) => `<button type="button" class="ptab${j ? "" : " on"}" data-j="${j}">${esc(p.t)}</button>`).join("")}</div>` : "";
    const rows = c.pl.map((p, j) => `<div class="pl${j ? "" : " on"}" data-j="${j}">
      <div class="pn"><b>${esc(p.n)}</b>${p.km != null ? `<span class="pkm">${PIN}${p.km.toLocaleString(loc,{minimumFractionDigits:1})} km</span>` : ""}</div>
      ${p.s ? `<small class="ps">${p.s[lang]}</small>` : ""}
      <small class="pa">${esc(p.a)}</small>
      ${p.h ? `<p class="ph">${p.h.map(x => `<span>${DAYS[lang][x[0]]} <b>${x[1]}</b></span>`).join("")}</p>` : ""}
      ${p.d ? `<p class="pd">${p.d[lang]}</p>` : ""}
      ${p.p ? `<p class="pp">${p.p} <em>${u.pp}</em></p>` : ""}
      <a class="plink" href="${p.u}" target="_blank" rel="noopener">${u.map} →</a></div>`).join("");
    return `<li class="nc" data-i="${i}"><button type="button" class="chip" aria-expanded="false" aria-controls="np-${c.k}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[c.k === "food" ? "food" : c.k === "market" ? "market" : c.k === "health" ? "health" : c.k]}</svg><span>${label}</span></button>
      <div class="pop" id="np-${c.k}" role="group" aria-label="${label}">
        ${c.map ? `<div class="pmap"><iframe title="${label}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : ""}
        ${tabs}<div class="pdw">${rows}</div><p class="pfoot">${u.foot}</p>
      </div></li>`;
  }).join("");
  document.querySelectorAll("#near .nc").forEach(li => {
    li.onmouseenter = () => { if(!hoverOK.matches) return; clearTimeout(li._t); if(!li.classList.contains("open")){ const keep = ndim.classList.contains("on"); nearOpen(li); if(keep){ li._pin = true; li._click = true; syncNearDim(); } } };
    li.onmouseleave = () => { if(!hoverOK.matches || li._pin) return; li._t = setTimeout(() => nearShut(li), 180); };
  });
}
const hoverOK = matchMedia("(hover:hover)");
const ndim = $("#ndim");
function syncNearDim(){
  const on = [...document.querySelectorAll("#near .nc.open")].some(x => x._click);
  ndim.classList.toggle("on", on); document.body.classList.toggle("nfocus", on);
}
function nearShut(li){ li.classList.remove("open"); li._pin = false; li._click = false; li.querySelector(".chip").setAttribute("aria-expanded", "false"); syncNearDim(); }
function nearMap(li, j){
  const c = NEAR[+li.dataset.i];
  li.querySelectorAll(".pl,.ptab").forEach(el => el.classList.toggle("on", +el.dataset.j === j));
  if(!c.map) return;
  const f = li.querySelector("iframe"), p = c.pl[j], src = `https://maps.google.com/maps?q=${p.ll ? p.ll[0] + "," + p.ll[1] : encodeURIComponent(p.q)}&z=16&hl=${lang}&output=embed`;
  if(f.dataset.cur !== src){ f.dataset.cur = src; f.src = src; }
}
function nearOpen(li){
  document.querySelectorAll("#near .nc.open").forEach(o => { if(o !== li) nearShut(o); });
  const pop = li.querySelector(".pop"), lr = li.getBoundingClientRect(), w = pop.offsetWidth, left = lr.left + lr.width / 2 - w / 2, m = 10;
  pop.style.setProperty("--dx", (left < m ? m - left : left + w > innerWidth - m ? innerWidth - m - (left + w) : 0) + "px");
  const on = li.querySelector(".pl.on"); nearMap(li, on ? +on.dataset.j : 0);
  li.classList.add("open"); li.querySelector(".chip").setAttribute("aria-expanded", "true");
}
{
  const nearEl = $("#near");
  nearEl.addEventListener("click", e => {
    const tab = e.target.closest(".ptab"); if(tab){ nearMap(tab.closest(".nc"), +tab.dataset.j); return; }
    const b = e.target.closest(".chip"); if(!b) return;
    const li = b.closest(".nc"), open = li.classList.contains("open");
    if(open && li._click){ nearShut(li); return; }
    if(!open) nearOpen(li);
    li._pin = true; li._click = true; syncNearDim();
    const pop = li.querySelector(".pop"), lr = li.getBoundingClientRect(), need = lr.bottom + 12 + pop.offsetHeight + 16 - innerHeight;
    if(need > 0) scrollBy({top: Math.min(need, lr.top - 90), behavior: "smooth"});
  });
  nearEl.addEventListener("mouseover", e => { const tab = e.target.closest(".ptab"); if(tab && hoverOK.matches) nearMap(tab.closest(".nc"), +tab.dataset.j); });
  document.addEventListener("click", e => { if(!e.target.closest("#near .nc")) document.querySelectorAll("#near .nc.open").forEach(nearShut); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") document.querySelectorAll("#near .nc.open").forEach(nearShut); });
}

const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }), {threshold:.12, rootMargin:"0px 0px -6% 0px"});
function reveal(){
  document.querySelectorAll(".sec h2,.sec .lead,.card,.feat,.chips,.map,.rform,.pol,.best,.galmore").forEach(el => {
    if(el.classList.contains("reveal")) return;
    el.style.setProperty("--d", ([...el.parentElement.children].indexOf(el) % 4) * 90 + "ms");
    el.classList.add("reveal");
    if(el.getBoundingClientRect().bottom < 0) el.classList.add("in"); else io.observe(el);
  });
}
function render(){
  let n = 0;
  const t = T[lang]; document.documentElement.lang = lang === "es" ? "es-MX" : lang;
  $("#langSel").value = lang; syncLang();
  document.querySelectorAll("[data-i18n]").forEach(e => e.textContent = t[e.dataset.i18n]);
  $("#certImg").alt = t.trustA; $("#certX").setAttribute("aria-label", t.chClose || "×");
  $("#cabins").innerHTML = CABINS.map(c => `<article class="card" data-cab="${c.id}">${picHTML(c.id, c[lang], t.photo + " " + (++n))}<div class="body"><h3>${c[lang]}</h3><span class="bano${c.priv ? " priv" : ""}">${c.bath[lang]}</span><ul class="det">${c.det[lang].map(d => `<li>${d}</li>`).join("")}</ul><button class="go" data-id="${c.id}">${t.book}</button></div></article>`).join("");
  $("#feats").innerHTML = t.feats.map(f => `<div class="feat"><div class="fv fv-${f[0]}" aria-hidden="true">${FV[f[0]]}</div><h3>${f[1]}</h3><p>${f[2]}</p></div>`).join("");
  $("#talls").innerHTML = t.talls.map((x, i) => `<article class="card${x[2] ? " xp" : ""}">${picHTML(x[2] ? x[2].replace(/\.jpg$/, "") : "", x[0], t.photo + " " + (++n))}<div class="body"><div class="xtags"><span class="xtag">${t.exTag}</span><span class="xtag uq">★ ${t.uniq}</span></div><h3>${x[0]}</h3><p>${x[1]}</p></div></article>`).join("");
  initSlides(); renderNear(); bookRender();
  $("#revs").innerHTML = REV.map(revCard).join("");
  const dn = new Intl.DisplayNames([lang === "es" ? "es-MX" : lang], {type:"region"}), cur = $("#rCountry").value;
  $("#rCountry").innerHTML = `<option value="">${t.rvPick}</option>` + CODES.map(c => [c, dn.of(c)]).sort((a, b) => a[1].localeCompare(b[1], lang)).map(x => `<option value="${x[0]}">${x[1]}</option>`).join("");
  $("#rCountry").value = cur;
  $("#chIn").placeholder = t.chPh;
  $("#chClose").setAttribute("aria-label", t.chClose); $("#waFab").setAttribute("aria-label", t.chOpen); $("#chSend").setAttribute("aria-label", t.chSend);
  renderExtra(); rvUi(); tick(); reveal();
}

function renderExtra(){
  const t = T[lang], x = X[lang];
  $("#gal").innerHTML = GAL.slice(0, galPrev()).map((g, i) => `<figure class="pol" style="--r:${g.r}deg;--s:${(i % 3) * .18}s"><button type="button" data-i="${i}" aria-label="${x.open}: ${galAlt(i, x)}"><img src="assets/gallery/${g.t || g.f}" alt="${galAlt(i, x)}" style="object-position:${g.p || "50% 50%"}" loading="lazy"></button></figure>`).join("");
  $("#vina").innerHTML = `<div class="vpic" aria-hidden="true"><img src="assets/vina-concha-y-toro.jpg" alt="" loading="lazy" onerror="this.remove()"></div><div class="vbody"><span class="xtag">${x.vTag}</span><h3>${x.vName}</h3><p>${x.vTxt}</p><p class="vaddr">${PIN}<span>${x.vAddr}</span></p><div class="vbtns"><a class="go" target="_blank" rel="noopener" href="https://enoturismo.conchaytoro.com/es/">${x.vSite} ↗</a><a class="ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.vQ)}">${t.maps} →</a></div></div>`;
  document.querySelectorAll("nav a").forEach(a => { const l = a.querySelector("span").textContent; a.setAttribute("aria-label", l); a.title = l; });
  $("#ctaBtn").setAttribute("aria-label", t.navBook);
  $("#lbX").setAttribute("aria-label", x.close); $("#lbP").setAttribute("aria-label", x.prev); $("#lbN").setAttribute("aria-label", x.next);
  galBuild();
}
function galAlt(i, x){ const g = GAL[i], c = g.ci != null ? x.cap[g.ci] : ""; return c || fill(x.alt, {i: i + 1, n: GAL.length}); }
function galBuild(){
  const x = X[lang], n = GAL.length;
  $("#galAllT").textContent = fill(x.all, {n});
  $("#gaT").textContent = x.allT; $("#gaN").textContent = fill(x.allN, {n}); $("#gaX").setAttribute("aria-label", x.close);
  $("#gaGrid").innerHTML = GAL.map((g, i) => { const alt = galAlt(i, x); return `<figure class="gi" style="--r:${g.r}deg"><button type="button" data-i="${i}" aria-label="${x.open}: ${alt}"><img src="assets/gallery/${g.t || g.f}" width="${g.w}" height="${g.h}" alt="${alt}" loading="lazy" decoding="async"></button></figure>`; }).join("");
  document.querySelectorAll("#galAll .gfan i").forEach((el, k) => { const g = GAL[galPrev() + k]; el.style.backgroundImage = g ? `url(assets/gallery/${g.t || g.f})` : "none"; });
  const hay = GAL.length > 0 || !remoteReady;
  $("#galeria").style.display = hay ? "" : "none";
  const navG = document.querySelector('nav a[href="#galeria"]'); if(navG) navG.style.display = hay ? "" : "none";
  document.querySelector(".galmore").style.display = GAL.length > galPrev() ? "" : "none";
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let bookData = null;
function book(id){
  const t = T[lang], i = $("#dIn").value, o = $("#dOut").value;
  if(!i || !o || o <= i){ needDates(); return; }
  if(paxTotal() < 1 || paxAdults() < 1){ needPax(); return; }
  const c = CABINS.find(x => x.id === id);
  const keep = lang; lang = "es"; const gEs = paxMsg(); lang = keep; // el panel de la dueña se guarda siempre en español
  bookData = {c, i, o, gEs, g:paxMsg(), l:$("#xl").checked, d:$("#xd").checked};
  let saved = ""; try { saved = localStorage.getItem("pirque_mail") || ""; } catch(e) {}
  if(!$("#emIn").value) $("#emIn").value = saved;
  $("#emErr").hidden = true; $("#emModal").hidden = false; document.body.style.overflow = "hidden";
  setTimeout(() => $("#emIn").focus(), 0);
}
function emClose(){ $("#emModal").hidden = true; document.body.style.overflow = ""; }
$("#emBack").onclick = emClose;
$("#emModal").onclick = e => { if(e.target.id === "emModal") emClose(); };
function waText(t, b, mail){
  const long = {weekday:"short", day:"numeric", month:"long", year:"numeric"};
  // Sin emojis a propósito: algunas versiones de WhatsApp (sobre todo en Windows) los muestran como "�" en mensajes prellenados.
  return fill(t.msg, {c:b.c[lang], i:fmtD(b.i, long), o:fmtD(b.o, long), g:b.g, l:(b.l ? t.yes : t.no), d:(b.d ? t.yes : t.no)}) + (mail ? fill(t.msgMail, {e:mail}) : "") + t.msgEnd;
}
$("#emForm").onsubmit = async e => {
  e.preventDefault();
  if(!bookData) return;
  const t = T[lang], mail = $("#emIn").value.trim().toLowerCase(), err = $("#emErr"), b = bookData;
  if(mail && !EMAIL_RE.test(mail)){ err.textContent = t.emBadOpt; err.hidden = false; $("#emIn").focus(); return; }
  err.hidden = true;
  const link = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const w = window.open("", "_blank"); // se abre ahora (con el clic) para que el navegador no la bloquee; luego se llena con WhatsApp
  const btn = $("#emGo"), txt = btn.textContent; btn.disabled = true; btn.textContent = t.emSaving;
  const ir = () => { const url = link(waText(t, b, mail)); emClose(); if(w) w.location.href = url; else location.href = url; };
  try {
    const r = await fetch("/api/reservations", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({web:($("#emWeb")||{}).value||"", t:Math.round(performance.now()), adultos:paxAdults(), correo:mail, cabana:b.c.es, llegada:b.i, salida:b.o, huespedes:b.gEs, almuerzo:b.l, cena:b.d, l:lang})});
    const j = await r.json().catch(() => ({}));
    if(!r.ok){ const x = new Error(j.error || "http"); x.code = j.error; x.s = j.segundos; throw x; }
    if(mail){ try { localStorage.setItem("pirque_mail", mail); } catch(x) {} }
    ir();
  } catch(x) {
    // Tope diario: no se pudo guardar, pero igual se puede reservar por WhatsApp.
    if(x.code === "tope_dia"){ ir(); return; }
    if(x.code === "espera_corta"){ if(w) w.close(); err.textContent = fill(t.emWait, {s:Math.max(1, x.s || 120)}); err.hidden = false; return; }
    // Sin correo, lo importante es poder escribir por WhatsApp: si no se pudo registrar, igual se abre.
    if(!mail){ ir(); return; }
    if(w) w.close();
    err.textContent = x.code === "espera" ? t.emSlow : x.code === "datos_invalidos" ? t.emBadOpt : t.emErr; err.hidden = false;
  } finally { btn.disabled = false; btn.textContent = txt; }
};
// Safe-area superior (Safari/iPhone): los círculos fijos se posicionan con JS y deben sumarla
const satProbe = document.createElement("div");
satProbe.setAttribute("aria-hidden", "true");
satProbe.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none";
document.body.appendChild(satProbe);
let SAT = 0;
const readSat = () => { SAT = parseFloat(getComputedStyle(satProbe).paddingTop) || 0; };
readSat(); addEventListener("resize", readSat); addEventListener("orientationchange", readSat);
const lbox = $("#langBox"), lbtn = $("#langBtn"), llist = $("#langList");
function syncLang(){
  llist.querySelectorAll("button").forEach(b => {
    const on = b.dataset.v === lang;
    b.setAttribute("aria-selected", on); b.classList.toggle("on", on);
    if(on){ $("#langCur").textContent = b.querySelector("b").textContent; $("#langFlag").src = b.querySelector("img").src; }
  });
  if(typeof afterLang === "function") afterLang();
}
function langOpen(o, kb){
  lbox.classList.toggle("open", o); lbtn.setAttribute("aria-expanded", o);
  if(o && kb) llist.querySelector('[aria-selected="true"]').focus();
}
lbtn.onclick = e => langOpen(!lbox.classList.contains("open"), e.detail === 0);
const lslot = $("#langSlot"), GAP = 18;
let orb = false, orbT;
function measureSlot(){ if(orb) return; lslot.style.width = lbox.offsetWidth + "px"; lslot.style.height = lbox.offsetHeight + "px"; }
function placeLang(){
  if(orb){ lbox.style.left = (innerWidth <= 860 ? 10 : GAP) + "px"; lbox.style.top = ((innerWidth <= 860 ? 14 : GAP) + SAT) + "px"; }
  else { const r = lslot.getBoundingClientRect(); lbox.style.left = r.left + "px"; lbox.style.top = r.top + "px"; }
}
function setOrb(o){
  if(o === orb) return;
  orb = o; clearTimeout(orbT);
  lbox.classList.add("moving"); lbox.classList.toggle("orb", o);
  if(o) langOpen(false);
  placeLang();
  orbT = setTimeout(() => { lbox.classList.remove("moving"); if(!orb){ measureSlot(); placeLang(); } }, 750);
}
function afterLang(){ requestAnimationFrame(() => { measureSlot(); placeLang(); }); }
addEventListener("scroll", () => { setOrb(scrollY > 40); placeLang(); }, {passive:true});
addEventListener("resize", afterLang);
addEventListener("load", afterLang);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(afterLang);
afterLang();
const wipe = document.createElement("div");
wipe.className = "lwipe"; wipe.setAttribute("aria-hidden", "true");
wipe.innerHTML = '<div class="lw"><img alt=""><span></span></div>';
document.body.appendChild(wipe);
const wp = wipe.firstChild, wImg = wipe.querySelector("img"), wTxt = wipe.querySelector("span");
["wheel", "touchmove"].forEach(ev => wipe.addEventListener(ev, e => e.preventDefault(), {passive:false}));
const reduceMotion = matchMedia("(prefers-reduced-motion:reduce)");
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = i.onerror = () => res(); i.src = src; setTimeout(res, 700); });
const nextPaint = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
function viewAnchor(){
  const els = [...document.querySelectorAll("main > section, footer")];
  const el = els.find(e => e.getBoundingClientRect().bottom > 1) || els[els.length - 1];
  return {el, off: el.getBoundingClientRect().top};
}
function applyLang(v){
  const a = viewAnchor();
  lang = v; render();
  window.scrollTo({top: Math.max(0, scrollY + a.el.getBoundingClientRect().top - a.off), left:0, behavior:"instant"});
}
let wiping = false;
async function switchLang(b){
  const v = b.dataset.v;
  if(wiping || v === lang) return;
  if(reduceMotion.matches){ applyLang(v); return; }
  wiping = true;
  const flag = b.querySelector("img").src.replace("/w40/", "/w320/");
  wipe.dataset.l = v; wImg.src = flag; wTxt.textContent = b.querySelector("b").textContent;
  await loadImg(flag);
  wipe.classList.add("on");
  const opt = {duration:1500, easing:"cubic-bezier(.7,0,.3,1)", fill:"forwards"};
  await wp.animate([{transform:"translateX(-100%)"}, {transform:"translateX(0)"}], opt).finished;
  applyLang(v);
  await nextPaint();
  await new Promise(r => setTimeout(r, 750));
  await wp.animate([{transform:"translateX(0)"}, {transform:"translateX(100%)"}], opt).finished;
  wipe.classList.remove("on"); wp.getAnimations().forEach(a => a.cancel());
  wiping = false;
}
llist.addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if(!b) return; langOpen(false); lbtn.focus({preventScroll:true}); switchLang(b); });
llist.addEventListener("keydown", e => {
  const bs = [...llist.querySelectorAll("button")], i = bs.indexOf(document.activeElement);
  if(e.key === "ArrowDown"){ e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
  else if(e.key === "ArrowUp"){ e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
  else if(e.key === "Escape"){ e.stopPropagation(); langOpen(false); lbtn.focus(); }
  else if(e.key === "Tab") langOpen(false);
});
document.addEventListener("click", e => { if(!e.target.closest("#langBox")) langOpen(false); });

$("#goBtn").onclick = () => { if(!$("#dIn").value || !$("#dOut").value){ needDates(); return; } if(paxTotal() < 1 || paxAdults() < 1){ needPax(); return; } $("#cabanas").scrollIntoView(); };
$("#cabins").onclick = e => { const b = e.target.closest("button[data-id]"); if(b) book(b.dataset.id); };
// ===== Reseñas: correo verificado con código, espera de 5 min y fotos =====
const WAIT = 5 * 60 * 1000, MAXP = 3, MAXMB = 5;
const rv = {token:null, correo:null, until:0, resendAt:0, step:"email"};
let timer = null, thanks = false, pending = null, gTimer = null, photos = [];
const photoUrls = new Map();
const purl = f => { let u = photoUrls.get(f); if(!u){ u = URL.createObjectURL(f); photoUrls.set(f, u); } return u; };
const left = () => Math.max(0, rv.until - Date.now());
const mmss = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
function tick(){
  const l = left(), t = T[lang];
  $("#rSend").disabled = l > 0;
  if(l > 0) $("#rMsg").textContent = (thanks ? t.rvThanks + " " : "") + fill(t.rvWait, {t:mmss(l)});
  else if(timer){ clearInterval(timer); timer = null; thanks = false; $("#rMsg").textContent = ""; }
}
function startTimer(){ tick(); if(!timer && left() > 0) timer = setInterval(tick, 1000); }

function gSay(txt, bad){ const m = $("#gMsg"); m.textContent = txt || ""; m.classList.toggle("bad", !!bad); }
function gShow(step){
  rv.step = step; const t = T[lang];
  $("#gStep1").hidden = step !== "email"; $("#gStep2").hidden = step !== "code";
  $("#gOkBar").hidden = step !== "ok"; $("#rfields").hidden = step !== "ok";
  $("#gHint").hidden = step === "ok"; $("#gWarn").hidden = step === "ok";
  if(step === "code") $("#gSent").textContent = fill(t.gSent, {e:rv.correo || ""});
  if(step === "ok"){ $("#gOkT").textContent = fill(t.gOk, {e:rv.correo || ""}); startTimer(); }
  gTick();
}
function gTick(){
  const b = $("#gResend"), t = T[lang], s = Math.ceil(Math.max(0, rv.resendAt - Date.now()) / 1000);
  b.disabled = s > 0; b.textContent = s > 0 ? fill(t.gResendIn, {s}) : t.gResend;
  if(s > 0 && !gTimer) gTimer = setInterval(gTick, 1000);
  else if(s <= 0 && gTimer){ clearInterval(gTimer); gTimer = null; }
}
function errMsg(e){
  const t = T[lang];
  return ({correo_invalido:t.emBad, sin_acceso:t.gNoAccess, correo_no_disponible:t.gNoMail, envio_fallido:t.gFail, espera:t.gSlow, codigo_vencido:t.gCodeOld, codigo_intentos:t.gCodeMany, sesion:t.gSession, archivo_grande:t.rvPhotoErr, muchas_fotos:t.rvPhotoErr, imagen_invalida:t.rvPhotoErr})[e && e.code] || t.gNet;
}
async function postJSON(url, body){
  const r = await fetch(url, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if(!r.ok){ const e = new Error(j.error || "http"); e.code = j.error; e.data = j; throw e; }
  return j;
}
function rvSave(){ try { if(rv.token) sessionStorage.setItem("pirque_rv", JSON.stringify({token:rv.token, correo:rv.correo})); else sessionStorage.removeItem("pirque_rv"); } catch(e) {} }
function rvReset(){ rv.token = null; rv.until = 0; rvSave(); }

async function gSendCode(){
  const t = T[lang], mail = (rv.step === "code" && rv.correo) ? rv.correo : $("#gEmail").value.trim().toLowerCase();
  if(!EMAIL_RE.test(mail)){ gSay(t.emBad, true); $("#gEmail").focus(); return; }
  const b1 = $("#gSend"), b2 = $("#gResend"); b1.disabled = true; b2.disabled = true; gSay(t.gSending);
  try {
    const j = await postJSON("/api/reviews/code", {correo:mail, l:lang});
    rv.correo = mail; rv.resendAt = Date.now() + (j.reenvio_ms || 60000); gShow("code"); gSay(""); $("#gCode").value = ""; $("#gCode").focus();
  } catch(e) {
    if(e.code === "reenvio"){ rv.correo = mail; rv.resendAt = Date.now() + ((e.data && e.data.espera_ms) || 60000); gShow("code"); gSay(t.gAlready); }
    else gSay(errMsg(e), true);
  } finally { b1.disabled = false; gTick(); }
}
async function gVerifyCode(){
  const t = T[lang], code = $("#gCode").value.replace(/\D/g, "");
  if(code.length !== 6){ gSay(t.gBadCode, true); $("#gCode").focus(); return; }
  const b = $("#gVerify"); b.disabled = true; gSay(t.gVerifying);
  try {
    const j = await postJSON("/api/reviews/verify", {correo:rv.correo, codigo:code});
    rv.token = j.token; rv.correo = j.correo || rv.correo; rv.until = Date.now() + (j.espera_ms || 0); rvSave(); gSay(""); gShow("ok");
  } catch(e) {
    if(e.code === "codigo_incorrecto"){ gSay(fill(t.gCodeBad, {n:(e.data && e.data.restantes) != null ? e.data.restantes : 0}), true); $("#gCode").select(); }
    else { gSay(errMsg(e), true); if(e.code === "sin_acceso" || e.code === "codigo_intentos") $("#gCode").value = ""; }
  } finally { b.disabled = false; }
}
$("#gSend").onclick = gSendCode;
$("#gResend").onclick = gSendCode;
$("#gVerify").onclick = gVerifyCode;
$("#gChange").onclick = () => { rv.correo = null; rv.resendAt = 0; gSay(""); gShow("email"); $("#gEmail").focus(); };
$("#gOut").onclick = () => { rvReset(); rv.correo = null; gSay(""); gShow("email"); };
$("#gEmail").onkeydown = e => { if(e.key === "Enter"){ e.preventDefault(); gSendCode(); } };
$("#gCode").onkeydown = e => { if(e.key === "Enter"){ e.preventDefault(); gVerifyCode(); } };
async function rvInit(){
  let s = null; try { s = JSON.parse(sessionStorage.getItem("pirque_rv") || "null"); } catch(e) {}
  gShow("email");
  if(!s || !s.token) return;
  try {
    const r = await fetch("/api/reviews/session", {headers:{"X-Review-Token":s.token, Accept:"application/json"}});
    const j = await r.json().catch(() => ({}));
    if(!r.ok) throw new Error();
    rv.token = s.token; rv.correo = j.correo || s.correo; rv.until = Date.now() + (j.espera_ms || 0); gShow("ok");
  } catch(e) { rvReset(); }
}

// Fotos de la reseña
function photosRender(){
  const t = T[lang];
  $("#rThumbs").innerHTML = photos.map((f, i) => `<li><img src="${purl(f)}" alt=""><button type="button" data-rm="${i}" aria-label="${t.rvPhotoDel}">×</button></li>`).join("");
  $("#rAdd").hidden = photos.length >= MAXP;
}
function photosClear(){ photoUrls.forEach(u => URL.revokeObjectURL(u)); photoUrls.clear(); photos = []; $("#rPhMsg").textContent = ""; photosRender(); }
$("#rAdd").onclick = () => $("#rFiles").click();
$("#rFiles").onchange = e => {
  const t = T[lang]; let bad = false;
  for(const f of e.target.files){
    if(!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > MAXMB * 1024 * 1024 || photos.length >= MAXP){ bad = true; continue; }
    photos.push(f);
  }
  e.target.value = ""; $("#rPhMsg").textContent = bad ? t.rvPhotoErr : ""; photosRender();
};
$("#rThumbs").onclick = e => { const b = e.target.closest("button[data-rm]"); if(!b) return; const f = photos.splice(+b.dataset.rm, 1)[0]; const u = photoUrls.get(f); if(u){ URL.revokeObjectURL(u); photoUrls.delete(f); } $("#rPhMsg").textContent = ""; photosRender(); };

// Fotos ya publicadas: se amplían al tocarlas
document.addEventListener("click", e => {
  const b = e.target.closest(".rpic"); if(!b) return;
  $("#rphImg").src = b.dataset.src; $("#rph").hidden = false; document.body.style.overflow = "hidden"; $("#rphX").focus();
});
function rphClose(){ $("#rph").hidden = true; $("#rphImg").removeAttribute("src"); if($("#modal").hidden && $("#emModal").hidden) document.body.style.overflow = ""; }
$("#rphX").onclick = rphClose;
$("#rph").onclick = e => { if(e.target.id === "rph") rphClose(); };

function rvUi(){
  const t = T[lang];
  $("#gHint").textContent = t.gHint; $("#gWarn").textContent = t.gWarn; $("#gEmailL").textContent = t.gEmailL; $("#gSend").textContent = t.gSend;
  $("#gCodeL").textContent = t.gCodeL; $("#gVerify").textContent = t.gVerify; $("#gChange").textContent = t.gChange; $("#gOut").textContent = t.gOut;
  $("#rPhL").textContent = t.rvPhotos; $("#rAdd").textContent = t.rvAddPhotos;
  $("#emT").textContent = t.emT; $("#emWhy").textContent = t.emWhy; $("#emL").textContent = t.emL; $("#emGo").textContent = t.emGo; $("#emBack").textContent = t.emBack;
  $("#rphX").setAttribute("aria-label", t.chClose);
  photosRender(); gShow(rv.step);
}

function closeModal(){ $("#modal").hidden = true; $("#mErr").hidden = true; document.body.style.overflow = ""; pending = null; }
$("#rform").onsubmit = e => {
  e.preventDefault();
  if(!rv.token) return;
  if(left() > 0){ tick(); return; }
  pending = {n:$("#rName").value.trim(), cc:$("#rCountry").value, s:+e.target.rate.value, t:$("#rText").value.trim(), l:lang, ph:photos.map(f => ({u:purl(f)}))};
  $("#mErr").hidden = true;
  $("#mPrev").innerHTML = revCard(pending);
  $("#modal").hidden = false; document.body.style.overflow = "hidden"; $("#mOk").focus();
};
$("#mEdit").onclick = closeModal;
$("#modal").onclick = e => { if(e.target.id === "modal") closeModal(); };
document.onkeydown = e => {
  if(e.key !== "Escape") return;
  if(!$("#rph").hidden) rphClose();
  else if(!$("#modal").hidden) closeModal();
  else if(!$("#emModal").hidden) emClose();
  else setChat(false);
};
$("#mOk").onclick = async () => {
  if(!pending || left() > 0) return;
  const t = T[lang], btn = $("#mOk"), txt = btn.textContent; btn.disabled = true; btn.textContent = t.rvPosting; $("#mErr").hidden = true;
  const fd = new FormData();
  fd.append("n", pending.n); fd.append("cc", pending.cc); fd.append("s", pending.s); fd.append("t", pending.t); fd.append("l", pending.l);
  photos.forEach(f => fd.append("fotos", f));
  try {
    const r = await fetch("/api/reviews", {method:"POST", headers:{"X-Review-Token":rv.token}, body:fd});
    const j = await r.json().catch(() => ({}));
    if(!r.ok){ const x = new Error(j.error || "http"); x.code = j.error; x.data = j; throw x; }
    REV.unshift(j.review);
    rv.until = Date.now() + (j.espera_ms || WAIT);
    closeModal(); $("#rform").reset(); photosClear(); thanks = true; render(); startTimer();
  } catch(x) {
    if(x.code === "sesion" || x.code === "sin_acceso"){ closeModal(); rvReset(); gShow("email"); gSay(errMsg(x), true); }
    else if(x.code === "espera"){ rv.until = Date.now() + ((x.data && x.data.espera_ms) || WAIT); closeModal(); startTimer(); }
    else { $("#mErr").textContent = x.code ? errMsg(x) : (ERR[lang] || ERR.es).net; $("#mErr").hidden = false; }
  } finally { btn.disabled = false; btn.textContent = txt; }
};
const chat = $("#chat"), dim = $("#dim"), fab = $("#waFab");
function setChat(open){
  chat.classList.toggle("open", open); dim.classList.toggle("on", open); fab.setAttribute("aria-expanded", open);
  if(open && matchMedia("(hover:hover)").matches) $("#chIn").focus({preventScroll:true});
}
function sendChat(){
  const v = $("#chIn").value.trim();
  if(!v){ $("#chIn").focus(); return; }
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(v)}`, "_blank");
  $("#chIn").value = ""; setChat(false);
}
fab.onclick = () => setChat(!chat.classList.contains("open"));
$("#chClose").onclick = () => setChat(false);
dim.onclick = () => setChat(false);
$("#chForm").onsubmit = e => { e.preventDefault(); sendChat(); };
$("#chIn").onkeydown = e => { if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); sendChat(); } };
const navLinks = [...document.querySelectorAll("nav a")];
let navLock = null, navT;
const setNav = id => navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + id));
const spy = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting && !navLock) setNav(en.target.id); }), {rootMargin:"-35% 0px -60% 0px"});
const navUnlock = () => { navLock = null; clearTimeout(navT); removeEventListener("scroll", navWatch); removeEventListener("wheel", navUnlock); removeEventListener("touchstart", navUnlock); };
const navWatch = () => { clearTimeout(navT); navT = setTimeout(navUnlock, 140); };
navLinks.forEach(a => a.addEventListener("click", () => {
  const id = (a.getAttribute("href") || "").slice(1); if(!id || !document.getElementById(id)) return;
  navUnlock(); navLock = id; setNav(id);
  addEventListener("scroll", navWatch, {passive:true}); addEventListener("wheel", navUnlock, {passive:true}); addEventListener("touchstart", navUnlock, {passive:true});
  navT = setTimeout(navUnlock, 140);
}));
["cabanas","pirque","experiencia","talleres","galeria","resenas","cerca"].forEach(id => spy.observe(document.getElementById(id)));
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if(!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const id = a.getAttribute("href").slice(1), el = id && document.getElementById(id);
  if(!el) return;
  e.preventDefault();
  el.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start"});
  history.replaceState(null, "", location.pathname + location.search);
});

const mainNav = document.querySelector("nav");
const onScroll = () => mainNav.classList.toggle("float", window.scrollY > 40);
addEventListener("scroll", onScroll, {passive:true}); onScroll();
const BK = {
 es:{when:"¿Cuándo vienes?",who:"¿Cuántas personas?",meals:"Comidas (opcional)",bf:"El desayuno ya está incluido",pick:"Elige tus fechas",outq:"¿salida?",pickIn:"Toca el día de llegada",pickOut:"Ahora toca el día de salida",clear:"Borrar fechas",g1:"huésped",gN:"huéspedes",n1:"noche",nN:"noches",gLess:"Menos huéspedes",gMore:"Más huéspedes",prev:"Mes anterior",next:"Mes siguiente",hint:"Elige tus fechas y consulta disponibilidad por WhatsApp.",tot:"Total",fit:"Capacidad máxima: {n} personas",pxT:"¿Cuántas personas?",pxL:["Niños","Adulto","Adulto mayor"],pxF:[["niño","niños"],["adulto","adultos"],["adulto mayor","adultos mayores"]],pxLess:"Menos",pxMore:"Más",pxOk:"Continuar",pxMax:"Máximo {n} personas por reserva",pxMin:"Elige al menos 1 persona",pxAdult:"La reserva debe incluir al menos 1 adulto o adulto mayor.",pxClose:"Cerrar",pxPick:"Elige cuántas personas"},
 en:{when:"When are you coming?",who:"How many people?",meals:"Meals (optional)",bf:"Breakfast is already included",pick:"Pick your dates",outq:"check-out?",pickIn:"Tap your check-in day",pickOut:"Now tap your check-out day",clear:"Clear dates",g1:"guest",gN:"guests",n1:"night",nN:"nights",gLess:"Fewer guests",gMore:"More guests",prev:"Previous month",next:"Next month",hint:"Pick your dates and check availability on WhatsApp.",tot:"Total",fit:"Maximum capacity: {n} guests",pxT:"How many people?",pxL:["Children","Adult","Senior"],pxF:[["child","children"],["adult","adults"],["senior","seniors"]],pxLess:"Fewer",pxMore:"More",pxOk:"Continue",pxMax:"Maximum {n} people per booking",pxMin:"Choose at least 1 person",pxAdult:"The booking must include at least 1 adult or senior.",pxClose:"Close",pxPick:"Select number of guests"},
 pt:{when:"Quando você vem?",who:"Quantas pessoas?",meals:"Refeições (opcional)",bf:"O café da manhã já está incluído",pick:"Escolha as datas",outq:"saída?",pickIn:"Toque no dia de chegada",pickOut:"Agora toque no dia de saída",clear:"Limpar datas",g1:"hóspede",gN:"hóspedes",n1:"noite",nN:"noites",gLess:"Menos hóspedes",gMore:"Mais hóspedes",prev:"Mês anterior",next:"Próximo mês",hint:"Escolha as datas e consulte a disponibilidade pelo WhatsApp.",tot:"Total",fit:"Capacidade máxima: {n} pessoas",pxT:"Quantas pessoas?",pxL:["Crianças","Adulto","Idoso"],pxF:[["criança","crianças"],["adulto","adultos"],["idoso","idosos"]],pxLess:"Menos",pxMore:"Mais",pxOk:"Continuar",pxMax:"Máximo de {n} pessoas por reserva",pxMin:"Escolha pelo menos 1 pessoa",pxAdult:"A reserva deve incluir pelo menos 1 adulto ou idoso.",pxClose:"Fechar",pxPick:"Escolha quantas pessoas"}
};
const pad2 = n => String(n).padStart(2, "0");
const isoOf = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const locOf = () => lang === "en" ? "en-US" : lang === "pt" ? "pt-BR" : "es-CL";
const fmtD = (s, o) => new Intl.DateTimeFormat(locOf(), o || {day:"numeric", month:"short"}).format(parseD(s));
const plural = (n, k) => n + " " + BK[lang][k + (n === 1 ? "1" : "N")];
const bk = {view:new Date()};
const PAX = {k:0, a:0, s:0}, PAX_KEYS = ["k","a","s"], PAX_MAX = 12; // niños, adulto, adulto mayor
function bookRender(){
  const b = BK[lang];
  $("#bkWhen").textContent = b.when; $("#bkWho").textContent = b.who; $("#bkMeals").textContent = b.meals; $("#bkBf").textContent = b.bf;
  paxBuild();
  if(!$("#cal").hidden) calDraw();
  bookUpdate();
}
function bookUpdate(){
  const b = BK[lang], t = T[lang], i = $("#dIn").value, o = $("#dOut").value, g = +$("#guests").value;
  const n = i && o ? Math.round((parseD(o) - parseD(i)) / 864e5) : 0;
  $("#dVal").innerHTML = i ? `${fmtD(i)} → ${o ? fmtD(o) : `<span class="ph0">${b.outq}</span>`}${n ? ` · ${plural(n, "n")}` : ""}` : `<span class="ph0">${b.pick}</span>`;
  $("#gVal").innerHTML = paxTotal() ? paxText(" · ") : `<span class="ph0">${b.pxPick}</span>`; paxRefresh();
  const meals = [$("#xl").checked && t.lunch, $("#xd").checked && t.dinner].filter(Boolean);
  const sum = $("#sSum"); sum.classList.remove("err");
  sum.textContent = n ? [plural(n, "n"), paxText(", "), ...meals].filter(Boolean).join(" · ") : b.hint;
  if(paxTotal() > 0 && paxAdults() < 1){ sum.textContent = b.pxAdult; sum.classList.add("err"); }
}
function calDraw(){
  const b = BK[lang], cal = $("#cal"), i = $("#dIn").value, o = $("#dOut").value, td = isoOf(new Date());
  const two = matchMedia("(min-width:760px)").matches, v = bk.view, now = new Date(), minV = new Date(now.getFullYear(), now.getMonth(), 1);
  const wd = Array.from({length:7}, (_, k) => new Intl.DateTimeFormat(locOf(), {weekday:"narrow"}).format(new Date(2024, 0, 1 + k)));
  const month = off => {
    const d = new Date(v.getFullYear(), v.getMonth() + off, 1), first = (d.getDay() + 6) % 7, days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    let cells = "<span></span>".repeat(first);
    for(let k = 1; k <= days; k++){
      const s = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(k)}`, cls = ["dy"];
      if(s === td) cls.push("t"); if(s === i) cls.push("s"); if(s === o) cls.push("e");
      if(i && !o && s === i) cls.push("x"); if(i && o && s > i && s < o) cls.push("r");
      cells += `<button type="button" class="${cls.join(" ")}" data-d="${s}"${s < td ? " disabled" : ""} aria-label="${fmtD(s, {weekday:"long", day:"numeric", month:"long", year:"numeric"})}" aria-pressed="${s === i || s === o}">${k}</button>`;
    }
    return `<div class="cmo"><h4>${new Intl.DateTimeFormat(locOf(), {month:"long", year:"numeric"}).format(d)}</h4><div class="cw">${wd.map(x => `<span>${x}</span>`).join("")}</div><div class="cd">${cells}</div></div>`;
  };
  cal.innerHTML = `<div class="calbar"><button type="button" class="calnav" data-nav="-1" aria-label="${b.prev}"${v <= minV ? " disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="calmonths">${month(0)}${two ? month(1) : ""}</div><button type="button" class="calnav" data-nav="1" aria-label="${b.next}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="calfoot"><span role="status">${!i || o ? b.pickIn : b.pickOut}</span>${i ? `<button type="button" data-clear>${b.clear}</button>` : ""}</div>`;
}
// Al abrir el calendario: deslizar suave hasta dejar centrado el bloque "fechas + calendario"
function centerDates(){
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const f = $(".st-d"), c = $("#cal");
    if(!f) return;
    const rf = f.getBoundingClientRect(), rc = c.hidden ? rf : c.getBoundingClientRect();
    const top = Math.min(rf.top, rc.top), h = Math.max(rf.bottom, rc.bottom) - top;
    const vh = innerHeight, hdr = 76 + SAT; // espacio de la barra superior fija
    const want = Math.max(hdr, (vh - h) / 2);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({top: Math.max(0, scrollY + top - want), left: 0, behavior: reduce ? "auto" : "smooth"});
  }));
}
function calOpen(open){
  const cal = $("#cal");
  if(open && cal.hidden){ const i = $("#dIn").value, base = i ? parseD(i) : new Date(); bk.view = new Date(base.getFullYear(), base.getMonth(), 1); calDraw(); }
  cal.hidden = !open; $("#dBtn").setAttribute("aria-expanded", open);
  if(open) centerDates();
}
function needPax(){
  const s = $("#sSum"); s.textContent = paxTotal() < 1 ? BK[lang].pxMin : BK[lang].pxAdult; s.classList.add("err");
  pkOpen(true);
}
function needDates(){
  const s = $("#sSum"); s.textContent = T[lang].need; s.classList.add("err");
  calOpen(true);
}
$("#dBtn").onclick = () => calOpen($("#cal").hidden);
$("#cal").addEventListener("click", e => {
  const cal = $("#cal"), nav = e.target.closest("[data-nav]");
  if(nav){ bk.view = new Date(bk.view.getFullYear(), bk.view.getMonth() + +nav.dataset.nav, 1); calDraw(); const nb = cal.querySelector(`[data-nav="${nav.dataset.nav}"]`); if(nb && !nb.disabled) nb.focus(); return; }
  if(e.target.closest("[data-clear]")){ $("#dIn").value = ""; $("#dOut").value = ""; calDraw(); bookUpdate(); return; }
  const d = e.target.closest(".dy"); if(!d || d.disabled) return;
  const s = d.dataset.d, i = $("#dIn").value, o = $("#dOut").value;
  if(!i || o || s <= i){ $("#dIn").value = s; $("#dOut").value = ""; calDraw(); const nd = cal.querySelector(`[data-d="${s}"]`); if(nd) nd.focus(); }
  else { $("#dOut").value = s; calOpen(false); $("#dBtn").focus(); }
  bookUpdate();
});
$("#cal").addEventListener("mouseover", e => {
  const d = e.target.closest(".dy"), i = $("#dIn").value;
  if(!i || $("#dOut").value) return;
  document.querySelectorAll("#cal .dy").forEach(x => x.classList.toggle("pv", !!d && d.dataset.d > i && x.dataset.d > i && x.dataset.d <= d.dataset.d));
});
$("#cal").addEventListener("mouseleave", () => document.querySelectorAll("#cal .dy.pv").forEach(x => x.classList.remove("pv")));
document.addEventListener("click", e => { const p = e.composedPath(); if(!$("#cal").hidden && !p.includes($("#cal")) && !p.includes($("#dBtn"))) calOpen(false); });
addEventListener("keydown", e => { if(e.key === "Escape" && !$("#cal").hidden){ calOpen(false); $("#dBtn").focus(); } });
matchMedia("(min-width:760px)").addEventListener("change", () => { if(!$("#cal").hidden) calDraw(); });
// ===== Personas: niños / adulto / adulto mayor, en un cuadro centrado (PC y móvil) =====
const paxTotal = () => PAX.k + PAX.a + PAX.s;
const paxAdults = () => PAX.a + PAX.s; // una reserva necesita al menos 1 adulto o adulto mayor
function paxText(sep){
  const f = BK[lang].pxF;
  return PAX_KEYS.map((k, i) => PAX[k] ? `${PAX[k]} ${f[i][PAX[k] === 1 ? 0 : 1]}` : "").filter(Boolean).join(sep);
}
const paxMsg = () => `${paxTotal()} (${paxText(", ")})`;
function paxBuild(){
  const b = BK[lang];
  $("#pkT").textContent = b.pxT; $("#pkOk").textContent = b.pxOk; $("#pkX").setAttribute("aria-label", b.pxClose);
  $("#pkRows").innerHTML = PAX_KEYS.map((k, i) => `<div class="pk-row"><span class="pk-l">${b.pxL[i]}</span><div class="pk-ctl">`
    + `<button type="button" data-k="${k}" data-d="-1" aria-label="${b.pxLess} ${b.pxF[i][1]}">&minus;</button>`
    + `<output data-o="${k}" aria-live="polite">0</output>`
    + `<button type="button" data-k="${k}" data-d="1" aria-label="${b.pxMore} ${b.pxF[i][1]}">+</button></div></div>`).join("");
  paxRefresh();
}
function paxRefresh(){
  const b = BK[lang], t = paxTotal();
  $("#guests").value = t;
  PAX_KEYS.forEach(k => {
    const o = document.querySelector(`#pkRows [data-o="${k}"]`); if(o) o.textContent = PAX[k];
    const m = document.querySelector(`#pkRows [data-k="${k}"][data-d="-1"]`), p = document.querySelector(`#pkRows [data-k="${k}"][data-d="1"]`);
    if(m) m.disabled = PAX[k] <= 0; if(p) p.disabled = t >= PAX_MAX;
  });
  $("#pkOk").disabled = t < 1 || paxAdults() < 1;
  $("#pkNote").textContent = t < 1 ? (pkNeed ? b.pxMin : "") : paxAdults() < 1 ? b.pxAdult : t >= PAX_MAX ? fill(b.pxMax, {n: PAX_MAX}) : "";
}
let pkBack = null, pkSnap = null, pkNeed = false;
function pkOpen(need){
  pkNeed = need === true; paxRefresh();
  pkBack = document.activeElement; pkSnap = {...PAX};
  $("#pkBd").classList.add("on"); $("#pk").classList.add("on");
  $("#gBtn").setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden";
  setTimeout(() => $("#pkX").focus({preventScroll: true}), 60);
}
function pkClose(){
  $("#pkBd").classList.remove("on"); $("#pk").classList.remove("on");
  $("#gBtn").setAttribute("aria-expanded", "false"); document.body.style.overflow = "";
  bookUpdate();
  (pkBack || $("#gBtn")).focus({preventScroll: true});
}
$("#gBtn").onclick = () => pkOpen();
$("#pkX").onclick = $("#pkBd").onclick = pkClose;
$("#pkOk").onclick = pkClose;
$("#pk").addEventListener("click", e => { if(e.target.id === "pk") pkClose(); });
$("#pkRows").addEventListener("click", e => {
  const bt = e.target.closest("button[data-k]"); if(!bt || bt.disabled) return;
  const k = bt.dataset.k, d = +bt.dataset.d;
  if(d > 0 && paxTotal() >= PAX_MAX) return;
  PAX[k] = Math.max(0, PAX[k] + d); paxRefresh();
});
document.addEventListener("keydown", e => {
  if(!$("#pk").classList.contains("on")) return;
  if(e.key === "Escape"){ pkClose(); return; }
  if(e.key !== "Tab") return;
  const f = [...$("#pk").querySelectorAll("button:not(:disabled)")]; if(!f.length) return;
  const a = f[0], z = f[f.length - 1];
  if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
  else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
});
$("#xl").onchange = $("#xd").onchange = bookUpdate;

{
  const place = () => { const top = $(".top").offsetHeight + 22; document.querySelectorAll(".deco").forEach(e => e.style.top = top + "px"); };
  place(); addEventListener("load", place); addEventListener("resize", place);
}
{
  const hero = $(".hero");
  const pin = () => { if(!$("#cal").hidden) return; hero.style.removeProperty("--hh"); hero.style.setProperty("--hh", hero.offsetHeight + "px"); };
  new ResizeObserver(pin).observe(hero); addEventListener("load", pin); pin();
}
const ERR = {
  es:{net:"No pudimos publicar tu reseña. Revisa tu conexión e inténtalo de nuevo.",wait:"Ya publicaste varias reseñas hace poco. Inténtalo de nuevo más tarde."},
  en:{net:"We couldn't post your review. Check your connection and try again.",wait:"You've posted several reviews recently. Please try again later."},
  pt:{net:"Não foi possível publicar sua avaliação. Verifique sua conexão e tente novamente.",wait:"Você publicou várias avaliações há pouco. Tente novamente mais tarde."}
};
const getJSON = url => { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); return fetch(url, {signal:c.signal, headers:{Accept:"application/json"}}).then(r => { if(!r.ok) throw new Error(r.status); return r.json(); }).finally(() => clearTimeout(t)); };
const applyWa = () => { $("#waBtn").href = `https://wa.me/${WHATSAPP}`; };
async function loadRemote(){
  const [g, r, c, k] = await Promise.allSettled([getJSON("/api/gallery"), getJSON("/api/reviews"), getJSON("/api/config"), getJSON("/api/cards")]);
  if(k.status === "fulfilled" && k.value && typeof k.value === "object" && !Array.isArray(k.value)) CARDS = k.value;
  GAL = g.status === "fulfilled" && Array.isArray(g.value) ? g.value : GAL_FALLBACK;
  REV = r.status === "fulfilled" && Array.isArray(r.value) ? r.value : REVIEWS;
  if(c.status === "fulfilled" && c.value && /^[1-9]\d{7,14}$/.test(c.value.whatsapp || "")) WHATSAPP = c.value.whatsapp;
  remoteReady = true; applyWa(); render();
}
applyWa();
const nl = navigator.language.slice(0,2); lang = nl === "es" ? "es" : nl === "pt" ? "pt" : "en";
render();
startTimer();
rvInit();
loadRemote();

const sfT = document.createElement("div"), sfB = document.createElement("div");
sfT.className = "sfade sf-t"; sfB.className = "sfade sf-b";
[sfT, sfB].forEach(e => { e.setAttribute("aria-hidden", "true"); document.body.appendChild(e); });
let lastY = scrollY, fadeT;
addEventListener("scroll", () => {
  const y = scrollY, d = y - lastY;
  if(Math.abs(d) < 3) return;
  lastY = y;
  const maxY = document.documentElement.scrollHeight - innerHeight;
  sfT.classList.toggle("on", d > 0 && y > 60);
  sfB.classList.toggle("on", d < 0 && y < maxY - 60);
  clearTimeout(fadeT);
  fadeT = setTimeout(() => { sfT.classList.remove("on"); sfB.classList.remove("on"); }, 900);
}, {passive:true});

const cta = $("#ctaBtn"), cslot = $("#ctaSlot"), bdim = $("#bdim"), srch = $("#search");
let cfl = false, cmT, slotW = 0, spotOn = false;
const isMob = () => innerWidth <= 860;
function ctaMeasure(){ if(cfl) return; cslot.style.width = cta.offsetWidth + "px"; cslot.style.height = cta.offsetHeight + "px"; slotW = cta.offsetWidth; }
function ctaPlace(){
  if(cfl){ const w = isMob() ? 52 : slotW, m = isMob() ? 10 : innerWidth * .05; cta.style.top = ((isMob() ? 14 : 24) + SAT) + "px"; cta.style.left = (innerWidth - w - m) + "px"; }
  else { const r = cslot.getBoundingClientRect(); cta.style.top = r.top + "px"; cta.style.left = r.left + "px"; }
}
function setCta(f){
  if(f === cfl) return;
  cfl = f; clearTimeout(cmT); cta.classList.add("moving"); cta.classList.toggle("float", f); ctaPlace();
  cmT = setTimeout(() => { cta.classList.remove("moving"); if(!cfl){ ctaMeasure(); ctaPlace(); } }, 800);
}
addEventListener("scroll", () => { setCta(scrollY > 40); ctaPlace(); spotPos(); }, {passive:true});
addEventListener("resize", () => { ctaMeasure(); ctaPlace(); spotPos(); });
addEventListener("load", () => { ctaMeasure(); ctaPlace(); });
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ctaMeasure(); ctaPlace(); });
{ const _al = afterLang; afterLang = function(){ _al(); requestAnimationFrame(() => { ctaMeasure(); ctaPlace(); spotPos(); }); }; }
ctaMeasure(); ctaPlace(); setCta(scrollY > 40);
function spotPos(){
  if(!spotOn) return;
  const r = srch.getBoundingClientRect(), p = 12;
  bdim.style.left = r.left - p + "px"; bdim.style.top = r.top - p + "px"; bdim.style.width = r.width + p * 2 + "px"; bdim.style.height = r.height + p * 2 + "px";
}
function spot(on){
  spotOn = on; if(on) spotPos();
  bdim.classList.toggle("on", on); srch.classList.toggle("spot", on);
}
new ResizeObserver(spotPos).observe(srch);
let ctaTok = 0;
function scrollSettled(){
  return new Promise(res => {
    let last = scrollY, stable = 0; const t0 = performance.now();
    (function loop(){ if(scrollY === last) stable++; else { stable = 0; last = scrollY; } if(stable >= 8 || performance.now() - t0 > 2500) res(); else requestAnimationFrame(loop); })();
  });
}
cta.addEventListener("click", async e => {
  e.preventDefault(); const tok = ++ctaTok; spot(false);
  srch.scrollIntoView({behavior:"smooth", block:"center"});
  await scrollSettled();
  if(tok === ctaTok) spot(true);
});
document.addEventListener("click", e => { if(spotOn && !e.composedPath().includes(srch) && !e.composedPath().includes(cta)) spot(false); });
addEventListener("keydown", e => { if(e.key === "Escape" && spotOn) spot(false); });
$("#goBtn").addEventListener("click", () => spot(false));

const lb = $("#lb"); let lbi = 0;
function lbShow(i){
  lbi = (i + GAL.length) % GAL.length;
  const x = X[lang], c = GAL[lbi].ci != null ? x.cap[GAL[lbi].ci] : "", img = $("#lbImg");
  img.src = "assets/gallery/" + GAL[lbi].f; img.alt = galAlt(lbi, x);
  img.classList.remove("swap"); void img.offsetWidth; img.classList.add("swap");
  $("#lbCap").textContent = (c ? c + " · " : "") + (lbi + 1) + "/" + GAL.length;
  [lbi + 1, lbi - 1].forEach(k => { new Image().src = "assets/gallery/" + GAL[(k + GAL.length) % GAL.length].f; });
}
function lbOpen(i){ lbShow(i); lb.hidden = false; document.body.style.overflow = "hidden"; requestAnimationFrame(() => lb.classList.add("on")); $("#lbX").focus({preventScroll:true}); }
function lbClose(){ lb.classList.remove("on"); document.body.style.overflow = ga.hidden ? "" : "hidden"; setTimeout(() => { if(!lb.classList.contains("on")) lb.hidden = true; }, 350); }
$("#gal").addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if(b) lbOpen(+b.dataset.i); });
$("#lbX").onclick = lbClose; $("#lbP").onclick = () => lbShow(lbi - 1); $("#lbN").onclick = () => lbShow(lbi + 1);
lb.addEventListener("click", e => { if(e.target === lb) lbClose(); });
addEventListener("keydown", e => { if(lb.hidden) return; if(e.key === "Escape") lbClose(); else if(e.key === "ArrowLeft") lbShow(lbi - 1); else if(e.key === "ArrowRight") lbShow(lbi + 1); });
// (sin deslizar para cambiar de foto: así se puede hacer zoom con los dedos sin que cambie la foto; se cambia solo con las flechas)

const ga = $("#ga"), gaBtn = $("#galAll"), gaGrid = $("#gaGrid");
const gaLock = ["header.top", "nav", "main", "footer", "#waFab", "#igFab", "#chat"].map(s => document.querySelector(s)).filter(Boolean);
let gaIO = null, gaT;
function gaWatch(){
  if(gaIO) gaIO.disconnect();
  const items = [...gaGrid.children]; items.forEach(f => f.classList.remove("in"));
  gaIO = new IntersectionObserver(es => {
    let k = 0;
    es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach(e => { e.target.style.setProperty("--s", 480 + Math.min(k++ * 70, 700) + "ms"); e.target.classList.add("in"); gaIO.unobserve(e.target); });
  }, {root: ga, rootMargin: "0px 0px -4% 0px", threshold: .08});
  items.forEach(f => gaIO.observe(f));
}
function gaOpen(){
  clearTimeout(gaT);
  ga.hidden = false; ga.scrollTop = 0; gaWatch(); void ga.offsetWidth;
  ga.classList.add("on"); $("#gaBd").classList.add("on"); document.body.style.overflow = "hidden";
  gaLock.forEach(e => e.inert = true); gaBtn.setAttribute("aria-expanded", "true");
  setTimeout(() => $("#gaX").focus({preventScroll:true}), 350);
}
function gaClose(){
  ga.classList.remove("on"); $("#gaBd").classList.remove("on"); document.body.style.overflow = "";
  gaLock.forEach(e => e.inert = false); gaBtn.setAttribute("aria-expanded", "false"); gaBtn.focus({preventScroll:true});
  clearTimeout(gaT); gaT = setTimeout(() => { if(!ga.classList.contains("on")){ ga.hidden = true; if(gaIO) gaIO.disconnect(); } }, 900);
}
gaBtn.onclick = gaOpen; $("#gaX").onclick = gaClose;
gaGrid.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if(b) lbOpen(+b.dataset.i); });
addEventListener("keydown", e => { if(e.key === "Escape" && !ga.hidden && lb.hidden) gaClose(); });

{
  const secs = [...document.querySelectorAll("main .sec")];
  let raf = 0;
  const pick = () => {
    raf = 0; let best = null, bv = 0;
    secs.forEach(s => { const r = s.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if(v > bv){ bv = v; best = s; } });
    secs.forEach(s => s.classList.toggle("focus", s === best));
  };
  const req = () => { if(!raf) raf = requestAnimationFrame(pick); };
  addEventListener("scroll", req, {passive:true}); addEventListener("resize", req); addEventListener("load", req);
  pick();
}

{
  const c = $("#cert"); let last = null;
  const open = () => { last = document.activeElement; c.hidden = false; void c.offsetWidth; c.classList.add("on"); document.body.style.overflow = "hidden"; $("#certX").focus({preventScroll:true}); };
  const close = () => { c.classList.remove("on"); document.body.style.overflow = ""; setTimeout(() => { if(!c.classList.contains("on")) c.hidden = true; }, 400); if(last) last.focus({preventScroll:true}); };
  $("#trustBtn").onclick = open; $("#fSeal").onclick = open; $("#certX").onclick = close;
  c.addEventListener("click", e => { if(e.target === c) close(); });
  addEventListener("keydown", e => { if(e.key === "Escape" && !c.hidden) close(); });
}

// Carrusel de cabañas (móvil): puntos que indican cuál se está viendo
(() => {
  const g = $("#cabins"); if(!g) return;
  const dots = document.createElement("div");
  dots.className = "cdots"; dots.setAttribute("aria-hidden", "true");
  dots.innerHTML = CABINS.map(() => "<i></i>").join("");
  g.after(dots);
  const upd = () => {
    const cs = [...g.children]; if(!cs.length) return;
    const mid = g.scrollLeft + g.clientWidth / 2; let k = 0, best = 1e9;
    cs.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if(d < best){ best = d; k = i; } });
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === k));
  };
  g.addEventListener("scroll", upd, {passive: true});
  addEventListener("resize", upd);
  new MutationObserver(upd).observe(g, {childList: true});
  upd();
})();

// Enlaces con ancla (por ejemplo, el botón del correo de reseñas: /#resenas).
// La página se abre arriba del todo y luego baja suavemente hasta la sección. El destino se recalcula
// en cada paso, así que si las imágenes terminan de cargar durante el recorrido, igual llega al lugar correcto.
// Si la persona mueve la página por su cuenta, el recorrido se cancela.
(function(){
  const h = location.hash; if(!h || h.length < 2) return;
  let el = null; try { el = document.querySelector(h); } catch(e) { return; }
  if(!el) return;
  try { history.scrollRestoration = "manual"; } catch(e) {}
  try { history.replaceState(null, "", location.pathname + location.search); } catch(e) {} // evita el salto brusco del navegador
  window.scrollTo({top: 0, behavior: "instant"});
  let stop = false;
  const evs = ["wheel", "touchstart", "keydown", "mousedown"];
  const quit = () => { stop = true; };
  evs.forEach(ev => window.addEventListener(ev, quit, {passive: true, once: true}));
  const pad = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const target = () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad());
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function start(){
    if(stop) return;
    if(reduce){ window.scrollTo({top: target(), behavior: "instant"}); return; }
    const from = window.scrollY, t0 = performance.now(), dur = Math.min(2600, Math.max(1400, Math.abs(target() - from) * 0.35));
    (function paso(now){
      if(stop) return;
      const k = Math.min(1, (now - t0) / dur);
      window.scrollTo({top: from + (target() - from) * ease(k), behavior: "instant"});
      if(k < 1) requestAnimationFrame(paso);
      else { window.scrollTo({top: target(), behavior: "instant"}); evs.forEach(ev => window.removeEventListener(ev, quit)); }
    })(t0);
  }
  const lanzar = () => setTimeout(start, 700); // un momento para ver el inicio de la página antes de bajar
  if(document.readyState === "complete") lanzar(); else window.addEventListener("load", lanzar);
})();
