// Chess clock pictures: the question, the big clock and the small clock on the Score tracker
const L=require('./lib.js'),J=require('./j-log-a.js');(async()=>{const {b,p}=await L.open();
const at=(r,l,on)=>p.evaluate(([r,l,on])=>{const s=CK.ctx.g.get();s.left=[r,l];s.on=on;s.at=Date.now();CK.paint()},[r,l,on]);
await J(p,L);await p.click('[data-a=tkopen]');await L.shot(p,'clock-1-question');
await p.click('[data-a=tkck][data-v="1"]');await at(1122900,1284000,0);await L.shot(p,'clock-2-big');
await p.click('#ckb [data-ck=close]');await p.waitForTimeout(300);await p.click('[data-a=tkx]');await p.waitForTimeout(300);
await J.track(p,L);await at(1057000,1239900,1);await L.shot(p,'clock-3-tracker');await b.close()})();
