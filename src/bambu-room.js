// Jam bersama dan masukan bertanda waktu. Kedua perangkat menghitung sendiri hasilnya.
// Laju simulasi tidak mengikuti laju gambar. Perangkat yang tersendat dapat menyusul.
import {createPlay,pressPlay,tickPlay} from './permainan.js';
import {normalize,packLook,unpackLook,COLORS} from './data.js';

const HZ=60,limits={egrang:34,gasing:45,kentong:60},lifetime=12000;
let counter=0;
const unique=()=>Date.now().toString(36)+'-'+(++counter)+'-'+Math.random().toString(36).slice(2,10);
const validTicket=t=>typeof t==='string'&&/^[A-Za-z0-9_-]{1,48}$/.test(t);
function pattern(seed){
  // Pola kentongan yang sama di kedua perangkat dan berbeda saat tanding ulang.
  let k=7;
  for(const letter of seed)k=(Math.imul(k,31)+letter.charCodeAt(0))>>>0;
  return ()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}
}
export class BambooReplay{
  constructor(id,seed){
    this.id=id;this.seed=seed;this.limit=limits[id]*HZ;
    this.feed='';this.last=-1;this.rewind()
  }
  rewind(){
    this.tick=0;this.read=0;this.m=createPlay(this.id,pattern(this.seed));this.m.racing=true;
    if(this.id==='kentong')pressPlay(this.m,0)
  }
  input(side){
    if(this.m.done||this.last>=0&&this.tick-this.last<4||this.feed.length>=960||side!==0&&side!==1)return false;
    if(this.id==='gasing'&&this.m.phase!=='ready'||this.id==='kentong'&&this.m.phase!=='echo')return false;
    this.feed+=String(this.tick*2+side).padStart(4,'0');
    this.last=this.tick;return true
  }
  ingest(feed,maxTick){
    if(typeof feed!=='string'||feed.length>960||feed.length%4||!feed.startsWith(this.feed)||/\D/.test(feed))return false;
    let prev=this.last,late=false;
    for(let j=this.feed.length;j<feed.length;j+=4){
      const tick=Math.floor(Number(feed.slice(j,j+4))/2);
      if(tick<0||tick>=this.limit||tick>maxTick+HZ*2||prev>=0&&tick-prev<4)return false;
      if(tick<this.tick)late=true;
      prev=tick
    }
    this.last=prev;this.feed=feed;
    if(late)this.rewind();
    return true
  }
  advance(to){
    const m=this.m;
    const target=Math.min(this.limit,to);
    while(this.tick<target&&!m.done){
      if(this.read<this.feed.length){
        const action=Number(this.feed.slice(this.read,this.read+4));
        if((action>>1)===this.tick){pressPlay(m,action%2);this.read+=4}
      }
      tickPlay(m,1/HZ);this.tick++
    }
    if(!m.done&&this.tick===this.limit){
      m.done=true;m.phase='end';m.score=m.id==='gasing'?Math.round(100*m.best):0
    }
    return m
  }
}
export function compareBamboo(a,b){
  const x=a.m,y=b.m;
  if(x.score!==y.score)return Math.sign(x.score-y.score);
  if(x.id==='gasing')return 0;
  const progress=x.id==='egrang'?x.steps-y.steps:x.round-y.round;
  if(progress)return Math.sign(progress);
  return x.won&&y.won?Math.sign(b.tick-a.tick):0
}
function possible(r,id,now){
  return r&&r.game===id&&typeof r.uid==='string'&&r.uid&&validTicket(r.ticket)&&
    (r.mate===''||validTicket(r.mate))&&typeof r.name==='string'&&r.name.length<=22&&
    (r.town===0||r.town===1)&&typeof r.done==='boolean'&&
    Number.isSafeInteger(r.q)&&r.q>0&&Number.isFinite(r.ts)&&now-r.ts<lifetime&&r.ts<now+5000&&
    Number.isSafeInteger(r.born)&&r.born>0&&r.born<=now+5000&&Number.isSafeInteger(r.start)
}
const refused='Tidak bisa membuka arena bambu. Periksa pembaruan server Wi-Fi atau aturan Realtime Database v0.4.9.';
export class BambooPair{
  constructor(w,profile,game,town){
    const p=normalize(profile);
    this.w=w;this.game=game;this.town=town;this.since=w.now();this.last=this.since;
    this.row={ticket:unique(),mate:'',game,town,born:0,start:0,feed:'',q:0,done:false,
      name:p.name,face:p.face,skin:p.skin,hair:p.hair,body:p.body,shirt:p.shirt,details:packLook(p)};
    this.stage='joining';this.limit=limits[game]
  }
  async join(){
    try{
      await this.w.reserve?.('bambu');
      if(this.closed)return;
      this.reserved=true;
      await this.send();
      if(this.closed)return;
      this.stage='waiting';
      this.off=this.w.watch('bambu',rows=>this.receive(rows),undefined,()=>this.abort(refused));
      if(this.closed)this.off()
    }catch{this.abort(refused)}
  }
  send(){
    if(this.closed)return;
    const w=this.w;this.row.q++;this.last=w.now();
    const packet={...this.row};
    return w.put('bambu',packet).then(()=>{
      if(packet.done)this.ack=true
    }).catch(()=>this.abort(this.go?'Pembaruan pertandingan gagal.':refused))
  }
  receive(rows){
    if(this.closed||this.complete)return;
    const now=this.w.now(),me=this.row,own=rows[this.w.id];
    // Aliran Wi-Fi bisa tiba sesudah server menerima permintaan masuk.
    if(!me.born&&own?.ticket!==me.ticket)return;
    if(!own||own.ticket!==me.ticket||own.uid!==this.w.uid)return this.abort('Tiket pemain sudah berubah.');
    if(!me.born)me.born=own.born;
    if(!this.peer){
      const seen=new Set();
      const line=Object.entries(rows).filter(([,r])=>possible(r,this.game,now))
        .sort((a,b)=>a[1].born-b[1].born||(a[0]<b[0]?-1:1))
        .filter(([,r])=>{if(seen.has(r.uid))return false;seen.add(r.uid);return true});
      const slot=line.findIndex(([id])=>id===this.w.id);
      if(slot<0)return this.abort('Sesi ganda atau tiket kedaluwarsa.');
      if(slot>1||line.some(([,r])=>r.mate&&r.mate!==me.ticket&&line.some(([,v])=>v.mate===r.ticket&&v.ticket===r.mate)))return this.abort('Arena ini sedang dipakai dua pemain. Pilih permainan atau ruang lain.');
      if(line.length<2)return;
      const [id,other]=line[1-slot];
      if(other.mate&&other.mate!==me.ticket)return this.abort('Arena sedang menutup laga sebelumnya. Coba lagi.');
      this.peer={id,uid:other.uid,ticket:other.ticket};
      this.town=line[0][1].town;
      this.seed=line.map(([,r])=>r.ticket).join('/');
      me.mate=other.ticket;me.start=Math.round(now)+3400;
      this.stage='pairing';this.send()
    }
    const r=rows[this.peer.id];
    if(!possible(r,this.game,now)||r.ticket!==this.peer.ticket||r.uid!==this.peer.uid){
      if(this.peerDone&&this.row.done)return;
      return this.abort('Lawan meninggalkan pertandingan.')
    }
    if(r.q<=(this.theirQ||0))return;
    this.theirQ=r.q;this.seen=now;
    if(!r.mate&&!this.go)return;
    if(r.mate!==me.ticket)return this.abort('Pasangan pertandingan sudah berganti.');
    if(!this.go){
      if(r.start<now-10000||r.start>now+9000)return this.abort('Waktu kedua pemain tidak cocok. Sambungkan ulang.');
      this.go=Math.max(me.start,r.start);this.theirStart=r.start;
      this.rival=normalize({name:r.name,face:r.face,skin:r.skin,hair:r.hair,body:r.body,
        shirt:r.shirt,...unpackLook(r.details),inventory:Object.keys(COLORS)});
      this.mine=new BambooReplay(this.game,this.seed);this.other=new BambooReplay(this.game,this.seed);
      this.stage='countdown'
    }
    if(r.start!==this.theirStart||!this.other.ingest(r.feed,this.frame())){
      return this.abort('Gerakan lawan tidak sesuai dengan urutan laga.')
    }
    this.peerDone=r.done
  }
  frame(){return Math.max(0,Math.floor((this.w.now()-this.go)*HZ/1000))}
  press(i){
    if(this.closed||!this.go||this.w.now()<this.go||this.complete)return;
    this.mine.advance(this.frame());
    if(this.mine.input(i)){this.row.feed=this.mine.feed;this.send()}
  }
  step(){
    if(this.closed||this.complete)return;
    const now=this.w.now();
    if(!this.go&&now-this.since>90000)return this.abort('Waktu menunggu habis. Ajak teman masuk dengan kode yang sama.');
    if(this.peer&&now-this.seen>lifetime&&!this.peerDone)return this.abort('Sambungan lawan terputus.');
    if(this.go){
      const frame=this.frame();
      this.count=Math.max(0,Math.ceil((this.go-now)/1000));
      this.remaining=Math.max(0,Math.ceil(this.limit-frame/HZ));
      this.stage=this.count?'countdown':'playing';
      const a=this.mine.advance(frame),b=this.other.advance(frame);
      if(a.done&&!this.row.done){this.row.done=true;this.send()}
      if(a.done)this.stage='settling';
      if(a.done&&b.done&&this.peerDone&&this.ack){
        this.result=compareBamboo(this.mine,this.other);this.stage='result';
        this.complete=true;this.close();return
      }
      if(frame>=(this.limit+8)*HZ)return this.abort('Hasil tidak tersinkron. Ulangi pertandingan.')
    }
    if(this.row.born&&now-this.last>2300)this.send()
  }
  abort(why){
    if(this.closed)return;
    this.error=why;this.close()
  }
  close(){
    if(this.closed)return;
    this.closed=true;this.off?.();
    if(this.reserved)this.w.put('bambu',null).catch(()=>{})
  }
}
