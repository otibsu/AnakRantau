// Jalur ini digunakan oleh paket siap unggah dan salinan lokal.
(function(){
  'use strict';
  const id=name=>document.getElementById(name);
  const web=location.protocol==='https:'||location.protocol==='http:';
  window.__arReport=function(cause){
    console.error('ANAK RANTAU v0.4.9',cause);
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
    const current=document.querySelector('meta[name="ar-build"]').content;
    function status(){
      const worker=sw.controller;
      if(!worker||typeof MessageChannel==='undefined')return;
      if(worker.state==='activating'){
        worker.addEventListener('statechange',status,{once:true});return
      }
      const channel=new MessageChannel();
      const stop=setTimeout(()=>channel.port1.close(),6000);
      channel.port1.onmessage=e=>{
        clearTimeout(stop);channel.port1.close();
        if(worker!==sw.controller||!e.data)return;
        if(e.data===current){
          id('start').dataset.offlineReady=current;
          const badge=document.querySelector('.buildID');
          if(badge)badge.title='Versi ini siap dimainkan offline';
          return
        }
        const next=e.data.split('.').map(Number),here=current.split('.').map(Number);
        const change=next.findIndex((n,i)=>n!==here[i]);
        if(change<0||next[change]<here[change])return;
        const game=window.__AR_GAME__;
        if(!game||game.mode==='start'&&!game.ui.open)location.reload();
        else game.ui.toast('Pembaruan siap. Muat ulang setelah bermain.')
      };
      worker.postMessage('ar-version',[channel.port2])
    }
    sw.addEventListener('controllerchange',status);
    status();
    sw.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
  }catch{}
})();
