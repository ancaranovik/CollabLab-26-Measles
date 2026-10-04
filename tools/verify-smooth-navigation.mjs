import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const results=[];
for(const [width,height] of [[1440,900],[390,844],[360,740],[844,390]]) {
 const p=await b.newPage({viewport:{width,height}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4173/#study-intro');await p.waitForFunction(()=>window.StoryScroll?.instance && window.__MEASLES_STORY__?.getState().initialized);
 await p.evaluate(()=>StoryScroll.instance.scrollTo(0,{immediate:true}));
 const sample=async selector=>p.evaluate(async selector=>{const data=[];document.querySelector(selector).click();const start=performance.now();await new Promise(resolve=>{function frame(now){data.push({t:now-start,y:scrollY});if(now-start<1900)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});return data;},selector);
 const arrow=await sample('.reading-cue');assert.ok(arrow.some(x=>x.y>5 && x.y<arrow.at(-1).y-5));assert.ok(arrow.every((x,i)=>i===0||x.y>=arrow[i-1].y-1));
 for(let n=1;n<=3;n++){await p.locator(`[data-quiz="${n}"] .quiz-option`).first().click();await p.waitForFunction(n=>document.querySelector(`[data-quiz="${n}"]`).dataset.completed==='true',n);}
 await p.evaluate(()=>StoryScroll.instance.scrollTo(0,{immediate:true}));
 const nav=await sample('.story-progress li:last-child button');assert.ok(nav.some(x=>x.y>10 && x.y<nav.at(-1).y-10));assert.ok(nav.every((x,i)=>i===0||x.y>=nav[i-1].y-1));
 const state=await p.evaluate(()=>({pin:ScrollTrigger.getById('measles-analysis').isActive,overflow:document.documentElement.scrollWidth>innerWidth,autoRaf:StoryScroll.instance.options.autoRaf,syncTouch:StoryScroll.instance.options.syncTouch,colors:[...document.querySelectorAll('.story-progress button')].map(e=>getComputedStyle(e.querySelector('.progress-mark')).backgroundColor),instance:!!StoryScroll.instance}));
 assert.equal(state.pin,true);assert.equal(state.overflow,false);assert.equal(state.autoRaf,false);assert.equal(state.syncTouch,false);assert.deepEqual(state.colors,['rgb(128, 197, 255)','rgb(241, 229, 0)','rgb(242, 107, 160)','rgb(190, 123, 255)','rgb(244, 158, 77)','rgb(179, 237, 73)']);
 await p.locator('.story-progress button').first().hover();assert.equal(await p.locator('.story-progress button').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
 await p.screenshot({path:`verification/navigation-${width}.png`});
 await p.evaluate(()=>{window.testLenis=StoryScroll.instance;window.testTicker=gsap.ticker._listeners.length;MeaslesI18n.setLanguage('vi');});await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>StoryScroll.instance===testLenis && gsap.ticker._listeners.length===testTicker),true);
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>StoryScroll.instance===null);assert.equal(await p.evaluate(()=>StoryScroll.instance),null);await p.locator('.story-progress button').first().click();assert.ok(await p.evaluate(()=>scrollY<2));
 await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForFunction(()=>!!StoryScroll.instance);assert.equal(await p.evaluate(()=>gsap.ticker._listeners.filter(fn=>fn.name==='tick').length===1),true);
 await p.mouse.move(width/2,height/2);await p.mouse.wheel(0,260);await p.waitForTimeout(650);const wheel=await p.evaluate(()=>scrollY);assert.ok(wheel>200 && wheel<300,String(wheel));await p.waitForTimeout(350);assert.ok(Math.abs(await p.evaluate(()=>scrollY)-wheel)<2);
 assert.deepEqual(errors,[]);results.push({width,height,state,arrow:{frames:arrow.length,end:arrow.at(-1)},nav:{frames:nav.length,end:nav.at(-1)},wheel});console.log('passed',width);await p.close();
}
const p=await b.newPage({viewport:{width:390,height:844}});await p.goto('http://127.0.0.1:4173/');assert.equal(await p.evaluate(()=>StoryScroll.instance),null);await p.waitForFunction(()=>!document.documentElement.classList.contains('intro-loading'));await p.waitForFunction(()=>!!StoryScroll.instance);assert.equal(await p.locator('#measles-story').evaluate(e=>e.inert),false);console.log('loader unlock passed');
fs.writeFileSync('verification/smooth-navigation-results.json',JSON.stringify(results,null,2));await b.close();
