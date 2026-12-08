// Game-specific transaction and certification policy over the accepted PR02 and PR03 engines.
import '../workbench/instrument.js';
import {compile,verify} from '../math/rules.mjs';
import {generate,observations,consistency} from '../math/classification.mjs';
import {DOMAIN,OPTIONS,RULES} from './assignment.mjs';
const {state,parse,controller,lifecycle}=globalThis.RMInstrument;
const freeze=Object.freeze;
const busy=s=>s.phase==='processing'||s.phase==='boot';
const rows=s=>s.records.map(r=>freeze({input:r.sample,response:r.response[0]}));
const allowed=new Set(DOMAIN);
const options=new Map(OPTIONS.map(o=>[o.id,o]));
const playerActions=new Set(['edit','run','power','choose','certify','new']);
const defaultSeed=()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
export function createInvestigation({seedSource=defaultSeed,clock,reduced=()=>false,onChange=()=>{}}={}){
 let active,compiled;
 function nextMachine(){
  const m=generate({values:DOMAIN,rules:RULES,seed:seedSource()});
  const c=compile(m.rule,m.domain);
  active=m;compiled=c;
 }
 nextMachine();
 const instrument=controller(n=>allowed.has(n)?[compiled.response(n),false,false]:null);
 function status(s){return observations(active,rows(s))}
 function stranded(s){return !s.certified&&s.records.length>=active.budget&&status(s).status!=='identified'}
 // This is the only state handed to the view. Pending outcomes, target, seed, tree and class IDs stay private.
 function publicSnapshot(s){
  const evidence=status(s),reserved=Number(s.phase==='processing');
  return freeze({assignment:s.assignment??1,phase:s.phase,draft:s.draft,notice:s.notice,
   records:freeze(rows(s)),response:s.response===null?null:s.response[0],
   budget:active.budget,used:s.records.length,reserved,remaining:active.budget-s.records.length-reserved,
   candidateCount:evidence.candidateIds.length,evidenceStatus:evidence.status,
   hypothesisId:s.hypothesisId??'',certified:Boolean(s.certified),stranded:stranded(s),
   contradiction:s.contradiction??null});
 }
 function patch(s,fields){return {...s,contradiction:null,...fields}}
 function reduce(s,a){
  if(a.type==='new'){
   if(busy(s)||(!s.certified&&!stranded(s)))return s;
   nextMachine();
   return {...state(s.token+1),assignment:(s.assignment??1)+1,hypothesisId:'',certified:false,contradiction:null};
  }
  if(s.certified)return s;
  if(a.type==='choose'){
   if(busy(s)||s.phase==='off'||(a.id!==''&&!options.has(a.id)))return s;
   return patch(s,{hypothesisId:a.id,notice:a.id?'hypothesis':'ready'});
  }
  if(a.type==='certify'){
   if(busy(s)||s.phase==='off')return s;
   const proposed=options.get(s.hypothesisId);
   if(!proposed)return patch(s,{notice:'form'});
   const check=consistency(proposed.rule,DOMAIN,rows(s));
   if(check.status==='contradicted')return patch(s,{notice:'contradicted',contradiction:check.counterexample});
   if(check.status!=='consistent')return patch(s,{notice:'unsupported'});
   if(status(s).status!=='identified')return patch(s,{notice:stranded(s)?'exhausted':'inconclusive'});
   // Only once the public evidence identifies a class do we compare the complete bounded domain.
   const exact=verify(active.rule,proposed.rule,DOMAIN);
   if(exact.status==='equivalent')return patch(s,{notice:'certified',certified:true});
   // No unobserved counterexample or hidden rule is exposed, even on an internal invariant failure.
   return patch(s,{notice:'fault'});
  }
  if(a.type==='run'&&!busy(s)&&s.phase!=='off'){
   const n=parse(s.draft);
   if(allowed.has(n)&&!s.records.some(r=>r.sample===n)&&s.records.length>=active.budget)
    return patch(s,{phase:'input',response:null,notice:'exhausted'});
  }
  const next=instrument(s,a);
  return next===s?s:patch(next,{});
 }
 const control=lifecycle({reduce,clock,reduced,onChange:(s,old,a)=>onChange(publicSnapshot(s),a.type)});
 return freeze({
  dispatch:a=>a&&playerActions.has(a.type)?control.dispatch(a):false,
  snapshot:()=>publicSnapshot(control.getState()),
  motionChanged:control.motionChanged,dispose:control.dispose
 });
}
