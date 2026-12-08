import {createInvestigation} from './session.mjs';
import {OPTIONS,PUBLIC_FAMILY} from './assignment.mjs';
import {mountNotebook} from './notebook-view.mjs';
const $=id=>document.getElementById(id);
const sample=$('sample'),machine=$('machine'),run=$('run'),fresh=$('reset'),motion=$('motion'),sound=$('sound'),power=$('power'),hypothesis=$('hypothesis'),certify=$('certify');
const media=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>motion.checked||media.matches;
const audio=globalThis.RMSound.create({contextFactory:()=>{const C=window.AudioContext||window.webkitAudioContext;return C?new C():null}});
const num=n=>String(n).padStart(3,'0'),bit=b=>b?'ON':'OFF';
for(const o of OPTIONS){const el=document.createElement('option');el.value=o.id;el.textContent=o.label;hypothesis.append(el)}
$('family-list').textContent=PUBLIC_FAMILY.join(' · ');
const messages={
 ready:['SYSTEM READY','Research order loaded. No new evidence.','“Choose a number that separates several possible rules.”'],
 boot:['POWER ON / CALIBRATING','Self-check in progress.','“The instrument is warming up.”'],
 off:['POWER DISCONNECTED','Completed evidence is retained.','“Any unfinished test is cancelled. Power on to continue.”'],
 input:['REGISTER LOADED','Press RUN TEST to observe channel A.','“Think about what the next test could rule out.”'],
 processing:['CONTACTS ENGAGED','Sampling channel A. No result filed yet.','“Observe the analyser as the relays engage.”'],
 record:['TAPE RECORD COMPLETE','Response filed in the research log.','“Compare this response with the possible operating rules.”'],
 repeat:['EXISTING RECORD','This response is already in the log. No allowance used.','“A repeated test adds no new evidence.”'],
 syntax:['REGISTER INPUT INVALID','Enter one to three digits. No test recorded.','“Check the register. Only whole-number entries are accepted.”'],
 range:['OUTSIDE OPERATING DOMAIN','Enter an integer from 1 to 30. No allowance used.','“Read the input range on the research order.”'],
 fault:['INSTRUMENT SERVICE REQUIRED','No new evidence has been filed.','“The instrument could not complete that operation.”'],
 hypothesis:['HYPOTHESIS FILED','Submit the proposed rule when ready.','“A conjecture must account for all the tape records.”'],
 form:['CERTIFICATION FORM INCOMPLETE','Select a proposed rule first.','“Choose an operating principle from the declared family.”'],
 unsupported:['FORM NOT SUPPORTED','This form is not supported. No mathematical rejection made.','“Use a rule from the declared family.”'],
 contradicted:['COUNTEREXAMPLE ON FILE','A recorded result contradicts the proposed rule.','“Check the evidence already on your tape.”'],
 inconclusive:['CONSISTENT WITH OBSERVED DATA','More than one rule still fits. Further evidence is needed.','“A rule can fit your tests without being uniquely determined.”'],
 exhausted:['EXPERIMENT ALLOWANCE EXHAUSTED','No new test can be run. If still inconclusive, request a new assignment.','“Choose more discriminating tests in the next investigation.”'],
 certified:['OPERATING PRINCIPLE CERTIFIED','Your hypothesis is equivalent on every integer from 1 to 30.','“The evidence identifies a unique operating principle. Research order certified.”']
};
const folio=document.getElementById('research-folio');
const updateNotebook=folio?mountNotebook(folio):null;
function render(s,action){
 updateNotebook?.(s,action);
 machine.dataset.state=s.phase;machine.dataset.certified=String(s.certified);document.documentElement.dataset.reduce=String(reduced());
 if(sample.value!==s.draft)sample.value=s.draft;
 const busy=s.phase==='processing'||s.phase==='boot',off=s.phase==='off',locked=busy||off||s.certified;
 sample.disabled=locked;run.setAttribute('aria-disabled',String(locked));sample.setAttribute('aria-invalid',String(s.phase==='invalid'));
 hypothesis.disabled=locked;certify.disabled=locked;hypothesis.value=s.hypothesisId;
 power.disabled=s.certified;power.setAttribute('aria-label',off?'Power on':'Power off');$('power-label').textContent=off?'Power on':'Power off';
 fresh.disabled=busy||(!s.certified&&!s.stranded);
 $('register').textContent=off||s.phase==='boot'?'---':/^[0-9]{1,3}$/.test(s.draft)?num(Number(s.draft)):'---';
 $('phase').textContent=s.certified?'CERTIFIED':({idle:'READY',input:'LOADED',processing:'SAMPLING',output:'TAPE FILED',boot:'CALIBRATING',off:'POWER OFF',invalid:'CHECK INPUT'})[s.phase];
 document.querySelector('[data-lamp="0"]').dataset.on=String(s.response===true);
 $('channels').querySelector('b').textContent=s.response===null?'—':bit(s.response);
 const body=$('records');body.replaceChildren();
 if(!s.records.length){const tr=body.insertRow();tr.className='empty';const td=tr.insertCell();td.colSpan=2;td.textContent='Awaiting first tape record.';}
 for(const r of s.records){const tr=body.insertRow();[num(r.input),bit(r.response)].forEach(value=>{tr.insertCell().textContent=value})}
 $('record-count').textContent=s.used+' recorded';
 $('candidate-count').textContent=s.candidateCount+(s.candidateCount===1?' possible rule':' possible rules');
 $('assignment-no').textContent='Assignment '+num(s.assignment);
 const stamp=$('stamp');stamp.dataset.certified=String(s.certified);stamp.dataset.stranded=String(s.stranded);stamp.replaceChildren(document.createTextNode(s.certified?'RESEARCH':s.stranded?'INCONCLUSIVE':'UNDER'),document.createElement('br'),document.createTextNode(s.certified?'CERTIFIED':s.stranded?'FILE CLOSED':'REVIEW'));
 $('allowance').textContent=s.remaining+' / '+s.budget+' available'+(s.reserved?' · 1 reserved':'');
 const cells=$('budget-cells');cells.replaceChildren();
 for(let i=0;i<s.budget;i++){const c=document.createElement('span');c.className='budget-cell';c.dataset.state=i<s.used?'used':i<s.used+s.reserved?'reserved':'free';cells.append(c)}
 $('evidence-note').textContent=s.certified?'Research order certified. Request a new assignment to continue.':s.stranded?'The allowance is used and the evidence is inconclusive. Request a new assignment.':s.evidenceStatus==='identified'?'One semantic rule remains. Submit an equivalent operating principle.':'Certification requires a unique operating principle, not just a rule that fits a few examples.';
 const [heading,detail,note]=messages[s.notice]??messages.fault;
 $('principle-status').textContent=s.certified?'Operating principle certified':s.stranded?'Research file inconclusive':'Operating principle unknown';
 const brief={ready:'Choose a test · 1–30',boot:'Self-check in progress',off:'Power disconnected',input:'Register loaded · ready to test',processing:'Sampling · no result yet',record:'Tape filed · A '+(s.response===null?'—':bit(s.response)),repeat:'Existing tape · no credit spent',syntax:'Invalid entry · use digits 1–30',range:'Outside domain · use 1–30',fault:'Instrument service required',hypothesis:'Hypothesis filed',form:'Select a proposed rule',unsupported:'Unsupported form',contradicted:'Recorded counterexample',inconclusive:'Consistent · more evidence needed',exhausted:'No new tests available',certified:'Certified · new assignment available'};
 $('service-status').textContent=brief[s.notice]??heading;
 const diagnosticDetail=s.contradiction?'Tape '+num(s.contradiction.input)+' records A '+bit(s.contradiction.actual)+'; the proposed rule predicts '+bit(s.contradiction.proposed)+'.':detail;
 $('diagnostic').textContent=heading;$('diagnostic-detail').textContent=diagnosticDetail;
 const certFeedback=['form','unsupported','contradicted','inconclusive','certified','exhausted'].includes(s.notice);
 $('evidence-note').dataset.feedback=String(certFeedback);
 if(certFeedback)$('evidence-note').textContent=heading+' — '+diagnosticDetail+(s.certified?' Request a new assignment to continue.':'');
 $('engineer-note').textContent=note;
 $('slip').classList.remove('printing');if((s.notice==='record'&&action==='complete')||s.notice==='certified'&&action==='certify'){if(!reduced()){void $('slip').offsetWidth;$('slip').classList.add('printing')}}
 if(action==='power'||action==='new'){audio.stop();audio.play(s.phase==='boot'?'boot':'switch')}
 else if(action==='edit')audio.play('key');
 else if(action==='run'&&s.phase==='processing')audio.play('relay');
 else if(s.notice==='record'&&action==='complete'||s.notice==='certified'&&action==='certify'){audio.stop();audio.play('print')}
 else if(s.phase==='invalid'||s.notice==='contradicted'||s.notice==='exhausted')audio.play('warning');
}
const control=createInvestigation({clock:{set:(fn,ms)=>setTimeout(fn,ms),clear:id=>clearTimeout(id)},reduced,onChange:render});
const dispatch=a=>control.dispatch(a);
sample.addEventListener('input',()=>dispatch({type:'edit',text:sample.value}));
sample.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dispatch({type:'run'})}});
run.addEventListener('click',()=>dispatch({type:'run'}));power.addEventListener('click',()=>dispatch({type:'power'}));fresh.addEventListener('click',()=>dispatch({type:'new'}));
hypothesis.addEventListener('change',()=>dispatch({type:'choose',id:hypothesis.value}));certify.addEventListener('click',()=>dispatch({type:'certify'}));
sound.addEventListener('change',()=>{if(!audio.enable(sound.checked))sound.checked=false;else audio.play('switch')});
function motionChanged(){document.documentElement.dataset.reduce=String(reduced());control.motionChanged()}
motion.addEventListener('change',motionChanged);media.addEventListener('change',motionChanged);
window.addEventListener('pagehide',()=>{audio.stop();control.dispose()},{once:true});render(control.snapshot());
