import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {createResidents,makeNeighbor,poseNeighbor} from '../src/warga.js';
import {createPlay,tickPlay,pressPlay,makeProps,enact,clearProps,distanceRun} from '../src/permainan.js';
import {makeCharacter} from '../src/character.js';
import {makeWorld} from '../src/world.js';
import {ground,walkable} from '../src/streets.js';
import {HAMLETS} from '../src/bambu.js';
import {normalize} from '../src/data.js';

globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const near=(a,b,t=.0001)=>assert(Math.abs(a-b)<t,a+' vs '+b);
const tip=(piece,y)=>piece.localToWorld(V(0,y,0));
function grip(f,shaft,size){
  const rod=new T.Line3(tip(shaft,0),tip(shaft,size)),hand=tip(f,-.314);
  near(rod.closestPointToPoint(hand,true,V()).distanceTo(hand),0)
}
function checkArms(rig){
  for(const arm of rig.fore){
    for(let k=0;k<=16;k++){
      const v=rig.spine.worldToLocal(tip(arm,-k*.02));
      // Elips baju ditambah lebar manset, dalam koordinat dada.
      const radius=v.y<.35?.185:.219;
      assert(Math.hypot(v.x/(radius+.047),v.z/.18)>1,JSON.stringify(v))
    }
  }
}
test('Haris, Rendi, Andri dan Umar memegang gagang di luar dada saat berjalan, menepi dan menyapa',()=>{
  const list=createResidents().filter(n=>n.role==='sweep');
  assert.deepEqual(list.map(n=>n.name),['Haris','Rendi','Andri','Umar']);
  for(const n of list){
    const m=n.model=makeNeighbor(n.index),u=m.userData,{head,shaft}=u.prop.userData;
    for(let i=0;i<275;i++){
      const dt=.028;n.time+=dt;n.pace=i<132?.23:0;
      n.attending=i>=132&&i<225;n.attention=Math.sin(n.time*2);n.speaking=i>151&&i<208;
      n.wave=n.speaking?3:0;n.avoid=i>225?1:0;n.distance=1.2;
      const x=2.55+Math.min(i,132)*.015;
      m.position.set(x,ground(x,12),12);m.rotation.y=n.time*.53;
      poseNeighbor(n,dt);m.updateMatrixWorld(true);
      const q=tip(head,0);near(q.y,ground(q.x,q.z));
      for(const f of u.fore){grip(f,shaft,1.48);assert(f.userData.closed.visible)}
      checkArms(u)
    }
  }
});
test('Dua pos ronda dan pagar tidak menutup lintasan, bendera terikat dan bergerak',()=>{
  const w=makeWorld();
  assert.equal(w.village.all.length,2);assert.equal(w.village.flags.length,5);
  assert(w.coll.filter(c=>c.pagar).length>=9);
  for(const v of HAMLETS){
    assert(walkable(w,v.x,v.z));assert(!walkable(w,v.offset+13.42,41.74));
    for(let k=0;k<=120;k++)assert(walkable(w,v.offset+14+.096*k,39.18))
  }
  for(const {base,flutter} of w.village.flags){
    const p=base.children[0].geometry.attributes.position,prev=p.array.slice();
    flutter(.73);assert(p.array.some((a,i)=>a!==prev[i]));
    for(let j=0;j<p.count;j++)if(Math.abs(p.getX(j))<1e-6)near(p.getZ(j),0)
  }
  for(const point of w.coll.filter(b=>b.pagar||b.rack))assert(!walkable(w,point.x,point.z))
});
test('Langkah egrang bertumpu di tanah. Telapak dan kedua tangan mengikuti tongkat pada semua bentuk badan',()=>{
  for(const body of [.85,1,1.2]){
    const actor=makeCharacter({body}),m=createPlay('egrang'),p=makeProps(actor,m.id);
    const u=actor.userData;
    for(let k=0;k<6;k++){
      pressPlay(m,m.side);
      const fixed=1-m.side;
      for(let j=0;j<20;j++){
        tickPlay(m,.02);actor.position.z=distanceRun(m);enact(actor,p,m,.02);actor.updateMatrixWorld(true);
        const base=tip(p.poles[fixed],0);
        near(base.z,.24+.48*k);near(base.y,0);
        checkArms(u);
        for(let i=0;i<2;i++){
          const pole=p.poles[i],foot=u.feet[i].getWorldPosition(V());
          near(foot.distanceTo(pole.localToWorld(V((i?-1:1)*.083,.631,0))),0,.003);
          grip(u.fore[i],pole,2.12)
        }
      }
      tickPlay(m,.01)
    }
    clearProps(p);assert(!p.root.parent)
  }
});
const step=(m,t)=>{while(t>0){const d=Math.min(.02,t);tickPlay(m,d);t-=d}};
test('Egrang menolak kaki yang salah, menerima 24 langkah bergantian dan berhenti saat tenggat',()=>{
  const m=createPlay('egrang');step(m,35);assert(!m.done);pressPlay(m,1);assert.equal(m.steps,0);
  for(let k=0;k<24;k++){pressPlay(m,k%2);step(m,.5)}
  assert(m.done&&m.won);near(distanceRun(m),11.52);
  const slow=createPlay('egrang');pressPlay(slow,0);step(slow,35);assert(slow.done&&!slow.won)
});
test('Waktu menarik tali mengubah putaran dan hasil gasing. Hanya tiga kali percobaan',()=>{
  const m=createPlay('gasing');let first;
  for(const power of [0,.77,.2]){
    m.power=power;pressPlay(m,0);step(m,.4);assert(m.speed>0);const old=m.speed;
    step(m,.3);assert(m.speed<old);step(m,6);
    if(!first)first=m.last
  }
  assert(m.done&&m.won);assert(m.best>first*2);assert.equal(m.score,Math.round(m.best*100));assert.equal(m.round,3)
});
test('Pola kentongan dapat diikuti secara visual, kesalahan mengulang dan tiga kesalahan mengakhiri sesi',()=>{
  for(const correct of [true,false]){
    const m=createPlay('kentong',()=>.1);pressPlay(m,0);
    for(let i=0;i<3;i++){
      step(m,5);assert.equal(m.phase,'echo');
      if(correct)for(const v of m.sequence.slice(0,i+3)){pressPlay(m,v);step(m,.32)}
      else pressPlay(m,1-m.sequence[0]);
      step(m,1)
    }
    assert(m.done);assert.equal(m.won,correct)
  }
  assert.deepEqual(normalize({bambu:{egrang:412,kentong:-1,extra:5}}).bambu,{egrang:412})
});
