// User guide (Help > User guide): a picture walkthrough for each part of the app.
// Topics and captions come from guide-data.js (made by tools/guide-shots/make-app.js); pictures are guide/*.webp.
// The pictures aren't part of the app download: sw.js keeps each one in the "ga-guide" cache the first time
// it's shown, and "Save pictures for offline" fetches them all. Each page also gets a "See how it works" link.
// Loaded after feedback.js and before app.js; app.js calls GD.page and GD.after.
var GD=(function(){
var GC="ga-guide",cur="",at=0,saved=-1,busy=false,msg="";
// which topic the "See how it works" link on each page opens
var LINK={sq:"squads",log:"log-game",dice:"dice",hist:"history",stats:"stats",tour:"tournament",col:"collection",db:"cards",cw:"card-workshop",scn:"scenarios",rules:"rules",lib:"sync-backup"};
var I={book:'<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>'};
function sv(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
function top(id){return GUIDE.filter(function(t){return t.id===id})[0]}
function src(n){return "guide/"+n+".webp"}
function all(){var s={};GUIDE.forEach(function(t){t.steps.forEach(function(x){s[src(x[0])]=1})});return Object.keys(s)}
function count(){if(!window.caches)return;caches.open(GC).then(function(c){return c.keys()}).then(function(k){
 var want=all(),have=k.map(function(r){return new URL(r.url).pathname.replace(/^.*\/guide\//,"guide/")});
 // pictures from an older guide that are no longer used
 caches.open(GC).then(function(c){k.forEach(function(r,i){if(want.indexOf(have[i])<0)c.delete(r)})});
 var n=want.filter(function(u){return have.indexOf(u)>=0}).length;if(n!==saved){saved=n;if(tab==="guide"&&!cur)R()}}).catch(function(){})}
function saveAll(){if(busy||!window.caches)return;busy=true;var a=all(),d=0,bad=0;msg="Saving 0 of "+a.length+"…";R();
 (function next(i){if(i>=a.length){busy=false;msg=bad?"Saved "+(a.length-bad)+" of "+a.length+". Try again online for the rest.":"";saved=-1;count();if(tab==="guide")R();return}
  caches.open(GC).then(function(c){return c.match(a[i]).then(function(m){return m||fetch(a[i]).then(function(r){if(!r.ok)throw 0;return c.put(a[i],r)})})})
  .catch(function(){bad++}).then(function(){d++;var t=document.getElementById("gdst");if(t)t.textContent="Saving "+d+" of "+a.length+"…";next(i+1)})})(0)}
function forget(){if(!window.caches)return;caches.delete(GC).then(function(){saved=0;msg="";if(tab==="guide")R()})}

function list(){var n=all().length;
 var h='<h2>User guide</h2><p class="mute">Step-by-step pictures for every part of the app. Pick a topic, then swipe through the steps.</p>';
 var st=busy?'<span id="gdst">'+esc(msg)+'</span>':saved>=n?'<span>Pictures saved for offline · about 4.5 MB</span><button class="sm" data-a="gdforget">Remove</button>'
  :'<span>'+(msg?esc(msg):saved>0?saved+' of '+n+' pictures saved. Save the rest to use the guide offline (about 4.5 MB).':'Pictures load as you view them. Save them all to use the guide offline (about 4.5 MB).')+'</span><button class="sm" data-a="gdsave">Save pictures</button>';
 h+='<div class="gdsv">'+st+'</div><div class="gdl">';
 GUIDE.forEach(function(t,i){h+='<button class="gdc" data-a="gdopen" data-v="'+esc(t.id)+'"><img src="'+src(t.steps[0][0])+'" alt="" loading="lazy"><span class="t"><b>'+esc(t.area)+'</b><span>'+esc(t.title)+'</span></span><span class="n">'+t.steps.length+' steps</span></button>'});
 return h+'</div>'}
function topic(t){var n=t.steps.length;
 var h='<p><button class="sm bk" data-a="gdall">‹ All topics</button></p><h2>'+esc(t.title)+'</h2><p class="mute">'+esc(t.lead)+'</p>'
  +'<div class="gdcar" id="gdcar" tabindex="0" aria-label="Steps, swipe to move">';
 t.steps.forEach(function(s,i){h+='<figure class="gds" aria-label="Step '+(i+1)+' of '+n+'"><div class="gdph"><span class="gdn">'+(i+1)+'</span><img src="'+src(s[0])+'" alt="'+esc(s[1])+'"'+(Math.abs(i-at)>1?' loading="lazy"':'')+'></div>'
  +'<figcaption>'+(s[3]?'<span class="gdw'+(s[3]==="You"?" y":"")+'">'+esc(s[3])+'</span>':'')+'<b>'+esc(s[1])+'</b><span>'+esc(s[2])+'</span></figcaption></figure>'});
 h+='</div><div class="gddots" aria-hidden="true">'+t.steps.map(function(s,i){return '<i'+(i===at?' class="on"':'')+'></i>'}).join("")+'</div>'
  +'<div class="gdnav"><button class="sm" data-a="gdgo" data-v="-1"'+(at?'':' disabled')+'>‹ Back</button><span id="gdpos">'+(at+1)+' of '+n+'</span><button class="go" data-a="gdgo" data-v="1">'+(at<n-1?'Next ›':'Done')+'</button></div>'
  +(t.note?'<p class="mute gdnote">'+esc(t.note)+'</p>':'')+'<p class="mute gdnote">Made-up players and games.</p>';
 return h}
function page(){var t=cur&&top(cur);if(saved<0)count();return t?topic(t):list()}
// keep the dots, counter and buttons in step with the swipe
function sync(){var c=document.getElementById("gdcar"),t=cur&&top(cur);if(!c||!t)return;var i=Math.round(c.scrollLeft/c.clientWidth);if(i===at)return;at=Math.max(0,Math.min(t.steps.length-1,i));
 document.querySelectorAll(".gddots i").forEach(function(d,k){d.className=k===at?"on":""});var p=document.getElementById("gdpos");if(p)p.textContent=(at+1)+" of "+t.steps.length;
 var b=document.querySelectorAll("[data-a=gdgo]");if(b[0])b[0].disabled=!at;if(b[1])b[1].textContent=at<t.steps.length-1?"Next ›":"Done"}
function move(d){var c=document.getElementById("gdcar"),t=cur&&top(cur);if(!c||!t)return;var i=at+d;
 if(i>=t.steps.length){cur="";at=0;R();window.scrollTo(0,0);return}if(i<0)return;
 c.scrollTo({left:i*c.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
function after(){
 var c=document.getElementById("gdcar");if(tab==="guide"&&c){c.scrollLeft=at*c.clientWidth;c.addEventListener("scroll",function(){clearTimeout(c._t);c._t=setTimeout(sync,60)},{passive:true})}
 var k=LINK[tab],t=k&&top(k),f=document.querySelector("#app .fbfoot");
 if(t&&f&&!document.querySelector("#app .gdfoot"))f.insertAdjacentHTML("beforebegin",'<p class="fbfoot gdfoot">'+sv("book")+'<span>New to '+esc(t.area)+'? <button class="lnk" data-t="guide" data-gd="'+esc(t.id)+'">See how it works</button> in the User guide.</span></p>')}

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 // the menu item opens the topic list; a page link opens its topic
 if(b.dataset.t==="guide"){cur=b.dataset.gd||"";at=0;return}
 var a=b.dataset.a;if(!a||!/^gd/.test(a))return;
 if(a==="gdopen"){cur=b.dataset.v;at=0;R();window.scrollTo(0,0);return}
 if(a==="gdall"){cur="";at=0;R();window.scrollTo(0,0);return}
 if(a==="gdgo")return move(+b.dataset.v);
 if(a==="gdsave")return saveAll();
 if(a==="gdforget")return forget()},true);
document.addEventListener("keydown",function(e){if(tab!=="guide"||!cur||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName))return;
 if(e.key==="ArrowRight"){e.preventDefault();move(1)}else if(e.key==="ArrowLeft"){e.preventDefault();move(-1)}});

return{page:page,after:after}})();
