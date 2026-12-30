import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {VERSION} from '../src/data.js';
test('PWA yang aktif tetap memakai rilis utuh ketika server mengirim halaman lama atau terpotong',async()=>{
  const base='https://test.invalid/AnakRantau/',worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
  const page=v=>'<meta name="ar-build" content="'+v+'"><script id="ar-game"></script><!-- ar-finish-'+v+' -->';
  const html=text=>new Response(text,{headers:{'Content-Type':'text/html'}});
  const events={},self={registration:{scope:base},addEventListener:(t,f)=>events[t]=f};
  let fromServer=page(VERSION);
  const caches={open:async()=>({match:async()=>html(page(VERSION))})};
  runInNewContext(worker,{self,URL,Response,caches,fetch:async()=>html(fromServer)});
  const open=async()=>{
    let res;
    events.fetch({request:{url:base+'?muat=1',method:'GET',mode:'navigate'},respondWith:r=>res=r});
    return (await res).text()
  };
  for(const response of [page('0.4.5'),page('0.4.4'),page('0.4.3'),page('0.3.10'),page('0.5.0').slice(0,-3),'']){
    fromServer=response;assert.equal(await open(),page(VERSION))
  }
  fromServer=page('0.4.10');assert.equal(await open(),fromServer);
  fromServer=page('1.0.0');assert.equal(await open(),fromServer)
});
