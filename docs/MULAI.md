# ANAK RANTAU v0.4.1

Patch ini dapat langsung dipasang pada paket v0.3.0 atau v0.4.0. Halaman awal menampilkan dua pilihan. Pilih **Mulai perjalanan** untuk membuat karakter, atau **Lanjutkan** jika sudah ada profil di browser. Pilih **Futsal 3v3** untuk langsung berlatih.

## Memperbarui game di GitHub Pages

1. Simpan salinan folder game yang lama. Pertahankan berkas `src/firebase-config.js` beserta aset dan folder `vendor`. ZIP ini hanya memuat berkas baru dan berkas yang berubah.
2. Ekstrak isi ZIP ke folder yang berisi `index.html` versi lama. Gabungkan isi folder dan timpa berkas bernama sama. Pastikan `src/title.css`, `src/firebase-options.js`, `assets/rantau/peron.webp` dan `assets/rantau/rantau.svg` berada di jalur tersebut.
3. Unggah hasil penggabungan ke cabang dan folder yang dipakai GitHub Pages. Simpan perubahan dalam satu commit agar semua modul ikut terbit. Folder `lan` hanya diperlukan untuk server lokal. Situs statis tidak membutuhkan proses build.
4. Setelah penerbitan selesai, tutup tab game lama dan buka [ANAK RANTAU v0.4.1](https://otibsu.github.io/AnakRantau/?v=0.4.1). Jika masih melihat gambar lama, gunakan Ctrl+Shift+R di PC. Di Android, tutup aplikasi PWA dan buka tautan di Chrome satu kali saat tersambung internet. Jangan hapus penyimpanan situs agar profil lokal tetap tersedia.
5. Pertahankan alamat asli dan profil browser tempat menyimpan progres. Demo HTML menggunakan penyimpanan terpisah. Untuk menguji folder di PC tanpa hosting, jalankan `node lan/start.mjs` dari folder game, lalu buka alamat lokal yang ditampilkan.
6. Hanya fitur daring yang memerlukan konfigurasi Firebase. Ikuti [panduan Firebase](FIREBASE.md) jika hendak bermain melalui internet. Untuk pindah dari v0.3.0, periksa aturan tambahan `rantau4` di Realtime Database. Situs statis tidak menerapkan aturan itu secara otomatis.

## Jika pemuatan terhenti

- Pesan `does not provide an export named 'firebaseConfig'` berasal dari pemuatan jaringan versi lama. Modul v0.4.1 membaca pengaturan saat pengguna memilih fitur Firebase. Semua mode lokal bisa dimulai meski berkas tersebut hilang atau tidak valid.
- Jika pesan lama tetap muncul, periksa bahwa `index.html`, `sw.js`, `src/bootstrap.js`, `src/net.js` dan `src/firebase-options.js` telah terbit di jalur yang sama. Lakukan muat ulang penuh saat terhubung internet.
- Jika muncul pemberitahuan di tepi bawah, periksa berkas yang belum terunggah dan pilih **Coba lagi**. Gunakan HTTPS atau server lokal untuk folder proyek. Untuk bermain langsung dari berkas, buka Demo HTML di browser modern.
- Jika tombol **Lanjutkan** tidak muncul, pastikan alamat dan profil browser sama dengan yang dipakai saat bermain sebelumnya. Hindari membuat karakter baru untuk mengganti profil lama.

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
