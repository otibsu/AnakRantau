import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../vendor/three.module.min.js';
import {makeCharacter} from '../src/character.js';
import {initialProfile,normalize} from '../src/data.js';
import {KICKS,kickChoice,moveInfo,newDuel,stepDuel,beginStrike} from '../src/duel.js';
import {impactPoint} from '../src/fight-pose.js';
import {SNACKS,SHIRTS,order,quote,settle,PAY_AT,orderSounds} from '../src/market.js';
import {makeStall,selectProduct,stallPose,changeShirt,closeStall} from '../src/market-scene.js';
import {shopClips} from '../src/market-sounds.js';
const pair=[makeCharacter(initialProfile('Nana')),makeCharacter(initialProfile('Dani',{body:1.14,face:2}))];
test('Tendangan sesuai arah relatif pada kedua sisi layar dan toleran terhadap joystick yang belum netral',()=>{
  for(const i of [0,1]){
    const ahead=i?-1:1;
    assert.deepEqual([{x:ahead},{z:-1},{z:1},{x:-ahead},{x:.17,z:-.24}].map(d=>kickChoice(d,i)),[0,1,2,3,null])
  }
});
test('Tahan tombol tanpa arah mengeluarkan empat variasi dalam urutan yang sama',()=>{
  for(const i of [0,1]){
    const m=newDuel(...pair,'Silat',true);const seen=[];
    for(let j=0;j<120;j++){
      const c=[{},{}];c[i].kind='kick';stepDuel(m,1/60,c);
      const a=m.fighters[i].strike;if(a&&seen.at(-1)!==a.variant)seen.push(a.variant)
    }
    assert.deepEqual(seen.slice(0,5),['front','round','low','side','front'])
  }
});
for(const style of ['Silat','Karate','Boxing']){
  test(style+' · tiap tendangan memberi satu dampak pada puncak gerak, jeda singkat dan jangkauan terbatas',()=>{
    const contacts=[];
    for(const [n,k] of KICKS.entries()){
      const a=moveInfo(style,'kick',0,n);assert(a.peak>=.128&&a.peak<.224);assert(a.duration<.51);
      for(const mode of ['hit','guard','miss']){
        const m=newDuel(...pair,style,true);
        m.models[1].position.x=m.models[0].position.x+(mode==='miss'?1.88:1.105);
        assert(beginStrike(m,0,'kick',n));const atk=m.fighters[0].strike;
        assert.equal(atk.variant,k.id);assert.equal(atk.limb,n%2);
        const fx=[];let contact=false;
        for(let j=0;j<50;j++){
          stepDuel(m,1/60,[{},{guard:mode==='guard'}],1,e=>{fx.push(e.sample);if(e.sample!=='swish')assert(Math.abs(e.at-a.peak)<.00001)});
          if(!atk.resolved)assert.equal(m.hp[1],100);
          else if(!contact){
            contact=true;
            // Saat meleset, simulasi meneruskan sisa frame tanpa jeda dampak.
            assert(atk.age>=a.peak-.00001&&atk.age<=a.peak+(mode==='miss'?1/60:.00001),mode+' '+k.id+' '+atk.age);
            if(mode==='hit')contacts.push(impactPoint(pair[0],atk))
          }
        }
        assert.equal(m.fighters[0].strike,null);
        assert.deepEqual(fx,mode==='miss'?['swish']:['swish',mode==='hit'?'kick':'guard']);
        if(mode==='hit')assert(m.hp[1]<94);else if(mode==='guard')assert(m.hp[1]>=96&&m.hp[1]<100);else assert.equal(m.hp[1],100)
      }
    }
    assert(contacts[2].y<contacts[0].y-.23);assert(contacts[1].y>contacts[2].y+.31)
  })
}
test('Kedai · transaksi tunggal saat uang berpindah tangan, dapat dibatalkan sebelum dibayar',()=>{
  for(const item of SNACKS){
    const p=initialProfile(),tx=order(p,item);let count=0;
    const write=v=>{count++;assert.deepEqual(normalize(v),v);return true};
    assert.equal(settle(tx,p,PAY_AT-.0001,write),false);assert.equal(p.cash,2500);assert.equal(count,0);
    for(let i=0;i<9;i++)assert(settle(tx,p,PAY_AT+i*.1,write));
    assert.equal(p.cash,2500-item.price);assert.equal(p.xp,item.xp);assert.equal(count,1);
    const cancelled=order(initialProfile(),item);cancelled.cancelled=true;
    assert(!settle(cancelled,cancelled.buyer,2,write));assert.equal(count,1)
  }
});
test('Batal tanpa memotong uang jika penyimpanan gagal, profil berubah, atau saldo menyusut',()=>{
  for(const reason of ['storage','replacement','cash']){
    const orig=initialProfile(),tx=order(orig,SNACKS[1]);
    const p=reason==='replacement'?initialProfile('adi'):orig;
    if(reason==='cash')p.cash=130;
    const old=JSON.stringify(p);let writes=0;
    assert(!settle(tx,p,1.2,()=>{writes++;return false}));assert.equal(writes,reason==='storage'?1:0);
    assert(tx.cancelled);assert.equal(JSON.stringify(p),old);assert(!settle(tx,p,2,()=>true))
  }
});
test('Pasar · saldo pas, penambahan inventaris satu kali, lalu bebas memakai kaus yang sudah dibeli',()=>{
  const item=SHIRTS[0],p=initialProfile();
  assert(quote(p,item).short>0);assert(!order(p,item));p.cash=item.price;
  const tx=order(p,item);assert(settle(tx,p,PAY_AT,()=>true));assert.equal(p.cash,0);
  assert.equal(p.shirt,item.id);assert(!order(p,item));p.shirt='teal';
  assert(settle(order(p,item),p,1.4,()=>true));assert.equal(p.inventory.filter(id=>id===item.id).length,1);
  assert.equal(p.cash,0);assert.equal(normalize(p).shirt,item.id)
});
for(const [face,body,cut] of [[0,.85,2],[1,1,1],[2,1.2,0]]){
  test('Anatomi · pergelangan tetap menyatu, cangkir dan roti mencapai bibir pada model '+face,()=>{
    const p=initialProfile('Ara',{face,body,cut,beard:face,jaw:100*(face-1),mouth:100*(1-face)});
    const m=makeStall(p,SNACKS[0],face===1);
    for(const item of [...SNACKS,SHIRTS[0]]){
      selectProduct(m,item);
      for(const t of [0,.29,.68,1.15,1.5,1.74,2.12,2.21,2.66,3.04,3.2,3.35,3.6,4.03,4.29,4.77]){
        stallPose(m,t,t,face===1?1.33:2.78);
        for(const a of m.actors)for(const [k,h] of a.hands.entries()){
          const point=a.u.fore[k].localToWorld(new Vector3(0,-.242,0));
          assert(point.distanceTo(h.target)<.00002);
          assert(h.extension<1.02);assert.equal(h.fingers.length,5);assert(h.fingers.every(x=>x.length===3))
        }
        assert.equal(m.money.visible,t===1.15||t===1.5||t===1.74||t===.68||t===.29);
        assert(m.camera.projectionMatrix.elements.every(Number.isFinite));
        if(item.kind!=='shirt'&&t>=3.04&&t<=3.35){
          const lipMesh=m.actors[0].u.head.getObjectByName('Bibir');
          const pos=lipMesh.localToWorld(new Vector3(0,-.0009,lipMesh.geometry.boundingBox.max.z));
          const rim=m.goods.root.localToWorld(item.kind==='drink'?new Vector3(-.041,.05,0):new Vector3(-.07,0,0));
          assert(rim.distanceTo(pos)<.00001)
        }
        if(item.kind==='bread')assert.equal(m.goods.bite.visible,t<3.216);
        if(item.kind==='drink'&&t>4)assert(m.goods.liquid.position.y<.023);
        if(item.kind==='shirt')assert.equal(m.goods.root.visible,t<3.15)
      }
    }
    const old=m.actors[0];p.shirt=SHIRTS[0].id;changeShirt(m,p);
    assert.equal(old.root.parent,null);assert(m.actors[0].look.shirt===p.shirt);
    stallPose(m,1.41,1.41,2,false,true);assert(!m.money.visible);
    let disposed=false;m.goods.root.children[0].geometry.addEventListener('dispose',()=>disposed=true);
    closeStall(m);assert(disposed)
  })
}
test('Bunyi terikat pada tindakan dan pemakaian kaus milik sendiri melewati pembayaran',()=>{
  for(const item of [...SNACKS,SHIRTS[1]]){
    const cues=orderSounds(item);let previous=0;
    for(const cue of cues){
      assert(cue.at>previous&&cue.at<4.99);previous=cue.at;
      assert(Buffer.from(shopClips[cue.sample],'base64').byteLength>1000)
    }
    assert(cues.some(c=>c.sample===(item.kind==='drink'?'sip':item.kind==='bread'?'bite':'cloth')))
  }
  assert(orderSounds(SHIRTS.at(-1),true).every(c=>c.sample!=='paper'))
});
