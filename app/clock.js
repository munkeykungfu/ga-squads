// Chess clock: Red and Blue each get their own time (30 minutes unless changed). The phone lies between the players, so
// Red's half is upside down. Tapping the lit side stops it and starts the other player's time.
// It is used in two places, each with its own clock (CTX):
//  g  a game in the score tracker. score.js asks "Use a chess clock?" once per game; the clock is T.ck there and is kept on the
//     phone with the game in progress (hand.js, ga-hand). A small clock (dock) sits at the foot of the tracker.
//  s  Chess clock in the menu, for games that aren't logged. Kept on the phone (ga-clock).
// A clock is {len: ms each to begin with, left:[red,blue] ms at the last change, on: whose turn (0 red, 1 blue, -1 tap who goes first),
//  at: when it was started (0 = stopped)}, plus r and pv, which score.js uses round the end of a Phase. The time left is worked out
//  from at, so it stays right if the phone locks or the app is closed.
// Loaded before score.js. The full screen is a .sheet for the menu's clock, so nav.js closes it with Back; over the tracker it adds
// its own history entry, like Dice.
var CK=(function(){
var MIN=60000,DEF=30,MAX=90,PICK=[20,25,30,45,60],KEY="ga-clock",NM=["Red","Blue"],CTX={},DLG=null,iv=0,lock=null,asking=false;
var SVG={pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="M7 5l11 7-11 7z"/>',time:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',reset:'<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.500h4.500"/>',score:'<path d="M5 20V10M12 20V4M19 20v-7"/>',big:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+SVG[k]+'</svg>'}

// ---------- the clock (no page code; checked by tools/clock-test.js) ----------
function fresh(min){var L=Math.min(MAX,Math.max(1,Math.round(min===undefined?DEF:min)))*MIN;return{len:L,left:[L,L],on:-1,at:0}}
function left(s,i,n){return Math.max(0,s.left[i]-(s.at&&s.on===i?Math.max(0,n-s.at):0))}
function bank(s,n){s.left=[left(s,0,n),left(s,1,n)];s.at=0;return s}
function begun(s){return s.on>=0||s.left[0]!==s.len||s.left[1]!==s.len}
// a tap on side i; true if it did something
function tap(s,i,n){
 if(s.on<0){if(!left(s,i,n))return false;s.on=i;s.at=n;return true}
 var L=left(s,s.on,n);
 if(s.on===i){if(!s.at||!L||!left(s,1-i,n))return false}
 else if(L||!left(s,i,n))return false; // the faded side only works when the other player is out of time
 bank(s,n);s.on=i===s.on?1-i:i;s.at=n;return true}
function pause(s,n){if(s.at)bank(s,n);else if(s.on>=0&&s.left[s.on]>0)s.at=n;return s}
// add or take minutes: both players before the start, one player after it
function add(s,i,d){if(!begun(s))return Object.assign(s,fresh(s.len/MIN+d));s.left[i]=Math.min(MAX*MIN,Math.max(0,s.left[i]+d*MIN));return s}
// a clock read back from the phone: 0 = said no, undefined = not asked (or unreadable)
function clean(o){if(o===0)return 0;var ok=function(v){return typeof v==="number"&&isFinite(v)&&v>=0};
 if(!o||typeof o!=="object"||!ok(o.len)||o.len<MIN||!Array.isArray(o.left)||!ok(o.left[0])||!ok(o.left[1])||!ok(o.at))return undefined;
 var s={len:o.len,left:[o.left[0],o.left[1]],on:o.on===0||o.on===1?o.on:-1,at:o.at};if(s.on<0)s.at=0;if(o.r)s.r=1;if(o.pv===0||o.pv===1)s.pv=o.pv;return s}
// rounded up, so a new clock reads 30:00 and 0:00 means the time really is up
function fmt(ms){var s=Math.ceil(ms/1000);return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}

// ---------- drawing ----------
CTX.s=(function(){var c;return{get:function(){if(!c){try{c=clean(JSON.parse(localStorage.getItem(KEY)||"null"))}catch(e){}c=c||fresh()}return c},set:function(s){c=s},save:function(){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}}})();
function side(i){return '<button type="button" class="cks '+(i?"blue":"red")+'" data-ck="'+i+'"><span class="ckn">'+NM[i]+' player</span><span class="ckt" role="timer"></span><span class="ckm"></span></button>'}
function btn(a,i,t){return '<button type="button" data-ck="'+a+'">'+ic(i)+'<span>'+t+'</span></button>'}
var PZ='<button type="button" class="ckpz" data-ck="pause"></button>';
function dock(){return '<div class="ckdock" data-ckx="g"><div class="ck2">'+side(0)+side(1)+'</div><div class="ckc">'+PZ+btn("big","big","Big clock")+'</div></div>'}
function digits(t){return (t.length<5?"0"+t:t).split("").map(function(c){return '<i'+(c===":"?' class="c"':'')+'>'+c+'</i>'}).join("")}
function draw(r){var x=r.dataset.ckx,s=CTX[x]&&CTX[x].get(),n=Date.now();if(!s)return;var go=s.on>=0;
 if(s.at&&!left(s,s.on,n)){bank(s,n);CTX[x].save();vib([200,100,200])}
 r.querySelectorAll(".cks").forEach(function(b){var i=+b.dataset.ck,L=left(s,i,n),on=s.on===i,out=!L,t=b.querySelector(".ckt"),v=fmt(L),m=b.querySelector(".ckm");
  b.classList.toggle("on",on);b.classList.toggle("stop",on&&!s.at&&!out);b.classList.toggle("low",on&&L<=5*MIN);
  if(t.dataset.v!==v){t.dataset.v=v;t.innerHTML=digits(v);t.setAttribute("aria-label",v)}
  var w=out?"Out of time":!go?"Tap if you go first":on?(s.at?"Tap when you’re done":"Paused"):!left(s,1-i,n)?"Tap to carry on":"Waiting";if(m.textContent!==w)m.textContent=w});
 var p=r.querySelector(".ckpz"),k=s.at||!go?"pause":"play";if(p.dataset.k!==k){p.dataset.k=k;p.innerHTML=ic(k)+'<span>'+(k==="play"?"Resume":"Pause")+'</span>'}
 p.disabled=!go||!left(s,s.on,n);var z=r.querySelector("[data-ck=reset]");if(z)z.disabled=!begun(s)}
function roots(){return document.querySelectorAll("[data-ckx]")}
function paint(){roots().forEach(draw);if(!iv&&roots().length)iv=setInterval(tick,200);awake()}
function tick(){if(DLG&&!document.body.contains(DLG.el))shutDlg(); // closed with the phone's Back
 var R=roots();if(!R.length){clearInterval(iv);iv=0}R.forEach(draw);awake()}
// keep the screen on while a clock is showing
function awake(){var want=roots().length>0&&document.visibilityState==="visible";
 if(!want){if(lock){lock.release().catch(function(){});lock=null}return}
 if(lock||asking||!navigator.wakeLock)return;asking=true;
 navigator.wakeLock.request("screen").then(function(l){lock=l;asking=false;l.addEventListener("release",function(){if(lock===l)lock=null})}).catch(function(){setTimeout(function(){asking=false},10000)})}
function vib(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}

// ---------- the full screen ----------
function el(){return document.getElementById("ckb")}
function open(x){if(el())return;var d=document.createElement("div");d.id="ckb";d.dataset.ckx=x;d.className=x==="s"?"sheet":"";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Chess clock");d.tabIndex=-1;
 d.innerHTML='<section class="ckf">'+side(0)+'<div class="ckc">'+PZ+(x==="g"?btn("close","score","Scores"):"")+btn("time","time","Time")+btn("reset","reset","Reset")+(x==="s"?btn("close","x","Close"):"")+'</div>'+side(1)+'</section>';
 document.body.appendChild(d);if(x==="g")try{history.pushState({pk:1,ck:1},"")}catch(e){}d.focus();paint()}
function shut(){if(DLG)shutDlg();var d=el();if(d)d.remove();paint();var b=document.querySelector('.ckdock [data-ck="big"]');if(b)b.focus({preventScroll:true})}
function done(){var s=history.state;if(s&&s.ck)history.back();else shut()}
window.addEventListener("popstate",function(){var d=el();if(d&&d.dataset.ckx==="g"&&!(history.state&&history.state.ck))shut()});

// ---------- Time and Reset ----------
// the clock stops while a box is open, and carries on when it is closed
function box(x,kind){var s=CTX[x].get(),was=!!s.at,d=document.createElement("div");bank(s,Date.now());CTX[x].save();d.className="sheet mid ckbox";DLG={el:d,x:x,k:kind,was:was};
 d.addEventListener("click",function(e){if(e.target===d)shutDlg()});fill();document.body.insertBefore(d,el());paint();d.querySelector("[data-ck=ok]").focus()}
function fill(){var s=CTX[DLG.x].get(),b=function(a,t,l,c){return '<button type="button" class="'+(c||"sm")+'" data-ck="'+a+'"'+(l?' aria-label="'+l+'"':"")+'>'+t+'</button>'},h;
 if(DLG.k==="reset")h='<h3 id="ckh">Reset both clocks?</h3><p>Red has '+fmt(s.left[0])+' left and Blue has '+fmt(s.left[1])+'. Both go back to '+fmt(s.len)+', and you can’t undo it.'+(DLG.x==="g"?" The scores stay as they are.":"")+'</p><div class="bt2">'+b("ok","Keep playing")+b("yes","Reset","","go dz")+'</div>';
 else if(begun(s))h='<h3 id="ckh">Change the time</h3><p>The clock has been used, so this adds or takes a minute for one player.</p>'+[0,1].map(function(i){return '<div class="ckrow"><span>'+NM[i]+'</span>'+b("less"+i,"−1",NM[i]+": one minute less")+'<b>'+fmt(s.left[i])+'</b>'+b("more"+i,"+1",NM[i]+": one minute more")+'</div>'}).join("")+'<div class="bt2">'+b("ok","Done","","go")+'</div>';
 else h='<h3 id="ckh">Time for each player</h3><div class="ckrow">'+b("less0","−1","One minute less")+'<b>'+Math.round(s.len/MIN)+' min</b>'+b("more0","+1","One minute more")+'</div>'+picks(s,"ck")+'<div class="bt2">'+b("ok","Done","","go")+'</div>';
 DLG.el.innerHTML='<div role="'+(DLG.k==="reset"?"alertdialog":"dialog")+'" aria-modal="true" aria-labelledby="ckh">'+h+'</div>'}
// the quick choices of minutes, also used by the score tracker's question
function picks(s,at){var m=Math.round(s.len/MIN);return '<div class="ckpick" role="group" aria-label="Minutes for each player">'+PICK.map(function(n){return '<button type="button" '+(at==="ck"?'data-ck="min" ':'data-a="tkckm" ')+'data-v="'+n+'" aria-pressed="'+(n===m)+'">'+n+'</button>'}).join("")+'</div>'}
function shutDlg(){var D=DLG;if(!D)return;DLG=null;D.el.remove();var s=CTX[D.x].get();if(s&&D.was&&s.on>=0&&s.left[s.on]>0)s.at=Date.now();CTX[D.x].save();paint();var b=el()&&el().querySelector('[data-ck="'+D.k+'"]');if(b)b.focus()}

document.addEventListener("click",function(e){var b=e.target.closest("button[data-ck]");if(!b||b.disabled)return;var a=b.dataset.ck,c;
 if(a==="menu"){var x=document.getElementById("dclose");if(x)x.click();if(!(window.ST&&ST.toClock()))open("s");return}
 if(DLG&&DLG.el.contains(b)){c=CTX[DLG.x];var s=c.get();if(a==="ok")return shutDlg();
  if(a==="yes"){c.set(fresh(s.len/MIN));DLG.was=false;return shutDlg()}
  if(a==="min")c.set(fresh(+b.dataset.v));else add(s,+a.slice(4),a.slice(0,4)==="more"?1:-1);
  c.save();fill();paint();var f=DLG.el.querySelector('[data-ck="'+a+'"]'+(b.dataset.v?'[data-v="'+b.dataset.v+'"]':""));if(f)f.focus();return}
 var r=b.closest("[data-ckx]");if(!r)return;c=CTX[r.dataset.ckx];
 if(a==="big")return open("g");if(a==="close")return done();if(a==="time"||a==="reset")return box(r.dataset.ckx,a);
 if(a==="pause")pause(c.get(),Date.now());else if(tap(c.get(),+a,Date.now()))vib(30);else return;
 c.save();paint()});
document.addEventListener("keydown",function(e){if(e.key!=="Escape"||!DLG&&!el())return;e.stopImmediatePropagation();if(DLG)shutDlg();else done()},true);
document.addEventListener("visibilitychange",function(){if(roots().length)paint()});
return{fresh:fresh,left:left,bank:bank,begun:begun,tap:tap,pause:pause,add:add,clean:clean,fmt:fmt,ctx:CTX,dock:dock,picks:picks,open:open,paint:paint};
})();
