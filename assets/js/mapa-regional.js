/* Mapa regional das páginas de conteúdo.

   Mostra o limite do município de São Gabriel da Cachoeira sobre imagem de
   satélite. De propósito NÃO desenha pontos de coleta, registros nem comunidades:
   localização exata é dado sensível.

   Governança de dados (CARE): trajetos de GPS também não são desenhados. O antigo
   atributo data-expedition é ignorado. O zoom máximo (11) continua baixo de propósito.

   Uso: <div class="doc-map" data-regional-map data-site-root="../../"
             role="region" aria-label="…"></div>
   O Leaflet (assets/vendor/leaflet) só é baixado quando o mapa se aproxima da tela.
*/
(function () {
  "use strict";

  function build(el, root) {
    if (el.dataset.ready || typeof L === "undefined") return;
    el.dataset.ready = "1";
    var map = L.map(el, { zoomControl: false, scrollWheelZoom: false, attributionControl: true });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 11,
      attribution: "Imagem: Esri, Maxar, Earthstar Geographics"
    }).addTo(map);
    fetch(root + "_input_data/limites/sao_gabriel_da_cachoeira.geojson")
      .then(function (response) {
        if (!response.ok) throw new Error("limite municipal indisponível");
        return response.json();
      })
      .then(function (geojson) {
        var layer = L.geoJSON(geojson, {
          style: { color: "#A93632", weight: 3, opacity: 1, fillColor: "#626A38", fillOpacity: 0.18 }
        }).addTo(map);
        L.control.zoom({ position: "bottomright" }).addTo(map);
        map.fitBounds(layer.getBounds(), { padding: [18, 18] });
      })
      .catch(function () {
        el.textContent = "Não foi possível carregar o mapa.";
      });
  }

  function load(el) {
    var root = el.getAttribute("data-site-root") || "";
    if (typeof L !== "undefined") { build(el, root); return; }
    if (!document.getElementById("tsiino-leaflet-css")) {
      var css = document.createElement("link");
      css.id = "tsiino-leaflet-css";
      css.rel = "stylesheet";
      css.href = root + "assets/vendor/leaflet/leaflet.css";
      document.head.appendChild(css);
    }
    var js = document.createElement("script");
    js.src = root + "assets/vendor/leaflet/leaflet.js";
    js.onload = function () { build(el, root); };
    document.head.appendChild(js);
  }

  function init() {
    document.querySelectorAll("[data-regional-map]").forEach(function (el) {
      if (!("IntersectionObserver" in window)) { load(el); return; }
      var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          observer.disconnect();
          load(el);
        }
      }, { rootMargin: "500px 0px" });
      observer.observe(el);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
