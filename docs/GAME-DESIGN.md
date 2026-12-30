# GAME DESIGN DOCUMENT — ANAK RANTAU
Versi desain 0.1 · 29 Desember 2026

## Identitas
**Judul:** ANAK RANTAU  
**Tagline:** Kota. Kerja. Juara.  
**Genre:** Life simulation + open world action adventure + arena kompetisi.  
**Target:** Remaja 13+, PC dan Android via web/PWA.  
**Arah visual akhir:** Realistis bernuansa Indonesia; versi pertama menggunakan aset 3D prosedural yang ringan.  
**Bahasa:** Indonesia, dengan dialog humor ringan; tidak merendahkan suku, daerah atau profesi.

## Premis
Karakter tiba di kontrakan kecil di Karawang Baru, wilayah industri fiktif yang terhubung dengan Bekasi Raya. Ia mencari kerja, mengelola uang, melatih kemampuan diri, bergaul dengan warga dan bersaing untuk menjadi juara. Keberhasilan diukur melalui perkembangan keterampilan, kemandirian dan reputasi, bukan semata-mata menang berkelahi. Pertarungan dilakukan sebagai olahraga di gelanggang, bukan tindak kekerasan terhadap warga.

## Core gameplay loop
1. Jelajahi kota, kenali titik aktivitas dan kebutuhan.
2. Kerjakan pekerjaan harian; hasilkan uang virtual dan EXP.
3. Latih kebugaran serta kemampuan bela diri.
4. Ikuti duel, balap sepeda dan panco.
5. Gunakan hadiah untuk pakaian, tingkatkan level, buka kegiatan baru.
6. Ulangi dengan tantangan baru, teman dan lingkungan yang terus berkembang.

## Peta dan lokasi awal
- Karawang Baru (bagian barat): kawasan industri, sirkuit sepeda, warung panco.
- Bekasi Raya (bagian timur): kontrakan, sasana, gelanggang, pasar.
- Tujuh titik aktivitas dapat dicapai lewat jalan dan minimap. Dua nama kawasan adalah fiktif dan bukan rekonstruksi peta kota sebenarnya.

## Perkembangan, keseimbangan dan ekonomi awal
| Aktivitas | Hadiah virtual | EXP | Mekanisme |
| --- | ---: | ---: | --- |
| Modal awal | Rp2.500 | 0 | Profil baru |
| Kerja harian | Rp2.000 | 35 | Sortir 3 peti |
| Latihan | Rp0 | 25 | 5 repetisi; kebugaran +0,2 maksimal 5 |
| Menang duel AI | Rp1.800 | 55 | Serang/tangkis dalam 60 detik |
| Balap posisi 1 | Rp2.500 | 65 | 8 checkpoint |
| Balap finis lainnya | Rp650 | 28 | Finis dalam 180 detik |
| Menang panco AI | Rp1.200 | 35 | Adu ketuk dalam 15 detik |
| Duel/panco lokal | Rp0 | 0 | Casual, bukan karier |
Level = 1 + floor(EXP/100). Uang adalah angka virtual, bukan saldo asli. Pembelian pakaian mulai Rp3.500. Angka awal untuk prototyping; perlu playtest untuk menentukan keseimbangan dan mencegah farming. Data karier offline adalah client-side.

## Karakter dan kompetisi
- Kustomisasi wajah, warna kulit, rambut, pakaian, postur, nama.
- Silat: jangkauan relatif lebih panjang, serangan semi cepat.
- Karate: serangan lebih kuat, cooldown lebih panjang.
- Boxing: serangan lebih cepat dengan jangkauan lebih dekat.
- Balap: tiga bot, checkpoint visual, 180 detik batas waktu.
- Panco: keseimbangan kekuatan, tekanan AI atau lawan lokal.
- Pemain lokal kedua memakai keyboard pada duel; panco bisa dua tombol sentuh.
- Kamera dinamis menyesuaikan aktivitas: follow/orbit, tampilan gelanggang, balap, panco.

## Roadmap bertahap
| Rilis | Sasaran | Catatan |
| --- | --- | --- |
| 0.1.0 | Fondasi playable | Kota mini, avatar prosedural, kerja/latihan, duel, balap, panco, UI, PWA, template Firebase |
| 0.2.0 | Visual dan fisika | Karakter GLB original/berlisensi, animasi transisi, Rapier/physics jika layak, tabrakan lebih baik, optimasi mobile |
| 0.3.0 | Career/life sim | Shift kerja nyata, kebutuhan karakter, NPC dialog, kontrakan, quest, motor/sepeda, kostum lebih banyak |
| 0.4.0 | Multiplayer | Akun permanen opsional, lobby/matchmaking, server validasi authoritative, PvP, co-op, sinkronisasi pertandingan, leaderboard |
| 0.5.0 | Kompetisi | Balap multiplayer, panco animasi fisik, turnamen, tambahan bela diri; futsal bila diprioritaskan |
| 1.0 | Rilis beta teruji | QA Android/PC, aksesibilitas, ekonomi, keamanan, performa, server load |

## Arah visual
Gunakan aset karakter, kota, bangunan, papan toko, kendaraan, suara dan identitas visual original. Tingkatkan geometri ke model realistis ringan (LOD, compressed GLB/tekstur), pencahayaan, animasi gerak alami dan variasi pakaian. Pertahankan HUD minimalis dengan minimap dan aksi langsung; menu tidak boleh menutup joystick selama gameplay. 
