// Posisi tombol standar diubah menjadi perintah sebelum dikirim ke permainan.
const $=id=>document.getElementById(id);
const cap=x=>Math.max(-1,Math.min(1,Number.isFinite(x)?x:0));
const faces=['✕','○','□','△'];
const pref=id=>'anak-rantau.pad.v1.'+id;
function layout(p){
  try{
    const v=JSON.parse(localStorage.getItem(pref(p.id)));
    if(Array.isArray(v)&&v.length===4&&new Set(v).size===4&&v.every(n=>Number.isInteger(n)&&n>=0&&n<p.buttons.length))return v
  }catch{}
  return [0,1,2,3]
}
export function stick(x,y,dead=.17){
  x=cap(x);y=cap(y);
  const r=Math.hypot(x,y);
  if(r<=dead)return {x:0,z:0,len:0};
  const len=Math.min(1,(r-dead)/(1-dead));
  return {x:x*len/r,z:y*len/r,len}
}
const bit=(mask,n)=>!!(mask&(1<<n));
function buttons(p){
  let v=0;
  for(let i=0;i<Math.min(31,p.buttons.length);i++){
    const b=p.buttons[i];
    if(b?.pressed||(b?.value??b)>.52)v|=1<<i
  }
  return v
}
function axes(p,held){
  const x=+bit(held,15)-bit(held,14),y=+bit(held,13)-bit(held,12);
  return x||y?stick(x,y,0):stick(p.axes[0],p.axes[1])
}
function camera(p){
  // Pada beberapa stik USB lawas sumbu ketiga adalah pelatuk, bukan kamera.
  if(p.mapping!=='standard'&&p.axes.length!==4)return stick(0,0);
  return stick(p.axes[2],p.axes[3],.21)
}
function direction(state,dt){
  const {x,z}=state.left;
  const dir=Math.max(Math.abs(x),Math.abs(z))<.48?'':Math.abs(x)>Math.abs(z)?x<0?'arrowleft':'arrowright':z<0?'arrowup':'arrowdown';
  if(dir!==state.dir){state.dir=dir;state.timer=.35;return dir}
  if(dir&&(state.timer-=dt)<=0){state.timer=.145;return dir}
  return ''
}
const available=e=>e&&!e.disabled&&!e.classList?.contains('hidden')&&!e.closest?.('.hidden,[hidden]')&&(!e.getClientRects||e.getClientRects().length);
const visible=nodes=>Array.from(nodes).filter(available);
const query=id=>visible($(id)?.querySelectorAll?.('button,input:not([type=hidden]),select')||[]);
export function titleButtons(){
  return visible(['continueBtn','startBtn','quickFight','quickBall','quickPanco','quickRace','coverJawara','guide','coverAudio','coverScreen','padStatus'].map($));
}
function menuKeys(g){
  if(g.ui.open)return [...query('modalBody'),$('modalClose')];
  if(g.mode==='start')return titleButtons();
  if(g.mode==='creator')return query('creator');
  if(g.football?.ask)return query('ftAsk');
  if(g.football?.done)return query('ftResults');
  if(g.mode==='ftWait')return [$('ftCancel')];
  if(g.mode==='panco'&&g.match?.phase==='result')return [$('pancoAgain'),$('pancoBack')];
  return null
}
function closeMenu(g){
  if(g.ui.open)g.ui.close();
  else if(g.mode==='creator')g.creator.cancel();
  else if(g.football?.ask)$('ftContinue').click();
  else if(g.football?.done)$('ftHome').click();
  else if(g.mode==='ftWait')$('ftCancel').click();
  else if(g.mode==='panco')g.leavePanco()
}
export class Gamepads{
  constructor(input){
    this.input=input;this.slots=[null,null];this.held=new Set();this.events=new Set();
    this.motion=[stick(0,0),stick(0,0)];this.focus=null;this.hidden=false;
    this.count=0
  }
  reset(){
    this.events.clear();this.held.clear();this.motion.fill(stick(0,0));this.clearFocus();
    for(const s of this.slots)if(s){s.ignored=s.raw;s.dir='';s.timer=0;s.neutral=s.neutral||!!s.left?.len;s.centerView=s.centerView||!!s.right?.len}
  }
  clearFocus(){this.focus?.classList.remove('padFocus');this.focus=null}
  key(code,down,pressed){
    if(down)this.held.add(code);
    if(pressed)this.events.add(code)
  }
  clearFrame(){
    this.events.clear();this.held.clear();this.motion.fill(stick(0,0))
  }
  read(dt,local){
    this.clearFrame();
    let list=[];
    try{list=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected!==false&&p?.buttons?.length>=4&&p?.axes)}catch{}
    const was=this.count;
    for(const [i,s] of this.slots.entries())if(s&&!list.some(p=>p.index===s.index&&p.id===s.id))this.slots[i]=null;
    if(!local&&!this.slots[0]&&this.slots[1]){this.slots.reverse();this.reset()}
    for(const p of list){
      if(this.slots.some(s=>s?.index===p.index))continue;
      const at=this.slots.indexOf(null);
      if(at<0)break;
      const raw=buttons(p);
      this.slots[at]={index:p.index,id:p.id,raw,ignored:raw,map:layout(p),dir:'',timer:0}
    }
    this.count=this.slots.filter(Boolean).length;
    this.lost=this.count<was;
    if(was!==this.count){
      const badge=$('padStatus');
      if(badge){badge.classList.toggle('hidden',!this.count);badge.textContent=this.count+' stik'}
    }
    const paused=this.hidden||document.hidden;
    for(const s of this.slots)if(s){
      const pad=list.find(p=>p.index===s.index),raw=buttons(pad);
      s.fresh=raw&~s.raw;s.raw=raw;s.ignored&=raw;
      if(paused){s.ignored=raw;s.neutral=true;s.centerView=true;s.fresh=0}
      let state=raw&~s.ignored,held=state,pressed=s.fresh;
      for(const n of s.map){held&=~(1<<n);pressed&=~(1<<n)}
      held&=~15;pressed&=~15;
      for(const [k,n] of s.map.entries()){
        if(bit(state,n))held|=1<<k;
        if(bit(s.fresh,n))pressed|=1<<k
      }
      s.held=held;s.pressed=pressed;
      const left=axes(pad,held);
      if(!left.len)s.neutral=false;
      s.left=s.neutral||paused?stick(0,0):left;
      const right=camera(pad);
      if(!right.len)s.centerView=false;
      s.right=s.centerView||paused?stick(0,0):right;
      s.arrow=direction(s,dt)
    }
  }
  // Kalibrasi mempelajari kode empat tombol muka untuk setiap jenis perangkat.
  setup(g,notify){
    this.learning={notify,ids:[],pad:null};
    this.reset();this.learningStep()
  }
  learningStep(){
    const a=this.learning;
    if(a)a.notify(a.pad||this.count?'Tekan '+faces[a.ids.length]+' pada gamepad.  '+a.ids.length+' / 4':'Hubungkan gamepad, lalu tekan dan lepas satu tombol.')
  }
  capture(g){
    const a=this.learning;
    if(!g.ui.open||!$('padCalibrate')?.isConnected){this.learning=null;return false}
    if(a.pad&&!this.slots.includes(a.pad)){a.pad=null;a.ids=[];this.learningStep()}
    if(this.count!==a.count){a.count=this.count;this.learningStep()}
    for(const s of this.slots)if(s&&(!a.pad||s===a.pad)&&s.fresh){
      if(bit(s.fresh,9)){this.learning=null;g.ui.settings();return true}
      if(s.fresh&(s.fresh-1))continue;
      const id=Math.log2(s.fresh);
      if(id>=12||a.ids.includes(id))continue;
      a.pad=s;a.ids.push(id);
      if(a.ids.length===4){
        s.map=a.ids;
        try{localStorage.setItem(pref(s.id),JSON.stringify(s.map))}catch{}
        this.learning=null;this.reset();g.ui.settings();g.ui.toast('Tombol gamepad sudah disesuaikan.')
      }else this.learningStep();
      break
    }
    return true
  }
  menu(g,nodes,s){
    const b=n=>bit(s.pressed,n);
    if(b(1)||b(9)&&g.ui.open){this.clearFocus();closeMenu(g);return true}
    if(!nodes.length)return false;
    let index=nodes.indexOf(this.focus),dir=s.arrow;
    const dom=nodes[index];
    if(dom?.type==='range'&&(dir==='arrowleft'||dir==='arrowright')){
      if(dir==='arrowleft')dom.stepDown();else dom.stepUp();
      dom.dispatchEvent(new Event('input',{bubbles:true}));dir=''
    }
    if(index<0)index=0;
    else if(dir)index=(index+(dir==='arrowleft'||dir==='arrowup'?-1:1)+nodes.length)%nodes.length;
    const el=nodes[index];
    if(this.focus!==el){
      this.clearFocus();el.classList.add('padFocus');this.focus=el;
      if(el.tagName==='BUTTON')el.focus?.({preventScroll:true});
      el.scrollIntoView?.({block:'nearest',inline:'nearest'})
    }
    if(!g.ui.open&&g.mode==='creator'){
      if(s.right.len)g.creator.turn(-s.right.x*.042);
      if(b(2)){$('randomize').click();return true}
      if(b(3)||b(9)){$('launchBtn').click();return true}
    }
    if(b(0)){
      if(el.tagName==='INPUT'||el.tagName==='SELECT')el.focus?.();
      else el.click();
      return true
    }
    return false
  }
  poll(g,dt){
    const I=this.input,mode=g.mode,local=!!g.match?.local;
    I.dual=mode==='fight'&&local;
    this.read(dt,local);
    const [one,two]=this.slots;
    const first=one||two;
    const active=!!first&&this.slots.some((s,i)=>s&&(!i||local||g.ui.open)&&
      (s.pressed||s.left.len||s.right.len||s.held));
    const previouslyPlaying=I.gamepadActive;
    if((!first&&I.gamepadActive)||(active&&!I.gamepadActive)){
      I.gamepadActive=!!first;g.display?.controls()
    }
    if(this.lost&&previouslyPlaying&&!g.ui.open){
      if(mode==='fight'||mode==='race')g.ui.menu();
      if(mode==='bambu')g.festival.pause();
      if(mode==='panco'&&g.match.phase==='live'&&!g.match.paused)g.pausePanco();
      if(mode==='futsal'&&!g.football.ask&&!g.football.done&&!g.football.room)g.football.quit()
    }
    if(this.learning){
      if(I.take('escape')){this.learning=null;g.ui.settings();return true}
      return this.capture(g)
    }
    if(!first||!I.gamepadActive||this.hidden||document.hidden)return false;
    const menu=menuKeys(g);
    if(menu){
      const p=two&&(two.pressed||two.arrow)&&local?two:first;
      return this.menu(g,menu,p)
    }
    this.clearFocus();
    for(const [i,s] of this.slots.entries()){
      if(!s||i&&!local)continue;
      const on=(n,k)=>this.key(k,bit(s.held,n),bit(s.pressed,n));
      const b=n=>bit(s.pressed,n);
      this.motion[i]=s.left;
      if(mode==='fight'){
        on(2,i?'u':'j');on(3,i?'o':'l');on(1,i?'i':'k');on(0,i?'dodge2':'dodge');
        on(9,'escape')
      }else if(mode==='bambu'){
        on(2,'j');on(1,'l');on(0,'j');on(9,'escape');
        if(s.arrow==='arrowleft'||s.arrow==='arrowright')this.events.add(s.arrow)
      }else if(mode==='panco'){
        on(0,i?'l':'j');on(9,'p');on(1,'escape')
      }else if(mode==='futsal'){
        on(0,'pass');on(2,'shot');on(1,'steal');on(3,'sprint');on(7,'sprint');on(9,'escape')
      }else if(mode==='roster'||mode==='market'){
        if(s.arrow)this.events.add(s.arrow);
        on(0,'j');on(1,'escape');
        if(mode==='roster'){
          on(2,'l');on(3,'e');on(4,'arrowup');on(5,'arrowdown');on(11,'r')
        }else if(b(4)||b(5))$(b(4)?'mFood':'mShirt').click()
      }else if(mode==='world'||mode==='race'){
        I.orbit-=s.right.x*dt*2.68;
        I.lift=Math.max(-.59,Math.min(1.96,I.lift+s.right.z*dt*1.65));
        if(b(11))I.lift=0;
        on(1,'sprint');on(7,'sprint');on(10,'sprint');on(9,'escape');
        if(mode==='race')on(0,'sprint');
        else{
          if(b(2)||b(3)){if(b(2))g.ui.locations();else g.ui.profile();return true}
          on(0,'interact');on(4,'wave');on(5,'bump')
        }
      }
    }
    return false
  }
}
