// Pergerakan di kota memakai meter dan detik. Jalur warga berada di luar bangunan.
export const RESIDENTS=[
  ['dadan','Dadan',[-28,3],[-10,3],['Kalau mau adu kuat, mampir ke Warung Panco.','Menang lawan Bambang dapat Rp1.200. Lumayan buat makan!']],
  ['iman','Iman',[-3,-26],[-3,-8],['Mandor di kawasan industri lagi cari bantuan.','Susun tiga peti di pabrik, nanti dapat upah.']],
  ['reza','Reza',[30,12],[30,-8],['Sebelum tanding, latihan dulu di sasana, yuk.','Pas lawan maju, tahan tangkisan. Serang saat dia lengah.']],
  ['ujang','Ujang',[-30,28],[-30,12],['Di sirkuit, lewati lingkaran hijau secara berurutan.','Aku pernah salah belok saat balapan. Malah sampai pasar!']],
  ['eko','Eko',[3,-11],[3,-28],['Cari kaus baru? Coba mampir ke Pasar Rantau.','Biar hemat, ganti motif baju dari profil saja.']],
  ['asep','Asep',[5.23,10.35],[5.23,11.84],['Baru pindah? Buka Peta lalu pilih Kawasan Industri buat cari kerja.','Mau coba panco? Buka Menu, pilih Kompetisi, lalu Panco.']]
];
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
export function updateResident(n,dt,player,animate){
  const p=n.model.position;
  const d=player?dist(p,player):Infinity;
  n.wave=Math.max(0,n.wave-dt);n.wait=Math.max(0,n.wait-dt);
  const greeting=d<1.39||(d<2.28&&n.wave>0);
  const dx=n.b[0]-n.a[0],dz=n.b[1]-n.a[1],length=Math.hypot(dx,dz);
  const walking=!greeting&&!n.wait;
  let goal=Math.atan2(dx*n.dir,dz*n.dir);
  if(greeting)goal=Math.atan2(player.x-p.x,player.z-p.z);
  else if(walking){
    const next=Math.max(0,Math.min(1,n.t+dt*n.speed*n.dir/length));
    const x=n.a[0]+dx*next,z=n.a[1]+dz*next;
    if(!player||Math.hypot(player.x-x,player.z-z)>gap){
      n.t=next;p.set(x,ground(x,z),z);
      if(next===0||next===1){n.dir*=-1;n.wait=.72}
    }
  }
  turnToward(n.model,goal,dt);
  animate(n.model,dt,{move:walking?n.speed/WALK_SPEED:0});
  const u=n.model.userData;
  if(greeting){
    u.head.rotation.x+=.075*Math.sin(u.breath*3);
    if(n.wave>1.65){
      const k=Math.min(1,(3.9-n.wave)*4,(n.wave-1.65)*4);
      u.arms[0].rotation.x-=k*.77;u.arms[0].rotation.z-=k*.42;
      u.fore[0].rotation.x-=k*1.82;u.fore[0].rotation.z+=k*Math.sin(11*n.wave)*.3
    }
  }
}
