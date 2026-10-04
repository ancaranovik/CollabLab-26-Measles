import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const results=[];
for(const [width,height] of [[1440,900],[390,844],[360,740],[844,390]]) {
 const p=await browser.newPage({viewport:{width,height}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4173/#study-intro');await p.waitForFunction(()=>window.__MEASLES_STORY__?.getState().initialized);await p.evaluate(()=>document.fonts.ready);
 for(let n=1;n<=3;n++){await p.locator(`[data-quiz="${n}"] .quiz-option`).first().click();await p.waitForFunction(n=>document.querySelector(`[data-quiz="${n}"]`).dataset.completed==='true',n);}
 const samples=[];
 for(const key of ['annual','diagnosis']) {
  for(let i=0;i<3;i++) {await p.evaluate(key=>{const e=document.querySelector(`[data-late-view="${key}"] .story-band-inner`);scrollBy(0,e.getBoundingClientRect().top-innerHeight*.55);ScrollTrigger.update();},key);await p.waitForTimeout(400);}
  const sample=await p.evaluate(key=>({key,textTop:document.querySelector(`[data-late-view="${key}"] .story-band-inner`).getBoundingClientRect().top/innerHeight,fills:[...document.querySelectorAll(`.late-visuals .${key}-chart .chart-track i, .late-visuals .${key}-chart .diagnosis-track i`)].map(e=>+gsap.getProperty(e,'scaleX')),pin:ScrollTrigger.getById('measles-analysis').isActive,overflow:document.documentElement.scrollWidth>innerWidth}),key);
  if(width!==1440)assert.ok(sample.fills.every(v=>v>=.9),JSON.stringify(sample));assert.ok(sample.pin);assert.equal(sample.overflow,false);samples.push(sample);
  await p.screenshot({path:`verification/timing-${width}-${key}.png`});
 }
 for(const key of ['limits','closing']) {
  await p.evaluate(key=>{const e=document.querySelector(`[data-late-view="${key}"] .story-band`);scrollBy(0,e.getBoundingClientRect().top-innerHeight*.35);ScrollTrigger.update();},key);await p.waitForTimeout(400);
  const gutter=await p.locator(`[data-late-view="${key}"] .story-band`).evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:innerWidth-r.right}});assert.ok(Math.abs(gutter.left-gutter.right)<1,JSON.stringify(gutter));samples.push({key,gutter});
  await p.screenshot({path:`verification/gutters-${width}-${key}.png`});
 }
 assert.deepEqual(errors,[]);results.push({width,height,samples});console.log(JSON.stringify(results.at(-1)));await p.close();
}
fs.writeFileSync('verification/late-spacing-timing-results.json',JSON.stringify(results,null,2));await browser.close();
