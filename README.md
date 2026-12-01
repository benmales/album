# Benmales — Pocket Player

Aplikasi Android pemutar album **Benmales**. Ke-13 lagunya sudah tertanam di aplikasi, jadi tidak bisa dihapus atau ditambah.
Tampilannya terinspirasi perangkat Teenage Engineering, dengan layar LCD ala Game & Watch: tiga pemain gimbal di pantai
yang bergoyang mengikuti beat, dan ombak piksel yang naik turun mengikuti suara lagu.

## Daftar lagu
1. Indah dan Seimbang
2. Kamu dan Angin
3. Hujan di Luar
4. Bintang dan Bulan
5. Lagu Untuk Dinda
6. Lima Titik Waktu
7. Males Bikin Lagu
8. Beda yang Sama
9. Bumi Terlalu Tua
10. Na Na Nay
11. Pagi Masih Jauh
12. Masih di Jogja
13. Terbatabata Berkacakaca

## Cara mendapatkan APK (tanpa install Android Studio)
1. Buat repository baru di GitHub (misalnya `benmales-player`).
2. Upload **seluruh isi folder ini** ke repository itu, dengan GitHub Desktop atau dengan drag & drop di halaman repo
   ("Add file → Upload files").
3. Buka tab **Actions** di repo. Workflow **Build APK** berjalan otomatis setiap kali ada perubahan di branch `main`
   (sekitar 5–10 menit).
4. Setelah selesai (centang hijau), klik run tersebut, lalu unduh **Benmales-apk** di bagian *Artifacts*.
   Isinya `Benmales.apk`.
5. Kirim APK ke HP Android, buka, lalu izinkan "Instal dari sumber tidak dikenal".

### Membuat rilis yang bisa diunduh siapa saja
Buat tag versi, misalnya di halaman repo: **Releases → Draft a new release → Choose a tag → ketik `v1.0` → Publish**.
Workflow akan berjalan lagi dan menempelkan `Benmales.apk` ke halaman rilis itu.

## Struktur
- `www/`: aplikasinya (HTML, CSS, JS, font, dan `songs/` berisi MP3).
- `www/sprites.js`: gambar piksel karakter dan pohon kelapa.
- `android/`: proyek Android (Capacitor).
- `.github/workflows/build-apk.yml`: resep build APK otomatis.

## Mencoba di komputer
Buka folder `www` dengan server lokal, misalnya `npx serve www`, lalu buka alamatnya di browser.

## Catatan
- APK yang dihasilkan adalah *debug build*. Bisa diinstal langsung di HP, tapi untuk Google Play perlu build rilis yang
  ditandatangani (keystore).
- Musik bisa berhenti kalau layar HP dimatikan atau aplikasi ditinggal di latar belakang cukup lama.
