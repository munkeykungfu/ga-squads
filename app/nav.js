// Android back button and app updates. Loaded after app.js.
// Back: the app keeps spare history entries ({ga:n}, n = 1, 2, ...) above its first entry, one
// for each step back can take. Pressing back pops one, and the app does one in-app step instead:
// close the menu or a popup, leave a screen with a Back button, go to the previous tab, or on
// Home warn once before closing.
// Chrome skips history entries a page adds without a tap ("history manipulation intervention"),
// and after a back press it ignores earlier taps, so entries are only ever added straight after
// a tap, never on load or in the popstate handler.
// Card pickers and the card viewer add their own entries above ours and close themselves
// (ui.js, cardview.js); a pop that lands back on our top entry is ignored.
// Updates: sw.js serves the app from the phone, so a new version waits in the background;
// when it is ready a bar offers to reload.
(function(){
var stack=[],cur=0,skip=false,timer=0,ready=false,warn=false;
function toast(m,btn,fn){var t=document.getElementById("toast");if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.appendChild(t)}
 t.innerHTML="<span></span>";t.firstChild.textContent=m;
 if(btn){var b=document.createElement("button");b.type="button";b.textContent=btn;b.addEventListener("click",fn);t.appendChild(b)}
 t.hidden=false;clearTimeout(timer);if(!btn)timer=setTimeout(function(){t.hidden=true},2500)}
// remember the tab we came from whenever the tab changes
var go0=window.go;
window.go=function(t,m){if(t!==tab&&!busy){stack.push(tab);if(stack.length>30)stack.shift()}return go0(t,m)};
var busy=0;
function $q(s){return document.querySelector(s)}
// going back to a page a link was opened from (ui.js fromBack): drop that page from the tab list
// instead of adding the page we are leaving, so the next Back carries on from there
window.NAV={to:function(t){if(t!==tab&&stack[stack.length-1]===t)stack.pop();busy=1;go(t);busy=0}};
var SUB='#app [data-a="hback"],#app [data-a="sqback"],#app [data-a="tsback"],#app [data-a="scback"],#app [data-a="cwback"],#app [data-sn="back"],#app [data-a="evback"],#app [data-a="evcan"],#app [data-rv="back"],#app .rup';
function overlay(){if(window.M3&&M3.full())return true;var d=document.getElementById("drawer");return d&&!d.hidden||!!$q(".sheet")||!!document.getElementById("lb")}
// how many presses of back the app can use right now, plus one for the Home warning
// guard: on Log game with a game in progress, the first back press only says the game is saved
function guard(){return tab==="log"&&!warn&&!!(window.HD&&HD.keeping())}
function need(){return (guard()?1:0)+(overlay()?1:0)+($q(SUB)?1:0)+stack.length+(tab!=="home"&&!stack.length?1:0)+1}
function ours(){var s=history.state;return !s||!!s.ga}
function fill(){if(!ours())return;var n=Math.min(need(),40);try{while(cur<n){cur++;history.pushState({ga:cur},"")}}catch(e){}}
// after every tap, once the app has reacted to it
document.addEventListener("click",function(){warn=false;setTimeout(fill,0)},true);
document.addEventListener("change",function(){setTimeout(fill,0)},true);
function back(){
 if(window.M3&&M3.full()){M3.exit();return}
 var d=document.getElementById("drawer");if(d&&!d.hidden){$q("#dclose").click();return}
 var sh=$q(".sheet");if(sh){sh.remove();return}
 if(document.getElementById("lb")){lbx();return}
 var b=$q(SUB);if(b){b.click();return}
 if(guard()){warn=true;if(window.HD)HD.keep();toast("Your game in progress is saved. Press back again to leave Log game.");return}
 var t=stack.pop();
 if(!t&&tab!=="home")t="home";
 if(t){FROM={};ge="";sqe=null;scv="";hv="";sqv="";tsv="";if(t==="rules"&&window.RV)RV.reset();busy=1;go(t);busy=0;return}
 return "exit"}
window.addEventListener("popstate",function(e){
 var s=e.state;if(s&&!s.ga)return; // forward into a picker entry
 var d=s?s.ga:0;
 if(skip){skip=false;cur=d;return}
 if(d>=cur){cur=d;return} // a picker or the card viewer closed itself
 cur=d;
 if(back()!=="exit")return;
 // nothing left to do: drop any spare entries so the next back closes the app
 if(d>0){skip=true;cur=0;history.go(-d)}
 toast("Press back again to close the app")});

// version on the menu, so it's easy to check a phone has the latest update
if(window.caches)caches.keys().then(function(k){var v=k.filter(function(n){return /^ga-/.test(n)&&!/^ga-(hd|export)$/.test(n)}).sort().pop();var f=$q("#drawer .df");
 if(v&&f){var p=document.createElement("p");p.className="ver";p.textContent="App version "+v.replace(/^ga-/,"");f.appendChild(p)}}).catch(function(){});

if("serviceWorker"in navigator){
 var had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener("controllerchange",function(){
  if(!had){had=true;return} // first install, nothing to update
  if(ready)return;ready=true;
  toast("A new version of the app is ready.","Reload",function(){location.reload()})});
 window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").then(function(r){
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")r.update().catch(function(){})})}).catch(function(){})});
}
})();
