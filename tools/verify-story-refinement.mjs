import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const results=[];
for(const [width,height,motion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[360,740,'no-preference'],[844,390,'no-preference'],[430,932,'no-preference'],[390,844,'reduce']]) {
 const p=await browser.newPage({viewport:{width,height},reducedMotion:motion});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4173/#study-intro');await p.waitForFunction(()=>window.__MEASLES_STORY__?.getState().initialized);await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);
 const hero=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect().toJSON();return {title:r('#article-title'),character:r('.hero-character'),logos:r('.hero-logos'),cue:r('.reading-cue'),hero:r('.article-hero'),overflow:document.documentElement.scrollWidth>innerWidth};});
 assert.equal(hero.overflow,false);if(width!==1440)assert.ok(height-hero.cue.bottom<=35 && hero.cue.bottom<=height,JSON.stringify(hero));
 await p.screenshot({path:`verification/refined-hero-${width}-${motion}.png`});
 const integrity=await p.evaluate(before=>{const old=new DOMParser().parseFromString(before,'text/html');const now=[...document.querySelectorAll('p,h2')].map(e=>e.textContent.trim());return [...old.querySelectorAll('p,h2')].filter(e=>e.textContent.trim() && !e.closest('noscript')).filter(e=>!now.includes(e.textContent.trim())).map(e=>e.textContent.trim());},fs.readFileSync('verification/before-continuity.html','utf8'));
 assert.deepEqual(integrity,[],'Original narrative copy retained');
 assert.equal(await p.locator('.story-divider').evaluate(e=>e.hidden),true);
 for(let n=1;n<=3;n++){await p.locator(`[data-quiz="${n}"] .quiz-option`).first().click();await p.waitForFunction(n=>document.querySelector(`[data-quiz="${n}"]`).dataset.completed==='true',n);}
 assert.equal(await p.locator('.story-divider').evaluate(e=>e.hidden),false);
 assert.equal(await p.locator('.late-visuals .editorial-chart').count(),2);
 const samples=[];
 for(const key of ['annual','diagnosis','limits','closing','diagnosis','annual']) {
  await p.evaluate(key=>{const step=document.querySelector(`[data-late-view="${key}"]`);scrollTo(0,step.getBoundingClientRect().top+scrollY-innerHeight+step.offsetHeight*.72);ScrollTrigger.update();},key);
  await p.waitForTimeout(550);
  samples.push(await p.evaluate(()=>({state:document.querySelector('#stage').dataset.state,view:document.querySelector('#stage').dataset.lateScene,annual:+getComputedStyle(document.querySelector('.late-visuals .annual-chart')).opacity,diagnosis:+getComputedStyle(document.querySelector('.late-visuals .diagnosis-chart')).opacity,pin:ScrollTrigger.getById('measles-analysis').isActive,overflow:document.documentElement.scrollWidth>innerWidth})));
  assert.equal(samples.at(-1).pin,true);assert.equal(samples.at(-1).overflow,false);
  if(key==='annual')assert.equal(samples.at(-1).annual,1);
  if(key==='diagnosis')assert.equal(samples.at(-1).diagnosis,1);
  await p.screenshot({path:`verification/late-${width}-${key}-${motion}.png`});
 }
 for(const lang of ['vi','en']){
  await p.evaluate(lang=>MeaslesI18n.setLanguage(lang),lang);await p.waitForTimeout(300);
  assert.equal(await p.locator('.late-visuals .editorial-chart').count(),2);
  assert.equal(await p.evaluate(()=>ScrollTrigger.getAll().filter(t=>t.vars.id==='late-story-continuity').length),1);
 }
 await p.evaluate(()=>{const e=document.querySelector('.story-divider');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*.6);ScrollTrigger.update();});await p.waitForTimeout(350);
 const end=await p.evaluate(()=>{const last=document.querySelector('[data-late-view="closing"]'),wave=document.querySelector('.story-divider'),text=document.querySelector('#text-equivalent');return {ordered:last.getBoundingClientRect().bottom<=wave.getBoundingClientRect().top && wave.getBoundingClientRect().bottom<=text.getBoundingClientRect().top,pinned:ScrollTrigger.getById('measles-analysis').isActive};});
 assert.equal(end.ordered,true,JSON.stringify(end));assert.equal(end.pinned,false);
 await p.screenshot({path:`verification/story-end-${width}-${motion}.png`});
 assert.deepEqual(errors,[]);results.push({width,height,motion,hero,samples,end,errors});console.log('passed',width,motion);await p.close();
}
fs.writeFileSync('verification/story-refinement-results.json',JSON.stringify(results,null,2));await browser.close();
