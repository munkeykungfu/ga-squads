// Screens for the "Send a game" steps of the History guide (share box, paste, preview, saved) and the History list.
// Serve app/ on port 8123, then: node tools/guide-shots/sharegame.js. Writes tools/readme-shots/out/game-*.png.
const L=require('../readme-shots/lib.js');
(async()=>{const {b,p}=await L.open();const W=t=>p.waitForTimeout(t||400);
await p.evaluate(()=>go("hist"));await W();await L.shot(p,'history-1-list');
// your phone: open the last friendly game and tap Send to opponent
await p.evaluate(()=>{hv="g8";const g=S.games.find(x=>x.id==="g8")||S.games.filter(x=>x.fmt==="fr").pop();hv=g.id;g.fst="red";window._id=g.id;go("hist")});await W();
await p.evaluate(()=>document.querySelector('[data-a=sgshare]').scrollIntoView({block:'center'}));await W();
await p.click('[data-a=sgshare]');await p.waitForSelector('#shqr svg');await W();
await L.shot(p,'game-1-send');
const code=await p.$eval('#shc',e=>e.value);
// the other player's phone: that game isn't there yet
await p.evaluate(()=>{lbx();S.games=S.games.filter(g=>g.id!==window._id);save();hv="";go("hist")});await W();
await p.click('[data-a=shimp]');await W();
await p.fill('#shin','Good game! http://ga-squads.example/#gm='+code);await p.$eval('#shin',e=>e.blur());await W();
await L.shot(p,'game-2-paste');
await p.click('[data-a=shck]');await W(700);await L.shot(p,'game-3-preview');
await p.click('[data-a=sgsave]');await W(700);await L.shot(p,'game-4-saved');
await b.close()})();
