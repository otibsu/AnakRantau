import {topics} from '../src/transport.js';
import {randomBytes} from 'node:crypto';
// Server latihan LAN. Token unik per koneksi, batas ruang, urutan paket per saluran.
export function localRooms(clock=Date.now){
  const peers=new Map();
  const send=(res,event)=>{if(!res.destroyed&&!res.writableEnded)res.write(JSON.stringify(event)+'\n')};
  const update=(member,t,v)=>{
    member.state[t]=v;
    for(const q of peers.values())if(q.room===member.room)send(q.res,{t,k:member.id,v})
  };
  function end(member){
    if(!peers.delete(member.id))return;
    clearInterval(member.beat);member.res.end();
    for(const t of topics)if(member.state[t])update(member,t,null)
  }
  return async function serve(req,res,url){
    const fail=(status=400)=>res.writeHead(status,{'Cache-Control':'no-store'}).end();
    if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return fail(405);
    if(req.headers.origin&&new URL(req.headers.origin,'http://localhost').host!==req.headers.host)return fail(403);
    let data;
    try{
      let s='';req.setEncoding('utf8');
      for await(const chunk of req){s+=chunk;if(s.length>4900)return fail(413)}
      data=JSON.parse(s);if(!data||typeof data!=='object')return fail()
    }catch{return fail()}
    if(url==='/ar/connect'){
      const {room}=data;
      if(typeof room!=='string'||!/^[A-Z0-9_-]{3,16}$/.test(room))return fail();
      const list=[...peers.values()].filter(x=>x.room===room);
      if(list.length>=12||peers.size>=100)return fail(409);
      const id=randomBytes(10).toString('hex'),token=randomBytes(24).toString('hex');
      res.writeHead(200,{'Content-Type':'application/x-ndjson','Cache-Control':'no-store','X-Accel-Buffering':'no'});
      send(res,{hello:id,token,time:clock()});
      const p={id,token,room,res,state:{},seq:{},window:clock(),calls:0};
      peers.set(id,p);
      for(const m of list)for(const t of topics)if(m.state[t])send(res,{t,k:m.id,v:m.state[t]});
      p.beat=setInterval(()=>send(res,{ping:clock()}),6000);p.beat.unref();
      res.on('close',()=>end(p));return
    }
    const p=peers.get(data.id);if(!p||p.token!==data.token)return fail(403);
    if(url==='/ar/leave'){end(p);return fail(204)}
    if(url!=='/ar/write')return fail(404);
    const {t,v,seq}=data;
    if(!topics.includes(t)||!Number.isSafeInteger(seq)||v!==null&&(!v||typeof v!=='object'||Array.isArray(v)))return fail();
    if(clock()-p.window>1000){p.window=clock();p.calls=0}
    if(++p.calls>85)return fail(429);
    if(seq>(p.seq[t]||0)){
      const now=clock();
      if(t==='bambu'&&v){
        if(!p.state.city||!['egrang','kentong','gasing'].includes(v.game)||
          typeof v.feed!=='string'||v.feed.length>960||!/^[0-9]*$/.test(v.feed))return fail();
        if(!v.born)v.born=now
      }
      p.seq[t]=seq;update(p,t,v===null?null:{...v,uid:p.id,ts:now})
    }
    return fail(204)
  }
}
