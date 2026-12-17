/* ISAENS — gestión de consentimiento de cookies (LSSI art. 22.2 + guía AEPD)
 * - Capa 1: aceptar / rechazar / configurar (mismo peso visual).
 * - Capa 2: categorías. Técnicas siempre activas; publicidad (Google AdSense) desactivada por defecto.
 * - Nada de terceros se carga sin consentimiento. AdSense se inyecta solo si ads=true.
 * - Reabrir: cualquier elemento con [data-consent-open] o window.isaConsent.open().
 * Clave localStorage: isaens_consent_v1  → {v, ts, ads}
 */
(function () {
  'use strict';
  var KEY = 'isaens_consent_v1', VERSION = 1, MAX_AGE = 365 * 24 * 3600 * 1000;
  var ADS_CLIENT = 'ca-pub-2362351946277071';
  var root = null;

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.v === VERSION && typeof c.ads === 'boolean' && Date.now() - c.ts < MAX_AGE) return c;
    } catch (e) {}
    return null;
  }
  function write(ads) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, ts: Date.now(), ads: ads })); } catch (e) {}
  }
  function loadAds() {
    if (document.getElementById('isa-adsense')) return;
    var s = document.createElement('script');
    s.id = 'isa-adsense'; s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADS_CLIENT;
    document.head.appendChild(s);
  }
  function close() { if (root) { root.remove(); root = null; } }

  function decide(ads) {
    var had = read();
    write(ads);
    close();
    if (ads) loadAds();
    else if (had && had.ads) location.reload(); // retirada: recargar para dejar de cargar AdSense
    var t = document.querySelector('[data-consent-open]'); if (t) t.focus();
  }

  function el(html) {
    root = document.createElement('div');
    root.id = 'isa-consent'; root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'false'); root.setAttribute('aria-labelledby', 'isa-c-title');
    root.innerHTML = html;
    document.body.appendChild(root);
    return root;
  }

  function layer1() {
    close();
    el('<h2 id="isa-c-title">Tu privacidad</h2>' +
       '<p>Usamos almacenamiento técnico necesario para que la web funcione. Con tu permiso, y solo en los servicios que lo requieren, ' +
       'también cookies de publicidad de Google. Puedes aceptarlas, rechazarlas o elegir. ' +
       '<a href="cookies.html">Política de cookies</a>.</p>' +
       '<div class="isa-row"><button type="button" id="isa-rej">Rechazar todas</button>' +
       '<button type="button" id="isa-cfg">Configurar</button>' +
       '<button type="button" id="isa-acc">Aceptar todas</button></div>');
    root.querySelector('#isa-rej').onclick = function () { decide(false); };
    root.querySelector('#isa-acc').onclick = function () { decide(true); };
    root.querySelector('#isa-cfg').onclick = layer2;
    root.querySelector('#isa-rej').focus();
  }

  function layer2() {
    var cur = read();
    close();
    el('<h2 id="isa-c-title">Configurar cookies</h2>' +
       '<div class="isa-cat"><label>Técnicas y de preferencias <input type="checkbox" checked disabled aria-label="Técnicas, siempre activas"></label>' +
       '<small>Necesarias para el funcionamiento (modo claro/oscuro y recordar tu elección). Siempre activas.</small></div>' +
       '<div class="isa-cat"><label for="isa-ads">Publicidad (Google AdSense) <input type="checkbox" id="isa-ads"></label>' +
       '<small>Permite a Google mostrar y medir anuncios en los servicios de ISAENS que los incluyan. Desactivadas por defecto.</small></div>' +
       '<div class="isa-row"><button type="button" id="isa-save">Guardar preferencias</button>' +
       '<button type="button" id="isa-back">Volver</button></div>');
    root.querySelector('#isa-ads').checked = !!(cur && cur.ads);
    root.querySelector('#isa-save').onclick = function () { decide(root.querySelector('#isa-ads').checked); };
    root.querySelector('#isa-back').onclick = function () { if (read()) close(); else layer1(); };
    root.querySelector('#isa-ads').focus();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root && read()) close();
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-consent-open]');
    if (t) { e.preventDefault(); layer2(); }
  });

  window.isaConsent = { open: layer2, get: read };

  function init() {
    try { localStorage.removeItem('isaens_cookie_notice_v1'); } catch (e) {}
    var c = read();
    if (!c) layer1();
    else if (c.ads) loadAds();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
