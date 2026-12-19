/* WebGIS Hotspot Jambi 2024 - berbasis template BootLeaf */
var map, ALL = [], KAB = null, monthChart, kabChart;
var BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
var SAT = {N: "NOAA-20", S: "S-NPP"};
var JENIS = {0: "0 - dugaan kebakaran vegetasi", 1: "1 - gunung api aktif", 2: "2 - sumber panas darat statis lain", 3: "3 - deteksi di atas perairan"};
var CONF_COLOR = {Tinggi: "#b71c1c", Nominal: "#f57c00", Rendah: "#fbc02d"};
var CHORO = ["#fff3e0", "#ffcc80", "#ff9800", "#e65100", "#7f0000"];

/* ---------- Sidebar & navbar (dari BootLeaf) ---------- */
$(window).resize(function () { sizeLayerControl(); });
$("#about-btn").click(function () { $("#aboutModal").modal("show"); $(".navbar-collapse.in").collapse("hide"); return false; });
$("#full-extent-btn").click(function () { fitAll(); $(".navbar-collapse.in").collapse("hide"); return false; });
$("#legend-btn").click(function () { $("#legendModal").modal("show"); $(".navbar-collapse.in").collapse("hide"); return false; });
$("#list-btn, #sidebar-toggle-btn, #sidebar-hide-btn").click(function () { animateSidebar(); return false; });
$("#nav-btn").click(function () { $(".navbar-collapse").collapse("toggle"); return false; });
$("#reset-btn, #reset-btn2").click(function () { resetFilters(); $(".navbar-collapse.in").collapse("hide"); return false; });

function animateSidebar() {
  $("#sidebar").animate({ width: "toggle" }, 350, function () { map.invalidateSize(); });
}
function sizeLayerControl() { $(".leaflet-control-layers").css("max-height", $("#map").height() - 50); }
function fitAll() { if (KAB) map.fitBounds(kabLayer.getBounds()); }

/* ---------- Peta dasar ---------- */
var cartoLight = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
  maxZoom: 19, subdomains: "abcd",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
});
var osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});
var esri = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
  maxZoom: 19, attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics"
});

map = L.map("map", {
  zoom: 8, center: [-1.7, 102.6], layers: [cartoLight], zoomControl: false, attributionControl: false, preferCanvas: true
});
L.control.attribution({ position: "bottomright", prefix: 'Data: <a href="https://earthdata.nasa.gov/firms" target="_blank">NASA FIRMS</a> | geoBoundaries (CC BY 3.0 IGO) | <a href="#" onclick="$(\'#aboutModal\').modal(\'show\');return false;">Tentang</a>' }).addTo(map);
L.control.zoom({ position: "bottomright" }).addTo(map);

/* ---------- Layer ---------- */
var highlight = L.layerGroup().addTo(map);
var kabLayer = L.geoJSON(null, {
  style: kabStyle,
  onEachFeature: function (f, layer) {
    layer.on({
      mouseover: function (e) { e.target.setStyle({ weight: 3, color: "#00BCD4" }); e.target.bringToFront(); },
      mouseout: function (e) { kabLayer.resetStyle(e.target); },
      click: function (e) { showKab(f.properties.NAMA); }
    });
    layer.bindTooltip(function () { var n = f.properties.NAMA; return "<b>" + n + "</b><br>" + (kabCount[n] || 0) + " titik"; }, { sticky: true });
  }
});
var kabOutline = L.geoJSON(null, { style: { color: "#444", weight: 1.2, fill: false, interactive: false } });
var cluster = L.markerClusterGroup({ showCoverageOnHover: false, spiderfyOnMaxZoom: true, disableClusteringAtZoom: 14, chunkedLoading: true });
var points = L.layerGroup();
var heat = L.heatLayer([], { radius: 14, blur: 18, maxZoom: 11, minOpacity: 0.3 });

var overlays = {
  "<i class='fa fa-fire' style='color:#e65100'></i>&nbsp;Hotspot (klaster)": cluster,
  "<i class='fa fa-circle' style='color:#f57c00'></i>&nbsp;Hotspot (titik, warna = keyakinan)": points,
  "<i class='fa fa-th' style='color:#c62828'></i>&nbsp;Peta panas (heatmap)": heat,
  "<i class='fa fa-map-o'></i>&nbsp;Kab/kota: jumlah hotspot (koroplet)": kabLayer,
  "<i class='fa fa-square-o'></i>&nbsp;Batas kab/kota": kabOutline
};
L.control.layers({ "Peta jalan (CARTO)": cartoLight, "OpenStreetMap": osm, "Citra satelit (Esri)": esri }, overlays,
  { collapsed: document.body.clientWidth <= 767 }).addTo(map);
cluster.addTo(map); kabOutline.addTo(map);

/* ---------- Legenda ---------- */
var kabCount = {}, breaks = [0, 0, 0, 0];
function legendHtml() {
  var h = "<b>Keyakinan deteksi</b><br>";
  ["Tinggi", "Nominal", "Rendah"].forEach(function (k) { h += '<span class="dot" style="background:' + CONF_COLOR[k] + '"></span>' + k + "&nbsp;&nbsp;"; });
  h += "<br><small>Ukuran titik mengikuti FRP (MW)</small><br><br><b>Jumlah hotspot per kab/kota</b><br>";
  var labels = ["≤ " + breaks[0], breaks[0] + 1 + " – " + breaks[1], breaks[1] + 1 + " – " + breaks[2], breaks[2] + 1 + " – " + breaks[3], "> " + breaks[3]];
  CHORO.forEach(function (c, i) { h += '<span class="legend-swatch" style="background:' + c + '"></span>' + labels[i] + "<br>"; });
  return h;
}
var legendCtl = L.control({ position: "bottomleft" });
legendCtl.onAdd = function () { this._div = L.DomUtil.create("div", "map-legend hidden-xs"); this.update(); return this._div; };
legendCtl.update = function () { this._div.innerHTML = legendHtml(); $("#legend-body").html(legendHtml()); };
legendCtl.addTo(map);

function kabStyle(f) {
  var n = kabCount[f.properties.NAMA] || 0, i = n <= breaks[0] ? 0 : n <= breaks[1] ? 1 : n <= breaks[2] ? 2 : n <= breaks[3] ? 3 : 4;
  return { fillColor: CHORO[i], fillOpacity: 0.7, color: "#555", weight: 1 };
}

/* ---------- Filter ---------- */
function getFilter() {
  var checked = function (cls) { return $(cls + ":checked").map(function () { return this.value; }).get(); };
  return {
    from: $("#f-from").val() || "2024-01-01", to: $("#f-to").val() || "2024-12-31", kab: $("#f-kab").val(),
    conf: checked(".f-conf"), sat: checked(".f-sat"), jenis: checked(".f-jenis").map(Number), frp: +$("#f-frp").val()
  };
}
function pass(p, f) {
  return p.tgl >= f.from && p.tgl <= f.to && (!f.kab || p.kab === f.kab) && f.conf.indexOf(p.conf) >= 0 &&
    f.sat.indexOf(p.sat) >= 0 && f.jenis.indexOf(p.jenis) >= 0 && p.frp >= f.frp;
}
function resetFilters() {
  $("#f-from").val("2024-01-01"); $("#f-to").val("2024-12-31"); $("#f-kab").val("");
  $(".f-conf, .f-sat, .f-jenis").prop("checked", true); $("#f-frp").val(0); $("#frp-val").text(0);
  refresh();
}
$("#sidebar").on("change input", "#tab-filter input, #tab-filter select", function () { $("#frp-val").text($("#f-frp").val()); refresh(); });

/* ---------- Titik ---------- */
function frpRadius(frp) { return Math.max(3, Math.min(12, 2.5 + Math.sqrt(frp) * 1.1)); }
function popupHtml(p) {
  var wib = (function (j) { var h = (+j.slice(0, 2) + 7), d = h >= 24; h = h % 24; return ("0" + h).slice(-2) + ":" + j.slice(2) + " WIB" + (d ? " (+1 hari)" : ""); })(p.jam);
  return "<table class='table table-striped table-bordered table-condensed'>" +
    "<tr><th>ID</th><td>" + p.id + "</td></tr>" +
    "<tr><th>Kab/Kota</th><td>" + p.kab + "</td></tr>" +
    "<tr><th>Tanggal (UTC)</th><td>" + p.tgl + "</td></tr>" +
    "<tr><th>Jam</th><td>" + p.jam.slice(0, 2) + ":" + p.jam.slice(2) + " UTC / " + wib + "</td></tr>" +
    "<tr><th>Satelit</th><td>" + SAT[p.sat] + "</td></tr>" +
    "<tr><th>Keyakinan</th><td><span class='dot' style='background:" + CONF_COLOR[p.conf] + "'></span>" + p.conf + "</td></tr>" +
    "<tr><th>FRP</th><td>" + p.frp + " MW</td></tr>" +
    "<tr><th>Jenis sumber</th><td>" + JENIS[p.jenis] + "</td></tr>" +
    "<tr><th>Koordinat</th><td>" + p.lat.toFixed(5) + ", " + p.lng.toFixed(5) + "</td></tr></table>";
}
function openPoint(p) {
  $("#feature-title").html("Titik panas #" + p.id);
  $("#feature-info").html(popupHtml(p));
  $("#featureModal").modal("show");
  highlight.clearLayers().addLayer(L.circleMarker([p.lat, p.lng], { radius: 14, color: "#00BCD4", weight: 3, fillOpacity: 0 }));
}
function markerFor(p) {
  var m = L.marker([p.lat, p.lng], {
    icon: L.divIcon({ className: "", iconSize: [14, 14], iconAnchor: [7, 7],
      html: '<div style="width:14px;height:14px;border-radius:50%;background:' + CONF_COLOR[p.conf] + ';border:1.5px solid #fff;box-shadow:0 0 3px #000"></div>' }),
    title: "ID " + p.id
  });
  m.on("click", function () { openPoint(p); });
  return m;
}

var current = [];
function refresh() {
  var f = getFilter();
  current = ALL.filter(function (p) { return pass(p, f); });
  $("#shown-count").text(current.length.toLocaleString("id-ID") + " / " + ALL.length.toLocaleString("id-ID"));

  cluster.clearLayers(); points.clearLayers();
  var ms = [], cs = [];
  current.forEach(function (p) {
    ms.push(markerFor(p));
    var c = L.circleMarker([p.lat, p.lng], { radius: frpRadius(p.frp), fillColor: CONF_COLOR[p.conf], fillOpacity: 0.8, color: "#fff", weight: 0.7 });
    c.on("click", function () { openPoint(p); });
    cs.push(c);
  });
  cluster.addLayers(ms); cs.forEach(function (c) { points.addLayer(c); });
  heat.setLatLngs(current.map(function (p) { return [p.lat, p.lng, Math.min(1, 0.3 + p.frp / 40)]; }));

  // koroplet: hitung dari data terfilter, tetapi abaikan filter kab agar tetap terlihat semua wilayah
  kabCount = {};
  var f2 = $.extend({}, f, { kab: "" });
  ALL.forEach(function (p) { if (pass(p, f2)) kabCount[p.kab] = (kabCount[p.kab] || 0) + 1; });
  var mx = Math.max.apply(null, Object.keys(kabCount).map(function (k) { return kabCount[k]; }).concat([1]));
  breaks = [0.02, 0.1, 0.3, 0.6].map(function (r) { return Math.max(1, Math.round(mx * r)); });
  for (var i = 1; i < 4; i++) if (breaks[i] <= breaks[i - 1]) breaks[i] = breaks[i - 1] + 1;
  kabLayer.setStyle(kabStyle); legendCtl.update();

  updateStats(); syncList();
}

/* ---------- Statistik ---------- */
function updateStats() {
  var perMonth = new Array(12).fill(0), perKab = {}, sum = 0;
  current.forEach(function (p) { perMonth[+p.tgl.slice(5, 7) - 1]++; perKab[p.kab] = (perKab[p.kab] || 0) + 1; sum += p.frp; });
  $("#s-total").text(current.length.toLocaleString("id-ID"));
  $("#s-frp").text(current.length ? (sum / current.length).toFixed(1) : "0");
  var mx = Math.max.apply(null, perMonth);
  $("#s-peak").text(mx ? BULAN[perMonth.indexOf(mx)] : "–");
  var ks = Object.keys(perKab).sort(function (a, b) { return perKab[b] - perKab[a]; });

  if (!monthChart) {
    monthChart = new Chart(document.getElementById("chart-month"), {
      type: "bar", data: { labels: BULAN, datasets: [{ data: perMonth, backgroundColor: "#e65100" }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
    kabChart = new Chart(document.getElementById("chart-kab"), {
      type: "bar", data: { labels: ks, datasets: [{ data: ks.map(function (k) { return perKab[k]; }), backgroundColor: "#b71c1c" }] },
      options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true } } }
    });
  } else {
    monthChart.data.datasets[0].data = perMonth; monthChart.update();
    kabChart.data.labels = ks; kabChart.data.datasets[0].data = ks.map(function (k) { return perKab[k]; }); kabChart.update();
  }
}

/* ---------- Daftar titik dalam tampilan peta ---------- */
function syncList() {
  var b = map.getBounds(), rows = current.filter(function (p) { return b.contains([p.lat, p.lng]); })
    .sort(function (a, c) { return c.frp - a.frp; }).slice(0, 200);
  var html = rows.map(function (p) {
    return '<tr class="feature-row" data-id="' + p.id + '"><td><span class="dot" style="background:' + CONF_COLOR[p.conf] + '"></span></td>' +
      "<td><b>#" + p.id + "</b> " + p.kab + "<br><span class='text-muted'>" + p.tgl + " · " + SAT[p.sat] + "</span></td>" +
      '<td class="frp">' + p.frp + " MW</td></tr>";
  }).join("");
  $("#feature-list tbody").html(html || '<tr><td class="text-muted" style="padding:12px">Tidak ada titik di tampilan ini.</td></tr>');
}
var byId = {};
$(document).on("click", ".feature-row", function () {
  var p = byId[$(this).data("id")];
  map.setView([p.lat, p.lng], 15);
  highlight.clearLayers().addLayer(L.circleMarker([p.lat, p.lng], { radius: 14, color: "#00BCD4", weight: 3, fillOpacity: 0 }));
  if (document.body.clientWidth <= 767) { $("#sidebar").hide(); map.invalidateSize(); }
});
$(document).on("mouseover", ".feature-row", function () {
  var p = byId[$(this).data("id")]; if (!p) return;
  highlight.clearLayers().addLayer(L.circleMarker([p.lat, p.lng], { radius: 12, color: "#00BCD4", weight: 3, fillOpacity: 0 }));
});
$(document).on("mouseout", ".feature-row", function () { highlight.clearLayers(); });
map.on("moveend", function () { if (ALL.length) syncList(); });

/* ---------- Info kab/kota ---------- */
function showKab(nama) {
  var f = KAB.features.filter(function (x) { return x.properties.NAMA === nama; })[0].properties;
  var inKab = ALL.filter(function (p) { return p.kab === nama; });
  var frpMax = Math.max.apply(null, inKab.map(function (p) { return p.frp; }));
  $("#feature-title").text(nama);
  $("#feature-info").html("<table class='table table-striped table-bordered table-condensed'>" +
    "<tr><th>Jenis</th><td>" + f.JENIS + "</td></tr>" +
    "<tr><th>Luas</th><td>" + f.LUAS_KM2.toLocaleString("id-ID") + " km²</td></tr>" +
    "<tr><th>Hotspot setahun (semua)</th><td>" + inKab.length.toLocaleString("id-ID") + "</td></tr>" +
    "<tr><th>Hotspot terfilter</th><td>" + (kabCount[nama] || 0).toLocaleString("id-ID") + "</td></tr>" +
    "<tr><th>Kepadatan (titik/km²)</th><td>" + (inKab.length / f.LUAS_KM2).toFixed(3) + "</td></tr>" +
    "<tr><th>FRP tertinggi</th><td>" + (inKab.length ? frpMax + " MW" : "–") + "</td></tr></table>" +
    "<button class='btn btn-primary btn-sm' onclick='$(\"#f-kab\").val(\"" + nama + "\").trigger(\"change\");$(\"#featureModal\").modal(\"hide\");zoomKab(\"" + nama + "\")'>Filter &amp; zoom ke wilayah ini</button>");
  $("#featureModal").modal("show");
}
function zoomKab(nama) {
  kabLayer.eachLayer(function (l) { if (l.feature.properties.NAMA === nama) map.fitBounds(l.getBounds()); });
}

/* ---------- Pencarian ---------- */
$("#searchbox").click(function () { $(this).select(); });
$("#searchbox").keypress(function (e) { if (e.which == 13) e.preventDefault(); });
$("#searchbox").on("input", function () {
  var q = $.trim(this.value).toLowerCase(), out = [];
  if (q.length) {
    KAB.features.forEach(function (f) { if (f.properties.NAMA.toLowerCase().indexOf(q) >= 0) out.push('<li><a href="#" data-kab="' + f.properties.NAMA + '"><i class="fa fa-map-o"></i> ' + f.properties.NAMA + ' <span class="sub">' + f.properties.JENIS + "</span></a></li>"); });
    if (/^\d+$/.test(q) && byId[+q]) out.push('<li><a href="#" data-pid="' + q + '"><i class="fa fa-fire"></i> Titik #' + q + ' <span class="sub">' + byId[+q].kab + "</span></a></li>");
  }
  $("#search-results").html(out.join("")).toggle(out.length > 0);
});
$("#search-results").on("click", "a", function () {
  var k = $(this).data("kab"), pid = $(this).data("pid");
  if (k) { zoomKab(k); showKab(k); } else { var p = byId[pid]; map.setView([p.lat, p.lng], 15); openPoint(p); }
  $("#search-results").hide(); $(".navbar-collapse.in").collapse("hide"); return false;
});
$(document).on("click", function (e) { if (!$(e.target).closest("#searchbox, #search-results").length) $("#search-results").hide(); });
$("#featureModal").on("hidden.bs.modal", function () { highlight.clearLayers(); });

/* ---------- Unduh data terfilter ---------- */
function saveBlob(text, name, type) {
  var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}
$("#dl-geojson").click(function () {
  saveBlob(JSON.stringify({ type: "FeatureCollection", features: current.map(function (p) {
    return { type: "Feature", geometry: { type: "Point", coordinates: [p.lng, p.lat] },
      properties: { ID: p.id, TANGGAL: p.tgl, JAM_UTC: p.jam, SATELIT: SAT[p.sat], KEYAKINAN: p.conf, FRP: p.frp, JENIS_SUMBER: JENIS[p.jenis], KABKOTA: p.kab } };
  }) }), "hotspot_jambi_2024_terfilter.geojson", "application/geo+json"); return false;
});
$("#dl-csv").click(function () {
  var rows = ["ID,LINTANG,BUJUR,TANGGAL,JAM_UTC,SATELIT,KEYAKINAN,FRP,JENIS_SUMBER,KABKOTA"].concat(current.map(function (p) {
    return [p.id, p.lat, p.lng, p.tgl, p.jam, p.sat, p.conf, p.frp, '"' + JENIS[p.jenis] + '"', p.kab].join(",");
  }));
  saveBlob(rows.join("\n"), "hotspot_jambi_2024_terfilter.csv", "text/csv"); return false;
});

/* ---------- Muat data ---------- */
$.when($.getJSON("data/hotspot.json"), $.getJSON("data/batas_kabkota.geojson")).done(function (h, k) {
  var d = h[0]; KAB = k[0];
  ALL = d.rows.map(function (r) { var o = {}; d.cols.forEach(function (c, i) { o[c] = r[i]; }); byId[o.id] = o; return o; });
  KAB.features.map(function (f) { return f.properties.NAMA; }).sort().forEach(function (n) { $("#f-kab").append($("<option>").val(n).text(n)); });
  kabLayer.addData(KAB); kabOutline.addData(KAB);
  fitAll(); refresh(); sizeLayerControl();
  $("#loading").hide();
}).fail(function () {
  $("#loading").html('<div class="alert alert-danger" style="margin-top:-20px">Gagal memuat data. Jalankan lewat server web (mis. <code>python -m http.server</code>), bukan dengan membuka file langsung.</div>');
});
