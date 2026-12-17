// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
/* Tutorial de reserva paso a paso.
   - Primera visita: nube de bienvenida junto a "Reservar".
   - Al presionar "Reservar": guía por cada campo (llegada, salida, personas, comidas, buscar).
   - Salir (Esc, X o tocar fuera) NO es saltar: al volver a presionar "Reservar" reaparece.
   - "Saltar explicación" lo apaga hasta que se recargue la página (solo vive en memoria). */
(function(){
  "use strict";
  var KEY = "pirque_tour2", cta = document.getElementById("ctaBtn");
  if(!cta) return;
  (function(){ try{ var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "css/tutorial.css?v=20261119d"; document.head.appendChild(l); }catch(e){} })();
  var confirmado = false, saltado = false, completo = false, abierto = false, paso = 0, token = 0, raf = 0, objetivo = cta, ini = {}, pend = false, pkVisto = false, calPrev = null, calT = 0, limpiaT = 0, centrarOrig = null, quieto = false, lado = "", rtk = 0;

  var TX = {
    es: {
      al: "Cómo reservar", ok: "Entendido, reservar", next: "Siguiente", back: "Atrás", end: "Terminar", skip: "Saltar explicación", close: "Cerrar", of: "Paso {n} de {t}",
      note: "¿Lo saltaste por error? Recarga la página para volver a verlo.", sin: "Saltar este paso (opcional)",
      nb: { t: "¿Cómo Reservar?", b: "Presione <b>Reservar</b> para ver, paso a paso, cómo realizar su reserva." },
      nk: { t: "¿Omitió la explicación por error?", b: "Recargue la página y podrá volver a verla." },
      i0: { t: "¿Cómo reservar?", b: "<ol><li><i>1</i><span>Elige tus <b class=\"k1\">fechas</b> de llegada y salida</span></li><li><i>2</i><span>Indica <b class=\"k2\">cuántas personas</b> vienen (al menos <b class=\"k2\">un adulto</b>)</span></li><li><i>3</i><span>Pulsa <b class=\"k3\">Ver alojamientos</b> y confirma por <b class=\"k1\">WhatsApp</b></span></li></ol>" },
      s: [
        { t: "Fecha de llegada", b: "Toca <b class=\"k2\">Elige tus fechas</b> y marca el día en que <b class=\"k1\">llegas</b>.", c: "Toca en el calendario el día en que <b class=\"k1\">llegas</b>.", h: "Hazlo tú ahora: avanzo contigo." },
        { t: "Fecha de salida", b: "Ahora toca el día en que <b class=\"k1\">te vas</b>. Así sabemos cuántas <b class=\"k2\">noches</b> te quedas.", c: "Ahora toca el día en que <b class=\"k1\">te vas</b>.", h: "Al elegirlo seguimos con las personas." },
        { t: "Personas", b: "Toca <b class=\"k2\">Elige cuántas personas</b> e indica quiénes vienen. Debe ir al menos <b class=\"k1\">un adulto</b>.", h: "Con un adulto aparecerá el botón Siguiente." },
        { t: "Comidas (opcional)", b: "El desayuno ya está incluido. <b class=\"k2\">Almuerzo</b> y <b class=\"k2\">cena</b> tienen un <b class=\"k3\">costo adicional</b>: pregunta el valor por <b class=\"k1\">WhatsApp</b>.", h: "Es opcional: puede pulsar Siguiente sin elegir nada." },
        { t: "Ver alojamientos", b: "Pulsa <b class=\"k1\">Ver alojamientos</b> para consultar disponibilidad y reservar por <b class=\"k2\">WhatsApp</b>.", h: "Pruébalo: pulsa el botón." }
      ]
    },
    en: {
      al: "How to book", ok: "Got it, book now", next: "Next", back: "Back", end: "Finish", skip: "Skip explanation", close: "Close", of: "Step {n} of {t}",
      note: "Skipped by mistake? Reload the page to see it again.", sin: "Skip this step (optional)",
      nb: { t: "How to Book?", b: "Press <b>Book now</b> to see, step by step, how to make your booking." },
      nk: { t: "Skipped the explanation by mistake?", b: "Reload the page and you can watch it again." },
      i0: { t: "How to book", b: "<ol><li><i>1</i><span>Pick your <b class=\"k1\">arrival and departure dates</b></span></li><li><i>2</i><span>Tell us <b class=\"k2\">how many people</b> are coming (at least <b class=\"k2\">one adult</b>)</span></li><li><i>3</i><span>Tap <b class=\"k3\">See stays</b> and confirm on <b class=\"k1\">WhatsApp</b></span></li></ol>" },
      s: [
        { t: "Arrival date", b: "Tap <b class=\"k2\">Pick your dates</b> and mark the day you <b class=\"k1\">arrive</b>.", c: "Tap the day you <b class=\"k1\">arrive</b> on the calendar.", h: "Do it now: I'll follow along." },
        { t: "Departure date", b: "Now tap the day you <b class=\"k1\">leave</b>, so we know how many <b class=\"k2\">nights</b> you stay.", c: "Now tap the day you <b class=\"k1\">leave</b>.", h: "Once you pick it, we move on to guests." },
        { t: "Guests", b: "Tap <b class=\"k2\">Choose how many people</b> and say who is coming. At least <b class=\"k1\">one adult</b> is required.", h: "With one adult, the Next button will appear." },
        { t: "Meals (optional)", b: "Breakfast is already included. <b class=\"k2\">Lunch</b> and <b class=\"k2\">dinner</b> have an <b class=\"k3\">extra cost</b>: ask for the price on <b class=\"k1\">WhatsApp</b>.", h: "It is optional: you can press Next without choosing." },
        { t: "See stays", b: "Tap <b class=\"k1\">See stays</b> to check availability and book through <b class=\"k2\">WhatsApp</b>.", h: "Try it: press the button." }
      ]
    },
    pt: {
      al: "Como reservar", ok: "Entendi, reservar", next: "Próximo", back: "Voltar", end: "Concluir", skip: "Pular explicação", close: "Fechar", of: "Passo {n} de {t}",
      note: "Pulou por engano? Recarregue a página para ver de novo.", sin: "Pular este passo (opcional)",
      nb: { t: "Como Reservar?", b: "Toque em <b>Reservar</b> para ver, passo a passo, como fazer a sua reserva." },
      nk: { t: "Pulou a explicação por engano?", b: "Recarregue a página e poderá vê-la novamente." },
      i0: { t: "Como reservar", b: "<ol><li><i>1</i><span>Escolha as <b class=\"k1\">datas</b> de chegada e saída</span></li><li><i>2</i><span>Informe <b class=\"k2\">quantas pessoas</b> vêm (pelo menos <b class=\"k2\">um adulto</b>)</span></li><li><i>3</i><span>Toque em <b class=\"k3\">Ver acomodações</b> e confirme pelo <b class=\"k1\">WhatsApp</b></span></li></ol>" },
      s: [
        { t: "Data de chegada", b: "Toque em <b class=\"k2\">Escolha as datas</b> e marque o dia em que <b class=\"k1\">chega</b>.", c: "Toque no calendário o dia em que <b class=\"k1\">chega</b>.", h: "Faça agora: eu acompanho." },
        { t: "Data de saída", b: "Agora toque no dia em que <b class=\"k1\">sai</b>, para sabermos quantas <b class=\"k2\">noites</b> fica.", c: "Agora toque no dia em que <b class=\"k1\">sai</b>.", h: "Ao escolher, seguimos com as pessoas." },
        { t: "Pessoas", b: "Toque em <b class=\"k2\">Escolha quantas pessoas</b> e informe quem vem. É preciso pelo menos <b class=\"k1\">um adulto</b>.", h: "Com um adulto, o botão Próximo vai aparecer." },
        { t: "Refeições (opcional)", b: "O café da manhã já está incluído. <b class=\"k2\">Almoço</b> e <b class=\"k2\">jantar</b> têm <b class=\"k3\">custo adicional</b>: pergunte o valor pelo <b class=\"k1\">WhatsApp</b>.", h: "É opcional: pode tocar em Próximo sem escolher." },
        { t: "Ver acomodações", b: "Toque em <b class=\"k1\">Ver acomodações</b> para consultar a disponibilidade e reservar pelo <b class=\"k2\">WhatsApp</b>.", h: "Experimente: toque no botão." }
      ]
    }
  };
  function L(){ var l = (typeof lang !== "undefined" && lang) || document.documentElement.lang || "es"; return TX[l] || TX.es; }
  function $(s){ return document.querySelector(s); }
  function objetivos(){ return [$("#dBtn"), $("#dBtn"), $("#gBtn"), $(".st-m"), $("#goBtn")]; }
  function calAbierto(){ var c = $("#cal"); return !!c && !c.hidden; }
  function pkAbierto(){ var k = $("#pk"); return !!k && k.classList.contains("on"); }

  var barra = document.createElement("div"); barra.className = "tk-pkbar";
  var catch_ = document.createElement("div"), dim = document.createElement("div"), ring = document.createElement("div"), box = document.createElement("div"), blk = [];
  catch_.className = "tk-catch"; dim.className = "tk-dim"; ring.className = "tk-ring"; box.className = "tk";
  for(var q = 0; q < 4; q++){ var d = document.createElement("div"); d.className = "tk-blk"; d.setAttribute("aria-hidden", "true"); blk.push(d); }
  dim.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true"); catch_.setAttribute("aria-hidden", "true");

  function listo(){
    if(paso === 1) return !!$("#dIn").value;
    if(paso === 2) return !!$("#dOut").value;
    if(paso === 3) return typeof paxAdults === "function" && paxAdults() >= 1;
    return true;
  }
  function estado(){
    if(paso < 1 || paso === L().s.length) return null;
    if(confirmado) return "yes";
    if(paso === 1) return !listo() ? "off" : ($("#dIn").value !== ini.di ? "yes" : "nx");
    if(paso === 2) return !listo() ? "off" : ($("#dOut").value !== ini.dout ? "yes" : "nx");
    if(paso === 3) return listo() ? "nx" : "off";
    return "nx";
  }
  function refrescarBoton(){
    var e = estado(); if(!e) return;
    [box, barra].forEach(function(c){
      var b = c.querySelector(".tk-ok"); if(!b) return; var ant = b.getAttribute("data-e");
      if(ant === e) return; b.setAttribute("data-e", e);
      b.classList.remove("tk-off", "tk-nx", "tk-yes", "tk-anim", "tk-in"); b.classList.add("tk-" + e);
      b.setAttribute("aria-disabled", e === "off" ? "true" : "false");
      if(ant){ void b.offsetWidth; b.classList.add(e === "yes" ? "tk-anim" : "tk-in"); }
    });
  }
  function mini(){ return (paso === 1 || paso === 2) && (calAbierto() || listo()); }
  function cuerpo(){ var s = L().s[paso - 1]; return (mini() && s.c) ? s.c : s.b; }

  function accHTML(n){
    var x = L();
    return "<div class=\"tk-act\"><div class=\"tk-row\">" + (paso > 1 ? "<button type=\"button\" class=\"tk-back\">" + x.back + "</button>" : "") +
      "<button type=\"button\" class=\"tk-ok" + (paso === n ? "" : " tk-off") + "\" aria-disabled=\"" + (paso === n ? "false" : "true") + "\">" + (paso === n ? x.end : "<span class=\"tk-dots3\" aria-hidden=\"true\"><i></i><i></i><i></i></span><svg class=\"tk-chk\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"/></svg><span class=\"tk-t\">" + x.next + "</span>") + "</button></div>" +
      "<button type=\"button\" class=\"tk-skip\">" + x.skip + "</button></div>";
  }
  function pintar(){
    var x = L(), n = x.s.length, h;
    box.setAttribute("role", paso === 0 ? "dialog" : "region"); box.setAttribute("aria-modal", paso === 0 ? "true" : "false");
    if(paso === 0) h = "<h2>" + x.i0.t + "</h2>" + x.i0.b + "<div class=\"tk-act\"><button type=\"button\" class=\"tk-ok\">" + x.ok + "</button>";
    else {
      var s = x.s[paso - 1];
      h = "<p class=\"tk-n\">" + x.of.replace("{n}", paso).replace("{t}", n) + "</p><h2>" + s.t + "</h2><p class=\"tk-b\" aria-live=\"polite\">" + cuerpo() + "</p>" +
          "<p class=\"tk-hint\">" + s.h + "</p><div class=\"tk-dots\" aria-hidden=\"true\">";
      for(var i = 1; i <= n; i++) h += "<u" + (i === paso ? " class=\"on\"" : "") + "></u>";
      h += "</div>" + accHTML(n, false);
    }
    if(paso === 0) h += "<button type=\"button\" class=\"tk-skip\">" + x.skip + "</button></div>";
    box.innerHTML = "<button type=\"button\" class=\"tk-x\" aria-label=\"" + x.close + "\">×</button>" + h;
    box.setAttribute("aria-label", x.al); box.classList.toggle("mini", mini());
    poneBarra(); refrescarBoton();
  }
  // en el paso de personas, los controles también viven dentro del recuadro de elección
  function poneBarra(){
    var pb = document.querySelector("#pk .pk-box");
    if(paso === 3 && pb){ if(!barra.parentNode || barra.parentNode !== pb) pb.appendChild(barra); barra.innerHTML = accHTML(L().s.length); document.documentElement.classList.add("tk-pkstep"); }
    else quitaBarra();
  }
  function quitaBarra(){ barra.classList.remove("tk-out"); document.documentElement.classList.remove("tk-pkstep"); if(barra.parentNode) barra.parentNode.removeChild(barra); barra.innerHTML = ""; }
  function textoVivo(){
    if(paso < 1) return; var b = box.querySelector(".tk-b"); if(b) b.innerHTML = cuerpo(); box.classList.toggle("mini", mini());
  }

  // zona iluminada: el campo (y el calendario si está abierto)
  function zona(){
    if(congelaZona) return congelaZona;
    var r = objetivo.getBoundingClientRect();
    if((paso === 1 || paso === 2) && calAbierto()) return $("#cal").getBoundingClientRect();
    return r;
  }
  function poner(decidir){
    if(!objetivo) return;
    var r = zona(), p = paso === 0 ? 6 : 8, esCta = paso === 0, rad = esCta ? 99 : Math.min(22, r.height / 2 + 6);
    var hl = r.left - p, ht = r.top - p, hw = r.width + p * 2, hh = r.height + p * 2;
    if(sinFoco){ hl = r.left + r.width / 2; ht = r.top + r.height / 2; hw = 0; hh = 0; }
    [dim, ring].forEach(function(e){ e.style.left = hl + "px"; e.style.top = ht + "px"; e.style.width = hw + "px"; e.style.height = hh + "px"; e.style.borderRadius = rad + "px"; });
    var g = blk; g[0].style.cssText = "left:0;top:0;width:100%;height:" + Math.max(0, ht) + "px";
    g[1].style.cssText = "left:0;top:" + (ht + hh) + "px;width:100%;height:" + Math.max(0, innerHeight - ht - hh) + "px";
    g[2].style.cssText = "left:0;top:" + ht + "px;width:" + Math.max(0, hl) + "px;height:" + hh + "px";
    g[3].style.cssText = "left:" + (hl + hw) + "px;top:" + ht + "px;width:" + Math.max(0, innerWidth - hl - hw) + "px;height:" + hh + "px";
    if(quieto && decidir !== "fuerza") return;
    var w = Math.min(340, innerWidth - 20), m = 10; box.style.width = w + "px"; box.style.maxHeight = ""; box.style.overflowY = "";
    var cx = r.left + r.width / 2, left = esCta ? Math.min(Math.max(m, r.right - w), innerWidth - w - m) : Math.min(Math.max(m, cx - w / 2), innerWidth - w - m);
    var h = box.offsetHeight, abajo = innerHeight - r.bottom - 22, arriba = r.top - 22, sube;
    if(esCta) lado = "abajo"; else { if(decidir || !lado) lado = (abajo < h + 6 && arriba > abajo) ? "arriba" : "abajo"; }
    sube = lado === "arriba";
    var room = sube ? arriba : abajo;
    if(h > room - 6){ box.style.maxHeight = Math.max(160, room - 6) + "px"; box.style.overflowY = "auto"; h = box.offsetHeight; }
    box.classList.toggle("up", sube);
    var top = sube ? r.top - 18 - h : r.bottom + 18; top = Math.min(Math.max(8, top), innerHeight - Math.min(h, innerHeight - 16) - 8);
    box.style.left = left + "px"; box.style.top = top + "px";
    var tx = Math.min(w - 30, Math.max(30, cx - left)); box.style.setProperty("--tx", tx + "px"); box.style.transformOrigin = Math.round(tx) + "px " + (sube ? "100%" : "0");
  }

  // desplazamiento propio (curva suave y duración conocida): no depende de la detección del scroll del navegador
  function deslizar(dy){
    return new Promise(function(res){
      var max = Math.max(0, document.documentElement.scrollHeight - innerHeight), a = scrollY; if(limiteMax !== null) max = Math.min(max, limiteMax); var b0 = a, b = Math.max(0, Math.min(max, a + dy));
      if(Math.abs(b - a) < 2) return res();
      var quieta = document.documentElement.classList.contains("no-anim") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      if(quieta){ window.scrollTo({ top: b, left: 0, behavior: "instant" }); return res(); }
      var dur = Math.min(1100, 480 + Math.abs(b - a) * 0.8), t0 = performance.now();
      (function f(t){
        if(!abierto) return res();
        var k = Math.min(1, (t - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        window.scrollTo({ top: a + (b - a) * e, left: 0, behavior: "instant" });
        if(k < 1) requestAnimationFrame(f); else res();
      })(t0);
    });
  }
  // centra en pantalla el campo y su nube (zona visible entre la barra superior y el borde inferior)
  function tope(){
    var base = innerWidth > 860 ? 104 : 80, n = $("nav"), b = base;
    if(n){ var r = n.getBoundingClientRect(); if(r.height > 0 && r.bottom > 0 && r.top < 200) b = Math.max(b, r.bottom + 14); }
    return Math.min(b, innerHeight * 0.3);
  }
  function encuadrar(){
    var r = zona(), h = box.offsetHeight, tp = tope(), banda = innerHeight - tp - 14, total = r.height + 22 + h;
    var arriba = total >= banda ? tp : tp + (banda - total) / 2, dy = r.top - arriba;
    if(Math.abs(dy) < 14) dy = 0;
    return deslizar(dy);
  }
  // evita que la página "salte" hacia arriba cuando el calendario se cierra y el documento se acorta
  function fijarAlto(){ var b = document.body; if(b.getAttribute("data-tkh")) return; b.setAttribute("data-tkh", b.style.minHeight || "-"); b.style.minHeight = document.documentElement.scrollHeight + "px"; }
  function soltarAlto(){ var b = document.body, v = b.getAttribute("data-tkh"); if(v === null) return; b.removeAttribute("data-tkh"); b.style.minHeight = v === "-" ? "" : v; }
  function asentar(){ return Promise.resolve(); }

  // vigilar lo que hace la persona y avanzar sola
  function avanzar(n){ if(pend) return; pend = true; var tk = token; setTimeout(function(){ if(tk === token && abierto){ var pr = ir(n); if(pr && pr.catch) pr.catch(function(e){ console.error("tutorial", e && e.message); }); } }, n === 3 ? 2300 : 1400); }
  var limiteMax = null;
  function alturaFinal(){ var b = document.body, v = b.style.minHeight; b.style.minHeight = ""; var m = Math.max(0, document.documentElement.scrollHeight - innerHeight); b.style.minHeight = v; return m; }
  var centrado = false, sinFoco = false, congelaZona = null, diferido = false, enSecuencia = false, calOrig = null;
  function centrarCampo(){
    var tk = token; centrado = true; sinFoco = true; dim.classList.add("tk-soft"); ring.classList.add("tk-soft"); ring.style.opacity = "0";
    var fin = function(){
      if(tk !== token || !abierto){ sinFoco = false; return; }
      sinFoco = false; ring.style.opacity = "";
      setTimeout(function(){ dim.classList.remove("tk-soft"); ring.classList.remove("tk-soft"); }, 800);
    };
    setTimeout(function(){
      if(tk !== token || !abierto){ sinFoco = false; return; }
      var r = objetivo.getBoundingClientRect(), tp = tope(), tb = box.getBoundingClientRect().top;
      var meta = tp + Math.max(10, (tb - tp - r.height) / 2); if(meta + r.height > tb - 16) meta = Math.max(tp + 6, tb - 16 - r.height);
      var dy = r.top - meta; if(Math.abs(dy) < 14) return setTimeout(fin, 250);
      deslizar(dy).then(function(){ setTimeout(fin, 120); });
    }, 480);
  }
  function vigilar(){
    var pkA = pkAbierto();
    if(pkA){ pkVivo = true; } else if(pkVivo){
      pkVivo = false; pkFin = Date.now() + 560;
      if(paso === 3 && !pend){ var tkp = token; setTimeout(function(){ if(tkp === token && abierto && paso === 3 && !pend && !pkAbierto()){ quieto = false; poner(true); box.classList.add("on"); } }, 600); }
    }
    var lejos = (pkA || Date.now() < pkFin) && paso >= 1;
    [dim, ring, box].forEach(function(e){ e.classList.toggle("tk-away", lejos); });
    blk.forEach(function(e){ e.style.pointerEvents = lejos ? "none" : ""; });
    if(paso < 1) return;
    refrescarBoton();
    var ca = calAbierto();

    if(ca !== calPrev && paso <= 2 && listo()){ calPrev = ca; }   // ya eligió: la nube se queda quieta mostrando el ticket
    else if(ca !== calPrev){ calPrev = ca; if(paso <= 2){ quieto = true; if(ca){ box.classList.add("tk-corta"); dim.classList.remove("tk-soft"); ring.classList.remove("tk-soft"); dim.classList.add("tk-rapido"); ring.classList.add("tk-rapido"); var rb = objetivo.getBoundingClientRect(); congelaZona = { left: rb.left, top: rb.top, right: rb.right, bottom: rb.bottom, width: rb.width, height: rb.height }; dim.classList.remove("on"); } box.classList.remove("on"); } if(ca && paso <= 2) fijarAlto(); clearTimeout(calT); if(paso <= 2 && !pend) calT = setTimeout(function(){ if(abierto) reenfocar(ca); }, 120); else textoVivo(); }
    if(pend) return;
    var di = $("#dIn").value, dout = $("#dOut").value;
    if(paso === 1 && di && di !== ini.di) avanzar(2);
    else if(paso === 2 && dout && dout !== ini.dout) salidaElegida();
  }
  function bucle(){ if(!abierto) return; vigilar(); poner(); raf = requestAnimationFrame(bucle); }

  var esperar = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  // oculta la nube, mueve la página con calma y vuelve a mostrarla ya en su lugar (sin saltos visibles)
  async function reenfocar(abre){
    var tk = token, my = ++rtk, vivo = function(){ return tk === token && my === rtk && abierto; };
    quieto = true; box.classList.remove("on");
    if(abre){   // el calendario se abre: la luz se apaga, la página se acomoda y luego luz y nube se encienden juntas (igual que entre pasos)
      dim.classList.remove("tk-soft"); ring.classList.remove("tk-soft"); dim.classList.remove("on");
      await esperar(420); if(!vivo()) return;
      congelaZona = null;   // la luz ya está apagada del todo: recién ahora el foco se va al calendario
      textoVivo(); poner("fuerza"); await encuadrar(); if(!vivo()) return;
      poner("fuerza"); poner("fuerza"); await esperar(120); if(!vivo()) return;
      box.classList.remove("tk-corta"); dim.classList.remove("tk-rapido"); ring.classList.remove("tk-rapido"); void box.offsetWidth;
      dim.classList.add("on"); box.classList.add("on"); quieto = false; poner(true);
      return;
    } else {
    sinFoco = true; ring.style.opacity = "0"; dim.classList.add("tk-soft"); ring.classList.add("tk-soft");   // el foco se recoge mientras la página se acomoda
    await esperar(460); if(!vivo()) return;
    textoVivo(); poner("fuerza"); await encuadrar(); if(!vivo()) return;
    poner("fuerza"); poner("fuerza");
    await esperar(80); if(!vivo()) return;
    sinFoco = false; ring.style.opacity = "";   // el foco se abre ya en su lugar, sin moverse
    await esperar(420); if(!vivo()) return;
    }
    box.classList.remove("tk-corta"); box.classList.add("on"); quieto = false; poner(true);
    setTimeout(function(){ if(!sinFoco){ dim.classList.remove("tk-soft"); ring.classList.remove("tk-soft"); } }, 800);
  }
  async function ir(n){
    var tk = ++token; rtk++; pend = false; pkVisto = false; quieto = true; paso = n; lado = ""; confirmado = false; centrado = false; ring.style.opacity = "";
    ini = { di: $("#dIn").value, dout: $("#dOut").value };
    box.classList.remove("tk-corta"); box.classList.remove("on"); var habia = dim.classList.contains("on"); dim.classList.remove("on");
    if(habia || n > 0) { await esperar(420); if(tk !== token || !abierto) return; }
    congelaZona = null; if(sinFoco){ sinFoco = false; setTimeout(function(){ dim.classList.remove("tk-soft"); ring.classList.remove("tk-soft"); }, 900); }
    catch_.style.display = n === 0 ? "" : "none"; blk.forEach(function(e){ e.style.display = n === 0 ? "none" : ""; });
    if(n === 0){ objetivo = cta; }
    else {
      objetivo = objetivos()[n - 1]; if(!objetivo) return cerrar(false);
      calPrev = calAbierto();
    }
    pintar(); poner("fuerza");
    if(n > 0){
      if(n >= 3) limiteMax = alturaFinal();   // se desplaza hasta donde de verdad llega la página, así al soltar el alto no hay un segundo salto
      await encuadrar(); limiteMax = null; if(tk !== token || !abierto) return;
      if(n >= 3) soltarAlto();
      pintar(); poner("fuerza");
    }
    dim.classList.add("on"); await esperar(120); if(tk !== token || !abierto) return;
    quieto = false; poner(true); box.classList.add("on");
    if(n === 0){ var ok = box.querySelector(".tk-ok"); if(ok) ok.focus({ preventScroll: true }); }
  }

  function limpiar(){
    clearTimeout(limpiaT); limpiaT = 0;
    [catch_, dim, ring, box].concat(blk).forEach(function(e){ if(e.parentNode) e.parentNode.removeChild(e); e.classList.remove("tk-away"); e.style.pointerEvents = ""; });
    ring.style.opacity = ""; dim.classList.remove("on"); box.classList.remove("on"); quitaBarra();
  }
  function montar(){
    limpiar(); nubeQuitar();
    document.body.appendChild(catch_); blk.forEach(function(e){ document.body.appendChild(e); }); document.body.appendChild(dim); document.body.appendChild(ring); document.body.appendChild(box);
    addEventListener("keydown", tecla, true); addEventListener("resize", poner);
    document.documentElement.classList.add("tk-lock");
    var db = $("#dBtn"); if(db) db.focus = function(){ HTMLElement.prototype.focus.call(this, { preventScroll: true }); };   // main.js enfoca este botón al cerrar el calendario y eso movía la página
    if(typeof window.calOpen === "function" && !calOrig){
      calOrig = window.calOpen;
      window.calOpen = function(abrir){
        if(abrir === false && abierto && paso === 2 && $("#dOut").value && $("#dOut").value !== ini.dout){ diferido = true; return; }
        return calOrig.apply(this, arguments);
      };
    }
    if(typeof window.pkOpen === "function" && !pkOrig){
      pkOrig = window.pkOpen;
      window.pkOpen = function(){
        var args = arguments, me = this;
        if(!abierto || paso !== 3 || pkDif) return pkOrig.apply(me, args);
        pkDif = true; quieto = true; box.classList.remove("on");
        var tk = token, mi = ++secTk;
        setTimeout(function(){ pkDif = false; if(tk === token && mi === secTk && abierto){ barra.classList.remove("tk-out"); barra.style.animation = "none"; void barra.offsetWidth; barra.style.animation = ""; pkOrig.apply(me, args); } }, 480);
      };
    }
    if(typeof window.centerDates === "function" && !centrarOrig){ centrarOrig = window.centerDates; window.centerDates = function(){}; }
    abierto = true; raf = requestAnimationFrame(bucle);
  }
  function cerrar(marcar){
    if(!abierto) return; abierto = false; token++; cancelAnimationFrame(raf); clearTimeout(calT);
    if(marcar === "skip") saltado = true; else if(marcar === "done") completo = true;
    dim.classList.remove("on"); box.classList.remove("on"); ring.style.opacity = "0"; soltarAlto(); var db2 = $("#dBtn"); if(db2) delete db2.focus; if(centrarOrig){ window.centerDates = centrarOrig; centrarOrig = null; }
    if(pkOrig){ window.pkOpen = pkOrig; pkOrig = null; pkDif = false; }
    if(calOrig){ window.calOpen = calOrig; if(diferido){ try{ calOrig(false); }catch(e){} } calOrig = null; diferido = false; } congelaZona = null; enSecuencia = false;
    document.documentElement.classList.remove("tk-lock");
    removeEventListener("keydown", tecla, true); removeEventListener("resize", poner);
    catch_.style.pointerEvents = "none"; blk.forEach(function(e){ e.style.pointerEvents = "none"; });
    setTimeout(quitaBarra, 400); limpiaT = setTimeout(limpiar, 950);
  }
  function tecla(e){
    if(e.key === "Escape"){ if(pkAbierto()) return; e.preventDefault(); cerrar(false); }
    else if(e.key === "Tab" && paso === 0){ var b = box.querySelectorAll("button"); if(!b.length) return; var a = document.activeElement;
      if(e.shiftKey && a === b[0]){ e.preventDefault(); b[b.length - 1].focus(); } else if(!e.shiftKey && a === b[b.length - 1]){ e.preventDefault(); b[0].focus(); } else if(!box.contains(a)){ e.preventDefault(); b[0].focus(); } }
  }

  // al volver a un paso de fechas se borra lo elegido desde ahí, para que el próximo día tocado cuente como llegada (o salida) y no se confunda
  function reiniciarFechas(dest){
    if(dest > 2) return;
    var i = $("#dIn"), o = $("#dOut"); if(!i || !o) return;
    if(dest === 1) i.value = ""; o.value = "";
    try{ if(typeof calDraw === "function") calDraw(); if(typeof bookUpdate === "function") bookUpdate(); }catch(e){}
  }
  // abrir/cerrar el calendario con la función original de la página
  function calendario(abrir){ var f = calOrig || window.calOpen; if(typeof f === "function") f(abrir); }
  var secTk = 0, pkVivo = false, pkFin = 0, pkOrig = null, pkDif = false;
  function calendarioCierra(mi){
    var c = $("#cal"); if(!c || c.hidden) return Promise.resolve();
    var r = c.getBoundingClientRect();
    congelaZona = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    c.classList.add("tk-cierra"); dim.classList.add("tk-soft"); ring.classList.add("tk-soft"); sinFoco = true;   // el foco se recoge junto con el calendario (no queda un cuadro vacío iluminado)
    return esperar(420).then(function(){ c.classList.remove("tk-cierra"); if(mi !== secTk) return; calendario(false); diferido = false; });
  }
  // Salida elegida: 1) se ve el ticket, 2) se cierra la nube, 3) se cierra el calendario, 4) la página sube, 5) se abre el paso siguiente
  async function salidaElegida(){
    if(pend) return; pend = true; quieto = true;
    var tk = token, mi = ++secTk, vivo = function(){ return tk === token && mi === secTk && abierto; };
    await esperar(1100); if(!vivo()) return;
    box.classList.remove("on"); await esperar(520); if(!vivo()) return;
    await calendarioCierra(mi); if(!vivo()) return;
    await esperar(260); if(!vivo()) return;
    var pr = ir(3); if(pr && pr.catch) pr.catch(function(e){ console.error("tutorial", e && e.message); });
  }
  // Atrás: 1) se cierra la ventana del tutorial, 2) se abre el calendario (si toca), 3) se abre la nube del paso anterior
  async function volver(){
    pend = true; quieto = true;
    var tk = token, mi = ++secTk, de = paso, dest = Math.max(1, paso - 1), vivo = function(){ return tk === token && mi === secTk && abierto; };
    box.classList.remove("on"); barra.classList.add("tk-out"); await esperar(400); if(!vivo()) return;
    if(de === 3 && pkAbierto()){ var x2 = $("#pkX"); if(x2) x2.click(); await esperar(560); if(!vivo()) return; }
    if(dest <= 2){
      reiniciarFechas(dest);
      if(!calAbierto()){ dim.classList.remove("on"); calendario(true); await esperar(520); if(!vivo()) return; }
    }
    var pr = ir(dest); if(pr && pr.catch) pr.catch(function(e){ console.error("tutorial", e && e.message); });
  }
  async function confirmar(){
    if(pend) return; confirmado = true; pend = true; refrescarBoton();
    var tk = token, mi = ++secTk, sig = paso + 1, de = paso, vivo = function(){ return tk === token && mi === secTk && abierto; };
    await esperar(1150); if(!vivo()) return;
    if(de === 3 && pkAbierto()){
      barra.classList.add("tk-out"); await esperar(430); if(!vivo()) return;
      var ok = $("#pkOk"); if(ok && !ok.disabled) ok.click(); await esperar(600); if(!vivo()) return;
    }
    var pr = ir(sig); if(pr && pr.catch) pr.catch(function(e){ console.error("tutorial", e && e.message); });
  }
  function acciones(e){
    e.stopPropagation();
    var n = L().s.length;
    if(e.target.closest(".tk-skip")){ cerrar("skip"); setTimeout(notaSaltado, 800); }
    else if(e.target.closest(".tk-x")) cerrar(false);
    else if(e.target.closest(".tk-back")) volver();
    else if(e.target.closest(".tk-ok")){
      if(paso === n){ cerrar("done"); return; }
      var st = estado(); if(st === "off") sacudir(); else if(st === "nx") confirmar();
    }
  }
  box.addEventListener("click", acciones); barra.addEventListener("click", acciones);
  // nube de aviso junto a "Reservar" (sin oscurecer la página): aparece, se queda un rato y se va sola
  var nubeEl = null, pulsoEl = null, nubeT = 0, nubeRaf = 0;
  var IC = {
    cal: "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15\" rx=\"2.5\"/><path d=\"M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4\"/></svg>",
    info: "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5M12 7.6v.1\"/></svg>"
  };
  function nubeQuitar(){
    clearTimeout(nubeT); cancelAnimationFrame(nubeRaf);
    var e = nubeEl, p = pulsoEl; nubeEl = pulsoEl = null;
    [e, p].forEach(function(x){ if(!x) return; x.classList.remove("on"); setTimeout(function(){ if(x.parentNode) x.parentNode.removeChild(x); }, 900); });
  }
  function nube(dato, icono, ms, conPulso){
    if(abierto) return; nubeQuitar();
    var e = document.createElement("div"); e.className = "tk-nube"; e.setAttribute("role", "status"); e.style.setProperty("--dur", ms + "ms");
    e.innerHTML = "<span class=\"tk-ni\">" + IC[icono] + "</span><span class=\"tk-nt\"><b>" + dato.t + "</b><span>" + dato.b + "</span></span><span class=\"tk-nbar\" aria-hidden=\"true\"></span>";
    document.body.appendChild(e); nubeEl = e; var cur = null;
    if(conPulso){ var pl = document.createElement("div"); pl.className = "tk-pulso"; pl.setAttribute("aria-hidden", "true"); document.body.appendChild(pl); pulsoEl = pl; }
    (function seguir(){
      if(nubeEl !== e) return;
      var r = cta.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, ow = cta.offsetWidth, oh = cta.offsetHeight;
      var w = Math.min(340, innerWidth - 20), left = Math.min(Math.max(10, cx + ow / 2 - w), innerWidth - w - 10);
      var ty = cy + oh / 2 + 18;
      if(cur === null) cur = { x: left, y: ty }; else { cur.x += (left - cur.x) * .22; cur.y += (ty - cur.y) * .22; if(Math.abs(left - cur.x) < .1) cur.x = left; if(Math.abs(ty - cur.y) < .1) cur.y = ty; }
      left = cur.x;
      e.style.width = w + "px"; e.style.left = left + "px"; e.style.top = cur.y + "px"; e.style.setProperty("--tx", Math.min(w - 28, Math.max(28, cx - left)) + "px");
      nubeRaf = requestAnimationFrame(seguir);
    })();
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ e.classList.add("on"); if(pulsoEl) pulsoEl.classList.add("on"); }); });
    e.addEventListener("click", nubeQuitar);
    nubeT = setTimeout(nubeQuitar, ms);
  }
  function notaSaltado(){ nube(L().nk, "info", 10000, false); }

  document.addEventListener("click", function(e){
    var dia = abierto && e.target.closest && e.target.closest("#cal .dy");   // se detecta antes de que la página redibuje el calendario
    if(dia && paso === 2) quieto = true;   // el calendario puede cerrarse: congelar la nube antes
    if(dia) setTimeout(function(){
      if(!abierto || pend) return;
      if(paso === 1 && $("#dIn").value && !$("#dOut").value) avanzar(2);
      else if(paso === 2 && box.classList.contains("on")) quieto = false;
    }, 0);
    if(abierto && paso >= 1 && paso <= 2 && e.target.closest && e.target.closest("#dBtn")){ quieto = true; box.classList.remove("on"); }
  }, true);
  function sacudir(){ box.classList.remove("nudge"); void box.offsetWidth; box.classList.add("nudge"); }
  // fuera de la zona iluminada: en la bienvenida sale (sin saltar); en los pasos solo avisa con un pequeño rebote
  blk.forEach(function(e){ e.addEventListener("click", function(ev){ ev.stopPropagation(); sacudir(); }); });
  catch_.addEventListener("click", function(e){
    if(paso === 0 && objetivo){ var r = objetivo.getBoundingClientRect(); if(e.clientX >= r.left - 6 && e.clientX <= r.right + 6 && e.clientY >= r.top - 6 && e.clientY <= r.bottom + 6){ ir(1); return; } }
    cerrar(false);
  });

  // "Reservar": si el tutorial no fue saltado ni completado, guía paso a paso (sustituye al salto normal)
  cta.addEventListener("click", function(e){
    nubeQuitar();
    if(saltado || completo) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(abierto){ if(paso === 0) ir(1); return; }
    if(document.querySelector(".a11y-panel.open")) { var s = document.getElementById("search"); if(s) s.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    montar(); ir(1);
  }, true);
  // último paso: al pulsar "Ver alojamientos" con todo completo, el tutorial termina y sigue su curso normal
  var go = document.getElementById("goBtn"), finalizando = false;
  // Último paso: 1) se va la ventana del tutorial, 2) se aclara toda la página, 3) sigue la acción normal de "Ver alojamientos"
  async function finalizar(){
    finalizando = true; pend = true; quieto = true; var tk = token, mi = ++secTk;
    box.classList.remove("on"); await esperar(480);
    if(tk !== token || mi !== secTk || !abierto){ finalizando = false; return; }
    dim.classList.remove("on"); ring.style.opacity = "0"; await esperar(1000);
    if(tk !== token || mi !== secTk || !abierto){ finalizando = false; return; }
    cerrar("done"); finalizando = false;
    await esperar(300); if(go) go.click();
  }
  if(go) go.addEventListener("click", function(e){
    if(!abierto || paso !== 5) return;
    var ok = $("#dIn").value && $("#dOut").value && typeof paxTotal === "function" && paxTotal() >= 1 && typeof paxAdults === "function" && paxAdults() >= 1;
    if(!ok) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(!finalizando) finalizar();
  }, true);

  if(typeof afterLang === "function"){ var _al = afterLang; afterLang = function(){ _al(); if(abierto && box.classList.contains("on")){ pintar(); poner(); } }; }

  // aviso de bienvenida: aparece cada vez que se carga la página, sin oscurecerla
  function bienvenida(){
    if(saltado || completo || abierto) return;
    window.scrollTo(0, 0); nube(L().nb, "cal", 12000, false);
  }
  function iniciar(){ setTimeout(bienvenida, 1400); }
  if(document.readyState === "complete") iniciar(); else addEventListener("load", iniciar);
})();
