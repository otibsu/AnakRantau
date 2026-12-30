# Quality Assurance — 0.1.0
## Sudah diverifikasi secara otomatis
- `npm test`: 11/11 pengujian unit/simulasi lulus.
- Parsing JavaScript (node --check) dan JSON valid.
- Model karakter, rig, sepeda dan world scene dapat dibangun dengan Three.js tanpa renderer; seluruh marker lokasi lolos pemeriksaan tabrakan.
- Simulasi gerakan, combat hit/block/cooldown/reward, local duel tanpa hadiah, race checkpoint/finish/reward dan panco/reward diuji.
- Server static melayani index.html dan aset inti melalui HTTP.
- ZIP diperiksa integritasnya.

## Belum diverifikasi
Browser headless Chromium di executor tidak bisa diluncurkan karena executable sebenarnya tidak tersedia. Karena itu tidak ada klaim desktop/mobile render, UX fisik HP, FPS, service worker runtime atau integrasi Firebase telah lulus uji end-to-end. Termasuk script smoke browser yang dapat dijalankan setelah memasang Playwright dan Chromium:

```
npm start
# terminal lain:
pip install playwright
playwright install chromium
python tests/smoke.py
```
Bila menggunakan Chromium sistem, atur CHROMIUM_PATH ke executable yang valid. Browser smoke test melibatkan input UI dan beberapa fixture untuk mempercepat penyelesaian pertandingan (bukan playtest penuh).

## Checklist uji perangkat
1. Chrome PC: tampilkan menu awal, buat karakter dengan nama, ubah wajah/rambut/pakaian, masuk kota. Refresh dan pastikan tombol Lanjutkan memulihkan profil.
2. WASD, Shift, klik-drag kamera, E. Cek bangunan tidak bisa ditembus. Coba semua lokasi via peta.
3. Kerja 3 peti -> upah/EXP. Latihan 5 repetisi -> EXP/kebugaran. Belanja pakaian -> pengurangan uang dan pakaian.
4. Duel AI: J/K, hp berubah, hadiah setelah menang; duel lokal WASD/J/K versus panah/U/I.
5. Balap: lintasi 8 checkpoint dalam urutan yang benar dengan WASD dan Shift; lihat posisi dan hadiah.
6. Panco AI & lokal: dorong meter dengan J/L atau tombol; hasil dan hadiah tepat. Escape membatalkan pertandingan.
7. Android portrait/landscape: joystick, layar tidak menggulir, tombol aksi tidak tumpang tindih. Cek performa, kualitas bayangan dan rotasi kamera.
8. Install PWA lewat HTTPS; setelah halaman pertama tersimpan, putus internet dan ulangi mode offline.
9. Firebase: dua perangkat terpisah dalam room yang sama; avatar bergerak dan menghilang ketika keluar; write profil milik orang lain dan akses unauthenticated ditolak. Uji hanya di project khusus.
10. Uji pemutusan koneksi, refresh, halaman tab background dan update service worker. Jangan diluncurkan sebagai multiplayer kompetitif publik sebelum server validasi/QA.
