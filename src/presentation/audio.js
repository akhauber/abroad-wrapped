export class AudioManager {
 constructor(){this.ctx=null;this.current=null;this.key='';this.version=0;this.muted=false;this.cache=new Map()}
 async unlock(){
  try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
   this.ctx??=new C();await this.ctx.resume();return this.ctx.state==='running'
  }catch{return false}
 }
 async play(key,url){
  if(!this.ctx||this.ctx.state!=='running')return;
  if(this.key===key&&this.current)return;
  const version=++this.version;this.key=key;
  if(!url){this.fadeOut();return}
  try{
   let buffer=this.cache.get(url);
   if(!buffer){buffer=await this.ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());this.cache.set(url,buffer)}
   if(version!==this.version)return;
   this.fadeOut();
   const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
   source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(this.ctx.destination);
   const now=this.ctx.currentTime;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(this.muted?0:.55,now+.65);source.start();
   this.current={source,gain};
  }catch{if(version===this.version){this.fadeOut();this.key=''}}
 }
 fadeOut(){
  const old=this.current;this.current=null;if(!old||!this.ctx)return;
  const t=this.ctx.currentTime;old.gain.gain.cancelScheduledValues(t);old.gain.gain.setValueAtTime(old.gain.gain.value,t);old.gain.gain.linearRampToValueAtTime(0,t+.45);
  try{old.source.stop(t+.5)}catch{}
 }
 mute(value){
  this.muted=value;if(!this.current||!this.ctx)return;
  const p=this.current.gain.gain,t=this.ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(value?0:.55,t,.08)
 }
 stop(){++this.version;this.key='';this.fadeOut()}
}
