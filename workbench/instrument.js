/* Presentation-independent machine control lifecycle. Calibration-only adapter. */
(function(root){
 'use strict';
 const calibration=Object.freeze({4:Object.freeze([true,false,true]),6:Object.freeze([true,true,false]),9:Object.freeze([false,true,true]),12:Object.freeze([true,true,false])});
 const parse=text=>typeof text==='string'&&/^[0-9]{1,3}$/.test(text)?Number(text):null;
 const format=n=>String(n).padStart(3,'0');
 const calibrationAdapter=n=>Object.hasOwn(calibration,n)?calibration[n]:null;
 const state=(token=0,records=[])=>({phase:'idle',draft:'004',records,response:null,pending:null,token,notice:'ready'});
 const busy=s=>s.phase==='processing'||s.phase==='boot';
 function controller(evaluate){
  if(typeof evaluate!=='function')throw new TypeError('Evaluator required');
  return function reduce(s,a){
   if(a.type==='reset')return s.phase==='off'?{...state(s.token+1),phase:'off',notice:'off'}:state(s.token+1);
   if(a.type==='power'){
    if(s.phase==='off')return {...s,phase:'boot',notice:'boot',token:s.token+1,response:null,pending:null};
    return {...s,phase:'off',notice:'off',token:s.token+1,response:null,pending:null};
   }
   if(a.type==='booted')return s.phase==='boot'&&s.token===a.token?{...s,phase:'idle',notice:'ready'}:s;
   if(a.type==='edit'){
    if(busy(s)||s.phase==='off'||typeof a.text!=='string')return s;
    return {...s,draft:a.text,phase:'input',response:null,notice:'input'};
   }
   if(a.type==='run'){
    if(busy(s)||s.phase==='off')return s;
    const n=parse(s.draft);
    if(n===null)return {...s,phase:'invalid',notice:'syntax',response:null};
    const existing=s.records.find(r=>r.sample===n);
    if(existing)return {...s,draft:format(n),phase:'output',response:existing.response,notice:'repeat'};
    let result;
    try{result=evaluate(n)}catch{return {...s,phase:'invalid',notice:'fault',response:null}}
    if(result===null)return {...s,phase:'invalid',notice:'range',response:null};
    if(!Array.isArray(result)||result.length!==3||result.some(v=>typeof v!=='boolean'))return {...s,phase:'invalid',notice:'fault',response:null};
    const pending=Object.freeze({sample:n,response:Object.freeze([...result])});
    return {...s,draft:format(n),phase:'processing',pending,response:null,token:s.token+1,notice:'processing'};
   }
   if(a.type==='complete'&&s.phase==='processing'&&s.token===a.token&&s.pending){
    return {...s,phase:'output',response:s.pending.response,records:[...s.records,s.pending],pending:null,notice:'record'};
   }
   return s;
  }
 }
 const durations=Object.freeze({boot:650,processing:1400});
 const completion=s=>s.phase==='boot'?{type:'booted',token:s.token}:s.phase==='processing'?{type:'complete',token:s.token}:null;
 // The clock is injected. State transitions and response evaluation never depend on elapsed animation time.
 function lifecycle({reduce,onChange,clock,reduced=()=>false}){
  let current=state(),handle=null,disposed=false;
  function cancel(){if(handle!==null)clock.clear(handle);handle=null}
  function settle(){const action=completion(current);if(action)dispatch(action)}
  function dispatch(action){
   if(disposed)return false;
   const old=current,next=reduce(old,action);if(next===old)return false;
   const oldPending=completion(old),nextPending=completion(next);
   if(oldPending&&(!nextPending||oldPending.token!==nextPending.token))cancel();
   current=next;onChange(next,old,action);
   if(nextPending&&(!oldPending||oldPending.token!==nextPending.token)){
    if(reduced())settle();
    else {const expected=nextPending;handle=clock.set(()=>{if(disposed||current.token!==expected.token||completion(current)?.type!==expected.type)return;handle=null;dispatch(expected)},durations[next.phase]);}
   }
   return true;
  }
  return Object.freeze({dispatch,settle,getState:()=>current,motionChanged:()=>{if(reduced())settle();},dispose:()=>{disposed=true;cancel()}});
 }
 root.RMInstrument=Object.freeze({state,parse,format,calibrationAdapter,controller,lifecycle,durations});
})(globalThis);
