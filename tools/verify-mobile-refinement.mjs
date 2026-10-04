import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const results=[];
for(const [width,height] of [[1440,900],[390,844],[360,740],[844,390],[430,932]]) {
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:4173/');await p.waitForFunction(()=>!document.documentElement.classList.contains('intro-loading'));
 for(const lang of ['en','vi']) {
  await p.evaluate(lang=>MeaslesI18n.setLanguage(lang),lang); await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
  const data=await p.evaluate(()=>({boxes:Object.fromEntries(['.article-hero','#article-title','.hero-character','.hero-logos','.hero-foot'].map(s=>[s,document.querySelector(s).getBoundingClientRect().toJSON()])),overflow:document.documentElement.scrollWidth>innerWidth,animation:getComputedStyle(document.querySelector('#article-title em')).animationName}));
  assert.equal(data.overflow,false);assert.equal(data.animation,'none');
  if(width===1440&&lang==='en')assert.deepEqual(data.boxes,JSON.parse(fs.readFileSync('verification/desktop-before-mobile-refinement.json')));
  if(width!==1440) {
   const b=data.boxes;assert.ok(b['#article-title'].bottom<=b['.hero-character'].top);
   assert.ok(b['.hero-character'].bottom<=b['.hero-logos'].top);
   assert.ok(b['.hero-logos'].bottom<=b['.hero-foot'].top);
   assert.ok(b['.article-hero'].bottom<=height+1,JSON.stringify({width,height,lang,hero:b['.article-hero']}));
  }
  await p.screenshot({path:`verification/mobile-refinement-${width}-${lang}.png`});
  results.push({width,height,lang,geometry:true,reducedMotion:true});
 }
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.waitForTimeout(100);
 assert.equal(await p.locator('#article-title em').evaluate(e=>getComputedStyle(e).animationName),'focus-reflection');
 // Inspect the loading layout without changing its timeline or copying artwork.
 const centered=await p.evaluate(()=>{
  document.documentElement.classList.add('intro-loading');
  const rects=[...document.querySelectorAll('.intro-frame')].map(e=>e.getBoundingClientRect());
  const meter=document.querySelector('.intro-meter').getBoundingClientRect();
  const data={frames:rects.map(r=>[r.x+r.width/2,r.y+r.height/2]),meter:meter.x+meter.width/2};
  document.documentElement.classList.remove('intro-loading');return data;
 });
 assert.ok(Math.abs(centered.meter-width/2)<.01);
 if(width!==1440) for(const [x,y] of centered.frames){assert.ok(Math.abs(x-width/2)<.01);assert.equal(y,centered.frames[0][1]);}
 await p.close();
}
fs.writeFileSync('verification/mobile-refinement-results.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results));await browser.close();
