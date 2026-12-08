import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNotebook,evidenceRows,compareEvidence,NOTE_LIMIT} from '../game/notebook-model.mjs';
import {createInvestigation} from '../game/session.mjs';
import {DOMAIN,RULES,OPTIONS} from '../game/assignment.mjs';
import {generate,follow,observations} from '../math/classification.mjs';
import {compile,verify} from '../math/rules.mjs';
const machine=seed=>generate({values:DOMAIN,rules:RULES,seed});
const seeds=Array.from({length:128},(_,i)=>i);
const evenSeed=seeds.find(seed=>verify(machine(seed).rule,OPTIONS[0].rule,DOMAIN).status==='equivalent');
function rig(seed=evenSeed,instant=true){
 const notebook=createNotebook(),callbacks=new Map();let i=0,reduced=instant;
 const session=createInvestigation({seedSource:()=>seed,clock:{set:fn=>{callbacks.set(++i,fn);return i},clear:id=>callbacks.delete(id)},reduced:()=>reduced,onChange:(s,a)=>notebook.observe(s,a)});
 notebook.observe(session.snapshot());
 const send=(type,fields={})=>session.dispatch({type,...fields});
 const probe=n=>{send('edit',{text:String(n)});send('run')};
 const submit=id=>{send('choose',{id});send('certify')};
 return {notebook,session,callbacks,send,probe,submit,file:()=>notebook.file(notebook.current()),instant:()=>{reduced=true;session.motionChanged()}};
}
test('notebook starts with no secret, predictions, or hidden answer',()=>{
 const expected=rig(0).file();
 for(const seed of seeds)assert.deepEqual(rig(seed).file(),expected);
 assert.deepEqual(Object.keys(expected).sort(),['assignment','budget','records','attempts','selection','candidateCount','outcome','certifiedWording','notes'].sort());
 assert.equal(expected.certifiedWording,'');assert.equal(expected.candidateCount,7);
});
test('completed tests append original sequence and before/after candidate counts',()=>{
 const r=rig(),m=machine(evenSeed),path=follow(m).rows;
 for(const [i,row] of path.entries()){r.probe(row.input);const file=r.file(),tape=file.records.at(-1);assert.deepEqual(tape,{sequence:i+1,input:row.input,response:row.response,candidatesBefore:observations(m,path.slice(0,i)).candidateIds.length,candidatesAfter:observations(m,path.slice(0,i+1)).candidateIds.length});assert.equal(file.records.length,i+1)}
});
test('pending, cancelled, duplicate and invalid tests never create notebook tapes',()=>{
 const r=rig(evenSeed,false),initial=r.file();r.probe(4);assert.equal(r.file(),initial);const stale=[...r.callbacks.values()][0];r.send('power');stale();assert.equal(r.file(),initial);r.send('power');r.instant();r.probe('4.5');r.probe(31);assert.equal(r.file(),initial);r.probe(4);const one=r.file();assert.equal(one.records.length,1);r.probe('004');assert.equal(r.file(),one);
});
test('pure views sort and filter without altering sequence or game allowance',()=>{
 const r=rig();for(const n of [10,3,4])r.probe(n);const file=r.file(),before=r.session.snapshot();
 assert.deepEqual(evidenceRows(file).map(t=>t.input),[10,3,4]);
 assert.deepEqual(evidenceRows(file,{order:'input-asc'}).map(t=>t.input),[3,4,10]);
 assert.deepEqual(evidenceRows(file,{order:'input-desc'}).map(t=>t.input),[10,4,3]);
 assert.deepEqual(evidenceRows(file,{order:'response'}).map(t=>t.input),[10,4,3]);
 assert.deepEqual(evidenceRows(file,{filter:'on'}).map(t=>t.sequence),[1,3]);
 assert.deepEqual(evidenceRows(file,{filter:'off'}).map(t=>t.sequence),[2]);
 assert.equal(r.file(),file);assert.deepEqual(r.session.snapshot(),before);
 assert.throws(()=>evidenceRows(file,{order:'unknown'}));assert.throws(()=>evidenceRows(file,{filter:'unknown'}));
});
test('comparison only uses distinct observed tapes and never predicts untested input',()=>{
 const r=rig();r.probe(4);assert.equal(compareEvidence(r.file(),4,6),null);r.probe(9);const result=compareEvidence(r.file(),4,9);assert.equal(result.left.response,true);assert.equal(result.right.response,false);assert.equal(result.sameResponse,false);assert.equal(result.inputDifference,5);assert.equal(compareEvidence(r.file(),4,4),null);assert.ok(Object.isFrozen(result));
});
test('selection alone is not a filed hypothesis; blank submission not filed',()=>{
 const r=rig();r.send('certify');assert.equal(r.file().attempts.length,0);r.send('choose',{id:'odd'});assert.equal(r.file().selection,'odd');assert.equal(r.file().attempts.length,0);r.send('certify');assert.equal(r.file().attempts[0].outcome,'inconclusive');assert.equal(r.file().attempts[0].evidenceCount,0);
});
test('historical contradictions are observed and survive subsequent edits and power cycles',()=>{
 const r=rig();r.probe(4);r.submit('odd');const first=r.file().attempts[0];
 assert.deepEqual(first.contradiction,{input:4,actual:true,proposed:false});assert.equal(first.outcome,'contradicted');r.send('choose',{id:'even'});r.send('power');r.send('power');assert.deepEqual(r.file().attempts,[first]);r.probe(9);assert.deepEqual(r.file().attempts,[first]);assert.equal(first.evidenceCount,1);
});
test('identical submissions against the same evidence are not duplicated',()=>{
 const r=rig();r.submit('odd');r.submit('odd');assert.equal(r.file().attempts.length,1);
 r.probe(4);r.submit('odd');r.submit('odd');assert.equal(r.file().attempts.length,2);
 r.probe(9);r.submit('odd');assert.equal(r.file().attempts.length,3);assert.deepEqual(r.file().attempts.map(a=>a.evidenceCount),[0,1,2]);
});
test('every seed can file the actual equivalent player wording only after certification',()=>{
 for(const seed of seeds){const r=rig(seed),m=machine(seed),o=OPTIONS.filter(o=>verify(m.rule,o.rule,DOMAIN).status==='equivalent').at(-1);r.submit(o.id);assert.equal(r.file().certifiedWording,'');for(const row of follow(m).rows)r.probe(row.input);assert.equal(r.file().certifiedWording,'');r.submit(o.id);assert.equal(r.file().outcome,'certified');assert.equal(r.file().certifiedWording,o.id);assert.equal(r.file().attempts.at(-1).outcome,'certified')}
});
test('new assignment archives certified file without resetting it or copying notes',()=>{
 const r=rig(),m=machine(evenSeed);for(const row of follow(m).rows)r.probe(row.input);r.submit('multiple2');r.notebook.setNote(1,'Even and multiples of two are equivalent.');const archived=r.file();assert.equal(r.send('new'),true);assert.equal(r.notebook.current(),2);assert.equal(r.notebook.file(1),archived);assert.equal(r.file().notes,'');assert.equal(r.file().records.length,0);assert.equal(r.file().certifiedWording,'');r.probe(4);assert.equal(r.notebook.file(1),archived);assert.equal(r.notebook.files().length,2);
});
test('exhausted ambiguous archive does not reveal a hidden rule',()=>{
 const m=machine(evenSeed),c=compile(m.rule,DOMAIN);let path;
 outer:for(let a=1;a<=28;a++)for(let b=a+1;b<=29;b++)for(let d=b+1;d<=30;d++){const rows=[a,b,d].map(input=>({input,response:c.response(input)}));if(observations(m,rows).status==='underdetermined'){path=rows;break outer}}
 assert.ok(path);const r=rig();for(const row of path)r.probe(row.input);assert.equal(r.file().outcome,'inconclusive');r.submit('even');assert.equal(r.file().certifiedWording,'');assert.equal(r.file().attempts.at(-1).outcome,'exhausted');r.send('new');assert.equal(r.notebook.file(1).outcome,'inconclusive');assert.equal(r.notebook.file(1).certifiedWording,'');assert.equal(r.file().records.length,0);
});
test('notes are per-file, bounded, literal, and do not affect gameplay',()=>{
 const r=rig(),before=r.session.snapshot(),text='<script>alert(1)</script> & mathematical notes';
 assert.equal(r.notebook.setNote(1,text),true);assert.equal(r.file().notes,text);assert.equal(r.notebook.setNote(1,'x'.repeat(NOTE_LIMIT+1)),false);assert.equal(r.notebook.setNote(99,'missing'),false);assert.equal(r.notebook.setNote(1,null),false);assert.equal(r.file().notes,text);assert.deepEqual(r.session.snapshot(),before);
});
test('model rejects fabricated, rewritten and uncompleted evidence',()=>{
 const r=rig(),s=r.session.snapshot();assert.throws(()=>r.notebook.observe({...s,records:[{input:4,response:true}],used:1},'run'));assert.throws(()=>r.notebook.observe({...s,candidateCount:1},'edit'));r.probe(4);const one=r.session.snapshot();
 assert.throws(()=>r.notebook.observe({...one,records:[{input:4,response:false}]},'complete'));
 assert.throws(()=>r.notebook.observe({...one,notice:'contradicted',hypothesisId:'odd',contradiction:{input:9,actual:false,proposed:true}},'certify'));
 assert.equal(r.file().records.length,1);assert.equal(r.file().attempts.length,0);
});
test('tapes, submitted history and archive snapshots are immutable',()=>{
 const r=rig();r.probe(4);r.submit('odd');const f=r.file();for(const x of [f,f.records,f.records[0],f.attempts,f.attempts[0],f.attempts[0].contradiction,r.notebook.files()])assert.ok(Object.isFrozen(x));assert.throws(()=>{f.records[0].input=999});assert.throws(()=>{f.attempts[0].contradiction.input=999});
});
