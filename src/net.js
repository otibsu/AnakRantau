import {normalize,packLook} from './data.js';
import {firebaseConfig} from './firebase-config.js';
const SDK='https://www.gstatic.com/firebasejs/10.14.1/';
export function configured(){return ['apiKey','authDomain','projectId','databaseURL'].every(k=>typeof firebaseConfig[k]==='string'&&firebaseConfig[k].length>5&&!firebaseConfig[k].includes('YOUR_'))}
export class Network{
constructor(onPlayers,onState){this.onPlayers=onPlayers;this.onState=onState;this.last=0;this.room=null;this.uid=null;this.unsub=null;this.connUnsub=null;this.writeInFlight=false;this.cloudReady=false;this.generation=0}
async connect(){if(this.cloudReady)return;if(!configured())throw new Error('Konfigurasi Firebase belum diisi. Lihat docs/FIREBASE.md.');const [app,auth,db]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-database.js')]);this.dbapi=db;this.app=app.getApps().length?app.getApp():app.initializeApp(firebaseConfig);this.auth=auth.getAuth(this.app);this.db=db.getDatabase(this.app);const user=this.auth.currentUser||(await auth.signInAnonymously(this.auth)).user;this.uid=user.uid;this.cloudReady=true}
async join(code,p,pose){await this.connect();await this.leave();const id=String(code).trim().toUpperCase();if(!/^[A-Z0-9_-]{3,16}$/.test(id))throw new Error('Kode room: 3–16 karakter A–Z, angka, _ atau -.');const d=this.dbapi;this.room=id;const generation=++this.generation;this.ref=d.ref(this.db,'rooms/'+id+'/players/'+this.uid);let playerRef=this.ref;try{await d.onDisconnect(playerRef).remove();this.basicLook=false;this.legacy=false;
try{await d.set(playerRef,this.payload(p,pose))}
catch(err){
  if(err?.code!=='PERMISSION_DENIED')throw err;
  // Format sebelum 0.3 dapat mempertahankan seluruh detail kecuali janggut.
  this.legacy=true;
  try{
    if(!p.beard)throw err;
    await d.set(playerRef,this.payload(p,pose))
  }catch(legacyError){
    if(legacyError?.code!=='PERMISSION_DENIED')throw legacyError;
    this.basicLook=true;await d.set(playerRef,this.payload(p,pose))
  }
}
this.connUnsub=d.onValue(d.ref(this.db,'.info/connected'),s=>{if(s.val()&&generation===this.generation)d.onDisconnect(playerRef).remove().catch(()=>{})});this.unsub=d.onValue(d.ref(this.db,'rooms/'+id+'/players'),s=>{if(generation!==this.generation)return;const all=s.val()||{};delete all[this.uid];this.onPlayers(all);this.onState('Room '+id+' · '+(Object.keys(all).length+1)+' pemain'+(this.basicLook?' · tampilan dasar':this.legacy?' · tanpa janggut':''))},e=>this.onState('Room gagal: '+e.message));this.onState('Room '+id);return id}catch(e){await this.leave();throw e}}
payload(p,pose){return {...(this.basicLook?{}:{details:this.legacy?packLook(p).slice(0,19):packLook(p)}),name:p.name,face:p.face,skin:p.skin,hair:p.hair,body:p.body,shirt:p.shirt,x:Math.round(pose.x*100)/100,z:Math.round(pose.z*100)/100,yaw:Math.round(Math.atan2(Math.sin(pose.yaw),Math.cos(pose.yaw))*100)/100,move:Math.round(pose.move*100)/100,updatedAt:this.dbapi.serverTimestamp()}}
tick(now,p,pose){if(!this.room||this.writeInFlight||now-this.last<150)return;this.last=now;this.writeInFlight=true;let gen=this.generation;this.dbapi.set(this.ref,this.payload(p,pose)).catch(e=>{if(gen===this.generation)this.onState('Koneksi terputus: '+e.message)}).finally(()=>{this.writeInFlight=false})}
async leave(){this.generation++;this.unsub?.();this.connUnsub?.();this.unsub=null;this.connUnsub=null;const ref=this.ref;this.room=null;this.ref=null;this.onPlayers({});if(ref){try{await this.dbapi.onDisconnect(ref).cancel();await this.dbapi.remove(ref)}catch{}}this.onState('Offline')}
async upload(p){await this.connect();const profile=normalize(p);await this.dbapi.set(this.dbapi.ref(this.db,'profiles/'+this.uid),{...profile,updatedAt:this.dbapi.serverTimestamp()})}
async download(){await this.connect();const s=await this.dbapi.get(this.dbapi.ref(this.db,'profiles/'+this.uid));if(!s.exists())throw new Error('Belum ada profil tersimpan di cloud.');return normalize(s.val())}
}
