// Baca hanya nilai Web App berupa string. Potongan <script>, SDK dan Analytics di berkas lama tidak dieksekusi.
const allowed=new Set(['apiKey','authDomain','projectId','databaseURL','appId','storageBucket','messagingSenderId','measurementId']);
const tokens=/\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[\w$]+|[^\s]/g;
const literal=t=>typeof t==='string'&&/^(["'`])/.test(t)&&t.at(-1)===t[0]&&t.length>=2;
function value(t){
  if(!literal(t))return '';
  return t.slice(1,-1).trim().replace(/\\\//g,'/')
}
function pick(source){
  const obj={};
  if(source&&typeof source==='object')for(const k of allowed){
    const v=source[k];if(typeof v==='string'&&v.length<2048&&v.trim()&&!v.includes('${'))obj[k]=v.trim()
  }
  return obj
}
export function parseWebConfig(raw){
  if(typeof raw!=='string')return pick(raw);
  if(raw.length>131072)return {};
  const parts=(raw.match(tokens)||[]).filter(t=>!t.startsWith('//')&&!t.startsWith('/*'));
  const scopes=[],candidates=[];
  for(let i=0;i<parts.length;i++){
    const token=parts[i];
    if(token==='{'){scopes.push({});continue}
    if(token==='}'){if(scopes.length)candidates.push(scopes.pop());continue}
    const key=literal(token)?value(token):token;
    if(!scopes.length||!allowed.has(key)||parts[i+1]!==':'||!literal(parts[i+2]))continue;
    if(![',','}'].includes(parts[i+3]))continue;
    scopes.at(-1)[key]=value(parts[i+2]);i+=2
  }
  const found=candidates.filter(x=>x.apiKey||x.projectId);
  // Jangan menggunakan proyek yang salah bila dua konfigurasi dicampur.
  return found.length===1?pick(found[0]):{}
}
export function configurationError(config){
  const missing=k=>!config?.[k]||/YOUR_|GANTI_|PASTE_|^<|^\.{3}/i.test(config[k]);
  if(['apiKey','projectId'].some(missing))return 'Periksa apiKey dan projectId di src/firebase-config.js. Mode lokal tetap bisa dimainkan.';
  if(missing('databaseURL'))return 'Tambahkan databaseURL dari Realtime Database ke konfigurasi Firebase.';
  try{
    const u=new URL(config.databaseURL);
    if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!u.hostname)throw Error()
  }catch{return 'Periksa alamat HTTPS Realtime Database pada databaseURL.'}
  return ''
}
export async function loadWebConfig(read=globalThis.fetch,provided=globalThis.firebaseConfig){
  let config=pick(provided);
  if(!config.apiKey){
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),9500);
    try{
      const r=await read(new URL('./firebase-config.js',import.meta.url),{cache:'no-store',credentials:'same-origin',signal:stop.signal});
      if(!r.ok)throw Error();
      config=parseWebConfig(await r.text())
    }catch{throw Error('Konfigurasi Firebase belum dapat dibaca. Periksa src/firebase-config.js dan koneksi internet.')}
    finally{clearTimeout(timer)}
  }
  const error=configurationError(config);if(error)throw Error(error);
  config.authDomain??=config.projectId+'.firebaseapp.com';
  return config
}
export function networkError(err){
  const code=String(err?.code||'').toLowerCase();
  if(code.includes('operation-not-allowed')||code.includes('admin-restricted-operation'))return 'Aktifkan Anonymous di Firebase Authentication untuk masuk sebagai tamu.';
  if(code.includes('invalid-api-key')||code.includes('api-key-not-valid'))return 'Kunci Web App Firebase tidak sesuai. Periksa konfigurasi proyek.';
  if(code.includes('permission_denied')||code.includes('permission-denied'))return 'Akses ruang ditolak. Periksa aturan rantau4 di Realtime Database.';
  if(code.includes('network')||err?.name==='TypeError')return 'Tidak dapat menghubungi Firebase. Periksa internet lalu coba lagi.';
  return err?.message||'Sambungan belum tersedia. Coba lagi.'
}
