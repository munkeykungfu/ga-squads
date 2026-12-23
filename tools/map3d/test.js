// Browser tests for the 3D maps. Serve app/ on port 8123, then: node tools/map3d/test.js main|maps|idle|sw|nogl (pictures go to $OUT)
const {chromium}=require('playwright'),S=require('../readme-shots/seed.js'),O=(process.env.OUT||require('os').tmpdir())+'/';let n=0,bad=0;
const ok=(t,v,x)=>{n++;if(!v)bad++;console.log((v?'ok   ':'FAIL ')+t+(v||x===undefined?'':' -> '+x))};
const GL=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'];
const start=async(o={},gl=true)=>{const b=await chromium.launch({args:gl?GL:['--disable-gpu','--disable-3d-apis']}),c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block',...o});
 await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await c.addInitScript(s=>{if(!localStorage.gat1)localStorage.gat1=s},JSON.stringify(S));
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|Failed to load/.test(m.text()))p.errs.push(m.text())});await p.goto('http://localhost:8123/');await p.waitForTimeout(700);return{b,c,p}};
const open=async(p,k)=>{await p.evaluate(k=>{scv=k;go('scn')},k)},ready=p=>p.waitForFunction(()=>{const e=document.querySelector('.m3i');return e&&/Drag to spin/.test(e.textContent)},null,{timeout:20000}),on=async p=>{await p.click('[data-m3=on]');await ready(p)};
const txt=(p,s)=>p.textContent(s),shot=async(p,f)=>{await p.waitForTimeout(500);await p.screenshot({path:O+f+'.png'})};
const J={
async main(){const {b,p}=await start();await open(p,'sleeping-leviathan');ok('flat map by default',await p.isVisible('.m3flat')&&!await p.$('.m3'));
 ok('3D code not loaded yet',await p.evaluate(()=>!performance.getEntriesByType('resource').some(r=>/three/.test(r.name))));
 await on(p);ok('flat map hidden in 3D',!await p.isVisible('.m3flat'));ok('flat tokens by default',await p.getAttribute('[data-m3=tok][data-v=flat]','aria-pressed')==='true');
 await p.evaluate(()=>document.querySelector('.m3sw').scrollIntoView());await p.evaluate(()=>scrollBy(0,-70));await shot(p,'1-page-light');
 ok('last step shown first',/Step 6 of 6/.test(await txt(p,'.m3n')));ok('next disabled at the end',await p.isDisabled('[data-m3=next]'));
 await p.click('[data-m3=view][data-v=top]');await p.waitForTimeout(1200);const tap=async()=>{const c=await p.locator('.m3c').boundingBox();await p.touchscreen.tap(c.x+c.width/2,c.y+c.height/2);await p.waitForTimeout(200);return txt(p,'.m3i')};
 ok('tap centre: Upgrade level 2',await tap()==='Upgrade · level 2',await txt(p,'.m3i'));
 for(let i=0;i<3;i++)await p.click('[data-m3=prev]');ok('step 3 = Garrisons',/Garrisons/.test(await txt(p,'.m3t'))&&/7 red, 7 blue/.test(await txt(p,'.m3n')),await txt(p,'.m3n'));
 ok('hidden token is not reported',await tap()==='Empty hex · level 2',await txt(p,'.m3i'));
 await p.click('[data-m3=tok][data-v=stand]');await ready(p);ok('step kept after token switch',/Step 3 of 6/.test(await txt(p,'.m3n')));
 await p.click('[data-m3=full]');ok('full screen',await p.evaluate(()=>{const r=document.querySelector('.m3').getBoundingClientRect();return r.width===innerWidth&&r.height===innerHeight}));await p.waitForTimeout(600);
 await p.click('[data-m3=view][data-v=blue]');await p.waitForTimeout(1000);await shot(p,'2-full-standup');
 await p.goBack();await p.waitForTimeout(300);ok('phone Back closes full screen only',!await p.evaluate(()=>M3.full())&&!!await p.$('.m3'));
 await p.click('[data-m3=full]');await p.keyboard.press('Escape');ok('Escape closes full screen',!await p.evaluate(()=>M3.full()));
 await p.evaluate(()=>R());await p.waitForTimeout(200);await ready(p);ok('3D comes back after the page redraws',await p.isVisible('.m3c canvas'));
 await p.click('[data-m3=flat]');ok('back to flat',await p.isVisible('.m3flat')&&!await p.$('.m3'));
 await p.reload();await p.waitForTimeout(700);await open(p,'azure-fang');await on(p);ok('token choice remembered',await p.getAttribute('[data-m3=tok][data-v=stand]','aria-pressed')==='true');
 await p.evaluate(()=>go('home'));await p.waitForTimeout(200);ok('leaving the page is clean',!await p.$('.m3'));
 await p.evaluate(()=>scnModal(scnBy('Operation Star One')));await on(p);await p.click('[data-m3=full]');await p.waitForTimeout(500);ok('full screen from Scenario details in Log game',await p.evaluate(()=>{const r=document.querySelector('.m3').getBoundingClientRect();return r.x===0&&r.y===0&&r.width===innerWidth&&r.height===innerHeight}));await shot(p,'3-star-one-modal');
 await p.goBack();await p.waitForTimeout(200);ok('Back returns to the details pop-up',!!await p.$('#lb .m3'));
 await p.waitForTimeout(1500);const idle=await p.evaluate(()=>new Promise(r=>{let k=0;const f=requestAnimationFrame;window.requestAnimationFrame=x=>{k++;return f(x)};setTimeout(()=>{window.requestAnimationFrame=f;r(k)},2000)}));ok('no drawing while idle',idle===0,idle);
 ok('no page errors',!p.errs.length,p.errs.join(' | '));await b.close()},
async maps(){const {b,p}=await start({colorScheme:'dark'}),ks=await p.evaluate(()=>SCN.map(z=>[z.k,z.sc,z.tokens]));
 for(const [k,sc,tk] of ks){await open(p,k);await on(p);const t=await p.evaluate(async k=>(await import('./map3d-data.js')).default[k].tok,k),c=x=>(t[x]||'').split(' ').filter(Boolean).length;
  ok(k+' counts',c('Gr')===sc.g&&c('Gb')===sc.g&&c('O')===(sc.cr?sc.cr.n:sc.o.length)&&tk.some(s=>s.includes('Upgrades × '+c('U')))&&tk.some(s=>s.includes('Energy × '+c('E'))));
  await p.evaluate(()=>document.querySelector('.m3sw').scrollIntoView());await p.evaluate(()=>scrollBy(0,-70));await shot(p,'map-'+k)}
 ok('no overflow at 390',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.setViewportSize({width:320,height:568});await p.waitForTimeout(300);ok('no overflow at 320',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.click('[data-m3=full]');await p.waitForTimeout(500);await shot(p,'4-full-320');ok('board has room at 320x568',await p.evaluate(()=>document.querySelector('.m3c').clientHeight)>190,await p.evaluate(()=>document.querySelector('.m3c').clientHeight));
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(500);await shot(p,'5-landscape');ok('landscape full screen fits',await p.evaluate(()=>document.querySelector('.m3c').clientHeight===innerHeight));
 ok('no page errors',!p.errs.length,p.errs.join(' | '));await b.close()},
async sw(){const {b,c,p}=await start({serviceWorkers:'allow'});await p.waitForFunction(()=>navigator.serviceWorker.controller||navigator.serviceWorker.ready.then(r=>r.active&&r.active.state==='activated'),null,{timeout:50000});await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(700);
 await open(p,'operation-lockdown');await on(p);await p.waitForTimeout(500);ok('board pictures kept across updates',await p.evaluate(async()=>(await(await caches.open('ga-guide')).keys()).some(r=>/scn3d\/operation-lockdown/.test(r.url))));
 await c.setOffline(true);await p.reload();await p.waitForTimeout(700);await open(p,'operation-lockdown');await on(p);ok('works offline once opened',true);
 await open(p,'azure-fang');await p.click('[data-m3=on]');await p.waitForFunction(()=>/needs the internet/.test(document.querySelector('.m3i').textContent),null,{timeout:8000}).then(()=>ok('offline message for a map not opened yet',true),async()=>ok('offline message for a map not opened yet',false,await txt(p,'.m3i')));
 await c.setOffline(false);await p.click('[data-m3=flat]');await on(p);ok('recovers when back online',true);await b.close()},
async idle(){for(const how of ['spin','pan']){const {b,p}=await start();await open(p,'operation-star-one');await on(p);const c=await p.locator('.m3c').boundingBox(),x=c.x+c.width/2,y=c.y+c.height/2;const pic=()=>p.locator('.m3c').screenshot();const a=await pic();
 await p.mouse.move(x,y);await p.mouse.down({button:how==='pan'?'right':'left'});await p.mouse.move(x+60,y+30,{steps:5});await p.mouse.up({button:how==='pan'?'right':'left'});await p.waitForTimeout(14000);
 ok(how+' moves the board',!(await pic()).equals(a));const n=await p.evaluate(()=>new Promise(r=>{let k=0;const f=requestAnimationFrame;window.requestAnimationFrame=q=>{k++;return f(q)};setTimeout(()=>r(k),1500)}));ok('settles after a '+how,n===0,n);await b.close()}},
async nogl(){const {b,p}=await start({},false);await open(p,'azure-fang');const g=await p.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'));ok('test browser has no WebGL',!g);ok('no switch without WebGL',!await p.$('.m3sw')&&await p.isVisible('.m3flat'));await b.close()}};
J[process.argv[2]]().catch(e=>{bad++;console.log('CRASH',e.message.slice(0,400))}).finally(()=>{console.log(process.argv[2],n-bad+'/'+n);process.exit(bad?1:0)});
