// Exact bounded positive-integer predicates. No DOM, clocks, randomness or eval.
export const VERSION=1;
export const MAX_INPUT=999;
const own=(o,k)=>Object.hasOwn(o,k);
const safe=n=>Number.isSafeInteger(n);
const positive=n=>safe(n)&&n>0;
const fail=message=>{throw new TypeError(message)};
const plain=o=>o!==null&&typeof o==='object'&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);
const shape=(o,...keys)=>plain(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
export function domain(values){
 if(!Array.isArray(values)||!values.length||values.length>MAX_INPUT)fail('Explicit nonempty positive integer domain required');
 for(let i=0;i<values.length;i++)if(!positive(values[i])||values[i]>MAX_INPUT||(i&&values[i]<=values[i-1]))fail('Domain must be strictly increasing integers in 1..999');
 return Object.freeze([...values]);
}
export function interval(first,last){
 if(!positive(first)||!positive(last)||first>last||last>MAX_INPUT)fail('Invalid interval');
 return domain(Array.from({length:last-first+1},(_,i)=>first+i));
}
export function normalize(rule){
 let count=0;const active=new Set();
 function visit(r,depth){
  if(depth>8||++count>64||!plain(r)||active.has(r)||!own(r,'op'))fail('Unsupported predicate structure');
  active.add(r);let out;
  switch(r.op){
   case 'even':case 'odd':case 'prime':case 'square':case 'cube':
    if(!shape(r,'op'))fail('Unexpected predicate fields');out={op:r.op};break;
   case 'multiple':case 'factor':
    if(!shape(r,'op','k')||!positive(r.k))fail('Positive divisor or dividend required');out={op:r.op,k:r.k};break;
   case 'lt':case 'le':case 'eq':case 'ge':case 'gt':
    if(!shape(r,'op','k')||!safe(r.k))fail('Integer comparison required');out={op:r.op,k:r.k};break;
   case 'remainder':
    if(!shape(r,'op','k','r')||!positive(r.k)||!safe(r.r)||r.r<0||r.r>=r.k)fail('Canonical remainder required');
    out={op:r.op,k:r.k,r:r.r};break;
   case 'not':
    if(!shape(r,'op','arg'))fail('NOT requires one argument');out={op:r.op,arg:visit(r.arg,depth+1)};break;
   case 'and':case 'or':
    if(!shape(r,'op','left','right'))fail('Binary logical operator requires two arguments');
    out={op:r.op,left:visit(r.left,depth+1),right:visit(r.right,depth+1)};break;
   default:fail('Unsupported predicate operator');
  }
  active.delete(r);return Object.freeze(out);
 }
 return visit(rule,0);
}
function evaluate(r,n){
 switch(r.op){
 case 'even':return n%2===0;
 case 'odd':return n%2===1;
 case 'multiple':return BigInt(n)%BigInt(r.k)===0n;
 case 'factor':return BigInt(r.k)%BigInt(n)===0n;
 case 'prime':if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;
 case 'square':for(let d=1;d*d<=n;d++)if(d*d===n)return true;return false;
 case 'cube':for(let d=1;d*d*d<=n;d++)if(d*d*d===n)return true;return false;
 case 'lt':return n<r.k;case 'le':return n<=r.k;case 'eq':return n===r.k;case 'ge':return n>=r.k;case 'gt':return n>r.k;
 case 'remainder':return BigInt(n)%BigInt(r.k)===BigInt(r.r);
 case 'not':return !evaluate(r.arg,n);
 case 'and':return evaluate(r.left,n)&&evaluate(r.right,n);
 case 'or':return evaluate(r.left,n)||evaluate(r.right,n);
 }
 throw new Error('Internal normalized rule invariant');
}
export function compile(rule,values){
 const d=domain(values),allowed=new Set(d),normalized=normalize(rule);
 const response=n=>{if(!allowed.has(n))throw new RangeError('Input outside declared domain');return evaluate(normalized,n)};
 const signature=d.map(n=>response(n)?'1':'0').join('');
 return Object.freeze({domain:d,rule:normalized,signature,response});
}
export function verify(actual,proposed,values){
 // Invalid actual rules/domains are authoring errors; unsupported proposals are not false.
 const a=compile(actual,values);let b;
 try{b=compile(proposed,a.domain)}catch(e){if(e instanceof TypeError)return Object.freeze({status:'unsupported'});throw e}
 for(let i=0;i<a.domain.length;i++)if(a.signature[i]!==b.signature[i])return Object.freeze({status:'different',counterexample:Object.freeze({input:a.domain[i],actual:a.signature[i]==='1',proposed:b.signature[i]==='1'})});
 return Object.freeze({status:'equivalent'});
}
export function compileChannels(rules,values){
 if(!Array.isArray(rules)||rules.length<1||rules.length>3)fail('One to three ordered response channels required');
 const d=domain(values),channels=Object.freeze(Array.from(rules,r=>compile(r,d)));
 return Object.freeze({domain:d,channels,response:n=>Object.freeze(channels.map(c=>c.response(n)))});
}
