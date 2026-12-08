import {createNotebook,evidenceRows,compareEvidence,NOTE_LIMIT} from './notebook-model.mjs';
import {OPTIONS} from './assignment.mjs';
const labels=new Map(OPTIONS.map(o=>[o.id,o.label]));
const title=id=>labels.get(id)??'Unselected rule';
const num=n=>String(n).padStart(3,'0'),bit=b=>b?'ON':'OFF';
const descriptions={contradicted:'Contradicted by recorded evidence',inconclusive:'Consistent; not uniquely identified',exhausted:'Consistent; allowance exhausted',certified:'Certified within integers 1–30',unsupported:'Unsupported form; not rejected mathematically',fault:'Service fault; no certification'};
function element(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el}
function options(select,items,value){
 const signature=JSON.stringify(items);
 if(select.dataset.options!==signature){select.replaceChildren(...items.map(([id,label])=>{const el=element('option',label);el.value=String(id);return el}));select.dataset.options=signature}
 if(items.some(([id])=>String(id)===String(value)))select.value=String(value);
}
export function mountNotebook(root){
 const model=createNotebook(),$=id=>root.querySelector('#'+id);
 const fileSelect=$('folio-file'),sort=$('folio-sort'),filter=$('folio-filter'),left=$('compare-left'),right=$('compare-right'),notes=$('folio-notes');
 let selected=null,autoFollow=true;
 function renderComparison(file){
  const choices=[['','Select a tape'],...file.records.map(r=>[r.input,'Tape '+num(r.sequence)+' · '+num(r.input)+' / '+bit(r.response)])];
  const oldLeft=left.value,oldRight=right.value;
  const a=oldLeft&&choices.some(([id])=>String(id)===oldLeft)?oldLeft:file.records[0]?.input??'';
  const b=oldRight&&choices.some(([id])=>String(id)===oldRight)?oldRight:file.records.find(r=>r.input!==Number(a))?.input??'';
  options(left,choices,a);options(right,choices,b);
  left.disabled=right.disabled=file.records.length<2;
  const compared=compareEvidence(file,Number(left.value),Number(right.value));
  $('compare-result').textContent=compared?num(compared.left.input)+' → '+bit(compared.left.response)+'  /  '+num(compared.right.input)+' → '+bit(compared.right.response):file.records.length<2?'Record at least two distinct tests to compare.':'Choose two different recorded tapes.';
  $('compare-observation').textContent=compared?(compared.sameResponse?'Same response.':'Different responses.')+' Inputs differ by '+compared.inputDifference+'. What property could explain this?':'Only completed observations can be compared.';
 }
 function render(){
  const current=model.current();if(current===null)return;
  if(autoFollow||selected===null)selected=current;
  const file=model.file(selected);if(!file)return;
  options(fileSelect,model.files().map(f=>[f.assignment,'File '+num(f.assignment)+' · '+(f.assignment===current?'current':f.outcome==='certified'?'certified':'inconclusive')]),selected);
  $('folio-status').textContent=(selected===current?'CURRENT FILE':'ARCHIVED FILE')+' / '+(file.outcome==='certified'?'CERTIFIED':file.outcome==='inconclusive'?'INCONCLUSIVE':'OPEN');
  $('folio-status').dataset.outcome=file.outcome;$('folio-number').textContent='Research file '+num(selected);
  $('folio-allowance').textContent=file.records.length+' / '+file.budget+' tests filed';
  $('folio-candidates').textContent=file.candidateCount+' possible '+(file.candidateCount===1?'rule':'rules')+' after recorded tests';
  $('folio-selection').textContent=file.selection?title(file.selection):'No hypothesis selected';
  $('folio-discovery').textContent=file.certifiedWording?'Certified principle: '+title(file.certifiedWording)+' (integers 1–30).':file.outcome==='inconclusive'?'File closed inconclusive. No operating principle established.':'Operating principle not certified.';
  const body=$('folio-rows');body.replaceChildren();
  const rows=evidenceRows(file,{order:sort.value,filter:filter.value});
  if(!rows.length){const tr=body.insertRow(),td=tr.insertCell();td.colSpan=4;td.textContent=file.records.length?'No tape matches this filter.':'Awaiting the first completed test.';td.className='folio-empty'}
  for(const r of rows){const tr=body.insertRow();[num(r.sequence),num(r.input),bit(r.response),String(r.candidatesBefore)+' → '+String(r.candidatesAfter)].forEach((value,i)=>{const td=tr.insertCell();td.textContent=value;if(i===2)td.dataset.response=bit(r.response)})}
  $('folio-filter-count').textContent=rows.length+' of '+file.records.length+' tapes shown · original sequence numbers retained';
  renderComparison(file);
  const history=$('folio-history');history.replaceChildren();
  if(!file.attempts.length){const empty=element('li','No submitted hypotheses on file.','folio-empty');empty.dataset.empty='true';history.append(empty)}
  for(const h of file.attempts){
   const li=element('li');li.dataset.outcome=h.outcome;
   li.append(element('strong',num(h.sequence)+' / '+title(h.hypothesisId)),element('span',descriptions[h.outcome]+' · '+h.evidenceCount+' tape'+(h.evidenceCount===1?'':'s')));
   if(h.contradiction)li.append(element('span','Recorded input '+num(h.contradiction.input)+': A '+bit(h.contradiction.actual)+'; hypothesis predicted '+bit(h.contradiction.proposed)+'.','counterexample'));
   history.append(li);
  }
  if(notes.value!==file.notes)notes.value=file.notes;
  $('note-count').textContent=notes.value.length+' / '+NOTE_LIMIT;
  $('return-live').disabled=selected===current;
 }
 fileSelect.addEventListener('change',()=>{selected=Number(fileSelect.value);autoFollow=selected===model.current();left.value=right.value='';render()});
 $('return-live').addEventListener('click',()=>{autoFollow=true;selected=model.current();left.value=right.value='';render()});
 sort.addEventListener('change',render);filter.addEventListener('change',render);
 for(const el of [left,right])el.addEventListener('change',()=>{const file=model.file(selected);if(file)renderComparison(file)});
 notes.addEventListener('input',()=>{model.setNote(selected,notes.value);$('note-count').textContent=notes.value.length+' / '+NOTE_LIMIT});
 return (snapshot,action)=>{const previous=model.current();if(model.observe(snapshot,action)){if(previous!==model.current()&&autoFollow){left.value=right.value='';sort.value='chronological';filter.value='all'}render()}};
}
