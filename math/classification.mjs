import {VERSION,domain,compile,verify,normalize} from './rules.mjs';
const invalid=msg=>{throw new TypeError(msg)};
const lex=(a,b)=>a<b?-1:a>b?1:0;
const freeze=Object.freeze;
export function family(values,rules){
 const d=domain(values);
 if(!Array.isArray(rules)||rules.length<1||rules.length>128)invalid('Family requires 1..128 predicates');
 const unique=new Map();
 for(const r of rules){const c=compile(r,d);unique.set(JSON.stringify(c.rule),c)}
 const groups=new Map();
 for(const [key,c] of [...unique].sort(([a],[b])=>lex(a,b))){
  if(!groups.has(c.signature))groups.set(c.signature,[]);
  groups.get(c.signature).push(c.rule);
 }
 const classes=freeze([...groups].sort(([a],[b])=>lex(a,b)).map(([signature,rs])=>freeze({id:'c:'+signature,signature,rules:freeze(rs)})));
 return freeze({domain:d,classes});
}
export function witness(f){
 // Greedy minimax split. This constructs a valid strategy, not a claim of global optimality.
 function build(classes){
  if(classes.length===1)return {tree:freeze({classId:classes[0].id}),depth:0};
  let best=null;
  for(let i=0;i<f.domain.length;i++){
   const off=classes.filter(c=>c.signature[i]==='0'),on=classes.filter(c=>c.signature[i]==='1');
   if(!off.length||!on.length)continue;
   const score=Math.max(off.length,on.length);
   if(!best||score<best.score)best={i,off,on,score};
  }
  if(!best)throw Error('Distinct semantic classes must be separable');
  const a=build(best.off),b=build(best.on);
  return {tree:freeze({input:f.domain[best.i],off:a.tree,on:b.tree}),depth:1+Math.max(a.depth,b.depth)};
 }
 if(!f?.classes?.length)invalid('Nonempty family required');
 return freeze(build(f.classes));
}
export function seedIndex(seed,count){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(count)||count<1||count>128)invalid('Seed/count outside version 1 range');
 // Versioned uint32 avalanche; deterministic across JS engines.
 let x=seed>>>0;x=(x^(x>>>16))>>>0;x=Math.imul(x,0x7feb352d)>>>0;x=(x^(x>>>15))>>>0;x=Math.imul(x,0x846ca68b)>>>0;x=(x^(x>>>16))>>>0;
 return x%count;
}
export function generate({values,rules,seed,budget}){
 const f=family(values,rules),w=witness(f);
 if(f.classes.length<2)throw new RangeError('Investigation requires at least two non-equivalent rules');
 const allowed=budget===undefined?w.depth:budget;
 if(!Number.isInteger(allowed)||allowed<0||allowed>f.domain.length||w.depth>allowed)throw new RangeError('Constructed strategy does not fit budget');
 const target=f.classes[seedIndex(seed,f.classes.length)];
 return freeze({version:VERSION,seed,domain:f.domain,classes:f.classes,tree:w.tree,worstDepth:w.depth,budget:allowed,targetId:target.id,rule:target.rules[0]});
}
export function observations(f,rows){
 if(!Array.isArray(rows))invalid('Evidence array required');
 const index=new Map(f.domain.map((n,i)=>[n,i])),seen=new Set();
 const records=Array.from(rows,row=>{
  if(!row||!index.has(row.input)||typeof row.response!=='boolean'||seen.has(row.input))invalid('Invalid or repeated evidence');
  seen.add(row.input);return {index:index.get(row.input),bit:row.response?'1':'0'};
 });
 const candidates=f.classes.filter(c=>records.every(r=>c.signature[r.index]===r.bit)).map(c=>c.id);
 return freeze({status:candidates.length===0?'contradictory':candidates.length===1?'identified':'underdetermined',candidateIds:freeze(candidates)});
}
export function consistency(proposed,values,rows){
 const d=domain(values);let c;
 try{c=compile(proposed,d)}catch(e){if(e instanceof TypeError)return freeze({status:'unsupported'});throw e}
 const seen=new Set();
 if(!Array.isArray(rows))invalid('Evidence array required');
 for(const r of rows){if(!r||!d.includes(r.input)||typeof r.response!=='boolean'||seen.has(r.input))invalid('Invalid or repeated evidence');seen.add(r.input)}
 for(const row of rows)if(c.response(row.input)!==row.response)return freeze({status:'contradicted',counterexample:freeze({input:row.input,actual:row.response,proposed:c.response(row.input)})});
 return freeze({status:'consistent'});
}
export function follow(machine){
 const c=compile(machine.rule,machine.domain),rows=[];let node=machine.tree;
 while(!Object.hasOwn(node,'classId')){
  const response=c.response(node.input);rows.push(freeze({input:node.input,response}));node=response?node.on:node.off;
 }
 return freeze({rows:freeze(rows),classId:node.classId});
}
export {verify,normalize};
