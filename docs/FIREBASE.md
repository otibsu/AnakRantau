# Konfigurasi Firebase — opsional untuk v0.1.0

**Offline tetap berfungsi tanpa konfigurasi Firebase.** Jangan mengganti database/formulir aplikasi lain dengan rules ini; buat project/database khusus ANAK RANTAU. Nama menu Firebase Console dapat berubah.

## Setup
1. Buat project Firebase baru khusus game, dan buat Web App.
2. Aktifkan Authentication > Sign-in method > Anonymous.
3. Buat Realtime Database di lokasi sesuai kebutuhan. Pilih mode terkunci (locked), jangan biarkan database test-mode terbuka.
4. Salin persis konfigurasi Web App di Firebase Console ke `src/firebase-config.js`. Isi apiKey, authDomain, projectId, databaseURL, appId. URL database wajib sesuai yang tertera pada database Anda.
5. Salin isi `database.rules.json` ke Rules pada Realtime Database, periksa dan publish. Alternatif deploy rules melalui Firebase CLI dengan project ID yang tepat menggunakan `firebase deploy --only database --project PROJECT_ID` setelah login dan setup CLI. 
6. Periksa Authorized Domains di Firebase Authentication (tambahkan domain Vercel jika diperlukan). Deploy ulang website. Jika service worker sudah ada, naikkan versi cache `sw.js`, lalu refresh.
7. Buka Menu > Multiplayer online. Isi kode room seperti RANTAU01 lalu gabung. Dari browser/device lain, gunakan kode yang sama. Setiap pemain memiliki autentikasi anonim yang berbeda dan tampak sebagai avatar di kota.
8. Gunakan tombol cadangkan dan pulihkan profil cloud untuk backup manual. Akun anonim terkait browser / penyimpanan browser; tidak menjamin pemulihan lintas perangkat. Untuk akun permanen perlu autentikasi akun email/Google pada versi berikut.

## Data
- `profiles/{uid}`: profil cadangan manual, baca/tulis hanya UID pemilik.
- `rooms/{room}/players/{uid}`: posisi, rotasi, gerak, tampilan avatar, nama panggilan dan waktu update. Auth wajib; hanya pemilik UID boleh menulis node sendiri. Room bisa dibaca user terautentikasi yang mengetahui kodenya. Ini bukan room privat dengan membership/ACL.
- Kehadiran disinkronkan sekitar 150 ms saat bergerak di dunia, dibersihkan dengan onDisconnect bila berhasil terhubung, dan avatar lama disaring di client.
- SDK Firebase dipanggil hanya saat fitur online digunakan (versi 10.14.1). Membutuhkan internet dan akses ke CDN Firebase serta project tujuan.

## Batas keamanan
Firebase Web App config adalah konfigurasi client; jangan memasukkan service-account JSON, private key, token server atau kredensial admin ke frontend. Rules ini merupakan baseline prototype dan belum diuji emulator/proyek nyata. Rules melarang akses tanpa auth, membatasi write per UID dan validasi field presence, tetapi **bukan anti-cheat**. Client dapat memodifikasi profil sendiri. Jangan gunakan data client sebagai hasil kompetisi resmi, saldo nyata, atau hadiah bernilai uang. Untuk produksi: App Check, autentikasi tetap, membership/ACL, rate limits server-side, kuota/monitoring, server otoritatif untuk match, reward dan ekonomi. Jangan mengumpulkan data pribadi siswa; gunakan nama panggilan.

## Penampilan lengkap di versi 0.2.0
Ruang dapat menerima kolom opsional `details`. Gabungkan validator pada `rooms/$room/players/$uid/details` dari berkas aturan terbaru bila ingin menyinkronkan fitur wajah, motif, celana, sepatu dan aksesori. Lihat [panduan patch](PATCH-v0.2.0.md). Pengujian format data sudah dilakukan secara lokal. Sambungan ke proyek Firebase nyata belum diuji.
