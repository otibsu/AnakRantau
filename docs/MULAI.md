# ANAK RANTAU v0.4.2

## Membuka permainan

Buka `index.html` di Chrome, Edge, atau Firefox untuk mencoba perjalanan dan latihan lokal. Berkas ini sudah membawa mesin 3D, ekspresi panco, tata letak, font dan tekstur. Untuk melihat progres lama atau memakai Firebase, gunakan situs yang biasa dipakai bermain melalui profil browser yang sama.

## Memperbarui situs GitHub Pages

1. Buat salinan cadangan folder game. Ekstrak patch di folder yang memuat `index.html` lama, gabungkan subfolder dan pilih timpa untuk nama yang sama. Pertahankan `src/firebase-config.js`. Patch tidak mengubah konfigurasi itu.
2. Unggah isi hasil ekstraksi ke cabang dan folder yang diterbitkan oleh GitHub Pages, termasuk `index.html` dan `sw.js` pada tingkat yang sama. Jangan unggah ZIP mentah atau menambah subfolder di atasnya. Simpan dalam satu commit.
3. Setelah deployment selesai, tutup semua tab game dan buka [ANAK RANTAU v0.4.2](https://otibsu.github.io/AnakRantau/?v=0.4.2). Cek tulisan v0.4.2 di layar awal. Di ponsel, tutup PWA lama dan buka tautan di Chrome saat terhubung internet satu kali.
4. Jika tulisan masih v0.4.1, gunakan Ctrl+Shift+R di PC atau periksa cabang dan folder deployment GitHub Pages. Jangan menghapus data situs atau penyimpanan lokal. Hindari membuat karakter baru jika ingin mempertahankan progres.
5. Pilih **Lanjutkan** atau buat karakter pertama. Masuk ke kota dan pilih **Menu → Kompetisi → Panco**. Pilih lawan komputer atau teman. Tekan J atau ketuk Dorong. Tombol kembali di kiri atas mengembalikan pemain ke kota.

## Tentang pesan prepareExpression

Versi sebelumnya meminta fungsi ekspresi wajah dari berkas kepala yang terpisah. Jika `head.js` dan `panco.js` berasal dari versi berbeda, browser bisa menghentikan seluruh pemuatan. Versi 0.4.2 memakai satu halaman yang memuat seluruh kode permainan dan perubahan ekspresi. Versi ini tidak membutuhkan unduhan modul terpisah saat masuk. Sumber kedua modul juga diperbarui agar salinan modular lama dapat diperbaiki.

Jika konsol masih merujuk ke `bootstrap.js?v=0.4.1` atau `panco.js:4`, browser masih memuat halaman lama. Periksa `index.html` di folder publik. Berkas baru berukuran sekitar 6 MB dan mempunyai penanda `ar-build` untuk versi 0.4.2. Unduhan pertama bisa lebih lama di jaringan pelan. Cache PWA disiapkan setelah berkas lengkap tersedia.

## Mode daring dan pemeliharaan

Firebase hanya dibaca saat memilih gabung via Firebase atau cadangan profil. Tidak diperlukan perubahan Authentication atau Rules untuk mengatasi error ekspresi. Lihat [panduan Firebase](FIREBASE.md) jika memakai fitur daring. Berkas HTML mandiri yang dibuka langsung melalui pengelola berkas hanya mengaktifkan permainan lokal.

Sumber game tetap terpisah di `src`, `assets` dan `vendor`. Untuk pengembangan berikutnya, ubah sumber atau `tools/template.html` lalu jalankan `node tools/build.mjs` dengan Node.js 22 terbaru atau 24 di komputer pengembang. Ini dilakukan hanya jika mengubah sumber. ZIP ini sudah berisi hasil siap unggah. Ganti versi di sumber, template dan worker saat membuat rilis baru. Pembuat paket memeriksa impor, ekspor dan fungsi ekspresi sebelum menulis halaman. Berkas konfigurasi tidak disisipkan ke hasil pembuatan.

## Langsung bermain

Tekan Futsal 3v3 pada halaman awal untuk berlatih dengan lima pemain komputer. Tidak perlu membuat profil. Jika sudah berada di kota, pilih Menu → Kompetisi → Futsal 3 lawan 3. Peta juga menyediakan perjalanan cepat ke Lapangan Futsal.

Kedua tim memakai 3 pemain termasuk 1 kiper. Nomor 09 menjadi penyerang, 07 sayap dan 01 kiper. Pemain bergabung bergantian ke Karawang dan Bekasi. Panah kuning menandai pemain sendiri. Karawang menyerang ke kanan dan Bekasi ke kiri. Tim dengan lebih banyak gol dalam dua menit waktu bermain menang. Laga berakhir lebih awal ketika satu tim mencetak lima gol. Skor sama berarti seri.

| Aksi | PC | Android |
| --- | --- | --- |
| Gerak dan giring | WASD | Joystick |
| Sprint | Tahan Shift | Tahan Lari |
| Arah tembakan | Arahkan W atau S lalu tekan J | Arahkan joystick dan ketuk Tembak |
| Umpan | Arahkan ke rekan lalu tekan K | Arahkan joystick dan ketuk Oper |
| Merebut bola | Dekati pemilik bola lalu tekan L | Dekati lawan lalu ketuk Rebut |
| Keluar | Esc lalu Keluar | Panah kiri atas lalu Keluar |

Dekati bola bebas untuk menguasainya. Pemain yang menjadi kiper perlu bergerak menutup jalur tembakan. Jangkauan menangkap lebih luas di depan gawangnya. Setelah bola keluar, wasit memilih pemain terdekat dari tim yang berhak. Lepaskan tombol lari untuk memulihkan stamina. Mode persahabatan tidak memberikan uang atau EXP.

## Enam pemain di Wi-Fi yang sama

1. Di satu PC dengan Node.js, buka terminal di folder yang memuat index.html hasil penggabungan kedua ZIP. Pengujian lokal menggunakan Node.js 24.24.0. Jalankan perintah berikut tanpa instalasi paket tambahan.

   ```sh
   node lan/start.mjs
   ```

2. Biarkan terminal tetap terbuka. Hubungkan HP dan PC ke jaringan privat yang sama. Buka alamat http yang tercetak di terminal pada setiap perangkat. Alamat localhost hanya untuk PC yang menjalankan server. Jika tidak terhubung, periksa apakah jaringan mengizinkan perangkat saling berkomunikasi dan apakah port 8080 diizinkan di jaringan privat. Hindari meneruskan port ini ke internet.
3. Buat atau lanjutkan karakter di tiap perangkat. Pilih Menu → Kompetisi → Futsal 3 lawan 3 → Bermain bersama. Ketik kode yang sama, misalnya RANTAU01. Pilih Gabung via Wi-Fi lokal di keenam perangkat.
4. Jika sudah masuk ruang jelajah, buka Multiplayer → Futsal 3 lawan 3. Tunggu sampai enam nama tampil. Semua slot, termasuk dua kiper, dikendalikan manusia. Pemain ketujuh dapat tetap menjelajah atau memilih ruang lain.
5. Hentikan server dengan Ctrl+C setelah semua keluar. Mode Wi-Fi memakai sesi sementara per koneksi. Server ini ditujukan untuk jaringan privat yang dipercaya.

Satu ruang menampung sampai 12 koneksi. Hanya satu laga futsal dapat berlangsung per kode ruang. Gunakan kode lain untuk pertandingan kedua. Enam pemain harus memakai jenis jaringan yang sama. Perangkat yang bergabung pertama menjalankan simulasi. Jangan kunci layar atau berpindah tab. Saat satu peserta keluar atau koneksi dinyatakan hilang, laga dihentikan dan pemain dapat masuk kembali ke lobi. Tidak ada AI pengganti atau pemindahan peran pemandu otomatis. Tombol keluar di tengah laga meminta konfirmasi.

## Saling berinteraksi di kota

Masuk lewat Menu → Multiplayer online. Pemain di dekatmu dapat disapa dengan G atau tombol Sapa di samping namanya. Lokasi pemain lain tampak di peta kecil.

Untuk saling senggol, kedua pemain memilih Mode Usil hingga tertulis Aktif di menu Multiplayer, lalu kembali berjalan. Dekati pemain dalam jarak sekitar 1,6 meter dan tekan H atau Senggol. Senggolan dibatasi jarak, dinding, jeda dan perlindungan singkat setelah terkena. Tidak mengurangi uang, barang atau nyawa. Nonaktifkan Mode Usil kapan pun. Kontak kota tidak memengaruhi orang yang sedang bertanding, membuka menu, atau melakukan kegiatan pribadi.

## Batas pengujian

Pengujian otomatis mencakup simulasi bola, aturan gol, kontrol, data avatar, senggolan dan enam klien program yang terhubung ke server LAN. Belum dilakukan uji langsung pada enam perangkat fisik dan proyek Firebase aktif. Peramban, jenis perangkat dan kualitas koneksi dapat memengaruhi respons kontrol. Futsal daring memakai perangkat pemandu sehingga ditujukan untuk laga persahabatan. Duel, panco dan balap mempertahankan mode v0.3.0.
