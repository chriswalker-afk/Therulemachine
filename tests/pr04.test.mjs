import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createInvestigation} from '../game/session.mjs';
import {DOMAIN,OPTIONS,RULES,PUBLIC_FAMILY} from '../game/assignment.mjs';
import {compile,verify} from '../math/rules.mjs';
import {generate,follow,observations} from '../math/classification.mjs';
const machine=seed=>generate({values:DOMAIN,rules:RULES,seed});
const equivalent=(m,o)=>verify(m.rule,o.rule,DOMAIN).status==='equivalent';
const correct=m=>OPTIONS.find(o=>equivalent(m,o)).id;
const seeds=Array.from({length:128},(_,i)=>i);
const evenSeed=seeds.find(seed=>equivalent(machine(seed),OPTIONS[0]));
function rig(seed=evenSeed,{instant=true,nextSeed=seed+1}={}){
 let id=0,index=0,reduce=instant;const callbacks=new Map(),changes=[];
 const control=createInvestigation({seedSource:()=>index++===0?seed:nextSeed,reduced:()=>reduce,clock:{set:fn=>{callbacks.set(++id,fn);return id},clear:i=>callbacks.delete(i)},onChange:(s,a)=>changes.push({s,a})});
 const send=(type,params={})=>control.dispatch({type,...params});
 const probe=n=>{send('edit',{text:String(n)});send('run');return control.snapshot()};
 return {control,send,probe,callbacks,changes,instant:()=>{reduce=true;control.motionChanged()},snap:()=>control.snapshot()};
}
function ambiguousPath(m){
 const c=compile(m.rule,DOMAIN);
 function walk(rows,start){
  if(rows.length===m.budget)return observations(m,rows).status==='underdetermined'?rows:null;
  for(let i=start;i<DOMAIN.length;i++){
   const n=DOMAIN[i],next=[...rows,{input:n,response:c.response(n)}];
   if(observations(m,next).status==='underdetermined'){const found=walk(next,i+1);if(found)return found}
  }
  return null;
 }
 return walk([],0);
}
test('first assignment declares seven semantic rules, complete domain and equivalent wordings',()=>{
 const m=machine(0);assert.deepEqual(DOMAIN,Array.from({length:30},(_,i)=>i+1));
 assert.equal(m.classes.length,7);assert.equal(PUBLIC_FAMILY.length,7);assert.equal(OPTIONS.length,10);
 assert.equal(verify(OPTIONS[0].rule,OPTIONS[1].rule,DOMAIN).status,'equivalent');
 assert.equal(verify(OPTIONS[0].rule,OPTIONS[2].rule,DOMAIN).status,'equivalent');
 assert.equal(m.budget,m.worstDepth);assert.ok(m.budget>=3);
});
test('initial public snapshot is identical for all hidden targets and has no secret fields',()=>{
 const expected=rig(0).snap();
 for(const seed of seeds){assert.deepEqual(rig(seed).snap(),expected)}
 assert.deepEqual(Object.keys(expected).sort(),['assignment','phase','draft','notice','records','response','budget','used','reserved','remaining','candidateCount','evidenceStatus','hypothesisId','certified','stranded','contradiction'].sort());
 assert.equal(expected.response,null);assert.equal(expected.candidateCount,7);
});
test('pending response is hidden and generic processing is identical across different targets',()=>{
 const a=rig(0,{instant:false}),ma=machine(0),ca=compile(ma.rule,DOMAIN);
 const seed=seeds.find(i=>machine(i).targetId!==ma.targetId),mb=machine(seed),cb=compile(mb.rule,DOMAIN);
 const n=DOMAIN.find(n=>ca.response(n)!==cb.response(n)),b=rig(seed,{instant:false});
 a.probe(n);b.probe(n);assert.deepEqual(a.snap(),b.snap());assert.equal(a.snap().response,null);
 assert.equal(a.snap().reserved,1);assert.equal(a.snap().used,0);
 [...a.callbacks.values()][0]();[...b.callbacks.values()][0]();assert.notEqual(a.snap().response,b.snap().response);
});
test('all supported equivalent guesses remain inconclusive without evidence',()=>{
 for(const seed of seeds){const r=rig(seed),m=machine(seed);r.send('choose',{id:correct(m)});r.send('certify');assert.equal(r.snap().notice,'inconclusive');assert.equal(r.snap().certified,false);assert.equal(r.snap().remaining,m.budget);assert.equal(r.snap().contradiction,null)}
});
test('wrong guess before evidence has same diagnostic as correct guess',()=>{
 const r=rig();r.send('choose',{id:'even'});r.send('certify');const a=r.snap();r.send('choose',{id:'odd'});r.send('certify');const b=r.snap();
 assert.equal(a.notice,b.notice);assert.equal(b.notice,'inconclusive');assert.equal(a.remaining,b.remaining);assert.deepEqual(a.records,b.records);
});
test('malformed and out-of-domain inputs spend no credit',()=>{
 const r=rig(),initial=r.snap().budget;
 for(const input of ['','4.5',' 4','-1','abc','0004','０４','0','31','999']){
  r.probe(input);assert.equal(r.snap().used,0);assert.equal(r.snap().remaining,initial);assert.equal(r.snap().response,null);assert.equal(r.snap().records.length,0);
 }
});
test('normalized duplicate inputs replay one record with no new charge',()=>{
 const r=rig();r.probe('004');const a=r.snap();r.probe('4');assert.equal(r.snap().notice,'repeat');assert.deepEqual(r.snap().records,a.records);assert.equal(r.snap().remaining,a.remaining);assert.equal(r.snap().response,a.response);
});
test('in-flight reservation, repeated submission and power cancellation are atomic',()=>{
 const r=rig(evenSeed,{instant:false}),b=r.snap().budget;r.probe(4);
 assert.equal(r.snap().remaining,b-1);assert.equal(r.snap().reserved,1);assert.equal(r.send('run'),false);assert.equal(r.send('certify'),false);assert.equal(r.send('edit',{text:'9'}),false);
 const stale=[...r.callbacks.values()][0];r.send('power');assert.equal(r.snap().phase,'off');assert.equal(r.snap().remaining,b);assert.equal(r.snap().reserved,0);stale();assert.equal(r.snap().used,0);
 r.send('power');assert.equal(r.snap().phase,'boot');r.instant();assert.equal(r.snap().phase,'idle');r.probe(4);assert.equal(r.snap().used,1);stale();assert.equal(r.snap().used,1);
});
test('completed records survive power cycles and cannot be reset by player',()=>{
 const r=rig();r.probe(4);const records=r.snap().records;const left=r.snap().remaining;
 assert.equal(r.send('reset'),false);assert.equal(r.send('new'),false);r.send('power');assert.equal(r.snap().phase,'off');r.send('power');assert.equal(r.snap().phase,'idle');assert.deepEqual(r.snap().records,records);assert.equal(r.snap().remaining,left);
});
test('counterexamples refer only to recorded observations and spend nothing',()=>{
 const r=rig(),m=machine(evenSeed);const n=DOMAIN.find(n=>compile(m.rule,DOMAIN).response(n)!==compile(OPTIONS.find(o=>o.id==='odd').rule,DOMAIN).response(n));
 r.probe(n);const before=r.snap();r.send('choose',{id:'odd'});r.send('certify');const s=r.snap();
 assert.equal(s.notice,'contradicted');assert.equal(s.contradiction.input,n);assert.equal(s.contradiction.actual,before.records[0].response);assert.equal(s.contradiction.proposed,!s.contradiction.actual);assert.deepEqual(s.records,before.records);assert.equal(s.remaining,before.remaining);
});
test('invalid hypothesis actions and synthetic completion cannot bypass public policy',()=>{
 const r=rig(evenSeed,{instant:false});assert.equal(r.send('choose',{id:'hidden-rule'}),false);r.send('certify');assert.equal(r.snap().notice,'form');r.probe(4);
 assert.equal(r.send('complete',{token:1}),false);assert.equal(r.send('booted',{token:1}),false);assert.equal(r.snap().used,0);assert.equal(r.snap().reserved,1);
});
test('all 128 seeded investigations are playable by the verified witness',()=>{
 const targets=new Set();for(const seed of seeds){const r=rig(seed),m=machine(seed);targets.add(m.targetId);const path=follow(m);
  for(const row of path.rows){r.probe(row.input);const s=r.snap();assert.equal(s.response,row.response);assert.equal(s.reserved,0);assert.equal(s.remaining+s.used,s.budget);assert.ok(s.candidateCount>=1)}
  const identified=r.snap();assert.equal(identified.evidenceStatus,'identified');assert.equal(identified.candidateCount,1);
  for(const o of OPTIONS.filter(o=>!equivalent(m,o))){r.send('choose',{id:o.id});r.send('certify');assert.equal(r.snap().notice,'contradicted');assert.ok(identified.records.some(row=>row.input===r.snap().contradiction.input))}
  r.send('choose',{id:correct(m)});r.send('certify');assert.equal(r.snap().certified,true);assert.deepEqual(r.snap().records,identified.records);assert.equal(r.snap().remaining,identified.remaining);
 }assert.equal(targets.size,7);
});
test('each equivalent offered wording independently certifies the same identified rule',()=>{
 for(const seed of seeds.filter((s,i)=>i<16)){const m=machine(seed);
  for(const o of OPTIONS.filter(o=>equivalent(m,o))){const r=rig(seed);for(const row of follow(m).rows)r.probe(row.input);r.send('choose',{id:o.id});r.send('certify');assert.equal(r.snap().notice,'certified')}
 }
});
test('exhausted ambiguous evidence cannot buy additional observations or certify by guessing',()=>{
 const seed=seeds.find(s=>ambiguousPath(machine(s))),m=machine(seed),path=ambiguousPath(m),r=rig(seed);
 assert.ok(path);for(const row of path)r.probe(row.input);const exhausted=r.snap();assert.equal(exhausted.remaining,0);assert.equal(exhausted.stranded,true);assert.ok(exhausted.candidateCount>1);
 const unused=DOMAIN.find(n=>!path.some(row=>row.input===n));r.probe(unused);assert.equal(r.snap().notice,'exhausted');assert.deepEqual(r.snap().records,exhausted.records);assert.equal(r.snap().response,null);
 r.send('choose',{id:correct(m)});r.send('certify');assert.equal(r.snap().notice,'exhausted');assert.equal(r.snap().certified,false);
 r.probe(path[0].input);assert.equal(r.snap().notice,'repeat');assert.equal(r.snap().remaining,0);assert.equal(r.send('new'),true);assert.equal(r.snap().assignment,2);assert.equal(r.snap().used,0);assert.equal(r.snap().candidateCount,7);
});
test('certified state locks mutations; fresh assignment clears evidence and selection',()=>{
 const r=rig(),m=machine(evenSeed);for(const row of follow(m).rows)r.probe(row.input);r.send('choose',{id:'multiple2'});r.send('certify');assert.equal(r.snap().certified,true);const accepted=r.snap();
 for(const [type,params] of [['run',{}],['power',{}],['certify',{}],['edit',{text:'9'}],['choose',{id:'odd'}]])assert.equal(r.send(type,params),false);
 assert.deepEqual(r.snap(),accepted);r.send('new');assert.equal(r.snap().assignment,2);assert.equal(r.snap().hypothesisId,'');assert.equal(r.snap().certified,false);assert.equal(r.snap().records.length,0);assert.equal(r.snap().remaining,r.snap().budget);
});
test('public snapshots and evidence cannot mutate the session',()=>{
 const r=rig();r.probe(4);const s=r.snap();assert.ok(Object.isFrozen(s));assert.ok(Object.isFrozen(s.records));assert.ok(Object.isFrozen(s.records[0]));assert.throws(()=>{s.records[0].response=!s.records[0].response});assert.deepEqual(s,r.snap());
});

import {startServer} from '../scripts/serve-game.mjs';
test('local server redirects to the canonical game entry and serves browser modules',async()=>{const server=await startServer();try{const r=await fetch(server.url,{redirect:'manual'});assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/game/index.html');const page=await fetch(server.url);assert.equal(page.status,200);assert.ok(page.url.endsWith('/game/index.html'));for(const path of ['game/game.mjs','game/session.mjs','math/classification.mjs','workbench/sound.js','review/assets/chassis.svg'])assert.equal((await fetch(server.url+path)).status,200);assert.equal((await fetch(server.url+'package.json')).status,404)}finally{await server.close()}});
