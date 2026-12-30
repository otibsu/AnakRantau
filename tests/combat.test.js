import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../vendor/three.module.min.js';
import {makeCharacter} from '../src/character.js';
import {newDuel,stepDuel,beginStrike,duelCamera} from '../src/duel.js';
import {impactPoint,resetFighter} from '../src/fight-pose.js';
import {unlockArena,soundArena,quietArena} from '../src/ringside.js';
import {roadside,wirePoint} from '../src/poles.js';
import {ground} from '../src/streets.js';
import {PerspectiveCamera} from '../vendor/three.module.min.js';
const looks=[{face:0,beard:2,body:.87},{face:1,body:1.18}];
function make(style='Silat',dist=1.09,local=true){
  const m=newDuel(makeCharacter(looks[0]),makeCharacter(looks[1]),style,local,looks);
  m.opp.position.x=m.models[0].position.x+dist;
  return m
}
function drive(m,fps,secs,p1={},p2={},s=[]){
  for(let i=0;i<Math.round(secs*fps);i++)stepDuel(m,1/fps,[p1,p2],1,e=>s.push(e));return s
}
for(const style of ['Silat','Karate','Boxing'])for(const kind of ['punch','kick']){
  test(style+' / '+kind+' · kontak sesuai pose, satu bunyi dan satu pengurangan HP',()=>{
    for(const fps of [12,60,120]){
      const m=make(style),samples=[];
      assert(beginStrike(m,0,kind));const strike=m.fighters[0].strike;
      assert.equal(m.hp[1],100);assert(!beginStrike(m,0,kind));
      while(!strike.resolved){
        const before=m.hp[1];stepDuel(m,1/fps,[{},{}],1,e=>samples.push(e));
        if(!strike.resolved)assert.equal(before,m.hp[1]);
        assert(m.clock<1)
      }
      assert(Math.abs(strike.age-strike.peak)<.00001);assert.equal(m.flashes.length,1);
      assert(m.flashes[0].point.distanceTo(impactPoint(m.models[0],strike))<.0001);
      assert.equal(m.flashes[0].guarded,false);assert(m.shake>.2&&m.freeze>0);
      const hp=m.hp[1];assert(hp<94&&hp>78);
      drive(m,fps,.9,{},{},samples);
      assert.equal(m.hp[1],hp);assert.equal(m.flashes.length,0);assert(m.trails.every(r=>r.length===0));
      assert.deepEqual(samples.map(e=>e.sample),['swish',kind]);
      for(const model of m.models)model.traverse(bone=>assert(bone.matrixWorld.elements.every(Number.isFinite)))
    }
  });
  test(style+' / '+kind+' · meleset dan tangkisan',()=>{
    const miss=make(style,2.08);beginStrike(miss,0,kind);
    const sounds=drive(miss,60,.9);assert.deepEqual(sounds.map(e=>e.sample),['swish']);
    assert.equal(miss.hp[1],100);assert.equal(miss.flashes.length,0);
    const m=make(style);beginStrike(m,0,kind);
    const fx=drive(m,60,m.fighters[0].strike.peak+.05,{},{guard:true});
    assert.deepEqual(fx.map(e=>e.sample),['swish','guard']);assert(m.hp[1]>96&&m.hp[1]<100);
    assert(m.flashes[0].guarded)
  })
}
test('Ganti tangan, terima tendangan dari P2 dan pulihkan sendi ketika kembali ke kota',()=>{
  const m=make();beginStrike(m,0);assert.equal(m.fighters[0].strike.limb,0);
  drive(m,60,.56);assert(beginStrike(m,0));assert.equal(m.fighters[0].strike.limb,1);
  drive(m,60,.77);assert(beginStrike(m,1,'kick'));const events=drive(m,60,.38);
  assert(m.hp[0]<95);assert.equal(events[1].who,1);assert.equal(events[1].sample,'kick');
  const hero=m.models[0],u=hero.userData;assert(u.duelFace&&m.fighters[0].hit>0);
  resetFighter(hero);
  assert(!u.fore[0].userData.closed.visible);assert(u.fore[0].userData.open.visible);
  assert(u.body.position.length()===0);assert.equal(u.spine.rotation.z,0);
  assert(!u.head.getObjectByName('Bibir').visible)
});
test('Mundur sebelum kaki sampai membuat serangan luput. Tombol selama jeda tetap dibaca',()=>{
  const m=make('Silat',1.35);beginStrike(m,0,'kick');
  assert.deepEqual(drive(m,60,.8,{},{x:1}).map(e=>e.sample),['swish']);assert.equal(m.hp[1],100);
  m.freeze=.034;stepDuel(m,1/60,[{kind:'punch',tap:true},{}]);drive(m,60,.08);
  assert.equal(m.fighters[0].strike.kind,'punch')
});
test('Raka bergerak, meninju dan menendang. Akhir pertandingan hanya memberi jeda singkat',()=>{
  const m=make('Silat',2.08,false);const sounds=drive(m,30,4);
  assert(sounds.some(e=>e.sample==='punch'&&e.who===1));assert(sounds.some(e=>e.sample==='kick'&&e.who===1));
  assert(m.hp[0]<100);m.time=.01;
  stepDuel(m,.05,[{},null]);assert(m.finished&&!beginStrike(m,1));
  let done;for(let i=0;i<8&&!done;i++)done=stepDuel(m,.1,[{},null]);assert.equal(done,'done')
});
test('Kamera selalu mencakup kedua pemain, opsi gerak terbatas mematikan getaran',()=>{
  for(const aspect of [1,16/9,20/9]){
    const m=make('Karate',2.05),c=new PerspectiveCamera(48,aspect,.065,200);
    for(let j=0;j<3;j++){
      m.models[0].position.x=25-(j+1);m.models[1].position.x=25+(j+1);m.framed=false;
      duelCamera(m,c,.03,true);const q=c.quaternion.clone();m.shake=1;duelCamera(m,c,.03,true);
      assert(q.angleTo(c.quaternion)<.00001);
      for(const u of m.models)for(const y of [.01,1.77]){
        const p=u.position.clone().add(new Vector3(0,y,0)).project(c);
        assert(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z<1)
      }
    }
  }
});
test('Suara Web Audio bekerja tanpa pengatur stereo, dapat diheningkan dan dipulihkan',()=>{
  const records=[];let stopped=0,resumed=0;
  const node=()=>({connect(){},disconnect(){}});
  class Ctx{
    state='suspended';destination=node();currentTime=0;
    async resume(){this.state='running';resumed++}
    createGain(){return {...node(),gain:{}}}
    createBuffer(n,len,hz){assert.equal(hz,24000);const data=new Float32Array(len);return {getChannelData:()=>data}}
    createBufferSource(){return {...node(),playbackRate:{},stop(){stopped++},start(){records.push(this.buffer)}}}
  }
  globalThis.window={AudioContext:Ctx};
  try{
    const g={sound:true};unlockArena(g);assert.equal(resumed,1);
    for(const sample of ['swish','guard','punch','kick']){
      soundArena(g,{sample,pitch:1,volume:.85,pan:.1});
      const x=records.at(-1).getChannelData(0);assert(x.length>2000&&x.some(f=>Math.abs(f)>.25))
    }
    assert.equal(new Set(records).size,4);g.sound=false;quietArena(g);soundArena(g,{sample:'guard'});
    assert.equal(stopped,4);assert.equal(records.length,4);assert.equal(g.effects.voices.size,0);
    g.sound=true;soundArena(g,{sample:'kick',pitch:1,volume:.7,pan:0});assert.equal(records.length,5)
  }finally{delete globalThis.window}
});
test('Dua puluh empat lampu di trotoar mengarah ke jalan. Seluruh 60 bentang kabel mencapai isolator',()=>{
  const {rows,flags}=roadside();assert.equal(flags.length,5);assert.equal(rows.flat().length,24);
  let wires=0;
  for(const row of rows)for(let k=0;k<row.length;k++){
    const p=row[k];assert.equal(ground(p.x,p.z),.158);assert.equal(ground(p.x+p.dx*1.45,p.z+p.dz*1.45),.055);
    if(!k)continue;
    for(let n=0;n<3;n++){
      const a=row[k-1].pins[n],b=p.pins[n];const v=wirePoint(a,b,.5);
      assert.deepEqual(wirePoint(a,b,0),a);assert.deepEqual(wirePoint(a,b,1),b);assert(v[1]>5.12&&v[1]<a[1]);wires++
    }
  }
  assert.equal(wires,60)
});
