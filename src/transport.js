// Saluran terpisah. Pengirim hanya pernah memperbarui simpul koneksinya sendiri.
const basic=['city','squad','input','screen'];
export const topics=[...basic,'bambu'];
export function roomCode(raw){
  const code=String(raw).trim().toUpperCase();
  if(!/^[A-Z0-9_-]{3,16}$/.test(code))throw Error('Gunakan 3–16 huruf, angka, garis bawah atau tanda hubung.');
  return code
}
export async function firebaseWire(api,db,uid,room,onDrop){
  const path=(topic,id)=>api.ref(db,'rantau4/'+room+'/'+topic+(id?'/'+id:''));
  const id=api.push(path('city')).key;
  const disconnects=[],off=new Set(),active=new Set();
  let closed=false,online=false,offset=0;
  async function clearOwn(){
    const updates={};for(const t of active)updates[t+'/'+id]=null;
    if(active.size)await api.update(api.ref(db,'rantau4/'+room),updates)
  }
  function drop(){
    if(closed)return;
    closed=true;for(const f of off)f();off.clear();
    clearOwn().catch(()=>{});
    onDrop('Koneksi Firebase terputus. Masuk kembali ke ruang.')
  }
  off.add(api.onValue(api.ref(db,'.info/serverTimeOffset'),s=>offset=Number(s.val())||0));
  off.add(api.onValue(api.ref(db,'.info/connected'),s=>{
    if(s.val())online=true;else if(online)drop()
  }));
  // Pasang pembersihan bambu ketika diperlukan. Aturan lama masih bisa melayani kota dan futsal.
  async function reserve(t){
    if(closed||!topics.includes(t))throw Error('Saluran tidak tersedia');
    if(active.has(t))return;
    const d=api.onDisconnect(path(t,id));await d.remove();
    if(closed){await d.cancel();throw Error('Koneksi sudah ditutup')}
    disconnects.push(d);active.add(t)
  }
  try{
    await Promise.all(basic.map(reserve))
  }catch(e){closed=true;for(const f of off)f();throw e}
  if(closed)throw Error('Sambungan terputus.');
  return {id,uid,room,type:'Firebase',now:()=>Date.now()+offset,reserve,
    watch(t,fn,k,failed=drop){
      if(closed)throw Error('Koneksi sudah ditutup');
      const stop=api.onValue(path(t,k),s=>{if(!closed)fn(s.val()||{})},failed);
      off.add(stop);return ()=>{stop();off.delete(stop)}
    },
    async put(t,v){
      if(closed)throw Error('Koneksi sudah ditutup');
      const stamp=t==='bambu'&&v&&v.born===0?{born:api.serverTimestamp()}:{};
      await api.set(path(t,id),v===null?null:{...v,...stamp,uid,ts:api.serverTimestamp()})
    },
    async close(){
      if(closed)return;closed=true;for(const f of off)f();off.clear();
      await clearOwn();
      await Promise.allSettled(disconnects.map(d=>d.cancel()))
    }}
}
// Server Wi-Fi yang disertakan menggunakan aliran JSON per baris. Tidak perlu layanan publik.
export async function lanWire(code,onDrop,base=''){
  const room=roomCode(code),controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),6500);
  const endpoint=base+'/ar/';
  const send=(path,obj,signal)=>fetch(endpoint+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj),cache:'no-store',signal});
  let response;
  try{response=await send('connect',{room},controller.signal)}catch{throw Error('Server Wi-Fi belum terjangkau. Buka alamat server lokal dari folder game.')}
  finally{clearTimeout(timer)}
  if(!response.ok||!response.body||!response.headers.get('content-type')?.includes('application/x-ndjson')){
    controller.abort();throw Error(response.status===409?'Ruang sudah penuh.':'Mode Wi-Fi memerlukan server lokal ANAK RANTAU. Buka game dari alamat server tersebut.')
  }
  let closed=false,id,token,offset=0,buf='',sequence=0;
  const reader=response.body.getReader(),decoder=new TextDecoder();
  const listeners=new Set(),store=Object.fromEntries(topics.map(t=>[t,Object.create(null)]));
  const notify=o=>o.fn(o.k?store[o.t][o.k]||{}:store[o.t]);
  const welcome=new Promise((resolve,reject)=>{
    (async()=>{
      try{
        while(!closed){
          const {done,value}=await reader.read();if(done)break;
          buf+=decoder.decode(value,{stream:true});
          let n;while((n=buf.indexOf('\n'))>=0){
            const msg=JSON.parse(buf.slice(0,n));buf=buf.slice(n+1);
            if(msg.hello){id=msg.hello;token=msg.token;offset=msg.time-Date.now();resolve();continue}
            if(!store[msg.t])continue;
            if(msg.v===null)delete store[msg.t][msg.k];else store[msg.t][msg.k]=msg.v;
            for(const o of listeners)if(o.t===msg.t&&(!o.k||o.k===msg.k))notify(o)
          }
        }
      }catch{}
      if(!closed){closed=true;controller.abort();const why='Koneksi Wi-Fi terputus.';if(id)onDrop(why);else reject(Error(why))}
    })()
  });
  await welcome;
  return {id,uid:id,type:'Wi-Fi',room,now:()=>Date.now()+offset,
    watch(t,fn,k){
      const o={t,k,fn};listeners.add(o);queueMicrotask(()=>{if(!closed&&listeners.has(o))notify(o)});
      return ()=>listeners.delete(o)
    },
    async put(t,v){
      if(closed)throw Error('Koneksi sudah ditutup');
      const res=await send('write',{id,token,t,v,seq:++sequence},controller.signal);
      if(!res.ok)throw Error('Server Wi-Fi menolak data ruang.')
    },
    async close(){
      if(closed)return;closed=true;listeners.clear();controller.abort();
      await send('leave',{id,token}).catch(()=>{})
    }}
}
