# ANAK RANTAU 0.3.0

Paket lengkap untuk hosting statis, 30 Desember 2026. Semua kode game, Three.js, font, tekstur dan ikon sudah disertakan. Tidak memerlukan patch lama, npm, atau proses build.

## Unggah

1. Ekstrak arsip ke folder kosong untuk memeriksa isinya. Berkas `index.html` harus langsung terlihat.
2. Untuk cPanel atau hosting biasa, unggah isi arsip ke direktori web tujuan atau ekstrak ZIP di direktori tersebut. Jika memakai Vercel, gunakan direktori yang memuat `index.html` sebagai Root Directory, pilih Other, tanpa perintah build dan gunakan folder akar sebagai output.
3. Untuk memperbarui instalasi lama, cadangkan situs dan pertahankan konfigurasi pribadi di `src/firebase-config.js` bila sudah diisi. Gunakan alamat situs lama agar progres di browser yang sama tetap terbaca. Pengaturan juga menyediakan ekspor profil JSON.
4. Buka alamat situs melalui HTTPS. Periksa angka v0.3.0 pada halaman awal. Bila versi lama masih terlihat, tutup semua tab game dan muat ulang saat terhubung. Hindari menghapus data situs.
5. Untuk memasang sebagai aplikasi di Android, gunakan opsi pemasangan pada browser yang mendukung PWA. Setelah pemuatan dan penyimpanan aset pertama selesai, mode lokal dapat dimainkan saat luring.

Untuk uji lokal, gunakan server statis seperti Live Server di folder ini. Versi web memuat modul JavaScript melalui HTTP atau HTTPS. Demo HTML mandiri yang dibagikan terpisah dapat dicoba tanpa server dan memakai profil demo sendiri.

## Mulai bermain

- Tekan Mulai perjalanan atau Lanjutkan. Game meminta layar penuh pada interaksi pengguna. Gunakan ikon empat sudut untuk mencoba lagi atau keluar. Di perangkat sentuh, game meminta orientasi lanskap. Jika permintaan ditolak dan layar masih tegak, game menata ulang area permainan secara mendatar pada browser yang mendukungnya.
- Saat baru muncul di kontrakan, berjalan maju mendekati Asep yang mengenakan kaus jingga. Berhenti ketika namanya muncul, lalu tekan E atau Sapa. Warga melambaikan tangan dan memberi petunjuk. Bergerak lagi untuk menutup percakapan. Jumlah warga yang dikenal tersimpan di Profil.
- Untuk mengubah wajah, buka Profil → Ubah penampilan → Wajah → Rambut wajah. Pilih Bersih, Jenggot tengah tanpa kumis, atau Janggut dan kumis. Simpan perubahan.
- Untuk panco, buka Menu → Kompetisi → Panco. Waktu 15 detik dimulai pada dorongan pertama. Hasil tampil di bawah arena. Kemenangan atas komputer menambah Rp1.200 uang game dan 35 EXP. Mode berdua memakai perangkat yang sama tanpa hadiah karier.

| Kegiatan | PC | HP |
| --- | --- | --- |
| Berjalan dan berlari | WASD, tahan Shift sambil bergerak | Joystick kiri, tahan Lari |
| Memutar kamera | Tarik dengan mouse | Geser area kosong |
| Peta dan interaksi | Klik Lokasi, tekan E di tujuan atau dekat warga | Peta berubah menjadi Aksi atau Sapa |
| Duel lokal | P1 memakai WASD dan J/K. P2 memakai panah dan U/I | Dua joystick, Serang dan Tangkis di sisi masing-masing |
| Balap sepeda | WASD dan Shift | Joystick dan Kayuh |
| Panco | Ketuk J berulang. P2 memakai L. P menjeda dan Esc kembali | Ketuk Dorong di sisi masing-masing. Jeda dan kembali ada di tepi atas |

## Isi arsip

| Lokasi | Fungsi |
| --- | --- |
| `index.html` | Halaman awal, editor dan tampilan permainan |
| `src/` | Logika, tampilan, kontrol, karakter, warga dan kompetisi |
| `assets/` | Ikon, font, tekstur dan lisensi font |
| `vendor/` | Three.js dan lisensinya |
| `manifest.webmanifest`, `sw.js` | Pemasangan dan cache PWA |
| `vercel.json` | Konfigurasi hosting Vercel |
| `firebase/` | Aturan dan konfigurasi penerapan Realtime Database opsional |
| `docs/` | Panduan ini dan petunjuk Firebase |

## Batas versi ini

Wajah dan ekspresi menggunakan model 3D prosedural. Kekuatan panco memakai sistem ketukan. Kinerja, izin layar penuh, dan pemasangan PWA bergantung pada browser dan perangkat. Mode lokal aktif tanpa akun. Fitur ruang daring hanya untuk menjelajah bersama setelah Firebase dikonfigurasi. Lihat [petunjuk Firebase](FIREBASE.md).
