const L=require('./lib.js');(async()=>{const {b,p}=await L.open();
const f=(k,v)=>p.fill(`[data-f="${k}"]`,v);const step=i=>p.click(`[data-a=cwstep] >> nth=${i}`);
await p.evaluate(()=>go("cw"));await L.shot(p,'cw-1-start');
await p.click('text=New unit card');await p.waitForTimeout(400);
await p.fill('input[placeholder^="For example: Zaku Vanguard"]','GM Striker');await p.fill('input[placeholder^="For example: MS-06V"]','RGM-79ST');await p.waitForTimeout(300);
await L.shot(p,'cw-2-basics');
await step(1);await p.waitForTimeout(300);await f('hp','11');await f('vp','6');await f('tl','2');await f('sig','Spearhead Pilot');
for(const t of ['Earth Federation','Mass Produced']){await p.fill('#cwtr',t);await p.click('[data-a=cwtra]');await p.waitForTimeout(150)}
await p.waitForTimeout(300);await L.shot(p,'cw-3-stats');
await step(2);await p.waitForTimeout(300);await f('w.0.n','Beam Spray Gun');await f('w.0.tl','1');await f('w.0.rng','3');await f('w.0.str','4');
await f('w.0.e','[After Attack Roll] Push 1 the target.');await f('w.0.c','[Damage +2].');
await p.click('[data-a=cwadd]');await p.waitForTimeout(300);
await f('w.1.n','Beam Saber');await f('w.1.tl','1');await f('w.1.rng','1');await f('w.1.str','5');await p.check('[data-a=cwsp][data-f="w.1"]');await p.waitForTimeout(300);
const keys=await p.$$eval('[data-hx]',a=>a.map(e=>e.getAttribute('data-hx')));console.log(keys.join(' '));for(const k of ['0,-2','0,-4','-1,-3','1,-3']){await p.click(`[data-hx="${k}"]`,{force:true});await p.waitForTimeout(150)}
await f('w.1.e','Attack every unit in the marked hexes.');
await p.waitForTimeout(300);await p.evaluate(()=>{const e=document.querySelector('[data-a=cwsp][data-f="w.1"]');e.scrollIntoView({block:'center'})});await L.shot(p,'cw-4-weapons');
await step(3);await p.waitForTimeout(300);await f('a.0.n','Hold the Line');await p.click('[data-a=cwset]:has-text("Response")');await p.click('[data-a=cwsetn]:has-text("1")');
await f('a.0.e','When an allied unit within [Range 2] is attacked, it gains [Shield +1].');
await p.waitForTimeout(300);await p.evaluate(()=>scrollTo(0,0));await L.shot(p,'cw-5-abilities');
await step(4);await p.waitForTimeout(300);
await p.setInputFiles('input[type=file][data-a=cwfile] >> nth=0',__dirname+'/pic.jpg');await p.waitForTimeout(1200);
await L.shot(p,'cw-6-adjust');
if(await p.isVisible('[data-a=cwadjok]')){await p.click('[data-a=cwadjok]');await p.waitForTimeout(800)}
await p.evaluate(()=>scrollTo(0,0));await L.shot(p,'cw-7-look');
await p.click('[data-a=cwsave] >> nth=-1');await p.waitForTimeout(800);await L.shot(p,'cw-8-saved');
await p.click('[data-a=cwback]');await p.waitForTimeout(500);await L.shot(p,'cw-9-list');
await b.close()})();
