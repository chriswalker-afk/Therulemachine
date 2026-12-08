(()=>{'use strict';
 const {initial,transition}=globalThis.RMPreview;
 const $=id=>document.getElementById(id), sample=$('sample'), machine=$('machine'), run=$('run'), reset=$('reset'), motion=$('motion'), sound=$('sound'), power=$('power');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let state=initial(), timer=null, audio=null;
 const messages={ready:['SYSTEM READY','No experiment recorded.','“The instrument is ready. Select a cartridge, then press RUN TEST.”'],boot:['POWER ON / CALIBRATING','Instrument self-check in progress.','“The instrument is warming up.”'],input:['CARTRIDGE LOADED','Press RUN TEST to begin the demonstration.','“Watch the response channels as the relays engage.”'],processing:['CONTACTS ENGAGED','Recording response…','“The relay bank is sampling. Observe the instrument.”'],record:['TAPE RECORD COMPLETE','The response has been filed in the research log.','“Compare the channels with the printed record.”'],repeat:['EXISTING RECORD','Identical sample already recorded. No duplicate tape.','“This cartridge is already in the log. Try a different sample.”']};
 const reduced=()=>motion.checked||media.matches;
 const num=n=>String(n).padStart(3,'0');
 function tone(freq=170,length=.06){if(!sound.checked)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+length);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+length)}catch{}}
 function render(){
  machine.dataset.state=state.phase;document.documentElement.dataset.reduce=String(reduced());
  sample.value=String(state.sample);sample.disabled=state.phase==='processing'||state.phase==='boot';
  run.setAttribute('aria-disabled',String(sample.disabled));$('register').textContent=state.phase==='boot'?'---':num(state.sample);
  $('phase').textContent={idle:'READY',input:'LOADED',processing:'SAMPLING',output:'TAPE FILED',boot:'CALIBRATING'}[state.phase];
  document.querySelectorAll('[data-lamp]').forEach((e,i)=>e.dataset.on=String(Boolean(state.response?.[i])));
  $('channels').querySelectorAll('b').forEach((e,i)=>e.textContent=state.response?state.response[i]?'ON':'OFF':'—');
  const body=$('records');body.replaceChildren();
  if(!state.records.length){const tr=body.insertRow();tr.className='empty';const td=tr.insertCell();td.colSpan=4;td.textContent='Awaiting first tape record.';}
  for(const record of state.records){const tr=body.insertRow();[num(record.sample),...record.response.map(v=>v?'ON':'OFF')].forEach(value=>{tr.insertCell().textContent=value})}
  $('record-count').textContent=state.records.length+' recorded';
  const [heading,detail,note]=messages[state.notice];$('diagnostic').textContent=heading;$('diagnostic-detail').textContent=detail;$('engineer-note').textContent=note;
  $('slip').classList.remove('printing');if(state.notice==='record'&&!reduced()){void $('slip').offsetWidth;$('slip').classList.add('printing')}
 }
 function dispatch(action){const before=state;state=transition(state,action);if(before!==state)render();return before!==state}
 function clear(){clearTimeout(timer);timer=null}
 function finish(){const token=state.token;clear();if(state.phase==='processing'){dispatch({type:'complete',token});tone(380,.09)}else if(state.phase==='boot')dispatch({type:'booted',token})}
 function start(){if(!dispatch({type:'run'}))return;tone();if(state.phase!=='processing')return;if(reduced())finish();else timer=setTimeout(finish,1400)}
 sample.addEventListener('change',()=>{dispatch({type:'select',sample:sample.value});tone(110)});
 run.addEventListener('click',start);
 reset.addEventListener('click',()=>{clear();dispatch({type:'reset'});tone(95)});
 power.addEventListener('click',()=>{clear();dispatch({type:'power'});tone(120);if(reduced())finish();else timer=setTimeout(finish,650)});
 const applyMotion=()=>{if(reduced()&&(state.phase==='processing'||state.phase==='boot'))finish();else render()};
 motion.addEventListener('change',applyMotion);media.addEventListener('change',applyMotion);render();
})();