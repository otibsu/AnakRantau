import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../vendor/three.module.min.js';
import {BOSBAMBU as boss,ALL_RIVALS,JAWARA,unlocked,titleOf,cleanWins,awardWin,challengePlan,prize} from '../src/jawara.js';
import {makeChampion,nearbyJawara} from '../src/pesilat.js';
import {initialProfile,normalize,packLook,unpackLook} from '../src/data.js';
import {makeWorld} from '../src/world.js';
import {walkable} from '../src/streets.js';
import {makeCharacter,animateCharacter,releaseRig} from '../src/character.js';
import {createResidents,makeNeighbor,poseNeighbor} from '../src/warga.js';
import {playBall} from '../src/locomotion.js';
import {newDuel,stepDuel} from '../src/duel.js';
import {signature} from '../src/roster.js';

const old=JAWARA.map(c=>c.id);
const canvas=()=>({getContext:()=>({fillRect(){},fillText(){},clearRect(){},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})})});
globalThis.document={createElement:canvas};
function bones(model){
  model.updateMatrixWorld(true);
  const u=model.userData;
  for(const j of [...u.legs,...u.shins,...u.arms,...u.fore,...u.feet,u.head,u.spine]){
    assert(j.matrixWorld.elements.every(Number.isFinite),model.name+' '+j.name);
    assert(Math.abs(j.quaternion.length()-1)<.00001)
  }
  for(const s of u.shins)assert(Math.abs(s.position.y+.421)<1e-6);
  for(const f of u.feet)assert(Math.abs(f.position.y+.397)<1e-6)
}
test('Sembilan kemenangan unik, gelar dan bonus bertahan setelah normalisasi',()=>{
  assert.equal(ALL_RIVALS.length,9);
  assert.deepEqual(cleanWins(['bosbambu','ranu','gading','ranu']),[]);
  for(const skip of old){
    const p=initialProfile('Raka',{jawara:old.filter(id=>id!==skip)});
    assert(!unlocked(p,boss));assert.equal(awardWin(p,boss),null)
  }
  const p=normalize(initialProfile('Budi',{jawara:old,cash:73500,xp:202,inventory:['teal','brick'],shirt:'brick'}));
  assert.equal(titleOf(p),'Jawara Dua Kota');assert(unlocked(p,boss));
  assert.deepEqual(awardWin(p,boss),{first:true,cash:10000,xp:250});
  assert.deepEqual(awardWin(p,boss),{first:false,cash:2000,xp:55});
  assert.equal(titleOf(normalize(p)),'Legenda Rantau');assert.deepEqual(normalize(p),p);
  assert(JAWARA.every(c=>boss.stars>c.stars&&boss.speed>c.speed&&boss.react<c.react&&boss.defend>c.defend));
  assert(JAWARA.every(c=>prize(null,boss).cash>prize(null,c).cash))
});
test('Titik Temui di Pelataran Bambu dapat diakses dan bebas tabrakan',()=>{
  const w=makeWorld(),p={x:boss.x,z:boss.z+1.76};
  assert.equal(w.challengers.length,9);
  assert(walkable(w,p.x,p.z));assert.equal(nearbyJawara(w,p)?.def,boss);
  assert(!w.coll.some(b=>b.rival!==boss.id&&Math.abs(b.x-boss.x)<b.w+.35&&Math.abs(b.z-boss.z)<b.d+.35));
  assert.equal(w.coll.filter(b=>b.bamboo).length,2);
  w.update(.04,p);const rival=w.challengers.find(c=>c.def===boss);
  assert(rival.model.visible);w.update(.04,{x:-20,z:-20});assert(!rival.model)
});
test('Model memakai wajah, jenggot, kaus, celana, dua sepatu dan jam tangan kiri',()=>{
  for(const detail of [true,false]){
    const actor=makeChampion(boss,detail),u=actor.userData;
    assert(u.head.getObjectByName('Kacamata hitam'));assert(u.head.getObjectByName('Jenggot tengah'));
    assert(u.fore[1].getObjectByName('Jam tangan kiri'));assert(!u.fore[0].getObjectByName('Jam tangan kiri'));
    assert(u.spine.getObjectByName('Kaus oversize BosBambu'));
    assert(!u.spine.getObjectByName('Badan kaus'));
    for(let i=0;i<2;i++){
      assert(u.legs[i].getObjectByName('Celana longgar'));
      assert(u.feet[i].getObjectByName('Sol tebal'))
    }
    actor.traverse(o=>{
      if(!o.isMesh)return;
      for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name)
    });releaseRig(actor)
  }
});
test('Tahap ketiga dibuka di 32 HP saat ayunan sebelumnya selesai, tanpa isi ulang',()=>{
  const a=makeCharacter(),b=makeChampion(boss);
  const m=newDuel(a,b,'Silat',false,[{},boss.look],boss);
  const check=(hp,phase,style)=>{
    m.hp[1]=hp;challengePlan(m,1.23,1/60);
    assert.equal(m.brain.phase,phase);assert.equal(m.fighters[1].style,style);
    assert.equal(m.style[1],style);assert.equal(m.hp[1],hp)
  };
  check(69,1,'Silat');check(68,2,'Karate');check(33,2,'Karate');
  m.fighters[1].strike=signature(boss).moves[1].action;check(32,2,'Karate');
  m.fighters[1].strike=null;check(32,3,'Boxing');check(10,3,'Boxing');
  assert(!newDuel(a,b,'Karate',true,[],boss).champion);
  releaseRig(a);releaseRig(b)
});
test('Pertarungan penuh menjalankan ketiga aliran, benturan, pertahanan dan akhir ronde',()=>{
  const a=makeCharacter(),b=makeChampion(boss);
  const m=newDuel(a,b,'Silat',false,[{},boss.look],boss);
  const styles=new Set(),audio=new Set();
  for(let n=0;n<24*60;n++){
    const t=n/24,d=a.position.distanceTo(b.position),s=m.fighters[1].strike;
    const cmd={x:d>1.18?.93:0,z:0,kind:t<1.65?null:t%1.8<.75?'kick':'punch',guard:!!(s&&!s.resolved&&s.age>.094&&t>1.35&&t<8)};
    if(t>4.58&&t<4.65){cmd.dodge=true;cmd.kind=null;cmd.x=-.6}
    if(stepDuel(m,1/24,[cmd,{}],1.6,e=>audio.add(e.sample))==='done')break;
    styles.add(m.style[1]);bones(a);bones(b)
  }
  assert.deepEqual([...styles],['Silat','Karate','Boxing']);assert(m.finished);
  assert(audio.has('punch')&&audio.has('kick')&&audio.has('guard'));
  releaseRig(a);releaseRig(b)
});
test('Tumpuan tidak bergeser saat melangkah lurus. Lari memiliki fase melayang dan pulih ke sikap netral',()=>{
  const p=initialProfile('Hero',{body:1.17,shirt:'brick'});
  for(const actor of [makeCharacter(p),makeCharacter({...p,...unpackLook(packLook(p))}),makeChampion(boss)]){
    for(const speed of [1.1,2.45,5.65]){
      let planted=0,flying=0,last=[];
      for(let frame=0;frame<167;frame++){
        actor.position.z+=speed/60;animateCharacter(actor,1/60,{move:Math.min(1.3,speed/2.45)});
        bones(actor);const u=actor.userData;
        if(frame<68)continue;
        if(!u.gait.feet.some(f=>f.contact))flying++;
        for(let i=0;i<2;i++){
          const foot=u.feet[i],q=u.gait.feet[i],pos=foot.getWorldPosition(new T.Vector3());
          if(q.contact&&last[i]){
            assert(Math.hypot(pos.x-last[i].x,pos.z-last[i].z)<.0025);
            planted++
          }
          for(const z of [-.077,.175])assert(foot.localToWorld(new T.Vector3(0,-.03,z)).y>-.004);
          last[i]=q.contact?pos:null
        }
      }
      assert(planted>20);assert.equal(flying>0,speed>4);
      actor.position.set(-35,0,25);animateCharacter(actor,.05,{});bones(actor);
      assert.equal(actor.userData.gait.weight,0)
    }
    releaseRig(actor)
  }
});
test('Semua 50 warga mempunyai pose jalan dan melakukan kegiatan setelah berhenti',()=>{
  const roles=new Set();
  for(const n of createResidents()){
    roles.add(n.role);const actor=n.model=makeNeighbor(n.index);n.distance=1.6;
    for(let i=0;i<42;i++){
      n.time+=.05;n.pace=i<12?.64:0;if(n.pace)actor.position.z+=.066;
      if(i===12){n.wait=3;n.started=n.time;n.social=n.role==='chat'}
      if(i===34){n.speaking=true;n.wave=2.22;n.attention=-.49}
      poseNeighbor(n,.05);bones(actor);
      if(i===10)assert(actor.userData.gait.weight>.85)
    }
    assert(actor.userData.gaze<-.37);releaseRig(actor)
  }
  assert.equal(roles.size,9)
});
test('Pemain futsal menapak, mengoper, merebut, dan kembali ke sikap istirahat',()=>{
  for(let i=0;i<6;i++){
    const actor=makeCharacter({kit:i%2+1});
    for(let f=0;f<36;f++){
      animateCharacter(actor,1/60,{});
      playBall(actor.userData,Math.max(0,.32-f/60),f>20?.24-(f-20)/60:0,i>=4);
      bones(actor);
      if(f===7)assert(actor.userData.feet[1].getWorldPosition(new T.Vector3()).z>.42)
    }
    releaseRig(actor)
  }
});

// Jalankan dua skrip persis dari HTML terbitan dengan elemen uji ringan.
// Hanya ID nyata dari halaman boleh dipakai. Tidak menghubungi Firebase.
function simulateBundle(saved,phone=false){
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const byId=new Map(),storage=new Map(),key='anak-rantau.profile.v1';
  if(saved)storage.set(key,JSON.stringify(saved));
  class El {
    constructor(){
      this.classList={add(){},remove(){},toggle(){},contains:()=>false};this.style={setProperty(){}};
      this.dataset={};this.children=[];this.events={};this.value='';
      this.clientWidth=phone?344:577;this.clientHeight=phone?260:504
    }
    addEventListener(n,fn){this.events[n]=fn}
    setAttribute(n,v){this[n]=v}
    replaceChildren(...args){this.children=args}
    prepend(...args){this.children.unshift(...args)}
    append(...args){this.children.push(...args)}
    appendChild(el){this.children.push(el);return el}
    closest(){return this}
    querySelector(){return new El()}
    querySelectorAll(){return []}
    getContext(kind){return kind==='2d'?canvas().getContext():null}
    focus(){}
  }
  for(const [,id] of html.matchAll(/\bid="([\w-]+)"/g))byId.set(id,new El());
  const get=id=>byId.get(id)||null;
  const document=Object.assign(new El(),{documentElement:new El(),baseURI:'file:///ar/index.html',head:new El(),createElement:()=>new El(),createTextNode:v=>v,getElementById:get});
  const window=Object.assign(new El(),{innerWidth:phone?760:1280,innerHeight:phone?360:720});
  const ctx={document,window,console,AbortController,AbortSignal,Blob,atob,btoa,self:window,location:{protocol:'file:'},performance,URL,TextEncoder,TextDecoder,
    navigator:{maxTouchPoints:phone?5:0},CSS:{supports:()=>true},screen:{orientation:{}},
    matchMedia:q=>({matches:q.includes(phone?'coarse':'hover')}),ResizeObserver:class{observe(){}disconnect(){}},
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},clearTimeout(){},setTimeout:()=>0,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
  for(const tag of ['ar-loader','ar-game']){
    const js=html.split('<script id="'+tag+'">')[1].split('</script>')[0];
    runInNewContext(js,ctx,{filename:tag+'.js'});
    window.__arReport=e=>{throw e}
  }
  const g=window.__AR_GAME__;
  assert(g);assert.equal(g.mode,'start');assert.equal(get('coverJawara').disabled,false);
  // Uji kamera dan sendi tetap berjalan tanpa keluaran video.
  g.renderer.render=()=>{};g.renderer.setSize=()=>{};g.sound=false;
  const click=id=>{const el=get(id);assert(el,id);assert(!el.disabled,id);el.onclick()};
  return {g,get,click,stored:()=>storage.get(key)}
}

test('Latihan bebas dari halaman awal bisa dimulai tanpa profil dan hasilnya tidak disimpan',()=>{
  for(const p of [null,initialProfile('Sari',{cash:38000,xp:209,jawara:['jalu'],wins:12})]){
    const {g,get,click,stored}=simulateBundle(p,!p),before=stored();
    click('coverJawara');assert.equal(g.mode,'roster');click('jFinal');
    assert.equal(get('jName').textContent,'BosBambu');assert.equal(get('jEnter').textContent,'Latihan');
    click('jInspect');g.roster.update(.05);assert(g.roster.turn>0);
    click('jDemo');assert(g.roster.replay);assert.equal(g.roster.turn,null);
    for(let k=0;k<65;k++)g.roster.update(.05);
    assert(!g.roster.replay);click('jGo');
    assert.equal(g.mode,'fight');assert(g.trial);assert.equal(g.match.champion.id,boss.id);
    g.match.hp[1]=0;g.endMatch(true);
    assert.equal(g.mode,'start');assert.equal(stored(),before);
    assert.equal(JSON.stringify(g.profile),JSON.stringify(p))
  }
});
test('Mode cerita menolak duel dini dan memberi hadiah pada kemenangan kesembilan',()=>{
  const profile=initialProfile('Agus',{cash:38000,xp:209,wins:12});
  const {g,get,click,stored}=simulateBundle(profile);
  g.enterWorld();g.roster.open('bosbambu');
  assert(get('jGo').disabled);g.roster.go();assert.equal(g.mode,'roster');
  click('jMeet');assert.equal(g.mode,'world');g.startFight(false,g.world.challengers.at(-1).def);
  assert.equal(g.mode,'world');g.profile.jawara=old.slice();
  g.roster.open('bosbambu');click('jGo');assert.equal(g.mode,'fight');assert(!g.trial);
  g.match.hp[1]=0;g.endMatch(true);assert.equal(g.mode,'world');
  const save=JSON.parse(stored());
  assert.equal(save.cash,48000);assert.equal(save.xp,459);assert.equal(save.wins,13);
  assert.equal(titleOf(save),'Legenda Rantau');assert.equal(save.jawara.length,9);
  assert.equal(get('modalTitle').textContent,'Legenda Rantau')
});

test('Kaki kiri dan kanan mengambil tinggi jalan dan trotoar secara terpisah',()=>{
  const actor=makeCharacter();actor.position.set(3.23,.158,8);
  for(let f=0;f<25;f++)animateCharacter(actor,1/60,{terrain:true});
  const feet=actor.userData.feet.map(o=>o.getWorldPosition(new T.Vector3()));
  assert(Math.abs(feet[0].y-.055-.032)<.008);assert(Math.abs(feet[1].y-.158-.032)<.008);
  releaseRig(actor)
});

test('Kartu panco tidak membuat simpanan atau memberi hadiah dan bisa diulang',()=>{
  for(const p of [null,initialProfile('Dewi',{cash:41600,xp:302,panco:7})]){
    const {g,get,click,stored}=simulateBundle(p,!p),before=stored(),original=g.profile;
    click('quickPanco');
    assert.equal(g.mode,'panco');assert.equal(g.trial.kind,'panco');
    assert.equal(g._world,undefined);assert.equal(get('pancoBack').textContent,'Halaman awal');
    g.pancoTap(0);g.match.value=100;g.pancoUpdate(.016);
    assert.equal(g.match.winner,0);
    assert.equal(g.profile.panco,p?.panco||0);assert.equal(g.profile.cash,p?.cash||2500);
    assert.doesNotMatch(get('pancoHint').textContent,/Rp|EXP/);
    g.save();assert.equal(stored(),before);
    click('pancoAgain');assert.equal(g.match.phase,'ready');
    click('pancoExit');assert.equal(g.mode,'start');assert.equal(g.trial,null);
    assert.equal(g.profile,original);assert.equal(stored(),before);
    click('quickPanco');g.pancoTap(0);g.match.time=.001;g.pancoUpdate(.015);
    click('pancoBack');assert.equal(g.mode,'start');assert.equal(stored(),before)
  }
});

test('Latihan balap membersihkan sepeda, lawan dan penanda saat finis atau batal',()=>{
  for(const p of [null,initialProfile('Dika',{xp:315,cash:6500,races:2,position:[10,7]})]){
    const {g,get,click,stored}=simulateBundle(p,!!p),before=stored(),original=g.profile;
    g.input.orbit=.74;click('quickRace');assert.equal(g.mode,'race');
    assert.equal(g.match.bots.length,3);assert(g.world.checkpoint.visible);
    assert.notEqual(g.profile,original);
    const bikes=[g.player,...g.match.bots.map(b=>b.model)];
    g.profile.position[0]=100;g.save();assert.equal(stored(),before);
    g.endMatch(true,false,'Finis pertama',1);
    assert.equal(g.mode,'start');assert.equal(g.trial,null);assert.equal(g.profile,original);
    assert(!g.world.checkpoint.visible);assert(bikes.every(r=>!r.parent));
    assert.equal(g.input.orbit,.74);assert.equal(stored(),before);
    assert.equal(get('modalTitle').textContent,'Latihan balap selesai');
    get('modalBody').children[1].events.click();
    assert.equal(g.mode,'race');assert(!g.ui.open);assert.equal(g.match.next,1);
    g.endMatch(false,true);
    assert(!g.ui.open);assert.equal(g.mode,'start');assert(!g.world.checkpoint.visible);
    assert.equal(stored(),before);assert.equal(JSON.stringify(g.profile),JSON.stringify(p))
  }
});

test('Nama pada layar awal langsung membuka BosBambu dan pilihan wilayah tetap tersedia',()=>{
  const {g,get,click}=simulateBundle(null);
  click('coverJawara');assert.equal(g.roster.current.id,'bosbambu');
  click('jKarawang');assert.equal(g.roster.current.city,0);
  click('jBekasi');assert.equal(g.roster.current.city,1);
  click('jFinal');assert.equal(get('jName').textContent,'BosBambu');
  click('jBack');assert.equal(g.mode,'start');assert.equal(g.profile,null)
});
test('Kampung Bambu menjaga posisi, uang, EXP dan menyimpan rekor di kedua kota',()=>{
  const {g,get,stored}=simulateBundle({name:'Raka',xp:710,cash:50100,position:[8,11]},true);
  g.enterWorld();
  for(const id of ['bambuTimur','bambuBarat']){
    g.travel(id);g.worldMove(.016);g.interact();
    assert(g.ui.open);assert.equal(g.near.id,id);
    const back=get('modal');
    back.onclick({target:back});assert(g.ui.open);
    const start=g.player.position.clone();
    get('modalBody').children[1].events.click();
    assert.equal(g.mode,'bambu');
    const f=g.festival;
    for(let i=0;i<24;i++){f.press(i%2);f.update(.21);f.update(.21)}
    assert(f.play.done&&f.play.won&&g.ui.open);
    f.leave();assert.equal(g.mode,'world');assert(start.equals(g.player.position));
    const saved=JSON.parse(stored());
    assert(saved.bambu.egrang>0);assert.equal(saved.cash,50100);assert.equal(saved.xp,710);
    assert(!g.player.children.some(o=>o.name.startsWith('Peralatan')))
  }
  g.festival.list();const back=get('modal');
  back.onpointerdown({target:back});back.onclick({target:back});assert(!g.ui.open)
});
