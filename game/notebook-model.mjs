// A read-only projection of public gameplay evidence. No engine or hidden machine dependency.
const freeze=Object.freeze;
const fail=message=>{throw new TypeError(message)};
const positive=n=>Number.isSafeInteger(n)&&n>0;
const validCount=n=>Number.isSafeInteger(n)&&n>=1;
const outcomes=new Set(['contradicted','inconclusive','exhausted','certified','unsupported','fault']);
export const NOTE_LIMIT=1500;
function requireSnapshot(s){
 if(!s||!positive(s.assignment)||!positive(s.budget)||!validCount(s.candidateCount)||!Array.isArray(s.records)||s.records.length>s.budget||s.used!==s.records.length||typeof s.hypothesisId!=='string'||typeof s.certified!=='boolean'||typeof s.stranded!=='boolean'||(s.certified&&s.stranded))fail('Invalid public evidence snapshot');
 const seen=new Set();
 for(const r of s.records){if(!r||!positive(r.input)||r.input>30||typeof r.response!=='boolean'||seen.has(r.input))fail('Invalid observed tape');seen.add(r.input)}
}
function matches(a,b){return a.input===b.input&&a.response===b.response}
function sameContradiction(c,records){
 if(!c||typeof c.proposed!=='boolean'||typeof c.actual!=='boolean'||c.proposed===c.actual||!records.some(r=>r.input===c.input&&r.response===c.actual))fail('Counterexample is not an observed tape');
 return freeze({input:c.input,actual:c.actual,proposed:c.proposed});
}
export function createNotebook(){
 const files=new Map();let current=null;
 function observe(s,action){
  requireSnapshot(s);
  let old=files.get(s.assignment);
  if(current===null||s.assignment!==current){
   if(current!==null&&(action!=='new'||s.assignment!==current+1||!['certified','inconclusive'].includes(files.get(current).outcome)))fail('Invalid assignment transition');
   if(s.records.length!==0||s.hypothesisId!==''||s.certified||s.stranded)fail('A fresh folio starts without evidence');
   if(old)fail('Archive cannot be reopened as live state');
   old=freeze({assignment:s.assignment,budget:s.budget,records:freeze([]),attempts:freeze([]),selection:'',candidateCount:s.candidateCount,outcome:'open',certifiedWording:'',notes:''});
   files.set(s.assignment,old);current=s.assignment;return true;
  }
  if(s.budget!==old.budget||s.records.length<old.records.length||s.records.length>old.records.length+1||!old.records.every((r,i)=>matches(r,s.records[i])))fail('Observed tape must be append-only');
  const appended=s.records.length===old.records.length+1;
  if(appended&&action!=='complete')fail('Only a completed test may append evidence');
  if(!appended&&s.candidateCount!==old.candidateCount)fail('Candidate count changed without a completed test');
  if(s.candidateCount>old.candidateCount)fail('New evidence cannot add candidates');
  if(old.outcome==='certified'&&(!s.certified||s.hypothesisId!==old.certifiedWording||appended))fail('Certified file is locked');
  let records=old.records,attempts=old.attempts;
  if(appended){const r=s.records.at(-1);records=freeze([...records,freeze({sequence:records.length+1,input:r.input,response:r.response,candidatesBefore:old.candidateCount,candidatesAfter:s.candidateCount})])}
  if(action==='certify'&&s.hypothesisId&&outcomes.has(s.notice)){
   const contradiction=s.notice==='contradicted'?sameContradiction(s.contradiction,records):null;
   // Re-filing the same hypothesis against the same evidence is not a new historical finding.
   if(!attempts.some(a=>a.hypothesisId===s.hypothesisId&&a.evidenceCount===records.length&&a.outcome===s.notice)){
    attempts=freeze([...attempts,freeze({sequence:attempts.length+1,hypothesisId:s.hypothesisId,outcome:s.notice,evidenceCount:records.length,contradiction})]);
   }
  }
  if(s.certified&&(s.candidateCount!==1||!s.hypothesisId||!attempts.some(a=>a.hypothesisId===s.hypothesisId&&a.outcome==='certified')))fail('Certification requires filed public evidence');
  const outcome=s.certified?'certified':s.stranded?'inconclusive':'open',certifiedWording=s.certified?s.hypothesisId:'';
  if(records===old.records&&attempts===old.attempts&&old.selection===s.hypothesisId&&old.outcome===outcome)return false;
  files.set(current,freeze({...old,records,attempts,selection:s.hypothesisId,candidateCount:s.candidateCount,outcome,certifiedWording}));return true;
 }
 function setNote(assignment,text){
  const file=files.get(assignment);if(!file||typeof text!=='string'||text.length>NOTE_LIMIT)return false;
  if(text===file.notes)return false;
  files.set(assignment,freeze({...file,notes:text}));return true;
 }
 return freeze({observe,setNote,current:()=>current,file:id=>files.get(id)??null,files:()=>freeze([...files.values()])});
}
export function evidenceRows(file,{order='chronological',filter='all'}={}){
 if(!['chronological','input-asc','input-desc','response'].includes(order)||!['all','on','off'].includes(filter))fail('Unknown evidence view');
 const rows=file.records.filter(r=>filter==='all'||r.response===(filter==='on'));
 if(order==='input-asc')rows.sort((a,b)=>a.input-b.input);
 else if(order==='input-desc')rows.sort((a,b)=>b.input-a.input);
 else if(order==='response')rows.sort((a,b)=>Number(b.response)-Number(a.response)||a.sequence-b.sequence);
 return freeze(rows);
}
export function compareEvidence(file,left,right){
 if(left===right)return null;
 const a=file.records.find(r=>r.input===left),b=file.records.find(r=>r.input===right);
 if(!a||!b)return null;
 return freeze({left:a,right:b,sameResponse:a.response===b.response,inputDifference:Math.abs(a.input-b.input)});
}
