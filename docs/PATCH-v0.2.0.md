# ANAK RANTAU · Pembaruan visual 0.2.0

## Cara memasang
1. Siapkan salinan proyek **0.1.0**. Simpan perubahan lokal di Git atau salin folder lama terlebih dahulu. Progres lokal bisa diekspor lewat Menu → Kontrol & pengaturan → Ekspor profil JSON.
2. Ekstrak ZIP ini di folder yang berisi `index.html`, `src`, `assets`, dan `vendor`. Gabungkan folder dan timpa berkas yang senama. Three.js dan ikon dari proyek dasar masih diperlukan. Berkas konfigurasi Firebase milik Anda tidak disertakan dalam patch.
3. Jalankan `npm start` dari folder proyek, lalu buka http://localhost:8080. Untuk hosting, unggah isi proyek gabungan ke lokasi lama. Tidak perlu memasang dependensi tambahan.
4. Muat ulang saat online sampai angka versi di menu menjadi **v0.2.0**. Jika masih versi lama, tutup semua tab dan buka kembali. Jangan hapus data situs. Profil berada di penyimpanan lokal browser dan terikat pada alamat situs yang sama.
5. Jika memakai Firebase, ikuti catatan di bawah untuk menampilkan penampilan lengkap antarpemain. Game lokal tidak memerlukan Firebase.

## Studio karakter
- Pilih **Mulai perjalanan** untuk profil pertama atau **Lanjutkan** untuk profil lama. Di kota, ketuk **AR → Ubah penampilan**.
- Di **Wajah**, pilih salah satu dari tiga wajah dasar, warna kulit, dan ubah lebar rahang, jarak mata, hidung, atau bibir.
- Di **Rambut**, pilih potongan, warna rambut, topi, dan kacamata. Topi menutupi sebagian rambut. Memilih potongan baru melepas topi.
- Di **Busana**, pilih model kaus, Henley atau raglan, motif polos, flanel atau kawung, warna yang sudah dimiliki, celana dan sepatu.
- Di **Postur**, atur lebar tubuh, pilih aliran, lalu tekan **Peragakan gerakan**. Tombol dadu mengacak penampilan. Tombol panah melingkar mengembalikan pilihan saat studio dibuka.
- Geser model ke samping untuk memutar, atau gunakan panah. Ubah jarak kamera di bagian bawah dan pilih cahaya senja, netral, atau malam di atas.
- Pilih **Simpan perubahan**. Panah kembali membatalkan pengeditan. Memilih karakter baru mengganti progres lokal setelah masuk ke kota.

## Ruang Firebase
Aturan Realtime Database dalam `database.rules.json` menambah kolom opsional `details` pada pemain di ruang. Jika sudah memakai aturan sendiri, gabungkan hanya validator kolom tersebut di `rooms/$room/players/$uid`. Pertahankan izin baca dan tulis yang sudah ada. Jika masih memakai aturan asli 0.1.0, unggah aturan baru ke proyek Firebase yang sama. Tidak perlu menghapus atau memigrasi profil.

Format terdiri atas empat kelompok tiga digit untuk rahang, mata, hidung, bibir, masing-masing ditambah 100, diikuti tujuh digit untuk rambut, topi, kacamata, motif, model, celana, dan sepatu. Profil dan klien versi lama dapat memakai isian dasar. Apabila server menolak kolom baru saat masuk, game mencoba kembali dengan format lama. Cadangan profil tetap manual seperti versi sebelumnya.

## Batas visual
Halaman awal memakai ilustrasi sinematik orisinal. Studio, kota dan arena merender geometri 3D. Profil dasar berupa tiga wajah pria dewasa fiktif. Mata dan mulut memakai tekstur pada permukaan wajah yang berubah bentuk. Animasi mimik, percakapan bibir, pemindaian foto dan simulasi fisika kain belum tersedia.

Detail model dan resolusi disesuaikan untuk beban permainan. WebGL 2 diprioritaskan. Jika tidak tersedia, renderer CPU memakai geometri yang sama dengan pencahayaan sederhana dan resolusi lebih rendah. Performa pada HP bergantung pada perangkat. Versi ini belum divalidasi sebagai rilis produksi.

## Aset
Tekstur karakter, lingkungan dan ilustrasi menu dibuat khusus untuk proyek ini. Pola kawung dan flanel digambar secara prosedural. Lisensi font Barlow Condensed dan DM Sans tersedia di `assets/rantau`. Lisensi Three.js ada di `vendor`.
