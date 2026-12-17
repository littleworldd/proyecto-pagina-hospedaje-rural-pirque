// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
// Accesibilidad (parte 2): botón y panel de ajustes. Se carga DESPUÉS de main.js.
(function(){
  var X = window.A11Y; if(!X) return;
  var A = X.prefs, $ = function(s, r){ return (r || document).querySelector(s); };
  var T = {
    es: { btn: "Accesibilidad", title: "Accesibilidad", sub: "Ajusta la página a como te acomode. Se guarda en este dispositivo.", close: "Cerrar", size: "Tamaño del texto", dec: "Hacer el texto más chico", inc: "Hacer el texto más grande", on: "Activado", off: "Desactivado", reset: "Restablecer todo",
      contrast: "Alto contraste", dark: "Modo oscuro", gray: "Escala de grises", font: "Letra más legible", space: "Más espacio en el texto", links: "Resaltar enlaces", cursor: "Cursor grande", ruler: "Regla de lectura", noanim: "Quitar animaciones", noanimS: "Más fluida en equipos lentos",
      level: "Texto al {n}%" },
    en: { btn: "Accessibility", title: "Accessibility", sub: "Adjust the page to suit you. Saved on this device.", close: "Close", size: "Text size", dec: "Make text smaller", inc: "Make text larger", on: "On", off: "Off", reset: "Reset everything",
      contrast: "High contrast", dark: "Dark mode", gray: "Grayscale", font: "More readable font", space: "More text spacing", links: "Highlight links", cursor: "Large cursor", ruler: "Reading ruler", noanim: "Remove animations", noanimS: "Smoother on slow devices",
      level: "Text at {n}%" },
    pt: { btn: "Acessibilidade", title: "Acessibilidade", sub: "Ajuste a página como preferir. Fica salvo neste dispositivo.", close: "Fechar", size: "Tamanho do texto", dec: "Diminuir o texto", inc: "Aumentar o texto", on: "Ativado", off: "Desativado", reset: "Restaurar tudo",
      contrast: "Alto contraste", dark: "Modo escuro", gray: "Escala de cinza", font: "Fonte mais legível", space: "Mais espaço no texto", links: "Destacar links", cursor: "Cursor grande", ruler: "Régua de leitura", noanim: "Remover animações", noanimS: "Mais fluida em aparelhos lentos",
      level: "Texto a {n}%" }
  };
  var L = function(){ var l = typeof lang !== "undefined" ? lang : document.documentElement.lang; return T[l] || T.es; };
  var svg = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var IC = {
    main: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="7" r="1.2" fill="currentColor" stroke="none"/><path d="M7 10.2l5 1 5-1M12 11.2v3.2M9.6 18.6l2.4-4.2 2.4 4.2"/>',
    contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/>',
    dark: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',
    gray: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M20.5 3.5v17h-17z" fill="currentColor" stroke="none" opacity=".55"/>',
    font: '<path d="M4.5 19L12 5l7.5 14M8 14h8"/>',
    space: '<path d="M3 5h18M3 19h18M12 8.5v7M9.5 11l2.5-2.5 2.5 2.5M9.5 13l2.5 2.5 2.5-2.5"/>',
    links: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    cursor: '<path d="M5.5 3l13 6.5-5.8 1.8-1.9 5.9z"/>',
    ruler: '<rect x="3" y="9" width="18" height="6" rx="1.5"/><path d="M3 4.5h18M3 19.5h18" opacity=".5"/>',
    noanim: '<circle cx="12" cy="12" r="9"/><path d="M9.5 8v8M14.5 8v8"/>',
    reset: '<path d="M4 12a8 8 0 112.6 5.9M4 6v6h6"/>',
    size: '<path d="M3.5 18l4.5-12 4.5 12M5.2 14h5.6M15 18l3-8 3 8M16.2 16h3.6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  var TOG = ["contrast", "dark", "gray", "font", "space", "links", "cursor", "ruler", "noanim"];

  // --- botón (escritorio: junto a "Reservar" · celular: burbuja) ---
  var btn = document.createElement("button");
  btn.type = "button"; btn.id = "a11yBtn"; btn.className = "a11y-btn";
  btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "a11yPanel");
  btn.innerHTML = svg(IC.main) + '<span></span>';
  document.body.appendChild(btn);

  // --- panel ---
  var back = document.createElement("div"); back.className = "a11y-back"; back.id = "a11yBack"; back.hidden = true;
  var panel = document.createElement("div"); panel.className = "a11y-panel"; panel.id = "a11yPanel";
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-labelledby", "a11yTitle"); panel.hidden = true;
  document.body.appendChild(back); document.body.appendChild(panel);

  function pintar(){
    var t = L(), n = X.niveles[A.ts];
    btn.setAttribute("aria-label", t.btn); btn.querySelector("span").textContent = t.btn;
    var h = '<div class="a11y-head"><div><h2 id="a11yTitle">' + t.title + '</h2><p>' + t.sub + '</p></div><button type="button" class="a11y-x" id="a11yX" aria-label="' + t.close + '">' + svg(IC.close) + '</button></div>';
    h += '<div class="a11y-size"><span class="a11y-ic">' + svg(IC.size) + '</span><div class="a11y-sl"><b>' + t.size + '</b><small id="a11yLv">' + t.level.replace("{n}", n) + '</small></div>' +
      '<button type="button" class="a11y-step" data-st="-1" aria-label="' + t.dec + '"' + (A.ts <= 0 ? " disabled" : "") + '>A−</button>' +
      '<button type="button" class="a11y-step" data-st="1" aria-label="' + t.inc + '"' + (A.ts >= X.niveles.length - 1 ? " disabled" : "") + '>A+</button></div>';
    h += '<div class="a11y-grid">';
    TOG.forEach(function(k){
      h += '<button type="button" class="a11y-tg' + (k === "noanim" ? " wide" : "") + '" data-k="' + k + '" aria-pressed="' + (A[k] ? "true" : "false") + '"><span class="a11y-ic">' + svg(IC[k]) + '</span><span class="a11y-tx"><b>' + t[k] + '</b><small>' + (k === "noanim" ? t.noanimS + " · " : "") + (A[k] ? t.on : t.off) + '</small></span><i class="a11y-sw" aria-hidden="true"></i></button>';
    });
    h += '</div><button type="button" class="a11y-reset" id="a11yReset">' + svg(IC.reset) + t.reset + '</button>';
    panel.innerHTML = h;
  }

  var abierto = false;
  function abrir(){
    if(abierto) return; abierto = true; pintar(); lugar();
    panel.hidden = false; back.hidden = false;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ panel.classList.add("on"); back.classList.add("on"); }); });
    btn.setAttribute("aria-expanded", "true");
    setTimeout(function(){ var f = $(".a11y-step:not([disabled]), .a11y-tg", panel); if(f) f.focus({ preventScroll: true }); }, 60);
  }
  function cerrar(volver){
    if(!abierto) return; abierto = false;
    panel.classList.remove("on"); back.classList.remove("on"); btn.setAttribute("aria-expanded", "false");
    var dur = document.documentElement.classList.contains("no-anim") ? 0 : 320;
    setTimeout(function(){ if(!abierto){ panel.hidden = true; back.hidden = true; } }, dur);
    if(volver !== false) btn.focus({ preventScroll: true });
  }
  btn.addEventListener("click", function(){ abierto ? cerrar() : abrir(); });
  back.addEventListener("click", function(){ cerrar(); });
  document.addEventListener("keydown", function(e){
    if(!abierto) return;
    if(e.key === "Escape"){ e.preventDefault(); cerrar(); return; }
    if(e.key === "Tab"){ // el foco no se escapa del panel mientras está abierto
      var f = panel.querySelectorAll("button:not([disabled])"); if(!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
      else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
    }
  });
  document.addEventListener("click", function(e){ var ruta = e.composedPath ? e.composedPath() : []; if(abierto && ruta.indexOf(panel) < 0 && ruta.indexOf(btn) < 0) cerrar(false); }); // se mira la ruta original: al repintar el panel el botón pulsado ya no existe

  panel.addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b) return;
    if(b.id === "a11yX"){ cerrar(); return; }
    if(b.id === "a11yReset"){ for(var k in X.base) A[k] = 0; cambio(); return; }
    if(b.dataset.st){ A.ts = Math.max(0, Math.min(X.niveles.length - 1, A.ts + (+b.dataset.st))); cambio(); return; }
    if(b.dataset.k){ A[b.dataset.k] = A[b.dataset.k] ? 0 : 1; cambio(b.dataset.k); }
  });
  function cambio(k){
    X.aplicar(); X.guardar();
    var sc = panel.scrollTop, foco = document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.k ? '[data-k="' + document.activeElement.dataset.k + '"]' : document.activeElement.dataset.st ? '[data-st="' + document.activeElement.dataset.st + '"]' : "") : "";
    pintar(); panel.scrollTop = sc;
    var f = foco ? $(foco + ":not([disabled])", panel) : null; if(f) f.focus({ preventScroll: true });
    regla(); lugar();
  }

  // --- posición del botón en escritorio: pegado a la izquierda de "Reservar" ---
  var cta = $("#ctaBtn");
  var esMovil = function(){ return innerWidth <= 860; };
  function lugar(){
    if(esMovil() || !cta){ btn.style.top = btn.style.left = ""; panel.style.top = panel.style.left = panel.style.right = panel.style.maxHeight = ""; return; }
    var h = cta.offsetHeight || 44;
    btn.style.height = h + "px"; if(!btn.classList.contains("wide")) btn.style.minWidth = h + "px";
    var cs = getComputedStyle(cta), cx = parseFloat(cs.left), cy = parseFloat(cs.top);
    if(isNaN(cx) || isNaN(cy)){ var r = cta.getBoundingClientRect(); cx = r.left; cy = r.top; }
    btn.style.top = cy + "px"; btn.style.left = (cx - btn.offsetWidth - (cta.classList.contains("float") ? 16 : 10)) + "px";
    if(abierto){ panel.style.top = (cy + h + 12) + "px"; panel.style.right = Math.max(12, innerWidth - cx - cta.offsetWidth) + "px"; panel.style.left = "auto"; panel.style.maxHeight = Math.max(240, innerHeight - cy - h - 28) + "px"; }
  }
  if(cta){
    // acompañar el movimiento del botón Reservar (mismas animaciones)
    var seguir = 0; function bucle(){ lugar(); if(cta.classList.contains("moving") || Date.now() < seguir) requestAnimationFrame(bucle); else seguir = 0; }
    function arrancar(ms){ var ya = seguir; seguir = Date.now() + ms; if(!ya) requestAnimationFrame(bucle); }
    addEventListener("scroll", function(){ arrancar(900); }, { passive: true });
    new MutationObserver(function(){ if(cta.classList.contains("moving")) arrancar(900); btn.classList.toggle("moving", cta.classList.contains("moving")); btn.classList.toggle("float", cta.classList.contains("float")); }).observe(cta, { attributes: true, attributeFilter: ["class"] });
    if(typeof ctaPlace === "function"){ var _cp = ctaPlace; ctaPlace = function(){ _cp(); lugar(); }; }
  }
  addEventListener("resize", function(){ btn.classList.toggle("wide", innerWidth >= 1360); requestAnimationFrame(lugar); });
  btn.classList.toggle("wide", innerWidth >= 1360);
  if(typeof afterLang === "function"){ var _al = afterLang; afterLang = function(){ _al(); pintar(); requestAnimationFrame(lugar); }; }
  pintar(); btn.classList.toggle("float", !!(cta && cta.classList.contains("float"))); requestAnimationFrame(function(){ lugar(); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(lugar);
  addEventListener("load", lugar);

  // --- regla de lectura: oscurece todo menos una franja que sigue al dedo o al mouse ---
  var rt = document.createElement("div"), rb = document.createElement("div");
  rt.className = "a11y-rl a11y-rl-t"; rb.className = "a11y-rl a11y-rl-b"; document.body.appendChild(rt); document.body.appendChild(rb);
  var ry = innerHeight / 2;
  function regla(){
    var on = !!A.ruler; rt.hidden = rb.hidden = !on; if(!on) return;
    var h = 56 * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 + 24;
    rt.style.height = Math.max(0, ry - h / 2) + "px"; rb.style.top = (ry + h / 2) + "px";
  }
  function mover(y){ ry = y; if(A.ruler) regla(); }
  addEventListener("mousemove", function(e){ mover(e.clientY); }, { passive: true });
  addEventListener("touchstart", function(e){ if(e.touches[0]) mover(e.touches[0].clientY); }, { passive: true });
  addEventListener("touchmove", function(e){ if(e.touches[0]) mover(e.touches[0].clientY); }, { passive: true });
  regla();
})();
