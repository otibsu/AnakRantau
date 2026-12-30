// Jalur ini digunakan oleh paket siap unggah dan salinan lokal.
(function(){
  'use strict';
  const id=name=>document.getElementById(name);
  const web=location.protocol==='https:'||location.protocol==='http:';
  window.__arReport=function(cause){
    console.error('ANAK RANTAU v0.4.4',cause);
    id('start').setAttribute('aria-busy','false');
    id('fatal').classList.remove('hidden');
    id('loadReason').textContent='Game gagal dibuka. '+String(cause?.message||cause||'Periksa berkas game.').slice(0,148);
  };
  window.addEventListener('error',e=>{
    if(!window.__AR_GAME__&&e.message)window.__arReport(e.error||e.message);
  });
  id('retryGame').onclick=()=>{
    if(!web){location.reload();return}
    const u=new URL(location.href);u.searchParams.set('muat',Date.now());location.replace(u.href)
  };
  if(!web)return;
  try{
    const link=document.createElement('link');link.rel='manifest';link.href='./manifest.webmanifest';document.head.append(link);
    const sw=navigator.serviceWorker;
    if(!sw)return;
    // Jika versi berikutnya tiba, jangan memutus pertandingan yang sedang dimainkan.
    const initial=sw.controller;
    if(initial)sw.addEventListener('controllerchange',()=>{
      const game=window.__AR_GAME__;
      if(!game||game.mode==='start')location.reload();
      else game.ui.toast('Pembaruan siap. Muat ulang setelah bermain.')
    },{once:true});
    sw.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
  }catch{}
})();
