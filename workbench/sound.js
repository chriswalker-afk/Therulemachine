/* Original synthesized mechanical cues; optional, no external audio files. */
(function(root){
 'use strict';
 const cues=Object.freeze({switch:Object.freeze([[0,115,.045],[.05,78,.035]]),key:Object.freeze([[0,210,.028]]),boot:Object.freeze([[0,105,.065],[.13,185,.045],[.29,245,.04]]),relay:Object.freeze([[0,170,.045],[.16,95,.06],[.39,175,.035],[.72,110,.05]]),print:Object.freeze([[0,185,.032],[.055,185,.032],[.11,250,.04],[.19,380,.07]]),warning:Object.freeze([[0,125,.08],[.12,100,.055]])});
 function create({contextFactory}){
  let enabled=false,ctx=null;const voices=new Set();
  function stop(){for(const v of [...voices]){try{v.stop()}catch{}voices.delete(v)}}
  function enable(value){enabled=Boolean(value);if(!enabled){stop();return false}
   try{ctx??=contextFactory();if(!ctx){enabled=false;return false}const pending=ctx.resume?.();pending?.catch?.(()=>{});return true}catch{enabled=false;return false}}
  function play(name){
   if(!enabled||!ctx||!cues[name])return false;
   try{const now=ctx.currentTime;for(const [delay,freq,len] of cues[name]){
    const o=ctx.createOscillator(),g=ctx.createGain(),t=now+delay;o.type='triangle';o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.024,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(ctx.destination);voices.add(o);o.onended=()=>{voices.delete(o);try{o.disconnect();g.disconnect()}catch{}};o.start(t);o.stop(t+len)}
    return true
   }catch{stop();return false}
  }
  return Object.freeze({enable,play,stop,isEnabled:()=>enabled});
 }
 root.RMSound=Object.freeze({cues,create});
})(globalThis);
