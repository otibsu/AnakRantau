# Pengujian ANAK RANTAU 0.2.0

## Pengujian otomatis
Jalankan `npm test` dari proyek lengkap. Pengujian mencakup mekanik permainan dari versi sebelumnya, migrasi profil, bidang opsional penampilan dalam ruang, perubahan titik wajah, koordinat model untuk dua tingkat detail, kamera dekat rumah, lampu studio, daftar aset PWA dan perubahan pose tangan. Pengujian model menggunakan sampel gabungan ekstrem yang mencakup tiap opsi. Semua kombinasi belum diuji satu per satu.

## Pemeriksaan visual
- Browser Chrome dengan renderer perangkat lunak. Pembuka, editor, penyimpanan perubahan, tampilan kota, serta duel lokal berhasil dijalankan dalam pengujian.
- Ukuran editor yang diperiksa termasuk 390 × 844 dan 820 × 390 piksel lewat simulasi area layar. Belum diuji pada ponsel fisik.
- Hasil render kota dan karakter tanpa antarmuka juga diperiksa langsung dengan renderer perangkat lunak yang digunakan game.
- Tes tambahan di `tests/smoke.py` disiapkan untuk Playwright dan Chromium. Skrip ini belum dijalankan penuh pada versi ini.

## Pengujian lanjutan
1. Gunakan HP Android dengan WebGL 2 untuk mengecek stabilitas, detail material dan kontrol sentuh. Ukur FPS pada perangkat target.
2. Aktifkan HTTPS dan uji instalasi, pembaruan dari cache 0.1.0 serta buka kembali setelah offline.
3. Uji masuk ruang dua perangkat, cadangan, pemulihan dan aturan Realtime Database pada proyek percobaan sebelum rilis publik.
