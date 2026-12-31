import {horizontal} from './display.js';
import * as T from '../vendor/three.module.min.js';
import {releaseRig,animateCharacter} from './character.js';
import {makeChampion} from './pesilat.js';
import {makeStudio,studioLight} from './world.js';
import {prepareExpression} from './head.js';
import {moveInfo} from './duel.js';
import {soundArena,unlockArena,quietArena} from './ringside.js';
import {smooth} from './surfaces.js';
import {poseFighter} from './fight-pose.js';
import {placePlayer} from './streets.js';
import {rupiah} from './data.js';
import {el,hide,text} from './ui.js';
import {JAWARA,CITIES,findJawara,opponents,beaten,unlocked,wonCity,prize,titleOf,suggested} from './jawara.js';

export function createPortrait(c,detail=true){
  const scene=makeStudio(),camera=new T.PerspectiveCamera(25,1,.035,15);
  studioLight(scene,c.city===0?2:0);
  const model=makeChampion(c,detail);scene.add(model);
  const state={style:c.style,hit:0,side:null,clock:0,guard:0,pace:0};
  const face=prepareExpression(model.userData.head,c.look);
  return {scene,camera,c,model,state,face}
}
// Contoh di ruang pilih memakai data serangan dan sendi yang sama dengan duel.
export function signature(c){
  const moves=[];let time=.34,lastJab=false;
  for(const key of c.sets[0]){
    const punch=key==='J';
    const action=moveInfo(c.style,punch?'punch':'kick',+lastJab,'DSRM'.indexOf(key));
    moves.push({action,at:time});
    time+=action.duration+.066;lastJab=punch&&!lastJab
  }
  return {moves,duration:time+.445}
}
export function posePortrait(b,aspect,clock,still=false,replay=null,turn=null){
  const {model,c,camera,state,face}=b;
  const t=still?0:clock,q=Math.sin(t*2.05),tilt=c.boss?.12:.23;
  state.clock=t;state.guard=.075+.065*q;
  state.strike=null;
  if(replay){
    const {moves,time,duration}=replay;
    const part=moves.find(o=>time>=o.at&&time<o.at+o.action.duration);
    const blend=still?1:smooth(Math.min(time,duration-time)/.32);
    if(part)state.strike={...part.action,age:time-part.at};
    model.rotation.y=.42+.69*blend;
    state.guard=.1*(1-blend);
    poseFighter(model,state,1.19);
    const drive=state.strike?Math.sin(Math.PI*state.strike.age/state.strike.duration):0;
    face(.16+.63*drive,0,0,drive*3.3,.07);
    const h=Math.max(.979,.895/aspect)*(1-blend)+Math.max(2.22,2.16/aspect)*blend;
    camera.aspect=aspect;const dist=h/(2*Math.tan(camera.fov*Math.PI/360));
    camera.position.set(.03+.21*blend,1.263-.16*blend,dist+.13);
    camera.lookAt(.047+.29*blend,1.278-.455*blend,.07);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    return
  }
  if(turn!==null||c.final){
    const full=turn!==null,rig=model.userData;
    rig.breath=1.87*t;
    animateCharacter(model,0,{});
    const blink=Math.pow(Math.max(0,Math.cos(1.91*t+1.5)),90);
    if(!full){
      rig.head.rotation.y-=.24+.05*q;rig.spine.rotation.y+=.055*Math.sin(t*.75);
      rig.head.rotation.x+=.047+.018*q;rig.arms[1].rotation.z+=.028*q
    }
    model.rotation.y=full?turn:.30+.059*Math.sin(t*.92);
    face(.045,.13+.04*q,blink,.15,0);
    camera.aspect=aspect;
    const h=full?Math.max(2.04,1.12/aspect):Math.max(.968,.84/aspect);
    const dist=h/(2*Math.tan(camera.fov*Math.PI/360));
    camera.position.set(0,full?1.13:1.425,dist+.1);
    camera.lookAt(0,full?.893:1.34,.025);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return
  }
  poseFighter(model,state);
  const rig=model.userData;
  model.rotation.y=.33+tilt*.39+(c.city?-.11:.10)+.075*Math.sin(t*.83);
  if(c.plan==='counter'||c.plan==='range')rig.arms[0].rotation.x+=.48;
  if(c.boss){
    rig.arms[0].rotation.x+=.38;rig.arms[1].rotation.x+=.59;
    rig.spine.rotation.y-=.156
  }
  if(c.plan==='weave')rig.spine.rotation.z+=.095;
  if(c.plan==='sweep')rig.arms[1].rotation.x+=.57;
  rig.head.rotation.y-=.30+.056*Math.sin(t*1.26);
  rig.head.rotation.x+=.032+.023*q;
  rig.spine.rotation.z+=.015*Math.cos(t*1.65);
  rig.arms[1].rotation.z+=.043*q;
  const blink=Math.pow(Math.max(0,Math.cos(1.95*t+1.5)),88);
  face(c.boss?.65:.30+.065*q,c.boss?.04:.28+.14*Math.sin(t),blink,.46+.35*q,c.boss?.23:.08);
  model.updateMatrixWorld(true);
  camera.aspect=aspect;
  const d=Math.max(.979,.895/aspect)/(2*Math.tan(camera.fov*Math.PI/360));
  camera.position.set(.03,1.263,d+.13);camera.lookAt(.047,1.278,.07);camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
}
const slots=[0,1,2,3];
const press=(id,v)=>el(id).setAttribute('aria-pressed',String(v));
export class Roster{
  constructor(game){
    this.g=game;
    this.observer=new ResizeObserver(()=>this.resize());
    el('coverJawara').onclick=()=>this.open('bosbambu');
    el('jBack').onclick=()=>this.close();
    el('jKarawang').onclick=()=>this.city(0);el('jBekasi').onclick=()=>this.city(1);
    el('jFinal').onclick=()=>this.city(2);
    el('jInspect').onclick=()=>this.inspect();
    const stage=el('jStage');
    stage.addEventListener('pointerdown',e=>{
      if(this.turn===null||e.target.closest('button'))return;
      stage.setPointerCapture(e.pointerId);
      this.drag={id:e.pointerId,x:horizontal(e),base:this.turn}
    });
    stage.addEventListener('pointermove',e=>{
      if(this.turn===null||this.drag?.id!==e.pointerId)return;
      this.turn=this.drag.base+(horizontal(e)-this.drag.x)*6/stage.clientWidth;
      this.manual=true
    });
    stage.addEventListener('lostpointercapture',()=>{this.drag=null});
    for(const n of slots)el('jSlot'+n).onclick=()=>this.select(opponents(this.current.city)[n]);
    el('jDemo').onclick=()=>this.showMove();
    el('jGo').onclick=()=>this.go();
    el('jMeet').onclick=()=>this.meet()
  }
  open(id){
    const g=this.g;
    if(g.trial||!['start','world'].includes(g.mode))return;
    this.origin=g.mode;this.practice=g.mode==='start';
    const city=!this.practice&&g.player.position.x>0?1:0;
    const who=findJawara(id)||suggested(g.profile,city);
    g.ui.close();
    if(!this.practice){g.save();g.prepareMatch()}
    g.mode='roster';g.ui.playing(false);g.display.controls();
    hide('start');hide('roster',false);el('game').classList.add('rosterLive');
    el('jStage').prepend(el('scene'));g.renderer.toneMapping=T.NoToneMapping;
    this.select(who);this.observer.observe(el('jStage'))
  }
  city(city){
    if(this.g.mode!=='roster'||this.current.city===city)return;
    this.select(suggested(this.g.profile,city))
  }
  select(c){
    const g=this.g;
    if(g.mode!=='roster'||!c||this.current===c)return;
    this.stopMove();if(this.view)releaseRig(this.view.model);
    this.current=c;this.clock=0;
    this.turn=null;this.drag=null;press('jInspect',false);el('jStage').classList.remove('turning');
    el('jName').closest('article').scrollTop=0;
    const p=g.profile,city=c.city,unlockedHere=unlocked(p,c)||(this.practice&&c.final),cleared=beaten(p,c);
    const group=opponents(city);
    this.view=createPortrait(c,!g.renderer.isSoftware);
    const count=region=>opponents(region).filter(r=>beaten(p,r)).length+' / 4';
    const award=prize(p,c);
    text('jCount0',count(0));text('jCount1',count(1));
    el('roster').dataset.city=String(city);
    press('jKarawang',city===0);press('jBekasi',city===1);press('jFinal',city===2);
    if(c.final){
      const n=JAWARA.filter(r=>beaten(p,r)).length;
      text('jRouteName',cleared?'Gelar Legenda Rantau':n===8?'Duel puncak terbuka':'Kemenangan di dua wilayah');
      text('jProgress',n+' / 8');
      el('jTrack').style.setProperty('--won',n*12.5+'%')
    }
    text('jTitle',this.practice?'Latihan bebas':titleOf(p));
    text('jNumber',c.final?'09':'0'+(c.stars+4*city));
    text('jName',c.name);text('jAlias',c.alias);
    text('jSpot',c.spot);text('jType',c.final?'Duel puncak':c.boss?'Bos wilayah':'Preman lokal');
    text('jQuote','“'+c.line+'”');
    text('jStyle',[c.style,c.second,c.third].filter(Boolean).join(' → '));
    text('jStars',['Pemula','Menengah','Sulit','Elite','Terkuat'][c.stars-1]);
    text('jSkill',c.skill);
    text('jHint',c.hint);
    text('jPrize',c.final&&!unlockedHere?'Kalahkan 8 jawara Karawang dan Bekasi':!unlockedHere?'Kalahkan tiga preman '+CITIES[city]+'  ·  '+wonCity(p,city)+'/3':
      this.practice?'Latihan tanpa hadiah atau perubahan progres':
      (cleared?'Tanding ulang':'Hadiah pertama')+'  ·  Rp'+rupiah(award.cash)+'  ·  +'+award.xp+' EXP');
    text('jEnter',!unlockedHere?'Terkunci':this.practice?'Latihan':cleared?'Tanding ulang':'Tantang');
    el('jGo').disabled=!unlockedHere;
    text('jFind',this.practice?(p?'Mode cerita':'Buat karakter'):'Temui');
    el('scene').setAttribute('aria-label',c.name+', '+c.alias+' dari '+(c.final?c.spot:CITIES[c.city]));
    for(const [n,f] of group.entries()){
      const locked=!unlocked(p,f),done=beaten(p,f),key='jSlot'+n;
      press(key,c===f);text('jLabel'+n,f.name);
      text('jKey'+n,done?'✓':locked?'◇':'0'+(n+1));
      text('jInfo'+n,done?'Dikalahkan':locked?'Bos terkunci':f.boss?'Bos wilayah':f.alias);
      el(key).classList.toggle('defeated',done);
      el(key).setAttribute('aria-label',f.name+' · '+el('jInfo'+n).textContent)
    }
    this.resize()
  }
  stopMove(){
    if(this.replay)quietArena(this.g);
    this.replay=null;text('jDemoText','Lihat jurus');press('jDemo',false)
  }
  inspect(){
    if(this.g.mode!=='roster')return;
    this.stopMove();this.drag=null;this.manual=false;
    this.turn=this.turn===null?0:null;press('jInspect',this.turn!==null);
    el('jStage').classList.toggle('turning',this.turn!==null);this.render()
  }
  showMove(){
    if(this.g.mode!=='roster')return;
    if(this.replay){this.stopMove();this.render();return}
    if(this.turn!==null)this.inspect();
    unlockArena(this.g);
    this.replay={...signature(this.current),time:0};
    press('jDemo',true);text('jDemoText','Berhenti');this.render()
  }
  resize(){
    const g=this.g;if(g.mode!=='roster'||!this.view)return;
    const box=el('jStage'),w=box.clientWidth,h=box.clientHeight;
    if(!w||!h)return;
    const k=g.renderer.isSoftware?Math.min(1,Math.sqrt(331000/(w*h))):1;
    this.aspect=w/h;g.renderer.setSize(Math.round(w*k),Math.round(h*k),false);
    this.render()
  }
  render(){
    const {g,view}=this;
    posePortrait(view,this.aspect||1,this.clock,g.reducedMotion,this.replay,this.turn);
    if(g.renderer.isSoftware)g.renderer.last=-1;
    g.renderer.render(view.scene,view.camera);this.last=this.clock
  }
  update(dt){
    const g=this.g,knob=g.input;
    if(document.hidden)return;
    if(knob.take('escape')){this.close();return}
    if(knob.take('l'))this.showMove();
    if(knob.take('r'))this.inspect();
    if(knob.take('j')){this.go();return}
    if(knob.take('e')){this.meet();return}
    if(knob.take('w','arrowup'))this.city((this.current.city+2)%3);
    if(knob.take('s','arrowdown'))this.city((this.current.city+1)%3);
    const left=knob.take('a','arrowleft'),right=knob.take('d','arrowright');
    if(this.turn!==null){
      if(left!==right){this.turn+=(left?-1:1)*Math.PI/4;this.manual=true;this.render()}
      else if(!this.drag&&!this.manual&&!g.reducedMotion)this.turn+=dt*.78;
      if(this.clock-this.last>=(g.renderer.isSoftware?.072:.025))this.render();
      this.clock+=dt;return
    }
    if(left!==right&&!this.current.final){
      const team=opponents(this.current.city);
      this.select(team[(team.indexOf(this.current)+(left?3:1))%4])
    }
    this.clock+=dt;
    if(this.replay){
      const q=this.replay;q.time+=dt;
      for(const part of q.moves){
        const a=part.action;
        if(!a.swung&&q.time>=part.at+a.peak*.5){
          a.swung=true;
          soundArena(g,{sample:'swish',pitch:a.kind==='kick'?a.pitch:1.24,volume:.38,pan:0})
        }
      }
      if(q.time>=q.duration)this.stopMove();
      this.render();return
    }
    if(this.clock-this.last>=(g.reducedMotion?.63:g.renderer.isSoftware?.097:.034))this.render()
  }
  close(){
    const g=this.g;
    if(g.mode!=='roster')return;
    this.stopMove();this.observer.disconnect();releaseRig(this.view.model);this.current=this.view=null;
    hide('roster');el('game').classList.remove('rosterLive');
    el('game').prepend(el('scene'));el('scene').setAttribute('aria-label','Dunia game 3D');
    g.renderer.toneMapping=T.ACESFilmicToneMapping;
    g.mode=this.origin;g.input.reset();g.resize();
    if(this.practice){hide('start',false);g.creator.home();g.display.controls()}
    else{g.ui.playing(true);g.snapCamera();g.ui.update()}
  }
  go(){
    const g=this.g,c=this.current;
    if(g.mode!=='roster'||(!unlocked(g.profile,c)&&!(c.final&&this.practice)))return;
    this.close();
    if(this.practice)g.quickFight(c);
    else g.startFight(false,c)
  }
  meet(){
    const g=this.g,c=this.current;
    if(g.mode!=='roster')return;
    this.close();
    if(this.practice){
      if(g.profile){g.enterWorld();this.open(c.id)}
      else g.creator.show(false,c.id);
      return
    }
    placePlayer(g.world,g.player,c.x,c.z+1.76);
    g.input.orbit=.46;g.player.rotation.y=Math.PI;
    g.moveAmount=0;g.snapCamera();g.save()
  }
}
