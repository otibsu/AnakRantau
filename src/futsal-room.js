import {advance,makeMatch,STEP,cleanMove,side} from './futsal.js';
import {packLook,normalize} from './data.js';
export function appearance(profile){
  const p=normalize(profile);
  return {name:p.name,face:p.face,hair:p.hair,skin:p.skin,body:p.body,details:packLook(p)}
}
export function sortedTeam(list){
  const seen=new Set();
  return Object.entries(list).filter(([id,p])=>p&&p.uid&&Number.isFinite(p.ts)&&typeof p.ticket==='string'&&typeof p.name==='string')
    .sort((a,b)=>a[1].ts-b[1].ts||(a[0]<b[0]?-1:a[0]===b[0]?0:1))
    .filter(([,p])=>{if(seen.has(p.uid))return false;seen.add(p.uid);return true})
    .map(([id,p],i)=>({...p,id,team:side(i)}))
}
const round=v=>Math.round(v*1000)/1000;
const keys=['x','z','vx','vz','yaw','kick','slide','energy'];
export function packFrame(s){
  const b=s.ball;
  return JSON.stringify([s.tick,round(s.remaining),s.phase,round(s.delay),s.team,s.notice,s.score,s.fx,
    [round(b.x),round(b.y),round(b.z),b.owner,b.last],s.players.map(p=>keys.map(k=>round(p[k])))])
}
export function readFrame(data){
  try{
    const [tick,remaining,phase,delay,team,notice,score,fx,ball,players]=JSON.parse(data);
    const good=(list,n)=>Array.isArray(list)&&list.length===n&&list.every(x=>Number.isFinite(x)&&Math.abs(x)<20000);
    if(!good([tick,remaining,delay,fx],4)||!Number.isInteger(tick)||tick<0||remaining<0||remaining>120||
      !['play','goal','start','out','end'].includes(phase)||![0,1].includes(team)||!good(score,2)||!score.every(n=>Number.isInteger(n)&&n>=0&&n<=5)||
      !['','GOL','Bola gawang','Sepak pojok','Tendangan ke dalam'].includes(notice)||!good(ball,5)||
      Math.abs(ball[0])>13||Math.abs(ball[2])>8||ball[1]<0||ball[1]>5||!Number.isInteger(ball[3])||ball[3]<-1||ball[3]>5||!Number.isInteger(ball[4])||ball[4]<0||ball[4]>5||
      !Array.isArray(players)||players.length!==6||players.some(a=>!good(a,keys.length)||Math.abs(a[0])>11||Math.abs(a[1])>6.5))return;
    return {tick,remaining,phase,delay,team,notice,score,fx,ball:{x:ball[0],y:ball[1],z:ball[2],owner:ball[3],last:ball[4]},
      players:players.map((a,i)=>({i,...Object.fromEntries(keys.map((k,j)=>[k,a[j]]))}))}
  }catch{return}
}
let attempt=0;
export class SixPlayers{
  constructor(wire,profile,{roster,start,stop}){
    this.w=wire;this.profile=profile;this.show=roster;this.play=start;this.stopped=stop;
    this.off=[];this.members=[];this.slot=-1;this.inputs=Array.from({length:6},()=>({}));
    this.lastAction=Array(6).fill(0);this.lastMove=Array(6).fill(0);this.lastSeen=Array(6).fill(0);
    this.q=0;this.a=0;this.last='';this.elapsed=0;this.lastOut=-Infinity;this.lastFrame=-Infinity;
    this.ticket=Date.now().toString(36)+'-'+(++attempt)+'-'+Math.random().toString(36).slice(2,7)
  }
  async join(){
    try{
      await this.w.put('squad',{...appearance(this.profile),ticket:this.ticket});
      if(!this.closed)this.off.push(this.w.watch('squad',v=>this.changed(v)))
    }
    catch{this.abort('Gagal memasuki lapangan. Periksa koneksi dan aturan ruang.')}
  }
  changed(values){
    if(this.closed||this.state?.phase==='end')return;
    if(this.id){
      if(this.members.some(p=>values[p.id]?.ticket!==p.ticket||values[p.id]?.uid!==p.uid))
        this.abort('Satu peserta keluar. Pertandingan dihentikan.');
      return
    }
    const team=sortedTeam(values),place=team.findIndex(q=>q.id===this.w.id&&q.ticket===this.ticket);
    if(place<0){
      if(this.id||values[this.w.id]?.ticket===this.ticket)this.abort('Sesi akun ini sudah berubah.');
      return
    }
    if(place>5){this.abort('Enam tempat sudah terisi. Gunakan kode ruang lain.');return}
    const group=team.slice(0,6),id=group.map(p=>p.id+'~'+p.ticket).join('|');
    this.members=group;this.slot=place;this.show(group,place);
    if(group.length!==6)return;
    this.id=id;this.state=makeMatch();this.lastPacket=this.w.now();this.lastSeen.fill(this.lastPacket);
    if(place===0){
      this.off.push(this.w.watch('input',rows=>this.receive(rows)))
    }else{
      this.off.push(this.w.watch('screen',v=>{
        if(this.closed||v.key!==id||v.uid!==group[0].uid||typeof v.data!=='string')return;
        const s=readFrame(v.data);if(!s||s.tick<this.state.tick)return;
        this.lastPacket=this.w.now();this.state=s
      },group[0].id))
    }
    this.play(this)
  }
  receive(rows){
    if(this.closed)return;
    for(let i=1;i<6;i++){
      const m=this.members[i],r=rows[m.id];if(!r||r.uid!==m.uid||r.ticket!==m.ticket||!Number.isSafeInteger(r.q)||r.q<=this.lastMove[i])continue;
      this.lastMove[i]=r.q;this.lastSeen[i]=this.w.now();
      const input=cleanMove(r);
      if(Number.isSafeInteger(r.a)&&r.a>this.lastAction[i])this.lastAction[i]=r.a;
      else input.action=this.inputs[i].action||'';
      this.inputs[i]=input
    }
  }
  post(t,v){
    this.w.put(t,v).catch(()=>{if(!this.closed)this.abort('Koneksi lapangan terputus.')})
  }
  step(seconds,controls){
    if(this.closed||!this.state||this.state.phase==='end')return;
    const now=this.w.now(),q=cleanMove(controls);
    if(this.slot!==0){
      if(now-this.lastPacket>15000){this.abort('Pemandu pertandingan tidak merespons.');return}
      if(q.action){this.a++;this.last=q.action}
      const m=JSON.stringify([round(q.x),round(q.z),q.run]);
      if(q.action||now-this.lastOut>500||(m!==this.lastSent&&now-this.lastOut>=54)){
        this.post('input',{q:++this.q,a:this.a,action:this.last,x:round(q.x),z:round(q.z),run:q.run,ticket:this.ticket});
        this.lastOut=now;this.lastSent=m
      }
      return
    }
    for(let i=1;i<6;i++){
      const lag=now-this.lastSeen[i];
      if(lag>15000){this.abort('Koneksi salah satu pemain tidak merespons.');return}
      if(lag>1200)this.inputs[i]={}
    }
    if(!q.action)q.action=this.inputs[0].action||'';
    this.inputs[0]=q;
    this.elapsed+=Math.min(.25,seconds);
    while(this.elapsed>=STEP){advance(this.state,this.inputs,false);this.elapsed-=STEP}
    if(now-this.lastFrame>=78||this.state.phase==='end'||this.fx!==this.state.fx){
      this.fx=this.state.fx;this.lastFrame=now;this.post('screen',{key:this.id,data:packFrame(this.state)})
    }
  }
  abort(why){if(this.closed)return;this.close();this.stopped(why)}
  close(){
    if(this.closed)return;this.closed=true;for(const off of this.off)off();
    for(const t of ['squad','input','screen'])this.w.put(t,null).catch(()=>{})
  }
}
