// Pemuatan inti game selalu independen dari Firebase.
(async()=>{
  const root=new URL('./',location.href),panel=document.getElementById('fatal');
  const error=message=>{
    const s=document.getElementById('loadReason');if(s)s.textContent=message;
    panel.classList.remove('hidden');document.getElementById('start').setAttribute('aria-busy','false')
  };
  const retry=document.getElementById('retryGame');
  retry.onclick=async()=>{
    retry.disabled=true;
    try{
      // Minta worker memperbarui berkas. Simpan cache offline terakhir bila jaringan gagal.
      const reg=await navigator.serviceWorker?.getRegistration(root.href);
      if(reg?.scope===root.href){
        await Promise.race([reg.update().catch(()=>{}),new Promise(ok=>setTimeout(ok,2200))])
      }
    }catch{}
    const u=new URL(location.href);u.searchParams.set('muat',Date.now());location.replace(u.href)
  };
  if(location.protocol==='file:'){
    error('Untuk bermain tanpa server, buka file Demo HTML. Folder game memerlukan hosting atau server lokal.');
    retry.hidden=true;return
  }
  // Penolakan izin PWA tidak boleh mengunci tombol main.
  try{
    const sw=navigator.serviceWorker;
    if(sw?.controller)sw.addEventListener('controllerchange',()=>{
      const game=window.__AR_GAME__;
      if(!game||game.mode==='start')location.reload();
      else game.ui.toast('Pembaruan siap. Muat ulang seusai bermain.')
    },{once:true});
    sw?.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
  }catch{}
  try{
    await import('./main.js?v=0.4.9');
    if(!window.__AR_GAME__)throw Error('Game belum siap');
    panel.classList.add('hidden')
  }catch(e){
    console.error('ANAK RANTAU',e);
    error('File game belum termuat. Periksa koneksi atau kelengkapan folder src dan vendor.')
  }
})();
