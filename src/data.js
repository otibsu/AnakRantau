import {HAMLETS} from './bambu.js';
import {cleanWins} from './jawara.js';
import {RESIDENTS} from './streets.js';
export const VERSION='0.4.9';
export const SAVE_KEY='anak-rantau.profile.v1';
export const COLORS={teal:'#264d48',navy:'#283a60',cream:'#c9bda2',brick:'#a84e38',black:'#292d30',orange:'#e68d35',olive:'#718050'};
export const SKINS=['#a9714c','#d5aa84','#805137'];
export const COSTUMES=[{id:'teal',name:'Kaos hijau',price:0},{id:'navy',name:'Kaos dongker',price:0},{id:'cream',name:'Kaos krem',price:0},{id:'brick',name:'Kaos bata',price:3500},{id:'black',name:'Kaos hitam',price:5000},{id:'orange',name:'Jersey oranye',price:6500},{id:'olive',name:'Kaos zaitun',price:4200}];
export const PLACES=[
...HAMLETS.map(p=>({...p,desc:'Egrang, gasing dan kentongan',color:'#ffe47e',icon:'▥'})),
{id:'futsal',name:'Lapangan Futsal',desc:'Futsal 3 lawan 3',x:-8,z:16,color:'#47e0fe',icon:'⚽'},
{id:'home',name:'Kontrakan',desc:'Istirahat dan ubah karakter',x:8,z:8,color:'#a6c1a6',icon:'⌂'},
{id:'work',name:'Kawasan Industri',desc:'Kerja harian dan upah',x:-31,z:-23,color:'#eab26b',icon:'▣'},
{id:'gym',name:'Sasana Rantau',desc:'Latihan kekuatan dan stamina',x:28,z:-13,color:'#eb8d79',icon:'✦'},
{id:'arena',name:'Gelanggang Bela Diri',desc:'Duel melawan AI atau teman',x:30,z:27,color:'#eab26b',icon:'⚑'},
{id:'panco',name:'Warung Panco',desc:'Panco melawan AI atau teman',x:-17,z:27,color:'#e3b16f',icon:'✊'},
{id:'race',name:'Sirkuit Sepeda',desc:'Balap sepeda mengelilingi kota',x:-33,z:4,color:'#9be28a',icon:'◎'},
{id:'coffee',name:'Kedai Senja',desc:'Kopi tubruk, kopi susu dan roti cokelat',x:14,z:-29.32,color:'#ffbc78',icon:'☕'},
{id:'shop',name:'Pasar Rantau',desc:'Belanja pakaian virtual',x:7,z:-30,color:'#b3d9c1',icon:'▤'}
];
export const ROUTE=[[-33,4],[-33,-34],[0,-34],[33,-34],[33,4],[33,34],[0,34],[-33,34],[-33,4]];
export const STYLES={Silat:{damage:13,range:2.1,cooldown:.52},Karate:{damage:15,range:1.95,cooldown:.64},Boxing:{damage:10,range:1.70,cooldown:.38}};
const cleanName=s=>String(s||'Perantau').trim().slice(0,22)||'Perantau';
const finite=(x,d,min,max)=>Number.isFinite(Number(x))?Math.min(max,Math.max(min,Number(x))):d;
export function initialProfile(name='Perantau',look={}){
return {name:cleanName(name),face:0,beard:0,skin:0,hair:1,jaw:0,eyes:0,nose:0,mouth:0,hairTint:0,hat:0,eyewear:0,print:0,cut:0,denim:0,shoes:0,body:1,shirt:'teal',style:'Silat',cash:2500,xp:0,fitness:1,inventory:['teal','navy','cream'],work:0,wins:0,jawara:[],races:0,training:0,panco:0,met:[],position:[8,11],...look};
}
export function normalize(p){
const d=initialProfile(p?.name),v={...d,...p};v.name=cleanName(v.name);v.face=Math.round(finite(v.face,0,0,2));v.skin=Math.round(finite(v.skin,0,0,2));v.hair=Math.round(finite(v.hair,0,0,3));v.body=finite(v.body,1,.85,1.2);
for(const k of ['jaw','eyes','nose','mouth'])v[k]=Math.round(finite(v[k],0,-100,100));
for(const k of ['beard','hairTint','hat','eyewear','print','cut','denim','shoes'])v[k]=Math.round(finite(v[k],0,0,2));
v.inventory=[...new Set([...d.inventory,...(Array.isArray(v.inventory)?v.inventory:[])].filter(x=>Object.hasOwn(COLORS,x)))];v.shirt=v.inventory.includes(v.shirt)?v.shirt:'teal';v.style=Object.hasOwn(STYLES,v.style)?v.style:'Silat';
for(const k of ['cash','xp','work','wins','races','training','panco'])v[k]=Math.floor(finite(v[k],d[k],0,1e8));
v.fitness=finite(v.fitness,1,1,5);
v.jawara=cleanWins(v.jawara);
if(v.bambu&&typeof v.bambu==='object'){
  v.bambu=Object.fromEntries(['egrang','gasing','kentong'].filter(k=>Number(v.bambu[k])>0)
    .map(k=>[k,Math.floor(finite(v.bambu[k],0,0,1500))]))
}else delete v.bambu;
v.met=RESIDENTS.map(row=>row[0]).filter(id=>Array.isArray(v.met)&&v.met.includes(id));
v.position=Array.isArray(v.position)&&v.position.length===2?v.position.map((x,i)=>finite(x,d.position[i],-43,43)):d.position;return v;
}
export function loadProfile(){try{const p=JSON.parse(localStorage.getItem(SAVE_KEY));return p?normalize(p):null}catch{return null}}
export function saveProfile(p){try{localStorage.setItem(SAVE_KEY,JSON.stringify(normalize(p)));return true}catch{return false}}
export function level(p){return 1+Math.floor(p.xp/100)}
export function rupiah(n){return Math.floor(n).toLocaleString('id-ID')}
export function quest(p){if(!p.work)return ['Awal yang baru','Temui mandor di Kawasan Industri.','0/1 tugas kerja'];if(!p.training)return ['Latihan untuk berkembang','Kunjungi Sasana Rantau dan lakukan latihan.','0/1 latihan'];if(!p.wins)return ['Langkah menuju juara','Menangkan duel di Gelanggang Bela Diri.','0/1 kemenangan'];if(!p.races)return ['Kejar garis finis','Ikuti balap di Sirkuit Sepeda.','0/1 balapan'];if(!p.panco)return ['Kuatkan mental','Menangkan pertandingan di Warung Panco.','0/1 kemenangan'];return ['Merintis masa depan','Tingkatkan level, koleksi pakaian, dan jelajahi kota.','Perjalanan bebas']}

// Satu kolom tambahan dan opsional untuk klien ruang yang sudah mendukung v0.2.
const faceKeys=['jaw','eyes','nose','mouth'];
const outfitKeys=['hairTint','hat','eyewear','print','cut','denim','shoes'];
export function packLook(p){
  const v=normalize(p);
  return faceKeys.map(k=>String(100+v[k]).padStart(3,'0')).join('')+outfitKeys.map(k=>v[k]).join('')+(v.beard||'')
}
export function unpackLook(s){
  if(typeof s!=='string'||!/^([01][0-9][0-9]|200){4}[012]{7,8}$/.test(s))return {};
  return {beard:Number(s[19]||0),...Object.fromEntries([...faceKeys,...outfitKeys].map((k,i)=>[k,i<4?Number(s.slice(i*3,i*3+3))-100:Number(s[8+i])]))}
}
