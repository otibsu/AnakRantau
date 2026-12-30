import * as T from '../vendor/three.module.min.js';
import {PLACES,ROUTE,STYLES,COLORS,initialProfile,normalize,unpackLook,loadProfile,saveProfile,level} from './data.js';
import {Creator} from './creator.js';
import {makeCharacter,animateCharacter,bicycle,releaseRig} from './character.js';
import {makeWorld,makeStudio,makeRenderer,canMove} from './world.js';
import {Input} from './input.js';
import {UI,el,hide,text,button,para} from './ui.js';
import {Network} from './net.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
function lookAt(a,b){a.rotation.y=Math.atan2(b.position.x-a.position.x,b.position.z-a.position.z)}
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
export class Game{
constructor(){
this.mode='start';this.profile=loadProfile();this.input=new Input();this.world=makeWorld();this.studio=makeStudio();this.renderer=makeRenderer(el('scene'));this.camera=new T.PerspectiveCamera(48,1,.065,200);this.target=new T.Vector3();this.player=makeCharacter(this.profile||initialProfile());this.world.scene.add(this.player);this.player.position.set(8,.02,11);this.sound=true;this.ui=new UI(this);this.creator=new Creator(this);this.netState='Offline';this.remotes=new Map();this.net=new Network(p=>this.updateRemotes(p),s=>{this.netState=s;if(this.onlineStatus?.isConnected)this.onlineStatus.textContent=s});this.route=ROUTE;this.near=null;this.lastSave=0;this.lastMap=0;this.lastHud=0;this.clock=new T.Clock();this.input.orbit=.38;this.player.rotation.y=-.3;this.bind();this.resize();this.frame=()=>{const dt=Math.min(.10,this.clock.getDelta());this.update(dt,performance.now());requestAnimationFrame(this.frame)};requestAnimationFrame(this.frame);
}
bind(){window.addEventListener('resize',()=>this.resize());window.addEventListener('pagehide',()=>this.save());window.addEventListener('beforeunload',()=>this.save());
el('pancoLeft').onclick=()=>this.pancoTap(0);el('pancoRight').onclick=()=>this.pancoTap(1);
}
resize(){if(this.mode==='creator')return this.creator.resize();const w=window.innerWidth,h=window.innerHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()}
showCreator(edit){this.creator.show(edit)}
enterWorld(){if(!this.profile)return;this.mode='world';this.match=null;hide('start');hide('creator');this.refreshCharacter();this.player.position.set(...[this.profile.position[0],.02,this.profile.position[1]]);if(!canMove(this.world,this.player.position.x,this.player.position.z))this.player.position.set(8,.02,11);this.input.orbit=1.31;this.player.rotation.y=this.input.orbit-Math.PI;this.input.reset();this.ui.playing(true);this.ui.update();this.snapCamera();this.save()}
goHome(){this.save();this.net.leave().catch(()=>{});this.mode='start';this.ui.playing(false);hide('start',false);this.creator.home();this.input.reset()}
refreshCharacter(){const old=this.player;this.player=makeCharacter(this.profile);this.player.position.copy(old.position);this.player.rotation.copy(old.rotation);releaseRig(old);this.world.scene.add(this.player)}
save(){if(!this.profile)return;if(this.mode==='world'){this.profile.position=[this.player.position.x,this.player.position.z]}saveProfile(this.profile);this.ui.update()}
reward(cash,xp){const old=level(this.profile);this.profile.cash+=cash;this.profile.xp+=xp;this.save();if(level(this.profile)>old)this.ui.toast('Level naik! LV. '+level(this.profile))}
travel(id){if(this.mode!=='world')return;const p=PLACES.find(x=>x.id===id);if(!p)return;this.player.position.set(p.x,.02,p.z);this.player.rotation.y=0;this.snapCamera();this.save()}
pose(){return{x:this.player.position.x,z:this.player.position.z,yaw:this.player.rotation.y,move:this.moveAmount||0}}
updateRemotes(players){const now=Date.now(), entries=Object.entries(players).filter(([,v])=>v&&Number.isFinite(v.x)&&Number.isFinite(v.z)&&Math.abs(v.x)<=44&&Math.abs(v.z)<=44&&Number.isFinite(v.yaw)&&(!v.updatedAt||now-v.updatedAt<90000)).slice(0,24);
const active=new Set(entries.map(([id])=>id));for(const [id,remote]of this.remotes)if(!active.has(id)){releaseRig(remote.model);this.remotes.delete(id)}for(const [id,v]of entries){let r=this.remotes.get(id),signature=[v.face,v.skin,v.hair,v.body,v.shirt,v.details].join('/');if(!r||r.signature!==signature){if(r)releaseRig(r.model);let model=makeCharacter(normalize({...v,...unpackLook(v.details),inventory:Object.keys(COLORS)}));model.position.set(v.x,.02,v.z);this.world.scene.add(model);r={model,signature};this.remotes.set(id,r)}r.pose=v;r.model.visible=this.mode==='world'}
}
sfx(freq=220){if(!this.sound)return;try{this.audio??=new (window.AudioContext||window.webkitAudioContext)();if(this.audio.state==='suspended')this.audio.resume().catch(()=>{});let o=this.audio.createOscillator(),g=this.audio.createGain();o.frequency.value=freq;o.type='triangle';g.gain.setValueAtTime(.045,this.audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.audio.currentTime+.10);o.connect(g);g.connect(this.audio.destination);o.start();o.stop(this.audio.currentTime+.11)}catch{}}
interact(){if(this.mode!=='world'||this.ui.open||!this.near)return;const p=this.near.id;this.sfx(460);if(p==='work')this.ui.work();else if(p==='gym')this.ui.training();else if(p==='arena')this.ui.arena();else if(p==='race')this.ui.race();else if(p==='panco')this.ui.panco();else if(p==='shop')this.ui.shop();else this.ui.profile()}
moveModel(model,dx,dz,dt,speed,bounds=null,coll=true){const x=model.position.x+dx*speed*dt,z=model.position.z+dz*speed*dt;const ok=(x,z)=>bounds?Math.abs(x-bounds.x)<bounds.r&&Math.abs(z-bounds.z)<bounds.r:coll?canMove(this.world,x,z):Math.abs(x)<43&&Math.abs(z)<43;if(ok(x,model.position.z))model.position.x=x;if(ok(model.position.x,z))model.position.z=z;if(Math.hypot(dx,dz)>.03)model.rotation.y=angle(model.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*12))}
worldMove(dt){const m=this.input.move();const a=this.input.orbit,dx=m.x*Math.cos(a)+m.z*Math.sin(a),dz=-m.x*Math.sin(a)+m.z*Math.cos(a);let run=this.input.down('shift','sprint');this.moveModel(this.player,dx,dz,dt,run?5.8:3.5);this.moveAmount=m.len*(run?1.3:1);animateCharacter(this.player,dt,{move:this.moveAmount});let near=null,best=3.0;for(const p of PLACES){const d=Math.hypot(p.x-this.player.position.x,p.z-this.player.position.z);if(d<best){best=d;near=p}}this.near=near;this.ui.nearest(near);if(this.input.take('e','interact'))this.interact();}
snapCamera(){this.worldCamera(1,true)}
worldCamera(dt,snap=false){
  const p=this.player.position,travel=this.mode==='race',a=this.input.orbit;
  const range=travel?6:4.05;
  const sx=Math.sin(a),sz=Math.cos(a);
  let reach=range;
  // Intersect the entire camera arm with the padded footprint of every building.
  for(const b of this.world.coll){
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
  this.target.set(p.x,1.11+.48*close,p.z);
  this.camera.position.set(p.x+sx*d,travel?3.6:2.04+.34*close,p.z+sz*d);
  this.camera.lookAt(this.target)
}
prepareMatch(){this.returnPos=this.player.position.clone();this.returnYaw=this.player.rotation.y;this.input.reset();this.ui.nearest(null);hide('quest');hide('mapHud');hide('prompt');this.near=null}
startFight(local){this.prepareMatch();this.mode='fight';const opp=makeCharacter({shirt:'brick',face:1,cut:2,skin:2,hair:0,body:1.09});this.world.scene.add(opp);this.player.position.set(23.6,.33,26);opp.position.set(26.4,.33,26);lookAt(this.player,opp);lookAt(opp,this.player);this.camera?.position.set(25.7,2.65,26+Math.max(4.2,5/(this.camera.aspect*.79)));this.match={type:'fight',local,opp,hp:[100,100],time:60,cool:[0,0],attack:[0,0],block:[false,false],move:[0,0],aiWait:.35,style:[this.profile.style,'Boxing']};this.ui.fightHud(this.match);this.ui.toast(local?'P2: tombol panah · U/I':'J / A: serang · K / B: tangkis');}
fightAttack(i){const m=this.match;if(m.cool[i]>0)return;const a=i?m.opp:this.player,b=i?this.player:m.opp,st=STYLES[m.style[i]];m.cool[i]=st.cooldown;m.attack[i]=1;lookAt(a,b);if(dist(a,b)<=st.range){const fitness=i?1:this.profile.fitness;let dmg=st.damage*(.94+fitness*.06)*(m.block[1-i] ? .25 : 1);m.hp[1-i]-=dmg;this.sfx(m.block[1-i]?145:85);const push=b.position.clone().sub(a.position).setY(0).normalize();this.moveModel(b,push.x,push.z,.085,2.5,{x:25,z:26,r:3.7},false)}else this.sfx(260)}
fightUpdate(dt,now){const m=this.match,bounds={x:25,z:26,r:3.7};m.time-=dt;m.cool=m.cool.map(x=>Math.max(0,x-dt));m.attack=m.attack.map(x=>Math.max(0,x-dt*3.0));const a=this.input.move();m.move[0]=a.len;m.block[0]=this.input.down('k','block');this.moveModel(this.player,a.x,a.z,dt,m.block[0]?1.1:2.5,bounds,false);
if(m.local){const b=this.input.move(true);m.move[1]=b.len;m.block[1]=this.input.down('i');this.moveModel(m.opp,b.x,b.z,dt,m.block[1]?1.1:2.5,bounds,false)}
else{
const d=dist(this.player,m.opp);const dx=this.player.position.x-m.opp.position.x,dz=this.player.position.z-m.opp.position.z;const den=Math.max(.1,Math.hypot(dx,dz));m.move[1]=d>1.4 ? .8 : 0;m.block[1]=m.attack[0]>.45&&m.cool[1]<.08&&Math.sin(now*.002)>0.35;if(d>1.45)this.moveModel(m.opp,dx/den,dz/den,dt,1.65,bounds,false);m.aiWait-=dt;if(d<1.8&&m.aiWait<0&&!m.block[1]){this.fightAttack(1);m.aiWait=.55+Math.random()*.55}
}
if(this.input.down('j','attack')&&!m.block[0])this.fightAttack(0);if(m.local&&this.input.down('u')&&!m.block[1])this.fightAttack(1);
if(dist(this.player,m.opp)<.75){let dx=this.player.position.x-m.opp.position.x,dz=this.player.position.z-m.opp.position.z;if(Math.abs(dx)+Math.abs(dz)<.01)dx=.1;const l=Math.hypot(dx,dz);this.moveModel(this.player,dx/l,dz/l,dt,1.1,bounds,false);this.moveModel(m.opp,-dx/l,-dz/l,dt,1.1,bounds,false)}
lookAt(this.player,m.opp);lookAt(m.opp,this.player);animateCharacter(this.player,dt,{move:m.move[0],attack:m.attack[0],block:m.block[0],fight:true,style:m.style[0]});animateCharacter(m.opp,dt,{move:m.move[1],attack:m.attack[1],block:m.block[1],fight:true,style:m.style[1]});this.moveAmount=m.move[0];if(now-this.lastHud>105){this.ui.fightHud(m);this.lastHud=now}if(m.hp[0]<=0||m.hp[1]<=0||m.time<=0){let winner=m.hp[0]===m.hp[1]?'draw':m.hp[0]>m.hp[1]?'p1':'p2';this.endMatch(winner==='p1',false,winner==='draw'?'Seri':winner==='p1'?'Kamu menang':m.local?'Pemain 2 menang':'Lawan menang')}}
startRace(){this.prepareMatch();this.mode='race';hide('mapHud',false);this.player.position.set(ROUTE[0][0],.02,ROUTE[0][1]);this.player.rotation.y=Math.PI;this.input.orbit=.0;const bike=bicycle();this.player.add(bike);let bots=[];for(let i=0;i<3;i++){const model=makeCharacter({shirt:['brick','navy','orange'][i],skin:i,hair:i});const b=bicycle();model.add(b);model.position.set(-33+(i-1)*.95,.02,5+i*.75);this.world.scene.add(model);bots.push({model,next:1,distance:0,speed:[6.9,7.55,6.45][i]})}this.match={type:'race',bike,bots,next:1,time:0,distance:0,finished:false};this.setCheckpoint();this.snapCamera();this.ui.raceHud(this.match);this.ui.toast('Lomba dimulai! Ikuti checkpoint hijau.')}
setCheckpoint(){const p=ROUTE[this.match.next];if(!p){this.world.checkpoint.visible=false;return}this.world.checkpoint.position.set(p[0],1.2,p[1]);const prev=ROUTE[this.match.next-1];this.world.checkpoint.rotation.y=Math.atan2(p[0]-prev[0],p[1]-prev[1]);this.world.checkpoint.visible=true}
routeDistance(n,x,z){let d=0;for(let i=1;i<n;i++)d+=Math.hypot(ROUTE[i][0]-ROUTE[i-1][0],ROUTE[i][1]-ROUTE[i-1][1]);if(n>=ROUTE.length)return d;const a=ROUTE[n-1],b=ROUTE[n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return d+clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,l)}
raceUpdate(dt,now){const m=this.match;m.time+=dt;const inp=this.input.move(),a=this.input.orbit,dx=inp.x*Math.cos(a)+inp.z*Math.sin(a),dz=-inp.x*Math.sin(a)+inp.z*Math.cos(a);const fast=this.input.down('shift','sprint');this.moveModel(this.player,dx,dz,dt,fast?10.1:7.4);this.moveAmount=inp.len;animateCharacter(this.player,dt,{move:inp.len,cycle:true});
const p=ROUTE[m.next];if(p&&Math.hypot(this.player.position.x-p[0],this.player.position.z-p[1])<3){m.next++;this.setCheckpoint();this.sfx(480)}m.distance=this.routeDistance(m.next,this.player.position.x,this.player.position.z);
for(const b of m.bots){const t=ROUTE[b.next];if(!t)continue;const vx=t[0]-b.model.position.x,vz=t[1]-b.model.position.z,l=Math.hypot(vx,vz);if(l<.4)b.next++;else{const step=Math.min(b.speed*dt,l);b.model.position.x+=vx/l*step;b.model.position.z+=vz/l*step;b.model.rotation.y=Math.atan2(vx,vz)}b.distance=this.routeDistance(b.next,b.model.position.x,b.model.position.z);animateCharacter(b.model,dt,{move:1,cycle:true})}
if(now-this.lastHud>140){this.ui.raceHud(m);this.lastHud=now}if(m.next===ROUTE.length){const rank=1+m.bots.filter(b=>b.next===ROUTE.length).length;this.endMatch(rank===1,false,'Finis! Peringkat '+rank+'/4 · '+m.time.toFixed(1)+' detik',rank)}else if(m.time>180)this.endMatch(false,false,'Waktu balapan habis',0)}
startPanco(local){this.prepareMatch();this.mode='panco';this.player.position.set(-18.15,.02,24);const opp=makeCharacter({shirt:'cream',skin:1,hair:2});opp.position.set(-15.85,.02,24);this.world.scene.add(opp);lookAt(this.player,opp);lookAt(opp,this.player);this.match={type:'panco',local,opp,value:50,time:15,last:[0,0],aiWait:0};text('pancoA',this.profile.name);text('pancoB',local?'Pemain 2':'Bambang (AI)');text('pancoHint',local?'Ketuk J dan L atau dua tombol layar.':'Ketuk J atau tombol Dorong secara berulang.');hide('pancoRight',!local);hide('pancoOverlay',false);hide('mobile');this.renderPanco()}
pancoTap(i){const m=this.match;if(this.mode!=='panco'||i===1&&!m.local)return;const now=performance.now();if(now-m.last[i]<95)return;m.last[i]=now;m.value+=i===0?(2.5+(m.local?0:(this.profile.fitness-1)*.25)):-2.5;this.sfx(160+i*65);this.renderPanco()}
renderPanco(){if(!this.match)return;el('pancoFill').style.width=clamp(this.match.value,0,100)+'%';text('pancoTime',Math.max(0,Math.ceil(this.match.time)))}
pancoUpdate(dt){const m=this.match;m.time-=dt;if(this.input.take('j'))this.pancoTap(0);if(m.local&&this.input.take('l'))this.pancoTap(1);if(!m.local&&m.value>0&&m.value<100){m.aiWait-=dt;if(m.aiWait<0){m.value-=2.6;m.aiWait=.24+Math.random()*.22}}animateCharacter(this.player,dt,{block:true});animateCharacter(m.opp,dt,{block:true});this.renderPanco();if(m.value<=0||m.value>=100||m.time<=0){const win=m.value>50;this.endMatch(win,false,m.value===50?'Hasil seri':win?'Kamu menang':m.local?'Pemain 2 menang':'Lawan menang')}}
endMatch(won,cancel=false,label='',rank=0){const m=this.match;if(!m)return;let cash=0,xp=0;if(!cancel){if(m.type==='fight'&&!m.local&&won){this.profile.wins++;cash=1800;xp=55}else if(m.type==='race'&&rank>0){this.profile.races++;cash=rank===1?2500:650;xp=rank===1?65:28}else if(m.type==='panco'&&!m.local&&won){this.profile.panco++;cash=1200;xp=35}}if(m.opp)releaseRig(m.opp);if(m.bike)releaseRig(m.bike);for(const b of m.bots||[])releaseRig(b.model);this.world.checkpoint.visible=false;this.match=null;this.mode='world';this.player.position.copy(this.returnPos||new T.Vector3(8,.02,11));this.player.rotation.y=this.returnYaw||0;this.player.userData.body.position.y=0;hide('matchHud');hide('pancoOverlay');this.ui.playing(true);this.snapCamera();this.input.reset();this.reward(cash,xp);if(!cancel){this.ui.modal('Hasil kompetisi',[para(label||'Pertandingan selesai'),para(cash||xp?'Hadiah: Rp'+cash.toLocaleString('id-ID')+' · +'+xp+' EXP':m.local?'Pertandingan lokal tidak menambah uang atau EXP.':'Tidak ada hadiah kali ini.'),button('Kembali ke kota',()=>this.ui.close())],'PERTANDINGAN SELESAI')}}
update(dt,now){
if(this.mode==='start'){if(this.input.take('escape')&&this.ui.open)this.ui.close();return}
if(this.mode==='creator'){this.creator.render(dt,now);return}
if(this.input.take('escape')){if(this.mode==='panco')this.endMatch(false,true);else if(this.ui.open)this.ui.close();else this.ui.menu()}
if(!this.ui.open){if(this.mode==='world')this.worldMove(dt);else if(this.mode==='fight')this.fightUpdate(dt,now);else if(this.mode==='race')this.raceUpdate(dt,now);else if(this.mode==='panco')this.pancoUpdate(dt);this.world.update(dt)}
if(this.mode==='fight'){
  const a=this.player.position,b=this.match.opp.position;
  const mid=new T.Vector3((a.x+b.x)/2,1.33,(a.z+b.z)/2);
  const d=Math.max(4.2,1.95+a.distanceTo(b)*.72,(Math.abs(b.x-a.x)+2.2)/(this.camera.aspect*.79));
  const desired=new T.Vector3(mid.x+d*.15,2.03+d*.116,mid.z+d);
  if(this.camera.position.distanceTo(desired)>11)this.camera.position.copy(desired);
  else this.camera.position.lerp(desired,Math.min(1,dt*8));
  this.camera.lookAt(mid)
}else if(this.mode==='panco'){this.camera.position.lerp(new T.Vector3(-17,3.2,29),Math.min(1,dt*6));this.camera.lookAt(-17,1.1,24)}else this.worldCamera(dt)
for(const r of this.remotes.values()){r.model.visible=this.mode==='world';const v=r.pose;r.model.position.lerp(new T.Vector3(v.x,.02,v.z),Math.min(1,dt*8));r.model.rotation.y=angle(r.model.rotation.y,v.yaw,Math.min(1,dt*8));animateCharacter(r.model,dt,{move:clamp(Number(v.move)||0,0,1.3)})}
if(this.mode==='world'){this.net.tick(now,this.profile,this.pose());if(now-this.lastSave>4500){this.save();this.lastSave=now}}
if(now-this.lastMap>150){this.ui.drawMap();this.lastMap=now}
for(const c of this.world.fans)c.visible=this.mode==='fight';
const sky=this.world.sky;
sky.position.x=this.camera.position.x;sky.position.z=this.camera.position.z;
for(const label of this.world.labels){
  const d=label.position.distanceTo(this.camera.position);
  label.visible=this.mode==='world'&&d>4.6&&d<30;
  label.scale.setScalar(Math.min(1,d/14)*2.9);label.scale.y=label.scale.x/4
}
this.renderer.render(this.world.scene,this.camera);
}
}
if(typeof window!=='undefined'&&typeof document!=='undefined')try{const game=new Game();window.__AR_GAME__=game; // used by local smoke tests only; client-side progress is not authoritative
}catch(e){console.error(e);hide('fatal',false)}
