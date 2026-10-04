import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const results=[];
for(const engine of ['webkit','chromium']) {
const b=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{headless:true}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try {
for(const [width,height] of [[390,844],[430,932],[360,740],[844,390],[1440,900]]) {
const mobile=width!==1440;
const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:4173/#study-intro');await p.waitForFunction(()=>window.__MEASLES_STORY__?.getState().initialized);
for(let n=1;n<=3;n++){await p.locator(`[data-quiz="${n}"] .quiz-option`).first().click();await p.waitForFunction(n=>document.querySelector(`[data-quiz="${n}"]`).dataset.completed==='true',n);}
await p.waitForTimeout(550);
await p.evaluate(()=>{window.pinBefore=ScrollTrigger.getById('measles-analysis');window.refreshes=0;ScrollTrigger.addEventListener('refreshInit',()=>refreshes++);window.geometry={height:document.documentElement.scrollHeight,start:pinBefore.start,end:pinBefore.end,count:ScrollTrigger.getAll().length};});
// Repeated reversal across pin entry, its interior, and release.
for(const portion of [-.001,.001,.25,.22,.28,.18,.5,.48,.55,.45,.8,.78,.82,.75,.999,1.001,.995]) {
 await p.evaluate(v=>{const t=pinBefore;StoryScroll.instance.scrollTo(t.start+(t.end-t.start)*v,{immediate:true});ScrollTrigger.update();},portion);await p.waitForTimeout(45);
}
await p.waitForTimeout(400);
const stable=await p.evaluate(()=>({samePin:pinBefore===ScrollTrigger.getById('measles-analysis'),refreshes,heightDelta:document.documentElement.scrollHeight-geometry.height,startDelta:pinBefore.start-geometry.start,endDelta:pinBefore.end-geometry.end,countDelta:ScrollTrigger.getAll().length-geometry.count,tickers:gsap.ticker._listeners.filter(f=>f.name==='tick').length,overflow:document.documentElement.scrollWidth>innerWidth}));
assert.equal(stable.samePin,true);assert.equal(stable.refreshes,0);assert.equal(stable.heightDelta,0);assert.equal(stable.startDelta,0);assert.equal(stable.endDelta,0);assert.equal(stable.countDelta,0);assert.equal(stable.tickers,1);assert.equal(stable.overflow,false);
if(mobile){
// Replay browser-chrome innerHeight changes without changing the stable svh layout.
await p.evaluate(async()=>{window.heightDescriptor=Object.getOwnPropertyDescriptor(window,'innerHeight');const original=innerHeight;Object.defineProperty(window,'innerHeight',{configurable:true,value:original-60});window.dispatchEvent(new Event('resize'));await new Promise(r=>setTimeout(r,300));Object.defineProperty(window,'innerHeight',{configurable:true,value:original});window.dispatchEvent(new Event('resize'));});await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>refreshes),0);await p.evaluate(()=>{if(heightDescriptor)Object.defineProperty(window,'innerHeight',heightDescriptor);else delete window.innerHeight;});
}
// Interrupt a programmatic journey before touchmove and ensure no old destination returns.
await p.evaluate(()=>{StoryScroll.instance.scrollTo(0,{immediate:true});StoryScroll.to(10000);});await p.waitForTimeout(140);
const interrupted=await p.evaluate(()=>{const e=new Event('touchstart');window.dispatchEvent(e);return scrollY;});await p.waitForTimeout(350);assert.ok(Math.abs(await p.evaluate(()=>scrollY)-interrupted)<=1);
await p.evaluate(()=>{const e=new Event('touchend');Object.defineProperty(e,'touches',{value:[]});window.dispatchEvent(e);});
// Hold touch during a genuine width change. Rebuild only after release.
await p.evaluate(()=>window.dispatchEvent(new Event('touchstart')));await p.setViewportSize({width:width+20,height});await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>pinBefore===ScrollTrigger.getById('measles-analysis')),true);
await p.evaluate(()=>{const e=new Event('touchend');Object.defineProperty(e,'touches',{value:[]});window.dispatchEvent(e);});await p.waitForFunction(()=>pinBefore!==ScrollTrigger.getById('measles-analysis'));
await p.setViewportSize({width:height,height:width});await p.waitForTimeout(750);assert.equal(await p.evaluate(()=>ScrollTrigger.getAll().filter(t=>t.vars.id==='measles-analysis').length),1);
await p.evaluate(()=>MeaslesI18n.setLanguage('vi'));await p.waitForTimeout(450);assert.equal(await p.evaluate(()=>ScrollTrigger.getAll().filter(t=>t.vars.id==='late-story-continuity').length),1);assert.deepEqual(errors,[]);
results.push({engine,width,height,stable,chromeResizeIgnored:mobile,touchInterrupted:true,realResizeDeferred:true});console.log('passed',engine,width);await p.close();
}
}finally{await b.close();}
}
fs.writeFileSync('verification/safari-stability-results.json',JSON.stringify(results,null,2));
