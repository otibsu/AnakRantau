import {firebaseWire,lanWire,roomCode} from './transport.js';
import {normalize,packLook} from './data.js';
import {firebaseConfig} from './firebase-config.js';
const SDK='https://www.gstatic.com/firebasejs/10.14.1/';
export function configured(){return ['apiKey','authDomain','projectId','databaseURL'].every(k=>typeof firebaseConfig[k]==='string'&&firebaseConfig[k].length>5&&!firebaseConfig[k].includes('YOUR_'))}
export class Network{
constructor(onPlayers,onState){
  this.onPlayers=onPlayers;this.onState=onState;this.last=-Infinity;this.room=null;this.uid=null;
  this.wire=null;this.writeInFlight=false;this.cloudReady=false;this.generation=0
}
async connect(){if(this.cloudReady)return;if(!configured())throw new Error('Konfigurasi Firebase belum diisi. Lihat docs/FIREBASE.md.');const [app,auth,db]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-database.js')]);this.dbapi=db;this.app=app.getApps().length?app.getApp():app.initializeApp(firebaseConfig);this.auth=auth.getAuth(this.app);this.db=db.getDatabase(this.app);const user=this.auth.currentUser||(await auth.signInAnonymously(this.auth)).user;this.uid=user.uid;this.cloudReady=true}
async join(code,p,pose,type='Firebase',base=''){
  const room=roomCode(code);await this.leave();
  const gen=++this.generation;
  const gone=message=>{
    if(gen!==this.generation)return;
    this.leave().catch(()=>{});this.onState(message);this.onDrop?.(message)
  };
  if(type!=='Wi-Fi')await this.connect();
  const wire=type==='Wi-Fi'?await lanWire(room,gone,base):await firebaseWire(this.dbapi,this.db,this.uid,room,gone);
  if(gen!==this.generation){await wire.close();throw Error('Permintaan sudah dibatalkan.')}
  this.born=Math.round(wire.now());this.room=room;this.wire=wire;this.last=-Infinity;
  try{
    await wire.put('city',this.payload(p,pose));
    if(this.wire!==wire)throw Error('Sesi sudah ditutup');
    this.unsub=wire.watch('city',rows=>{
      if(gen!==this.generation)return;
      const list=Object.entries(rows).filter(([,v])=>v&&v.uid&&wire.now()-v.ts<60000)
        .sort((a,b)=>a[1].born-b[1].born||(a[0]<b[0]?-1:1));
      const unique=new Set(),people=[];
      for(const [id,v] of list){
        if(unique.has(v.uid)){if(id===wire.id)return gone('Akun ini aktif di tab lain.');continue}
        unique.add(v.uid);
        if(id===wire.id&&unique.size>12)return gone('Ruang penuh. Pilih kode lain.');
        if(id!==wire.id&&v.visible&&unique.size<=12)people.push([id,v])
      }
      this.onPlayers(Object.fromEntries(people));
      this.onState(wire.type+' · '+room+' · '+Math.min(12,unique.size)+'/12 pemain')
    });
    return room
  }catch(e){if(this.wire===wire)await this.leave();throw e}
}
payload(p,pose){
  const v=normalize(p),{x,z,yaw,move,fun,gesture,visible=true}=pose;
  const event=gesture&&this.wire.now()-gesture.at<1000?gesture:{};
  return {born:this.born,visible,fun:visible&&!!fun,...event,...(this.basicLook?{}:{details:this.legacy?packLook(v).slice(0,19):packLook(v)}),name:v.name,face:v.face,skin:v.skin,hair:v.hair,body:v.body,shirt:v.shirt,
    x:Math.round(x*100)/100,z:Math.round(z*100)/100,yaw:Math.round(Math.atan2(Math.sin(yaw),Math.cos(yaw))*100)/100,move:Math.round((move||0)*100)/100}
}
tick(now,p,pose){
  const w=this.wire;if(!w)return;
  const key=[pose.visible,pose.fun,pose.gesture?.at].join('/');
  const changed=this.key!==key;
  if(!changed&&(this.writeInFlight||now-this.last<(pose.visible===false?12000:132)))return;
  this.last=now;this.key=key;this.writeInFlight=true;
  const seq=this.postSeq=(this.postSeq||0)+1;
  w.put('city',this.payload(p,pose)).catch(()=>{if(w===this.wire)this.onState('Pembaruan kota gagal')})
    .finally(()=>{if(seq===this.postSeq)this.writeInFlight=false})
}
async leave(){
  this.generation++;this.unsub?.();this.unsub=null;
  const w=this.wire;this.wire=null;this.room=null;this.key=null;this.writeInFlight=false;
  this.onPlayers({});this.onState('Offline');
  if(w)await w.close()
}
async upload(p){await this.connect();const profile=normalize(p);await this.dbapi.set(this.dbapi.ref(this.db,'profiles/'+this.uid),{...profile,updatedAt:this.dbapi.serverTimestamp()})}
async download(){await this.connect();const s=await this.dbapi.get(this.dbapi.ref(this.db,'profiles/'+this.uid));if(!s.exists())throw new Error('Belum ada profil tersimpan di cloud.');return normalize(s.val())}
}
