import {localRooms} from './room.mjs';
import {networkInterfaces} from 'node:os';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const api=localRooms();
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const types={'.svg':'image/svg+xml','.webp':'image/webp','.woff':'font/woff','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
const port=Number(process.env.PORT||8080);
const server=http.createServer((req,res)=>{
  let url;
  try{url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}
  catch{res.writeHead(400).end();return}
  if(url.startsWith('/ar/'))return api(req,res,url).catch(()=>res.destroy());
  if(!/^\/(?:$|index\.html$|manifest\.webmanifest$|sw\.js$|(?:src|assets|vendor)\/)/.test(url)||url.includes('\\')||url.includes('\0')||/(?:^|\/)\./.test(url)){
    return res.writeHead(404).end()
  }
  const p=path.resolve(root,'.'+(url==='/'?'/index.html':url));
  if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end('Not found');
  res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  fs.createReadStream(p).on('error',()=>res.destroy()).pipe(res)
});
server.listen(port,'0.0.0.0',()=>{
  console.log('ANAK RANTAU  •  http://localhost:'+port);
  let addresses=[];
  try{addresses=Object.values(networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal)}catch{}
  for(const n of addresses)console.log('Buka dari HP di Wi-Fi yang sama  http://'+n.address+':'+port);
  if(!addresses.length)console.log('Untuk HP, cek alamat IPv4 Wi-Fi PC di pengaturan jaringan. Gunakan http://ALAMAT-IP-PC:'+port)
});
