import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const url=pathToFileURL(resolve('workbench/index.html')).href;
test('PR02 instrument control lifecycle at each viewport',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const prefix='evidence/pr02/'+info.project.name+'-';
 const machine=page.locator('#machine'),input=page.locator('#sample'),run=page.locator('#run'),power=page.locator('#power'),reset=page.locator('#reset'),motion=page.locator('#motion');
 const phase=async s=>expect(machine).toHaveAttribute('data-state',s);
 const shot=async name=>{await page.evaluate(()=>scrollTo(0,0));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:prefix+name+'.png'})};
 await page.goto(url);await page.locator('.machine-art img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));await phase('idle');await shot('01-idle');
 for(const c of await page.locator('#sample,#run,#reset,#power,.switch').all()){const b=await c.boundingBox();expect(b.height).toBeGreaterThanOrEqual(44);expect(b.width).toBeGreaterThanOrEqual(44)}
 await input.fill('4.5');await input.press('Enter');await phase('invalid');await expect(page.locator('#diagnostic')).toHaveText('REGISTER INPUT INVALID');await expect(page.locator('#record-count')).toHaveText('0 recorded');await shot('02-invalid');
 await input.fill('005');await run.click();await phase('invalid');await expect(page.locator('#diagnostic')).toHaveText('CARTRIDGE NOT AVAILABLE');
 await input.fill('009');await input.press('Enter');await phase('processing');await run.click({force:true});await shot('03-processing');await phase('output');await expect(page.locator('#channels')).toHaveText('A OFFB ONC ON');await expect(page.locator('#record-count')).toHaveText('1 recorded');await shot('04-result');
 await page.locator('#notebook').screenshot({path:prefix+'07-log-detail.png'});
 await input.fill('9');await run.click();await expect(page.locator('#diagnostic')).toHaveText('EXISTING RECORD');await expect(page.locator('#record-count')).toHaveText('1 recorded');
 await input.fill('006');await run.click();await phase('processing');await power.click();await phase('off');await expect(input).toBeDisabled();await expect(page.locator('#record-count')).toHaveText('1 recorded');await shot('05-off');await page.waitForTimeout(1500);await expect(page.locator('#record-count')).toHaveText('1 recorded');
 await power.click();await phase('boot');await phase('idle');await input.fill('012');await run.click();await phase('processing');await motion.check();await phase('output');await expect(page.locator('#record-count')).toHaveText('2 recorded');await shot('06-reduced');
 await expect(page.locator('#sound')).not.toBeChecked();await reset.click();await expect(page.locator('#record-count')).toHaveText('0 recorded');
 await page.emulateMedia({reducedMotion:'reduce'});await motion.uncheck();await input.fill('004');if(info.project.use.hasTouch)await run.tap();else await run.click();await phase('output');await expect(page.locator('#record-count')).toHaveText('1 recorded');
 await page.locator('#sound').check();await page.locator('#sound').uncheck();await expect(page.locator('#sound')).not.toBeChecked();expect(errors).toEqual([]);
});
