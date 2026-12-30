import {ground,walkable} from './streets.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function clear(world,a,b){
  for(let i=1;i<6;i++)if(!walkable(world,a.x+(b.x-a.x)*i/6,a.z+(b.z-a.z)*i/6))return false;
  return true
}
export function closestPeer(g){
  if(!g.net?.wire||g.mode!=='world'||g.ui.open)return null;
  const me=g.player.position;let peer=null,radius=2.34;
  for(const [id,r] of g.remotes){
    if(g.net.wire.now()-r.pose.ts>2600)continue;const d=dist(me,r.pose);
    if(d<radius&&clear(g.world,me,r.pose)){peer={id,r,d};radius=d}
  }
  return peer
}
// Seluruh keputusan perpindahan tetap dilakukan perangkat yang menerima aksi.
export function slideSafe(world,point,dx,dz){
  const parts=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085));
  for(let i=0;i<parts;i++){
    const x=point.x+dx/parts,z=point.z+dz/parts;
    if(!walkable(world,x,z)||(world.npcs||[]).some(n=>dist({x,z},n.model.position)<.80))break;
    point.x=x;point.z=z;point.y=ground(x,z)
  }
}
export function sendGesture(g,kind){
  const near=closestPeer(g);if(!near)return;
  const now=g.net.wire.now();
  if(now<(g.nextGesture||0))return;
  if(kind==='bump'&&(!g.playful||!near.r.pose.fun||near.d>1.66))return;
  g.nextGesture=now+(kind==='wave'?1400:2800);
  g.gesture={to:near.id,kind,at:Math.floor(now)};
  g.net.last=-Infinity;g.sfx(kind==='wave'?554:189);
  const a=g.player.position,b=near.r.pose;g.player.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
}
export function gestureTick(g,dt){
  const wire=g.net?.wire;
  if(!wire||g.ui.open||g.mode!=='world'){g.nudge=null;return}
  const now=wire.now(),p=g.player.position;
  for(const [id,r] of g.remotes){
    const v=r.pose;
    if(v.to!==wire.id||!['bump','wave'].includes(v.kind)||!Number.isFinite(v.at)||v.at<now-1100||v.at>now+250||r.lastEvent>=v.at)continue;
    r.lastEvent=v.at;
    const d=dist(p,v);if(d>2.6||!clear(g.world,p,v))continue;
    if(v.kind==='wave'){
      if(!(g.nextHello>now)){g.ui.toast(v.name+' melambaikan tangan');g.nextHello=now+3500}
    }else if(v.fun&&g.playful&&d<1.86&&!(g.shield>now)){
      g.shield=now+3400;g.nudge={t:.27,x:d?(p.x-v.x)/d:1,z:d?(p.z-v.z)/d:0};
      g.sfx(173);g.ui.toast(v.name+' menyenggolmu')
    }
  }
  if(g.nudge&&g.playful){
    const q=g.nudge,a=Math.min(dt,q.t),d=a*5.5*(q.t-.5*a)/.27;
    slideSafe(g.world,p,q.x*d,q.z*d);q.t-=a;
    if(q.t<=0)g.nudge=null
  }
  // Kontak ringan saat dua pemain sama-sama mengaktifkan Usil.
  if(g.playful)for(const [id,r] of g.remotes){
    const v=r.pose,d=dist(p,v);if(!v.fun||d>=.66||now-v.ts>1500)continue;
    const u=Math.min(dt*1.45,(.66-d)*.5);
    slideSafe(g.world,p,u*(d?(p.x-v.x)/d:wire.id<id?-1:1),u*(d?(p.z-v.z)/d:0))
  }
}
export function gesturePose(model,v,time){
  if(!v||!v.at||time-v.at>900||time<v.at)return;
  const t=(time-v.at)/900,k=Math.sin(Math.PI*t),u=model.userData;
  if(v.kind==='wave'){
    u.arms[0].rotation.x=-1.5*k;u.arms[0].rotation.z=-1.04*k;
    u.fore[0].rotation.x=-1.61*k;u.fore[0].rotation.z=k*Math.sin(16*t)*.42
  }else if(v.kind==='bump'){
    u.spine.rotation.x+=.34*k;u.arms[1].rotation.x=-1.56*k;u.fore[1].rotation.x=-.28*k
  }
}
