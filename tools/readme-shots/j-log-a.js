module.exports=async(p,L)=>{
await p.evaluate(()=>go("log"));
await p.selectOption("[name=s]","Sleeping Leviathan");
await p.click("[data-a=hdmode]:has-text('Draw a hand')");await p.click("[data-a=tkmode]:has-text('Score tracker')");
await p.selectOption("[name=redp]","Alex");await p.selectOption("[name=redsq]",{label:"Federation Vanguard"});
await p.selectOption("[name=bluep]","Sam");await p.selectOption("[name=bluesq]",{label:"Zeon Last Stand"});
await p.waitForTimeout(300);};
module.exports.hand=async(p,L)=>{await p.click("[data-a=hdstart] >> nth=0");await p.waitForTimeout(300);
 if(!(await p.isVisible("[data-a=hdx]")))await p.click("[data-a=hdo] >> nth=0");await p.waitForTimeout(300);};
module.exports.hand2=async(p,L)=>{await p.click('[data-a=hdplay][data-i="0"]');await p.waitForTimeout(250);await L.shot(p,'log-4-hand-played');
 await p.click("[data-a=hdx]:has-text('Done')");await p.waitForTimeout(250);
 await p.click("[data-a=hdstart] >> nth=0");await p.waitForTimeout(300);if(await p.isVisible("[data-a=hdx]:has-text('Done')"))await p.click("[data-a=hdx]:has-text('Done')");await p.waitForTimeout(250);};
module.exports.track=async(p,L)=>{await p.click("[data-a=tkopen]");await p.waitForTimeout(400);const no=p.locator("[data-a=tkck][data-v=\"0\"]");if(await no.isVisible())await no.click();
 const u=(c,n)=>p.click(`[data-a=tku][data-c=${c}][aria-label^="${n},"]`);
 const k=(c,key,d)=>p.click(`[data-a=tkn][data-c=${c}][data-k=${key}][data-d="${d}"]`);
 await u('red','Rick Dom');await u('red','Rick Dom');await u('blue','Guncannon');
 await k('red','gr',1);await k('red','gr',1);await k('blue','gr',1);await k('blue','gd',1);
 await p.click('[data-a=tkob][data-i="0"]');await p.click('[data-a=tkob][data-i="2"]');await p.click('[data-a=tkob][data-i="1"]');await p.click('[data-a=tkob][data-i="1"]');
 await p.waitForTimeout(300);await p.evaluate(()=>scrollTo(0,0));};
module.exports.finish=async(p,L,shots)=>{
 const u=(c,n)=>p.click(`[data-a=tku][data-c=${c}][aria-label^="${n},"]`);
 await p.click('[data-a=tkend]');await p.waitForTimeout(300);if(shots)await L.shot(p,'log-6-score-phase');
 await p.click('[data-a=tkph]');await p.waitForTimeout(400);
 if(await p.isVisible('[data-a=tkx]:visible >> text=/draw/i').catch(()=>false)){}
 await u('red','Zeong');await u('blue','Gundam');await p.click('[data-a=tkob][data-i="3"]');
 await p.click('[data-a=tkend]');await p.waitForTimeout(300);await p.click('[data-a=tkph]');await p.waitForTimeout(400);
 await p.evaluate(()=>scrollTo(0,0));if(shots)await L.shot(p,'log-7-game-over');
};
