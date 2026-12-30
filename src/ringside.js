import {shopClips} from './market-sounds.js';
import {clips} from './arena-sounds.js';

// AudioContext dibuka pada interaksi langsung, sebelum pukulan pertama.
export function unlockArena(game){
  if(!game.sound||typeof window==='undefined')return;
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx)return;
    const ctx=game.audio??=new Ctx();
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
    if(game.effects?.ctx===ctx)return;
    const buffers={},bus=ctx.createGain();
    bus.gain.value=.86;bus.connect(ctx.destination);
    for(const [key,str] of Object.entries({...clips,...shopClips})){
      const bytes=atob(str),buf=ctx.createBuffer(1,bytes.length/2,24000),floats=buf.getChannelData(0);
      for(let i=0;i<floats.length;i++)floats[i]=((bytes.charCodeAt(2*i)|(bytes.charCodeAt(2*i+1)<<8))<<16>>16)/32768;
      buffers[key]=buf
    }
    game.effects={ctx,buffers,bus,voices:new Set()}
  }catch{ /* Perangkat yang tidak menyediakan Web Audio tetap bisa bermain. */ }
}
export function quietArena(game){
  const fx=game.effects;
  if(!fx)return;
  for(const voice of fx.voices){try{voice.stop()}catch{}}
  fx.voices.clear()
}
export function soundArena(game,event){
  if(!game.sound)return;
  unlockArena(game);
  const fx=game.effects;if(!fx)return;
  const {ctx,buffers,bus,voices}=fx;
  try{
    const source=ctx.createBufferSource(),amp=ctx.createGain(),pan=ctx.createStereoPanner?.();
    source.buffer=buffers[event.sample];
    source.playbackRate.value=event.pitch;
    amp.gain.value=event.volume;
    source.connect(amp);
    if(pan){pan.pan.value=event.pan; amp.connect(pan);pan.connect(bus)}else amp.connect(bus);
    source.onended=()=>{voices.delete(source);source.disconnect();amp.disconnect();pan?.disconnect()};
    source.start(ctx.currentTime);voices.add(source)
  }catch{}
}
