// Jalankan dengan Node.js 22 atau lebih baru dari folder proyek. Tidak mengunduh pustaka.
// Hanya gunakan bersama sumber game tepercaya. File config Firebase tidak diimpor atau disalin.
import {readFileSync,writeFileSync,readdirSync,renameSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,basename,extname} from 'node:path';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

const base=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(join(base,p),'utf8');
const V=(await import('../src/data.js')).VERSION;
const srcs=new Map();
const modules=[];
const marker='<!-- ar-finish-'+V+' -->';
const q=JSON.stringify;
const parse=s=>s.split(',').map(t=>t.trim()).filter(Boolean).map(t=>{
 const [source,alias=source]=t.split(/\s+as\s+/);return {source,alias}
});
const key=s=>basename(s);
const asset=p=>{
 const type={'.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff':'font/woff'}[extname(p)];
 assert(type,p);
 return 'data:'+type+';base64,'+readFileSync(join(base,p)).toString('base64')
};
const textures={};
for(const file of readdirSync(join(base,'assets/rantau')).sort()){
 if(!file.endsWith('.webp')||file.startsWith('menu-')||['senja.webp','peron.webp','warung.webp'].includes(file))continue;
 textures[basename(file,'.webp')]=asset('assets/rantau/'+file)
}
for(const dir of ['vendor','src']){
 for(const file of readdirSync(join(base,dir)).sort()){
  if(!file.endsWith('.js')||['bootstrap.js','firebase-config.js'].includes(file))continue;
  const path=dir+'/'+file;
  // Impor asli Node memeriksa kecocokan setiap modul sebelum paket dibuat.
  const api=await import(pathToFileURL(join(base,path)).href);
  assert(!srcs.has(file));
  srcs.set(file,{path,code:read(path),api,keys:Object.keys(api),ready:false,active:false})
 }
}
assert.equal(typeof srcs.get('head.js').api.prepareExpression,'function','src/head.js tidak cocok. Pulihkan versi ekspresi panco.');
let symbols=0;
function compile(name){
 const src=srcs.get(name);assert(src,name);
 if(src.ready)return;
 assert(!src.active,'Dependensi melingkar pada '+name);
 src.active=true;
 const start=[],re=new Map();
 function dependency(path){
   const filename=key(path);
   compile(filename);
   return {link:'__arModules['+q(filename)+']',api:srcs.get(filename).api}
 }
 function check(api,symbol){assert(Object.hasOwn(api,symbol),name+' membutuhkan '+symbol);symbols++}
 let code=src.code.replace(/\bimport\s*\*\s+as\s+(\w+)\s+from\s*["']([^"']+)["'];/g,(_,local,p)=>{
   const {link}=dependency(p);start.push('const '+local+'='+link+';');return ''
 }).replace(/\bimport\s*\{([^}]+)\}\s*from\s*["']([^"']+)["'];/g,(_,s,p)=>{
   const {link,api}=dependency(p);
   const entries=parse(s).map(({source,alias})=>{check(api,source);return source+':'+alias});
   start.push('const {'+entries.join(',')+'}='+link+';');return ''
 }).replace(/\bexport\s*\{([^}]+)\}\s*from\s*["']([^"']+)["'];/g,(_,s,p)=>{
   const {link,api}=dependency(p);
   for(const {source,alias} of parse(s)){check(api,source);re.set(alias,link+'['+q(source)+']')}return ''
 }).replace(/\bexport\s*\{([^}]+)\};/g,(_,s)=>{
   for(const {source,alias} of parse(s))re.set(alias,source);return ''
 }).replace(/^export\s+(?=(?:async\s+)?(?:const|let|class|function)\b)/gm,'');
 if(name==='surfaces.js')code=code.replace("new URL('../assets/rantau/'+name+'.webp',import.meta.url).href",'__arTextures[name]');
 if(name==='creator.js')code=code.replace("'assets/rantau/'+key+i+'.webp'",'__arTextures[key+i]');
 if(name==='firebase-options.js')code=code.replace("new URL('./firebase-config.js',import.meta.url)","new URL('./src/firebase-config.js',document.baseURI)");
 assert(!code.includes('import.meta.'),name);
 const fields=src.keys.map(n=>q(n)+':'+(re.get(n)||n));
 modules.push('// '+src.path+'\n__arModules['+q(name)+']=(()=>{\n'+start.join('\n')+'\n'+code+'\nreturn {'+fields.join(',')+'};\n})();');
 src.ready=true;src.active=false
}
compile('main.js');
assert.equal(modules.length,srcs.size);
let html=read('tools/template.html');
assert(html.includes('name="ar-build" content="'+V+'"'));
const sw=read('sw.js');
assert(sw.includes("const BUILD='"+V+"'"),'Versi sw.js tidak sesuai');
const css=['style','cinema','futsal','title','festival'].map(n=>read('src/'+n+'.css')).join('\n')
 .replace(/url\(\.\.\/(assets\/[^)]+)\)/g,(_,p)=>'url('+asset(p)+')');
html=html.replace(/<script type="importmap">[\s\S]*?<\/script>/g,'')
 .replace(/<link rel="(?:stylesheet|preload|manifest)"[^>]+>/g,'')
 .replace('href="assets/icon-192.png"','href="'+asset('assets/icon-192.png')+'"')
 .replace(/src="(assets\/rantau\/[^"]+)"/g,(_,p)=>'src="'+asset(p)+'"')
 .replace('</head>',()=>'<style>'+css+'</style>\n</head>');
const lic=['vendor/THREE-LICENSE.txt','assets/rantau/dm-sans-OFL.txt','assets/rantau/barlow-condensed-OFL.txt'].map(read).join('\n');
const loader=read('tools/start.js');
const code=['(function(){','"use strict";','const __arModules=Object.create(null);','const __arTextures='+q(textures)+';', 'try{',...modules,
 'if(!window.__AR_GAME__)throw new Error("Game belum siap");',
 '}catch(cause){window.__arReport(cause)}','})();'].join('\n');
for(const script of [loader,code]){
 assert(!/<\/script/i.test(script));
 new Script(script,{filename:'anak-rantau-'+V+'.js'})
}
html=html.replace(/<script src="src\/bootstrap\.js[^>]*><\/script>/,()=>
  '<script id="ar-loader">'+loader+'</script>\n<script id="ar-game">'+code+'</script>\n<script type="text/plain" id="ar-licenses">'+lic+'</script>');
assert(html.includes('id="ar-game"')&&!html.includes('<script src='));
assert(!html.includes('from \'./head.js\''));
assert(!html.includes('type="importmap"'));
assert(!html.includes('src="assets/'));
assert(html.includes('prepareExpression(head,look)'));
assert(html.includes("new URL('./src/firebase-config.js',document.baseURI)"));
html=html.trimEnd()+'\n'+marker+'\n';
writeFileSync(join(base,'index.html.part'),html);
renameSync(join(base,'index.html.part'),join(base,'index.html'));
console.log('ANAK RANTAU',V,'·',modules.length,'modul ·',symbols,'impor dan ekspor bernama ·',Object.keys(textures).length,'tekstur. HTML',Buffer.byteLength(html),'byte.');
