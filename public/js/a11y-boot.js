// © 2026 Juan Pablo Caro. Todos los derechos reservados. Prohibida su copia o uso sin autorización. Ver LICENSE.
// Accesibilidad (parte 1): se carga ANTES que main.js.
// Aplica de inmediato los ajustes guardados (sin parpadeos) y hace que "Quitar animaciones"
// también sea respetado por el código de la página, como si el aparato pidiera menos movimiento.
(function(){
  var KEY = "pirque_a11y", D = document.documentElement;
  var NIVELES = [100, 112, 125, 150, 175];
  var base = { ts: 0, contrast: 0, dark: 0, gray: 0, font: 0, space: 0, links: 0, cursor: 0, ruler: 0, noanim: 0 };
  var p = {}; try { p = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch(e) {}
  var A = {}; for (var k in base) A[k] = +p[k] > 0 ? Math.min(+p[k], k === "ts" ? NIVELES.length - 1 : 1) : 0;
  function aplicar(){
    D.style.fontSize = NIVELES[A.ts] === 100 ? "" : NIVELES[A.ts] + "%";
    D.style.setProperty("--a11yf", NIVELES[A.ts] / 100); D.classList.toggle("a11y-ts", A.ts > 0);
    ["contrast", "dark", "gray", "font", "space", "links", "cursor", "ruler"].forEach(function(n){ D.classList.toggle("a11y-" + n, !!A[n]); });
    D.classList.toggle("no-anim", !!A.noanim);
  }
  function guardar(){ try { localStorage.setItem(KEY, JSON.stringify(A)); } catch(e) {} }
  window.A11Y = { prefs: A, base: base, niveles: NIVELES, aplicar: aplicar, guardar: guardar };
  aplicar();
  // El código de la página consulta "prefers-reduced-motion": se le responde "sí" si se quitaron las animaciones.
  var mm = window.matchMedia.bind(window);
  window.matchMedia = function(q){
    var m = mm(q);
    if(!/prefers-reduced-motion/.test(q)) return m;
    return new Proxy(m, { get: function(t, k){
      if(k === "matches") return t.matches || D.classList.contains("no-anim");
      var v = t[k]; return typeof v === "function" ? v.bind(t) : v;
    }});
  };
})();
