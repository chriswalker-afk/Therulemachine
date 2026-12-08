import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const docs=['DESIGN','DESIGN-PRINCIPLES','MATHEMATICAL-SPEC','ART-DIRECTION','ROADMAP','ACCEPTANCE','HANDOVER','PR01'];
for(const name of docs) test('document '+name,()=>assert.ok(readFileSync('docs/'+name+'.md','utf8').length>100));
test('24 brief sections',()=>assert.deepEqual([...readFileSync('docs/DESIGN.md','utf8').matchAll(/^## (\d+)\./gm)].map(m=>+m[1]),Array.from({length:24},(_,i)=>i+1)));
test('agent instructions exist',()=>assert.ok(existsSync('AGENTS.md')));
test('PR01 is plan only',()=>assert.match(readFileSync('docs/PR01.md','utf8'),/PLAN ONLY/));
