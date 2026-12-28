// Flat map / 3D switch on the scenario pages (app.js scnBody). This file is only the controls:
// the board itself (map3d-view.js, map3d-data.js and three.js) loads the first time 3D is opened.
// One board is made and moved between pages, because phones allow only a few 3D canvases.
var M3=(function(){
var B=null,box=null,on="",z=null,steps=[],si=0,full=false,stand=false,can,mod=null,run=0;
try{stand=localStorage.getItem("ga-m3")==="stand"}catch(e){}
var KIND={B:"Base",G:"Garrison",O:"Objective",U:"Upgrade",E:"Energy",I:"Interaction Point",X:"Impassable Terrain",K:"Kycilia’s Command Post"};
var STEP={X:"Lay the board and raise the terrain",B:"Place the Bases",G:"Place the Garrisons",O:"Place the Objectives",U:"Place the Upgrades, face down",E:"Place the Energy",I:"Place the Interaction Points",K:"Place Kycilia’s Command Post"};
var VIEWS=[["tilt","Corner"],["top","Above"],["red","Red’s side"],["blue","Blue’s side"]],HINT="Drag to spin, pinch to zoom, tap a hex to see what goes there.";
// can this phone draw 3D at all? If not, the switch isn't shown
function ok(){if(can===undefined){try{var c=document.createElement("canvas"),g=c.getContext("webgl2");can=!!g;var x=g&&g.getExtension("WEBGL_lose_context");if(x)x.loseContext()}catch(e){can=false}}return can}
function sw(k){return ok()?'<div class="segc m3sw" role="group" aria-label="Map view"><button type="button" data-m3="flat" aria-pressed="true">Flat map</button><button type="button" data-m3="on" data-k="'+k+'" aria-pressed="false">3D</button></div>':""}
function q(s){return box&&box.querySelector(s)}
function say3(t){var e=q(".m3i");if(e)e.textContent=t}
function press(sel,f){if(box)box.querySelectorAll(sel).forEach(function(b){b.setAttribute("aria-pressed",f(b)?"true":"false")})}
function html(){return '<div class="m3bar"><button type="button" class="ib" data-m3="exit" aria-label="Close full screen">✕</button><b>'+esc(z.n)+'</b></div><div class="m3c"></div><div class="m3p"><p class="m3i" role="status">Loading the 3D map…</p>'
 +'<div class="m3s"><button type="button" class="sm" data-m3="prev" aria-label="Previous setup step">←</button><div aria-live="polite"><b class="m3t"></b><span class="m3n"></span></div><button type="button" class="sm" data-m3="next" aria-label="Next setup step">→</button></div>'
 +'<div class="m3v" role="group" aria-label="Look from">'+VIEWS.map(function(v){return '<button type="button" class="sm" data-m3="view" data-v="'+v[0]+'">'+v[1]+'</button>'}).join("")+'</div>'
 +'<div class="segc" role="group" aria-label="Tokens"><button type="button" data-m3="tok" data-v="flat">Flat tokens</button><button type="button" data-m3="tok" data-v="stand">Stand-up pieces</button></div>'
 +'<button type="button" class="sm m3f" data-m3="full">Full screen</button></div>'}
function count(k){var t=mod.MAPS[z.k].tok,n=function(x){return t[x]?t[x].split(" ").length:0};return t[k+"r"]?n(k+"r")+" red, "+n(k+"b")+" blue":n(k)+(n(k)>1?" tokens":" token")}
function step(){var k=steps[si],car=k==="B"&&z.cr,t="Step "+(si+1)+" of "+steps.length;
 q(".m3t").textContent=car?"Place the Carriers":k==="O"&&z.sc&&z.sc.cr?"Place the supply crates (Objectives)":STEP[k];
 q(".m3n").textContent=t+(car?" · 1 red, 1 blue":k==="X"?(mod.MAPS[z.k].tok.X?" · "+parseInt(count("X"),10)+" Impassable Terrain":""):" · "+count(k));
 q('[data-m3="prev"]').disabled=!si;q('[data-m3="next"]').disabled=si===steps.length-1;B.setStep(mod.ORDER.indexOf(k))}
function tapped(h){if(!h)return say3(HINT);var t=h.tok,s="Empty hex",x="";
 if(t){s=({r:"Red ",b:"Blue "}[t.side]||"")+(t.k==="B"&&z.cr?"Carrier":KIND[t.k]);
  if(t.k==="O"){var c=z.sc||{},v=c.cr?c.cr.v:c.o&&c.o[t.n-1];s=(c.cr?"Supply crate ":"Objective ")+t.n+(c.ol?" ("+c.ol[t.n-1]+")":"");if(v)x=" · "+v+" VP each Phase"}}
 say3(s+" · level "+h.l+(h.ter==="w"?" · water":h.ter==="m"?" · Minovsky Particles":"")+x)}
function busy(b){["prev","next","view","tok","full"].forEach(function(a){box.querySelectorAll('[data-m3="'+a+'"]').forEach(function(e){e.disabled=b})})}
function fail(){say3(navigator.onLine===false?"This 3D map needs the internet the first time you open it. The flat map still works.":"The 3D map didn’t load. Switch to Flat map and back to try again.")}
function show(){var me=++run;busy(true);return (mod?Promise.resolve(mod):import("./map3d-view.js")).then(function(m){mod=m;if(me!==run||!box)return;
  if(!B){var c=document.createElement("canvas");c.tabIndex=0;c.setAttribute("role","img");B=new m.Board(c,tapped)}
  B.cv.setAttribute("aria-label","3D map of "+z.n+". Drag, or use the left and right arrow keys, to spin.");
  return (z.cus?SM.prep(m,B,z):Promise.resolve()).then(function(){return me===run&&box?B.show(z.k,stand):false}).then(function(done){if(!done||me!==run||!box)return;var t=m.MAPS[z.k].tok;
   steps=m.ORDER.split("").filter(function(k){return k==="X"||Object.keys(t).some(function(x){return x[0]===k})});if(si<0||si>=steps.length)si=steps.length-1;
   B.attach(q(".m3c"));busy(false);step();say3(HINT);press('[data-m3="tok"]',function(b){return (b.dataset.v==="stand")===stand})})}).catch(function(e){console.error(e);if(me===run&&box)fail()})}
function open(wrap,k){close();z=scnBy(k);if(!z)return;on=k;si=-1;mount(wrap)}
function mount(wrap){box=document.createElement("div");box.className="m3";box.innerHTML=html();wrap.querySelector(".m3flat").hidden=true;wrap.appendChild(box);sel(wrap,true);if(full)setFull(true);show()}
function sel(wrap,d3){wrap.querySelectorAll(".m3sw button").forEach(function(b){b.setAttribute("aria-pressed",(b.dataset.m3==="on")===d3?"true":"false")})}
function close(){run++;if(full)setFull(false);if(box){var w=box.parentElement;box.remove();if(w){w.querySelector(".m3flat").hidden=false;sel(w,false)}}box=null;on=""}
function setFull(f){full=f;if(box)box.classList.toggle("full",f);document.documentElement.classList.toggle("m3lock",f);var b=q(f?'[data-m3="exit"]':'[data-m3="full"]');if(b)b.focus({preventScroll:true})}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-m3]");if(!b)return;var a=b.dataset.m3,w=b.closest(".scmap");
 if(a==="on"){if(!box||!w.contains(box))open(w,b.dataset.k)}
 else if(a==="flat")close();
 else if(a==="full")setFull(true);
 else if(a==="exit")setFull(false);
 else if(!B)return;
 else if(a==="prev"&&si>0){si--;step();say3(HINT)}
 else if(a==="next"&&si<steps.length-1){si++;step();say3(HINT)}
 else if(a==="view")B.view(b.dataset.v);
 else if(a==="tok"&&(b.dataset.v==="stand")!==stand){stand=!stand;try{localStorage.setItem("ga-m3",stand?"stand":"flat")}catch(x){}show()}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&full){e.stopImmediatePropagation();setFull(false)}},true);
// the page was drawn again (a sync, a theme change) or left: put the 3D map back, or let go of it
new MutationObserver(function(){if(!box||box.isConnected)return;var b=document.querySelector('#app .m3sw [data-k="'+on+'"],#lb .m3sw [data-k="'+on+'"]');
 if(b)mount(b.closest(".scmap"));else{run++;if(full)setFull(false);box=null;on=""}}).observe(document.body,{childList:true,subtree:true});
// a map being edited has changed: draw it again
function refresh(k){if(!box||on!==k)return;z=scnBy(k);if(z){si=99;show()}}
return{sw:sw,flat:close,refresh:refresh,full:function(){return full},exit:function(){setFull(false)}}
})();
