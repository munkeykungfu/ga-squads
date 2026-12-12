// Mockups for an in-app User guide page. Injects mock HTML into the real app (images served from app/gm, temporary).
const L=require('../readme-shots/lib.js'),J=require('./journeys.js');
(async()=>{const {b,p}=await L.open();const W=t=>p.waitForTimeout(t||400);const shot=n=>L.shot(p,'m-'+n);
const BOOK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/></svg>';
await p.addStyleTag({content:`.gi{display:flex;flex-direction:column;gap:8px}.gc{display:flex;gap:12px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:8px;color:var(--ink);text-align:left;font:inherit;width:100%}
.gc{flex-direction:row!important;flex-wrap:nowrap!important;text-align:left!important;justify-content:flex-start!important}.gc>div{flex:1;text-align:left}.gc img{flex:none;margin:0!important;width:34px;height:70px;object-fit:cover;object-position:top;border-radius:6px;border:1px solid var(--line)}.gc b{display:block;font-size:1.02rem}.gc span{color:var(--mute);font-size:.88rem;line-height:1.3;display:block}.gc .n{margin-left:auto;color:var(--mute);font-size:.8rem;white-space:nowrap}
.gsv{display:flex;gap:10px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:.9rem}.gsv button{margin-left:auto}
.gcar{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;padding:6px 2px 4px}.gst{flex:0 0 100%;scroll-snap-align:center;text-align:center}
.gph{position:relative;width:54%;margin:10px auto 0;border:5px solid #16202e;border-radius:20px;overflow:hidden;background:#000}.gph img{width:100%;display:block}
.gnum{position:absolute;left:6px;top:6px;width:30px;height:30px;border-radius:15px;background:var(--gold,#e8a900);color:#16202e;font:700 1.1rem Barlow,sans-serif;display:flex;align-items:center;justify-content:center}
.gst h3{margin:12px 0 2px;font:700 1.35rem Barlow,sans-serif}.gst p{margin:0 12px;color:var(--mute)}
.gdots{display:flex;justify-content:center;gap:6px;margin:12px 0}.gdots i{width:8px;height:8px;border-radius:4px;background:var(--line)}.gdots i.on{width:22px;background:#e8a900}
.gnav{display:flex;justify-content:space-between;gap:10px}.gnav button{flex:1}
.gv{display:flex;gap:12px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:10px;align-items:flex-start}.gv .gph{width:42%;margin:0;flex:none;border-width:4px;border-radius:14px}.gv h3{margin:4px 0 4px;font:700 1.2rem Barlow,sans-serif}.gv p{margin:0;color:var(--mute);font-size:.92rem}.gv .gnum{width:26px;height:26px;font-size:1rem}
.gboard{overflow:auto;border:1px solid var(--line);border-radius:10px;background:#eceff3}.gboard img{width:100%;display:block}
.ghl{outline:3px solid #e8a900;outline-offset:-3px;border-radius:10px}`});
const app=h=>p.evaluate(h=>{go('stats');document.getElementById('app').innerHTML=h;scrollTo(0,0)},h);
// 1 menu
await p.click('#mbtn');await W();await p.evaluate(B=>{const r=document.querySelector('#nav [data-t="fb"][data-fbk="bug"]');r.insertAdjacentHTML('beforebegin','<button class="ghl"> '+B+'<span>User guide</span></button>');r.previousElementSibling.scrollIntoView({block:'center'})},BOOK);await W();await shot('1-menu');await p.keyboard.press('Escape');await W();
// 2 index
const idx='<h2>User guide</h2><p class="mute">Step-by-step pictures for every part of the app. Pick a topic.</p><div class="gsv"><span>Pictures saved for offline · 4 MB</span><button class="sm">Remove</button></div><div class="gi">'
 +J.map(j=>`<div class="gc"><img src="gm/${j.steps[0][0]}.webp"><div><b>${j.area}</b><span>${j.title}</span></div><span class="n">${j.steps.length} steps</span></div>`).join('')+'</div>';
await app(idx);await W(600);await shot('2-index');
// 3 carousel (option A)
const sq=J.find(j=>j.id==='02-squads');const k=2;
const car=`<p><button class="sm">‹ User guide</button></p><h2>${sq.title}</h2><p class="mute">${sq.lead}</p><div class="gcar"><div class="gst"><div class="gph"><span class="gnum">${k+1}</span><img src="gm/${sq.steps[k][0]}.webp"></div><h3>${sq.steps[k][1]}</h3><p>${sq.steps[k][2]}</p></div></div><div class="gdots">${sq.steps.map((s,i)=>`<i class="${i===k?'on':''}"></i>`).join('')}</div><div class="gnav"><button class="sm">‹ Back</button><button class="go">Next ›</button></div>`;
await app(car);await W(600);await shot('3-carousel');
// 4 vertical list (option B)
const vl=`<p><button class="sm">‹ User guide</button></p><h2>${sq.title}</h2><p class="mute">${sq.lead}</p>`+sq.steps.map((s,i)=>`<div class="gv"><div class="gph"><span class="gnum">${i+1}</span><img src="gm/${s[0]}.webp"></div><div><h3>${s[1]}</h3><p>${s[2]}</p></div></div>`).join('');
await app(vl);await W(600);await shot('4-list');
// 5 board image (option C)
await app(`<p><button class="sm">‹ User guide</button></p><h2>${sq.title}</h2><p class="mute">Pinch to zoom.</p><div class="gboard"><img src="gm/board.jpg"></div>`);await W(600);await shot('5-board');
// 6 contextual link on a page footer
await p.evaluate(()=>go('sq'));await W();await p.evaluate(()=>{const f=document.querySelector('#app .fbfoot');if(f){f.insertAdjacentHTML('beforebegin','<p class="fbfoot ghl" style="padding:8px"><span>New to Squads? <button class="lnk">See how it works</button> in the User guide.</span></p>');f.previousElementSibling.scrollIntoView({block:'center'})}});await W();await shot('6-context');
await b.close()})();
