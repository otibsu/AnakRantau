// Semua nama, julukan, tempat bertemu dan kisah adalah fiksi dalam dunia Anak Rantau.
export const CITIES=['Karawang','Bekasi'];
// Setiap rangkaian dimulai setelah lawan mendekat. J tinju, D depan, S sabit, R rendah, M samping.
export const JAWARA=[
  {
    id:'ocid',name:'Ocid',alias:'Si Kancil',city:0,spot:'Bengkel Cikampek',x:-27,z:-12,stars:1,
    line:'Duit parkir mah nanti. Bisa lewatin dua tinju gue dulu?',
    skill:'Tinju kembar',hint:'Jaga jarak satu langkah. Balas setelah tinju kedua.',
    look:{face:0,skin:0,hair:1,hat:1,beard:0,body:.91,jaw:-43,nose:31,shirt:'orange',cut:0,shoes:1,denim:1},
    cloth:'#115f66',trim:'#ffe5ae',style:'Boxing',sets:['JJ','J','JJ','D'],speed:.66,wait:.72,react:.128,defend:2,drift:.05,plan:'rush'
  },{
    id:'jalu',name:'Jalu',alias:'Sabit Sawah',city:0,spot:'Pematang Telukjambe',x:-10,z:-14,stars:2,
    line:'Kalau dengar rumput berdesir, kaki gue udah lewat.',
    skill:'Sapu pematang',hint:'Tangkis serangan rendah dan sabitnya. Masuk saat ia mundur.',
    look:{face:2,skin:2,hair:2,beard:1,body:1.01,jaw:28,eyes:-46,shirt:'cream',print:2,cut:1,denim:2,shoes:0},
    cloth:'#a32b20',trim:'#f3bb59',band:true,style:'Silat',sets:['RS','J','RD','S'],speed:.72,wait:.59,react:.112,defend:4,drift:.28,plan:'sweep'
  },{
    id:'darsa',name:'Darsa',alias:'Benteng Rel',city:0,spot:'Depo Klari',x:-27,z:16,stars:3,
    line:'Sini, pukul duluan. Gue tunggu tangan lo turun.',
    skill:'Balik arah',hint:'Pancing tangkisannya dengan jab. Mundur, lalu balas tendangannya.',
    look:{face:1,skin:1,hair:3,beard:2,eyewear:1,body:1.17,jaw:86,nose:54,shirt:'olive',cut:2,denim:1,shoes:1},
    cloth:'#eee1bf',trim:'#2c3b32',style:'Karate',sets:['M','JD','RJ','M'],speed:.77,wait:.51,react:.094,defend:7,drift:.11,plan:'counter'
  },{
    id:'ranu',name:'Bah Ranu',alias:'Maung Tarum',city:0,spot:'Bantaran Tarum',x:-11,z:29,stars:4,boss:true,
    line:'Tiga anak buah gue tumbang. Sekarang baca langkah gue.',
    skill:'Cakar Tarum',hint:'Sesudah separuh HP, ia beralih ke karate. Hindari kaki belakangnya.',
    look:{face:2,skin:0,hair:0,hairTint:1,beard:2,body:1.14,jaw:72,nose:-36,eyes:-29,shirt:'black',cut:1,denim:1,shoes:2},
    cloth:'#149985',trim:'#ffc569',band:true,sash:true,style:'Silat',second:'Karate',sets:['RJ','S','JJ','DS'],last:['MS','JRD','DJ','SM'],speed:.84,wait:.48,react:.081,defend:7,drift:.32,plan:'tiger'
  },{
    id:'bimo',name:'Bimo',alias:'Kilat Pabrik',city:1,spot:'Gerbang Cikarang',x:25,z:-8,stars:1,
    line:'Bel masuk belum bunyi. Sempatlah satu ronde!',
    skill:'Dorong gerbang',hint:'Tendangan depan menjangkau jauh. Dekati dia seusai kakinya turun.',
    look:{face:1,skin:1,hair:1,hairTint:2,beard:0,body:.96,jaw:-68,eyes:56,shirt:'navy',cut:2,denim:0,shoes:1},
    cloth:'#ea641f',trim:'#fff4cc',style:'Karate',sets:['D','J','DM','J'],speed:.68,wait:.77,react:.139,defend:2,drift:.095,plan:'range'
  },{
    id:'emon',name:'Emon',alias:'Guntur Pasar',city:1,spot:'Los Tambun',x:16.84,z:-28.9,stars:2,
    line:'Harga di sini bisa ditawar. Tinju gue harga pas!',
    skill:'Gedor tiga kali',hint:'Tahan tangkis selama tiga pukulan. Serang saat bahunya turun.',
    look:{face:2,skin:0,hair:3,hat:2,eyewear:1,beard:1,body:1.19,mouth:74,jaw:65,shirt:'brick',print:1,cut:0,denim:1,shoes:0},
    cloth:'#202a3c',trim:'#ef9447',style:'Boxing',sets:['JJJ','R','JJ','JJJ'],speed:.88,wait:.68,react:.121,defend:4,drift:.13,plan:'press'
  },{
    id:'bayu',name:'Bayu',alias:'Belut Kali',city:1,spot:'Gang Jatiasih',x:12,z:6.15,stars:3,
    line:'Sekali nengok, gue udah di samping lo.',
    skill:'Langkah silang',hint:'Ia memutar lalu menyabit. Tunggu sampai ia mendekat sebelum meninju.',
    look:{face:0,skin:2,hair:2,hairTint:1,beard:0,body:.88,jaw:-72,nose:-57,shirt:'teal',cut:0,denim:0,shoes:2},
    cloth:'#f6be40',trim:'#792a23',band:true,style:'Silat',sets:['SJ','R','MS','JR'],speed:.82,wait:.52,react:.093,defend:5,drift:.52,plan:'weave'
  },{
    id:'gading',name:'Bang Gading',alias:'Palang Besi',city:1,spot:'Simpang Bekasi Timur',x:29,z:17,stars:4,boss:true,
    line:'Mau lewat simpang ini? Lewatin pertahanan gue dulu.',
    skill:'Pintu besi',hint:'Setelah separuh HP ia berganti ke tinju jarak dekat. Putus rentetannya dengan tendangan depan.',
    look:{face:1,skin:2,hair:0,beard:2,body:1.2,jaw:90,eyes:38,nose:65,mouth:-28,shirt:'cream',cut:1,denim:2,shoes:0},
    cloth:'#972719',trim:'#ffb44f',band:true,sash:true,style:'Karate',second:'Boxing',sets:['DJ','M','RR','JD'],last:['JJJ','RJ','JDJ','JJ'],speed:.87,wait:.44,react:.078,defend:7,drift:.18,plan:'iron'
  }
];
// Gelar lintas wilayah disimpan terpisah dari dua kelompok empat petarung.
export const BOSBAMBU={
  id:'bosbambu',name:'BosBambu',alias:'Pendekar Pangkalan',city:2,spot:'Pelataran Bambu',x:7.5,z:38.5,
  boss:true,final:true,stars:5,plan:'bamboo',
  line:'Bambu itu lentur. Coba tebak ke mana baliknya.',
  skill:'Sabet tiga ruas',hint:'Hindari sabit terakhir. Balas saat ia menarik kaki. Waspadai tinju cepat di fase akhir.',
  look:{face:3,skin:1,hair:1,beard:1,body:1.065,jaw:4,nose:1,shirt:'olive',denim:1,shoes:0},
  cloth:'#203d31',trim:'#a4c49e',style:'Silat',second:'Karate',third:'Boxing',
  sets:['RJS','JD','SJ','DJR'],last:['MJD','JMS','DJS','RJ'],finish:['JJJ','JDJ','JJS','RJJ'],
  speed:.916,wait:.397,react:.068,defend:8,drift:.385
};
export const ALL_RIVALS=[...JAWARA,BOSBAMBU];
export const findJawara=id=>ALL_RIVALS.find(c=>c.id===id);
export const opponents=city=>JAWARA.filter(c=>c.city===city);
export const beaten=(p,c)=>p?.jawara?.includes(c.id)===true;
export const wonCity=(p,city)=>opponents(city).filter(c=>!c.boss&&beaten(p,c)).length;
export const unlocked=(p,c)=>!!c&&(c.final?JAWARA.every(o=>beaten(p,o)):!c.boss||wonCity(p,c.city)===3);
export function cleanWins(ids){
  const p={jawara:Array.isArray(ids)?ids:[]};
  return ALL_RIVALS.filter(c=>beaten(p,c)&&unlocked(p,c)).map(c=>c.id)
}
export function titleOf(p){
  if(beaten(p,BOSBAMBU)&&unlocked(p,BOSBAMBU))return 'Legenda Rantau';
  const bosses=JAWARA.filter(c=>c.boss&&beaten(p,c));
  return bosses.length===2?'Jawara Dua Kota':bosses.length===1?'Jawara '+CITIES[bosses[0].city]:'Penantang'
}
export function prize(p,c){
  const first=!beaten(p,c),tier=c.stars-1;
  return {first,cash:(first?[1900,2500,3300,5000,10000]:[550,750,950,1400,2000])[tier],
    xp:(first?[55,75,95,140,250]:[16,22,28,40,55])[tier]}
}
export function awardWin(p,c){
  if(!unlocked(p,c))return null;
  const bonus=prize(p,c);
  if(bonus.first)p.jawara=cleanWins([...(p.jawara||[]),c.id]);
  return bonus
}
export function suggested(p,city){
  if(city===2)return BOSBAMBU;
  const local=opponents(city);
  return local.find(c=>!beaten(p,c)&&unlocked(p,c))||local[3]
}

export function initOpponent(m,c){
  m.champion=c;m.style[1]=m.fighters[1].style=c.style;
  m.aiWait=.66;
  m.brain={chain:0,index:0,seen:-1,reads:0,guardUntil:0,withdraw:0,
    wind:0,reply:false,phase:1,side:c.city?1:-1,locked:false};
}
// Pemain dan jawara memakai jangkauan, waktu kontak, HP, dan aturan tangkis yang sama.
// Lawan hanya merespons gerakan yang sudah tampak, sesudah jeda reaksi.
export function challengePlan(m,d,dt){
  const c=m.champion,b=m.brain,t=m.clock,bot=m.fighters[1],foe=m.fighters[0].strike;
  const change=(b.phase===1&&m.hp[1]<=(c.final?68:50))||(c.final&&b.phase===2&&m.hp[1]<=32);
  if(c.boss&&change&&m.hp[1]>0&&!bot.strike&&bot.flinch<=0){
    b.phase++;b.chain=b.index=b.wind=0;b.reply=false;b.guardUntil=0;
    m.style[1]=bot.style=b.phase===3?c.third:c.second;m.aiWait=.48;b.withdraw=t+.22
  }
  const late=b.phase>=2,sets=b.phase===3?c.finish:late?c.last:c.sets;
  const careful=c.plan==='counter'||(c.final&&b.phase===2),rush=c.plan==='rush'||c.plan==='press'||(late&&c.plan==='iron')||b.phase===3;
  const chain=sets[b.chain%sets.length],letter=chain[b.index],kick=letter!=='J';
  const reach=kick?(letter==='R'?1.235:1.29):1.047;
  const struck=bot.hit>.9&&!bot.blocked;
  if(struck&&!b.locked){b.wind=0;b.index=0;b.locked=true;b.withdraw=t+.155}
  if(!struck)b.locked=false;
  if(foe&&!foe.resolved&&foe.id!==b.seen&&foe.age>=c.react&&d<1.57&&!bot.strike&&bot.flinch<.04){
    b.seen=foe.id;
    const read=(b.reads++*7+c.stars*3+c.city*2)%10;
    // Saat lawan berulang kali menendang atau meninju, jawara senior mengantisipasi pola itu.
    b.repeat=b.last===foe.kind?b.repeat+1:0;b.last=foe.kind;
    const anticipate=c.stars>=3&&b.repeat>=2;
    if(read<Math.min(9,c.defend+(late?1:0)+(anticipate?3:0))){
      b.guardUntil=t+Math.max(.08,foe.peak-foe.age+.055);b.wind=0;
      if(careful||late||anticipate){b.reply=true;m.aiWait=Math.min(.075,m.aiWait)}
    }
  }
  const guard=t<b.guardUntil&&!bot.strike;
  const retreat=t<b.withdraw&&d<1.62&&!b.reply;
  const target=kick?1.135:.915;
  const ready=!guard&&!retreat&&m.aiWait<=0&&!bot.strike&&m.cool[1]<=0&&bot.flinch<=0;
  const combo=b.index>0;
  const prep=combo?.025:b.reply?.04:late?.067:.24-.033*c.stars;
  if(ready&&d<reach+.12)b.wind+=dt;else if(d>reach+.17||guard||bot.flinch>0)b.wind=0;
  const riposte=ready&&b.reply&&b.repeat>=2&&d<=1.217&&b.wind>=.032;
  const attack=riposte||(ready&&b.wind>=prep&&d<=reach);
  const speed=Math.min(.98,c.speed+(late?.088:0));
  let forward=retreat?.64:d<target-.16?.29:d>target? -speed:0;
  if(careful&&m.aiWait>.25&&d<1.6)forward=.15;
  if(guard)forward=careful?-.14:0;
  const weave=c.plan==='weave'||(c.final&&b.phase===1)?Math.cos(t*2.65):.61+.36*Math.cos(t*3.6);
  const z=guard||combo||attack||bot.strike?0:b.side*c.drift*weave;
  bot.intent=!guard&&b.wind>0?Math.min(1,b.wind/prep):0;
  if(!attack)return {x:forward,z,guard,kind:null};
  b.wind=0;bot.intent=0;b.reply=false;
  if(riposte){
    m.aiStep++;m.aiWait=.45;b.index=0;b.chain++;b.side*=-1;
    return {x:0,z:0,kind:'kick',variant:2,guard:false}
  }
  b.index++;m.aiStep++;
  if(b.index>=chain.length){
    b.index=0;b.chain++;b.side*=-1;
    m.aiWait=(late?c.wait*.83:c.wait)+.235+.055*Math.cos(2.03*b.chain);
    if(!rush)b.withdraw=t+(kick?.473:.389)+(careful?.185:.118)
  }else m.aiWait=.12;
  return {x:0,z:0,kind:kick?'kick':'punch',variant:kick?'DSRM'.indexOf(letter):null,guard:false}
}
