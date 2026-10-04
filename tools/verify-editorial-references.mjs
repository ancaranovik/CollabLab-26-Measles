import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
for(const [width,height] of [[1440,900],[390,844],[360,740],[844,390]]) {
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:4173/#study-intro');await p.waitForFunction(()=>window.__MEASLES_STORY__?.getState().initialized);
const integrity=await p.evaluate(({old,current})=>{const doc=new DOMParser().parseFromString(old,'text/html');const sel='strong, .percentage, .chart-number, .chart-row strong';return JSON.stringify([...doc.querySelectorAll(sel)].map(e=>e.textContent))===JSON.stringify([...new DOMParser().parseFromString(current,'text/html').querySelectorAll(sel)].map(e=>e.textContent));},{old:fs.readFileSync('verification/before-term-references.html','utf8'),current:fs.readFileSync('index.html','utf8')});assert.equal(integrity,true);
for(const lang of ['en','vi']) {
 await p.evaluate(lang=>MeaslesI18n.setLanguage(lang),lang);await p.waitForTimeout(350);
 const terms=await p.locator('.technical-term').evaluateAll(es=>es.map(e=>{const c=getComputedStyle(e);return {underline:c.textDecorationLine,image:c.backgroundImage,background:c.backgroundColor};}));assert.ok(terms.every(e=>e.underline==='underline'&&e.image.includes('be7bff')&&e.background==='rgba(0, 0, 0, 0)'));
 const captions=await p.locator('.annual-chart figcaption, .diagnosis-chart figcaption').allTextContents();assert.ok(captions.every(t=>lang==='en'?t.includes('web summary'):t.includes('web')));
 const first=p.locator('.intro-scene-2 [data-term="chi-square"]');await first.scrollIntoViewIfNeeded();await first.click();assert.equal(await p.locator('#editorial-term-note').isVisible(),true);await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.screenshot({path:`verification/terms-${width}-${lang}.png`});
}
assert.deepEqual(errors,[]);console.log('passed terms/captions',width);await p.close();
}await b.close();
