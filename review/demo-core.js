/* PR01 fixture only: no real mathematical rules, hypothesis evaluation, scoring or persistence. */
(function(g){
 const samples=Object.freeze({4:Object.freeze([true,false,true]),6:Object.freeze([true,true,false]),9:Object.freeze([false,true,true]),12:Object.freeze([true,true,false])});
 const valid=v=>Object.hasOwn(samples,String(v));
 const initial=(token=0)=>({phase:'idle',sample:4,records:[],response:null,token,notice:'ready'});
 const transition=(s,a)=>{
  if(a.type==='reset')return initial(s.token+1);
  if(a.type==='power')return {...initial(s.token+1),phase:'boot',notice:'boot'};
  if(a.type==='booted')return s.phase==='boot'&&a.token===s.token?{...s,phase:'idle',notice:'ready'}:s;
  if(a.type==='select')return s.phase==='processing'||s.phase==='boot'||!valid(a.sample)?s:{...s,sample:+a.sample,phase:'input',response:null,notice:'input'};
  if(a.type==='run'){
   if(s.phase==='processing'||s.phase==='boot'||!valid(s.sample))return s;
   if(s.records.some(r=>r.sample===s.sample))return {...s,phase:'output',response:samples[s.sample],notice:'repeat'};
   return {...s,phase:'processing',response:null,token:s.token+1,notice:'processing'};
  }
  if(a.type==='complete'&&s.phase==='processing'&&a.token===s.token){
    const response=samples[s.sample];
    return {...s,phase:'output',response,records:[...s.records,{sample:s.sample,response}],notice:'record'};
  }
  return s;
 };
 g.RMPreview=Object.freeze({initial,transition,samples});
})(globalThis);