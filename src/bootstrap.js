// Loader terpisah tetap bisa memperbarui PWA saat versi lama masih menguasai modul utama.
(async function(){
  if('serviceWorker' in navigator && location.protocol!=='file:'){
    const sw=navigator.serviceWorker;
    const old=sw.controller;
    if(old)sw.addEventListener('controllerchange',()=>{
      const game=window.__AR_GAME__;
      if(!game||game.mode==='start')location.reload();
      else game.ui.toast('Ada pembaruan. Muat ulang setelah menyimpan permainan.');
    },{once:true});
    sw.register('./sw.js',{updateViaCache:'none'}).catch(err=>console.warn('PWA:',err));
  }
  try{await import('./main.js')}
  catch(err){console.error(err);document.getElementById('fatal').classList.remove('hidden')}
})();
