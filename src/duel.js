import * as faceRig from './head.js';
import * as T from '../vendor/three.module.min.js';
import {STYLES} from './data.js';
import {poseFighter,impactPoint,contactTest,phases} from './fight-pose.js';

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const aim=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const field=(obj,dx,dz)=>{
  obj.position.x=clamp(obj.position.x+dx,21.38,28.62);
  obj.position.z=clamp(obj.position.z+dz,22.38,29.62)
};
const fighter=(style,side)=>({
  style,side,hit:0,blocked:false,twist:1,guard:0,step:side*Math.PI,pace:0,clock:0,
  forward:0,strafe:0,strike:null,flinch:0,vx:0,vz:0,pushX:0,pushZ:0,lastHand:1,
  chainLeft:0,pending:null,againstGuard:false
});
export function newDuel(p,opp,style,local,looks=[]){
  const models=[p,opp],fighters=[fighter(style,0),fighter(local?'Karate':'Silat',1)];
  const m={type:'fight',local,opp,models,fighters,hp:[100,100],time:60,clock:0,cool:[0,0],attack:[0,0],
    block:[false,false],move:[0,0],aiWait:.78,aiStep:0,angle:0,shake:0,freeze:0,flashes:[],trails:[[],[]],style:fighters.map(f=>f.style),sequence:0};
  for(let i=0;i<2;i++){
    const u=models[i].userData;
    if(looks[i]&&typeof faceRig.prepareExpression==='function'){
      u.duelFace??=faceRig.prepareExpression(u.head,looks[i])
    }
    models[i].position.set(25+(i?1:-1)*1.04,.317,26);
    models[i].rotation.y=i?-Math.PI/2:Math.PI/2;
    poseFighter(models[i],fighters[i])
  }
  return m
}
export function moveInfo(style,kind,hand=0){
  const kick=kind==='kick',box=style==='Boxing',silat=style==='Silat',spec=STYLES[style];
  const peak=kick?(silat?.294:box?.329:.266):(box?.128:silat?.168:.183)+(hand?.042:0);
  const duration=kick?(silat?.69:box?.8:.66):box?(hand?.406:.326):silat?(hand?.49:.417):(hand?.535:.46);
  const strength=kick?(silat?1.34:box?1.15:1.21):hand?1.12:.89;
  return {kind,limb:kick?1:hand,peak,duration,damage:spec.damage*strength,
    stride:kick?(silat?.234:.16):hand?.15:.114,age:0,resolved:false,swung:false}
}
export function beginStrike(m,i,kind='punch'){
  const f=m.fighters[i];
  if(m.finished||f.strike||m.cool[i]>0||f.flinch>0||m.block[i])return false;
  const hand=f.chainLeft>0?1-f.lastHand:0;
  const a=f.strike=moveInfo(f.style,kind,hand);
  if(kind==='punch'){f.lastHand=hand;f.chainLeft=a.duration+.46}else f.chainLeft=0;
  a.yaw=aim(m.models[i].position,m.models[1-i].position);
  a.id=++m.sequence;f.pending=null;m.cool[i]=a.duration+.014;m.attack[i]=1;
  m.trails[i]=[];return true
}
function cue(m,i,sample,a,send){
  const punch=sample==='punch',kick=a.kind==='kick',air=sample==='swish';
  const pitch=(air?(kick?.88:1.235):punch?(a.limb?.94:1.09):sample==='kick'?.82:1.04)
    +Math.sin(a.id*24.53)*.047;
  send?.({sample,pitch,volume:air?(kick?.525:.37):sample==='guard'?.72:.96,pan:i?.26:-.26,kind:a.kind,id:a.id,who:i,at:m.clock})
}
function impact(m,i,a,result,fitness,send){
  if(!result.hit)return;
  const j=1-i,def=m.fighters[j],guarded=result.blocked,kick=a.kind==='kick';
  const damage=a.damage*(i?1:.94+fitness*.06)*(guarded?.17:1);
  m.hp[j]=Math.max(0,m.hp[j]-damage);
  def.hit=1;def.blocked=guarded;def.twist=a.limb?-1:1;
  def.flinch=guarded?.048:kick?.233:.156;
  if(!guarded&&def.strike&&!def.strike.resolved){
    def.strike=null;m.attack[j]=0;m.cool[j]=def.flinch+.024;def.pending=null
  }
  const power=guarded?.59:kick?2.35:1.32;
  def.pushX=Math.sin(a.yaw)*power;def.pushZ=Math.cos(a.yaw)*power;
  m.shake=Math.max(m.shake,guarded?.19:kick?1:.59);
  m.freeze=Math.max(m.freeze,guarded?.014:kick?.055:.036);
  m.flashes.push({point:result.point.clone(),kind:a.kind,guarded,id:a.id,t:0,
    dir:new T.Vector3(Math.sin(a.yaw),0,Math.cos(a.yaw))});
  cue(m,i,guarded?'guard':a.kind,a,send)
}
function botPlan(m,d){
  const bot=m.fighters[1],foe=m.fighters[0].strike;
  const threat=foe&&!foe.resolved&&foe.age>.082&&m.aiStep%3===1&&d<1.39;
  const pressing=d>1.016,retreat=d<.77;
  const kick=m.aiStep%3===2;
  const attack=!threat&&d<(kick?1.338:1.116)&&m.aiWait<=0&&!bot.strike&&bot.flinch<=0;
  if(attack){m.aiStep++;m.aiWait=(kick?.84:.55)+.20*(1+Math.sin(m.aiStep*10.85))}
  return {x:pressing?-.74:retreat?.36:0,z:pressing&&d>1.7?.065*Math.cos(m.clock*3):0,
    guard:!!threat,kind:attack?(kick?'kick':'punch'):null,tap:false}
}
function motion(m,i,cmd,dt){
  const f=m.fighters[i],model=m.models[i],other=m.models[1-i],to=aim(model.position,other.position);
  m.cool[i]=Math.max(0,m.cool[i]-dt);f.flinch=Math.max(0,f.flinch-dt);
  f.chainLeft=Math.max(0,f.chainLeft-dt);f.clock+=dt;
  f.hit=Math.max(0,f.hit-dt*(f.blocked?7.7:4.15));
  m.block[i]=!!cmd.guard&&!f.strike&&!m.finished;
  f.guard+=(+m.block[i]-f.guard)*(1-Math.exp(-dt*28));
  if(m.block[i]||m.finished)f.pending=null;
  else if(cmd.tap)f.pending={kind:cmd.kind,life:.17};
  if(f.pending&&(f.pending.life-=dt)<=0)f.pending=null;
  const wanted=f.pending?.kind||cmd.kind;
  if(wanted)beginStrike(m,i,wanted);
  const a=f.strike,turn=a&&!a.resolved?a.yaw:to;
  model.rotation.y+=delta(model.rotation.y,turn)*(1-Math.exp(-dt*32));
  let step=0;
  if(a){
    // Kaki tumpu maju saat lutut diangkat. Berhenti melangkah jika jangkauan sudah cukup.
    const leg=a.kind==='kick',channel=leg?'coil':'drive',was=phases(a)[channel];a.age+=dt;
    step=Math.max(0,phases(a)[channel]-was)*a.stride;
    step=Math.min(step,Math.max(0,range(model.position,other.position)-(leg?1.238:1.048)))
  }
  const speed=m.finished?0:f.flinch>0?.1:a?(a.kind==='kick'?.08:.34):m.block[i]?.94:2.05;
  const cs=Math.cos(m.angle),sn=Math.sin(m.angle);
  const smooth=1-Math.exp(-dt*20);
  f.vx+=((cmd.x*cs+cmd.z*sn)*speed-f.vx)*smooth;
  f.vz+=((-cmd.x*sn+cmd.z*cs)*speed-f.vz)*smooth;
  const dist=Math.hypot(f.vx,f.vz);
  f.step+=dist*dt*5.9;f.pace=clamp(dist/1.75,0,1);
  if(dist>.01){
    f.forward=(f.vx*Math.sin(to)+f.vz*Math.cos(to))/dist;
    f.strafe=(f.vx*Math.cos(to)-f.vz*Math.sin(to))/dist
  }
  field(model,(f.vx+f.pushX)*dt+step*Math.sin(turn),(f.vz+f.pushZ)*dt+step*Math.cos(turn));
  f.pushX*=Math.exp(-11*dt);f.pushZ*=Math.exp(-11*dt);m.move[i]=f.pace
}
function spacing(a,b){
  const d=range(a.position,b.position);
  if(d>=.653)return d;
  const dx=d?(b.position.x-a.position.x)/d:1,dz=d?(b.position.z-a.position.z)/d:0;
  const cut=(.653-d)/2;
  field(a,-dx*cut,-dz*cut);field(b,dx*cut,dz*cut);
  // Berikan sisa pergeseran ke petarung yang tidak terjepit di sudut.
  for(const [j,obj] of [a,b].entries()){
    const extra=Math.max(0,.653-range(a.position,b.position))*(j?1:-1);
    field(obj,dx*extra,dz*extra)
  }
  return range(a.position,b.position)
}
export function stepDuel(m,elapsed,commands,fitness=1,send){
  const [hero,rival]=m.models;
  const frame=Math.max(0,Math.min(.1,elapsed));
  for(const t of m.trails)for(const p of t)p.t+=frame;
  for(let n=0;n<2;n++)m.trails[n]=m.trails[n].filter(p=>p.t<.103);
  for(const flash of m.flashes)flash.t+=frame;
  m.flashes=m.flashes.filter(f=>f.t<.26);
  m.shake*=Math.exp(-frame*19);
  if(m.finished){m.linger-=frame;if(m.linger<=0)return 'done'}
  let remain=frame;
  if(m.freeze>0){
    const hold=Math.min(m.freeze,remain);m.freeze-=hold;remain-=hold
  }
  const still={x:0,z:0,kind:null,guard:false,tap:false};
  const inputs=commands.map(c=>({...still,...c}));
  if(!remain){
    for(const [i,c] of inputs.entries())if(c.tap&&c.kind)m.fighters[i].pending={kind:c.kind,life:.18};
    return
  }
  while(remain>1e-7){
    let dt=Math.min(remain,1/60);
    for(const f of m.fighters)if(f.strike&&!f.strike.resolved){
      const left=f.strike.peak-f.strike.age;
      if(left>.000001)dt=Math.min(dt,left)
    }
    remain-=dt;
    m.clock+=dt;m.aiWait-=dt;if(!m.finished)m.time=Math.max(0,m.time-dt);
    const rangeNow=range(hero.position,rival.position);
    const cmds=m.finished?[still,still]:[inputs[0]||still,m.local?inputs[1]||still:botPlan(m,rangeNow)];
    for(let i=0;i<2;i++){
      motion(m,i,cmds[i],dt);
      if(cmds[i].tap){cmds[i].tap=false;if(!cmds[i].held)cmds[i].kind=null}
    }
    const gap=spacing(hero,rival),contacts=[];
    for(let i=0;i<2;i++){
      const f=m.fighters[i];f.againstGuard=m.block[1-i];const low=m.fighters[1-i].strike?.kind==='kick';
      f.lowGuard=(f.lowGuard||0)+(+low-(f.lowGuard||0))*(1-Math.exp(-dt*27));
      poseFighter(m.models[i],f,gap)
    }
    for(let i=0;i<2;i++){
      const a=m.fighters[i].strike;if(!a)continue;
      m.attack[i]=Math.max(0,1-a.age/a.duration);
      if(!a.swung&&a.age>=a.peak-(a.kind==='kick'?.135:.092)){
        cue(m,i,'swish',a,send);a.swung=true
      }
      if(!a.resolved&&a.age>=a.peak*.4){
        m.trails[i].push({point:impactPoint(m.models[i],a),t:0,kind:a.kind})
      }
      if(!a.resolved&&a.age>=a.peak-.000001){
        a.resolved=true;
        contacts.push([i,a,contactTest(m.models[i],m.models[1-i],a,m.block[1-i])])
      }
      if(a.age>=a.duration){m.fighters[i].strike=null;m.attack[i]=0}
    }
    for(const args of contacts)impact(m,...args,fitness,send);
    if(!m.finished&&(!m.hp[0]||!m.hp[1]||m.time<=0)){
      m.finished=true;m.linger=.48;
      for(const f of m.fighters)if(f.strike&&!f.strike.resolved)f.strike=null
    }
    if(m.freeze>0)break
  }
}
export function duelCamera(m,cam,dt,reduce=false){
  if(!cam)return;
  const [a,b]=m.models.map(f=>f.position),mid=a.clone().lerp(b,.5);
  const angle=-Math.atan2(b.z-a.z,b.x-a.x);
  m.angle+=clamp(delta(m.angle,angle),-2.15*dt,2.15*dt);
  const d=range(a,b),wide=Math.max(3.04+.27*Math.max(0,d-1.12),(d+1.73)/(Math.max(.37,cam.aspect)*.77));
  const shake=reduce?0:m.shake;
  const dest=mid.clone().add(new T.Vector3(Math.sin(m.angle+.076)*wide,1.53+.105*wide,Math.cos(m.angle+.076)*wide));
  if(!m.framed||cam.position.distanceTo(dest)>9){cam.position.copy(dest);m.framed=true}
  else cam.position.lerp(dest,1-Math.exp(-dt*9));
  mid.y+=.94+Math.cos(m.clock*76)*.019*shake;
  mid.x+=.029*shake*Math.sin(m.clock*118+1.5);
  cam.lookAt(mid);
  cam.updateMatrixWorld(true)
}
