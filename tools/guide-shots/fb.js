// Report a bug journey. Firestore is out of reach here, so window.GArep is stubbed with made-up reports.
const L=require('../readme-shots/lib.js');
(async()=>{const {b,p}=await L.open();const W=t=>p.waitForTimeout(t||400);const shot=n=>L.shot(p,'g-'+n);const top=()=>p.evaluate(()=>scrollTo(0,0));
const stub=()=>p.evaluate(()=>{Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'});
 const now=Date.now(),D=864e5;
 const old=[{id:'Q7MDP2KX9HC4RTWV8NBA',k:'bug',ttl:'Squad PDF cuts off the 9th tactics card',t:now-14*D,day:'2026-11-28',n:1,st:'fixed',reply:'Thanks! Fixed in the latest version. Update the app to get it.'},
  {id:'L4ZRX8M2PQ7DKW3HTN6C',k:'idea',ttl:'Show win rate for each unit',t:now-9*D,day:'2026-12-03',n:0,st:'planned',reply:''}];
 localStorage.setItem('ga-reps',JSON.stringify(old));
 window.GArep={send:()=>new Promise(r=>setTimeout(r,300)),get:id=>Promise.resolve((JSON.parse(localStorage.getItem('ga-reps'))||[]).find(x=>x.id===id)||null),
  set:()=>Promise.resolve(),pics:()=>Promise.resolve(window.__pics||[]),
  inbox:()=>Promise.resolve([
   {id:(JSON.parse(localStorage.getItem('ga-reps'))||[{}])[0].id,k:'bug',st:'new',page:'Stats',what:'On Stats, Alex shows 3 won, 3 lost twice and the win rate looks wrong.',expect:'Each game counted once.',contact:'Discord: casey_gm',n:1,t:now-36e5,info:{v:'57',ua:navigator.userAgent,inst:true,th:'light',scr:'412x860'}},
   {id:'H6TNC9WQ2RXK4PLM8DVB',k:'idea',st:'new',area:'Stats',title:'Show win rate for each scenario',often:'most',n:0,t:now-5*36e5,info:{v:'57',ua:navigator.userAgent}},
   {id:'R7TT4MZK9QWC2HXN3PDL',k:'bug',st:'seen',page:'Log game',what:'Score tracker buttons overlap on a small phone',n:1,t:now-D,info:{v:'56',ua:'Mozilla/5.0 (Linux; Android 13) Chrome/141.0 Mobile'}},
   {id:'Q7MDP2KX9HC4RTWV8NBA',k:'bug',st:'fixed',page:'Squads',what:'Squad PDF cuts off the 9th tactics card',reply:'Thanks! Fixed in the latest version.',n:1,t:now-14*D,info:{v:'54',ua:navigator.userAgent}}])};});
await stub();
await p.evaluate(()=>go('stats'));await W();await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await W();await shot('fb-1-footer');
await p.click('#mbtn');await W();await p.evaluate(()=>{const e=[...document.querySelectorAll('#nav [data-t=fb]')][0];e&&e.scrollIntoView({block:'center'})});await W();await shot('fb-2-menu');await p.keyboard.press('Escape');await W();
await p.click('.fbfoot [data-fbk=bug]');await W(500);
await p.fill('#fbwhat','On Stats, Alex shows 3 won, 3 lost twice and the win rate looks wrong.');await p.fill('#fbexp','Each game counted once.');await top();await shot('fb-3-form');
await p.setInputFiles('input[data-fb=file]',__dirname+'/../readme-shots/out/stats-2-one-player.png');await W(1500);
await p.evaluate(()=>document.querySelector('.fbup').scrollIntoView({block:'start'}));await p.evaluate(()=>scrollBy(0,-60));await shot('fb-4-pics');
await p.fill('#fbcon','Discord: casey_gm');await p.evaluate(()=>document.querySelector('[data-a=fbsend]').scrollIntoView({block:'end'}));await p.evaluate(()=>scrollBy(0,60));await shot('fb-5-send');
await p.click('[data-a=fbsend]');await W(900);await top();await shot('fb-6-sent');
await p.click('#app [data-t=fbm]');await W(800);await top();await shot('fb-7-mine');
await p.click('#mbtn');await W();await p.click('#nav [data-t=fb][data-fbk=idea]');await W(500);
await p.fill('#fbttl','Show win rate for each scenario');await p.fill('#fbwhat','So we can see which maps favour Zeon.');await p.click('[data-a=fbarea][data-v=Stats]');await p.click('[data-a=fboft][data-v=most]');await W();await top();await shot('fb-8-idea');
const pic='data:image/jpeg;base64,'+require('fs').readFileSync(process.env.PIC||__dirname+'/../readme-shots/pic.jpg').toString('base64');await p.evaluate(x=>{window.__pics=[x]},pic);
await p.evaluate(()=>{FB.auth(true)});await W(500);await p.evaluate(()=>go('fbi'));await W(700);await top();await shot('fb-9-inbox');
await p.click('[data-a=fbopen] >> nth=0');await W(800);await top();await shot('fb-10-inbox-open');
await b.close()})();
