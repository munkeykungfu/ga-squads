// Screens for the custom scenario journey (scenario-journey.js). Serve app/ on 8123 first, then:
// node scenario.js && JF=$PWD/scenario-journey.js node board.js <out folder> light
const L=require('../readme-shots/lib.js');
(async()=>{const {b,p}=await L.open();const W=t=>p.waitForTimeout(t||500);
const top=s=>p.evaluate(s=>{const e=document.querySelector(s);scrollTo(0,e.getBoundingClientRect().top+scrollY-76)},s);
// open the editor at a step with only the pieces placed up to that step
const at=async(step,lv,tk)=>{await p.evaluate(([lv,tk])=>{const c=JSON.parse(JSON.stringify(SM.EX));const m=c.map;delete c.map;if(!lv)m.g=m.g.replace(/./g,'0');m.t=[...m.t].map(x=>tk.includes(x)?x:'0').join('');c.id='guide';localStorage.setItem('ga-sndraft',JSON.stringify({c,p:m,step:0,sym:'turn',isNew:true}));},[lv,tk]);
 await p.reload();await W(900);await p.evaluate(()=>go('cw'));await p.click('[data-a=cwseg][data-v=s]');await p.click('[data-sn=draft]');await W();await p.click('.cw-steps [data-v="'+step+'"]');await W(300)};
const s=n=>L.shot(p,'jsn-'+n,{wait:300});
await p.evaluate(()=>go('cw'));await p.click('[data-a=cwseg][data-v=s]');await s('01-start');
await at(0,0,'rb');await top('#snfr');await s('02-board');
await at(1,1,'rb');await p.click('[data-sn=tool][data-v="1"]');await top('#snfr');await s('03-ground');
await at(3,1,'rbRB');await top('#snfr');await p.evaluate(()=>scrollBy(0,130));await s('04-garrisons');
await at(4,1,'rbRB12345');await top('#snfr');await s('05-objectives');
await at(5,1,'rbRB12345UEXI');await top('#snfr');await s('06-extras');
await p.click('[data-m3=on],[data-sn=v3]');await p.waitForFunction(()=>/Drag to spin/.test((document.querySelector('.m3i')||{}).textContent),null,{timeout:30000});await W(1500);await s('07-3d');
await at(6,1,'rbRB12345UEXI');await L.shot(p,'sn-details');await p.evaluate(()=>{const e=[...document.querySelectorAll('.sn-ed .card,.sn-ed fieldset,.sn-ed section')].find(x=>/^\s*Scoring/.test(x.textContent));scrollTo(0,e.getBoundingClientRect().top+scrollY-76)});await s('08-details');
await p.click('.cw-steps [data-v="7"]');await p.evaluate(()=>scrollTo(0,380));await s('09-check');
await p.click('[data-sn=save]');await W(900);await p.evaluate(()=>scrollTo(0,0));await L.shot(p,'sn-saved');
await p.click('[data-sn=pdf]');await p.waitForFunction(()=>/Ready/.test(document.querySelector('#cwxs').textContent),null,{timeout:30000});await s('10-pdf');
await p.click('[data-a=lbx]');await p.click('[data-sn=share]');await W(600);await s('12-share');await p.click('[data-a=lbx]');
await p.evaluate(()=>go('log'));await p.selectOption('#gf [name=s]','Operation Broken Relay');await W(300);await p.evaluate(()=>{const e=document.querySelector('#gf [name=s]');scrollTo(0,e.getBoundingClientRect().top+scrollY-150)});await s('11-log');
await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
