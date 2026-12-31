import * as T from '../vendor/three.module.min.js';
import {BambooMesh} from './bambu.js';
import {hold} from './warga.js';
import {clamp,smooth} from './surfaces.js';
import {ankle,chain} from './fight-pose.js';
import {animateCharacter,releaseRig} from './character.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0);
const phase=(a,x,y)=>smooth((a-x)/(y-x));
const cord='#543420',honey='#deb56a',green='#166345',red='#aa4124',sole=.03;
export const GAMES=[
  {id:'egrang',name:'Egrang',desc:'Langkahkan tongkat kiri dan kanan bergantian hingga finis.'},
  {id:'gasing',name:'Gasing bambu',desc:'Tarik tali di zona hijau. Buat gasing berputar selama mungkin.'},
  {id:'kentong',name:'Kentongan',desc:'Ingat ketukan dua kentongan, lalu tirukan urutannya.'}
];
export const totalSteps=24,stepSize=.48;
export function createPlay(id,rng=Math.random){
  if(!GAMES.some(g=>g.id===id))throw new Error('Permainan belum dikenal');
  const sequence=Array.from({length:5},()=>Number(rng()>.5));sequence[1]=1-sequence[0];
  return {id,clock:0,elapsed:0,progress:0,score:0,done:false,won:false,side:0,phase:'ready',swing:0,steps:0,mistakes:0,
    phaseTime:0,tip:'',notice:0,sequence,round:0,answer:0,lights:[0,0],hitAt:[-9,-9],cue:0,speed:0,
    angle:0,power:.5,quality:0,best:0,last:0,spinTime:0,sound:null}
}
function change(m,phase){m.phase=phase;m.phaseTime=0}
function result(m,win,score){
  m.done=true;m.won=win;m.score=score;change(m,'end')
}
function knock(m,i){
  m.lights[i]=.28;m.hitAt[i]=m.clock;m.sound=i
}
function warn(m,label){
  m.tip=label;m.notice=.63
}
export function pressPlay(m,i){
  if(m.done||i!==0&&i!==1)return;
  if(m.id==='egrang'){
    if(m.phase==='step'){
      if(m.phaseTime>.215&&i!==m.side)m.buffer=i;
      return
    }
    if(i!==m.side){
      if(m.notice<=0){m.mistakes++;warn(m,m.side?'Kanan dulu':'Kiri dulu')}
      return
    }
    change(m,'step');m.buffer=null;m.notice=0
  }else if(m.id==='gasing'){
    if(m.phase!=='ready')return;
    m.quality=clamp(1-Math.abs(.77-m.power)*1.54);
    m.spinTime=0;m.speed=0;m.angle=0;change(m,'pull')
  }else{
    if(m.phase==='ready'){change(m,'listen');m.cue=0;return}
    if(m.phase!=='echo'||m.lights.some(t=>t>.155))return;
    knock(m,i);
    if(i!==m.sequence[m.answer]){
      m.mistakes++;m.answer=0;warn(m,'Dengarkan lagi');change(m,'repeat');
      return
    }
    m.answer++;
    if(m.answer===m.round+3){m.round++;m.answer=0;change(m,'next')}
  }
}
// Integrasi per detik. Pemain tidak kehilangan waktu ketika menu jeda terbuka.
export function tickPlay(m,dt){
  if(m.done)return;
  m.clock+=dt;m.phaseTime+=dt;m.notice=Math.max(0,m.notice-dt);
  for(let i=0;i<2;i++)m.lights[i]=Math.max(0,m.lights[i]-dt);
  if(m.id==='egrang'){
    if(m.phase==='ready'&&!m.steps&&!m.racing)return;
    m.elapsed+=dt;
    if(m.phase==='step'){
      m.swing=clamp(m.phaseTime/.405);
      if(m.swing>=1){
        knock(m,m.side);m.steps++;m.side=1-m.side;m.swing=0;change(m,'ready');
        if(m.steps===totalSteps){
          result(m,true,Math.max(1,Math.round(1450-m.elapsed*34-24*m.mistakes)));return
        }
        if(m.buffer===m.side)pressPlay(m,m.side)
      }
    }
    if(m.elapsed>=34)result(m,false,0)
  }else if(m.id==='gasing'){
    if(m.phase==='ready'){
      m.power=.5+.5*Math.sin(m.phaseTime*(2.54+m.round*.38))
    }else if(m.phase==='pull'&&m.phaseTime>=.29){
      knock(m,1);m.speed=13+36*m.quality;m.spinTime=0;change(m,'spin')
    }else if(m.phase==='spin'){
      // Gesekan poros memperlambat putaran, lalu oleng sebelum rebah.
      const drag=9.6+.052*m.speed,step=Math.min(dt,m.speed/drag);
      m.angle+=(m.speed-.5*drag*step)*step;m.spinTime+=step;m.speed=Math.max(0,m.speed-drag*step);
      if(m.speed<.001){
        m.round++;m.last=m.spinTime;m.best=Math.max(m.best,m.last);m.sound=0;change(m,'rest')
      }
    }else if(m.phase==='rest'&&m.phaseTime>.92){
      if(m.round===3)result(m,true,Math.round(m.best*100));else change(m,'ready')
    }
  }else{
    if(m.phase==='listen'){
      if(m.cue<m.round+3&&m.phaseTime>=.48+.69*m.cue){knock(m,m.sequence[m.cue++])}
      if(m.phaseTime>.48+.69*(m.round+3)){change(m,'echo');m.answer=0}
    }else if(m.phase==='repeat'&&m.phaseTime>.82){
      if(m.mistakes>=3)result(m,false,0);else{change(m,'listen');m.cue=0}
    }else if(m.phase==='next'&&m.phaseTime>.71){
      if(m.round>=3)result(m,true,300-50*m.mistakes);
      else{m.cue=0;change(m,'listen')}
    }
  }
}
export function distanceRun(m){return (m.steps+smooth(m.swing))*stepSize}
function stilt(parent,s){
  const b=new BambooMesh();
  b.pole([0,0,0],[0,2.12,0],.031,honey,.287,12);
  b.pole([0,0,0],[0,.061,0],.035,cord,0);
  b.pole([0,2.07,0],[0,2.12,0],.033,green,0);
  b.pole([0,.55,0],[-s*.182,.55,0],.044,'#9e6b31',0,12);
  b.pole([0,.33,0],[-s*.159,.55,0],.023,green,0);
  b.box(-s*.092,.583,.022,.19,.036,.193,'#986134');
  for(const y of [.326,.505,.618,1.593,1.947])b.pole([0,y-.025,0],[0,y+.025,0],.037,y>1?green:cord,0,10);
  for(let i=0;i<6;i++)b.pole([0,1.648+i*.038,0],[0,1.666+i*.038,0],.032,'#896135',0);
  return b.build(parent,s<0?'Egrang kiri':'Egrang kanan')
}
function spinningTop(parent){
  const b=new BambooMesh();
  b.pole([0,0,0],[0,.217,0],.013,cord,0);
  b.pole([0,.035,0],[0,.16,0],.096,'#e5b969',0,28);
  for(const y of [.033,.154])b.pole([0,y,0],[0,y+.01,0],.099,green,0,28);
  b.pole([0,.161,0],[0,.168,0],.078,red,0,28);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    b.box(Math.sin(a)*.051,.169,Math.cos(a)*.051,.014,.004,.063,honey,0,a)
  }
  b.box(0,.095,.095,.027,.081,.004,'#412719');
  return b.build(parent,'Gasing bambu')
}
function table(parent){
  const t=new BambooMesh();
  for(const x of [-.525,.525])for(const z of [-.32,.32]){
    t.pole([x,0,z],[x,.784,z],.042,green,.25);
    t.pole([x,.27,z],[x,.35,z],.045,cord,0)
  }
  for(const z of [-.32,.32])t.pole([-.56,.308,z],[.56,.308,z],.034,honey,.31);
  t.box(0,.749,0,1.32,.082,.88,'#633717');
  for(let i=-6;i<=6;i++)t.box(.101*i,.795,0,.099,.015,.875,i%2?'#ca9652':'#e4b468');
  t.pole([0,.803,0],[0,.818,0],.415,green,0,44);
  t.pole([0,.818,0],[0,.82,0],.396,'#9c5d2d',0,44);
  t.pole([0,.82,0],[0,.823,0],.286,honey,0,44);
  t.build(parent,'Meja putar').position.z=.65
}
function drumRack(root){
  const rack=new BambooMesh();
  for(const x of [-.588,.588]){
    rack.pole([x,0,.57],[x,1.91,.57],.041,green,.293);
    rack.pole([x,.037,.31],[x,.037,.83],.039,'#935022',0);
    rack.pole([x,1.728,.57],[x,1.889,.57],.049,cord,0)
  }
  rack.pole([-.7,1.805,.57],[.7,1.805,.57],.05,honey,.32);
  rack.build(root,'Gawang kentongan');
  return [0,1].map(i=>{
    const b=new BambooMesh(),s=i?1:-1,r=i?.088:.109,len=i?.55:.67;
    b.pole([0,0,0],[0,-.245,0],.009,cord,0);
    b.pole([0,-.22,0],[0,-.22-len,0],r,i?'#dfac59':'#b57730',0,20);
    for(const y of [-.24,-.22-len+.025])b.pole([0,y-.023,0],[0,y+.023,0],r+.006,i?red:green,0,20);
    for(const side of [-1,1])b.box(0,-.22-len*.5,side*r,.035,len*.66,.005,'#2c190e');
    const body=b.build(root,i?'Kentongan pendek':'Kentongan panjang');
    body.position.set(s*.368,1.804,.57);
    const stick=new BambooMesh();
    stick.pole([0,-.09,0],[0,.204,0],.016,'#6f3d22',0);
    stick.pole([0,.179,0],[0,.235,0],.029,'#9d602d',0,12);
    return {body,stick:stick.build(root,'Pemukul'),r}
  })
}
export function makeProps(actor,id){
  const root=new T.Group();root.name='Peralatan '+id;actor.add(root);
  if(id==='egrang')return {root,poles:[stilt(root,-1),stilt(root,1)]};
  if(id==='kentong')return {root,drums:drumRack(root)};
  table(root);
  const rope=new BambooMesh();
  rope.pole([0,0,0],[0,1,0],.004,'#f8d69c',0,6);
  return {root,top:spinningTop(root),string:rope.build(root,'Tali penarik')}
}
export function clearProps(props){releaseRig(props.root)}
// Semua alat berada dalam koordinat aktor. Gunakan matriks badan terakhir untuk
// mendapatkan sasaran telapak tangan, termasuk untuk variasi lebar bahu pemain.
function grip(u,i,v,closed=true){
  const target=v.clone().sub(u.body.position).divide(u.body.scale).sub(u.spine.position)
    .applyQuaternion(u.spine.quaternion.clone().invert());
  hold(u,i,target,closed)
}
function march(u,m,props){
  const phase=m.swing,weight=Math.sin(phase*Math.PI),ahead=smooth(phase);
  const wobble=m.notice>0?.083*Math.sin(m.notice*18):0;
  const bend=(m.side?1:-1)*weight;
  u.body.position.set(-.055*bend,.548+.021*weight,0);
  u.hips.rotation.set(0,.076*bend,-.038*bend);
  u.spine.rotation.set(.055+.039*weight,-.066*bend,.061*bend+wobble,'YXZ');
  u.head.rotation.set(.103+.056*weight,.043*bend,-.04*bend-wobble*.38);
  for(let i=0;i<2;i++){
    const s=i?1:-1,lift=m.side===i?.166*weight:0;
    // Ketika pusat massa bergerak, ujung tongkat tumpu tetap di tempat yang sama.
    const z=(i===m.side?1:-1)*stepSize*(ahead-.5);
    const pole=props.poles[i],x=s*(.202+.06*(u.body.scale.x-1));
    pole.position.set(x,lift,z);
    pole.rotation.set(-z*.415+.119,0,-s*.027+wobble*.32);
    const foot=V(-s*.083,.601+sole,0).applyQuaternion(pole.quaternion).add(pole.position);
    chain(u,u.legs[i],u.shins[i],foot.clone(),V(s*.195,1.02,.87),.421,.397);
    ankle(u,i,0,pole.rotation.x);u.feet[i].rotation.z+=pole.rotation.z;
    const hand=V(0,1.771-.35*lift,0).applyQuaternion(pole.quaternion).add(pole.position);
    grip(u,i,hand)
  }
}
function wind(u,m,p){
  const age=m.phaseTime,ready=m.phase==='ready',pull=m.phase==='pull',spin=m.phase==='spin';
  const a=pull?phase(age,0,.29):ready?0:1;
  const reset=m.phase==='rest'?phase(age,.45,.9):0;
  const reach=ready?1:pull?1-a:reset;
  const motion=spin?1-phase(age,0,.48):pull?a:0;
  const end=spin?clamp(1-m.speed/10):ready||pull||m.done?0:1-reset;
  const theta=m.spinTime*7;
  const sway=spin?Math.min(1,m.spinTime*3):m.phase==='rest'?1-reset:0;
  u.spine.rotation.x=.21+.26*reach;
  u.spine.rotation.y=.38*motion-.12*reach;
  u.head.rotation.x=.31+.122*Math.sin(m.clock*2.1);
  u.head.rotation.y=-.19*motion+.16*sway*Math.sin(theta*.59);
  const lift=Math.max(0,.096*Math.sin(end*1.32)-.033*Math.cos(end*1.32));
  p.top.position.set(.13*Math.sin(theta*.59)*sway,.825+lift,.644+.11*Math.cos(theta*.81)*sway);
  p.top.rotation.set(Math.sin(theta)*.067*sway,m.angle,end*1.32+.06*Math.cos(theta)*sway,'ZXY');
  const endOfCord=V(.089+.267*motion+.046*(1-reach),.957+.095*motion+.151*(1-reach),.54-.28*motion-.236*(1-reach)*(1-motion));
  grip(u,1,endOfCord,pull||ready||motion>.32);
  grip(u,0,V(-.198+.133*reach,1.07-.068*reach,.395+.238*reach),reach>.3);
  p.string.visible=ready||pull;
  const from=V(0,.949,.631),line=endOfCord.clone().sub(from);
  p.string.position.copy(from);p.string.scale.y=line.length();
  p.string.quaternion.setFromUnitVectors(up,line.normalize())
}
function beat(u,m,p){
  const weight=m.lights[0]-m.lights[1];
  u.spine.rotation.y=-.35*weight;
  u.head.rotation.y=-.6*weight;u.head.rotation.x=.107;
  for(let i=0;i<2;i++){
    const {stick,body,r}=p.drums[i],s=i?1:-1,d=m.clock-m.hitAt[i];
    const strike=phase(d,0,.065)*(1-phase(d,.065,.235));
    body.rotation.x=d<.07?0:-.086*Math.sin((d-.07)*15)*Math.exp(-8*(d-.07));
    const hand=V(s*.368,1.122+.035*i+.021*strike,.222+(.57-r-.224-.222)*strike);
    const hit=V(s*.368,1.318+.035*i-.095*strike,.311+(.57-r-.311)*strike);
    const axis=hit.sub(hand).normalize();
    stick.position.copy(hand);stick.quaternion.setFromUnitVectors(up,axis);
    grip(u,i,hand)
  }
}
export function enact(actor,props,m,dt){
  animateCharacter(actor,dt);
  const u=actor.userData;
  if(m.id==='egrang')march(u,m,props);
  else if(m.id==='gasing')wind(u,m,props);
  else beat(u,m,props)
}
