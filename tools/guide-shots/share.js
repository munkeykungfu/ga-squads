// Screens for the "Share a squad" steps of the Squads guide (share box, Import squad, preview, saved).
// Serve app/ on port 8123, then: node tools/guide-shots/share.js. Writes tools/readme-shots/out/share-*.png.
const L=require('../readme-shots/lib.js');
(async()=>{const {b,p}=await L.open();const W=t=>p.waitForTimeout(t||400);
// your phone: open Witch from Mercury and tap Share code
await p.evaluate(()=>{sqv="sqwm";sqe=null;go("sq")});await W();
await p.evaluate(()=>document.querySelector('[data-a=shopen]').scrollIntoView({block:'center'}));await W();
await L.shot(p,'share-0-button');
await p.click('[data-a=shopen]');await p.waitForSelector('#shqr svg');await W();
await L.shot(p,'share-1-box');
const code=await p.$eval('#shc',e=>e.value);
// the other player's phone: no Witch from Mercury yet
await p.evaluate(()=>{lbx();S.squads=S.squads.filter(q=>q.id!=="sqwm");save();sqv="";sqe=null;go("sq")});await W();
await p.click('[data-a=shimp]');await W();
await p.fill('#shin','Here\u2019s my list for Saturday: http://ga-squads.example/#sq='+code+' see you there!');await p.$eval('#shin',e=>e.blur());await W();
await L.shot(p,'share-2-paste');
await p.click('[data-a=shck]');await W(700);
await L.shot(p,'share-3-preview');
await p.click('[data-a=shsave]');await W(700);await p.evaluate(()=>scrollTo(0,0));
await L.shot(p,'share-4-saved');
await b.close()})();
