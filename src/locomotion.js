import * as T from '../vendor/three.module.min.js';
import {clamp,smooth,TAU} from './surfaces.js';
import {chain,ankle} from './fight-pose.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const mix=(a,b,f)=>a+(b-a)*f;
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sole=.032;

// Selama menapak, simpan titik awal di koordinat dunia. Saat membelok tajam
// longgarkan tumpuan agar lutut tidak terpelintir atau kaki saling menyilang.
function footprint(g,i,yaw,x,z,toe,onGround){
  const mark=g.marks[i],sn=Math.sin(yaw),cs=Math.cos(yaw);
  if(!onGround){mark.fixed=false;return {x,z,toe}}
  if(!mark.fixed){
    mark.x=g.x+cs*x+sn*z;mark.z=g.z-sn*x+cs*z;mark.yaw=yaw;mark.fixed=true;
    return {x,z,toe}
  }
  const dx=mark.x-g.x,dz=mark.z-g.z,px=dx*cs-dz*sn,pz=dx*sn+dz*cs;
  const turn=angle(mark.yaw-yaw),miss=Math.hypot(px-x,pz-z);
  const lock=1-smooth(Math.max((miss-.043)/.095,(Math.abs(turn)-.14)/.35));
  if(lock<.02)mark.fixed=false;
  return {x:mix(x,px,lock),z:mix(z,pz,lock),toe:toe+turn*lock}
}

export function stridePose(model,dt,move,floorAt=null){
  const u=model.userData,p=model.position,yaw=model.rotation.y;
  const g=u.gait??={x:p.x,z:p.z,phase:u.firstStep??.18,weight:0,run:0,pace:0,marks:[{},{}],feet:[{},{}]};
  u.feet??=u.shins.map(s=>s.getObjectByName('Sepatu'));
  const dt0=clamp(dt,0,.2),travel=Math.hypot(p.x-g.x,p.z-g.z);
  const jump=travel>Math.max(.38,dt0*9);
  const distance=jump||move<.001?0:travel;
  const walking=distance>.000025;
  if(jump){g.weight=g.run=g.pace=0;g.phase=u.firstStep??.18}
  g.x=p.x;g.z=p.z;
  const speed=walking?Math.min(6.6,distance/Math.max(.001,dt0)):0;
  const ease=1-Math.exp(-dt0*16);
  g.weight=mix(g.weight,walking?1:0,ease);
  g.pace=mix(g.pace,speed,1-Math.exp(-dt0*10));
  g.run=mix(g.run,smooth((g.pace-2.43)/1.88),ease);
  if(!walking&&g.weight<.008){g.weight=0;g.phase=u.firstStep??.18;g.run=0}
  const w=g.weight,run=g.run;
  const span=(.52+1.02*clamp(g.pace/2.45)**.68+1.29*clamp((g.pace-2.45)/3.25))*(u.cadence||1);
  const stance=.585-.282*run;
  g.phase=(g.phase+distance/span)%1;
  u.walk=TAU*g.phase;
  const a=TAU*(g.phase-stance*.5),rhythm=Math.cos(a),sweep=-Math.sin(a);
  const q=Math.sin(u.breath),breathe=.5+.5*q;
  const sway=-rhythm*w,still=(1-w)*Math.sin(.74*u.breath);
  u.body.position.set((.026-.013*run)*sway+.009*still,0,0);
  u.hips.rotation.set(0,(.117+.064*run)*sweep*w+.021*still,-.045*sway-.011*still,'YXZ');
  u.spine.position.y=.915+.003*q;
  u.spine.rotation.set(.015+.076*w+.142*run*w+.009*q,-(.14+.109*run)*sweep*w-.036*still,.046*sway+.018*still,'YXZ');
  u.head.rotation.set(-.006-.065*w-.111*run*w+.011*q+.019*w*Math.cos(2*a),-.61*u.spine.rotation.y+.022*still,-u.spine.rotation.z*.78,'YXZ');
  // Jaga perubahan panjang langkah tetap halus saat kecepatan berubah.
  let curb=false;
  let height=(-.022-.017*Math.cos(2*a)-run*.049*Math.cos(2*a))*w;
  for(let i=0;i<2;i++){
    const s=i?1:-1,phase=(g.phase+i*.5)%1;
    const contact=phase<stance;
    const support=clamp(phase/stance),swing=clamp((phase-stance)/(1-stance));
    const lift=Math.sin(Math.PI*swing),heel=1-smooth(support/.25),toe=smooth((support-.68)/.32);
    const roll=contact?-.105*heel+.285*toe:mix(.285,-.105,smooth(swing))+.27*lift*(1+run);
    const pitch=roll*w;
    const soleClear=.032*Math.cos(pitch)+Math.max(.177*Math.sin(pitch),-.078*Math.sin(pitch));
    let y=soleClear+w*lift*lift*(.077+.21*run)*(1+.36*Math.cos(Math.PI*swing));
    const stride=span*(contact?(stance*.5-phase):(-stance*.5-(phase-stance)+smooth(swing)));
    const x=s*(.112-.035*w+.016*lift)*u.body.scale.x;
    const z=(stride-.015+.03*run)*w+.016*s*(1-w);
    const target=footprint(g,i,yaw,x,z,s*(.11-.073*w),contact&&walking&&w>.65);
    // Setiap telapak membaca tinggi permukaan sendiri saat naik atau turun trotoar.
    if(floorAt){
      const sn=Math.sin(yaw),cs=Math.cos(yaw);
      const level=floorAt(p.x+cs*target.x+sn*target.z,p.z-sn*target.x+cs*target.z);
      const foot=g.feet[i];
      foot.level=jump||foot.level==null?level:mix(foot.level,level,1-Math.exp(-dt0*44));
      const offset=clamp(foot.level-p.y,-.153,.153);
      y+=offset;
      curb=curb||Math.abs(offset)>.003
    }
    const toeOut=target.toe;
    const anklePos=V(target.x,y,target.z);
    const hip=u.legs[i].position.clone().applyQuaternion(u.hips.quaternion).add(u.hips.position);
    const offX=(target.x-u.body.position.x)/u.body.scale.x-hip.x,offZ=target.z/u.body.scale.z-hip.z;
    const maxY=Math.sqrt(Math.max(.01,.813**2-offX**2-offZ**2));
    height=Math.min(height,((maxY-hip.y)*u.body.scale.y+y)*(curb?1:Math.min(w*4,1)));
    Object.assign(g.feet[i],{anklePos,toeOut,pitch,contact});
    // Bahu berlawanan dengan lutut. Siku melipat saat lengan kembali.
    const armWave=-s*sweep;
    const amplitude=.09+.37*clamp(g.pace/2.45)+.31*run;
    const elbow=.14+w*(.23+.075*rhythm*s+run*(.85-.15*armWave));
    u.arms[i].rotation.set(-.012+.07*w+.36*w*run+armWave*amplitude*w+.017*q,
      s*(.025+.14*run*w),s*(.142+.011*breathe+.07*run*w+.024*armWave*w),'ZXY');
    u.fore[i].rotation.set(-elbow,-s*.07,-s*.048,'XYZ');
    u.fore[i].userData.open.visible=true;u.fore[i].userData.closed.visible=false
  }
  u.body.position.y=(curb||w)?Math.max(curb?-.184:-.139,height):0;
  for(let i=0;i<2;i++){
    const {anklePos,toeOut,pitch}=g.feet[i],s=i?1:-1;
    chain(u,u.legs[i],u.shins[i],anklePos,V(s*(.127+.029*(1-w)),.44,.83),.421,.397);
    ankle(u,i,toeOut,pitch)
  }
}

// Kontak bola dimulai saat simulasi melepas bola, diikuti ayunan dan penarikan.
// Gunakan satu kaki tumpu dan transisi dari serta menuju pose jalan yang sama.
export function playBall(u,kick,steal,keeper=false){
  const tackle=steal>0&&!kick,duration=tackle?.24:.32;
  const f=clamp(1-(tackle?steal:kick)/duration);
  const active=(kick>0||steal>0)?smooth((f+.095)/.225)*(1-smooth((f-.43)/.57)):0;
  const ready=keeper?1-active:0;
  if(!active&&!ready)return;
  const through=Math.sin(Math.PI*smooth(f)),blend=active+ready;
  const joints=[...u.legs,...u.shins,...u.feet],from=joints.map(j=>j.quaternion.clone());
  u.body.position.y=mix(u.body.position.y,keeper?-.115:tackle?-.158:-.091,blend);
  u.body.position.x-=.063*active;
  u.hips.rotation.y=mix(u.hips.rotation.y,-.29-.19*through,active);
  u.spine.rotation.y=mix(u.spine.rotation.y,.3+.1*through,active);
  u.spine.rotation.x=mix(u.spine.rotation.x,keeper?.265:tackle?.26:.18-.29*through,blend);
  u.spine.rotation.z+=.141*active;
  for(let i=0;i<2;i++){
    const s=i?1:-1,foot=V(s*(keeper?.237:.164),sole,.021);
    let pitch=0,yaw=.13*s;
    if(i&&active){
      foot.set(.059+.16*through,.081+(tackle?.085:.348)*through,.43+(tackle?.094:.22)*through);
      pitch=tackle?-.064:.225-.31*through;yaw=-.26+.16*through
    }
    chain(u,u.legs[i],u.shins[i],foot,V(.28*s,.51,.78),.421,.397);
    ankle(u,i,yaw,pitch);
    u.arms[i].rotation.z=mix(u.arms[i].rotation.z,s*(.66+.42*active),blend);
    u.arms[i].rotation.x=mix(u.arms[i].rotation.x,s*(.36+.33*through),active);
    u.fore[i].rotation.x=mix(u.fore[i].rotation.x,-.61,blend)
  }
  joints.forEach((j,i)=>j.quaternion.slerp(from[i],1-blend))
}
