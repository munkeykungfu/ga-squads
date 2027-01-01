// Practice v AI and Events pictures. No sign-in: both pages are open to everyone
const L=require('./lib.js');(async()=>{const {b,p}=await L.open();
await p.click('#mbtn');await p.click('#nav [data-t=prac]');await p.waitForSelector('[data-pr=start]');
await p.click('[data-pro=me][data-v="1"]');await p.click('[data-pro=lv][data-v=easy]');
await p.evaluate(()=>{const e=document.querySelector('.prsuq');scrollTo(0,e.getBoundingClientRect().top+scrollY-70)});await L.shot(p,'prac-1-setup');
await p.click('[data-pr=start]');await p.waitForTimeout(1500);
// play the AI's own plan for a few turns, answering any question with the first choice
const st=()=>p.evaluate(()=>{const e=document.querySelector('#prAct'),G=JSON.parse(localStorage['ga-prac']);return{over:G.s.over,q:!!G.q,mine:!!e.querySelector('[data-pr=end]')}});
const wait=async()=>{for(let i=0;i<400;i++){const s=await st();if(s.over||s.mine||s.q)return s;await p.waitForTimeout(150)}throw Error('stuck')};
const any=()=>p.evaluate(()=>{const e=document.querySelector('#prBd [data-prh]');if(e)e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return !!e});
const ck=s=>p.evaluate(s=>{const e=[...document.querySelectorAll('#prAct '+s)].find(x=>!x.disabled);if(e)e.click();return !!e},s);
const top=()=>p.evaluate(()=>{const e=document.querySelector('#prMp');scrollTo(0,e.getBoundingClientRect().top+scrollY-120)});
let turn=0;for(let k=0;k<200&&turn<4;k++){const s=await wait();if(s.over)break;
 if(s.q){if(!(await ck('[data-prv]'))&&!(await any()))await ck('[data-pr=skip]');await p.waitForTimeout(80);continue}
 if(++turn===2){await top();await L.shot(p,'prac-2-move')}
 if(turn===4){await ck('[data-pr=hint]');await p.waitForSelector('.prtip ol, .prtip p',{timeout:15000});await p.waitForTimeout(1500);await top();await L.shot(p,'prac-3-hint');break}
 await any();await p.waitForTimeout(150);for(let i=0;i<9&&(await st()).q;i++){if(!(await ck('[data-prv]')))await any()}
 if(!(await ck('[data-pr=end]'))){await ck('[data-prm^=\'["nrg\']');await p.waitForTimeout(150);await ck('[data-pr=end]')}await p.waitForTimeout(150)}
// Events
const A=(a,x='')=>p.click(`[data-a="${a}"]${x}`),ev=()=>p.evaluate(()=>S.ev[S.ev.length-1]);
const codes=await p.evaluate(()=>S.squads.filter(q=>q.u.length===3).map(q=>SH.encode(q).code));
await p.evaluate(()=>{scrollTo(0,0);navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('x','NotAllowedError'))});
await p.click('#mbtn');await p.click('#nav [data-t=ev]');await A('evnew');await p.fill('[name=evn]','January Cup');await p.click('#evf .go');
const N=['Taylor','Alex','Sam','Jordan','Casey','Morgan','Riley','Drew'];for(const n of N){await p.fill('[name=evan]',n);await p.click('#eva .go')}
for(const[i,n]of N.entries()){const id=(await ev()).p.find(x=>x.n===n).id;await A('evscan',`[data-i="${id}"]`);await A('evpaste');await p.fill('#evpc',codes[i%codes.length]);await A('evpok');await p.waitForTimeout(150);
 if(!(await p.$('[data-a=evreg]'))){console.log('squad not valid for',n);await p.evaluate(()=>lbx());continue}await A('evreg')}
await p.evaluate(()=>scrollTo(0,0));await L.shot(p,'events-1-players');
await A('evgot');await p.click('.cta[data-a="evgo1"]');await p.waitForTimeout(300);if(await p.locator('[data-a="evgo1"][data-v="1"]').count())await A('evgo1','[data-v="1"]');
await p.evaluate(()=>scrollTo(0,0));await L.shot(p,'events-2-round');
const V=[[24,17],[15,21],[19,12],[18,23]];for(let k=0;k<3;k++){for(let i=0;i<4;i++){const[x,y]=V[(i+k)%4];await A('evres',`[data-v="${i}"]`);await p.fill('#evva',''+(x+k));await p.fill('#evvb',''+y);await A('evsv');await p.waitForTimeout(100)}if(k<2)await p.click('.cta[data-a="evgo1"]')}
await A('evfin');await p.waitForTimeout(400);if(await p.locator('[data-a="evtie"]').count())await A('evtie');await p.evaluate(()=>scrollTo(0,0));await L.shot(p,'events-3-standings');
await b.close()})().catch(e=>{console.log(e);process.exit(1)});
