// Semua URL di bawah ini relatif terhadap folder instalasi, termasuk /AnakRantau/.
const BUILD='0.4.1';
const prefix='anak-rantau-pwa:'+self.registration.scope+'@';
const CACHE=prefix+BUILD;
const CORE=[
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./vendor/three.module.min.js",
  "./vendor/three.core.min.js",
  "./assets/rantau/BarlowCondensed_700Bold.woff",
  "./assets/rantau/DMSans_400Regular.woff",
  "./assets/rantau/DMSans_700Bold.woff",
  "./assets/rantau/bahan.webp",
  "./assets/rantau/face0.webp",
  "./assets/rantau/face1.webp",
  "./assets/rantau/face2.webp",
  "./assets/rantau/flanel.webp",
  "./assets/rantau/hair0.webp",
  "./assets/rantau/hair1.webp",
  "./assets/rantau/hair2.webp",
  "./assets/rantau/hair3.webp",
  "./assets/rantau/kampung.webp",
  "./assets/rantau/kawung.webp",
  "./assets/rantau/langit.webp",
  "./assets/rantau/matras.webp",
  "./assets/rantau/meja.webp",
  "./assets/rantau/senja.webp",
  "./assets/rantau/tanah.webp",
  "./assets/rantau/wajah-dua.webp",
  "./assets/rantau/wajah.webp",
  "./assets/rantau/warung.webp",
  "./src/accessories.js",
  "./src/bootstrap.js",
  "./src/character.js",
  "./src/cinema.css",
  "./src/creator.js",
  "./src/data.js",
  "./src/display.js",
  "./src/district.js",
  "./src/head.js",
  "./src/input.js",
  "./src/main.js",
  "./src/net.js",
  "./src/panco.js",
  "./src/software.js",
  "./src/streets.js",
  "./src/style.css",
  "./src/surfaces.js",
  "./src/ui.js",
  "./src/world.js",
  "./src/court.js",
  "./src/football.js",
  "./src/futsal-room.js",
  "./src/futsal.css",
  "./src/futsal.js",
  "./src/social.js",
  "./src/transport.js",
  "./src/firebase-options.js",
  "./assets/rantau/peron.webp",
  "./assets/rantau/rantau.svg",
  "./src/title.css"
];
const base=new URL(self.registration.scope);
const assets=new Map(CORE.map(f=>{const u=new URL(f,base);return [u.pathname,u.href]}));
const config=new URL('src/firebase-config.js',base);
self.addEventListener('install',event=>{
  // Jangan menukar cache lama sampai satu set berkas inti selesai dipasang.
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(CORE.map(f=>new Request(new URL(f,base).href,{cache:'reload'})));
    await self.skipWaiting()
  })())
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name===CACHE)continue;
      if(name.startsWith(prefix)){await caches.delete(name);continue}
      // Cache v0.3 dan v0.4 awal bisa dibagi dengan aplikasi lama di bawah origin yang sama.
      if(/^anak-rantau-v0[.][0-4][.][0-9]+$/.test(name)){
        const c=await caches.open(name);
        for(const request of await c.keys()){
          const u=new URL(request.url);
          if(u.origin===base.origin&&u.pathname.startsWith(base.pathname))await c.delete(request)
        }
        if(!(await c.keys()).length)await caches.delete(name)
      }
    }
    await self.clients.claim()
  })())
});
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  // Konfigurasi opsional dan koneksi jaringan tidak disimpan di cache aplikasi.
  if(u.pathname===config.pathname)return;
  if(r.mode==='navigate'){
    event.respondWith((async()=>{
      try{const res=await fetch(r,{cache:'no-cache'});if(res.ok)return res}catch{}
      const c=await caches.open(CACHE);
      return (await c.match(new URL('index.html',base).href))||Response.error()
    })());
    return
  }
  const canonical=assets.get(u.pathname);
  if(!canonical||(u.search&&u.search!=='?v='+BUILD))return;
  event.respondWith((async()=>{
    const c=await caches.open(CACHE);
    // Setelah menekan Coba lagi, perbarui satu berkas bila unduhan lengkap berhasil.
    if(r.cache==='reload'||(r.referrer&&new URL(r.referrer).searchParams.has('muat'))){
      try{
        const fresh=await fetch(r,{cache:'reload'});
        if(fresh.ok&&!fresh.redirected){await c.put(canonical,fresh.clone());return fresh}
      }catch{}
    }
    return (await c.match(canonical))||fetch(r)
  })())
});
