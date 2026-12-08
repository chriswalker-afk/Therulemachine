import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const url=pathToFileURL(resolve('review/index.html')).href;
const atlas=pathToFileURL(resolve('review/atlas.html')).href;
test('PR01 five animation states, review controls and original screenshots',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const out='evidence/pr01/'+info.project.name+'-';
 const shot=async name=>{await expect(page.locator('h1')).toBeVisible();await page.evaluate(()=>scrollTo(0,0));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:out+name+'.png'});};
 await page.goto(url);await page.locator('.machine-art img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 await expect(page.locator('#machine')).toHaveAttribute('data-state','idle');await shot('01-idle');
 const controls=page.locator('#sample,#run,#reset,#power,.switch');for(const c of await controls.all()){const b=await c.boundingBox();expect(b.height).toBeGreaterThanOrEqual(44);expect(b.width).toBeGreaterThanOrEqual(44)}
 await page.locator('#sample').selectOption('9');await expect(page.locator('#machine')).toHaveAttribute('data-state','input');await shot('02-input');
 await page.locator('#run').focus();await expect(page.locator('#run')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('#machine')).toHaveAttribute('data-state','processing');await page.keyboard.press('Enter');await shot('03-processing');
 await expect(page.locator('#machine')).toHaveAttribute('data-state','output');await expect(page.locator('#record-count')).toHaveText('1 recorded');await expect(page.locator('#channels')).toHaveText('A OFFB ONC ON');await shot('04-result');
 await page.locator('#notebook').screenshot({path:out+'06-log-detail.png'});
 await page.locator('#run').click();await expect(page.locator('#diagnostic')).toHaveText('EXISTING RECORD');await expect(page.locator('#record-count')).toHaveText('1 recorded');
 await page.locator('#sample').selectOption('6');await page.locator('#run').click();await page.locator('#reset').click();await page.waitForTimeout(1550);await expect(page.locator('#record-count')).toHaveText('0 recorded');
 await page.locator('#power').click();await expect(page.locator('#machine')).toHaveAttribute('data-state','boot');await expect(page.locator('#machine')).toHaveAttribute('data-state','idle');
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#sample').selectOption('4');await page.locator('#run').click();await expect(page.locator('#machine')).toHaveAttribute('data-state','output');await expect(page.locator('#record-count')).toHaveText('1 recorded');await page.locator('#motion').check();await page.evaluate(()=>scrollTo(0,0));await shot('05-reduced-motion');
 await expect(page.locator('#sound')).not.toBeChecked();
 if(info.project.use.hasTouch){await page.locator('#reset').tap();await page.locator('#sample').selectOption('12');await page.locator('#run').tap();await expect(page.locator('#record-count')).toHaveText('1 recorded');}
 expect(errors).toEqual([]);
 await page.goto(atlas);await page.locator('.hero-asset img').evaluate(i=>i.decode());await expect(page.getByRole('heading',{name:'Parts catalogue.'})).toBeVisible();await shot('07-catalogue');await page.locator('.hero-asset img').screenshot({path:out+'08-machine-1x.png'});
 const context=await page.context().browser().newContext({viewport:info.project.use.viewport,deviceScaleFactor:3,reducedMotion:'reduce'});const zoom=await context.newPage();await zoom.goto(atlas);await zoom.locator('.hero-asset img').evaluate(i=>i.decode());await zoom.locator('.hero-asset img').screenshot({path:out+'09-machine-3x.png',scale:'device'});await context.close();
});