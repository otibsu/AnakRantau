# Firebase untuk ANAK RANTAU v0.4.2

Mode latihan dan server Wi-Fi dalam paket tidak memerlukan Firebase. Firebase dipakai untuk ruang jelajah daring, futsal daring dan cadangan profil. Versi ini memakai Firebase Authentication dan Realtime Database. Prototipe koordinasi Firestore sebelumnya tetap terpisah.

## Membaca konfigurasi lama

Mode lokal tidak meminta konfigurasi atau SDK Firebase. Pemain dapat membuat karakter, berkeliling, berlatih futsal, atau masuk ke server Wi-Fi lokal tanpa menyiapkan proyek Firebase.

Ketika memilih koneksi atau cadangan Firebase, game membaca satu objek konfigurasi Web App dari `src/firebase-config.js`. Format `const firebaseConfig = { ... }`, `export const firebaseConfig = { ... }`, `export default { ... }`, `window.firebaseConfig = { ... }` dan JSON diterima. Nilai harus berupa teks langsung. Kode tambahan dari cuplikan Console tidak dijalankan. Pertahankan hanya satu konfigurasi agar proyek tidak tertukar.

Gunakan nilai `apiKey`, `projectId`, `authDomain`, `appId` dari Web App dan salin `databaseURL` persis dari Realtime Database. Jangan memasukkan token pengguna, kata sandi atau kunci privat. Jika cuplikan lama memakai variabel lingkungan, isi nilai Web App saat proses build. Periksa koneksi menggunakan akun tamu dan ruang percobaan setelah publikasi.

## Persiapan

1. Pertahankan konfigurasi Web App di src/firebase-config.js. Jika kolom masih berisi contoh, isi dari aplikasi web di proyek Firebase yang sesuai, termasuk databaseURL. Jangan letakkan akun layanan atau kunci privat di dalam web.
2. Aktifkan Anonymous di Authentication dan siapkan Realtime Database. Gunakan satu koneksi per perangkat. Identitas tamu pada dua perangkat umumnya berbeda.
3. Simpan salinan aturan database yang lama. Firebase Console → Realtime Database → Rules menggunakan isi firebase/database.rules.json. Jika proyek khusus ANAK RANTAU masih memakai aturan bawaan v0.3.0, file baru mempertahankan jalur profiles dan rooms lalu menambahkan rantau4. Untuk proyek dengan aturan khusus, gabungkan hanya bagian rules.rantau4 ke dalam rules yang ada. Periksa akses lebih luas di atas jalur ini. Uji di lingkungan terpisah sebelum menerbitkan perubahan yang sesuai.
4. Unggah pembaruan web dan gunakan versi yang sama di semua perangkat. Pilih Menu → Kompetisi → Futsal 3 lawan 3 → Bermain bersama. Ketik kode ruang 3–16 huruf, angka, garis bawah atau tanda hubung. Tekan Gabung via Firebase di enam perangkat. Untuk menjelajah dahulu, masuk dari Menu → Multiplayer online dan pilih koneksi dengan kode yang sama.

## Data dan akses

Setiap koneksi memakai ID unik di bawah rantau4/{kode}. Jalur city memuat posisi, tampilan, interaksi dan visibilitas di kota. Jalur squad memuat peserta lapangan. Jalur input memuat arah dan nomor aksi. Jalur screen memuat cuplikan pertandingan yang dibaca dari perangkat pemandu. Saat keluar, masing-masing koneksi hanya membersihkan simpulnya. Kode laga dibentuk dari enam ID dan tiket baru agar skor lama tidak tertukar.

Klien mengabaikan input yang berulang. Pergerakan dihentikan saat paket kendali terlalu lama tidak diperbarui. Laga berhenti jika peserta keluar, sambungan hilang atau pemandu tidak menerima sinyal peserta selama 15 detik. Hasil futsal tidak dikirim sebagai hadiah ke dompet profil.

Aturan contoh mewajibkan autentikasi dan memeriksa pemilik serta bentuk data di simpul baru. Kode ruang bukan rahasia. Pengguna terautentikasi yang mengetahui kode dapat membaca data ruang tersebut. Gunakan nama panggilan. Batas ruang, urutan peserta dan skor laga merupakan aturan klien dalam mode persahabatan. Untuk turnamen berhadiah, perlukan wasit tepercaya di server, otorisasi keanggotaan, pembatasan frekuensi dan pencatatan hasil terverifikasi. Pantau penggunaan bandwidth RTDB sebelum memperluas akses.

## Jika tidak dapat tersambung

- Konfigurasi belum diisi. Periksa API key Web App, authDomain, projectId dan databaseURL.
- Akses ditolak. Periksa Anonymous Auth dan aturan rantau4 pada database yang ditunjuk aplikasi.
- Jumlah pemain berbeda. Periksa kode ruang, jenis jaringan, versi aplikasi dan akun yang dipakai. Jangan gabungkan klien v0.3.0 dan v0.4.2.
- Cadangan profil memakai jalur profiles/{uid} lama. Jangan memulihkan cadangan yang tidak diinginkan. Ekspor profil lokal melalui pengaturan sebelum mengganti data.

Rujukan resmi tersedia pada [penulisan RTDB](https://firebase.google.com/docs/database/web/read-and-write), [pemutusan koneksi](https://firebase.google.com/docs/database/web/offline-capabilities), serta [aturan validasi](https://firebase.google.com/docs/database/security/rules-conditions).
