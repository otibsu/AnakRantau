import * as T from '../vendor/three.module.min.js';
import {COSTUMES,rupiah,saveProfile} from './data.js';
import {el,text,hide} from './ui.js';
import {makeStall,selectProduct,stallPose,changeShirt,closeStall} from './market-scene.js';
import {unlockArena,quietArena,soundArena} from './ringside.js';

export const SNACKS=[
  {id:'kopi',kind:'drink',name:'Kopi tubruk',price:1000,xp:3},
  {id:'susu',kind:'drink',name:'Kopi susu',price:1500,xp:4},
  {id:'roti',kind:'bread',name:'Roti cokelat',price:800,xp:2}
];
export const SHIRTS=COSTUMES.map(c=>({...c,kind:'shirt',xp:0})).sort((a,b)=>+(!a.price)-+(!b.price));
export const PAY_AT=1.15;
const WEAR_AT=3.15;
const cash=n=>'Rp'+rupiah(n);
export function quote(p,item){
  const wear=item.kind==='shirt',owned=wear&&p.inventory.includes(item.id);
  const price=owned?0:item.price,active=wear&&item.id===p.shirt;
  return {wear,owned,price,active,short:Math.max(0,price-p.cash)}
}
// Satu pesanan mengikat profil, harga dan barang sampai saat serah terima.
export function order(p,item){
  const q=quote(p,item);
  if(q.short||q.active)return null;
  return {buyer:p,item,price:q.price,owned:q.owned,paid:false,cancelled:false}
}
export function settle(tx,p,time,write=saveProfile){
  if(!tx||tx.cancelled)return false;
  if(tx.paid)return true;
  if(time<PAY_AT)return false;
  const {item}=tx,q=quote(p,item);
  if(tx.buyer!==p||q.price!==tx.price||q.short||q.active){
    tx.cancelled=true;tx.reason='Pesanan berubah. Periksa kembali.';return false
  }
  const next={...p,cash:p.cash-q.price,xp:Math.min(1e8,p.xp+item.xp),inventory:[...p.inventory]};
  if(q.wear){
    if(!q.owned)next.inventory.push(item.id);
    next.shirt=item.id
  }
  if(!write(next)){
    tx.cancelled=true;tx.reason='Penyimpanan gagal. Saldo tetap.';return false
  }
  Object.assign(p,next);tx.paid=true;return true
}
export function orderSounds(item,owned=false){
  const cues=[];
  function add(at,sample,volume,pitch,pan){cues.push({at,sample,volume,pitch,pan})}
  if(!owned){add(.31,'paper',.38,.88,-.18);add(1.03,'paper',.47,1.24,.11)}
  if(item.kind==='shirt'){
    add(1.55,'cloth',.21,.77,.16);add(2.61,'cloth',.31,.66,-.18);add(3.42,'cloth',.18,.91,-.18)
  }else if(item.kind==='bread'){
    add(3.105,'bite',.53,.88,-.17);add(3.55,'bite',.18,.76,-.17);add(3.94,'swallow',.30,1,-.12)
  }else{
    add(1.57,'clink',.22,1.05,.17);add(3.025,'sip',.26,.77,-.175);
    add(3.55,'swallow',.39,.93,-.17);add(4.25,'clink',.48,.88,-.12)
  }
  return cues
}
function caption(tx,t){
  const i=tx.item;
  if(!tx.paid)return t<.58?'Mengambil uang':'Membayar '+cash(tx.price);
  if(t<1.8)return i.kind==='shirt'?'Penjual mengambil kaus':'Pesanan siap';
  if(t<2.58)return 'Menerima '+i.name.toLowerCase();
  if(t<4.1)return i.kind==='shirt'?(t<3.15?'Mencoba pakaian':'Merapikan pakaian'):
    i.kind==='drink'?(t<3.63?'Menyeruput kopi':'Menurunkan cangkir'):(t<3.23?'Menggigit roti':'Mengunyah roti');
  return i.kind==='shirt'?'Pakaian terpasang':'Terima kasih, Kang!'
}
export class Market{
  constructor(g){
    this.g=g;
    this.observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>this.resize()):null;
    for(const [id,f] of Object.entries({
      mFood:()=>this.browse('food'),mShirt:()=>this.browse('shirt'),
      mPrev:()=>this.move(-1),mNext:()=>this.move(1),mBuy:()=>this.buy(),mBack:()=>this.back(),
      mMute:()=>{el('soundBtn').click();this.draw()}
    }))el(id).onclick=f;
    document.addEventListener('visibilitychange',()=>{
      if(g.mode==='market'&&document.hidden)quietArena(g)
    })
  }
  open(kind='food'){
    const g=this.g;
    if(g.mode!=='world'||g.trial)return;
    this.kind=kind;this.idx=0;this.tx=null;this.info='';this.clock=0;this.time=0;
    this.initialShirt=g.profile.shirt;
    this.reduced=g.reducedMotion;
    try{this.m=makeStall(g.profile,this.item,!g.renderer.isSoftware)}
    catch(e){console.error('Kedai',e);g.ui.toast('Kios belum bisa dibuka. Coba kembali ke kota.');return}
    g.ui.close();g.save();g.prepareMatch();g.mode='market';g.ui.playing(false);
    hide('marketOverlay',false);el('game').classList.add('marketLive');
    el('marketStage').prepend(el('scene'));el('scene').setAttribute('aria-label','Pembeli dan penjual di meja kasir');
    g.renderer.toneMapping=T.NoToneMapping;g.display.controls();
    this.observer?.observe(el('marketStage'));this.draw();this.resize()
  }
  get list(){return this.kind==='shirt'?SHIRTS:SNACKS}
  get item(){return this.list[this.idx]}
  resize(){
    if(this.g.mode!=='market')return;
    const stage=el('marketStage'),w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const r=this.g.renderer;
    const k=r.isSoftware?Math.min(1,Math.sqrt(380000/(w*h))):1;
    this.aspect=w/h;r.setSize(Math.round(w*k),Math.round(h*k),false);this.render()
  }
  browse(kind,idx=0){
    if(this.g.mode!=='market'||this.tx)return;
    this.kind=kind;this.idx=idx;this.info='';this.time=0;
    selectProduct(this.m,this.item);this.draw();this.render()
  }
  move(dir){this.browse(this.kind,(this.idx+dir+this.list.length)%this.list.length)}
  draw(){
    const {g,tx,item}=this,busy=!!tx,p=g.profile,q=quote(p,item);
    text('mWallet',cash(p.cash));
    for(const [key,kind] of [['mFood','food'],['mShirt','shirt']]){
      el(key).setAttribute('aria-pressed',String(kind===this.kind))
    }
    for(const key of ['mFood','mShirt','mPrev','mNext'])el(key).disabled=busy;
    el('mMute').setAttribute('aria-pressed',String(g.sound));
    el('mMute').setAttribute('aria-label',g.sound?'Matikan suara':'Aktifkan suara');
    text('mExit',busy?(tx.paid?'Lewati':'Batal'):'Kembali');
    text('mName',item.name);text('mCount',(this.idx+1)+' / '+this.list.length);
    text('mBuy',busy?(tx.owned?'Memakai':tx.paid?'Lunas':'Membayar'):q.active?'Dipakai':q.owned?'Pakai':q.wear?'Beli & pakai':'Pesan');
    el('mBuy').disabled=busy||!!q.short||q.active;
    const cost=q.owned?'Sudah dimiliki':cash(q.price)+(q.wear?'':'  ·  +'+item.xp+' EXP');
    text('mDetail',busy?caption(tx,this.time):this.info||(q.short?cash(q.price)+'  ·  Kurang '+cash(q.short):cost));
    el('marketOverlay').classList.toggle('ordering',busy);
    this.progress()
  }
  progress(){
    el('mProgress').style.transform='scaleX('+(this.tx?Math.min(1,(this.time-(this.tx.owned?1.4:0))/(this.tx.owned?3.59:4.99)):0)+')'
  }
  buy(){
    const g=this.g;
    if(g.mode!=='market'||this.tx)return;
    const tx=order(g.profile,this.item);
    if(!tx)return;
    unlockArena(g);this.tx=tx;this.info='';this.time=tx.owned?1.4:0;
    this.cues=orderSounds(tx.item,tx.owned);
    g.input.reset();this.draw();this.advance(0)
  }
  advance(dt){
    const {tx,g}=this;if(!tx)return;
    this.time+=dt;
    if(!tx.paid&&this.time>=PAY_AT){
      if(!settle(tx,g.profile,this.time)){this.finish(tx.reason);return}
      g.ui.update();this.draw()
    }
    while(this.cues[0]?.at<=this.time)soundArena(g,this.cues.shift());
    if(tx.paid&&tx.item.kind==='shirt'&&this.time>=WEAR_AT)changeShirt(this.m,g.profile);
    if(this.time>=4.99){this.finish();return}
    const next=caption(tx,this.time);
    if(el('mDetail').textContent!==next)text('mDetail',next);
    this.progress()
  }
  finish(msg){
    const {tx,g}=this;if(!tx)return;
    if(!tx.paid)tx.cancelled=true;
    quietArena(g);
    if(tx.paid&&tx.item.kind==='shirt')changeShirt(this.m,g.profile);
    this.info=msg||(tx.paid?(tx.item.kind==='shirt'?'Sudah dipakai':cash(tx.price)+'  ·  +'+tx.item.xp+' EXP diterima'):'Batal  ·  Saldo tetap');
    this.until=this.clock+2.45;this.tx=null;this.time=0;this.cues=[];g.input.reset();
    this.draw();this.render()
  }
  back(){
    const g=this.g;
    if(g.mode!=='market')return;
    if(this.tx){this.finish();return}
    quietArena(g);this.observer?.disconnect();closeStall(this.m);this.m=null;
    el('game').prepend(el('scene'));el('game').classList.remove('marketLive');
    el('scene').setAttribute('aria-label','Dunia game 3D');hide('marketOverlay');
    g.mode='world';g.renderer.toneMapping=T.ACESFilmicToneMapping;g.resize();
    if(g.profile.shirt!==this.initialShirt)g.refreshCharacter();
    g.input.reset();g.ui.playing(true);g.snapCamera();g.save()
  }
  render(){
    stallPose(this.m,this.time,this.clock,this.aspect||16/9,this.reduced,!!this.tx?.owned);
    this.g.renderer.render(this.m.scene,this.m.camera);this.frameAt=this.clock
  }
  update(dt){
    const g=this.g,inp=g.input;
    if(document.hidden)return;
    if(inp.take('escape')){this.back();return}
    const prev=inp.take('a','arrowleft'),next=inp.take('d','arrowright');
    if(prev!==next)this.move(next?1:-1);
    if(inp.take('j'))this.buy();
    this.clock+=dt;
    if(this.tx)this.advance(dt);
    else if(this.info&&this.clock>=this.until){this.info='';this.draw()}
    if(this.tx||this.clock-this.frameAt>=(g.renderer.isSoftware?.095:.05))this.render()
  }
}
