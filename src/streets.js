// Pergerakan di kota memakai meter dan detik. Jalur warga berada di luar bangunan.
import {NEIGHBORS,ROUTINES} from './penduduk.js';
export const RESIDENTS=[
  ['dadan','Dadan',[-28,3],[-10,3],['Kalau mau adu kuat, mampir ke Warung Panco.','Menang lawan Bambang dapat Rp1.200. Lumayan buat makan!']],
  ['iman','Iman',[-3,-26],[-3,-8],['Mandor di kawasan industri lagi cari bantuan.','Susun tiga peti di pabrik, nanti dapat upah.']],
  ['reza','Reza',[30,12],[30,-8],['Sebelum tanding, latihan dulu di sasana, yuk.','Pas lawan maju, tahan tangkisan. Serang saat dia lengah.']],
  ['ujang','Ujang',[-30,28],[-30,12],['Di sirkuit, lewati lingkaran hijau secara berurutan.','Aku pernah salah belok saat balapan. Malah sampai pasar!']],
  ['eko','Eko',[3,-11],[3,-28],['Cari kaus baru? Coba mampir ke Pasar Rantau.','Biar hemat, ganti motif baju dari profil saja.']],
  ['asep','Asep',[5.23,10.35],[5.23,11.84],['Baru pindah? Buka Peta lalu pilih Kawasan Industri buat cari kerja.','Mau coba panco? Buka Menu, pilih Kompetisi, lalu Panco.']]
].map((row,i)=>[...row,ROUTINES[i]]).concat(NEIGHBORS);
export const WALK_SPEED=2.45,RUN_SPEED=5.65;
const gap=.79;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function ground(x,z){
  if(Math.abs(x-25)<4.26&&Math.abs(z-26)<4.26)return .317;
  if(Math.abs(x-24)<5.5&&Math.abs(z-25)<5.5)return .171;
  const axis=a=>Math.min(Math.abs(a),Math.abs(Math.abs(a)-33));
  const dx=axis(x),dz=axis(z);
  const strip=a=>Math.abs(Math.abs(a)-16.5)<12.55;
  if((Math.abs(dx-3.71)<.49&&strip(z))||(Math.abs(dz-3.71)<.49&&strip(x)))return .158;
  return Math.min(dx,dz)<3.21?.055:.016
}
export function walkable(world,x,z){
  return Math.abs(x)<43&&Math.abs(z)<43&&!world.coll.some(b=>Math.abs(x-b.x)<b.w+.34&&Math.abs(z-b.z)<b.d+.34)
}
export function turnToward(model,heading,dt){
  const delta=heading-model.rotation.y;
  model.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*16))
}
function free(world,pos,x,z){
  if(!walkable(world,x,z))return false;
  for(const actor of world.npcs||[]){
    const p=actor.model.position,d=Math.hypot(x-p.x,z-p.z);
    if(d<gap&&d<=dist(pos,p))return false
  }
  return true
}
export function placePlayer(world,player,x,z){
  for(let i=0;i<=7;i++)for(let j=0;j<(i?12:1);j++){
    const r=i*.39,a=j*Math.PI/6,q=x+r*Math.cos(a),w=z+r*Math.sin(a);
    if(walkable(world,q,w)&&!(world.npcs||[]).some(n=>Math.hypot(q-n.model.position.x,w-n.model.position.z)<gap+.08)){
      player.position.set(q,ground(q,w),w);return
    }
  }
  player.position.set(8,ground(8,11),11)
}
export function walkCity(world,player,m,yaw,sprint,dt){
  const p=player.position,rig=player.userData;
  const x=m.x*Math.cos(yaw)+m.z*Math.sin(yaw),z=-m.x*Math.sin(yaw)+m.z*Math.cos(yaw);
  const length=Math.hypot(x,z),strength=Math.min(1,length),goal=strength*(sprint?RUN_SPEED:WALK_SPEED);
  const prev=rig.pace||0;
  const acceleration=goal>prev?17:27;
  // Pelepasan joystick langsung menghentikan perpindahan.
  const speed=strength<.025?0:prev+(goal-prev)*(1-Math.exp(-acceleration*dt));
  const parts=Math.max(1,Math.ceil(speed*dt/.115));
  let travel=0;
  if(speed>0){
    const dx=x/length*speed*dt/parts,dz=z/length*speed*dt/parts;
    turnToward(player,Math.atan2(x,z),dt);
    for(let j=0;j<parts;j++){
      const oldX=p.x,oldZ=p.z;
      if(free(world,p,p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz}
      else {
        // Saat terhalang, lanjutkan gerak sejajar sisi penghalang.
        if(free(world,p,p.x+dx,p.z))p.x+=dx;
        if(free(world,p,p.x,p.z+dz))p.z+=dz
      }
      travel+=Math.hypot(p.x-oldX,p.z-oldZ)
    }
  }
  const floor=ground(p.x,p.z);
  p.y+=(floor-p.y)*(1-Math.exp(-dt*32));
  if(floor>p.y)p.y=Math.max(p.y,floor-.018);
  rig.pace=travel/Math.max(.0001,dt);
  if(!travel)return 0;
  return Math.min(1.3,rig.pace<WALK_SPEED?rig.pace/WALK_SPEED:1+.30*(rig.pace-WALK_SPEED)/(RUN_SPEED-WALK_SPEED))
}
export function closestResident(world,position){
  let best=null,r=1.93;
  for(const n of world.npcs||[]){
    const p=n.model.position,d=dist(p,position);
    if(d>=r)continue;
    let clear=true;
    for(let i=1;i<=4;i++)if(!walkable(world,p.x+(position.x-p.x)*i/5,p.z+(position.z-p.z)*i/5)){clear=false;break}
    if(clear){r=d;best=n}
  }
  return best
}
const restTime={chat:6.2,parcel:2.5,coffee:4.8,phone:4,watch:2.2,train:4.3,jog:2.6,sweep:1.5,bag:1.9};
const label={chat:'Mengobrol',parcel:'Antar paket',coffee:'Ngopi',phone:'Cek ponsel',watch:'Cek jam',train:'Latihan',jog:'Peregangan',sweep:'Menyapu',bag:'Belanja'};
export function activity(n){
  if(n.wave>0)return 'Menyapa';
  if(Math.abs(n.detour)>.18)return 'Memberi jalan';
  if(n.wait||n.role==='sweep'||n.role==='parcel'||n.role==='bag')return label[n.role];
  return n.role==='jog'?'Joging':'Berjalan'
}
export function reply(n,profile){
  const first=!profile.met.includes(n.id);
  const i=n.line++%n.lines.length;
  if(first)return n.lines[0];
  if(i===0){
    if(n.id==='asep'&&profile.work)return 'Gimana sif pertamanya, '+profile.name+'? Sini, istirahat sebentar.';
    if(n.id==='dadan'&&profile.panco)return 'Wah, sudah pernah menang panco! Traktir kopi, dong.';
    if(n.id==='reza'&&profile.wins)return 'Gerakanmu makin mantap sejak menang di gelanggang.';
    if(n.id==='ujang'&&profile.races)return 'Kulihat kamu di sirkuit tadi. Tikungan terakhir itu susah, ya?';
    if(n.id==='eko'&&profile.inventory.length>3)return 'Pasar ramai, ya? Kamu sudah punya banyak pilihan kaus.';
    if(n.id==='iman'&&profile.work)return 'Si mandor tadi cerita kamu sudah bantu susun peti.';
    return 'Eh, '+profile.name+'! '+n.lines[0]
  }
  return n.lines[i]
}
function clearLine(w,p,q){
  for(const k of [.25,.5,.75])if(!walkable(w,p.x+(q.x-p.x)*k,p.z+(q.z-p.z)*k))return false;
  return true
}
function roomFor(world,n,x,z){
  return walkable(world,x,z)&&!world.npcs.some(r=>r!==n&&Math.hypot(r.model.position.x-x,r.model.position.z-z)<.93)
}
export function updateResident(n,dt,player,animate,world){
  const p=n.model.position,d=player?dist(p,player):Infinity;
  n.time+=dt;n.wave=Math.max(0,n.wave-dt);
  const near=d<2.45&&(!world||clearLine(world,p,player)),speaking=near&&n.wave>0;
  const dx=n.b[0]-n.a[0],dz=n.b[1]-n.a[1],length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length;
  const closing=near&&(player.x-p.x)*nx*n.dir+(player.z-p.z)*nz*n.dir>-.12;
  const face=near&&d<1.4;
  n.blocked=face&&!speaking&&closing?n.blocked+dt:0;
  // Pilih sisi yang aman untuk menepi, lalu kembali ke jalur semula.
  if(n.blocked>.48&&!n.avoid&&world&&n.role!=='chat'){
    const side=((player.x-p.x)*nz-(player.z-p.z)*nx)>0?-1:1;
    for(const sign of [side,-side]){
      if([.32,.64,1].every(k=>roomFor(world,n,p.x+sign*nz*k,p.z-sign*nx*k))){
        n.avoid=sign;n.hold=1.65;break
      }
    }
  }
  if(n.avoid&&!speaking){
    n.hold-=dt;
    if(n.hold<=0&&d>1.72)n.avoid=0
  }
  const stop=speaking||face&&(!n.avoid||Math.abs(n.detour)<.81);
  if(!stop)n.wait=Math.max(0,n.wait-dt);
  const walking=!stop&&!n.wait;
  const offset=n.detour+(speaking?0:Math.max(-dt*1.36,Math.min(dt*1.36,n.avoid-n.detour)));
  const t=walking?Math.max(0,Math.min(1,n.t+n.speed*dt*n.dir/length)):n.t;
  const x=n.a[0]+dx*t+nz*offset,z=n.a[1]+dz*t-nx*offset;
  let travel=0;
  if((walking||offset!==n.detour)&&(!player||Math.hypot(player.x-x,player.z-z)>gap||Math.hypot(player.x-x,player.z-z)>d)&&(!world||roomFor(world,n,x,z))){
    travel=Math.hypot(x-p.x,z-p.z);n.t=t;n.detour=offset;
    p.set(x,ground(x,z),z);
    if(walking&&(t===0||t===1)){
      n.dir*=-1;
      n.wait=(t===0&&n.role==='chat')?.9:(restTime[n.role]||2.1);
      n.started=n.time
    }
  }else if(n.avoid&&n.hold<.15)n.avoid=0;
  const peer=n.peer?.model.position;
  n.social=!!peer&&n.wait>0&&n.t===1&&n.peer.t===1&&n.peer.wait>0&&n.peer.wave<=0;
  let goal=Math.atan2(dx*n.dir,dz*n.dir);
  if(speaking||face)goal=Math.atan2(player.x-p.x,player.z-p.z);
  else if(n.social)goal=Math.atan2(peer.x-p.x,peer.z-p.z);
  else if(n.wait&&n.role!=='chat')goal+=.66*(n.index%2?1:-1);
  turnToward(n.model,goal,dt);
  n.pace=Math.min(1.25,travel/Math.max(.001,dt)/WALK_SPEED);
  n.attention=near?Math.atan2(Math.sin(Math.atan2(player.x-p.x,player.z-p.z)-n.model.rotation.y),Math.cos(Math.atan2(player.x-p.x,player.z-p.z)-n.model.rotation.y)):0;
  n.attending=near;n.speaking=speaking;n.activity=activity(n);
  if(animate)animate(n.model,dt,{move:n.pace})
}
