// Android back button and app updates. Loaded after app.js.
// Back: the app keeps one spare history entry (the "guard") above its first entry. Pressing back
// pops the guard, and the app does one in-app step instead: close the menu or a popup, leave a
// screen that has a Back button, go to the previous tab, or on Home warn once before closing.
// Then it puts the guard back. Card pickers and the card viewer add their own entries above the
// guard and close themselves (ui.js, cardview.js), so a pop that lands on the guard is ignored.
// Updates: sw.js serves the app from the phone, so a new version waits in the background;
// when it is ready a bar offers to reload.
(function(){
var stack=[],exitAt=0,timer=0,ready=false;
function toast(m,btn,fn){var t=document.getElementById("toast");if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.appendChild(t)}
 t.innerHTML="<span></span>";t.firstChild.textContent=m;
 if(btn){var b=document.createElement("button");b.type="button";b.textContent=btn;b.addEventListener("click",fn);t.appendChild(b)}
 t.hidden=false;clearTimeout(timer);if(!btn)timer=setTimeout(function(){t.hidden=true},2500)}
function guard(){try{history.pushState({ga:1},"")}catch(e){}}
// remember the tab we came from whenever the tab changes
var go0=window.go;
window.go=function(t,m){if(t!==tab&&!back.busy){stack.push(tab);if(stack.length>50)stack.shift()}return go0(t,m)};
function click(s){var b=document.querySelector(s);if(b){b.click();return true}return false}
function back(){
 var d=document.getElementById("drawer");if(d&&!d.hidden)return click("#dclose");
 var sh=document.querySelector(".sheet");if(sh){sh.remove();return}
 if(document.getElementById("lb")){lbx();return}
 if(click('#app [data-a="hback"],#app [data-a="sqback"],#app [data-a="tsback"],#app [data-a="scback"],#app [data-rv="back"]'))return;
 var t=stack.pop();
 if(!t&&tab!=="home")t="home";
 if(t){ge="";sqe=null;scv="";hv="";sqv="";tsv="";if(t==="rules"&&window.RV)RV.reset();back.busy=1;go(t);back.busy=0;return}
 return "exit"}
window.addEventListener("popstate",function(e){
 if(e.state&&e.state.ga)return; // a picker or the card viewer closed
 if(back()==="exit"){exitAt=Date.now()+2500;toast("Press back again to close the app");
  setTimeout(function(){if(exitAt&&Date.now()>=exitAt){exitAt=0;if(!(history.state&&history.state.ga))guard()}},2600);return}
 exitAt=0;guard()});
// after the Home warning there is no guard; any tap puts it back (before pickers add their own entry)
document.addEventListener("click",function(){if(exitAt){exitAt=0;guard()}},true);
try{if(!(history.state&&history.state.ga))guard()}catch(e){}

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
