// Screens for the 3D map steps of the Scenarios guide.
// Serve app/ on port 8123, then: node tools/guide-shots/map3d.js. Writes tools/readme-shots/out/scn-3d*.png.
const L=require('../readme-shots/lib.js');
(async()=>{const {b,p}=await L.open();const ready=()=>p.waitForFunction(()=>/Drag to spin/.test(document.querySelector('.m3i').textContent));
await p.evaluate(()=>{scv='sleeping-leviathan';go('scn')});await p.click('[data-m3=on]');await ready();
await p.evaluate(()=>{document.querySelector('.m3sw').scrollIntoView();scrollBy(0,-80)});await L.shot(p,'scn-3d',{wait:900});
await p.click('[data-m3=tok][data-v=stand]');await ready();await p.click('[data-m3=full]');for(let i=0;i<3;i++)await p.click('[data-m3=prev]');
await L.shot(p,'scn-3d-setup',{wait:1200});await b.close()})();
