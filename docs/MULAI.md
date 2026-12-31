# ANAK RANTAU v0.4.9

## Membuka permainan

Buka `index.html` di Chrome, Edge, atau Firefox untuk mencoba perjalanan, bela diri, panco dan latihan futsal lokal. Kode 3D, tekstur, ekspresi dan suara pertarungan serta transaksi sudah ada di dalamnya. Untuk melanjutkan progres lama, gunakan alamat situs dan profil peramban yang sama seperti sebelumnya.

## Memperbarui situs GitHub Pages

Gunakan patch ini untuk memperbarui v0.4.8 ke v0.4.9. Paket memuat berkas yang berubah atau baru.

1. Buat cadangan folder game. Ekstrak ZIP di folder yang memuat `index.html` lama. Gabungkan subfolder dan timpa berkas yang namanya sama. Biarkan `src/firebase-config.js` tetap di tempatnya.
2. Unggah semua isi patch dalam satu commit ke folder yang diterbitkan GitHub Pages. Pastikan `index.html` dan `sw.js` sejajar di folder itu. Jangan menaruhnya di dalam subfolder tambahan.
3. Setelah GitHub Pages selesai menerbitkan perubahan, tutup tab game dan aplikasi lama. Buka [ANAK RANTAU v0.4.9](https://otibsu.github.io/AnakRantau/?v=0.4.9) satu kali saat terhubung ke internet.
4. Cek tulisan **v0.4.9** pada halaman awal. Jika masih muncul versi lama, tekan Ctrl+Shift+R di PC atau buka kembali alamat tadi di Chrome Android. Cek juga cabang dan folder publik di pengaturan Pages. Pertahankan data situs dan pilih **Lanjutkan** untuk memuat karakter lama.

Tunggu sampai titik hijau muncul di samping nomor versi sebelum memutus internet. Titik ini menandakan paket permainan lokal sudah tersedia di cache aplikasi. Siapkan aturan Firebase terpisah untuk pertandingan bambu melalui internet.

## Kampung Bambu

Mulai atau lanjutkan perjalanan sampai masuk kota. Gunakan **Menu → Kampung Bambu** untuk membuka daftar permainan. Untuk berkunjung dahulu, pilih **Menu → Peta lokasi → Kampung Bambu Bekasi** atau **Kampung Bambu Karawang**. Dekati lintasan dan tekan E atau ketuk **Main**. Pos ronda menggunakan anyaman dan lantai bambu. Papan nama BosBambu terpasang pada pos dan pagar. Tiang bendera memakai bambu dan kain Merah Putih tetap polos.

| Permainan | Cara bermain | PC | Gamepad |
| --- | --- | --- | --- |
| Egrang | Mulai dari kaki kiri. Lakukan 24 langkah dalam 34 detik. Salah pijak mengurangi nilai. | J dan L atau ← dan → | □ dan ○ atau D-pad |
| Gasing bambu | Tarik saat jarum berada di bidang hijau. Rekor dihitung dari putaran terlama dalam tiga tarikan. | J atau spasi | ✕ |
| Kentongan | Di latihan solo, tekan satu tombol untuk mulai. Ingat bunyi atau lampu panjang dan pendek, lalu tirukan tiga pola. Tiga kesalahan mengakhiri sesi. | J dan L atau ← dan → | □ dan ○ |

Di HP, ketuk tombol di tepi layar. Rekor pribadi tersimpan di profil. Uang, EXP, pakaian dan progres cerita tetap seperti semula. Panah kiri atas mengembalikan pemain ke posisi sebelum bermain.

## Tanding bambu berdua

1. Gunakan v0.4.9 di dua perangkat. Buka alamat situs untuk Firebase atau alamat server lokal untuk Wi-Fi. Buka **Menu → Kampung Bambu → Tanding berdua**. Jika sudah bergabung dalam ruang, bisa juga melalui **Menu → Multiplayer online → Tanding bambu**.
2. Masukkan kode yang sama, misalnya **BAMBU01**. Pilih jenis koneksi yang sama. Firebase memerlukan aturan tambahan di [panduan Firebase](FIREBASE.md). Untuk Wi-Fi, ikuti langkah 1 dan 2 pada bagian server lokal di bawah. Server harus dijalankan ulang setelah pembaruan.
3. Pilih permainan yang sama. Laga berlangsung di kampung peserta pertama. Tunggu hitung mundur. Saat main egrang, pemainmu ditandai lingkaran kuning. Pada gasing dan kentongan, pemainmu berada di kiri layar. Hasil atau kemajuan lawan tampil di sudut kanan atas.
4. Waktu tetap berjalan selama tanding. Egrang berlangsung maksimal 34 detik, gasing 45 detik, dan kentongan 60 detik. Kedua pemain menerima pola kentongan yang sama. Jika keduanya menuntaskan pola dengan nilai sama, waktu lebih cepat menentukan pemenang. Hasil gasing yang sama dihitung seri.
5. Pilih **Tanding ulang** di kedua perangkat untuk memulai laga baru. Menekan Esc, Options atau tanda panah saat laga berjalan mengakhiri pertandingan untuk keduanya. Gangguan koneksi tidak memberikan kemenangan otomatis. Jika putus, sambungkan kembali ke ruang yang sama.

Satu kode menampung paling banyak 12 pemain. Dalam satu kode tersedia satu pasangan per jenis permainan dan satu lapangan futsal untuk enam orang. Gunakan kode lain untuk pertandingan kedua dari jenis yang sama. Jika ingin khusus berdua, bagikan kode baru hanya kepada teman yang akan diajak bermain. Pemain kota dan mode Usil tidak memengaruhi peserta selama berkompetisi.

## Gerak warga

Cari Haris di sisi timur jalan utama Bekasi. Ia menggeser sapu di permukaan jalan dan berhenti untuk mengangguk saat disapa. Kedua tangan tetap memegang gagang. Rendi, Andri dan Umar memakai gerakan yang sama. Gerak mengambil posisi saat melihat ponsel, memeriksa jam, membawa tas, minum dan mengangkat paket juga disesuaikan.

## Layar awal

Pilih **Mulai perjalanan** untuk membuat karakter. Bila sudah ada simpanan, **Lanjutkan** menampilkan nama dan level. Tombol **Karakter baru** meminta konfirmasi terlebih dahulu.

Di PC gunakan tombol panah untuk memilih tombol dan tekan Enter untuk membuka. Ikon buku di kanan atas membuka panduan. Di HP, ketuk langsung salah satu gambar.

Keempat gambar **Latihan cepat** dapat dipilih tanpa profil. Duel, futsal 3v3, panco dan balap sepeda menggunakan lawan komputer. Uang, EXP dan catatan kompetisi di kota tetap utuh. Untuk kembali, gunakan panah keluar di panco atau pilih keluar dari menu pertandingan. Panco memakai tombol J atau Dorong. Dalam balapan ikuti lingkaran hijau, lalu tahan Shift atau Kayuh untuk mempercepat sepeda.

Ilustrasi senja dan empat ilustrasi latihan hanya digunakan di menu. Adegan berikutnya memakai model 3D permainan. Saat membangun ulang, simpan seluruh gambar menu di `assets/rantau/` dan jalankan `node tools/build.mjs`.

## Gambar saat tautan dibagikan

Berkas `assets/share/anak-rantau-048.jpg` dipakai untuk pratinjau tautan GitHub Pages. Jika pindah alamat situs, sesuaikan alamat absolut pada `og:image` di `tools/template.html` lalu bangun ulang. Layanan berbagi dapat menyimpan pratinjau lama untuk sementara. Permainan lokal tidak bergantung pada tautan ini.

## Langsung coba BosBambu

1. Di halaman awal, pilih **BosBambu**. Tekan **360°** untuk melihat seluruh badan. Geser pada model untuk mengatur sudut, atau tekan panah kiri dan kanan. Tekan **360°** sekali lagi untuk kembali.
2. Pilih **Lihat jurus** untuk menyaksikan rangkaian pembuka Sabet Tiga Ruas. Pilih **Latihan** untuk masuk ke gelanggang, termasuk jika belum membuat karakter. Latihan tidak mengubah kemenangan, uang, inventaris atau EXP.
3. Di mode cerita, kalahkan delapan lawan berbeda dari Karawang dan Bekasi. Masuk ke **Menu → Jawara daerah → BosBambu** lalu pilih **Temui** untuk pergi ke Pelataran Bambu atau **Tantang** untuk langsung memulai duel.
4. BosBambu memulai duel dengan silat. Saat HP tersisa 68 atau kurang, ia beralih ke karate. Pada 32 HP atau kurang ia memakai boxing. Ia menyelesaikan serangan sebelumnya sebelum berganti aliran. Hindari serangan berulang yang mudah dibaca. Balas saat ia menarik kaki.
5. Kemenangan pertama memberi gelar **Legenda Rantau**, Rp10.000 uang permainan dan 250 EXP. Kemenangan berikutnya memberi Rp2.000 dan 55 EXP. Jika sudah mengalahkan delapan lawan pada versi sebelumnya, lanjutkan profil lama di alamat situs dan peramban yang sama.

## Gerak karakter

Panjang langkah mengikuti perpindahan karakter. Kaki tumpu bertahan di tempat, lutut menekuk saat kaki mengayun, dan bahu bergerak berlawanan dengan pinggul. Di kota, tiap telapak mengikuti ketinggian jalan dan trotoar. Warga menoleh dan menyesuaikan sikap tubuh saat membawa barang, minum atau menyapa. Dalam futsal, perhatikan kaki tumpu, ayunan lengan dan gerak lanjutan setelah tendangan.

## Gamepad dan keyboard di PC

Sambungkan gamepad lewat USB atau Bluetooth. Buka game di tab aktif dan tekan lalu lepaskan satu tombol agar stik dikenali. Gunakan situs HTTPS untuk akses gamepad yang lebih andal. Bila gamepad belum terdeteksi, coba muat ulang sesudah stik tersambung. Periksa juga izin peramban. Panduan di bagian bawah mengikuti perangkat terakhir yang digunakan.

Jika posisi tombol berbeda, buka **Ikon buku → Kontrol gamepad → Sesuaikan empat tombol**. Pengaturan ini juga tersedia di **Menu → Kontrol & pengaturan**. Tekan dan lepaskan tombol sesuai urutan ✕, ○, □, △. Pemetaan tersimpan di peramban pada perangkat tersebut.

| Aktivitas | Gamepad | Keyboard atau mouse |
| --- | --- | --- |
| Bergerak | Analog kiri atau D-pad | ↑ ← ↓ → atau WASD |
| Mengatur kamera | Analog kanan, tekan R3 untuk tinggi semula | Geser mouse |
| Berlari | Tahan ○, R2 atau L3 | Shift |
| Menyapa warga atau berinteraksi | ✕ saat dekat | E |
| Membuka peta atau profil | □ untuk peta, △ untuk profil | Klik Lokasi atau profil |
| Memilih menu | D-pad atau analog kiri, lalu ✕ | Klik opsi |
| Kembali | ○ di menu | Esc |
| Membuka menu atau menjeda duel | Options atau Start | Esc |
| Meninju dan menendang | □ dan △ | J dan L |
| Menangkis | Tahan ○ | Tahan K |
| Mengelak | ✕ disertai arah, atau ✕ saja untuk mundur | Spasi dan arah |
| Panco | Tekan ✕ berulang | J |
| Futsal | ✕ oper, □ tembak, ○ rebut, △ atau R2 lari | K oper, J tembak, L rebut, Shift lari |
| Balap sepeda | Analog kiri dan tahan ✕ | Panah atau WASD dan Shift |
| Kedai dan pasar | Kiri atau kanan memilih, ✕ membeli, ○ kembali, L1 dan R1 ganti kios | A dan D atau panah, J membeli |
| Jawara | Kiri atau kanan memilih, L1 atau R1 pindah tab, R3 putar model, □ lihat jurus, △ temui, ✕ tanding | Panah untuk memilih, R putar model, L lihat jurus, E temui, J tanding |

Di studio karakter, ketik nama dengan keyboard. Gunakan □ untuk mengacak penampilan, analog kanan untuk memutar badan dan △ untuk masuk ke kota.

Dalam duel lokal, stik pertama mengendalikan P1 dan stik kedua mengendalikan P2. Dengan satu keyboard, P1 memakai WASD, J/K/L dan Spasi. P2 memakai panah, U/I/O dan Enter. Di luar duel dua pemain, tombol panah kembali menggerakkan hero. Saat game kehilangan fokus, lepaskan tombol dan kembalikan analog ke tengah sebelum melanjutkan. Gerakan elak punya jeda pendek dan tidak membuat karakter kebal.

## Kehidupan warga

Kota berisi 50 warga dengan identitas dan kombinasi pakaian tetap. Asep sering minum kopi di depan kontrakan. Di gang sebelah, Galih mengantar paket, Haris menyapu, sementara Deni dan Rijal berhenti untuk mengobrol. Ada pula warga yang berbelanja, memeriksa waktu, melihat ponsel, berlatih dan joging. Model tiga dimensi dimuat bertahap di sekitar pemain.

Dekati warga dan tekan **E** atau **✕**. Di HP, ketuk **Sapa**. Mereka menoleh, berhenti sejenak atau melambaikan tangan. Bergerak untuk mengakhiri percakapan. Beberapa kenalan lama juga mengomentari hasil kerja atau pertandinganmu saat disapa lagi. Lihat jumlah warga yang sudah dikenal di profil. Nama dan cerita seluruh warga bersifat fiktif.

## Jawara daerah

Pilih **BosBambu** di halaman awal untuk **Latihan bebas**. Pilih kota, pilih lawan, lalu tekan **Lihat jurus** untuk mempelajari gerakan pembukanya. Tekan **Latihan** untuk mencobanya di arena. Hasil latihan tidak menambah uang, EXP atau rekor. Bos yang masih terkunci dapat memperagakan jurusnya.

Untuk bermain dengan progres, pilih **Buat karakter** atau **Mode cerita** di layar yang sama. Jika sudah berada di kota, buka **Menu → Jawara daerah**. Pilih **Tantang** untuk langsung berduel atau **Temui** untuk berpindah ke dekat lawan. Ketika berada di dekat penanda wajik, tekan **E** atau ketuk **Tantang** untuk membuka kartu lawan.

| Wilayah | Lawan | Lokasi | Gerakan khas |
| --- | --- | --- | --- |
| Karawang | Ocid “Si Kancil” | Bengkel Cikampek | Tinju kembar |
| Karawang | Jalu “Sabit Sawah” | Pematang Telukjambe | Sapu pematang |
| Karawang | Darsa “Benteng Rel” | Depo Klari | Balik arah |
| Karawang | Bah Ranu “Maung Tarum” | Bantaran Tarum | Cakar Tarum |
| Bekasi | Bimo “Kilat Pabrik” | Gerbang Cikarang | Dorong gerbang |
| Bekasi | Emon “Guntur Pasar” | Los Tambun | Gedor tiga kali |
| Bekasi | Bayu “Belut Kali” | Gang Jatiasih | Langkah silang |
| Bekasi | Bang Gading “Palang Besi” | Simpang Bekasi Timur | Pintu besi |
| Duel puncak | BosBambu “Pendekar Pangkalan” | Pelataran Bambu | Sabet Tiga Ruas |

Semua karakter dan kisahnya fiktif. Nama tempat dipakai sebagai latar dunia permainan.

Kalahkan tiga preman berbeda di satu wilayah untuk membuka bos wilayah itu. Urutan kota bebas. Ketika HP bos tinggal separuh atau kurang, Bah Ranu beralih dari silat ke karate dan Bang Gading beralih dari karate ke tinju. Perhatikan perubahan aliran di sebelah nama bos. Jawara berpengalaman dapat membalas jika kamu mengulang serangan yang sama. Coba variasikan jurus dan mundur ketika lawan menangkis.

Untuk delapan petarung wilayah, kemenangan pertama memberi Rp1.900–Rp5.000 dan 55–140 EXP sesuai tingkat kesulitan. Menang lagi melawan orang yang sama memberi hadiah lebih kecil. Mengalahkan kedua bos memberi gelar **Jawara Dua Kota**. Periksa gelar dan jumlah lawan yang sudah dikalahkan di profil. Yang tersimpan adalah progres tiap karakter. Pertarungan ini melawan komputer, termasuk saat menjelajah bersama pemain lain.

Di layar pilihan lawan, gunakan panah kiri dan kanan untuk berganti lawan, panah atas dan bawah untuk berganti tab, **L** untuk melihat jurus, **J** untuk bertanding, **E** untuk tombol kedua dan **Esc** untuk kembali. Saat duel dimulai, gunakan kontrol pertarungan di bawah.

## Kontrol duel

Untuk langsung menguji gerakan, pilih **Duel cepat** di halaman awal. Kamu akan berlatih melawan Raka dengan karakter yang sudah ada atau karakter sementara. Progres tidak berubah. Pilih Menu lalu Halaman awal untuk keluar. Permainan akan dijeda jika tab disembunyikan.

Untuk pertandingan yang memberi hadiah, pilih **Menu → Kompetisi → Bela diri** di kota. Pilih **Lawan komputer** atau **Duel satu perangkat**. Hadiah hanya berlaku untuk kemenangan melawan komputer dalam mode perjalanan. Pemain kedua tersedia untuk duel lokal.

| Aksi | Pemain 1 | Pemain 2 | Ponsel |
| --- | --- | --- | --- |
| Gerak | WASD atau panah saat sendiri | Tombol panah | Joystick masing-masing |
| Tinju | J | U | Tinju |
| Tendang | L | O | Tendang |
| Tangkis | Tahan K | Tahan I | Tahan Tangkis |
| Jeda | Esc | Esc | Menu |

Coba pukul sekali dari posisi awal. Jika terlalu jauh, hanya terdengar ayunan dan HP lawan tetap. Majulah sekitar satu langkah dan tinju lagi. Tekan berurutan untuk berganti tangan. Tendangan menjangkau lebih jauh. Waktu dari mulai gerak ke kontak sekarang sekitar 0,13–0,22 detik, bergantung pada jurus dan aliran bela diri. Mundur sebelum serangan lawan sampai untuk menghindar.

Tekan berulang atau tahan **Tendang** tanpa arah untuk memakai empat variasi bergantian. Untuk memilih gerakan, tahan arah saat menekan **L** untuk pemain pertama, **O** untuk pemain kedua atau tombol **Tendang** di ponsel.

| Gerakan | Pemain 1 | Pemain 2 | Arah joystick |
| --- | --- | --- | --- |
| Depan | D | → | Mendekati lawan |
| Sabit | W | ↑ | Atas |
| Rendah | S | ↓ | Bawah |
| Samping | A | ← | Menjauhi lawan |

Kilatan keemasan muncul saat tangan atau kaki mengenai sasaran. Kilatan biru menunjukkan tangkisan yang mengurangi dampak. Tombol suara mengaktifkan atau mematikan efek audio. Periksa juga volume media perangkat. Pengaturan sistem untuk mengurangi gerakan akan meniadakan getaran kamera dan jejak serangan.

Di pembuatan karakter, pilih bagian tubuh dan aliran bela diri, lalu pilih **Peragakan gerakan**. Dalam pratinjau ini hanya terdengar ayunan karena tidak ada lawan.

## Jajan dan membeli kaus

Masuk ke kota, lalu pilih **Menu → Kedai & pasar**. Kamu juga bisa membuka peta, memilih **Kedai Senja** atau **Pasar Rantau**, lalu menekan **E** atau mengetuk **Aksi** di penanda. Kedua kios ada di sisi utara kota.

Gunakan panah di bawah adegan atau tombol A dan D untuk melihat barang. Tekan **Pesan**, **Beli & pakai**, **Pakai** atau tombol J. Semua harga memakai uang permainan.

| Produk | Harga | Hasil |
| --- | ---: | --- |
| Kopi tubruk | Rp1.000 | +3 EXP |
| Kopi susu | Rp1.500 | +4 EXP |
| Roti cokelat | Rp800 | +2 EXP |
| Kaus atau jersey baru | Rp3.500–Rp6.500 | Masuk inventaris dan langsung dipakai |
| Kaus milik sendiri | Gratis | Ganti pakaian |

Saldo awal karakter baru Rp2.500. Untuk mendapat upah Rp2.000, ambil satu giliran kerja di Kawasan Industri dan susun tiga peti. Kaus bata seharga Rp3.500 bisa dibeli setelah itu.

- Sebelum uang berpindah tangan, **Batal** atau Esc membatalkan transaksi tanpa biaya.
- Setelah dibayar, **Lewati** atau Esc mengakhiri animasi. Barang atau EXP tetap menjadi milikmu. Pilih **Kembali** untuk melanjutkan perjalanan.
- Pesanan dikunci selama adegan. Karakter yang memakai kaus milik sendiri langsung masuk ke adegan mencoba pakaian.
- Saat tab tersembunyi, adegan dijeda. Tombol pengeras suara di kanan atas mengatur efek suara. Opsi pengurangan gerak di perangkat membuat kamera tetap di posisi lebar.
- Progres tersimpan di peramban. Bila penyimpanan lokal ditolak, transaksi batal dan uang tetap utuh. Cadangan daring memakai menu profil yang sudah ada.

## Jalan dan lapangan

Lampu berada di trotoar dan menghadap ke jalan. Setiap kabel memanjang dari isolator ke isolator di tiang berikutnya. Kaki tiang kanopi dan umbul-umbul mengikuti posisi penghalang saat berjalan. Kios Pasar Rantau mendapat ruang di depan bangunan. Penyangga dan dudukan lampu tribun futsal sudah sejajar.

## Pemulihan saat halaman gagal dimuat

Versi ini juga memuat perbaikan ekspresi panco. Bila konsol masih merujuk ke `bootstrap.js?v=0.4.1` atau `panco.js:4`, periksa halaman yang diterbitkan. Berkas `index.html` baru berukuran sekitar 7,3 MB, memiliki penanda `ar-build` 0.4.9 dan berakhir dengan penanda `ar-finish-0.4.9`. Pembaruan PWA tersimpan setelah berkas lengkap tersedia. Jika salah satu server sempat mengirim versi lama, PWA yang sudah memuat v0.4.9 tetap memakai salinan terbaru di perangkat.

## Mode daring dan pemeliharaan

Firebase hanya dibaca saat memilih gabung via Firebase atau cadangan profil. Untuk tanding bambu lewat Firebase, tambahkan cabang aturan bambu. Lihat [panduan Firebase](FIREBASE.md) jika memakai fitur daring. Berkas HTML mandiri yang dibuka langsung melalui pengelola berkas hanya mengaktifkan permainan lokal.

Sumber game tetap terpisah di `src`, `assets` dan `vendor`. Untuk pengembangan berikutnya, ubah sumber atau `tools/template.html` lalu jalankan `node tools/build.mjs` dengan Node.js 22 terbaru atau 24 di komputer pengembang. Ini dilakukan hanya jika mengubah sumber. ZIP ini sudah berisi hasil siap unggah. Ganti versi di sumber, template dan worker saat membuat rilis baru. Pembuat paket memeriksa impor, ekspor dan fungsi ekspresi sebelum menulis halaman. Berkas konfigurasi tidak disisipkan ke hasil pembuatan.

## Bermain futsal

Tekan Futsal 3v3 pada halaman awal untuk berlatih dengan lima pemain komputer. Tidak perlu membuat profil. Jika sudah berada di kota, pilih Menu → Kompetisi → Futsal 3 lawan 3. Peta juga menyediakan perjalanan cepat ke Lapangan Futsal.

Kedua tim memakai 3 pemain termasuk 1 kiper. Nomor 09 menjadi penyerang, 07 sayap dan 01 kiper. Pemain bergabung bergantian ke Karawang dan Bekasi. Panah kuning menandai pemain sendiri. Karawang menyerang ke kanan dan Bekasi ke kiri. Tim dengan lebih banyak gol dalam dua menit waktu bermain menang. Laga berakhir lebih awal ketika satu tim mencetak lima gol. Skor sama berarti seri.

| Aksi | PC | Android |
| --- | --- | --- |
| Gerak dan giring | WASD atau panah | Joystick |
| Sprint | Tahan Shift | Tahan Lari |
| Arah tembakan | Arahkan W atau S lalu tekan J | Arahkan joystick dan ketuk Tembak |
| Umpan | Arahkan ke rekan lalu tekan K | Arahkan joystick dan ketuk Oper |
| Merebut bola | Dekati pemilik bola lalu tekan L | Dekati lawan lalu ketuk Rebut |
| Keluar | Esc lalu Keluar | Panah kiri atas lalu Keluar |

Dekati bola bebas untuk menguasainya. Pemain yang menjadi kiper perlu bergerak menutup jalur tembakan. Jangkauan menangkap lebih luas di depan gawangnya. Setelah bola keluar, wasit memilih pemain terdekat dari tim yang berhak. Lepaskan tombol lari untuk memulihkan stamina. Mode persahabatan tidak memberikan uang atau EXP.

## Server lokal untuk bambu dan futsal melalui Wi-Fi

1. Di satu PC dengan Node.js, buka terminal di folder proyek yang sudah diperbarui dan memuat index.html. Pengujian lokal menggunakan Node.js 24.24.0. Jalankan perintah berikut tanpa instalasi paket tambahan.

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

Pengujian tambahan mencakup 12 koneksi ke server Wi-Fi di satu komputer, simulasi Firebase, uji dua sesi Chromium untuk ketiga permainan bambu dan pemeriksaan profil setelah pembaruan PWA. Pengujian otomatis mencakup pemuatan skrip HTML dengan simulasi tombol dan elemen halaman, penyimpanan gelar, gerak lima puluh warga, posisi telapak di tepi trotoar, waktu benturan, gerak sendi, kendali dua pemain, pemutaran efek dengan simulasi Web Audio, letak tiang, simulasi bola, aturan gol, kontrol, data avatar, senggolan dan simulasi pertandingan enam pemain. Layar awal, pembuatan karakter, pemuatan karakter lama dan tombol latihan juga diuji di Chromium dengan ukuran layar PC dan simulasi sentuh. Versi ini belum diuji langsung di peramban perangkat fisik, gamepad fisik atau proyek Firebase aktif. Peramban, jenis perangkat dan kualitas koneksi dapat memengaruhi respons kontrol. Futsal daring memakai perangkat pemandu sehingga ditujukan untuk laga persahabatan. Duel dan panco dapat dimainkan melawan komputer atau berdua pada satu perangkat. Balap sepeda memakai lawan komputer.
