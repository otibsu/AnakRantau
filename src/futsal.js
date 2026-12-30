// Futsal Rantau. Sumbu x menuju gawang lawan untuk tim Karawang. Semua satuan dalam meter dan detik.
export const HALF=11, SIDE=6.5, GOAL=1.8, BAR=2.05, R=.143, STEP=1/60, DURATION=120;
export const clubs=['Karawang','Bekasi'];
export const side=i=>i%2; // Urutan bergabung bergantian. Pasangan 5 & 6 mula-mula menjadi kiper.
const dir=i=>1-2*side(i);
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const unit=(x,z)=>{const d=Math.hypot(x,z)||1;return [x/d,z/d]};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const cleanMove=(q={})=>{
  const x=Number.isFinite(q.x)?q.x:0,z=Number.isFinite(q.z)?q.z:0,k=Math.max(1,Math.hypot(x,z));
  return {x:x/k,z:z/k,run:q.run===true,action:['shot','pass','steal'].includes(q.action)?q.action:''}
};
function reset(s,team){
  for(const p of s.players){
    const d=dir(p.i),home=side(p.i)===team;
    Object.assign(p,{x:d*(p.i>=4?-9.45:p.i>=2?-3.9:home?-.57:-2.95),
      z:p.i>=4?0:p.i>=2?d*3.05:home?0:-d*.85,vx:0,vz:0,yaw:d*Math.PI/2,cd:0,kick:0,slide:0})
  }
  Object.assign(s.ball,{x:0,y:R,z:0,vx:0,vy:0,vz:0,owner:team,last:team,lock:0,guard:.6});
  s.posTime=0
}
export function makeMatch(){
  const s={tick:0,remaining:DURATION,score:[0,0],phase:'start',delay:2.7,notice:'',team:0,
    players:Array.from({length:6},(_,i)=>({i,energy:1})),ball:{},posTime:0,fx:0};
  reset(s,0);return s
}
function mateFor(s,p,m){
  let best=-Infinity,choice;
  const moving=Math.hypot(m.x,m.z)>.19;
  for(const a of s.players)if(a!==p&&side(p.i)===side(a.i)){
    const [x,z]=unit(a.x-p.x,a.z-p.z);
    const value=(moving?(x*m.x+z*m.z)*7:dir(p.i)*x*2)-dist(a,p)*.135+(a.i<4?1:0);
    if(value>best){best=value;choice=a}
  }
  return choice
}
function kick(s,p,m){
  const b=s.ball,shot=m.action==='shot',d=dir(p.i);
  let dx,dz;
  if(shot){
    dx=d*(HALF+.2)-p.x;
    dz=clamp(m.z*1.45-.23*Math.sign(p.z),-1.52,1.52)-p.z
  }else{
    const a=mateFor(s,p,m),lead=Math.min(.48,dist(a,p)/13);
    dx=clamp(a.x+lead*a.vx,-HALF+.3,HALF-.3)-p.x;
    dz=clamp(a.z+lead*a.vz,-SIDE+.3,SIDE-.3)-p.z
  }
  const [x,z]=unit(dx,dz),speed=shot?17.7:clamp(7+Math.hypot(dx,dz)*.53,8.1,14.5);
  p.yaw=Math.atan2(x,z);p.kick=.32;p.cd=.29;
  Object.assign(b,{x:p.x+x*.50,z:p.z+z*.50,owner:-1,last:p.i,lock:.27,guard:0,vx:speed*x,vz:speed*z,vy:shot?3.45:.77,y:R+.03});
  s.fx++
}
function gain(s,p,protect=.28){
  Object.assign(s.ball,{owner:p.i,last:p.i,vx:0,vz:0,vy:0,y:R,guard:protect,lock:0});
  s.posTime=0
}
function restart(s,team,x,z,label){
  const target={x,z},p=s.players.filter(p=>side(p.i)===team).sort((a,b)=>dist(a,target)-dist(b,target))[0];
  const [dx,dz]=unit(-x,-z);
  p.x=x+dx*.56;p.z=z+dz*.56;p.yaw=Math.atan2(-dx,-dz);
  for(const a of s.players){
    a.vx=a.vz=0;
    if(a===p||dist(p,a)>1.6)continue;
    a.x=clamp(p.x+dx*2,-HALF+.4,HALF-.4);
    a.z=clamp(p.z+dz*2,-SIDE+.4,SIDE-.4)
  }
  gain(s,p,.67);p.yaw=Math.atan2(dx,dz);
  Object.assign(s.ball,{x,z});Object.assign(s,{phase:'out',team,delay:1.12,notice:label})
}
function edge(s){
  const b=s.ball;
  if(Math.abs(b.x)>HALF+R){
    const x=Math.sign(b.x),team=x>0?0:1;
    if(Math.abs(b.z)<GOAL-R&&b.y<BAR-R){
      s.score[team]++;s.phase='goal';s.team=team;s.delay=2.15;s.notice='GOL';s.fx++;
      b.owner=-1;b.vx=x*3;b.vz*=.22;b.vy*=.45;return
    }
    const corner=side(b.last)!==team;
    return restart(s,1-side(b.last),x*(corner?HALF-.25:HALF-1),corner?(Math.sign(b.z)||1)*(SIDE-.25):0,corner?'Sepak pojok':'Bola gawang')
  }
  if(Math.abs(b.z)>SIDE+R)restart(s,1-side(b.last),clamp(b.x,-HALF+.75,HALF-.75),Math.sign(b.z)*(SIDE-.18),'Tendangan ke dalam')
}
function bot(s,p){
  const b=s.ball,team=side(p.i),d=dir(p.i),friends=s.players.filter(a=>side(a.i)===team),q=dir(p.i)*p.x;
  const owner=b.owner>=0?s.players[b.owner]:null,own=owner&&side(owner.i)===team;
  let tx=b.x,tz=b.z,action='',run=false;
  if(b.owner===p.i){
    tx=10.8*d;tz=-Math.sign(p.z)*.22;
    const mate=friends.filter(a=>a!==p).sort((a,b)=>d*(b.x-a.x))[0];
    const danger=s.players.some(a=>side(a.i)!==team&&dist(p,a)<1.72);
    if((p.i>=4||danger&&mate.x*d>q+.5||s.posTime>2.65&&mate.x*d>q-2)&&s.posTime>.32){
      tx=mate.x;tz=mate.z;action='pass'
    }else if((q>5.3||q>2.5&&danger)&&s.posTime>.42){
      action='shot';tz=p.z+(Math.sin(s.tick*.4)>0?7:-7)
    }
    run=true
  }else if(p.i>=4){
    tx=-d*(b.x*d<-6?9.45:9.98);tz=clamp(b.z*.53,-1.34,1.34);
    if(!own&&dist(p,b)<1.54){tx=b.x;tz=b.z;action='steal'}
  }else if(own){
    tx=clamp(b.x+2.7*d,-7.6,7.6);tz=b.z>.3?-2.7:2.7
  }else{
    const closest=friends.filter(a=>a.i<4).sort((a,c)=>dist(a,b)-dist(c,b))[0];
    if(closest===p||dist(p,b)<1.65){
      tx+=b.vx*.14;tz+=b.vz*.14;run=dist(p,b)>3;
      if(owner&&dist(p,owner)<1.23)action='steal'
    }else{
      tx=clamp(b.x-3.8*d,-7.3,7.3);tz=clamp(-b.z*.6,-3.8,3.8)
    }
  }
  const range=Math.hypot(tx-p.x,tz-p.z),[x,z]=unit(tx-p.x,tz-p.z),k=Math.min(.88,range*1.8);
  return {x:x*k,z:z*k,action,run}
}
function step(s,commands,ai){
  const dt=STEP,b=s.ball;
  if(s.phase==='end')return;
  s.tick++;
  if(s.phase!=='play'){
    if(s.phase==='goal'){
      b.x=clamp(b.x+b.vx*dt,-HALF-.80,HALF+.80);b.y=Math.max(R,b.y-dt*2);
      b.z=clamp(b.z+b.vz*dt,-GOAL+.15,GOAL-.15)
    }
    s.delay-=dt;
    if(s.delay>0)return;
    if(s.phase==='goal'){
      if(Math.max(...s.score)>=5||s.remaining<=0){s.phase='end';return}
      reset(s,1-s.team);s.phase='start';s.delay=1.3;return
    }
    s.phase='play';s.notice=''
  }
  s.remaining=Math.max(0,s.remaining-dt);
  if(s.remaining<1e-8){s.remaining=0;s.phase='end';return}
  b.guard=Math.max(0,b.guard-dt);b.lock=Math.max(0,b.lock-dt);s.posTime+=dt;
  const moves=s.players.map((p,i)=>ai&&i!==0?bot(s,p):cleanMove(commands[i]));
  const steals=[];
  for(const p of s.players){
    const m=moves[p.i],len=Math.hypot(m.x,m.z),running=m.run&&p.energy>.02&&len>.1;
    p.energy=clamp(p.energy+dt*(running?-.15:m.run&&len>.1?0:.095),0,1);
    p.cd=Math.max(0,p.cd-dt);p.kick=Math.max(0,p.kick-dt);p.slide=Math.max(0,p.slide-dt);
    if(m.action==='steal'&&p.i!==b.owner&&p.cd===0){
      p.slide=.24;p.cd=.72;
      if(b.owner>=0&&side(b.owner)!==side(p.i)&&!b.guard&&dist(p,b)<1.38&&dist(p,s.players[b.owner])<1.65)steals.push(p)
    }
    if(p.i===b.owner&&(m.action==='shot'||m.action==='pass')&&!p.cd)kick(s,p,m);
    const speed=(running?6.3:4.25)*(b.owner===p.i?.91:1)*(p.kick>.1?.44:1);
    p.vx+=(m.x*speed-p.vx)*.22;p.vz+=(m.z*speed-p.vz)*.22;
    p.x+=p.vx*dt;p.z+=p.vz*dt;
    if(len>.05&&p.kick<.09)p.yaw=Math.atan2(m.x,m.z)
  }
  for(let k=0;k<2;k++)for(const p of s.players)for(let j=p.i+1;j<6;j++){
    const q=s.players[j],r=dist(p,q);if(r>=.67)continue;
    const dx=r?(p.x-q.x)/r:1,dz=r?(p.z-q.z)/r:0,t=(.67-r)*.5;
    p.x+=dx*t;p.z+=dz*t;q.x-=dx*t;q.z-=dz*t
  }
  for(const p of s.players){p.x=clamp(p.x,-HALF+.28,HALF-.28);p.z=clamp(p.z,-SIDE+.28,SIDE-.28)}
  if(steals.length&&b.owner!==-1){const best=steals.sort((a,c)=>dist(a,b)-dist(c,b))[0];gain(s,best,.42);s.fx++}
  if(b.owner>=0){
    const p=s.players[b.owner],r=.50+Math.abs(Math.sin(s.tick*.13))*.084;
    b.x=p.x+Math.sin(p.yaw)*r;b.z=p.z+Math.cos(p.yaw)*r;
    b.y=R+.016*Math.abs(Math.sin(s.tick*.14));
  }else{
    b.x+=b.vx*dt;b.z+=b.vz*dt;b.vy-=9.81*dt;b.y+=b.vy*dt;
    if(b.y<R){b.y=R;b.vy=Math.abs(b.vy)>.8?-b.vy*.33:0}
    const k=Math.exp(-dt*(b.y<=R+.01?1.1:.23));
    b.vx*=k;b.vz*=k;
    if(Math.abs(Math.abs(b.x)-HALF)<R+.04&&Math.abs(Math.abs(b.z)-GOAL)<R+.04&&b.y<BAR+.1&&b.vx*b.x>0){
      b.vx*=-.61;b.vz+=Math.sign(b.z)*1.5;s.fx++
    }
    const candidates=s.players.filter(p=>{
      const keeper=p.i>=4&&p.x*dir(p.i)<-7.8&&Math.abs(p.z)<3.3;
      return (p.i!==b.last||!b.lock)&&dist(p,b)<(keeper?.79:.52)&&b.y<(keeper?1.52:.59)
    }).sort((a,c)=>dist(a,b)-dist(c,b));
    if(candidates.length&&Math.abs(b.x)<=HALF&&Math.abs(b.z)<=SIDE){
      const p=candidates[0];if(p.i>=4)p.slide=.24;
      gain(s,p)
    }
  }
  edge(s)
}
// Setiap ketukan dipakai untuk satu langkah. Arah dan lari tetap aktif selama ditahan.
export function advance(s,inputs=[],bots=false){
  step(s,inputs,bots);
  for(const input of inputs)if(input)input.action='';
  return s
}
