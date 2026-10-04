import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser = await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const url='http://127.0.0.1:4173/';
const results=[];
for(const [width,height] of [[1440,900],[390,844],[360,740],[844,390]]) {
 console.log('viewport',width);
 const page=await browser.newPage({viewport:{width,height}});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url); console.log('loaded');
 await page.waitForFunction(()=>gsap.globalTimeline.getChildren().some(t=>t.labels?.['hero-content']));
 await page.evaluate(()=>{window.testIntro=gsap.globalTimeline.getChildren().find(t=>t.labels?.['hero-content']);testIntro.pause(0);});
 for(const [name,time] of [['left',.4],['center',1.26],['right',2.12],['hold',2.5],['complete',2.79],['character',3.46],['white',3.62],['expanded',4.47],['content',5.455]]) {
  await page.evaluate(t=>{testIntro.seek(t, false); },time);
  await page.waitForTimeout(100);
  await page.screenshot({path:`verification/loader-${width}-${name}.png`});
  const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,background:getComputedStyle(document.documentElement,'::before').backgroundColor,character:getComputedStyle(document.querySelector('.hero-character')).opacity}));
  assert.equal(state.overflow,false,`${width} ${name} overflow`);
  if(name==='hold') assert.equal(await page.locator('.intro-percent').textContent(),'99%');
  if(name==='complete') {
   assert.equal(await page.locator('.intro-percent').textContent(),'100%');
   assert.ok(await page.locator('.intro-percent').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).a>1.15));
  }
  if(name==='white') {
   const margins=await page.evaluate(()=>{
    const b=document.querySelector('.hero-character img').getBoundingClientRect();
    const n=getComputedStyle(document.querySelector('.intro-white')).clipPath.match(/[\d.]+/g).map(Number);
    return {x:n[0]-b.width/2,y:n[1]-b.height/2,cx:n[2]-b.left-b.width/2,cy:n[3]-b.top-b.height/2};
   });
   assert.ok(Math.abs(margins.x-margins.y)<.01 && Math.abs(margins.cx)<.01 && Math.abs(margins.cy)<.01,JSON.stringify(margins));
  }
  if(name==='character') assert.equal(state.character,'1');
 }
 const rect=await page.locator('.hero-character').boundingBox();
 const navRect=await page.locator('.story-progress').boundingBox();
 assert.ok(Math.abs(navRect.y) < 0.01);
 await page.evaluate(()=>{testIntro.play();});
 await page.waitForFunction(()=>!document.documentElement.classList.contains('intro-loading'));
 assert.deepEqual(await page.locator('.hero-character').boundingBox(),rect);
 assert.ok(Math.abs((await page.locator('.story-progress').boundingBox()).y - navRect.y) < 0.01);
 assert.equal(await page.locator('#measles-story').evaluate(el=>el.inert),false);
 await page.evaluate(()=>MeaslesI18n.setLanguage('vi'));
 assert.equal(await page.locator('html').getAttribute('lang'),'vi');
 await page.evaluate(()=>MeaslesI18n.setLanguage('en'));
 for(let quiz=1;quiz<=3;quiz++) {
  await page.locator(`[data-quiz="${quiz}"] .quiz-option`).first().click();
  await page.waitForFunction(n=>document.querySelector(`[data-quiz="${n}"]`).dataset.completed==='true',quiz);
 }
 assert.deepEqual(errors,[]);
 results.push({width,height,geometryStable:true,quizAndLanguage:true,errors});
 await page.close();
}
for(const mode of ['reduced','no-js','no-gsap','no-loader','broken-frame']) {
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:mode==='reduced'?'reduce':'no-preference',javaScriptEnabled:mode!=='no-js'});
 if(mode==='no-gsap') await page.route('**/gsap.min.js',route=>route.abort());
 if(mode==='no-loader') await page.route('**/loader.js*',route=>route.abort());
 if(mode==='broken-frame') await page.route('**/loading-frame-2.webp',route=>route.abort());
 await page.goto(url); console.log('loaded');
 await page.waitForFunction(()=>!document.documentElement.classList.contains('intro-loading'),null,{timeout:16000});
 assert.equal(await page.locator('#measles-story').evaluate(el=>el.inert),false);
 assert.equal(await page.locator('.hero-character').evaluate(el=>getComputedStyle(el).opacity),'1');
 results.push({mode,unblocked:true}); await page.close();
}
fs.writeFileSync('verification/loader-results.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
await browser.close();


