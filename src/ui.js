import {unlocked,beaten,wonCity,opponents,suggested,CITIES,titleOf} from './jawara.js';
import {quietArena,unlockArena} from './ringside.js';
import {networkError} from './firebase-options.js';
import {PLACES,COLORS,COSTUMES,level,rupiah,quest} from './data.js';
export const el=id=>document.getElementById(id);
export const hide=(id,value=true)=>el(id).classList.toggle('hidden',value);
export const text=(id,value)=>el(id).textContent=String(value);
function node(tag,className,content){const e=document.createElement(tag);if(className)e.className=className;if(content!==undefined)e.textContent=content;return e}
export function button(label,action,type='primary'){const b=node('button','btn '+type,label);b.addEventListener('click',action);return b}
export function menuItem(icon,label,description,action){const b=node('button','menu-item');const tile=node('span','tile',icon),body=node('span');body.append(node('strong','',label),node('small','',description));b.append(tile,body,node('span','next','›'));b.addEventListener('click',action);return b}
export function para(s){return node('p','',s)}
export class UI{
constructor(game){this.g=game;this.open=false;this.timeout=null;el('modalClose').onclick=()=>this.close();
// Buka menu dari sentuhan tombol Aksi tanpa langsung menutupnya lewat klik susulan.
const shade=el('modal');
shade.onpointerdown=e=>{this.outside=e.target===shade};
shade.onpointercancel=()=>{this.outside=false};
shade.onclick=e=>{if(this.outside&&e.target===shade)this.close();this.outside=false};
el('menuBtn').onclick=()=>this.menu();el('profileBtn').onclick=()=>this.profile();el('mapExpand').onclick=()=>this.locations();el('soundBtn').onclick=()=>{this.g.sound=!this.g.sound;if(!this.g.sound)quietArena(this.g);else unlockArena(this.g);el('soundBtn').textContent=this.g.sound?'♪':'×';el('soundBtn').setAttribute('aria-pressed',String(this.g.sound));if(this.g.mode!=='fight')this.toast(this.g.sound?'Suara aktif':'Suara nonaktif')};el('interactBtn').onclick=()=>this.g.interact()}
toast(s){if(this.g.mode==='panco')return;text('toast',s);el('toast').classList.add('show');clearTimeout(this.timeout);this.timeout=setTimeout(()=>el('toast').classList.remove('show'),2600)}
modal(title,body,eyebrow='ANAK RANTAU'){this.outside=false;hide('peerDock');this.open=true;this.g.talking=null;this.speech();this.g.input.reset();text('modalTitle',title);text('modalEyebrow',eyebrow);el('modalBody').replaceChildren(...body);hide('modal',false)}
close(){this.open=false;hide('modal');this.g.input.reset()}
update(){const p=this.g.profile;if(!p)return;text('playerName',p.name);text('levelLabel','LV. '+level(p));text('cash',rupiah(p.cash));el('xpBar').style.width=p.xp%100+'%';const q=quest(p);q.forEach((v,i)=>text(['questTitle','questText','questProgress'][i],v))}
playing(on){
  hide('peerDock');this.atPlace=undefined;this.speech();this.g.talking=null;for(const id of ['hud','quest','mapHud','desktopHelp','mobile'])hide(id,!on);
  if(!on)for(const id of ['prompt','matchHud'])hide(id);
  if(on)this.g.display?.controls()
}
menu(){if(!this.g.profile||this.g.mode==='bambu'||this.g.mode==='panco'||this.g.mode==='market'||this.g.mode==='roster')return;const g=this.g;if(g.mode==='fight'){
  quietArena(g);
  this.modal('Duel dijeda',[
    menuItem('▶','Lanjutkan','Kembali ke arena',()=>this.close()),
    menuItem('↩',g.trial?'Halaman awal':'Kembali ke kota',g.trial?'Akhiri latihan':'Akhiri duel tanpa hadiah',()=>{this.close();g.endMatch(false,true)})
  ]);return
}if(g.mode!=='world'){this.modal('Pertandingan dijeda',[para(g.trial?'Latihan ini tidak mengubah progres perjalanan.':'Kembali ke kota akan mengakhiri kompetisi tanpa hadiah.'),menuItem('▶','Lanjutkan','Kembali ke pertandingan',()=>this.close()),menuItem('↩',g.trial?'Halaman awal':'Batalkan pertandingan',g.trial?'Akhiri latihan':'Kembali ke posisi awal',()=>{this.close();g.endMatch(false,true)})]);return}this.modal('Menu perjalanan',[
menuItem('▶','Lanjutkan','Kembali ke kota',()=>this.close()),menuItem('AR','Profil & inventaris','Level, statistik dan kostum',()=>this.profile()),
menuItem('⌖','Peta lokasi','Arahkan perjalanan ke tujuan',()=>this.locations()),menuItem('⚑','Kompetisi','Futsal, duel, balap sepeda, panco',()=>this.competitions()),
menuItem('▥','Kampung Bambu','Egrang, gasing dan kentongan',()=>g.festival.list()),
menuItem('☕','Kedai & pasar','Pesan kopi, makan roti atau beli kaus',()=>{this.close();g.travel('coffee');this.shop('food')}),
menuItem('◆','Jawara daerah',(g.profile.jawara?.length||0)+'/9 dikalahkan · '+titleOf(g.profile),()=>g.roster.open()),
menuItem('◎','Multiplayer online',g.netState,()=>this.online()),menuItem('⌨','Kontrol & pengaturan','Kamera, tombol, penyimpanan',()=>this.settings()),
menuItem('↩','Menu utama','Simpan permainan lalu kembali',()=>{this.close();g.goHome()})]);}
profile(){const g=this.g,p=g.profile;if(!p||g.mode!=='world')return;const stats=node('div','stat-grid');for(const [k,v] of [['Level',level(p)],['Kebugaran',p.fitness.toFixed(1)],['Uang','Rp'+rupiah(p.cash)],['Kerja',p.work],['Menang duel',p.wins],['Jawara dikalahkan',(p.jawara?.length||0)+' / 9'],['Panco',p.panco],['Warga dikenal',(p.met?.length||0)+' / '+g.world.npcs.length]]){const e=node('div','stat');e.append(node('b','',v),node('small','',k));stats.append(e)}
const grid=node('div','shop-grid');for(const id of p.inventory){let c=node('div','shop-card'),s=node('div','swatch');s.style.background=COLORS[id];c.append(s,node('strong','',COSTUMES.find(x=>x.id===id)?.name||id),button(p.shirt===id?'Digunakan':'Pakai',()=>{p.shirt=id;g.refreshCharacter();g.save();this.profile()},p.shirt===id?'secondary':'primary'));grid.append(c)}
this.modal(p.name,[stats,menuItem('◆',titleOf(p),'Temui jawara dari kedua kota',()=>g.roster.open()),para('Aliran: '+p.style+' · EXP '+p.xp+' · Balap selesai '+p.races),button('Ubah penampilan',()=>{this.close();g.showCreator(true)},'secondary'),node('h3','','Inventaris pakaian'),grid]);}
locations(){const g=this.g;if(g.mode!=='world')return;this.modal('Peta kota',[para('Pilih lokasi untuk perjalanan cepat. Wajik di peta menandai jawara.'),menuItem('◆','Jawara daerah','Pilih lawan lalu tekan Temui',()=>g.roster.open()),...PLACES.map(p=>menuItem(p.icon,p.name,p.desc,()=>{this.close();g.travel(p.id);this.toast('Tiba di '+p.name)}))]);}
competitions(){const g=this.g;if(g.mode!=='world')return;this.modal('Arena kompetisi',[menuItem('▥','Kampung Bambu','Egrang, gasing dan kentongan',()=>g.festival.list()),menuItem('⚽','Futsal 3 lawan 3','Latihan atau enam pemain online',()=>this.futsal()),menuItem('⚑','Bela diri','Silat, karate dan boxing',()=>this.arena()),menuItem('◆','Jawara daerah','Dua wilayah dan duel puncak BosBambu',()=>g.roster.open()),menuItem('◎','Balap sepeda','Balap melawan tiga peserta AI',()=>this.race()),menuItem('✊','Panco','Adu kekuatan melawan AI / teman',()=>this.panco())]);}
arena(){this.modal('Gelanggang bela diri',[para(this.g.touch?'Dekati lawan. Ketuk Tinju atau Tendang. Tahan Tangkis saat serangan tiba.':this.g.input.gamepadActive?'□ tinju, △ tendang, tahan ○ untuk tangkis dan ✕ untuk mengelak.':'Panah atau WASD untuk mendekat, J untuk tinju, L untuk tendangan, dan tahan K untuk menangkis. Tekan J berurutan untuk kombinasi kiri dan kanan.'),para('Tanpa arah, tendangan bergantian. Tahan arah saat menendang untuk memilih. Maju untuk tendangan depan, atas untuk sabit, bawah untuk tendangan rendah, mundur untuk samping.'),menuItem('AI','Lawan komputer','Menang untuk memperoleh EXP dan hadiah',()=>{this.close();this.g.startFight(false)}),menuItem('2P','Duel satu perangkat',this.g.touch?'Dua joystick dan tombol di sisi masing-masing':'P1 · WASD dan J/K/L · P2 · panah dan U/I/O',()=>{this.close();this.g.startFight(true)}),menuItem('◆','Jawara daerah','Delapan lawan dari Karawang dan Bekasi',()=>this.g.roster.open())]);}
race(){this.modal('Sirkuit sepeda',[para(this.g.touch?'Ikuti lingkaran hijau dengan joystick. Tahan Kayuh untuk mempercepat.':this.g.input.gamepadActive?'Arahkan stik kiri ke lingkaran hijau. Tahan ✕ untuk mengayuh.':'Ikuti lingkaran hijau dengan panah atau WASD. Tahan Shift untuk mempercepat.'),button('Mulai balapan',()=>{this.close();this.g.startRace()})]);}
panco(){this.modal('Warung panco',[para(this.g.touch?'Ketuk Dorong berulang. Dalam mode berdua, tiap pemain mengetuk sisinya.':this.g.input.gamepadActive?'Tekan ✕ berulang dengan stik masing-masing.':'Tekan J berulang. Pemain kedua menggunakan L. Waktu berjalan mulai dorongan pertama.'),menuItem('AI','Lawan komputer','Adu kekuatan 15 detik',()=>{this.close();this.g.startPanco(false)}),menuItem('2P','Lawan teman','Dua pemain satu perangkat',()=>{this.close();this.g.startPanco(true)})]);}
shop(kind='shirt'){this.g.market.open(kind)}
work(){const g=this.g;let done=0;const progress=node('p','','0/3 peti disortir'),b=button('Susun peti',()=>{done++;progress.textContent=done+'/3 peti disortir';if(done>=3){b.disabled=true;g.profile.work++;g.reward(2000,35);this.close();this.toast('Shift selesai · +Rp2.000 · +35 EXP')} });this.modal('Pekerjaan harian',[para('Mandor: "Tolong susun tiga peti barang ke rak gudang. Jangan sampai ketuker, ya!"'),progress,b],'KAWASAN INDUSTRI');}
training(){const g=this.g;let reps=0;const p=node('p','','0/5 repetisi'),b=button('Lakukan repetisi',()=>{if(b.disabled)return;reps++;p.textContent=reps+'/5 repetisi';b.disabled=true;if(reps===5){g.profile.training++;g.profile.fitness=Math.min(5,g.profile.fitness+.2);g.reward(0,25);this.close();this.toast('Latihan selesai · kebugaran +0,2 (maks 5) · +25 EXP')}else setTimeout(()=>b.disabled=false,420)});this.modal('Sasana Rantau',[para('Selesaikan lima repetisi latihan. Kebugaran menambah sedikit kekuatan serangan dan panco.'),p,b],'LATIHAN');}
padGuide(){
  const pad=this.g.input.support;
  this.modal('Gamepad',[
    para(pad.count?pad.count+' gamepad terdeteksi.':typeof navigator.getGamepads!=='function'?'Akses gamepad belum tersedia. Buka situs game melalui HTTPS atau gunakan tombol panah.':'Sambungkan stik lewat USB atau Bluetooth dan tekan satu tombol saat game terbuka.'),
    para('Gerakkan analog kiri atau D-pad untuk berjalan dan memilih menu. Analog kanan mengatur kamera. Tekan ✕ untuk memilih, ○ untuk kembali, Options untuk menu atau jeda.'),
    para('Jawara · L1/R1 pindah tab, □ lihat jurus, R3 tampilan 360°, △ temui, ✕ tanding.'),
    para('Kota · ✕ aksi atau sapa, ○ atau R2 lari, □ peta, △ profil. Saat online gunakan L1 untuk melambai dan R1 untuk menyenggol.'),
    para('Kampung Bambu · □ kiri atau panjang, ○ kanan atau pendek, ✕ tarik tali gasing, Options untuk jeda.'),
    para('Duel · □ tinju, △ tendang, tahan ○ untuk tangkis dan ✕ untuk mengelak. Tanpa arah, langkah elak akan mundur. Dua stik mengikuti urutan koneksi. Di keyboard, P1 memakai WASD dan Spasi, P2 memakai panah dan Enter.'),
    para('Futsal · ✕ oper, □ tembak, ○ rebut, △ atau R2 lari. Panco · tekan ✕ berulang. Balapan · tahan ✕ untuk mengayuh.'),
    para('Jawara · □ lihat jurus, △ temui, ✕ bertanding. Kedai · kiri dan kanan pilih barang, ✕ beli.'),
    button('Sesuaikan empat tombol',()=>{
      const status=node('div','padCalibrate');status.id='padCalibrate';status.setAttribute('aria-live','polite');
      this.modal('Atur tombol gamepad',[status,para('Tekan lalu lepaskan tombol sesuai simbol, satu per satu. Pengaturan disimpan di perangkat ini.'),button('Batal',()=>this.settings(),'secondary')]);
      pad.setup(this.g,t=>{status.textContent=t})
    },'secondary'),button('Kembali',()=>this.close())
  ],'PANDUAN KONTROL')
}
settings(){const g=this.g;this.modal('Kontrol & pengaturan',[button('Kontrol gamepad',()=>this.padGuide(),'secondary'),para('Panduan tombol menyesuaikan mode di PC. Di HP, gunakan joystick dan geser area kosong untuk memutar kamera. Tombol Peta berubah menjadi Aksi di tujuan dan Sapa di dekat warga. Gunakan ikon empat sudut untuk beralih layar penuh.'),para('Data offline tersimpan pada browser ini. Jangan hapus data situs jika belum membuat salinan.'),g.renderer.isSoftware?para('Mode grafis ringan aktif karena WebGL 2 tidak tersedia.'):button('Kualitas bayangan: '+(g.renderer.shadowMap.enabled?'aktif':'nonaktif'),()=>{g.renderer.shadowMap.enabled=!g.renderer.shadowMap.enabled;this.settings()},'secondary'),button('Ekspor profil JSON',()=>{const blob=new Blob([JSON.stringify(g.profile,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='anak-rantau-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},'secondary'),para('Versi 0.4.9 · prototype. Tidak ada transaksi uang asli.')]);}
futsal(){
  const g=this.g;
  this.modal('Futsal 3 lawan 3',[
    para('Karawang menyerang ke kanan, Bekasi ke kiri. Dua menit atau lima gol. Penanda kuning menunjukkan pemainmu.'),
    para(g.touch?'Gunakan joystick. Dekati bola untuk menggiring, lalu pilih Oper, Tembak atau Rebut.':g.input.gamepadActive?'Analog kiri mengatur gerakan. ✕ oper, □ tembak, ○ rebut, △ lari.':'Panah atau WASD untuk berlari, Shift untuk sprint. Tembak dengan J, oper dengan K, rebut dengan L. Arahkan saat mengoper.'),
    menuItem('AI','Latihan cepat','Satu pemain dan lima karakter komputer',()=>g.football.launch()),
    menuItem('6P',g.net.wire?'Masuk lobi '+g.net.room:'Bermain bersama','Enam pemain manusia, tiga di setiap tim',()=>g.football.launch(true)),
    para('Pertandingan persahabatan tanpa uang dan EXP. Jika seorang peserta keluar, laga dihentikan.')
  ],'LAPANGAN RANTAU')
}
peers(near){
  const g=this.g,show=!!near&&!this.open;
  hide('peerDock',!show);
  if(!show)return;
  text('peerName',near.r.pose.name);
  hide('bumpBtn',!(g.playful&&near.r.pose.fun&&near.d<=1.66))
}
online(futsal=false,afterJoin){
  if(globalThis.location?.protocol==='file:'){
    this.modal('Bermain dari berkas',[para('Kamu bisa menjelajah, panco, dan latihan futsal di sini. Untuk bermain bersama atau memakai cadangan Firebase, buka situs game yang sudah diterbitkan.'),button('Kembali',()=>this.close())]);
    return
  }
  const g=this.g,status=node('p','',g.netState);g.onlineStatus=status;
  const input=node('input');input.placeholder='Kode ruang, mis. RANTAU01';input.maxLength=16;
  input.setAttribute('aria-label','Kode ruang');input.value=g.net.room||'';input.autocomplete='off';
  const connect=type=>async()=>{
    join.disabled=lan.disabled=true;
    try{
      status.textContent='Menghubungkan ke '+type+'…';
      await g.net.join(input.value,g.profile,g.pose(),type);
      if(!status.isConnected||!this.open||g.mode!=='world'){await g.net.leave();return}
      if(!g.net.wire)return;
      if(afterJoin){this.close();afterJoin()}else if(futsal){this.close();g.football.launch(true)}else{this.close();this.toast('Masuk '+g.net.room+' · '+type)}
    }catch(e){status.textContent=networkError(e)}finally{join.disabled=lan.disabled=false}
  };
  const join=button('Gabung via Firebase',connect('Firebase'));
  const lan=button('Gabung via Wi-Fi lokal',connect('Wi-Fi'),'secondary');
  const leave=button('Keluar ruang',async()=>{g.playful=false;g.gesture=null;g.nudge=null;await g.net.leave().catch(()=>{});this.online()},'secondary');
  const fun=button('Mode Usil · '+(g.playful?'Aktif':'Nonaktif'),()=>{
    g.playful=!g.playful;g.gesture=null;g.nudge=null;g.net.last=-Infinity;this.online(futsal,afterJoin)
  },g.playful?'primary':'secondary');
  const save=button('Cadangkan profil ke Firebase',async()=>{try{await g.net.upload(g.profile);this.toast('Profil berhasil dicadangkan')}catch(e){status.textContent=networkError(e)}},'secondary');
  const load=button('Pulihkan profil cloud',async()=>{if(!confirm('Ganti profil lokal dengan profil cloud?'))return;try{g.profile=await g.net.download();g.refreshCharacter();g.travel('home');g.save();this.close();this.toast('Profil cloud dipulihkan')}catch(e){status.textContent=networkError(e)}},'secondary');
  const desc=para('Gunakan kode ruang yang sama dengan teman. Firebase untuk internet, Wi-Fi lokal untuk server LAN.');
  status.setAttribute('role','status');
  const members=g.net.wire?[menuItem('6P','Futsal 3 lawan 3','Masuk lobi '+g.net.room,()=>g.football.launch(true)),menuItem('2P','Tanding bambu','Egrang, gasing atau kentongan',()=>g.festival.duel()),leave]:[desc,input,join,lan];
  this.modal(afterJoin?'Tanding bambu':futsal?'Bergabung untuk futsal':'Multiplayer',[status,...members,...(afterJoin?[para('Setelah masuk, pilih permainan yang sama dengan teman. Laga dimulai otomatis saat dua pemain siap.')]:[fun,
    para('Sapa pemain di dekatmu. Senggol hanya aktif jika kalian berdua memilih Usil. Tanpa kerusakan atau pengurangan uang.')]),
    ...(!futsal&&!afterJoin?[save,load]:[])],'ANAK RANTAU   /   RUANG')
}
speech(name,line){
  hide('speech',!name);el('game').classList.toggle('speaking',!!name);
  if(name){text('speaker',name);text('spoken',line)}
}
nearest(p){
  if(this.atPlace===p&&this.atActivity===p?.activity)return;
  this.atActivity=p?.activity;
  this.atPlace=p;
  const b=el('mobile').querySelector('[data-action=interact]');
  const meet=p?.kind==='resident',rival=p?.kind==='jawara';
  b.textContent=p?.id?.startsWith('bambu')?'Main':rival?'Tantang':meet?'Sapa':p?'Aksi':'Peta';b.classList.toggle('mapShortcut',!p);
  b.setAttribute('aria-label',rival?'Tantang '+p.name:meet?'Sapa '+p.name:p?'Interaksi di '+p.name:'Buka peta');
  text('interactBtn',p?.id?.startsWith('bambu')?'Main':rival?'Tantang':meet?'Sapa':'Interaksi');
  hide('prompt',!p);if(p)text('promptText',rival?p.name+' · '+(unlocked(this.g.profile,p.def)?p.def.alias:'Bos terkunci'):meet?(this.g.touch?'Sapa ':'')+p.name+(p.activity&&!this.g.talking?' · '+p.activity:''):p.name)
}
jawaraResult(m,bonus){
  const g=this.g,c=m.champion,p=g.profile,city=CITIES[c.city],won=!!bonus;
  const tie=m.hp[0]===m.hp[1],first=bonus?.first;
  const next=suggested(p,c.city);
  const row=opponents(c.city).filter(r=>beaten(p,r)).length;
  const title=first&&c.boss?titleOf(p):won?'Menang atas '+c.name:tie?'Hasil seri':c.name+' menang';
  const message=c.final?(won?(first?'Sembilan jawara kalah. Kini kamu menyandang gelar Legenda Rantau.':'Kamu mempertahankan gelar Legenda Rantau.'):c.hint):first&&c.boss?(p.jawara.length===8?'Kedua bos tumbang. Duel puncak melawan BosBambu terbuka!':'Kamu menaklukkan seluruh jawara '+city+'.'):
    first&&wonCity(p,c.city)===3?'Bos '+city+' terbuka. '+next.name+' menunggumu!':
    won?'Rekor wilayah · '+row+' dari 4 lawan dikalahkan.':c.hint;
  const goNext=first&&!c.final;
  const target=goNext?(p.jawara.length===8?suggested(p,2):row===4?suggested(p,1-c.city):next):c;
  this.modal(title,[
    para('HP akhir · '+Math.ceil(m.hp[0])+' – '+Math.ceil(m.hp[1])+'  /  '+c.alias),
    ...(won?[para((first?'Hadiah pertama':'Tanding ulang')+' · Rp'+rupiah(bonus.cash)+' · +'+bonus.xp+' EXP')]:[]),
    para(message),
    button(goNext?'Lawan berikutnya · '+target.name:'Tanding ulang',()=>{this.close();if(goNext)g.roster.open(target.id);else g.startFight(false,c)}),
    button('Pilih jawara',()=>g.roster.open(c.id),'secondary'),
    button('Kembali ke kota',()=>this.close(),'secondary')
  ],c.final?'DUEL PUNCAK  /  BOSBAMBU':'JAWARA  /  '+city.toUpperCase()+'  /  '+row+' DARI 4')
}
fightHud(m){
  if(!m.panel){
    hide('matchHud',false);
    const clock=node('div','roundTime');
    const fighters=[this.g.profile.name,m.local?'Pemain 2':(m.champion?.name||'Raka')].map((name,i)=>{
      const box=node('div','duelStatus'+(i?' opponent':''));
      const label=node('div','duelTitle'),amount=node('b'),bar=node('div','duelEnergy');
      label.append(node('strong','',name),amount);
      const mark=node('i'),fill=node('i');bar.append(mark,fill);box.append(label,bar);
      return {amount,box,mark,fill,label:label.children[0]}
    });
    el('matchHud').replaceChildren(fighters[0].box,clock,fighters[1].box);
    m.panel={clock,fighters}
  }
  const {clock,fighters}=m.panel,second=Math.max(0,Math.ceil(m.time));
  if(m.champion){
    const changed=m.brain.phase>=2;
    fighters[1].box.classList.toggle('phaseTwo',changed);
    if(m.panel.phase!==m.brain.phase){
      m.panel.phase=m.brain.phase;
      fighters[1].label.textContent=m.champion.name+((changed||m.champion.final)?' · '+m.fighters[1].style:'')
    }
  }
  if(m.shown!==second){m.shown=second;clock.textContent=String(second).padStart(2,'0');clock.classList.toggle('urgent',second<=10)}
  fighters.forEach(({amount,box,fill,mark},i)=>{
    const n=String(Math.max(0,Math.ceil(m.hp[i])));
    if(n===amount.textContent)return;
    amount.textContent=n;box.classList.toggle('warning',m.hp[i]<=25);
    fill.style.transform=mark.style.transform='scaleX('+Math.max(0,m.hp[i]/100)+')'
  })
}

raceHud(m){hide('matchHud',false);const e=el('matchHud');e.replaceChildren(node('div','match-title','BALAP SEPEDA · '+Math.floor(m.time)+'s'),node('strong','','Checkpoint '+Math.min(m.next,8)+'/8 · Posisi '+(1+m.bots.filter(b=>b.distance>m.distance).length)+'/4'),node('div','subtle','Ikuti lingkaran hijau'))}
drawMap(){const g=this.g;if(!g.player)return;const c=el('map'),ctx=c.getContext('2d'),w=c.width,k=w/94,px=x=>w/2+x*k,pz=z=>w/2+z*k;ctx.fillStyle='#2b4336';ctx.fillRect(0,0,w,w);ctx.strokeStyle='#65746b';ctx.lineWidth=7*k;for(const line of [-33,0,33]){ctx.beginPath();ctx.moveTo(px(line),0);ctx.lineTo(px(line),w);ctx.stroke();ctx.beginPath();ctx.moveTo(0,pz(line));ctx.lineTo(w,pz(line));ctx.stroke()}ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';for(const p of PLACES){ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(px(p.x),pz(p.z),5.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1a2c22';ctx.fillText(p.name[0],px(p.x),pz(p.z))}if(g.mode==='race'&&g.match){const t=g.route[g.match.next];if(t){ctx.strokeStyle='#d6ff76';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px(t[0]),pz(t[1]),8,0,Math.PI*2);ctx.stroke()}}
if(g.mode==='world')for(const r of g.world.challengers||[]){
  const c=r.def,x=px(c.x),z=pz(c.z),s=c.final?7.4:c.boss?5.6:4.45;
  ctx.fillStyle=beaten(g.profile,c)?'#a0ada8':c.boss?'#ffcc6c':c.city?'#ff8751':'#64f0d3';
  ctx.beginPath();ctx.moveTo(x,z-s);ctx.lineTo(x+s,z);ctx.lineTo(x,z+s);ctx.lineTo(x-s,z);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#132322';ctx.lineWidth=1;ctx.stroke()
}
if(g.mode==='world')for(const n of g.world.npcs){
  const q=n.model.position;
  if(n.distance>18)continue;
  ctx.fillStyle=g.profile.met.includes(n.id)?'#82e6bb':'#ffdb8c';
  ctx.beginPath();ctx.arc(px(q.x),pz(q.z),2.6,0,Math.PI*2);ctx.fill()
}
if(g.mode==='world')for(const r of g.remotes?.values()||[]){
  ctx.fillStyle=r.pose.fun?'#ff8459':'#51cfff';ctx.beginPath();ctx.arc(px(r.pose.x),pz(r.pose.z),3.55,0,Math.PI*2);ctx.fill()
}
ctx.save();ctx.translate(px(g.player.position.x),pz(g.player.position.z));ctx.rotate(-g.player.rotation.y);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-5,-5);ctx.lineTo(5,-5);ctx.closePath();ctx.fill();ctx.restore();text('areaName',g.player.position.x>0?'BEKASI RAYA':'KARAWANG BARU')}
}
