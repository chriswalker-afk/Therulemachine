import {test,expect} from '@playwright/test';
import {startServer} from '../scripts/serve-game.mjs';
import {DOMAIN,OPTIONS,RULES} from '../game/assignment.mjs';
import {generate,follow,observations} from '../math/classification.mjs';
import {compile,verify} from '../math/rules.mjs';
const machine=seed=>generate({values:DOMAIN,rules:RULES,seed});
const even=Array.from({length:128},(_,i)=>i).find(seed=>verify(machine(seed).rule,OPTIONS[0].rule,DOMAIN).status==='equivalent');
const m=machine(even),path=follow(m).rows;
let server;
test.beforeAll(async()=>{server=await startServer()});
test.afterAll(async()=>{await server?.close()});
async function prepare(page,seed=even){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(seed=>{Object.defineProperty(crypto,'getRandomValues',{value:a=>{a[0]=seed;return a}})},seed);
 const failures=[];page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))failures.push(r.status()+' '+r.url())});
 await page.goto(server.url);await expect(page).toHaveURL(/\/game\/index\.html$/);expect(failures).toEqual([]);expect(errors).toEqual([]);await expect(page.locator('#allowance')).toContainText('available');
 await page.locator('.machine-art img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 return errors;
}
const phase=(page,s)=>expect(page.locator('#machine')).toHaveAttribute('data-state',s);
const count=(page,n)=>expect(page.locator('#record-count')).toHaveText(n+' recorded');
const allowance=(page,n,b=m.budget)=>expect(page.locator('#allowance')).toHaveText(n+' / '+b+' available');
const shot=async(page,prefix,name,focus=null)=>{if(focus)await page.locator(focus).scrollIntoViewIfNeeded();else await page.evaluate(()=>scrollTo(0,0));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:prefix+name+'.png'})};
const run=async(page,n,touch=false)=>{await page.locator('#sample').fill(String(n));if(touch)await page.locator('#run').tap();else await page.locator('#sample').press('Enter')};
test('PR04 complete investigation, alternate certification and new assignment',async({page},info)=>{
 test.setTimeout(60000);const errors=await prepare(page),prefix='evidence/pr04/'+info.project.name+'-';
 await phase(page,'idle');await allowance(page,m.budget);await expect(page.locator('.domain-plate')).toContainText('1–30');const budgetBox=await page.locator('#allowance').boundingBox();expect(budgetBox.y+budgetBox.height).toBeLessThanOrEqual(info.project.use.viewport.height);await count(page,0);await expect(page.locator('#candidate-count')).toHaveText('7 possible rules');await expect(page.locator('#reset')).toBeDisabled();await shot(page,prefix,'01-assignment');
 for(const c of await page.locator('#sample,#run,#reset,#power,.switch,#hypothesis,#certify,.family-sheet summary').all()){const b=await c.boundingBox();expect(b.height).toBeGreaterThanOrEqual(44);expect(b.width).toBeGreaterThanOrEqual(44)}
 await page.locator('#hypothesis').selectOption('multiple2');await page.locator('#certify').click();await expect(page.locator('#diagnostic')).toHaveText('CONSISTENT WITH OBSERVED DATA');await expect(page.locator('#evidence-note')).toContainText('CONSISTENT WITH OBSERVED DATA');await allowance(page,m.budget);await shot(page,prefix,'02-inconclusive','#diagnostic');
 await run(page,'4.5');await phase(page,'invalid');await expect(page.locator('#diagnostic')).toHaveText('REGISTER INPUT INVALID');await expect(page.locator('#service-status')).toContainText('Invalid entry');await allowance(page,m.budget);await count(page,0);await shot(page,prefix,'03-invalid');
 await run(page,path[0].input);await phase(page,'processing');await expect(page.locator('#channels b').first()).toHaveText('—');await expect(page.locator('#allowance')).toContainText('1 reserved');await count(page,0);await shot(page,prefix,'04-processing');
 await phase(page,'output');await count(page,1);await allowance(page,m.budget-1);await expect(page.locator('#channels b').first()).toHaveText(path[0].response?'ON':'OFF');await shot(page,prefix,'05-evidence');
 await page.locator('#motion').check();await run(page,path[0].input);await expect(page.locator('#diagnostic')).toHaveText('EXISTING RECORD');await count(page,1);await allowance(page,m.budget-1);
 const wrong=OPTIONS.find(o=>compile(o.rule,DOMAIN).response(path[0].input)!==path[0].response);
 await page.locator('#hypothesis').selectOption(wrong.id);await page.locator('#certify').click();await expect(page.locator('#diagnostic')).toHaveText('COUNTEREXAMPLE ON FILE');await expect(page.locator('#diagnostic-detail')).toContainText('Tape '+String(path[0].input).padStart(3,'0'));await count(page,1);await allowance(page,m.budget-1);await shot(page,prefix,'06-counterexample','#diagnostic');
 for(const row of path.slice(1)){await run(page,row.input,Boolean(info.project.use.hasTouch));await phase(page,'output');await expect(page.locator('#channels b').first()).toHaveText(row.response?'ON':'OFF')}
 await expect(page.locator('#candidate-count')).toHaveText('1 possible rule');await count(page,path.length);
 await page.locator('#hypothesis').selectOption('multiple2');await page.locator('#certify').click();await expect(page.locator('#diagnostic')).toHaveText('OPERATING PRINCIPLE CERTIFIED');await expect(page.locator('#stamp')).toContainText('CERTIFIED');await expect(page.locator('#principle-status')).toHaveText('Operating principle certified');await expect(page.locator('#evidence-note')).toContainText('OPERATING PRINCIPLE CERTIFIED');await expect(page.locator('#sample')).toBeDisabled();await expect(page.locator('#reset')).toBeEnabled();await allowance(page,m.budget-path.length);
 await shot(page,prefix,'07-certified');await shot(page,prefix,'08-certificate','#diagnostic');await page.locator('#notebook').screenshot({path:prefix+'09-log-detail.png'});
 expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length,location.search,location.hash])).toEqual([0,0,'','']);
 await page.locator('#reset').click();await count(page,0);await allowance(page,m.budget);await expect(page.locator('#assignment-no')).toHaveText('Assignment 002');await expect(page.locator('#hypothesis')).toHaveValue('');await expect(page.locator('#reset')).toBeDisabled();await shot(page,prefix,'10-fresh');
 expect(errors).toEqual([]);
});
function ambiguous(m){
 const c=compile(m.rule,DOMAIN);
 function walk(rows,start){if(rows.length===m.budget)return observations(m,rows).status==='underdetermined'?rows:null;
  for(let i=start;i<DOMAIN.length;i++){const n=DOMAIN[i],next=[...rows,{input:n,response:c.response(n)}];if(observations(m,next).status==='underdetermined'){const x=walk(next,i+1);if(x)return x}}return null}
 return walk([],0);
}
test('PR04 exhausted budget and interrupted test preserve evidence',async({page},info)=>{
 test.setTimeout(60000);const seed=Array.from({length:128},(_,i)=>i).find(i=>ambiguous(machine(i))),target=machine(seed),rows=ambiguous(target),prefix='evidence/pr04/'+info.project.name+'-';const errors=await prepare(page,seed);
 await run(page,rows[0].input);await phase(page,'processing');await page.locator('#power').click();await phase(page,'off');await count(page,0);await allowance(page,target.budget,target.budget);await shot(page,prefix,'11-power-off');await page.waitForTimeout(1500);await count(page,0);
 await page.locator('#power').click();await phase(page,'boot');await phase(page,'idle');
 await page.emulateMedia({reducedMotion:'reduce'});for(const row of rows){await run(page,row.input);await phase(page,'output')}
 await allowance(page,0,target.budget);await expect(page.locator('#reset')).toBeEnabled();await expect(page.locator('#stamp')).toContainText('INCONCLUSIVE');
 const unused=DOMAIN.find(n=>!rows.some(row=>row.input===n));await run(page,unused);await expect(page.locator('#diagnostic')).toHaveText('EXPERIMENT ALLOWANCE EXHAUSTED');await count(page,target.budget);await shot(page,prefix,'12-exhausted');await shot(page,prefix,'13-exhausted-diagnostic','#diagnostic');
 await page.locator('#hypothesis').selectOption(OPTIONS.find(o=>verify(target.rule,o.rule,DOMAIN).status==='equivalent').id);await page.locator('#certify').click();await expect(page.locator('#diagnostic')).toHaveText('EXPERIMENT ALLOWANCE EXHAUSTED');await count(page,target.budget);
 await page.locator('#reset').click();await count(page,0);await allowance(page,target.budget,target.budget);expect(errors).toEqual([]);
});
