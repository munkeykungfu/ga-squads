const L=require('./lib.js');(async()=>{const {b,p}=await L.open();const W=t=>p.waitForTimeout(t||400);
const only=process.argv[2]||'';
const sc=async(sel,off=0)=>{await p.evaluate(([s,o])=>{const e=document.querySelector(s);e.scrollIntoView({block:'start'});scrollBy(0,o)},[sel,off])};
if(!only||only=='home'){await p.evaluate(()=>go("home"));await L.shot(p,'home');
 await p.click('#mbtn');await W();await L.shot(p,'menu');await p.keyboard.press('Escape');await p.evaluate(()=>go("home"));}
if(!only||only=='col'){await p.evaluate(()=>go("col"));await L.shot(p,'col-1-sets');
 await p.click('[data-a=colsw]');await W();await L.shot(p,'col-2-on');
 await p.evaluate(()=>go("sq"));await p.click("text=New squad");await p.click("[data-a=pko]:visible >> nth=0");await W();
 await p.click("[data-a=pkun]");await W();await sc('[data-a=pkun]',-20);await L.shot(p,'col-3-picker');
 await p.click("[data-a=pkx]:has-text('Done')");await p.click('[data-a=sqcancel]').catch(()=>{});
 await p.evaluate(()=>go("col"));await p.click('[data-a=colsw]');await W();}
if(!only||only=='rules'){await p.evaluate(()=>go("rules"));await L.shot(p,'rules-1-contents');
 await p.fill('#rq','carrier');await W(800);await L.shot(p,'rules-6-search');await p.fill('#rq','');await W();
 await p.click('button:has-text("Attacking") >> nth=0');await W(700);await L.shot(p,'rules-2-topic');
 await sc('details, .qa, [class*=qa]',-120).catch(()=>{});await L.shot(p,'rules-3-topic-qa');
 await p.click("button:has-text(\"‹ Contents\")");await W();await p.click("button:has-text(\"All Q&A\")");await W();await L.shot(p,'rules-4-allqa');
 const sel=await p.$('main select:visible, #rules select:visible');if(sel){const o=await sel.$$eval('option',a=>a.map(x=>x.value+'|'+x.textContent));console.log(o.slice(0,12).join('\n'));await sel.selectOption({index:Math.min(5,o.length-1)});await W();await L.shot(p,'rules-5-topic-pick')}}

if(!only||only=='stats'){await p.evaluate(()=>go("stats"));await L.shot(p,'stats-1');
 await p.selectOption('#spf','Alex');await W();await L.shot(p,'stats-2-player');
 await p.evaluate(()=>scrollTo(0,900));await L.shot(p,'stats-3-cards');await p.selectOption('#spf',{index:0});
 const mg=require('./more-games.js')(require('./seed.js'));await p.evaluate(g=>{S.games=g;go("stats")},mg);
 await p.click('[data-a=sxt][data-v=m]');await p.selectOption('#sxp','Gundam (RX-78-2) [DX01-U01]');await W();await L.shot(p,'stats-4-units');
 await p.click('[data-a=sxk][data-v=s]');await p.selectOption('#sxp','sqfv');await W();await L.shot(p,'stats-5-squads');
 await p.click('[data-a=sxt][data-v=f]');await W();await L.shot(p,'stats-6-first');await p.reload();await W(1200);}
if(!only||only=='tour'){await p.evaluate(()=>go("tour"));await L.shot(p,'tour-1-list');
 await p.click('[data-a=tsview]');await W();await L.shot(p,'tour-2-view');
 await p.evaluate(()=>go("log"));await p.selectOption('[name=fmt]','cc');await W();
 const rd=await p.$$eval('[name=rd] option',a=>a.map(x=>x.value+'|'+x.textContent));console.log(rd.join(' '));
 await p.selectOption('[name=rd]','1');await p.selectOption('[name=s]',{label:'Operation Lockdown'});
 await p.selectOption('[name=redp]','Alex');const o=await p.$$eval('[name=redsq] option',a=>a.map(x=>x.value+'|'+x.textContent));console.log(o.join(' / '));
 await p.selectOption('[name=redts]',{index:1});await W();await sc('[name=redp]',-150);await L.shot(p,'tour-3-log');}
if(!only||only=='cards'){await p.evaluate(()=>go("db"));await L.shot(p,'cards-1');
 await p.fill('#dq','Zeong');await W();await L.shot(p,'cards-2-search');
 await p.click('[data-a=dbo][data-k=DX01-U09]');await W(900);await L.shot(p,'cards-3-viewer');await p.evaluate(()=>{const s=document.querySelector('.cv, [class*=viewer], dialog');});}
if(!only||only=='scn'){await p.evaluate(()=>go("scn"));await L.shot(p,'scn-1');
 await p.click('[data-a=scgo] >> nth=0').catch(()=>p.click('text=Sleeping Leviathan >> nth=0'));await W(700);await L.shot(p,'scn-2');
 await p.click('[data-m3=on]');await p.waitForFunction(()=>/Drag to spin/.test(document.querySelector('.m3i').textContent));await p.evaluate(()=>{document.querySelector('.m3sw').scrollIntoView();scrollBy(0,-80)});await L.shot(p,'scn-3',{wait:900});}
await b.close()})();
