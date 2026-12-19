# WebGIS Hotspot Jambi 2024

Template: BootLeaf (Bootstrap 3 + Leaflet). Data: NASA FIRMS VIIRS + batas kab/kota geoBoundaries (lihat `data/README_data_asli.md`).

## Menjalankan
Harus lewat server web (bukan klik dua kali `index.html`):

    cd webgis
    python -m http.server 8000     # buka http://localhost:8000

Perlu internet untuk pustaka (cdnjs) dan peta dasar.

## Hosting gratis
Unggah folder ini ke repositori GitHub, lalu Settings > Pages > branch `main` / root.

## Struktur
- `index.html`, `assets/js/app.js`, `assets/css/app.css`: aplikasi
- `data/hotspot.json`: 5.146 titik + atribut KABKOTA (hasil spatial join)
- `data/batas_kabkota.geojson`: batas disederhanakan + jumlah hotspot
- `data/KH_JAMBI_2024_titik_kabkota.csv`: titik + kab/kota (untuk diunggah ke ArcGIS Online bila perlu)
- `prep.py`: skrip spatial join (butuh shapely, pandas)

Ucapan terima kasih NASA FIRMS dan kutipan geoBoundaries ada di menu Tentang.
