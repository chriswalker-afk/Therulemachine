(()=>{'use strict';
 const {state,format,controller,calibrationAdapter,lifecycle}=RMInstrument;
 const $=id=>document.getElementById(id),sample=$('sample'),machine=$('machine'),run=$('run'),reset=$('reset'),motion=$('motion'),sound=$('sound'),power=$('power');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=()=>motion.checked||media.matches;
 const audio=RMSound.create({contextFactory:()=>{const C=window.AudioContext||window.webkitAudioContext;return C?new C():null}});
 const messages={ready:['SYSTEM READY','Calibration register standing by.','“Enter a cartridge number, then press RUN TEST.”'],boot:['POWER ON / CALIBRATING','Instrument self-check in progress.','“The instrument is warming up.”'],off:['POWER DISCONNECTED','Completed tape records are retained.','“Switch the instrument on when you are ready.”'],input:['REGISTER LOADED','Press RUN TEST to begin the demonstration.','“Watch the response channels as the relays engage.”'],processing:['CONTACTS ENGAGED','Recording response…','“The relay bank is sampling. Observe the instrument.”'],record:['TAPE RECORD COMPLETE','The response has been filed in the research log.','“Compare the channels with the printed record.”'],repeat:['EXISTING RECORD','Identical sample already recorded. No duplicate tape.','“This cartridge is already in the log. Try a different sample.”'],syntax:['REGISTER INPUT INVALID','Enter one to three digits. No test recorded.','“The register accepts digits only. Check the cartridge number.”'],range:['CARTRIDGE NOT AVAILABLE','No test recorded. Use 004, 006, 009 or 012.','“Only four calibration cartridges are installed on this bench.”'],fault:['INSTRUMENT SERVICE REQUIRED','No response was recorded.','“The response circuit did not return a usable reading.”']};
 function render(s,old,action){
  machine.dataset.state=s.phase;document.documentElement.dataset.reduce=String(reduced());
  if(sample.value!==s.draft)sample.value=s.draft;
  const disabled=['off','boot','processing'].includes(s.phase);sample.disabled=disabled;run.setAttribute('aria-disabled',String(disabled));sample.setAttribute('aria-invalid',String(s.phase==='invalid'));
  power.setAttribute('aria-label',s.phase==='off'?'Power on':'Power off');$('power-label').textContent=s.phase==='off'?'Power on':'Power off';
  $('register').textContent=s.phase==='off'||s.phase==='boot'?'---':/^[0-9]{1,3}$/.test(s.draft)?format(Number(s.draft)):'---';
  $('phase').textContent={idle:'READY',input:'LOADED',processing:'SAMPLING',output:'TAPE FILED',boot:'CALIBRATING',off:'POWER OFF',invalid:'CHECK INPUT'}[s.phase];
  document.querySelectorAll('[data-lamp]').forEach((e,i)=>e.dataset.on=String(Boolean(s.response?.[i])));
  $('channels').querySelectorAll('b').forEach((e,i)=>e.textContent=s.response?s.response[i]?'ON':'OFF':'—');
  const body=$('records');body.replaceChildren();
  if(!s.records.length){const tr=body.insertRow();tr.className='empty';const td=tr.insertCell();td.colSpan=4;td.textContent='Awaiting first tape record.';}
  for(const record of s.records){const tr=body.insertRow();[format(record.sample),...record.response.map(v=>v?'ON':'OFF')].forEach(value=>{tr.insertCell().textContent=value})}
  $('record-count').textContent=s.records.length+' recorded';
  const [heading,detail,note]=messages[s.notice];$('diagnostic').textContent=heading;$('diagnostic-detail').textContent=detail;$('engineer-note').textContent=note;
  $('slip').classList.remove('printing');if(s.notice==='record'&&old?.phase==='processing'&&!reduced()){void $('slip').offsetWidth;$('slip').classList.add('printing')}
  if(!action)return;
  if(action.type==='power'||action.type==='reset'){audio.stop();audio.play(s.phase==='boot'?'boot':'switch')}
  else if(action.type==='edit')audio.play('key');
  else if(s.phase==='processing')audio.play('relay');
  else if(s.phase==='invalid')audio.play('warning');
  else if(s.notice==='record'){audio.stop();audio.play('print')}
  else if(s.notice==='repeat')audio.play('switch');
 }
 const control=lifecycle({reduce:controller(calibrationAdapter),onChange:render,clock:{set:(fn,ms)=>setTimeout(fn,ms),clear:id=>clearTimeout(id)},reduced});
 function submit(){control.dispatch({type:'run'})}
 sample.addEventListener('input',()=>control.dispatch({type:'edit',text:sample.value}));
 sample.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit()}});
 run.addEventListener('click',submit);reset.addEventListener('click',()=>control.dispatch({type:'reset'}));power.addEventListener('click',()=>control.dispatch({type:'power'}));
 sound.addEventListener('change',()=>{if(!audio.enable(sound.checked))sound.checked=false;else audio.play('switch')});
 function motionChanged(){document.documentElement.dataset.reduce=String(reduced());control.motionChanged()}
 motion.addEventListener('change',motionChanged);media.addEventListener('change',motionChanged);
 window.addEventListener('pagehide',()=>{audio.stop();control.dispose()},{once:true});render(control.getState());
})();
