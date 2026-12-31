import {el,text,hide,button,menuItem,para} from './ui.js';
import {GAMES,createPlay,pressPlay,tickPlay,makeProps,enact,clearProps,distanceRun,totalSteps} from './permainan.js';
import {BambooMesh,HAMLETS} from './bambu.js';
import {ground} from './streets.js';
import {resetFighter} from './fight-pose.js';
import {BambooPair} from './bambu-room.js';
import {makeCharacter,releaseRig,animateCharacter} from './character.js';

const seconds=x=>x.toFixed(2).replace('.',',')+' dtk';
const label=(id,best)=>id==='gasing'?seconds(best/100):best+' poin';
const gameName=id=>GAMES.find(g=>g.id===id)?.name;
const set=(id,value)=>{if(el(id).textContent!==value)text(id,value)};
// Bunyi benturan pendek. Dua rongga kentongan punya frekuensi resonansi berbeda.
function tapWood(g,side,id){
  if(!g.sound)return;
  try{
    const ctx=g.audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const now=ctx.currentTime,hard=id==='kentong',duration=hard?.28:.126;
    const base=hard?(side?590:316):id==='egrang'?174:248;
    for(const [ratio,amp] of [[1,.14],[2.63,.048],[4.87,.024]]){
      const src=ctx.createOscillator(),vol=ctx.createGain();
      src.frequency.setValueAtTime(base*ratio*1.041,now);
      src.frequency.exponentialRampToValueAtTime(base*ratio,now+.016);
      vol.gain.setValueAtTime(.0001,now);vol.gain.linearRampToValueAtTime(amp,now+.002);
      vol.gain.exponentialRampToValueAtTime(.0001,now+duration/Math.sqrt(ratio));
      src.connect(vol);vol.connect(ctx.destination);src.start(now);src.stop(now+duration+.01)
    }
  }catch{}
}
export class Festival{
  constructor(game){
    this.g=game;this.play=null;
    el('bbBack').onclick=()=>this.leave();
    el('bbPause').onclick=()=>this.pause();
    for(const [i,k] of ['bbLeft','bbRight'].entries()){
      const b=el(k);
      b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();this.press(i)};
      b.onclick=e=>{if(!e.detail)this.press(i)}
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&!this.pair)this.pause()})
  }
  list(place){
    const g=this.g;
    if(g.mode!=='world')return;
    const site=HAMLETS.find(p=>p.id===place?.id)||HAMLETS[+(g.player.position.x<0)];
    g.ui.modal(site.name,[
      menuItem('2P','Tanding berdua',g.net.wire?'Main 1 lawan 1 di ruang '+g.net.room:'Gabung dengan teman lewat Firebase atau Wi-Fi lokal',()=>this.duel(site)),
      ...GAMES.map(o=>{
        const best=g.profile.bambu?.[o.id];
        return menuItem(o.id==='egrang'?'↔':o.id==='gasing'?'◎':'Ⅱ',o.name,o.desc+(best?' Rekor '+label(o.id,best)+'.':''),()=>this.start(o.id,site))
      }),
      para('Pos ronda dan pagar kampung ini memakai bambu BosBambu.'),
      button('Kembali',()=>g.ui.close(),'secondary')
    ],'PERMAINAN TRADISIONAL')
  }
  duel(place){
    const g=this.g;
    if(g.mode!=='world')return;
    const site=place||HAMLETS[+(g.player.position.x<0)];
    if(!g.net.wire)return g.ui.online(false,()=>this.duel(site));
    g.ui.modal('Tanding berdua',[
      para('Pilih permainan yang sama di kedua perangkat. Kalian akan bertemu di kampung pemain pertama.'),
      ...GAMES.map((o,i)=>menuItem(['↔','◎','Ⅱ'][i],o.name,[
        '24 langkah dalam 34 detik. Salah pijak mengurangi poin.',
        'Tiga tarikan dalam 45 detik. Putaran terlama menang.',
        'Pola sama, 60 detik. Utamakan ketepatan, lalu kecepatan.'
      ][i],()=>this.start(o.id,site,true))),
      button('Kembali',()=>this.list(site),'secondary')
    ],'1 LAWAN 1  /  RUANG '+g.net.room)
  }
  start(id,place,versus=false){
    const g=this.g;
    if(g.mode!=='world'||this.play||!GAMES.some(o=>o.id===id)||!HAMLETS.includes(place))return;
    if(versus&&!g.net.wire)return this.duel(place);
    g.ui.close();g.save();g.prepareMatch();g.ui.playing(false);
    g.gesture=null;g.nudge=null;g.net.last=-Infinity;
    this.pair=versus?new BambooPair(g.net.wire,g.profile,id,HAMLETS.indexOf(place)):null;
    if(this.pair)this.pair.join();
    hide('bbPause',versus);hide('bbRival',!versus);
    el('bbGame').classList.toggle('versus',versus);
    this.site=place;this.yaw=g.input.orbit;this.lift=g.input.lift;
    this.play=createPlay(id);this.props=makeProps(g.player,id);
    g.mode='bambu';g.input.reset();g.display.controls();g.moveAmount=0;
    g.world.update(0,null,g.profile);
    for(const r of g.remotes.values())r.model.visible=false;
    for(const obj of [...g.world.markers,...g.world.labels,...g.world.fans])obj.visible=false;
    for(const b of g.world.postsInView)b.model.visible=true;
    hide('bbGame',false);el('bbGame').dataset.play=id;
    set('bbTitle',gameName(id));set('bbDistrict',place.town+'  /  BosBambu');
    hide('bbRight',id==='gasing');hide('bbGauge',id!=='gasing');
    this.widgets();this.pose(0)
  }
  press(i){
    if(!this.play||this.g.ui.open||this.play.done)return;
    if(this.pair){this.pair.press(i);return}
    const m=this.play;
    pressPlay(m,i);this.widgets()
  }
  pause(){
    const g=this.g;
    if(!this.play||g.ui.open||this.play.done)return;
    if(this.pair)return;
    g.ui.modal('Permainan dijeda',[
      button('Lanjutkan',()=>g.ui.close()),
      button('Ulangi',()=>this.again(),'secondary'),
      button('Kembali ke kota',()=>this.leave(),'secondary')
    ],gameName(this.play.id).toUpperCase())
  }
  finish(){
    const g=this.g,m=this.play;
    if(m.finished)return;
    m.finished=true;
    const p=g.profile,old=p.bambu?.[m.id]||0,best=Math.max(old,m.score);
    if(best>old){p.bambu={...p.bambu,[m.id]:best};g.save()}
    if(this.pair){
      const r=this.pair,other=r.other.m;
      const describe=(s,t)=>s.id==='egrang'?s.steps+' langkah · '+s.score+' poin':
        s.id==='gasing'?seconds(s.best):s.round+' pola · '+s.score+' poin · '+seconds(t/60);
      const title=r.result===0?'Hasil seri':r.result>0?'Kamu menang!':r.rival.name+' menang';
      g.ui.modal(title,[
        para('Kamu · '+describe(m,r.mine.tick)),para(r.rival.name+' · '+describe(other,r.other.tick)),
        ...(best>old?[para('Rekor pribadimu · '+label(m.id,best))]:[]),
        button('Tanding ulang',()=>{const site=this.site;this.leave();this.start(m.id,site,true)}),
        button('Pilih permainan',()=>{const site=this.site;this.leave();this.duel(site)},'secondary'),
        button('Kembali ke kota',()=>this.leave(),'secondary')
      ],'1 LAWAN 1  /  '+gameName(m.id).toUpperCase());
      return
    }
    const msg=m.id==='egrang'?m.steps+' langkah · '+seconds(m.elapsed)+' · '+m.mistakes+' salah pijak':
      m.id==='gasing'?'Putaran terlama dari tiga tarikan · '+seconds(m.best):
      m.round+' dari 3 pola · '+m.mistakes+' kesalahan';
    g.ui.modal(m.won?best>old?'Rekor baru!':'Tantangan selesai':m.id==='egrang'?'Waktu habis':'Coba pola baru',[
      para(msg),...(best?[para('Rekor pribadi · '+label(m.id,best))]:[]),
      button('Main lagi',()=>this.again()),
      button('Pilih permainan',()=>{const site=this.site;this.leave();this.list(site)},'secondary'),
      button('Kembali ke kota',()=>this.leave(),'secondary')
    ],gameName(m.id).toUpperCase())
  }
  again(){
    const g=this.g;
    if(!this.play)return;
    this.play=createPlay(this.play.id);g.ui.close();this.widgets();this.pose(0)
  }
  leave(){
    const g=this.g;
    if(!this.play||g.mode!=='bambu')return;
    this.pair?.close();this.pair=null;
    if(this.foe){clearProps(this.foe.props);releaseRig(this.foe.actor);this.foe=null}
    clearProps(this.props);this.props=null;this.play=null;
    hide('bbGame');g.ui.close();g.mode='world';
    g.player.position.copy(g.returnPos);g.player.rotation.y=g.returnYaw;
    g.input.orbit=this.yaw;g.input.lift=this.lift;
    resetFighter(g.player);animateCharacter(g.player,0,{terrain:true});
    g.input.reset();g.ui.playing(true);g.ui.update();g.snapCamera();g.save();
    for(const ring of g.world.markers)ring.visible=true;
    g.net.last=-Infinity
  }
  widgets(){
    const m=this.play,g=this.g;
    if(!m)return;
    const stilts=m.id==='egrang',top=m.id==='gasing',pad=g.input.gamepadActive;
    const keys=g.touch?['','']:pad?[top?'✕':'□','○']:['J','L'];
    const low=stilts?'Kiri':top?'Tarik':'Panjang',high=stilts?'Kanan':'Pendek';
    set('bbKeyA',keys[0]);set('bbKeyB',keys[1]);
    set('bbA',low);set('bbB',high);
    let hint,score,progress;
    if(stilts){
      hint=m.steps||m.phase==='step'?'Langkah '+(m.side?'kanan':'kiri'):'Mulai dari kaki kiri';
      score=m.steps+' / '+totalSteps+'   ·   '+Math.max(0,Math.ceil(34-m.elapsed))+' dtk';
      progress=(m.steps+m.swing)/totalSteps
    }else if(top){
      const spin=m.phase==='spin';
      hint=m.phase==='ready'?'Tarik saat jarum di hijau':spin?'Gasing berputar':m.phase==='rest'?'Hasil '+seconds(m.last):'Tarik!';
      score=spin?seconds(m.spinTime):'Tarikan '+Math.min(3,m.round+1)+' / 3';
      progress=(m.round+(spin?Math.min(1,m.spinTime/4.4):0))/3;
      el('bbNeedle').style.left=m.power*100+'%';
      el('bbGauge').style.opacity=m.phase==='ready'?1:.37
    }else{
      const listen=m.phase==='listen',echo=m.phase==='echo';
      hint=m.phase==='ready'?'Tekan satu tombol untuk mulai':listen?'Ingat urutannya':echo?'Tirukan · '+m.answer+' / '+(m.round+3):m.phase==='repeat'?'Coba lagi':'Tepat!';
      if(listen&&m.lights.some(v=>v>.01))hint=m.lights[0]>0?'Panjang':'Pendek';
      score='Pola '+Math.min(3,m.round+1)+' / 3   ·   '+(3-m.mistakes)+' kesempatan';
      progress=m.round/3
    }
    if(m.notice>0)hint=m.tip;
    const match=this.pair;
    if(match){
      const foe=match.other?.m;
      let line='Ruang '+match.w.room;
      if(!foe){
        hint=match.stage==='joining'?'Menghubungkan…':'Menunggu teman · '+match.w.room;
        score='1 / 2 pemain'
      }else{
        line=(match.rival.name.length>12?match.rival.name.slice(0,11)+'…':match.rival.name)+'  ·  '+(stilts?foe.steps+' / 24':top?seconds(foe.best):foe.round+' / 3 pola');
        if(match.count)hint='Mulai dalam '+Math.min(3,match.count);
        else if(!m.done&&foe.done)line+=' · selesai';
        if(m.done)hint=match.peerDone?'Menghitung hasil…':'Menunggu hasil lawan';
        if(stilts)score='Kamu  ·  '+m.steps+' / 24';
        if(top&&!m.done)score='Kamu  ·  '+(m.phase==='spin'?seconds(m.spinTime):Math.min(3,m.round+1)+' / 3');
        if(!stilts&&!top)score='Pola '+Math.min(3,m.round+1)+' / 3 · '+(3-m.mistakes)+' kesempatan'
      }
      set('bbVersus',line);set('bbTime',foe?match.remaining+' dtk':'1 lawan 1')
    }
    set('bbHint',hint);set('bbScore',score);
    el('bbGame').classList.toggle('waiting',!!match&&match.stage!=='playing');
    el('bbProgress').style.transform='scaleX('+Math.min(1,progress)+')';
    for(let i=0;i<2;i++){
      const b=el(i?'bbRight':'bbLeft');
      b.classList.toggle('lit',stilts?m.side===i:top?m.phase==='ready'&&Math.abs(m.power-.77)<.11:m.lights[i]>0)
    }
  }
  pose(dt){
    const g=this.g,m=this.play,p=g.player,dx=this.site.offset,cam=g.camera;
    const wide=Math.max(1,1.42/cam.aspect);
    const foe=this.foe;
    const h=g.reducedMotion?0:.04*Math.sin(m.clock*1.67);
    if(m.id==='egrang'){
      const x=dx+25.52-distanceRun(m),z=foe?38.65:39.18;
      p.position.set(x,ground(x,z),z);p.rotation.y=-Math.PI/2;
      if(foe){
        const otherX=dx+25.52-distanceRun(this.pair.other.m);
        foe.actor.position.set(otherX,ground(otherX,39.71),39.71);foe.actor.rotation.y=p.rotation.y;
        // Arah kamera sejajar garis lintasan. Kedua jalur tetap terbaca ketika disalip.
        const leader=Math.min(x,otherX);
        cam.position.set(leader-4.56*wide,1.73+h,39.15);
        cam.lookAt(leader+.38,1.12,39.18)
      }else{
        cam.position.set(x-4.12*wide,1.62+h,z-2.57*wide);
        cam.lookAt(x-.52,1.18,z)
      }
    }else if(foe){
      const x=dx+13.42,z=40.07,top=m.id==='gasing';
      p.position.set(x+.836,ground(x+.836,z),z);p.rotation.y=Math.PI;
      foe.actor.position.set(x-.836,ground(x-.836,z),z);foe.actor.rotation.y=Math.PI;
      cam.position.set(x,top?2.07+h:1.69+h,z-(top?3.36:3.69)*wide);cam.lookAt(x,top?1.05:1.2,z-.4)
    }else if(m.id==='gasing'){
      const x=dx+14.78,z=39.99;
      p.position.set(x,ground(x,z),z);p.rotation.y=Math.PI;
      const spin=m.phase==='spin'&&!g.reducedMotion?Math.min(1,m.phaseTime*2.3,m.speed*.21):0;
      cam.position.set(x-(1.44-.31*spin)*wide,1.81+h,z-(2.8-.4*spin)*wide);
      cam.lookAt(x,1.12-.03*spin,z-.46)
    }else{
      const x=dx+13.41,z=40.11;
      p.position.set(x,ground(x,z),z);p.rotation.y=Math.PI;
      cam.position.set(x+.37*wide,1.73+h,z-3.46*wide);
      cam.lookAt(x,1.21,z-.21)
    }
    if(foe)enact(foe.actor,foe.props,this.pair.other.m,dt);
    enact(p,this.props,m,dt);
    const world=g.world;world.sky.position.x=cam.position.x;world.sky.position.z=cam.position.z;
    world.village.update(dt)
  }
  updateMatch(dt){
    const g=this.g,r=this.pair;
    if(r.complete){if(!g.ui.open||g.input.take('escape'))this.leave();return}
    if(g.input.take('escape')){this.leave();return}
    r.step();
    if(r.error){
      const site=this.site;
      this.leave();
      g.ui.modal('Pertandingan berhenti',[
        para(r.error),button('Kembali ke kota',()=>g.ui.close()),
        button('Pilih permainan',()=>this.list(site),'secondary')
      ],'KAMPUNG BAMBU');
      return
    }
    if(r.mine){
      if(!this.foe){
        this.site=HAMLETS[r.town];
        const actor=makeCharacter(r.rival);g.world.scene.add(actor);
        this.foe={actor,props:makeProps(actor,this.play.id)};
        if(r.game==='egrang'){
          const mark=new BambooMesh();
          for(let i=0;i<24;i++){
            const a=i*Math.PI/12;
            mark.box(.347*Math.cos(a),.017,.347*Math.sin(a),.032,.009,.091,'#ffca4a',0,-a)
          }
          mark.build(this.props.root,'Lingkaran pemain')
        }
        set('bbDistrict',this.site.town+' / '+(r.game==='egrang'?'Cincin kuning':'Kamu di kiri'))
      }
      this.play=r.mine.m
    }
    const a=g.input.take('j','arrowleft',' '),b=g.input.take('l','arrowright');
    if(a)this.press(0);else if(b)this.press(1);
    if(this.play.sound!=null){tapWood(g,this.play.sound,this.play.id);this.play.sound=null}
    this.pose(Math.min(.1,dt));this.widgets();g.renderer.render(g.world.scene,g.camera);
    if(r.complete)this.finish()
  }
  update(dt){
    const g=this.g,m=this.play;
    if(this.pair)return this.updateMatch(dt);
    if(g.input.take('escape')){
      if(g.ui.open){if(m.done)this.leave();else g.ui.close()}
      else this.pause();
      return
    }
    if(g.ui.open)return;
    if(m.done)return this.leave();
    if(g.input.take('j','arrowleft',' '))this.press(0);
    if(g.input.take('l','arrowright'))this.press(1);
    for(let left=Math.min(.24,dt);left>0;left-=.02)tickPlay(m,Math.min(left,.02));
    if(m.sound!=null){tapWood(g,m.sound,m.id);m.sound=null}
    this.pose(dt);this.widgets();g.renderer.render(g.world.scene,g.camera);
    if(m.done)this.finish()
  }
}
