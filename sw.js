// Satu halaman berisi mesin, seluruh logika dan seluruh tekstur.
// Pemasangan gagal dengan aman jika halaman belum selesai terbit atau terpotong.
const BUILD='0.4.9';
const base=new URL(self.registration.scope);
const prefix='anak-rantau-pwa:'+base.href+'@';
const CACHE=prefix+BUILD;
const entry=new URL('index.html',base).href;
const optional=['manifest.webmanifest','assets/icon-192.png','assets/icon-512.png'].map(f=>new URL(f,base).href);
const version=async r=>{
  if(!r?.ok||r.redirected||!r.headers.get('content-type')?.includes('text/html'))return '';
  const html=await r.clone().text(),v=html.match(/name="ar-build" content="(\d+\.\d+\.\d+)"/)?.[1];
  if(!v||!html.includes('<script id="ar-game">')||!html.trimEnd().endsWith('<!-- ar-finish-'+v+' -->'))return '';
  return v
};
// Hindari kembali ke versi lama saat beberapa server masih menyajikan rilis sebelumnya.
function compatible(v){
  if(!v)return false;
  const got=v.split('.').map(Number),current=BUILD.split('.').map(Number);
  for(let i=0;i<3;i++)if(got[i]!==current[i])return got[i]>current[i];
  return true
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const res=await fetch(base.href+'?v='+BUILD,{cache:'reload'});
    if((await version(res))!==BUILD)throw Error('Belum ada paket yang lengkap untuk '+BUILD);
    const cache=await caches.open(CACHE);
    await cache.put(entry,res);
    await Promise.allSettled(optional.map(async url=>{
      const value=await fetch(url,{cache:'reload'});
      if(value.ok&&!value.redirected)await cache.put(url,value)
    }));
    await self.skipWaiting()
  })())
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const ready=await (await caches.open(CACHE)).match(entry);
    if(!ready)return;
    await self.clients.claim();
    for(const name of await caches.keys()){
      if(name!==CACHE&&name.startsWith(prefix)&&!compatible(name.slice(prefix.length)))await caches.delete(name);
      if(/^anak-rantau-v0[.][0-4][.][0-9]+$/.test(name)){
        const old=await caches.open(name);
        for(const key of await old.keys()){
          const url=new URL(key.url);
          if(url.origin===base.origin&&url.pathname.startsWith(base.pathname))await old.delete(key)
        }
        if(!(await old.keys()).length)await caches.delete(name)
      }
    }
  })())
});
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==base.origin)return;
  const canonical=u.origin+u.pathname;
  if(optional.includes(canonical)){
    event.respondWith((async()=> (await (await caches.open(CACHE)).match(canonical))||fetch(r))());
    return
  }
  // Biarkan konfigurasi Firebase, koneksi LAN, dan aplikasi lain memakai jaringan langsung.
  if(r.mode!=='navigate'||(canonical!==base.href&&canonical!==entry))return;
  event.respondWith((async()=>{
    const saved=await (await caches.open(CACHE)).match(entry);
    const bypass=u.searchParams.has('muat')||u.searchParams.has('v')||r.cache==='reload';
    if(saved&&!bypass)return saved;
    try{
      const fresh=await fetch(r,{cache:'no-cache'});
      // Izinkan rilis baru hanya setelah seluruh halaman diterbitkan.
      if(compatible(await version(fresh)))return fresh
    }catch{}
    return saved||Response.error()
  })())
});
// Tampilkan status luring hanya setelah rilis yang benar tersimpan dan aktif.
self.addEventListener('message',event=>{
  if(event.data!=='ar-version'||!event.ports?.[0])return;
  event.waitUntil((async()=>{
    const complete=await (await caches.open(CACHE)).match(entry);
    event.ports[0].postMessage(complete?BUILD:'')
  })())
});
