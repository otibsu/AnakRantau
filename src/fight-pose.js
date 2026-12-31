import * as T from '../vendor/three.module.min.js';

// Setiap target dinyatakan dalam meter relatif ke kaki pemain. Sumbu +Z menghadap lawan.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const down=V(0,-1,0);
const sat=x=>Math.max(0,Math.min(1,x));
const ramp=(x,a,b)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const inv=q=>q.clone().invert();

// IK dua ruas mempertahankan panjang tulang. Arah siku dan lutut ditentukan terpisah.
export function chain(rig,upper,lower,tip,pole,lengthA,lengthB){
  const parent=upper.parent;
  const local=v=>v.sub(rig.body.position).divide(rig.body.scale).sub(parent.position)
    .applyQuaternion(inv(parent.quaternion)).sub(upper.position);
  const line=local(tip),bend=local(pole);
  const d=Math.max(Math.abs(lengthA-lengthB)+.003,Math.min(line.length(),lengthA+lengthB-.001));
  line.normalize();bend.addScaledVector(line,-bend.dot(line)).normalize();
  const along=(d*d+lengthA*lengthA-lengthB*lengthB)/(2*d);
  const elbow=line.clone().multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,lengthA*lengthA-along*along)));
  const fore=line.multiplyScalar(d).sub(elbow).normalize();
  upper.quaternion.setFromUnitVectors(down,elbow.normalize());
  lower.quaternion.setFromUnitVectors(down,fore).premultiply(inv(upper.quaternion))
}
export function ankle(rig,i,yaw,pitch){
  const leg=rig.legs[i],shin=rig.shins[i],foot=rig.feet[i];
  const q=rig.hips.quaternion.clone().multiply(leg.quaternion).multiply(shin.quaternion);
  foot.quaternion.setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')).premultiply(q.invert())
}
export function resetFighter(model){
  const u=model?.userData;if(!u?.spine)return;
  u.gait=null;u.body.position.set(0,0,0);u.duelFace?.(0,0,0,0,0);
  for(const joint of [u.hips,u.spine,u.head,...u.arms,...u.fore,...u.legs,...u.shins])joint.rotation.set(0,0,0,'XYZ');
  for(let i=0;i<2;i++){
    const side=i?1:-1;
    u.shins[i].getObjectByName('Sepatu').rotation.set(0,side*.10,0,'XYZ');
    u.arms[i].rotation.z=side*.114;u.fore[i].rotation.x=-.113;
    u.legs[i].rotation.z=side*.04;
    u.fore[i].userData.closed.visible=false;u.fore[i].userData.open.visible=true
  }
  u.spine.position.y=.915
}
export function phases(strike){
  if(!strike)return {load:0,drive:0,coil:0,retract:0};
  const {age,peak,duration}=strike;
  const load=ramp(age,0,peak*.45)*(1-ramp(age,peak*.42,peak*.88));
  const leg=strike.kind==='kick';
  const drive=ramp(age,peak*(leg?.32:.4),peak)*(1-ramp(age,peak+(leg?.012:.018),peak+(duration-peak)*.71));
  const coil=ramp(age,0,peak*.56)*(1-ramp(age,peak+.024,duration));
  return {load,drive,coil,retract:coil*(1-drive)}
}
export function poseFighter(model,state,gap=1.35){
  const u=model.userData;
  u.feet??=u.shins.map(s=>s.getObjectByName('Sepatu'));
  const {style,twist=1,strafe=0,forward=0,hit=0,guard=0,step=0,pace=0,clock=0,strike}=state;
  const {load,drive,coil,retract}=phases(strike);
  const kick=strike?.kind==='kick',silat=style==='Silat',box=style==='Boxing';
  const hand=strike?.limb??0,side=hand?1:-1;
  const p=kick?0:drive,k=kick?drive:0,legUp=kick?coil:0;
  const round=strike?.variant==='round',lowKick=strike?.variant==='low',sideKick=strike?.variant==='side';
  const pivot=round?1.14:sideKick?1.4:lowKick?.88:.25;
  const lean=round?.365:sideKick?.465:lowKick?.074:.23;
  const breath=Math.sin(3.6*clock),sway=Math.sin(2*step)*pace;
  const intent=state.intent||0;
  const ready=.04*intent+(silat?.103:box?.066:.083)+guard*.027;
  const recoil=hit*(state.blocked?.32:1);
  // Tekuk lutut, pindahkan berat ke kaki tumpu, lalu putar pinggul.
  u.body.position.set(-side*(sideKick?.087:.05)*legUp+.014*sway+.016*side*p,
    -ready-.031*load+(sideKick?.063:lowKick?-.026:.028)*legUp+.006*breath-.022*recoil-.019*pace*Math.abs(sway),
    .028+.066*p+.014*k-.035*load-.08*recoil);
  u.hips.rotation.set(0,.24+.1*load-side*pivot*k-(hand?.48:-.12)*p,.04*sway+side*(sideKick?.15:.072)*legUp,'YXZ');
  u.spine.rotation.set(.105+.093*p-lean*k+.055*guard-.22*recoil-.06*load,
    (box?.44:silat?.28:.39)*(1-coil)+.155*intent+.38*load*side-.65*side*p-side*(sideKick?.98:round?.63:lowKick?.47:.21)*k+.18*hit*twist+.035*breath,
    -.04*sway+side*(round?.166:sideKick?.22:lowKick?-.12:.055)*k-.07*side*p+.088*hit*twist,'YXZ');
  u.spine.position.y=.915+.003*breath;
  u.head.rotation.set(-.037+.12*guard+.068*p+.14*k-.18*hit,
    -.79*u.spine.rotation.y+.24*hit*twist,-u.spine.rotation.z*.74,'YXZ');
  const stride=Math.cos(step)*pace*(1-coil);
  for(let i=0;i<2;i++){
    const s=i?1:-1,lead=!i;
    const swing=Math.max(0,-s*Math.sin(step))*pace*(1-coil);
    const x=s*(silat?.18:.146)+strafe*stride*.112*s;
    const z=(lead?.215:-.189)+s*.15*stride*forward;
    const planted=V(x,.032+.065*swing,z);
    const knee=V(s*.29,.48,.73);
    let yaw=s*(lead?.065:.47),pitch=.19*swing;
    if(kick&&i===hand){
      const reach=Math.min(1.11,Math.max(.41,gap-(state.againstGuard?.242:.165)));
      // Lintasan pergelangan kaki mengikuti putaran pinggul sampai kontak.
      const arc=round?.43:sideKick?.16:lowKick?.309:.045;
      const up=round?.694:sideKick?.721:lowKick?.269:.59;
      const height=lowKick?(state.againstGuard?.475:.536):round?1.135:sideKick?1.035:.985;
      const offset=lowKick?.106:round?.04:sideKick?.018:.003;
      const target=V(s*(.086+arc),up,sideKick?.098:.224);
      const landing=V(offset,height,reach-(lowKick?.248:.134));
      planted.lerp(target,coil).lerp(landing,drive);
      planted.x+=s*arc*.39*Math.sin(Math.PI*drive)*coil;
      if(lowKick)planted.z+=.051*drive;
      knee.set(s*(.22+(round?.85:sideKick?.68:lowKick?.62:.012)*coil),
        .48+(lowKick?.23:round?.64:sideKick?.57:1.14)*coil,.79);
      pitch=.47*retract+drive*(round?-.19:sideKick?-.265:lowKick?.22:.07);
      yaw=s*(.33*retract-(round?.59:sideKick?.13:lowKick?.37:.02)*drive)
    }else if(kick){
      yaw-=side*legUp*(round?1.16:sideKick?1.46:lowKick?.75:.27);
      // Berputar di telapak depan sebelum kontak. Lutut mengikuti putaran.
      const turn=yaw-s*(lead?.065:.47);
      planted.x-=Math.sin(turn)*.069;
      planted.z+=.069*(1-Math.cos(turn))+(lead?-.042:.079)*legUp;
      pitch+=.127*legUp;
      planted.y+=.022*legUp;
      knee.x+=Math.sin(turn)*.23;
      knee.z-=.24*(1-Math.cos(turn))
    }else if(lead){
      const check=state.check||0;
      planted.z+=.03*load+.102*check;planted.y+=.265*check;planted.x-=.06*check;
      pitch+=.57*check;knee.x-=check*.129;
    }else{
      pitch+=p*(hand?.24:.08);planted.y+=p*(hand?.04:.012);yaw-=p*.38
    }
    chain(u,u.legs[i],u.shins[i],planted,knee,.421,.397);
    ankle(u,i,yaw,pitch);
    const striking=!!strike&&!kick&&hand===i;
    const grip=guard*(1-coil);
    const target=V(s*(box?.118:.16),1.385+(lead?-.027:.026)+(box?.04:silat?-.093:0)+.013*breath,
      (lead?.402:.21)+(silat?.046:0));
    const low=lead?(state.lowGuard||0):0;
    target.lerp(V(s*.086,1.516-.384*low,.229+lead*.019+.056*low),grip);
    target.z-=recoil*.038;
    if(striking){
      const reach=Math.min(1.10,Math.max(.4,gap-(state.againstGuard?.304:.207)));
      target.lerp(V(.205*s,1.215,.13),load);
      target.lerp(V(.016*s,hand?1.278:1.36,reach),drive)
    }else if(kick){
      const covers=i!==hand;
      target.lerp(V(s*(covers?.136:round?.41:.315),covers?1.403:lowKick?1.24:1.016,covers?.256:sideKick?-.24:-.138),legUp)
    }else if(strike){
      target.lerp(V(s*.099,1.462,.192),coil)
    }
    const elbow=V(s*(.285+(striking?.055:.017)-.08*grip),.61-.035*coil,.025);
    chain(u,u.arms[i],u.fore[i],target,elbow,.296,.323);
    const closed=(!silat||grip>.12||striking||p>.25);
    u.fore[i].userData.closed.visible=closed;u.fore[i].userData.open.visible=!closed
  }
  if(u.duelFace){
    // Marah saat mengerahkan tenaga, mata menyipit ketika menahan benturan.
    const effort=Math.round(sat(.084+.17*guard+.29*coil+.47*drive+.88*recoil)*10)/10;
    const blink=Math.round(sat(recoil*1.24)*8)/8;
    const jaw=Math.round((.44+recoil*3.85+drive*2.9)*2)/2;
    const key=effort*10000+blink*100+jaw;
    if(key!==state.lastFace){u.duelFace(effort,0,blink,jaw,blink*.28);state.lastFace=key}
  }
  if(u.shadow&&state.side!=null)u.shadow.position.y=.313-model.position.y;
  model.updateMatrixWorld(true)
}
// Titik kontak mengikuti buku jari atau ujung sepatu.
export function impactPoint(model,action){
  const u=model.userData;
  return action.kind==='kick'?V(0,.008,.143).applyMatrix4(u.feet[action.limb].matrixWorld)
    :V(-.011*(action.limb?1:-1),-.329,.009).applyMatrix4(u.fore[action.limb].matrixWorld)
}
export function contactTest(model,target,action,blocking){
  const point=impactPoint(model,action);
  const u=target.userData,space=V();
  let separation=Infinity;
  const touch=(bone,a,b,radius)=>{
    const seg=new T.Line3(a.applyMatrix4(bone.matrixWorld),b.applyMatrix4(bone.matrixWorld));
    seg.closestPointToPoint(point,true,space);
    const delta=point.distanceTo(space)-radius;
    if(delta<separation){separation=delta}
  };
  const reach=action.kind==='kick'?.086:.062;
  if(action.variant==='low')for(let i=0;i<2;i++){
    touch(u.legs[i],V(0,-.06,0),V(0,-.42,0),.092);
    touch(u.shins[i],V(),V(0,-.33,0),.073)
  }
  touch(u.spine,V(0,.038,.016),V(0,.454,0),.173);
  touch(u.head,V(0,-.08,0),V(0,.04,.005),.111);
  if(blocking)for(const arm of u.fore)touch(arm,V(),V(0,-.319,0),.107);
  return {point,hit:separation<=reach,blocked:blocking&&separation<=reach}
}
