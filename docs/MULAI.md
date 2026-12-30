# ANAK RANTAU v0.4.3

## Membuka permainan

Buka `index.html` di Chrome, Edge, atau Firefox untuk mencoba perjalanan, bela diri, panco dan latihan futsal lokal. Kode 3D, tekstur, ekspresi dan suara pertarungan sudah ada di dalamnya. Untuk melanjutkan progres lama, gunakan alamat situs dan profil peramban yang sama seperti sebelumnya.

## Memperbarui situs GitHub Pages

Patch kumulatif ini berlaku untuk v0.4.1 dan v0.4.2. Tidak perlu memasang v0.4.2 terlebih dahulu.

1. Buat cadangan folder game. Ekstrak ZIP di folder yang memuat `index.html` lama. Gabungkan subfolder dan timpa berkas yang namanya sama. Biarkan `src/firebase-config.js` tetap di tempatnya.
2. Unggah semua isi patch dalam satu commit ke folder yang diterbitkan GitHub Pages. Pastikan `index.html` dan `sw.js` sejajar di folder itu. Jangan menaruhnya di dalam subfolder tambahan.
3. Setelah GitHub Pages selesai menerbitkan perubahan, tutup tab game dan aplikasi lama. Buka [ANAK RANTAU v0.4.3](https://otibsu.github.io/AnakRantau/?v=0.4.3) satu kali saat terhubung ke internet.
4. Cek tulisan **v0.4.3** pada halaman awal. Jika masih muncul versi lama, tekan Ctrl+Shift+R di PC atau buka kembali alamat tadi di Chrome Android. Cek juga cabang dan folder publik di pengaturan Pages. Pertahankan data situs dan pilih **Lanjutkan** untuk memuat karakter lama.

## Menjajal gerakan baru

Untuk langsung menguji gerakan, pilih **Duel cepat** di halaman awal. Kamu akan berlatih melawan Raka dengan karakter yang sudah ada atau karakter sementara. Progres tidak berubah. Pilih Menu lalu Halaman awal untuk keluar. Permainan akan dijeda jika tab disembunyikan.

Untuk pertandingan yang memberi hadiah, pilih **Menu → Kompetisi → Bela diri** di kota. Pilih **Lawan komputer** atau **Duel satu perangkat**. Hadiah hanya berlaku untuk kemenangan melawan komputer dalam mode perjalanan. Pemain kedua tersedia untuk duel lokal.

| Aksi | Pemain 1 | Pemain 2 | Ponsel |
| --- | --- | --- | --- |
| Gerak | WASD | Tombol panah | Joystick masing-masing |
| Tinju | J | U | Tinju |
| Tendang | L | O | Tendang |
| Tangkis | Tahan K | Tahan I | Tahan Tangkis |
| Jeda | Esc | Esc | Menu |

Coba pukul sekali dari posisi awal. Jika terlalu jauh, hanya terdengar ayunan dan HP lawan tetap. Majulah sekitar satu langkah dan tinju lagi. Tekan berurutan untuk berganti tangan. Tendangan butuh persiapan lebih lama dan bisa menjangkau lebih jauh. Mundur sebelum serangan lawan sampai untuk menghindar.

Kilatan keemasan muncul saat tangan atau kaki mengenai sasaran. Kilatan biru menunjukkan tangkisan yang mengurangi dampak. Tombol suara mengaktifkan atau mematikan efek audio. Periksa juga volume media perangkat. Pengaturan sistem untuk mengurangi gerakan akan meniadakan getaran kamera dan jejak serangan.

Di pembuatan karakter, pilih bagian tubuh dan aliran bela diri, lalu pilih **Peragakan gerakan**. Dalam pratinjau ini hanya terdengar ayunan karena tidak ada lawan.

## Jalan dan lapangan

Lampu berada di trotoar dan menghadap ke jalan. Setiap kabel memanjang dari isolator ke isolator di tiang berikutnya. Kaki tiang kanopi dan umbul-umbul mengikuti posisi penghalang saat berjalan. Kios Pasar Rantau mendapat ruang di depan bangunan. Penyangga dan dudukan lampu tribun futsal sudah sejajar.

## Pemulihan saat halaman gagal dimuat

Versi ini juga memuat perbaikan ekspresi panco. Bila konsol masih merujuk ke `bootstrap.js?v=0.4.1` atau `panco.js:4`, periksa halaman yang diterbitkan. Berkas `index.html` baru berukuran sekitar 6,4 MB, memiliki penanda `ar-build` 0.4.3 dan berakhir dengan penanda `ar-finish-0.4.3`. Pembaruan PWA baru tersimpan setelah berkas lengkap tersedia.

## Mode daring dan pemeliharaan

Firebase hanya dibaca saat memilih gabung via Firebase atau cadangan profil. Pembaruan gerakan dan suara tidak memerlukan perubahan Authentication atau Rules. Lihat [panduan Firebase](FIREBASE.md) jika memakai fitur daring. Berkas HTML mandiri yang dibuka langsung melalui pengelola berkas hanya mengaktifkan permainan lokal.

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

Pengujian otomatis mencakup waktu benturan, gerak sendi, kendali dua pemain, pemutaran efek dengan simulasi Web Audio, letak tiang, simulasi bola, aturan gol, kontrol, data avatar, senggolan dan enam klien program yang terhubung ke server LAN. Belum dilakukan uji langsung pada enam perangkat fisik dan proyek Firebase aktif. Peramban, jenis perangkat dan kualitas koneksi dapat memengaruhi respons kontrol. Futsal daring memakai perangkat pemandu sehingga ditujukan untuk laga persahabatan. Duel dan panco dapat dimainkan melawan komputer atau berdua pada satu perangkat. Balap sepeda memakai lawan komputer.
