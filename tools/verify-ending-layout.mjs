import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const results=[];
for(const [width,height] of [[1440,900],[390,844],[360,740],[844,390]]) {
 const p=await b.newPage({viewport:{width,height}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:4173/#study-intro');await p.waitForFunction(()=>window.__MEASLES_STORY__?.getState().initialized);
 for(let n=1;n<=3;n++){await p.locator(`[data-quiz="${n}"] .quiz-option`).first().click();await p.waitForFunction(n=>document.querySelector(`[data-quiz="${n}"]`).dataset.completed==='true',n);}
 assert.equal(await p.locator('.story-divider').count(),0);
 const sections=[];
 for(const key of ['limits','closing']) {
 await p.evaluate(key=>{const e=document.querySelector(`[data-late-view="${key}"]`);scrollTo(0,e.getBoundingClientRect().top+scrollY);ScrollTrigger.update();},key);await p.waitForTimeout(500);
 const r=await p.evaluate(key=>{const e=document.querySelector(`[data-late-view="${key}"]`),r=e.getBoundingClientRect(),c=e.querySelector('.story-band-inner').getBoundingClientRect();return {key,left:r.left,right:r.right,background:getComputedStyle(e).backgroundColor,contentLeft:c.left,contentRight:innerWidth-c.right,overflow:document.documentElement.scrollWidth>innerWidth};},key);
 assert.equal(r.left,0);assert.equal(r.right,width);assert.equal(r.background,'rgb(255, 255, 255)');assert.ok(r.contentLeft>=24 && Math.abs(r.contentLeft-r.contentRight)<1);assert.equal(r.overflow,false);sections.push(r);
 await p.screenshot({path:`verification/ending-${width}-${key}.png`});
 }
 await p.evaluate(()=>{const e=document.querySelector('#text-equivalent');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*.8);ScrollTrigger.update();});await p.waitForTimeout(500);
 const ending=await p.evaluate(()=>{const last=document.querySelector('[data-late-view="closing"] .story-band-inner').getBoundingClientRect(),summary=document.querySelector('#text-equivalent summary').getBoundingClientRect();return {gap:summary.top-last.bottom,pinned:ScrollTrigger.getById('measles-analysis').isActive,overflow:document.documentElement.scrollWidth>innerWidth};});assert.ok(ending.gap>=0 && ending.gap<120,JSON.stringify(ending));assert.equal(ending.pinned,false);assert.equal(ending.overflow,false);
 await p.screenshot({path:`verification/ending-${width}-transition.png`});
 for(const key of ['diagnosis','annual']){await p.evaluate(key=>{const e=document.querySelector(`[data-late-view="${key}"]`);scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight+e.offsetHeight*.72);ScrollTrigger.update();},key);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>ScrollTrigger.getById('measles-analysis').isActive),true);assert.equal(await p.locator(`.late-visuals .${key}-chart`).evaluate(e=>+getComputedStyle(e).opacity),1);}
 await p.evaluate(()=>MeaslesI18n.setLanguage('vi'));await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>ScrollTrigger.getAll().filter(t=>t.vars.id==='late-story-continuity').length),1);assert.deepEqual(errors,[]);results.push({width,height,sections,ending});console.log(JSON.stringify(results.at(-1)));await p.close();
}fs.writeFileSync('verification/ending-layout-results.json',JSON.stringify(results,null,2));await b.close();
