FRIS ASIST - website + upload APK dari dashboard admin (EdgeOne Pages)

ISI ZIP
  index.html                  halaman website
  package.json                daftar paket untuk fungsi server
  cloud-functions/api/app.js       info versi + izin upload (cek kata sandi di server)
  cloud-functions/api/download.js  mengirim APK ke pengunjung sebagai unduhan langsung

CARA PASANG (Direct Upload)
  1. pages.edgeone.ai > Create Project > Direct Upload
  2. Nama proyek huruf kecil/angka/strip, pilih wilayah yang mencakup Indonesia
  3. Seret file ZIP ini > Start Deployment
  4. Buka alamat situs, ketuk footer 5x, sandi: frissadmin
  5. Di dashboard: isi Versi, pilih APK, tekan "Upload ke server"

Jika upload gagal "Fungsi server belum aktif": paket @edgeone/pages-blob belum terpasang.
Solusi: taruh isi ZIP ke repo GitHub, lalu Create Project > Import Git Repository
(EdgeOne menjalankan npm install otomatis).

Ganti kata sandi server: Settings proyek > Environment Variables > ADMIN_PASS
(kalau tidak diisi, sandi bawaannya frissadmin).
