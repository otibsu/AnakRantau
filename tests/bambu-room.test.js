import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {BambooPair,BambooReplay,compareBamboo} from '../src/bambu-room.js';
import {localRooms} from '../lan/room.mjs';
import {Network} from '../src/net.js';
import {firebaseWire} from '../src/transport.js';
import {SixPlayers} from '../src/futsal-room.js';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function wait(fn){
  for(let i=0;i<350;i++){if(fn())return;await sleep(9)}
  assert.fail('Batas waktu sinkronisasi')
}
async function local(t){
  const serve=localRooms(()=>now),server=http.createServer((req,res)=>serve(req,res,req.url));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port,peers=[];
  t.after(async()=>{await Promise.allSettled(peers.map(n=>n.leave()));server.closeAllConnections();server.close()});
  let now=Date.now();
  async function add(name='Ayu',room='BAMBU01'){
    const n=new Network(v=>n.city=v,()=>{});
    peers.push(n);n.p={name,shirt:'cream'};
    await n.join(room,n.p,{x:5,z:8,yaw:0},'Wi-Fi',base);
    n.wire.now=()=>now;
    n.enter=(game='egrang',town=0)=>{
      n.pair=new BambooPair(n.wire,n.p,game,town);return n.pair.join()
    };
    return n
  }
  return {add,time:x=>now=x}
}
test('Dua simulasi berbeda FPS menghasilkan hasil sama, menolak input tidak valid dan bisa menyusul paket terlambat',()=>{
  for(const id of ['egrang','gasing','kentong']){
    const a=new BambooReplay(id,'abc'),b=new BambooReplay(id,'abc');
    assert.deepEqual(a.m.sequence,b.m.sequence);
    for(let tick=0;tick<3600&&!a.m.done;tick++){
      a.advance(tick);
      if(id==='egrang'&&tick%31===0)a.input(a.m.side);
      if(id==='gasing'&&a.m.power>.75)a.input(0);
      if(id==='kentong'&&a.m.phase==='echo'&&tick%16===0)a.input(a.m.sequence[a.m.answer]);
      if(tick%19===0){b.advance(tick);assert(b.ingest(a.feed,tick));b.advance(tick)}
    }
    assert(b.ingest(a.feed,3600));b.advance(3600);a.advance(3600);
    assert(a.m.won&&b.m.won,id);
    assert.equal(a.m.score,b.m.score);assert.equal(a.tick,b.tick);assert.equal(compareBamboo(a,b),0);
    for(const invalid of ['9999','5660','01z2','344','00000000','0000'.repeat(247)]){
      assert.equal(new BambooReplay(id,'def').ingest(invalid,22),false)
    }
    assert(!b.ingest('',3600))
  }
});
test('12 koneksi Wi-Fi sekaligus dengan tiga arena terpisah dan satu laga futsal enam pemain',async t=>{
  const lab=await local(t),peers=[];
  for(let i=0;i<12;i++)peers.push(await lab.add('Pemain '+i));
  const six=peers.slice(6).map(n=>new SixPlayers(n.wire,n.p,{roster(){},start(){},stop(){}}));
  await Promise.all(six.map(n=>n.join()));await wait(()=>six.every(n=>n.id));
  const games=['egrang','kentong','gasing'];
  for(let i=0;i<6;i++)await peers[i].enter(games[Math.floor(i/2)],i%2);
  const all=peers.slice(0,6).map(n=>n.pair);
  await wait(()=>all.every(m=>m.go||m.error));
  for(let i=0;i<6;i++){
    const n=all[i];assert(!n.error,n.error);
    assert.equal(n.go,all[i^1].go);assert.equal(n.rival.name,peers[i^1].p.name);
    assert.equal(n.town,all[i^1].town);assert.equal(n.stage,'countdown');
    n.press(0);assert.equal(n.mine.feed,'')
  }
  await wait(()=>peers.every(n=>Object.keys(n.city).length===11));
  const start=Math.max(...all.map(n=>n.go));
  for(let i=0;i<=110&&!all.every(m=>m.complete);i++){
    lab.time(start+i*250);
    for(const [index,n] of all.entries()){
      n.step();const m=n.mine.m;
      if(m.done)continue;
      if(m.id==='egrang'&&i%(index%2?3:2)===0)n.press(m.side);
      if(m.id==='kentong'&&m.phase==='echo')n.press(m.sequence[m.answer]);
      if(m.id==='gasing'&&m.phase==='ready'&&(m.power>.68||index%2))n.press(0)
    }
    await sleep(13)
  }
  for(const [i,n] of all.entries()){
    assert(!n.error,n.error);assert(n.complete,n.game);
    assert.equal(n.mine.m.score,all[i^1].other.m.score);assert.equal(n.result+all[i^1].result,0)
  }
  assert.equal(all[0].result,1);assert.equal(all[0].mine.m.steps,24);
  assert(six.every(n=>!n.closed&&n.state));
  for(const match of six)match.close()
});
test('Arena menolak peserta ketiga, memisahkan kode, membersihkan lawan yang keluar dan menerima tanding ulang',async t=>{
  const lab=await local(t),a=await lab.add('A'),b=await lab.add('B'),c=await lab.add('C'),d=await lab.add('D','KOTA2');
  await a.enter();await d.enter();await b.enter();
  await wait(()=>a.pair.go&&b.pair.go);
  const old=a.pair.seed;
  await c.enter();await wait(()=>c.pair.error);
  assert.match(c.pair.error,/dua pemain/);assert(!a.pair.closed&&!b.pair.closed&&!d.pair.go);
  await b.leave();await wait(()=>a.pair.error);
  assert.match(a.pair.error,/meninggalkan/);assert(a.wire);
  await sleep(30);await a.enter();await c.enter();await wait(()=>a.pair.go&&c.pair.go);
  assert.notEqual(a.pair.seed,old);assert.equal(a.pair.rival.name,'C');
  lab.time(c.pair.go+13000);c.pair.step();assert.match(c.pair.error,/terputus/);
  d.pair.close()
});
test('Aturan Firebase lama tidak memutus koneksi kota saat bambu belum diizinkan',async()=>{
  const writes=[],stops=[],db={};
  const api={ref:(_,p)=>p,push:()=>({key:'abc'}),onValue:()=>()=>{},
    onDisconnect:p=>({remove:async()=>{if(p.includes('/bambu/'))throw Error('unauthorized')},cancel:()=>stops.push(p)}),
    update:async(_,u)=>writes.push(u),set:async()=>{},serverTimestamp:()=>42};
  const w=await firebaseWire(api,db,'a','BAMBU',()=>assert.fail('Kota harus tetap tersambung'));
  const m=new BambooPair(w,{name:'Ayu'},'egrang',0);
  await m.join();assert.match(m.error,/Realtime Database/);
  await w.put('city',{});await w.close();assert.equal(stops.length,4);assert(!Object.hasOwn(writes[0],'bambu/abc'))
});
test('Adapter Firebase memakai jalur terpisah, waktu server dan pembersihan otomatis untuk bambu',async()=>{
  const rules=JSON.parse(readFileSync(new URL('../firebase/database.rules.json',import.meta.url))).rules.rantau4.$code;
  const spec=rules.bambu.$key,values=new Map(),subs=new Map(),auto=[],closed=[];
  const now=Date.now(),path='rantau4/JAGA01/';
  let order=0,stamp=now;
  function emit(){
    const rows=Object.fromEntries([...values.entries()].filter(([k])=>k.startsWith(path+'bambu/')).map(([k,v])=>[k.split('/').pop(),v]));
    for(const fn of (subs.get(path+'bambu')||[]))queueMicrotask(()=>fn({val:()=>rows}))
  }
  const api={
    ref:(_,s)=>s,push:()=>({key:'slot'+(++order)}),serverTimestamp:()=>stamp,
    onValue(k,f){
      if(!subs.has(k))subs.set(k,new Set());subs.get(k).add(f);
      if(k===path+'bambu')emit();
      return ()=>subs.get(k).delete(f)
    },
    onDisconnect:k=>({async remove(){auto.push(k)},async cancel(){closed.push(k)}}),
    async set(k,v){
      if(k.includes('/bambu/')&&v){
        assert.equal(v.ts,stamp);assert.equal(v.born,now);
        const required=spec['.validate'].split('[')[1].split(']')[0].replaceAll("'",'').split(', ');
        assert.deepEqual(Object.keys(v).sort(),required.sort());
        for(const [name,value] of Object.entries(v)){
          assert(Object.hasOwn(spec,name),name);
          const regex=spec[name]['.validate'].split('matches(/')[1]?.split('/)')[0];
          if(regex)assert(new RegExp(regex).test(value),name)
        }
        assert.equal(values.get(k.replace('/bambu/','/city/')).uid,v.uid)
      }
      if(v===null)values.delete(k);else values.set(k,v);
      emit()
    },
    async update(k,v){for(const key in v)values.delete(k+'/'+key);emit()}
  };
  const pairs=[];
  for(const uid of ['adi','ani']){
    const w=await firebaseWire(api,null,uid,'JAGA01',()=>assert.fail('drop'));
    await w.put('city',{name:uid});w.now=()=>now;
    const pair=new BambooPair(w,{name:uid},'egrang',0);pairs.push(pair);
    await pair.join()
  }
  await wait(()=>pairs.every(p=>p.go));
  for(let k=0;k<55;k++){
    stamp=pairs[0].go+k*250;for(const p of pairs){p.w.now=()=>stamp;p.step();if(k%2===0)p.press((k/2)%2)}
    await new Promise(q=>setImmediate(q))
  }
  assert(pairs.every(p=>p.complete&&p.mine.m.steps===24&&p.result===0));
  assert.equal(auto.length,10);
  for(const p of pairs)await p.w.close();
  assert.equal(values.size,0);assert.equal(closed.length,10);
  assert.equal(spec.$other['.validate'],false);
  assert.match(spec['.write'],/auth.uid/);assert.match(spec['.write'],/child\('city'\)/)
});
test('Kota mengurangi pembaruan saat diam, mengirim gerak dan visibilitas segera',async()=>{
  const m=new Network(()=>{},()=>{}),calls=[];
  m.wire={put:async(t,p)=>calls.push(p),now:()=>Date.now()};
  const p={name:'Anis'},pose={x:5,z:4,move:0,yaw:.4};
  for(let i=0;i<8;i++){m.tick(i*120,p,pose);await new Promise(r=>setImmediate(r))}
  assert.equal(calls.length,1);
  m.tick(860,p,{...pose,move:.6});m.tick(867,p,pose);m.tick(868,p,{...pose,visible:false});
  assert.deepEqual(calls.map(v=>[v.move,v.visible]),[[0,true],[.6,true],[0,true],[0,false]])
})
