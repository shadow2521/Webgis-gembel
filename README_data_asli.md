# KH_JAMBI_2024: Titik panas (hotspot) Provinsi Jambi, tahun 2024

Paket data untuk UAS Web GIS. Titik panas belum memiliki nama kab/kota. Tugas Anda: tambahkan atribut kab/kota ke setiap titik dengan **Spatial Join** (ArcMap atau ArcGIS Pro) memakai berkas batas di paket ini, lalu unggah ke ArcGIS Online.

## Isi paket

| Berkas | Isi |
|---|---|
| `KH_JAMBI_2024_titik.csv` | Titik panas. Di ArcMap/Pro buka lewat **Display XY Data**: X = `BUJUR`, Y = `LINTANG`, sistem koordinat **WGS 1984**. |
| `KH_JAMBI_2024_titik.shp` (+ .shx .dbf .prj .cpg) | Titik yang sama dalam bentuk shapefile (WGS 1984). |
| `KH_JAMBI_2024_batas_kabkota.shp` (+ .shx .dbf .prj .cpg) | Batas kab/kota Provinsi Jambi: 9 kabupaten dan 2 kota (WGS 1984). |
| `KH_JAMBI_2024_batas_kabkota.geojson` | Batas yang sama dalam GeoJSON. |
| `README.md` | Berkas ini. |

## Periode

1 Januari 2024 sampai 31 Desember 2024. Tanggal memakai **waktu UTC**.

## Sumber dan lisensi

1. **Titik panas:** NASA FIRMS (Fire Information for Resource Management System), sensor VIIRS 375 m pada satelit S-NPP dan NOAA-20. Data diambil dari arsip tahunan per negara (Indonesia), data standar versi 2 (bukan data NRT). Diunduh 13 Desember 2026 dari:
   - https://firms.modaps.eosdis.nasa.gov/data/country/viirs-snpp/2024/viirs-snpp_2024_Indonesia.csv
   - https://firms.modaps.eosdis.nasa.gov/data/country/viirs-jpss1/2024/viirs-jpss1_2024_Indonesia.csv (NOAA-20 di server NASA bernama "jpss1")

   Ketentuan: NASA mendukung pembagian data secara penuh dan terbuka (*full and open sharing*). Panduan pemakaian data NASA: https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-use-guidance . Halaman FIRMS: https://www.earthdata.nasa.gov/data/tools/firms

   Cantumkan ucapan terima kasih berikut (salin apa adanya) di dashboard atau laporan Anda:

   > We acknowledge the use of data and/or imagery from NASA’s Fire Information for Resource Management System (FIRMS) (https://earthdata.nasa.gov/firms), part of NASA’s Land, Atmosphere Near real-time Capability for Earth observations (LANCE) (https://earthdata.nasa.gov/lance) and NASA’s Earth Science Data and Information System (ESDIS).
2. **Batas kab/kota:** geoBoundaries gbOpen, Indonesia ADM2 (boundaryID IDN-ADM2-22746128; batas keadaan tahun 2020; berkas dibangun 2 November 2026). Diunduh 13 Desember 2026 dari https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/IDN/ADM2/geoBoundaries-IDN-ADM2.geojson
   - Sumber asli: Badan Pusat Statistik (BPS), World Food Programme, OCHA ROAP, melalui HDX: https://data.humdata.org/dataset/indonesia-administrative-boundary-polygons-lines-and-places-levels-0-4b
   - Lisensi: **Creative Commons Attribution 3.0 IGO (CC BY 3.0 IGO)**. Anda wajib mencantumkan sumbernya.
   - Kutip: Runfola, D. et al. (2020). geoBoundaries: A global database of political administrative boundaries. PLoS ONE 15(4): e0231866. https://doi.org/10.1371/journal.pone.0231866, dan sumber aslinya (BPS, WFP, OCHA ROAP).

**Pengolahan:** titik dipilih jika jatuh di dalam gabungan poligon kab/kota Provinsi Jambi di paket ini (termasuk yang tepat di garis batas). Kolom disederhanakan dan diberi nama baru. Tidak ada titik yang digabung atau dihapus. Luas dihitung pada proyeksi setara luas EPSG:6933.

## Arti kolom: berkas titik

| Kolom | Arti |
|---|---|
| `ID` | Nomor urut titik (urut menurut tanggal, jam, satelit, lalu posisi). |
| `LINTANG` | Lintang, derajat desimal, WGS 1984 (negatif = selatan khatulistiwa). |
| `BUJUR` | Bujur, derajat desimal, WGS 1984. |
| `TANGGAL` | Tanggal pengamatan (UTC), format `YYYY-MM-DD`. Di shapefile bertipe Date. |
| `JAM_UTC` | Jam pengamatan UTC, format `HHMM` (contoh `0554` = 05.54 UTC = 12.54 WIB). WIB = UTC+7, WITA = UTC+8. |
| `SATELIT` | `N` = NOAA-20, `S` = S-NPP. (Di data mentah NASA kodenya berbeda: S-NPP = `N`, NOAA-20 = `N20`.) |
| `KEYAKINAN` | Tingkat keyakinan deteksi dari NASA: `Tinggi` (h), `Nominal` (n), `Rendah` (l). |
| `FRP` | Fire Radiative Power, dalam megawatt (MW): ukuran kekuatan panas yang dipancarkan. |
| `JENIS_SUMBER` (CSV) / `JNS_SUMBER` (shapefile) | Jenis sumber panas menurut NASA FIRMS, diawali kode angka asli NASA (`0`, `1`, `2`, `3`). Lihat bagian *Jenis sumber panas* di bawah. |

Catatan pemakaian:
- Di **CSV**, ArcGIS bisa membaca `JAM_UTC` sebagai angka sehingga nol di depan hilang (`0554` menjadi `554`). Di **shapefile**, `JAM_UTC` tersimpan sebagai teks dan nol tetap ada.
- Lintasan malam (sekitar pukul 01.30 waktu setempat) tercatat pada **tanggal UTC hari sebelumnya**. Rekap per bulan memakai tanggal UTC.

## Arti kolom: berkas batas kab/kota

| Kolom | Arti |
|---|---|
| `KODE` | Kode unik poligon dari geoBoundaries (shapeID). **Bukan** kode wilayah resmi BPS/Kemendagri. |
| `NAMA` | Nama kab/kota sesuai sumber. Kota diawali kata "Kota" (contoh: "Kota ..."). |
| `JENIS` | `Kabupaten` atau `Kota`. |
| `LUAS_KM2` | Luas dalam km², dihitung pada proyeksi setara luas EPSG:6933, 1 desimal. Bisa berbeda dari luas resmi BPS. |

- Batas adalah keadaan tahun 2020 dari sumber di atas, sehingga bisa sedikit berbeda dari batas resmi terbaru.

## Jenis sumber panas (kolom `JENIS_SUMBER` / `JNS_SUMBER`)

Kolomnya sama, namanya dua: `JENIS_SUMBER` di CSV dan `JNS_SUMBER` di shapefile, karena nama kolom shapefile paling panjang 10 huruf. Isinya teks: kode angka asli dari kolom `type` NASA FIRMS, lalu label singkat. Kode tidak diubah dan tidak ditebak ulang.

| Nilai | Arti |
|---|---|
| `0 - dugaan kebakaran vegetasi` | Diduga kebakaran vegetasi (hutan, lahan, kebun). Ini **dugaan**, bukan konfirmasi bahwa benar terjadi kebakaran. |
| `1 - gunung api aktif` | Titik panas di lokasi gunung api aktif. |
| `2 - sumber panas darat statis lain` | Sumber panas tetap di darat selain gunung api (misalnya kawasan industri). |
| `3 - deteksi di atas perairan` | Deteksi di atas perairan, termasuk lepas pantai (*offshore*). |

- **Jenis sumber berbeda dengan KEYAKINAN.** KEYAKINAN menunjukkan seberapa yakin NASA bahwa deteksi titik panas itu nyata. Jenis sumber menunjukkan dugaan asal panasnya. Titik berkeyakinan Tinggi tetap bisa berjenis 1, 2, atau 3.
- Paket ini memuat **semua jenis** titik panas tanpa disaring.
- Definisi jenis: https://firms.modaps.eosdis.nasa.gov/content/descriptions/FIRMS_VIIRS_Firehotspots.html
- **Keterbatasan:** jenis sumber adalah klasifikasi NASA dan bisa keliru. Di halaman https://firms.modaps.eosdis.nasa.gov/resources/ NASA pernah memperingatkan bahwa pada berkas bulanan Collection 2 (Vxx14IMGML) versi 1 dan 2, sumber statis (jenis 2) kadang tercatat sebagai 0. Masalah itu diperbaiki lewat pemrosesan ulang versi 3 (Mei 2025). Data paket ini berasal dari berkas tahunan per negara yang kolom versinya bernilai "2". Angka itu tidak memastikan revisi berkas bulanan mana yang dipakai NASA, jadi sebagian titik berjenis 0 mungkin sebenarnya sumber statis.

## Batas data (penting dibaca)

1. **Hotspot adalah titik panas yang ditangkap satelit, belum tentu kebakaran.**
2. **Satelit melewatkan titik saat tertutup awan atau asap tebal, dan hanya lewat pada jam tertentu** (tiap satelit kira-kira dua kali sehari, sekitar pukul 13.30 dan 01.30 waktu setempat). Ada juga hari tanpa data karena gangguan satelit pada tahun 2024:
   - S-NPP: 30 Mei 2024, 31 Mei 2024, 1 Juni 2024, 2 Juni 2024, 3 Juni 2024, 10 Juli 2024, 11 Juli 2024, 12 Juli 2024, 13 Juli 2024, 14 Juli 2024, 15 Juli 2024, 24 Juli 2024, 25 Juli 2024, 26 Juli 2024, 27 Juli 2024, 28 Juli 2024, 26 September 2024, 3 November 2024, 4 November 2024, 5 November 2024.
   - NOAA-20: 4 Februari 2024, 5 Februari 2024.
   - Catatan NASA: data S-NPP mulai 25 Mei 2024 sempat dinyatakan bermasalah posisinya (galat lokasi bisa lebih dari 1 km); arsip tetap memuat titik S-NPP 25–29 Mei 2024. Perlakukan titik S-NPP pada tanggal itu dengan hati-hati.
3. **Jumlah hotspot bukan luas area terbakar.** Satu kebakaran bisa tercatat sebagai banyak titik, dan bisa tercatat oleh dua satelit pada hari yang sama.
