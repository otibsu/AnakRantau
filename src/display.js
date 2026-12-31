// Rotasi CSS hanya dipakai saat browser masih melaporkan layar tegak.
export const horizontal=e=>document.getElementById('viewport').classList.contains('turned')?e.clientY:e.clientX;
export function localDelta(dx,dy,turned){return turned?[dy,-dx]:[dx,dy]}
export const isHandset=(coarse,points,canHover,mobile)=>!!(mobile||coarse||(points>0&&!canHover));
export function guideFor(mode,local,pad=false){
  if(pad){
    if(mode==='fight')return [[local?'P1 / P2':'L','Gerak'],['□','Tinju'],['△','Tendang'],['○','Tangkis'],['✕','Elak'],['Options','Jeda']];
    if(mode==='race')return [['L','Kemudi'],['R','Kamera'],['✕','Kayuh cepat'],['Options','Jeda']];
    if(mode==='futsal')return [['L','Gerak'],['✕','Oper'],['□','Tembak'],['○','Rebut'],['△','Lari'],['Options','Keluar']];
    return [['L','Gerak'],['R','Kamera'],['✕','Aksi'],['○','Lari'],['□','Peta'],['△','Profil'],['Options','Menu']]
  }
  if(mode==='futsal')return [['WASD / ↑←↓→','Gerak'],['Shift','Lari'],['J','Tembak'],['K','Oper'],['L','Rebut'],['Esc','Keluar']];
  if(mode==='race')return [['WASD / ↑←↓→','Kemudi'],['Shift','Kayuh cepat'],['Geser','Kamera'],['Esc','Jeda']];
  if(mode==='fight')return local?
    [['P1 · WASD','Gerak'],['J / K','Tinju / tangkis'],['L','Tendang'],['P2 · ↑←↓→','Gerak'],['U / I','Tinju / tangkis'],['O','Tendang'],['Esc','Jeda']]:
    [['WASD / ↑←↓→','Gerak'],['J','Tinju'],['L','Tendang'],['K','Tangkis'],['Spasi','Elak'],['Esc','Jeda']];
  return [['WASD','/ ↑←↓→ Gerak'],['Shift','Lari'],['Geser','Kamera'],['E','Aksi / sapa'],['Esc','Menu']]
}
export function setupDisplay(g){
  const $=id=>document.getElementById(id),v=$('viewport'),game=$('game');
  const coarse=matchMedia('(pointer: coarse)'),hover=matchMedia('(hover: hover)');
  const phone=()=>isHandset(coarse.matches,navigator.maxTouchPoints,hover.matches,navigator.userAgentData?.mobile);
  let touch=phone(),started=false,rotate=false,frame=0;
  const native=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function fit(){
    const w=window.innerWidth,h=window.innerHeight;
    const next=started&&touch&&h>w&&CSS.supports('container-type','size');
    if(next!==rotate){g.input.reset();rotate=next}
    v.classList.toggle('turned',next);
    v.style.width=(next?h:w)+'px';v.style.height=(next?w:h)+'px';
    g.resize()
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(fit)}
  function controls(){
    const mode=g.mode,local=!!g.match?.local;
    const playing=['world','race','fight','futsal'].includes(mode)&&!(mode==='futsal'&&g.football?.done);
    const pad=g.input.gamepadActive,mobile=touch&&!pad;
    g.input.dual=mode==='fight'&&local;
    g.touch=mobile;game.dataset.input=pad?'pad':mobile?'touch':'keys';game.dataset.mode=mode;
    game.classList.toggle('split',mode==='fight'&&local);
    $('mobile').classList.toggle('hidden',!playing||!mobile);
    $('desktopHelp').classList.toggle('hidden',!playing||mobile);
    $('promptKey').textContent=pad?'✕':'E';
    if(playing){
      const btn=game.querySelector('[data-action=sprint]');
      btn.textContent=mode==='race'?'Kayuh':'Lari';btn.setAttribute('aria-label',btn.textContent);
      $('desktopHelp').replaceChildren(...guideFor(mode,local,pad).map(([key,action])=>{
        const span=document.createElement('span'),kbd=document.createElement('kbd');
        kbd.textContent=key;if(pad)kbd.dataset.pad=key;span.append(kbd,document.createTextNode(action));return span
      }))
    }
    if(mode==='panco')g.renderPanco();
    fit()
  }
  function device(next){if(touch!==next||g.input.gamepadActive){touch=next;g.input.useKeys();controls()}}
  window.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.pointerType==='pen')device(true);
    else if(e.pointerType==='mouse'&&!phone())device(false)
  },true);
  window.addEventListener('keydown',e=>{if(!phone()&&!e.ctrlKey&&!e.altKey)device(false)},true);
  for(const mq of [coarse,hover])mq.addEventListener?.('change',()=>device(phone()));
  const root=document.documentElement;
  function state(){
    for(const id of ['coverScreen','screenBtn']){
      const b=$(id),on=native();
      b.title=on?'Keluar layar penuh':'Layar penuh';b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-pressed',String(on));
      b.querySelector('path').setAttribute('d',on?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
      b.classList.toggle('hidden',!(root.requestFullscreen||root.webkitRequestFullscreen))
    }
    schedule()
  }
  async function expand(manual=false){
    started=true;
    try{
      if(!native()&&(manual||!matchMedia('(display-mode: fullscreen)').matches)){
        if(root.requestFullscreen){
          try{await root.requestFullscreen({navigationUI:'hide'})}
          catch(err){if(err?.name==='TypeError'&&navigator.userActivation?.isActive)await root.requestFullscreen();else throw err}
        }
        else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen()
      }
    }catch{
      if(manual)g.ui?.toast(touch?'Layar penuh ditolak. Tetap bermain dalam tampilan mendatar.':'Layar penuh ditolak. Coba F11 di keyboard.')
    }
    state();
    if(touch)try{await screen.orientation?.lock?.('landscape')}catch{}
    schedule()
  }
  for(const id of ['startBtn','continueBtn','launchBtn','quickBall','quickFight','quickPanco','quickRace','coverJawara'])$(id).addEventListener('click',()=>{
    if(!native())expand();
    else{started=true;schedule()}
  },true);
  for(const id of ['coverScreen','screenBtn'])$(id).onclick=async()=>{
    if(!native())return expand(true);
    try{
      if(document.exitFullscreen)await document.exitFullscreen();
      else await document.webkitExitFullscreen()
    }catch{}
    state()
  };
  for(const e of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,state);
  window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);
  screen.orientation?.addEventListener?.('change',schedule);
  state();controls();
  return {controls,fit}
}
