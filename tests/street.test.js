import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {ground,walkCity,walkable,placePlayer,closestResident,updateResident,RESIDENTS} from '../src/streets.js';
import {normalize,initialProfile} from '../src/data.js';
import {Game} from '../src/main.js';
import {makeCharacter} from '../src/character.js';
import {makeWorld} from '../src/world.js';
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const world=makeWorld();
test('Permukaan jalan, trotoar, paving dan gelanggang mengatur tinggi pemain',()=>{
  assert(ground(3.7,8)>ground(3,8));assert(ground(3,8)>ground(6,8));
  assert(ground(25,26)>.307);assert(!walkable(world,-17,24));assert(!walkable(world,10,-27))
});
test('Lari lebih cepat, diagonal tetap seimbang, melepas joystick menghentikan pemain',()=>{
  const run=(sprint,diagonal=false)=>{
    const model=new T.Group(),w={npcs:[],coll:[]};
    for(let i=0;i<60;i++)walkCity(w,model,{x:1,z:diagonal?1:0},0,sprint,1/60);
    const p=model.position.clone();
    walkCity(w,model,{x:0,z:0},0,sprint,.1);assert.equal(p.x,model.position.x);assert.equal(p.z,model.position.z);
    return Math.hypot(p.x,p.z)
  };
  assert(run(true)>run(false)*2);assert(Math.abs(run(true)-run(true,true))<.001)
});
test('Lari pada frame lambat tidak menembus orang atau dinding dan tetap bisa mundur',()=>{
  const model=new T.Group(),n={model:new T.Group()};
  n.model.position.x=1.55;
  const w={npcs:[n],coll:[]};
  walkCity(w,model,{x:1,z:0},0,true,.8);
  assert(model.position.x>.52&&model.position.x<.8);
  const original=model.position.x;walkCity(w,model,{x:-1,z:0},0,true,.1);assert(model.position.x<original);
  w.npcs=[];w.coll=[{x:1.3,z:0,w:.1,d:1}];
  walkCity(w,model,{x:1,z:0},0,true,.5);assert(model.position.x<.87);
  w.npcs=[n];w.coll=[];placePlayer(w,model,1.55,0);
  assert(model.position.distanceTo(n.model.position)>.79)
});
test('Semua jalur warga aman dan warga menunggu saat berpapasan',()=>{
  for(const n of world.npcs){
    for(let i=0;i<=100;i++)assert(walkable(world,n.a[0]+(n.b[0]-n.a[0])*i/100,n.a[1]+(n.b[1]-n.a[1])*i/100),n.name);
    const start=n.model.position.clone(),p=start.clone();const a=Math.atan2(n.b[0]-n.a[0],n.b[1]-n.a[1]);
    const delta=n.t<.5?.84:-.84;
    p.x+=Math.sin(a)*delta;p.z+=Math.cos(a)*delta;
    assert(walkable(world,p.x,p.z),n.name);
    updateResident(n,.05,p,()=>{});assert(n.model.position.equals(start));
    assert(closestResident(world,p)?.id===n.id);updateResident(n,.05,null,()=>{});assert(!n.model.position.equals(start))
  }
});
test('Dari titik awal W mendekati Asep, E menyapa, pemain bisa langsung bergerak kembali',()=>{
  const g=Object.create(Game.prototype);let said='',key=false,move=-1;
  Object.assign(g,{world,player:makeCharacter(),mode:'world',profile:initialProfile(),save(){},sfx(){},
    ui:{open:false,nearest(){},speech(name){said=name||''}},input:{orbit:1.31,move:()=>({len:Math.abs(move),x:0,z:move}),down:()=>false,take:k=>key&&k==='e'}});
  placePlayer(world,g.player,8,11);
  for(let j=0;j<50;j++){g.worldMove(1/60);world.update(1/60,g.player.position)}
  assert.equal(g.near.name,'Asep');move=0;key=true;g.worldMove(.02);g.worldMove(.02);
  assert.equal(said,'Asep');assert.deepEqual(g.profile.met,['asep']);
  key=false;move=1;g.worldMove(.05);assert.equal(said,'');assert.equal(g.mode,'world');
  assert.deepEqual(normalize({met:['asep','asep','xx']}).met,['asep']);
  assert.equal(RESIDENTS.length,50)
});

test('Tidak dapat menyapa melalui tembok atau kios yang tertutup',()=>{
  const npc={model:new T.Group()};npc.model.position.set(0,0,1.8);
  const w={coll:[{x:0,z:.9,w:.4,d:.17}],npcs:[npc]};
  const hero=new T.Vector3();assert.equal(closestResident(w,hero),null);
  w.coll=[];assert.equal(closestResident(w,hero),npc)
});
test('Letak alas, lampu, isolator dan batas tabrakan mengikuti posisi masing-masing tiang',()=>{
  const lamps=world.coll.filter(o=>o.post==='lamp');assert.equal(lamps.length,24);
  for(const p of world.posts.rows.flat()){
    assert(lamps.some(o=>o.x===p.x&&o.z===p.z));assert(!walkable(world,p.x,p.z));
    assert(p.model.position.distanceTo(new T.Vector3(p.x,p.y,p.z))<.0001);
    const base=p.model.children[0];assert(Math.abs(base.position.y-base.scale.y/2)<.001);
    for(const pin of p.pins){
      assert(p.model.children.slice(3,6).some(obj=>obj.localToWorld(new T.Vector3(0,.5,0)).distanceTo(new T.Vector3(...pin))<.001))
    }
    const bulb=p.model.children.at(-1).getWorldPosition(new T.Vector3());
    assert(Math.abs(bulb.x-p.x-p.dx*1.45)<.001&&Math.abs(bulb.z-p.z-p.dz*1.45)<.001)
  }
  assert.equal(world.coll.filter(o=>o.post==='flag').length,5);
  for(const f of world.posts.flags)assert(!walkable(world,f.x,f.z));
  assert(world.coll.some(o=>o.post==='awning'))
});

test('Tiang kanopi, kios, bendera dan lampu tidak menembus bangunan lain',()=>{
  for(const p of world.coll.filter(q=>q.low)){
    for(const b of world.coll){
      if(p===b)continue;
      assert(Math.abs(p.x-b.x)>=p.w+b.w||Math.abs(p.z-b.z)>=p.d+b.d,JSON.stringify([p,b]))
    }
  }
});
