// Independent PR04 integration audit: no imports from the assignment or mathematical engine.
import assert from 'node:assert/strict';
import {createInvestigation} from '../game/session.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
const D=Array.from({length:30},(_,i)=>i+1);
const independent=[['even',n=>n%2===0],['odd',n=>n%2!==0],['multiple3',n=>n%3===0],['multiple4',n=>n%4===0],['multiple5',n=>n%5===0],['prime',n=>n>1&&Array.from({length:n-2},(_,i)=>i+2).every(d=>n%d!==0)],['square',n=>[1,4,9,16,25].includes(n)]].map(([id,p])=>({id,p,bits:D.map(n=>p(n)?'1':'0').join('')})).sort((a,b)=>a.bits<b.bits?-1:a.bits>b.bits?1:0);
const equivalentIds={even:['even','multiple2','notOdd'],odd:['odd','notEven'],multiple3:['multiple3'],multiple4:['multiple4'],multiple5:['multiple5'],prime:['prime'],square:['square']};
const seedClass=s=>{let x=BigInt(s);x=((x^(x>>16n))*0x7feb352dn)&0xffffffffn;x=((x^(x>>15n))*0x846ca68bn)&0xffffffffn;return independent[Number((x^(x>>16n))%7n)]};
const seedFor=new Map();for(let s=0;s<128;s++)if(!seedFor.has(seedClass(s).id))seedFor.set(seedClass(s).id,s);assert.equal(seedFor.size,7);
function fresh(seed){return createInvestigation({seedSource:()=>seed,reduced:()=>true,clock:{set(){throw Error('unexpected timer')},clear(){}}})}
function probe(g,n){assert.equal(g.dispatch({type:'edit',text:String(n)}),true);g.dispatch({type:'run'});return g.snapshot()}
function candidates(rows){return independent.filter(c=>rows.every(r=>c.p(r.input)===r.response))}
let oneProbes=0,triples=0,terminalIdentified=0,terminalStranded=0,blockedProbes=0,certifications=0,earlyGuesses=0;
for(const c of independent){const seed=seedFor.get(c.id);for(const n of D){const g=fresh(seed),s=probe(g,n);assert.equal(s.response,c.p(n));assert.equal(s.candidateCount,candidates(s.records).length);assert.equal(s.used,1);assert.equal(s.remaining,2);oneProbes++}
for(let i=0;i<28;i++)for(let j=i+1;j<29;j++)for(let k=j+1;k<30;k++){
 const g=fresh(seed),ns=[D[i],D[j],D[k]];
 for(const n of ns){const s=probe(g,n);assert.equal(s.response,c.p(n));assert.equal(s.candidateCount,candidates(s.records).length);assert.equal(s.used+s.remaining,3)}
 let s=g.snapshot();assert.equal(s.remaining,0);assert.equal(s.used,3);const possible=candidates(s.records);assert.equal(s.stranded,possible.length!==1);triples++;
 const unused=D.find(n=>!ns.includes(n));const blocked=probe(g,unused);assert.equal(blocked.notice,'exhausted');assert.equal(blocked.response,null);assert.deepEqual(blocked.records,s.records);blockedProbes++;
 const repeat=probe(g,ns[0]);assert.equal(repeat.notice,'repeat');assert.deepEqual(repeat.records,s.records);assert.equal(repeat.remaining,0);
 const alias=equivalentIds[c.id].at(-1);g.dispatch({type:'choose',id:alias});g.dispatch({type:'certify'});s=g.snapshot();
 if(possible.length===1){assert.equal(s.certified,true);assert.equal(s.notice,'certified');terminalIdentified++;certifications++}else{assert.equal(s.certified,false);assert.equal(s.notice,'exhausted');terminalStranded++}
 assert.deepEqual(s.records,repeat.records);assert.equal(s.remaining,0);
}}
for(let seed=0;seed<128;seed++){
 const g=fresh(seed);for(const ids of Object.values(equivalentIds))for(const id of ids){g.dispatch({type:'choose',id});g.dispatch({type:'certify'});assert.equal(g.snapshot().notice,'inconclusive');assert.equal(g.snapshot().remaining,3);assert.equal(g.snapshot().records.length,0);earlyGuesses++}
}
const result={verified:true,oneProbes,triples,terminalIdentified,terminalStranded,blockedProbes,certifications,earlyGuesses,classes:independent.length,method:'Independent predicate functions, BigInt seed selection, exhaustive unordered triples over 1..30; real session controller, immediate motion mode.'};
assert.deepEqual([oneProbes,triples,terminalIdentified,terminalStranded,blockedProbes,certifications,earlyGuesses],[210,28420,10390,18030,28420,10390,1280]);
mkdirSync('math-evidence',{recursive:true});writeFileSync('math-evidence/pr04-playability.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
