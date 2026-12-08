import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
test('foundation interaction and viewport evidence',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(resolve('tests/fixture.html')).href);
 await expect(page.getByRole('heading',{name:'PR00 acceptance fixture'})).toBeVisible();
 await page.keyboard.press('Tab');
 await expect(page.getByRole('button')).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.locator('output')).toHaveText('Verified');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
 await page.screenshot({path:'evidence/'+info.project.name+'.png'});
});
