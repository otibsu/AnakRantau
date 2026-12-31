import {Festival} from './festival.js';
import {Roster} from './roster.js';
import {makeChampion,nearbyJawara} from './pesilat.js';
import {findJawara,unlocked,awardWin} from './jawara.js';
import {Market} from './market.js';
import {newDuel,stepDuel,beginStrike,duelCamera} from './duel.js';
import {resetFighter} from './fight-pose.js';
import {paintDuel} from './impact.js';
import {unlockArena,soundArena,quietArena} from './ringside.js';
import {Football} from './football.js';
import {closestPeer,gestureTick,sendGesture,gesturePose} from './social.js';
import {walkCity,placePlayer,closestResident,ground,turnToward,reply} from './streets.js';
import {setupDisplay} from './display.js';
import {makePanco,framePanco,resetPanco,posePanco,stepPanco,pushPanco,disposePanco} from './panco.js';
import * as T from '../vendor/three.module.min.js';
import {PLACES,ROUTE,COLORS,initialProfile,normalize,unpackLook,loadProfile,saveProfile,level} from './data.js';
import {Creator} from './creator.js';
import {makeCharacter,animateCharacter,bicycle,releaseRig} from './character.js';
import {makeWorld,makeStudio,makeRenderer,canMove,clearSight} from './world.js';
import {Input} from './input.js';
import {UI,el,hide,text,button,para} from './ui.js';
import {Network} from './net.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
export class Game{
constructor(){
this.mode='start';this.profile=loadProfile();this.input=new Input();this.studio=makeStudio();this.renderer=makeRenderer(el('scene'));this.camera=new T.PerspectiveCamera(48,1,.065,200);this.target=new T.Vector3();this.player=new T.Group();this.player.position.set(8,.02,11);this.sound=true;this.ui=new UI(this);this.creator=new Creator(this);this.netState='Offline';this.remotes=new Map();this.net=new Network(p=>this.updateRemotes(p),s=>{this.netState=s;if(this.onlineStatus?.isConnected)this.onlineStatus.textContent=s});this.route=ROUTE;this.near=null;this.lastSave=0;this.lastMap=0;this.lastHud=0;this.clock=new T.Clock();this.input.orbit=.38;this.player.rotation.y=-.3;
this.playful=false;this.football=new Football(this);this.market=new Market(this);this.roster=new Roster(this);this.festival=new Festival(this);
this.net.onDrop=reason=>{this.gesture=null;this.playful=false;this.nudge=null;
 if(this.festival.pair&&!this.festival.pair.complete){this.festival.pair.abort(reason);return}
 if(this.football.active&&this.football.room)this.football.finish(reason);else this.ui.toast(reason)};
this.bind();this.resize();this.frame=()=>{this.elapsed=this.clock.getDelta();const dt=Math.min(.10,this.elapsed);this.update(dt,performance.now());requestAnimationFrame(this.frame)};requestAnimationFrame(this.frame);
}
get world(){return this._world??=makeWorld()}
set world(value){this._world=value}
bind(){
  this.display=setupDisplay(this);
  this.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.impactCanvas=el('hitFX');
  el('quickFight').onclick=()=>this.quickFight();
  el('quickPanco').onclick=()=>this.quickSport('panco');
  el('quickRace').onclick=()=>this.quickSport('race');
  const unlock=()=>{if((this.mode==='fight'||this.mode==='market')&&this.sound&&this.audio?.state!=='running')unlockArena(this)};
  window.addEventListener('pointerdown',unlock,true);
  window.addEventListener('keydown',unlock,true);
  window.addEventListener('keydown',e=>{
    if(this.mode!=='panco'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(k==='j'||k==='l'){this.input.take(k);this.pancoTap(k==='j'?0:1)}
  });
  window.addEventListener('pagehide',()=>this.save());window.addEventListener('beforeunload',()=>this.save());
  this.pancoSizer=new ResizeObserver(()=>this.resizePanco());
  for(const [i,id] of ['pancoLeft','pancoRight'].entries()){
    const b=el(id);
    b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();this.pancoTap(i)};
    b.onclick=e=>{if(!e.detail)this.pancoTap(i)}
  }
  el('pancoBack').onclick=el('pancoExit').onclick=()=>this.leavePanco();
  el('pancoAgain').onclick=()=>{
    if(this.mode!=='panco'||this.match.phase!=='result')return;
    resetPanco(this.match);this.input.reset();this.renderPanco()
  };
  el('pancoPause').onclick=()=>this.pausePanco();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&this.mode==='fight'&&!this.ui.open)this.ui.menu();
    if(document.hidden&&this.mode==='panco'&&this.match.phase==='live'&&!this.match.paused)this.pausePanco()
  })
}
resize(){
  if(this.mode==='roster')return this.roster.resize();
  if(this.mode==='creator')return this.creator.resize();
  if(this.mode==='panco')return this.resizePanco();
  if(this.mode==='market')return this.market.resize();
  const w=el('game').clientWidth,h=el('game').clientHeight;if(!w||!h)return;
  this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
}
showCreator(edit){this.creator.show(edit)}
enterWorld(){if(!this.profile)return;this.mode='world';this.moveAmount=0;this.match=null;hide('start');hide('creator');this.refreshCharacter();placePlayer(this.world,this.player,...this.profile.position);this.near=null;this.input.orbit=1.64;this.player.rotation.y=this.input.orbit-Math.PI;this.input.reset();this.ui.playing(true);this.ui.update();this.snapCamera();this.save()}
goHome(){this.gesture=null;this.nudge=null;this.playful=false;this.save();this.net.leave().catch(()=>{});this.mode='start';this.ui.playing(false);hide('start',false);this.creator.home();this.input.reset()}
refreshCharacter(){const old=this.player;this.player=makeCharacter(this.profile);this.player.position.copy(old.position);this.player.rotation.copy(old.rotation);releaseRig(old);this.world.scene.add(this.player)}
save(){if(this.trial||!this.profile)return;if(this.mode==='world'){this.profile.position=[this.player.position.x,this.player.position.z]}saveProfile(this.profile);this.ui.update()}
reward(cash,xp){const old=level(this.profile);this.profile.cash+=cash;this.profile.xp+=xp;this.save();if(level(this.profile)>old)this.ui.toast('Level naik! LV. '+level(this.profile))}
travel(id){if(this.mode!=='world')return;const p=PLACES.find(x=>x.id===id);if(!p)return;this.player.userData.pace=0;this.moveAmount=0;this.near=null;this.talking=null;
  this.ui.speech();placePlayer(this.world,this.player,p.x,p.z);this.player.rotation.y=0;
  if(p.id.startsWith('bambu')){this.input.orbit=Math.PI;this.player.rotation.y=0}
  this.snapCamera();this.save()}
pose(){return{visible:this.mode==='world',fun:this.playful&&!this.ui.open,gesture:this.gesture,x:this.player.position.x,z:this.player.position.z,yaw:this.player.rotation.y,move:this.moveAmount||0}}
updateRemotes(players){const now=this.net?.wire?.now()??Date.now(), entries=Object.entries(players).filter(([,v])=>v&&Number.isFinite(v.x)&&Number.isFinite(v.z)&&Math.abs(v.x)<=44&&Math.abs(v.z)<=44&&Number.isFinite(v.yaw)&&(!v.ts||now-v.ts<60000)).slice(0,24);
const active=new Set(entries.map(([id])=>id));for(const [id,remote]of this.remotes)if(!active.has(id)){releaseRig(remote.model);this.remotes.delete(id)}for(const [id,v]of entries){let r=this.remotes.get(id),signature=[v.face,v.skin,v.hair,v.body,v.shirt,v.details].join('/');if(!r||r.signature!==signature){if(r)releaseRig(r.model);let model=makeCharacter(normalize({...v,...unpackLook(v.details),inventory:Object.keys(COLORS)}));model.position.set(v.x,.02,v.z);this.world.scene.add(model);r={model,signature};this.remotes.set(id,r)}r.pose=v;r.model.visible=this.mode==='world'}
}
sfx(freq=220){if(!this.sound)return;try{this.audio??=new (window.AudioContext||window.webkitAudioContext)();if(this.audio.state==='suspended')this.audio.resume().catch(()=>{});let o=this.audio.createOscillator(),g=this.audio.createGain();o.frequency.value=freq;o.type='triangle';g.gain.setValueAtTime(.045,this.audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.audio.currentTime+.10);o.connect(g);g.connect(this.audio.destination);o.start();o.stop(this.audio.currentTime+.11)}catch{}}
interact(){if(this.mode!=='world'||this.ui.open||!this.near)return;if(this.near.kind==='resident')return this.greet(this.near);
  if(this.near.kind==='jawara')return this.roster.open(this.near.id);
  const p=this.near.id;this.sfx(460);if(this.near.offset!=null&&p.startsWith('bambu'))return this.festival.list(this.near);if(p==='futsal')this.ui.futsal();else if(p==='work')this.ui.work();else if(p==='gym')this.ui.training();else if(p==='arena')this.ui.arena();else if(p==='race')this.ui.race();else if(p==='panco')this.ui.panco();else if(p==='shop')this.ui.shop('shirt');else if(p==='coffee')this.ui.shop('food');else this.ui.profile()}
moveModel(model,dx,dz,dt,speed,bounds=null,coll=true){const x=model.position.x+dx*speed*dt,z=model.position.z+dz*speed*dt;const ok=(x,z)=>bounds?Math.abs(x-bounds.x)<bounds.r&&Math.abs(z-bounds.z)<bounds.r:coll?canMove(this.world,x,z):Math.abs(x)<43&&Math.abs(z)<43;if(ok(x,model.position.z))model.position.x=x;if(ok(model.position.x,z))model.position.z=z;if(Math.hypot(dx,dz)>.03)model.rotation.y=angle(model.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*12))}
greet(n){
  if(this.mode!=='world'||this.ui.open||!n||dist(this.player,n.model)>2.1)return;
  const message=reply(n,this.profile);
  if(!this.profile.met.includes(n.id)){this.profile.met.push(n.id);this.save()}
  n.wave=3.9;this.talking=n;
  const p=this.player.position,r=n.model.position;
  const sight=Math.atan2(p.x-r.x,p.z-r.z)-this.input.orbit;
  const offset=Math.atan2(Math.sin(sight),Math.cos(sight));
  this.greetingShift=(offset>=0?-1:1)*Math.max(0,.76-Math.abs(offset));
  this.ui.speech(n.name,message);this.sfx(384)
}
worldMove(dt){
  const m=this.input.move(),run=this.input.down('shift','sprint'),player=this.player;
  const pace=walkCity(this.world,player,m,this.input.orbit,run,dt);
  this.moveAmount=(this.moveAmount||0)+(pace-(this.moveAmount||0))*(1-Math.exp(-dt*20));
  if(this.moveAmount<.014)this.moveAmount=0;
  if(this.net?.wire){
    gestureTick(this,dt);
    const wave=this.input.take('g','wave'),bump=this.input.take('h','bump');
    if(wave||bump)sendGesture(this,wave?'wave':'bump')
  }
  animateCharacter(player,dt,{move:this.moveAmount,terrain:true});
  if(this.net?.wire){
    gesturePose(player,this.gesture,this.net.wire.now());
    if(this.nudge)player.userData.spine.rotation.z=.28*Math.sin(this.nudge.t*10)
  }
  let near=null,best=3.0;
  for(const p of PLACES){
    const d=Math.hypot(p.x-player.position.x,p.z-player.position.z);
    if(d<best){best=d;near=p}
  }
  const resident=closestResident(this.world,player.position);
  if(resident&&best>1.15)near=resident;
  const rival=nearbyJawara(this.world,player.position);
  if(rival&&best>1.15&&!resident)near=rival;
  const n=this.talking;
  if(n){
    if(n.wave<=0||dist(player,n.model)>2.35||near!==n||m.len>.15){
      this.talking=null;this.ui.speech()
    }else{
      const q=n.model.position;
      turnToward(player,Math.atan2(q.x-player.position.x,q.z-player.position.z),dt)
    }
  }
  this.near=near;this.ui.nearest(near);
  const key=this.input.take('e'),tap=this.input.take('interact');
  if(tap&&!near)this.ui.locations();else if(key||tap)this.interact()
}
snapCamera(){this.worldCamera(1,true)}
worldCamera(dt,snap=false){
  const p=this.player.position,travel=this.mode==='race';
  const encounter=this.mode==='world'&&this.talking;
  const focus=encounter?.model?.position;
  if(snap)this.focusBlend=0;
  this.focusBlend=(this.focusBlend||0)+((focus?1:0)-(this.focusBlend||0))*(1-Math.exp(-dt*6));
  if(focus)this.conversationOffset=[(focus.x-p.x)*.45,(focus.z-p.z)*.45];
  const [fx,fz]=this.conversationOffset||[0,0],blend=this.focusBlend;
  const a=this.input.orbit+blend*(this.greetingShift||0);
  const range=travel?6:4.05-blend*.77;
  const sx=Math.sin(a),sz=Math.cos(a);
  let reach=range;
  // Intersect the entire camera arm with the padded footprint of every building.
  for(const b of this.world.coll){
    if(b.low)continue;
    const r=b.w+.18,t=b.d+.18;
    const x1=(b.x-r-p.x)/(sx||1e-9),x2=(b.x+r-p.x)/(sx||1e-9);
    const z1=(b.z-t-p.z)/(sz||1e-9),z2=(b.z+t-p.z)/(sz||1e-9);
    const enter=Math.max(Math.min(x1,x2),Math.min(z1,z2));
    const exit=Math.min(Math.max(x1,x2),Math.max(z1,z2));
    if(enter>0&&enter<exit&&enter<reach)reach=Math.max(.49,enter-.09)
  }
  if(snap||!this.boom||reach<this.boom)this.boom=reach;
  else this.boom+=(reach-this.boom)*(1-Math.exp(-dt*7));
  const d=this.boom,close=1-Math.min(1,d/2.9);
  this.target.set(p.x+fx*blend,1.11+p.y+.48*close+.14*blend,p.z+fz*blend);
  this.camera.position.set(p.x+sx*d,(travel?3.6:2.04+p.y+.34*close)+(this.input.lift||0),p.z+sz*d);
  this.camera.lookAt(this.target)
}
prepareMatch(){this.talking=null;this.ui.speech?.();this.player.userData.pace=0;this.returnPos=this.player.position.clone();this.returnYaw=this.player.rotation.y;this.input.reset();this.ui.nearest(null);hide('quest');hide('mapHud');hide('prompt');this.near=null}
// Hasil latihan, termasuk penyimpanan otomatis, terpisah dari perjalanan.
beginTrial(kind){
  if(this.mode!=='start'||this.trial)return false;
  this.ui.close();
  this.trial={kind,profile:this.profile,orbit:this.input.orbit};
  this.profile=this.profile?normalize(this.profile):initialProfile('Kamu');
  this.mode='world';hide('start');
  // Arena panco punya panggung dan dua aktor sendiri. Tidak perlu memuat kota.
  if(kind!=='panco'){
    this.refreshCharacter();this.ui.update();this.ui.playing(true)
  }
  return true
}
quickFight(champion=null){
  if(champion&&(findJawara(champion.id)!==champion||(!champion.final&&!unlocked(this.profile,champion))))return;
  if(this.beginTrial('fight'))this.startFight(false,champion)
}
quickSport(kind){
  if(!['panco','race'].includes(kind)||!this.beginTrial(kind))return;
  if(kind==='race')return this.startRace();
  this.startPanco(false);
  if(this.mode!=='panco')this.restoreTitle()
}
restoreTitle(){
  const t=this.trial;
  if(t.kind!=='panco'){
    releaseRig(this.player);
    this.player=new T.Group();this.player.position.set(8,.02,11)
  }
  this.input.orbit=t.orbit;this.moveAmount=0;this.profile=t.profile;
  this.trial=null;this.match=null;this.mode='start';
  this.input.reset();this.ui.playing(false);this.display?.controls();
  hide('start',false);this.creator.home()
}
leaveTrial(cancel,label){
  const m=this.match;
  if(m.type==='race'){
    this.world.checkpoint.visible=false;
    for(const b of m.bots)releaseRig(b.model);
    // Sepeda adalah anak dari rig pemain dan ikut dilepas oleh restoreTitle.
    this.restoreTitle();
    if(!cancel)this.ui.modal('Latihan balap selesai',[
      para(label||'Balapan selesai'),
      button('Balap lagi',()=>this.quickSport('race')),
      button('Halaman awal',()=>this.ui.close(),'secondary')
    ],'BALAP SEPEDA');
    return
  }
  releaseRig(m.opp);quietArena(this);
  const c=this.impactCanvas;if(c)c.getContext('2d')?.clearRect(0,0,c.width,c.height);
  this.restoreTitle();
  if(!cancel)this.ui.modal(label||'Latihan selesai',[
    para('HP akhir · '+Math.ceil(m.hp[0])+' – '+Math.ceil(m.hp[1])+' melawan '+(m.champion?.name||'Raka')),
    button('Duel lagi',()=>{this.ui.close();this.quickFight(m.champion)}),
    ...(m.champion?[button('Pilih jawara',()=>{this.ui.close();this.roster.open(m.champion.id)},'secondary')]:[]),
    button('Halaman awal',()=>this.ui.close(),'secondary')
  ],'DUEL CEPAT')
}
startFight(local,champion=null){
  if(this.mode!=='world'||(champion&&(local||(!unlocked(this.profile,champion)&&!(this.trial&&champion.final))||findJawara(champion.id)!==champion)))return;
  this.ui.close?.();
  unlockArena(this);this.prepareMatch();this.mode='fight';
  const rival=champion?.look||{shirt:'brick',face:1,cut:2,skin:2,hair:0,body:1.09};
  const opp=champion?makeChampion(champion):makeCharacter(rival);
  this.world.scene.add(opp);
  const m=this.match=newDuel(this.player,opp,this.profile.style,local,[this.profile,rival],champion);
  duelCamera(m,this.camera,0,this.reducedMotion);
  this.ui.fightHud(m);this.display?.controls();this.lastHud=0
}
fightAttack(i,kind='punch'){return this.mode==='fight'&&beginStrike(this.match,i,kind)}
fightUpdate(dt,now){
  const m=this.match,I=this.input;
  const command=(p2)=>{
    const fist=p2?['u']:['j','attack'],foot=p2?['o']:['l','kick'];
    const tappedFoot=I.take(...foot),tappedFist=I.take(...fist);
    const kind=tappedFoot?'kick':tappedFist?'punch':I.down(...foot)?'kick':I.down(...fist)?'punch':null;
    const {x,z}=I.move(p2);
    const dodge=p2?I.take('dodge2','enter'):I.take('dodge',' ');
    return {x,z,dodge,guard:p2?I.down('i'):I.down('k','block'),kind,tap:tappedFoot||tappedFist,
      held:kind==='kick'?I.down(...foot):I.down(...fist)}
  };
  const done=stepDuel(m,dt,[command(false),m.local?command(true):null],this.profile.fitness,e=>soundArena(this,e));
  this.moveAmount=m.move[0];
  if(!this.lastHud||now-this.lastHud>80||m.finished){this.ui.fightHud(m);this.lastHud=now}
  if(done==='done'){
    const [a,b]=m.hp;
    this.endMatch(a>b,false,a===b?'Seri':a>b?m.local?'Pemain 1 menang':'Kamu menang':m.local?'Pemain 2 menang':'Lawan menang')
  }
}
startRace(){this.prepareMatch();this.mode='race';hide('mapHud',false);this.player.position.set(ROUTE[0][0],.02,ROUTE[0][1]);this.player.rotation.y=Math.PI;this.input.orbit=.0;const bike=bicycle();this.player.add(bike);let bots=[];for(let i=0;i<3;i++){const model=makeCharacter({shirt:['brick','navy','orange'][i],skin:i,hair:i});const b=bicycle();model.add(b);model.position.set(-33+(i-1)*.95,.02,5+i*.75);this.world.scene.add(model);bots.push({model,next:1,distance:0,speed:[6.9,7.55,6.45][i]})}this.match={type:'race',bike,bots,next:1,time:0,distance:0,finished:false};this.setCheckpoint();this.snapCamera();this.ui.raceHud(this.match);this.display?.controls()}
setCheckpoint(){const p=ROUTE[this.match.next];if(!p){this.world.checkpoint.visible=false;return}this.world.checkpoint.position.set(p[0],1.2,p[1]);const prev=ROUTE[this.match.next-1];this.world.checkpoint.rotation.y=Math.atan2(p[0]-prev[0],p[1]-prev[1]);this.world.checkpoint.visible=true}
routeDistance(n,x,z){let d=0;for(let i=1;i<n;i++)d+=Math.hypot(ROUTE[i][0]-ROUTE[i-1][0],ROUTE[i][1]-ROUTE[i-1][1]);if(n>=ROUTE.length)return d;const a=ROUTE[n-1],b=ROUTE[n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return d+clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,l)}
raceUpdate(dt,now){const m=this.match;m.time+=dt;const inp=this.input.move(),a=this.input.orbit,dx=inp.x*Math.cos(a)+inp.z*Math.sin(a),dz=-inp.x*Math.sin(a)+inp.z*Math.cos(a);const fast=this.input.down('shift','sprint');this.moveModel(this.player,dx,dz,dt,fast?10.1:7.4);this.moveAmount=inp.len;animateCharacter(this.player,dt,{move:inp.len,cycle:true});
const p=ROUTE[m.next];if(p&&Math.hypot(this.player.position.x-p[0],this.player.position.z-p[1])<3){m.next++;this.setCheckpoint();this.sfx(480)}m.distance=this.routeDistance(m.next,this.player.position.x,this.player.position.z);
for(const b of m.bots){const t=ROUTE[b.next];if(!t)continue;const vx=t[0]-b.model.position.x,vz=t[1]-b.model.position.z,l=Math.hypot(vx,vz);if(l<.4)b.next++;else{const step=Math.min(b.speed*dt,l);b.model.position.x+=vx/l*step;b.model.position.z+=vz/l*step;b.model.rotation.y=Math.atan2(vx,vz)}b.distance=this.routeDistance(b.next,b.model.position.x,b.model.position.z);animateCharacter(b.model,dt,{move:1,cycle:true})}
if(now-this.lastHud>140){this.ui.raceHud(m);this.lastHud=now}if(m.next===ROUTE.length){const rank=1+m.bots.filter(b=>b.next===ROUTE.length).length;this.endMatch(rank===1,false,'Finis! Peringkat '+rank+'/4 · '+m.time.toFixed(1)+' detik',rank)}else if(m.time>180)this.endMatch(false,false,'Waktu balapan habis',0)}
startPanco(local){
  if(this.mode!=='world')return;
  // Siapkan dua aktor sebelum mengganti tampilan, supaya kegagalan tidak mengunci kota.
  let m;
  try{m=makePanco(this.profile,local,!this.renderer?.isSoftware)}
  catch(err){
    console.error('ANAK RANTAU · panco',err);
    this.ui.toast(this.trial?'Panco belum bisa dibuka. Coba latihan lain.':'Panco belum bisa dibuka. Kamu tetap bisa menjelajah.');
    return
  }
  this.save();this.prepareMatch();this.match=m;this.mode='panco';this.ui.playing(false);
  const exit=el('pancoExit');
  exit.title=this.trial?'Halaman awal':'Kembali ke kota';
  exit.setAttribute?.('aria-label',exit.title);text('pancoBack',this.trial?'Halaman awal':'Ke kota');
  text('pancoA',m.actors[0].name);text('pancoB',local?'Pemain 2':'Bambang · AI');
  hide('pancoOverlay',false);el('game').classList.toggle('pancoLive',true);
  if(this.renderer){
    el('pancoStage').prepend(el('scene'));el('scene').setAttribute('aria-label','Dua pemain di meja panco');
    this.renderer.toneMapping=T.NoToneMapping;
    this.pancoSizer.observe(el('pancoStage'));this.display.controls()
  }
  this.renderPanco();this.resizePanco()
}
resizePanco(){
  if(this.mode!=='panco'||!this.renderer)return;
  const stage=el('pancoStage'),w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const r=this.renderer,k=r.isSoftware?Math.min(1,Math.sqrt(460000/(w*h))):1;
  r.setSize(Math.round(w*k),Math.round(h*k),false);framePanco(this.match,w/h);
  this.match.forceDraw=true
}
pancoTap(i){
  if(this.mode!=='panco'||!pushPanco(this.match,i,this.profile.fitness,performance.now()))return;
  this.sfx(160+i*65);this.renderPanco()
}
pausePanco(){
  const m=this.match;if(this.mode!=='panco'||m.phase==='result')return;
  m.paused=!m.paused;this.input.reset();this.renderPanco()
}
renderPanco(){
  const m=this.match,done=m.phase==='result';
  el('pancoFill').style.width=m.value+'%';text('pancoTime',Math.ceil(m.time));
  const state=[m.phase,m.paused,m.winner,this.touch,this.input.gamepadActive].join('/');
  if(m.view===state)return;m.view=state;
  const pause=el('pancoPause'),off=done||m.paused;
  el('pancoLeft').setAttribute?.('aria-label',m.local?'Dorong pemain satu, J':'Dorong, J');
  el('pancoRight').setAttribute?.('aria-label','Dorong pemain dua, L');
  hide('pancoLeft',off);hide('pancoRight',off||!m.local);
  hide('pancoAgain',!done);hide('pancoBack',!done);hide('pancoPause',done);
  el('pancoFoot').classList.toggle('two',m.local&&!off);
  el('pancoFoot').classList.toggle('finished',done);
  el('pancoFoot').classList.toggle('paused',m.paused);
  pause.title=m.paused?'Lanjutkan':'Jeda';
  pause.setAttribute?.('aria-label',pause.title);
  pause.querySelector?.('path').setAttribute('d',m.paused?'M7 5 18 12 7 19Z':'M8 5v14m8-14v14');
  let label=this.touch?'Ketuk sisi masing-masing':'Tekan J dan L berulang';
  if(!m.local)label=this.touch?'Ketuk Dorong berulang':'Tekan J berulang atau klik Dorong';

  if(m.phase==='live')label=m.local?'Terus dorong!':this.touch?'Terus ketuk!':'Terus tekan J!';
  if(this.input.gamepadActive)label=m.local?'P1 dan P2 · Tekan ✕ berulang':'Tekan ✕ berulang · Options untuk jeda';
  if(m.paused)label=this.input.gamepadActive?'Dijeda · Options untuk lanjut':'Dijeda · Tekan ▶ untuk lanjut';
  if(done){
    const who=m.winner<0?'Seri':m.winner===0?(m.local?'Pemain 1 menang':'Kamu menang'):m.local?'Pemain 2 menang':'Bambang menang';
    label=who+(this.trial?' · Latihan':!m.local&&m.winner===0?' · Rp1.200 · +35 EXP':'')
  }
  text('pancoHint',label)
}
pancoUpdate(dt){
  const m=this.match;
  if(this.input.take('escape'))return this.leavePanco();
  if(this.input.take('p'))this.pausePanco();
  if(this.input.take('j'))this.pancoTap(0);
  if(this.input.take('l'))this.pancoTap(1);
  if(m.paused&&!m.forceDraw)return;
  let ended=false;
  for(let remaining=dt;remaining>0;remaining-=.08){
    if(stepPanco(m,Math.min(.08,remaining))){ended=true;break}
  }
  if(ended){
    if(!this.trial&&!m.local&&m.winner===0){this.profile.panco++;this.reward(1200,35)}
    this.sfx(m.winner===0?480:117)
  }
  this.renderPanco();
  if(!m.paused)posePanco(m,Math.min(dt,.1));
  if(this.renderer){
    if(m.forceDraw&&this.renderer.isSoftware)this.renderer.last=-1;
    this.renderer.render(m.scene,m.camera);m.forceDraw=false
  }
}
leavePanco(){
  if(this.mode!=='panco')return;
  this.pancoSizer?.disconnect();
  disposePanco(this.match);this.match=null;this.mode='world';
  hide('pancoOverlay');el('game').classList.toggle('pancoLive',false);
  if(this.renderer){
    this.renderer.toneMapping=T.ACESFilmicToneMapping;el('game').prepend(el('scene'));
    el('scene').setAttribute('aria-label','Dunia game 3D');this.resize()
  }
  if(this.trial)return this.restoreTitle();
  this.input.reset();this.ui.playing(true);this.snapCamera();this.save()
}
endMatch(won,cancel=false,label='',rank=0){if(this.mode==='panco')return this.leavePanco();const m=this.match;if(!m)return;if(this.trial)return this.leaveTrial(cancel,label);let cash=0,xp=0,bonus=null;if(!cancel){if(m.type==='fight'&&!m.local&&won){this.profile.wins++;
    if(m.champion){bonus=awardWin(this.profile,m.champion);cash=bonus.cash;xp=bonus.xp}
    else{cash=1800;xp=55}}else if(m.type==='race'&&rank>0){this.profile.races++;cash=rank===1?2500:650;xp=rank===1?65:28}}if(m.opp){
    resetFighter(this.player);releaseRig(m.opp);quietArena(this);
    const c=this.impactCanvas;if(c)c.getContext('2d')?.clearRect(0,0,c.width,c.height)
  }if(m.bike)releaseRig(m.bike);for(const b of m.bots||[])releaseRig(b.model);this.world.checkpoint.visible=false;this.match=null;this.mode='world';this.moveAmount=0;this.player.position.copy(this.returnPos||new T.Vector3(8,.02,11));this.player.rotation.y=this.returnYaw||0;this.player.userData.body.position.y=0;hide('matchHud');hide('pancoOverlay');this.ui.playing(true);this.snapCamera();this.input.reset();this.reward(cash,xp);
  if(!cancel&&m.champion){this.ui.jawaraResult(m,bonus);return}
  if(!cancel){this.ui.modal('Hasil kompetisi',[para(label||'Pertandingan selesai'),para(cash||xp?'Hadiah: Rp'+cash.toLocaleString('id-ID')+' · +'+xp+' EXP':m.local?'Pertandingan lokal tidak menambah uang atau EXP.':'Tidak ada hadiah kali ini.'),button('Kembali ke kota',()=>this.ui.close())],'PERTANDINGAN SELESAI')}}
update(dt,now){
if(this.input.poll?.(this,dt))return;
if(this.net?.wire&&this.mode!=='world'&&this.profile)this.net.tick(now,this.profile,{...this.pose(),visible:false,gesture:null,fun:false});
if(this.football?.active)return this.football.step(Math.min(.25,this.elapsed||dt));
if(this.mode==='start'){if(this.input.take('escape')&&this.ui.open)this.ui.close();return}
if(this.mode==='creator'){this.creator.render(dt,now);return}
if(this.mode==='market')return this.market.update(dt);
if(this.mode==='bambu')return this.festival.update(this.elapsed||dt);
if(this.mode==='roster')return this.roster.update(dt);
if(this.mode==='panco'){this.pancoUpdate(Math.min(1,this.elapsed||dt));return}
if(this.input.take('escape')){if(this.ui.open)this.ui.close();else if(this.talking){this.talking=null;this.ui.speech()}else this.ui.menu()}
if(!this.ui.open){if(this.mode==='world')this.worldMove(dt);else if(this.mode==='fight')this.fightUpdate(dt,now);else if(this.mode==='race')this.raceUpdate(dt,now);if(this.mode==='bambu'||this.mode==='start'||this.mode==='roster'||this.mode==='market'||this.mode==='panco'||this.mode==='creator')return;this.world.update(dt,this.mode==='world'?this.player.position:null,this.profile)}
if(this.mode==='fight'){
  duelCamera(this.match,this.camera,dt,this.reducedMotion)
}else this.worldCamera(dt)
for(const r of this.remotes.values()){
  const v=r.pose,nowPeer=this.net.wire?.now()??Date.now(),age=nowPeer-v.ts,model=r.model;
  model.visible=this.mode==='world'&&!(age>15000);
  if(!model.visible)continue;
  const point=model.position,gap=Math.hypot(point.x-v.x,point.z-v.z);
  // Perjalanan cepat tidak membuat tubuh meluncur melewati rumah atau pagar.
  const snap=gap>3.2,blend=snap?1:1-Math.exp(-dt*11);
  point.x+=(v.x-point.x)*blend;point.z+=(v.z-point.z)*blend;
  point.y=ground(point.x,point.z);
  model.rotation.y=angle(model.rotation.y,v.yaw,blend);
  const pace=snap||age>530?0:clamp(Number(v.move)||0,0,1.3);
  r.gait=snap?0:(r.gait||0)+(pace-(r.gait||0))*(1-Math.exp(-dt*19));
  animateCharacter(model,dt,{move:r.gait,terrain:true});
  if(this.net?.wire)gesturePose(model,v,nowPeer)
}
if(this.mode==='world')this.ui.peers?.(closestPeer(this));else hide('peerDock');
if(this.mode==='world'){this.net.tick(now,this.profile,this.pose());if(now-this.lastSave>4500){this.save();this.lastSave=now}}
if(now-this.lastMap>150){this.ui.drawMap();this.lastMap=now}
clearSight(this.world.postsInView,this.camera.position,this.player.position,
  this.mode==='fight'?this.match.opp.position:this.mode==='world'?this.talking?.model.position:null);
for(const c of this.world.fans)c.visible=this.mode==='fight'&&c.position.distanceTo(this.camera.position)>2.74;
for(const ring of this.world.markers||[])ring.visible=this.mode==='world';
const sky=this.world.sky;
sky.position.x=this.camera.position.x;sky.position.z=this.camera.position.z;
for(const label of this.world.labels){
  const d=label.position.distanceTo(this.camera.position);
  label.visible=this.mode==='world'&&d>4.6&&d<30;
  label.scale.setScalar(Math.min(1,d/14)*2.9);label.scale.y=label.scale.x/4
}
this.renderer.render(this.world.scene,this.camera);
if(this.mode==='fight'&&this.impactCanvas){
  const game=el('game');
  paintDuel(this.impactCanvas,this.match,this.camera,game.clientWidth,game.clientHeight,this.reducedMotion)
}
}
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
  const game=new Game();window.__AR_GAME__=game;
  for(const id of ['guide','coverJawara','quickFight','quickBall','quickPanco','quickRace','coverAudio','startBtn','continueBtn','coverScreen'])el(id).disabled=false;
  el('start').setAttribute('aria-busy','false');
}
