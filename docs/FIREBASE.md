# Firebase opsional

Game dapat dimainkan secara lokal tanpa konfigurasi Firebase. Penyimpanan profil bawaan menggunakan penyimpanan browser. Ruang jelajah dan cadangan cloud memerlukan sambungan internet serta proyek Firebase sendiri.

1. Bila situs lama sudah memiliki konfigurasi Web App, pertahankan salinan milik Anda di `src/firebase-config.js`. Jika baru mulai, gunakan nilai konfigurasi aplikasi web dari proyek Anda, termasuk `databaseURL` milik Realtime Database.
2. Aktifkan metode masuk Anonymous di Authentication. Mode ini memisahkan data berdasarkan UID dan tidak otomatis menghubungkan identitas di beberapa perangkat.
3. Arsip menyertakan `firebase/database.rules.json` dan `firebase/firebase.json`. Untuk proyek baru, periksa dan uji aturan pada proyek uji sebelum produksi. Jika basis data sudah memiliki aturan, gabungkan bagian yang relevan. Hindari menimpa aturan lain di basis data yang sama.
4. Untuk migrasi dari 0.2.0, validator `rooms/$room/players/$uid/details` kini menerima 19 atau 20 digit. Digit tambahan menyimpan jenis janggut. Bila validator lama menolak format baru saat masuk, game mencoba format lama tanpa detail janggut.
5. Di dalam game, masuk melalui Menu → Multiplayer online. Gunakan kode ruang yang sama pada dua perangkat untuk memeriksa penampilan dan gerak.

Jangan menyimpan berkas service account, kunci privat atau token admin di direktori web. Kredensial server tidak diperlukan di aplikasi klien ini. Pengujian versi ini mencakup format data dan logika lokal. Koneksi ke proyek Firebase aktif belum diuji. Pertandingan dan hadiah dihitung di perangkat dan belum memiliki verifikasi server.
