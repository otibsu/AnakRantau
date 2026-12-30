import {buildCourt} from './court.js';
import {makeMatch,advance,STEP,clubs,side} from './futsal.js';
import {SixPlayers} from './futsal-room.js';
import {initialProfile} from './data.js';
import {el,hide,text} from './ui.js';
const colors=['#58e4ff','#ff876d'];
const numbers=[9,9,7,7,1,1];
const roles=['Penyerang','Penyerang','Sayap','Sayap','Kiper','Kiper'];
const fixed=s=>String(s).padStart(2,'0');
function names(me){
  return [me,...['Dwiki','Bayu','Gilang','Agus','Yoga'].map((name,i)=>({...initialProfile(name),hair:(i+1)%4,face:(i+1)%3,skin:i%3,body:1.02+i*.021}))]
}
export class Football{
  constructor(game){
    this.g=game;
    el('quickBall').onclick=()=>this.launch(false,true);
    el('ftHome').onclick=()=>this.finish();
    el('ftQuit').onclick=()=>this.quit();
    el('ftExit').onclick=()=>this.finish();
    el('ftCancel').onclick=()=>this.finish();
    el('ftContinue').onclick=()=>{hide('ftAsk');this.ask=false;game.input.reset()};
    el('ftRematch').onclick=()=>{if(!this.room){this.state=makeMatch();this.timer=0;this.done=false;this.ask=false;this.controls={};this.g.input.reset();hide('ftResults');this.g.display.controls()}}
  }
  launch(online=false,quick=false){
    const g=this.g;if(quick?g.mode!=='start':g.mode!=='world')return;
    if(online&&!g.net.wire)return g.ui.online(true);
    g.ui.close();this.orbit=g.input.orbit;this.quick=quick;this.active=true;this.done=false;this.ask=false;
    if(!quick){g.save();g.prepareMatch();g.net.tick(performance.now(),g.profile,{...g.pose(),visible:false,fun:false,gesture:null})}
    hide('start');hide('peerDock');g.ui.playing(false);g.input.reset();this.view=null;this.room=null;this.state=null;
    g.mode='ftWait';g.display.controls();
    if(!online)return this.start(names(g.profile||initialProfile('Kamu')),0);
    hide('ftLobby',false);text('ftCode',g.net.wire.type+'   /   '+g.net.room);
    this.lobby([],0);
    this.room=new SixPlayers(g.net.wire,g.profile,{
      roster:(a,i)=>this.lobby(a,i),
      start:c=>{if(this.active)this.start(c.members,c.slot)},
      stop:reason=>this.finish(reason)
    });
    const joining=this.room;
    joining.join().catch(()=>{if(this.room===joining)this.finish('Gagal memasuki lapangan.')})
  }
  lobby(group,me){
    text('ftCount',group.length+' / 6');
    for(let i=0;i<6;i++){
      const o=el('slot'+i);o.classList.toggle('mine',i===me&&!!group[i]);
      o.textContent=group[i]?(i===me?'Kamu · ':'')+group[i].name:'Menunggu'
    }
  }
  start(profiles,index){
    const g=this.g;this.profiles=profiles;this.me=index;
    this.state=this.room?.state||makeMatch();this.timer=0;this.controls={};this.fx=0;
    try{this.view=buildCourt(profiles,index,!!g.renderer.isSoftware)}
    catch(e){console.error(e);return this.finish('Lapangan belum dapat dimuat.')}
    hide('ftLobby');hide('ftHud',false);hide('ftResults');hide('ftAsk');g.mode='futsal';
    el('scene').setAttribute('aria-label','Futsal tiga lawan tiga');
    text('ftRole','#'+numbers[index]+'  '+roles[index]+'  ·  '+(side(index)?'← Bekasi':'Karawang →'));
    el('ftRole').style.color=colors[side(index)];
    el('ftPower').style.background=colors[side(index)];
    text('ftType',this.room?g.net.room:'LATIHAN');
    g.input.reset();g.display.controls();g.sfx(810)
  }
  quit(){
    if(!this.active)return;
    if(this.done||!this.view)return this.finish();
    this.ask=!this.ask;hide('ftAsk',!this.ask);this.g.input.reset();
    text('ftQuestion',this.room?'Keluar menghentikan laga semua peserta.':'Akhiri latihan?')
  }
  finish(reason=''){
    if(!this.active)return;
    const g=this.g;
    g.input.orbit=this.orbit;this.active=false;this.view?.dispose();this.view=null;this.room?.close();this.room=null;this.state=null;
    for(const id of ['ftLobby','ftHud','ftAsk','ftResults'])hide(id);
    el('scene').setAttribute('aria-label','Dunia game 3D');g.input.reset();
    if(this.quick){
      g.mode='start';g.ui.playing(false);hide('start',false);g.creator.home();g.display.controls()
    }else{
      g.mode='world';g.ui.playing(true);g.snapCamera();g.save();
      g.net.last=-Infinity;g.net.tick(performance.now(),g.profile,g.pose())
    }
    if(reason)g.ui.toast(reason)
  }
  step(dt){
    const g=this.g,I=g.input;
    if(I.take('escape'))this.quit();
    if(!this.active||!this.view)return;
    const move=I.move();
    const j=I.take('j','shot'),k=I.take('k','pass'),l=I.take('l','steal');
    const controls=this.ask?{}:{...move,run:I.down('shift','sprint'),action:j?'shot':k?'pass':l?'steal':''};
    if(!this.done){
      if(this.room){
        this.room.step(dt,controls);
        if(!this.active)return;
        this.state=this.room.state
      }else if(!this.ask){
        if(!controls.action)controls.action=this.controls.action||'';
        this.controls=controls;
        this.timer+=Math.min(.25,dt);
        while(this.timer>=STEP){advance(this.state,[this.controls],true);this.timer-=STEP}
      }
    }
    const s=this.state,t=Math.ceil(s.remaining),phase=s.phase;
    if(s.fx!==this.fx){this.fx=s.fx;g.sfx(phase==='goal'?850:119)}
    text('ftBlue',s.score[0]);text('ftRed',s.score[1]);text('ftClock',fixed(Math.floor(t/60))+':'+fixed(t%60));
    el('ftPower').style.width=(s.players[this.me].energy*100)+'%';
    const p=s.ball.owner;
    const status=phase==='start'?'Sepak mula  ·  '+Math.max(1,Math.ceil(s.delay)):
      phase==='goal'?'GOL  ·  '+clubs[s.team]:phase==='out'?s.notice+'  ·  '+clubs[s.team]:
      phase==='end'?'Waktu selesai':p<0?'Bola bebas':p===this.me?'Bola di kakimu':this.profiles[p].name+'  ·  '+clubs[side(p)];
    text('ftNote',status);
    if(phase==='end'&&!this.done){
      this.done=true;hide('ftAsk');hide('ftResults',false);hide('ftRematch',!!this.room);hide('desktopHelp');hide('mobile');
      const [a,b]=s.score;text('ftWinner',a===b?'Hasil seri':clubs[a>b?0:1]+' menang');
      text('ftFinal',a+'  –  '+b);g.sfx(690);g.input.reset()
    }
    const ratio=el('game').clientWidth/Math.max(1,el('game').clientHeight);
    this.view.render(s,Math.min(.1,dt),ratio,!!this.room&&this.me!==0);
    g.renderer.render(this.view.scene,this.view.camera)
  }
}
