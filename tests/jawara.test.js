import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,normalize,saveProfile,loadProfile} from '../src/data.js';
import {JAWARA,opponents,cleanWins,wonCity,unlocked,titleOf,awardWin,suggested,challengePlan} from '../src/jawara.js';
import {makeChampion,nearbyJawara,updateChampions} from '../src/pesilat.js';
import {makeCharacter,releaseRig} from '../src/character.js';
import {makeWorld} from '../src/world.js';
import {walkable} from '../src/streets.js';
import {newDuel,stepDuel} from '../src/duel.js';
import {signature} from '../src/roster.js';

globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const code=a=>a.kind==='punch'?'J':({front:'D',round:'S',low:'R',side:'M'})[a.variant];

test('Setiap wilayah memiliki tiga penantang dan satu bos dengan gerakan pembuka yang khas',()=>{
  assert.deepEqual([0,1].map(city=>opponents(city).map(c=>c.stars)),[[1,2,3,4],[1,2,3,4]]);
  for(const field of ['name','id','spot','skill','plan','alias'])assert.equal(new Set(JAWARA.map(c=>c[field])).size,8);
  assert.equal(new Set(JAWARA.map(c=>c.sets[0])).size,8);
  for(const c of JAWARA){
    const demo=signature(c);
    assert.equal(demo.moves.map(s=>code(s.action)).join(''),c.sets[0]);
    let end=0;
    for(const s of demo.moves){
      assert(s.at>end);assert(s.action.peak>0 && s.action.peak<s.action.duration);
      end=s.at+s.action.duration
    }
    assert(demo.duration>end);
    assert.equal(!!c.boss,c.stars===4);
    for(const str of [...c.sets,...(c.last||[])])assert.match(str,/^[JDSRM]+$/)
  }
});

test('Data lama tetap utuh dan progres ganda atau gelar tanpa syarat dibuang',()=>{
  const old=initialProfile('Rangga',{cash:13200,shirt:'brick',inventory:['teal','navy','cream','brick'],wins:11,xp:290,position:[6,-9]});
  delete old.jawara;
  assert.deepEqual(normalize(old),{...old,jawara:[]});
  assert.deepEqual(cleanWins(['emon','ranu','ocid','ocid','gading','asing']),['ocid','emon']);
  assert.deepEqual(cleanWins('jalu'),[]);
  const saved=new Map();
  globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
  assert(saveProfile({...old,jawara:['gading','bayu','bimo','emon']}));
  const restored=loadProfile();
  assert.equal(titleOf(restored),'Jawara Bekasi');
  assert.deepEqual(restored,{...old,jawara:['bimo','emon','bayu','gading']})
});

test('Syarat bos terpisah, hadiah penuh hanya sekali, gelar akhir sama untuk kedua urutan kota',()=>{
  for(const path of [[1,0],[0,1]]){
    const p=initialProfile();
    assert.equal(titleOf(p),'Penantang');
    let total=0,xp=0;
    for(const [k,city] of path.entries()){
      const group=opponents(city),boss=group[3];
      for(const n of [1,0,2]){
        assert.equal(awardWin(p,boss),null);
        assert(!unlocked(p,boss));assert(!suggested(p,city).boss);
        const a=awardWin(p,group[n]);
        assert(a.first);total+=a.cash;xp+=a.xp
      }
      assert.equal(wonCity(p,city),3);assert.equal(suggested(p,city),boss);
      assert(unlocked(p,boss));
      const b=awardWin(p,boss);total+=b.cash;xp+=b.xp;
      assert.deepEqual(b,{first:true,cash:5000,xp:140});
      assert.deepEqual(awardWin(p,boss),{first:false,cash:1400,xp:40});
      assert.equal(p.jawara.length,(k+1)*4);
      assert.equal(titleOf(p),k?'Jawara Dua Kota':city?'Jawara Bekasi':'Jawara Karawang')
    }
    assert.equal(total,25400);assert.equal(xp,730);
    assert.deepEqual(cleanWins(p.jawara),JAWARA.map(c=>c.id))
  }
});

test('Delapan tujuan bisa didekati, terpisah dari bangunan, dan model dilepas saat jauh',()=>{
  const world=makeWorld(),all=world.challengers,profile=initialProfile();
  for(const c of JAWARA){
    const p={x:c.x,z:c.z+1.76};
    assert(walkable(world,p.x,p.z),c.id);
    assert(!world.coll.some(b=>b.rival!==c.id&&Math.abs(c.x-b.x)<b.w+.31&&Math.abs(c.z-b.z)<b.d+.31),c.id);
    const r=nearbyJawara(world,p);assert.equal(r.id,c.id);
    updateChampions(world.scene,all,p,.05,profile);
    assert(r.model.visible);assert(r.model.getObjectByName('Balutan tangan'));
    assert.equal(!!r.model.getObjectByName('Sabuk jawara'),!!c.boss);
    assert.equal(!!r.model.getObjectByName('Ikat kepala'),!!c.band);
    assert.equal(!!r.model.getObjectByName('Sarung tinju terbuka'),c.style==='Boxing'||c.second==='Boxing');
    updateChampions(world.scene,all,null,.05,profile);assert(!r.model.visible)
  }
  updateChampions(world.scene,all,{x:-40,z:43},.05,profile);
  assert(all.every(r=>!r.model))
});

test('AI tiap lawan bergerak, membuka dengan jurus di kartu, dan memberi dampak saat kontak',()=>{
  const hero=makeCharacter({});
  for(const c of JAWARA){
    const rival=makeChampion(c),m=newDuel(hero,rival,'Silat',false,[],c);
    const contacts=[],seen=new Set();let combo='';
    for(let i=0;i<95;i++){
      stepDuel(m,.05,[{},{}],1,e=>contacts.push(e.sample));
      const a=m.fighters[1].strike;
      if(a&&!seen.has(a.id)){combo+=code(a);seen.add(a.id)}
    }
    assert(combo.startsWith(c.sets[0]),c.name+' '+combo);
    assert(m.hp[0]<100&&m.hp[1]===100,c.name);
    assert(contacts.includes('swish')&&contacts.some(s=>s==='kick'||s==='punch'),c.name);
    releaseRig(rival)
  }
  releaseRig(hero)
});

test('Pada 50 HP hanya bos yang berganti aliran. Tidak ada pemulihan HP atau pergantian kedua',()=>{
  const hero=makeCharacter({}),rival=makeCharacter({});
  for(const c of JAWARA){
    const m=newDuel(hero,rival,'Silat',false,[],c);
    for(const hp of [51,50,43,21]){
      m.hp[1]=hp;stepDuel(m,.04,[{},{}]);
      const late=c.boss&&hp<=50;
      assert.equal(m.hp[1],hp);assert.equal(m.brain.phase,late?2:1);
      assert.equal(m.fighters[1].style,late?c.second:c.style)
    }
  }
  assert(!newDuel(hero,rival,'Silat',true,[],JAWARA[3]).champion);
  assert(!newDuel(hero,rival,'Silat',false).champion);
  releaseRig(hero);releaseRig(rival)
});

test('Jawara senior menunggu waktu reaksi dan mengenali pengulangan serangan yang terlihat',()=>{
  const hero=makeCharacter({}),rival=makeCharacter({}),c=JAWARA[6];
  const m=newDuel(hero,rival,'Silat',false,[],c);
  for(let id=1;id<=3;id++){
    m.clock=id;m.aiWait=.5;
    const a=m.fighters[0].strike={kind:'kick',peak:.215,age:0,id};
    challengePlan(m,1,.01);
    assert.equal(m.brain.reads,id-1);
    a.age=c.react+.001;challengePlan(m,1,.01);challengePlan(m,1,.01);
    assert.equal(m.brain.reads,id)
  }
  assert.equal(m.brain.repeat,2);
  assert(m.brain.reply);
  releaseRig(hero);releaseRig(rival)
});
