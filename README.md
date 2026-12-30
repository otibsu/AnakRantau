# ANAK RANTAU — Kota, Kerja, Juara
**v0.2.0 · Studio karakter dan kota senja** | 29 Desember 2026

Game orisinal bertema perjalanan seorang perantau di wilayah industri fiktif Karawang Baru dan Bekasi Raya. Target remaja 13+, tanpa darah/gore dan tanpa transaksi uang asli.

**Memasang patch dari 0.1.0** — Ikuti [panduan pembaruan](docs/PATCH-v0.2.0.md). Arsip patch memerlukan folder proyek lama.
 
## Apa yang ada pada versi ini?
- Kota mini 3D dengan tujuh titik interaksi, jalan, bangunan, pohon, papan lokasi, NPC berjalan, dan minimap.
- Pembuatan karakter 3D: nama, bentuk wajah, warna kulit, rambut, postur, pakaian dan gaya bela diri. Studio memiliki kamera putar, tiga cahaya, empat penggeser wajah, aksesori, motif kain dan peragaan bela diri.
- Mode jelajah, kegiatan kerja dan latihan, uang virtual, EXP, level, toko pakaian, inventaris, progres misi dan autosave lokal.
- Duel melawan AI (Silat, Karate, Boxing), dan duel dua pemain lokal melalui keyboard.
- Balap sepeda 3D melawan tiga pembalap AI, delapan checkpoint satu putaran.
- Panco melawan AI dan dua pemain satu perangkat (keyboard atau dua tombol sentuh).
- Kamera follow/orbit saat jelajah dan balap; kamera arena dan panco; kontrol Android.
- PWA dan aset Three.js lokal. Offline setelah kunjungan pertama dan cache berhasil.
- Integrasi Firebase opsional: autentikasi anonim, room kota, sinkronisasi avatar/posisi, dan cadangan/pulih profil manual.

**Tahap pengembangan** — Prototipe. Ekonomi dan pertandingan lokal bersifat client-side. Room online belum mengotorisasi pertandingan PvP, balap, hadiah, peringkat atau anti-cheat. Firebase belum terhubung ke proyek nyata dan belum diuji integrasinya. 
## Jalankan di PC
1. Gabungkan patch dengan proyek 0.1.0 terlebih dahulu. Buka terminal di folder proyek gabungan.
2. Pasang Node.js jika belum ada. Jalankan:
   ```sh
   npm start
   ```
   Buka http://localhost:8080 (jangan membuka index.html lewat file:// karena memakai ES modules).
   Alternatif: `python -m http.server 8080` menggunakan Python.
3. Klik Mulai perjalanan, isi nama, sesuaikan karakter, lalu Masuk ke kota.

Tidak perlu npm install untuk game ini; Three.js 0.180.0 dan lisensi MIT sudah disertakan. Untuk pengujian unit: `npm test`.

## Deploy di GitHub + Vercel
1. Buat repository GitHub baru, misalnya `anak-rantau`. Upload **isi** folder hasil ekstrak, bukan ZIP sebagai satu file.
2. Import repository ke Vercel. Gunakan Framework Preset **Other**, tidak perlu Build Command atau Install Command, Output Directory `.` (akar proyek). Deploy.
3. Akses URL HTTPS yang dihasilkan. Untuk PWA, buka URL pada Chrome Android dan gunakan opsi instalasi/tambahkan ke layar utama sesuai dukungan browser.
4. Game offline dapat berjalan tanpa Firebase. Untuk multiplayer online dan backup profil ikuti `docs/FIREBASE.md`.
5. Saat rilis patch baru, ubah nama cache/version di `sw.js` dan daftar aset jika ada file tambahan. Browser akan mengaktifkan service worker baru; refresh setelah update.

## Kontrol
| Mode | PC | Android |
|---|---|---|
| Jelajah | WASD, Shift untuk lari, E interaksi | Joystick, ↟, E atau tombol Interaksi |
| Kamera | Tarik mouse pada dunia | Tarik area kosong pada dunia |
| Duel P1 | WASD, J serang, K tangkis | Joystick, A serang, B tangkis |
| Duel P2 | Panah, U serang, I tangkis | Duel lokal membutuhkan keyboard |
| Balap | WASD, Shift akselerasi | Joystick, ↟ |
| Panco | J dan L (lokal) | Dua tombol Dorong (lokal) |
| Menu | Esc / tombol ☰ | Tombol ☰ |

Gunakan peta lokasi untuk perjalanan cepat. Untuk mengubah karakter, gunakan Profil. Toko menjual pakaian dengan uang game. Menang pertandingan lokal dua pemain tidak menghasilkan uang/EXP agar gameplay karier tidak mudah dieksploitasi.

## Struktur
```
index.html                 markup menu/HUD
src/
  main.js                   loop permainan, state dan simulasi
  world.js                  kota, lingkungan dan kamera scene
  character.js              avatar dan sepeda prosedural, rig animasi
  data.js                   state, profil, misi, konfigurasi kompetisi
  input.js                  keyboard, joystick, kamera
  ui.js                     menu, interaksi dan minimap
  net.js                    Firebase Auth & RTDB (opsional)
  firebase-config.js        konfigurasi proyek pengguna
  style.css                 antarmuka responsif
vendor/                     Three.js lokal + lisensi
assets/                     ikon PWA
manifest.webmanifest        PWA
sw.js                       cache offline
database.rules.json         rules Firebase RTDB
firebase.json                konfigurasi deploy rules
vercel.json                  header hosting
server.mjs                   server static lokal
tests/                       unit dan smoke test browser
docs/                        desain game, Firebase, QA
```

## Batas versi 0.2.0
- Semua lokasi, NPC dan aset grafis merupakan rancangan original; dunia mini masih geometri prosedural dan bukan replika lokasi nyata.
- Belum memakai model GLB realistis, motion capture, Rapier, kendaraan jalan raya, interior lengkap, atau simulasi kerja mendalam.
- Panco berupa adu ketuk dengan pose 3D sederhana, bukan simulasi fisika lengan.
- Duel belum memiliki combo lanjutan, banyak gaya, ragdoll, atau hitbox tulang. Posisi dan jarak menentukan hit.
- Belum ada futsal (diprioritaskan kemudian jika dibutuhkan).
- Belum ada server pertandingan otoritatif, matchmaking, leaderboard global, co-op quest, atau sinkronisasi hasil kompetisi. Room online terbatas pada jelajah; Firebase adalah konfigurasi opsional.
- Editor, menu, kota dan duel sudah diperiksa di browser dengan renderer CPU. WebGL 2, integrasi Firebase dan instalasi PWA memerlukan uji lanjut di perangkat tujuan.

Lihat `docs/GAME-DESIGN.md`, `docs/FIREBASE.md`, dan `docs/QA.md`.
