// Rutinitas tetap per orang. Ujung rute dipilih supaya tidak memotong rumah dan lapak.
const tambahan=[
  // Kontrakan dan gang di belakang rumah
  ['Galih','parcel',9.8,5.4,9.8,10.43,'Nomor tujuh rumah yang catnya hijau itu, ya?','Dari tadi muter nyari alamat. Patokannya pohon, di sini pohon semua!'],
  ['Deni','chat',14.35,4.6,14.35,8.4,'Sudah lihat pos ronda bambu BosBambu? Kamu tinggal di blok mana?','Kalau pulang malam, lewat jalan yang banyak lampunya.'],
  ['Rijal','chat',15.68,5,15.68,8.4,'Coba tirukan ketukan kentongan di Kampung Bambu. Aku sering salah pas ketukan terakhir!','Tadi kuminta dua telur. Dikasih dua bungkus bumbu.'],
  ['Haris','sweep',17.1,4.6,17.1,10.5,'Pelan sedikit, ya. Daun yang kusapu bisa terbang lagi.','Makasih sudah lewat pinggir, tinggal satu sudut lagi.'],
  ['Ilham','phone',26.9,6,26.9,12,'Sebentar, aku lagi kirim lokasi kontrakan ke teman.','Patokannya gang kecil sebelah gelanggang.'],
  ['Adit','bag',4,20,7,20,'Belanja buat anak-anak kontrakan. Satu rumah doyan sambal.','Harga cabai lagi lumayan. Untung tadi sempat nawar.'],
  ['Fadil','jog',15.4,20,15.4,29,'Dua putaran lagi, baru sarapan!','Tarik napas dari hidung. Jangan ngebut dari awal.'],
  ['Salman','coffee',18.1,21,18.1,26.9,'Minum dulu sambil nonton anak-anak latihan.','Kopi tubruk begini enaknya diminum pelan.'],
  ['Yoga','train',21.5,29.3,27.7,29.3,'Kalau maju, lindungi dagu juga.','Baca gerak bahunya dulu, baru geser kaki.'],
  ['Beni','watch',29.4,21.1,29.4,24.2,'Sebentar lagi giliranku naik ke matras.','Gelanggangnya buka. Mau coba satu ronde?'],
  ['Arif','phone',4,22,4,28,'Lagi cek rute ke tempat kerja. Banyak belokan, ya.','Buka peta kalau bingung. Kawasan Industri ada di barat laut.'],
  // Pasar, kedai dan sasana
  ['Soleh','bag',4.34,-29.5,4.34,-26.8,'Belanjaanku sudah berat. Tinggal cari roti buat adik.','Ke deretan kios itu saja kalau mau cari baju.'],
  ['Fikri','coffee',10.5,-29.7,12.1,-29.7,'Baru diseduh. Lihat, masih panas!','Roti cokelat sama kopi susu itu cocok banget.'],
  ['Dian','phone',7.7,-25.3,7.7,-18.7,'Aku lagi tanya ukuran kaus ke adikku.','Kalau sudah beli kaus, bisa dipakai lagi dari profil.'],
  ['Nando','parcel',17.4,-23.7,17.4,-16.8,'Paket terakhir sebelum istirahat, nih.','Penerimanya di sasana. Jangan-jangan lagi latihan.'],
  ['Rio','jog',20,-13.6,26,-13.6,'Aku lari kecil dulu sebelum latihan beban.','Kalau baru mulai, lima repetisi cukup buat pemanasan.'],
  ['Awan','train',20,-10.8,25,-10.8,'Coba lihat langkah kakiku. Kaki belakang ikut muter.','Sesudah meninju langsung kembali ke posisi jaga.'],
  ['Tegar','watch',27.3,-28.8,27.3,-23.9,'Temanku janji datang jam segini. Kok belum kelihatan, ya?','Ternyata dia nunggu di pintu satunya.'],
  ['Rendi','sweep',6.3,-21.6,6.3,-14.4,'Aku bersihkan jalur ke pasar dulu.','Habis belanja, bawa pulang kantongnya, ya.'],
  ['Lukman','bag',4.6,-5.4,10,-5.4,'Isi tasnya bahan buat masak soto. Sudah kebayang wanginya.','Kalau lewat pasar, coba lihat kaus yang dipajang.'],
  ['Revan','parcel',19.1,-4.51,23.8,-4.51,'Titip lewat, ada barang pecah belah.','Kalau kirim paket, tulis nomor rumah yang jelas, ya.'],
  // Kawasan industri dan perbatasan Karawang
  ['Entis','watch',-30.7,-29.1,-30.7,-25,'Sebentar lagi pergantian sif. Masih sempat ngobrol sebentar.','Kalau mau kerja harian, temui mandor di depan.'],
  ['Jaka','parcel',-16,-29.5,-8.5,-29.5,'Peti dari gudang sebelah harus diantar sebelum truk berangkat.','Angkat pelan, punggung tetap tegak.'],
  ['Farid','phone',-7,-26,-7,-19,'Lagi cek nomor pesanan dari bengkel.','Syukurlah yang diminta cuma satu dus.'],
  ['Dito','coffee',-7,-13.5,-7,-7.5,'Sebelum masuk sif malam, aku biasa ngopi dulu.','Kopinya tinggal separuh, istirahatnya juga.'],
  ['Andri','sweep',-23,-15.5,-14,-15.5,'Tolong hati-hati, ada kerikil di dekat pagar.','Kalau jalan bersih, kiriman barang juga lancar.'],
  ['Wawan','chat',-30.5,-18,-30.5,-13.9,'Kami lagi cari orang buat susun peti. Mau ikut?','Tiga peti, upahnya lumayan buat makan siang.'],
  ['Aceng','chat',-29.12,-15.9,-29.12,-13.9,'Kalau Wawan cerita, jam istirahat suka kelewat.','Ayo masuk, jangan sampai mandor nunggu.'],
  ['Rizki','jog',-29.25,-10.7,-29.25,-5,'Lewat sini lebih sepi buat lari pagi.','Pelan saja, yang penting rutin.'],
  ['Bagas','bag',-25,-3.67,-17.2,-3.67,'Bawa bekal dari rumah. Isi tasnya lebih banyak dari rencana.','Mau cari warung? Coba arah selatan.'],
  ['Kosasih','phone',-14.8,-3.71,-8.1,-3.71,'Lagi cari alamat bengkel yang dikirim Ocid.','Kata Ocid, jangan lupa jaga jarak waktu sparing.'],
  // Lapangan futsal dan warung panco
  ['Zaki','train',-7,6.2,-7,10.9,'Aku pemanasan dulu sebelum turun ke lapangan.','Kalau ada celah, geser badan lalu balas cepat.'],
  ['Aswan','jog',-3.7,6.7,-3.7,24.9,'Mau main futsal? Aku lagi latihan napas.','Coba oper dulu kalau ruang tembak tertutup.'],
  ['Naufal','watch',-6.2,17.7,-6.2,21,'Timku tinggal nunggu kiper. Kamu biasa main di mana?','Tiga orang satu tim. Jangan semuanya maju.'],
  ['Gilang','coffee',-14,15.5,-14,21.8,'Nonton panco sambil ngopi, lumayan buat sore-sore.','Kalau adu kuat, atur irama dorongannya.'],
  ['Cecep','bag',-23.5,23.4,-19.4,23.4,'Baru belanja buat stok warung.','Tinggal taruh barang di belakang, terus bisa nonton panco.'],
  ['Pandu','train',-23.5,26.8,-20,26.8,'Lagi pemanasan bahu sebelum panco.','Jangan kaku, putar bahu pelan-pelan.'],
  ['Umar','sweep',-27,20,-27,26.5,'Habis acara di warung, banyak bungkus makanan di sini.','Makasih sudah kasih jalan.'],
  ['Dani','phone',-27.4,8.1,-27.4,11.8,'Tadi salah kirim lokasi. Temanku malah ke gelanggang.','Kalau ke warung panco, terus saja ke selatan.'],
  ['Wildan','jog',-27.8,29.4,-16,29.4,'Aku suka latihan di tikungan sirkuit ini.','Tahan tenaga untuk putaran terakhir.'],
  // Tepi sirkuit
  ['Dimas','parcel',-39.9,-14,-39.9,-7,'Pesanan dari gudang sudah lengkap, tinggal antar.','Lewat tepi jalan saja, sepeda suka melaju kencang.'],
  ['Rafi','jog',-24,-36.74,-8,-36.74,'Satu putaran lagi. Boleh temani sampai ujung?','Kalau capek, kurangi kecepatan dulu.'],
  ['Farhan','watch',5.4,-36.7,21,-36.7,'Aku sedang hitung waktu putaran anak-anak.','Jangan lewatkan penanda hijau di tikungan.'],
  ['Yudi','bag',36.7,7.1,36.7,14.6,'Rencana cuma beli roti, pulang malah bawa sekantong.','Kedai dan pasar dekat sekali, kan?']
];
export const NEIGHBORS=tambahan.map(([name,role,x,z,endX,endZ,...lines])=>[name.toLowerCase(),name,[x,z],[endX,endZ],lines,role]);
export const ROUTINES=['watch','parcel','jog','bag','phone','coffee'];
