import test from 'node:test';
import assert from 'node:assert/strict';
import {RESIDENTS,activity,closestResident,walkable,updateResident,reply} from '../src/streets.js';
import {CLOTHES,makeNeighbor,poseNeighbor,createResidents,crowd} from '../src/warga.js';
import {makeWorld,clearSight} from '../src/world.js';
import {makeCharacter,releaseRig} from '../src/character.js';
import {initialProfile,normalize,packLook} from '../src/data.js';
import {newDuel,stepDuel} from '../src/duel.js';

globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const world=makeWorld();
test('50 warga memiliki nama, rute, kombinasi pakaian serta penampilan yang tetap dan berbeda',()=>{
  assert.equal(RESIDENTS.length,50);assert.equal(CLOTHES.length,50);
  for(const j of [0,1])assert.equal(new Set(RESIDENTS.map(row=>row[j])).size,50);
  assert.equal(new Set(CLOTHES.map(o=>[o.ink,o.shape.print,o.shape.cut,o.leg,o.shape.shoes].join())).size,50);
  assert.equal(new Set(CLOTHES.map(o=>o.style+o.ink)).size,50);
  assert.equal(new Set(CLOTHES.map(o=>o.role)).size,9);
  const all=RESIDENTS.map(a=>a[0]);
  assert.deepEqual(normalize({met:[...all,...all,'tidak-ada']}).met,all);
  const old=['asep','dadan','iman','ujang','eko','reza'];
  assert.deepEqual(new Set(normalize({met:old}).met),new Set(old));
  assert.equal(packLook(initialProfile()),packLook(normalize({met:all})))
});
test('Rute tidak memasuki bangunan, menghimpit warga lain atau mengunci akses ke delapan jawara',()=>{
  const w=makeWorld(),started=new Set(),stopped=new Set();
  for(let t=0;t<380;t++){
    for(const n of w.npcs){
      updateResident(n,.1,null,null,w);
      if(n.pace)started.add(n.id);
      if(n.wait>0)stopped.add(n.id);
      if(t%5)continue;
      const p=n.model.position;assert(walkable(w,p.x,p.z),n.id);
      for(const r of w.npcs)if(r!==n)assert(Math.hypot(p.x-r.model.position.x,p.z-r.model.position.z)>.91,n.id);
      for(const c of w.challengers)assert(Math.hypot(c.def.x-p.x,c.def.z+1.76-p.z)>1.93,c.id+n.id)
    }
  }
  assert.equal(started.size,50);assert.equal(stopped.size,50)
});
test('Warga saling menoleh saat mengobrol, mengalah saat terhalang, lalu kembali ke jalur',()=>{
  const w=makeWorld(),d=w.npcs.find(n=>n.id==='deni');
  for(let i=0;i<40;i++)for(const n of [d,d.peer])updateResident(n,.1,null,null,w);
  assert(d.social&&d.peer.social);assert.equal(activity(d),'Mengobrol');
  const a=w.npcs[0],p=a.model.position.clone();p.x+=1;
  for(let i=0;i<18;i++)updateResident(a,.06,p,null,w);
  assert(Math.abs(a.detour)>.6);assert.equal(a.activity,'Memberi jalan');
  for(let i=0;i<75;i++)updateResident(a,.06,null,null,w);
  assert(Math.abs(a.detour)<.01);assert(a.model.position.x>p.x)
});
test('Percakapan menyebut nama pemain dan perkembangan sesudah kerja atau menang duel',()=>{
  const p=initialProfile('Dedi'),a=createResidents()[5];p.work=1;
  assert.equal(reply(a,p),a.lines[0]);p.met.push(a.id);assert.equal(reply(a,p),a.lines[1]);assert.match(reply(a,p),/Dedi/);
  const r=createResidents()[2];p.met.push(r.id);p.wins=3;assert.match(reply(r,p),/menang/)
});
test('Aktor dekat dibentuk bertahap, fokus pada pemain dan tidak tertinggal dalam arena',()=>{
  const p={x:5.23,z:10};
  for(let i=0;i<16;i++)crowd(world,.05,p);
  const live=world.npcs.filter(n=>n.model!==n.shell);
  assert(live.length>1&&live.length<25);
  const a=closestResident(world,p);assert.equal(a.id,'asep');
  assert.equal(a.model.userData.prop.name,'Perlengkapan coffee');
  a.wave=3.9;crowd(world,.05,p);assert(a.speaking);assert.equal(a.activity,'Menyapa');
  crowd(world,.05,null);assert(live.every(n=>!n.model.visible));
  const old=a.model;crowd(world,.05,{x:-31,z:-27});assert.equal(a.model,a.shell);assert.equal(old.parent,null)
});
test('Sembilan gerakan menjaga tulang, kostum, aksesori dan barang tetap menyatu',()=>{
  const unique=new Set(),hero=makeCharacter(),shirt=hero.getObjectByName('Badan kaus').material;
  for(const n of createResidents()){
    if(unique.has(n.role))continue;
    unique.add(n.role);n.model=makeNeighbor(n.index);n.wait=2;n.time=2;n.started=0;n.distance=1.4;n.idle=1;
    const u=n.model.userData;
    assert.notEqual(n.model.getObjectByName('Badan kaus').material,shirt);
    assert.equal(u.prop.parent,u.spine);
    for(let i=0;i<9;i++){
      if(i===5){n.speaking=true;n.wave=3}
      poseNeighbor(n,.05);n.model.updateMatrixWorld(true);
      n.model.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),n.name));
      for(const f of u.fore)assert(Math.abs(f.position.length()-.296)<.00001)
    }
    releaseRig(n.model)
  }
  releaseRig(hero);assert.equal(unique.size,9)
});
test('Elak netral mundur, arah samping dapat dipilih, ada jeda dan batas lapangan tetap berlaku',()=>{
  const a=makeCharacter(),b=makeCharacter(),m=newDuel(a,b,'Silat',true);
  const start=a.position.x;
  stepDuel(m,.09,[{dodge:true},{}]);assert(a.position.x<start-.21);
  for(let i=0;i<6;i++)stepDuel(m,.08,[{dodge:true},{}]);
  assert(m.fighters[0].evadeWait>0);assert.equal(m.fighters[0].dash,0);
  for(let i=0;i<4;i++)stepDuel(m,.08,[{},{}]);
  stepDuel(m,.09,[{dodge:true,z:-1},{}]);assert(a.position.z<25.84);
  for(let i=0;i<35;i++)stepDuel(m,.08,[{dodge:true,z:-1},{}]);
  assert(a.position.z>=22.38);
  releaseRig(a);releaseRig(b)
})

test('Tiang di antara kamera dan aktor hilang sementara, lalu kembali tanpa mengubah tabrakan',()=>{
  const posts=world.postsInView;
  const pole=posts.find(p=>Math.abs(p.x-9.907)<.01&&p.z===11.72);
  const camera={x:pole.x+1,z:pole.z},hero={x:pole.x-2,z:pole.z},other={x:hero.x,z:hero.z+4};
  clearSight(posts,camera,hero);assert(!pole.model.visible);
  assert(!walkable(world,pole.x,pole.z));
  clearSight(posts,camera,other,hero);assert(!pole.model.visible);
  clearSight(posts,camera,other);assert(pole.model.visible);
  clearSight(posts,{x:hero.x-1,z:hero.z},hero);assert(pole.model.visible)
});
