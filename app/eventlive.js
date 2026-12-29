// Events: the round timer and the second screen (a full-screen display for a monitor or TV). Same people as events.js. Loaded before events.js.
// Data on the event: mn = minutes in a round (60 if absent) and tm = this round's timer {r round index, len ms in all, left ms left when it was last started, paused or changed,
//  at when it was started (0 = not running), m last change}. Every screen works the countdown out from these, so nothing is sent while it runs.
// tm is merged by its own m, not the event's (merge, used by mergeData): pausing on one screen can never undo a result just entered on another.
// The second screen is the app open in another browser or device signed in to the same account. Both ask the account for changes every 15 seconds (GAsync.pull).
var EL=(function(){
var MIN=60000,WARN=[30,15,5],POLL=15000,KEY="ga-disp";
var el=null,id="",mode="t",sig="",iv=0,last=0,net="",lock=null,idle=0,wide=false;
var I={play:'<path d="M7 5l11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',tv:'<path d="M3 5h18v12H3zM8 21h8"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}

// ---------- the timer (no page code; checked by tools/events-test.js) ----------
function tm(ev){var r=ev.r.length-1,L=(ev.mn||60)*MIN;return ev.tm&&ev.tm.r===r?ev.tm:{r:r,len:L,left:L,at:0,m:0}}
function left(t,n){return Math.max(0,t.at?t.left-Math.max(0,n-t.at):t.left)}
function fresh(t){return!t.at&&t.left===t.len}
// what: go, pause, add (5 minutes), reset
function change(t,what,n){var L=left(t,n),o={r:t.r,len:t.len,left:L,at:t.at?n:0,m:Math.max(n,(t.m||0)+1)};
 if(what==="go")o.at=n;if(what==="pause")o.at=0;if(what==="add"){o.left+=5*MIN;o.len+=5*MIN}if(what==="reset"){o.at=0;o.left=o.len}return o}
// rounded up, so a new timer reads 60:00 and 0:00 means the time really is up
function clock(ms){var s=Math.ceil(ms/1000);return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
// a warning shows for a minute at 30, 15 and 5 minutes left
function warn(t,n){var L=left(t,n);if(!t.at||!L)return 0;return WARN.filter(function(k){return t.len>k*MIN&&L<=k*MIN&&L>(k-1)*MIN})[0]||0}
function next(t,n){var L=left(t,n);return WARN.filter(function(k){return L>k*MIN})[0]||0}
function merge(L,a,b){return(L||[]).map(function(e){var best=e.tm;[a,b].forEach(function(x){(x||[]).forEach(function(o){if(o.id===e.id&&o.tm&&(!best||(o.tm.m||0)>(best.m||0)))best=o.tm})});return best===e.tm?e:Object.assign({},e,{tm:best})})}
function clean(e,o){var ok=function(v){return typeof v==="number"&&isFinite(v)&&v>=0},t=e.tm;if(ok(e.mn)&&e.mn>=5&&e.mn<=300)o.mn=Math.floor(e.mn);
 if(t&&typeof t==="object"&&typeof t.r==="number"&&isFinite(t.r)&&ok(t.len)&&ok(t.left)&&ok(t.at)&&ok(t.m))o.tm={r:Math.floor(t.r),len:t.len,left:t.left,at:t.at,m:t.m};return o}

// ---------- on the Rounds page ----------
function by(i){return(S.ev||[]).filter(function(e){return e.id===i})[0]||null}
function done(ev){return ev.r.length>0&&ev.r[ev.r.length-1].every(function(m){return m.w})}
function pct(t,n){return t.len?Math.round(1000*left(t,n)/t.len)/10:0}
function note(t,n){if(!left(t,n))return"Time’s up";if(fresh(t))return"Not started";var w=warn(t,n),x=next(t,n);return(t.at?"":"Paused. ")+(w?w+" minutes left":x?"Next warning at "+x+":00":"Last few minutes")}
function btn(a,t,c,i){return '<button class="'+(c||"sm")+'" data-a="el'+a+'">'+(i?ic(i):"")+t+'</button>'}
function card(ev){run();var n=now(),t=tm(ev),f=fresh(t),L=left(t,n);
 return '<div class="card eltm" id="eltm" data-i="'+esc(ev.id)+'"><div class="elt"><span class="ell"><span>Round '+ev.r.length+' time left</span><b role="timer">'+clock(L)+'</b></span><span class="elb">'
 +(f?btn("less","−5 min"):"")+(t.at?btn("pause","Pause","sm","pause"):L?btn("go",f?"Start":"Resume","go","play"):"")+btn("add","+5 min")+(f||t.at&&L?"":btn("reset","Reset"))+'</span></div>'
 +'<div class="elbar"><i style="width:'+pct(t,n)+'%"></i></div><p class="mute" id="elnote">'+note(t,n)+'</p></div>'}
function link(ev){return '<div class="card eltv"><p><b>Second screen</b><span class="mute">Shows the timer, tables and results on a monitor or TV. Open GA SQUADS there in another browser or device, sign in to this account, and tap this button on that screen.</span></p><button class="sm" data-a="elopen" data-i="'+esc(ev.id)+'">'+ic("tv")+'Open display</button></div>'}

// ---------- the display ----------
function nm(ev,i){var p=ev.p.filter(function(p){return p.id===i})[0];return p?p.n:"?"}
function vp(m){return typeof m.va==="number"&&typeof m.vb==="number"}
function res(ev,m){return!m.w?"Playing":m.w==="d"?"Draw":nm(ev,m[m.w])+" wins"}
function games(ev){return ev.r[ev.r.length-1].filter(function(m){return m.b})}
function tables(ev){var G=games(ev),B=ev.r[ev.r.length-1].filter(function(m){return!m.b}),h;
 if(G.length<=4)h='<div class="elg" style="--n:'+Math.max(2,G.length)+'">'+G.map(function(m,k){var s=ev.tb[k]||"",z=s&&scnBy(s),row=function(x){return '<p class="eln'+(m.w===x?" w":"")+'"><b>'+esc(nm(ev,m[x]))+'</b>'+(vp(m)?'<b>'+m["v"+x]+'</b>':"")+'</p>'};
   return '<section class="elc'+(z?"":" nomap")+'">'+(z?'<span'+(z.cus?' class="cus"':"")+'><img src="'+esc(scnMap(z))+'" alt=""></span>':"")+'<i aria-label="Table '+(k+1)+'">'+(k+1)+'</i><div><span class="elm">'+(esc(s)||"Table "+(k+1))+'</span>'+row("a")+row("b")+'<span class="elr'+(m.w?" w":"")+'">'+esc(res(ev,m))+'</span></div></section>'}).join("")+'</div>';
 else h=cols(G.map(function(m,k){return '<tr><td class="k">'+(k+1)+'</td><td'+(m.w==="a"?' class="w"':"")+'>'+esc(nm(ev,m.a))+'</td><td'+(m.w==="b"?' class="w"':"")+'>'+esc(nm(ev,m.b))+'</td>'+(G.length>8?"":'<td class="s">'+esc(ev.tb[k]||"")+'</td>')+'<td class="r'+(m.w?" y":"")+'">'+(!m.w?"Playing":vp(m)?m.va+"–"+m.vb:m.w==="d"?"Draw":"Done")+'</td></tr>'}),8,'<th class="k">Table</th><th>Player</th><th>Player</th>'+(G.length>8?"":"<th>Scenario</th>")+'<th class="r">Result</th>');
 return h+(B.length?'<p class="elbye"><b>'+B.map(function(m){return esc(nm(ev,m.a))}).join(", ")+'</b> '+(ev.ty==="fb"&&G.length===1?"sits out this round":"has a bye this round")+'</p>':"")}
// long lists: more columns and smaller rows, so everything fits without scrolling
function cols(R,one,head){var c=R.length<=one?1:R.length<=32?2:3,per=Math.ceil(R.length/c),h="",i;for(i=0;i<c;i++)h+='<table><thead><tr>'+head+'</tr></thead><tbody>'+R.slice(i*per,(i+1)*per).join("")+'</tbody></table>';
 return '<div class="ell2 c'+c+'" style="--c:'+c+';--h:'+Math.min(58,Math.floor(350/per))+'">'+h+'</div>'}
function stand(ev){return cols(EVX.table(ev).map(function(x){return '<tr><td class="k">'+(x.tie?"=":"")+x.pos+'</td><td>'+esc(x.n)+'</td><td class="r">'+x.w+"-"+x.d+"-"+x.l+'</td><td class="r y">'+x.mp+'</td></tr>'}),7,'<th class="k"></th><th>Player</th><th class="r">W-D-L</th><th class="r">Points</th>')}
function wait(ev){return '<div class="elw"><p>'+(ev.p.length?"Pairings coming up":"Players will appear here")+'</p><ul>'+ev.p.filter(function(p){return!p.dr}).map(function(p){return "<li>"+esc(p.n)+"</li>"}).join("")+'</ul></div>'}
function paint(){var ev=by(id);if(!el)return;if(!ev)return shut();var n=now(),r=ev.r.length,t=tm(ev),fin=done(ev),L=left(t,n),st=EV.st(ev)&&r>0;if(!st)mode="t";
 var s=JSON.stringify([ev,mode,net,wide,!L]);if(s===sig)return time();sig=s;var f=document.activeElement,fa=f&&el.contains(f)&&f.dataset.a;
 el.innerHTML='<header><div><p><img src="icons/head.png" alt="">'+esc(ev.n)+'</p><h1>'+(mode==="s"?(fin&&r>=ev.rn?"Final standings":"Standings"):r?"Round "+r+" of "+ev.rn:"Starting soon")+'</h1></div>'+(r&&!fin?'<div class="elk"><span></span><b role="timer"></b></div>':r?'<div class="elk"><span class="big">'+(r>=ev.rn?"All rounds played":"Round complete")+'</span></div>':"")+'</header>'
  +(r&&!fin?'<div class="elbar"><i></i></div>':"")+'<main>'+(!r?wait(ev):mode==="s"?stand(ev):tables(ev))+'</main>'
  +'<footer><p class="elb">'+(r&&!fin?(t.at&&L?btn("pause","Pause","sm","pause"):L?btn("go",fresh(t)?"Start":"Resume","sm","play"):"")+btn("add","+5 min"):"")+(st?btn("mode",mode==="s"?"Show tables":"Show standings"):"")+(document.documentElement.requestFullscreen?btn("full",wide?"Leave full screen":"Full screen"):"")+btn("shut","Close")+'</p><p class="elf"><span>'+esc(net)+'</span><span class="pips" aria-hidden="true"><i></i><i></i><i></i></span><b>GA SQUADS</b></p></footer>';
 if(fa){var b=el.querySelector('[data-a="'+fa+'"]');if(b)b.focus()}time()}
function time(){var ev=el&&by(id);if(!ev)return;var k=el.querySelector(".elk b");if(!k)return;var n=now(),t=tm(ev),L=left(t,n),w=warn(t,n);k.textContent=clock(L);el.querySelector(".elbar i").style.width=pct(t,n)+"%";
 var s=el.querySelector(".elk span");s.textContent=!L?"Time’s up":fresh(t)?"Starting soon":!t.at?"Paused":w?w+" minutes left":"Time left";s.className=w?"warn":"";el.querySelector(".elk").className="elk"+(!L?" up":L<=5*MIN?" low":"")}
function open(i){if(el)el.remove();id=i;mode="t";sig="";net="";last=0;el=document.createElement("div");el.className="sheet evd";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Second screen");document.body.appendChild(el);
 ["pointermove","pointerdown","keydown","focusin"].forEach(function(x){el.addEventListener(x,wake)});try{sessionStorage.setItem(KEY,i)}catch(e){}awake();wake();paint();run()}
function shut(){if(el)el.remove();el=null;try{sessionStorage.removeItem(KEY)}catch(e){}clearTimeout(idle);if(lock){lock.release().catch(function(){});lock=null}if(document.fullscreenElement)document.exitFullscreen().catch(function(){})}
// the buttons fade out when nobody is using them; the first tap only brings them back
function wake(){clearTimeout(idle);var x=el;if(!x)return;setTimeout(function(){x.classList.remove("idle")},0);idle=setTimeout(function(){x.classList.add("idle")},6000)}
function awake(){if(el&&navigator.wakeLock&&document.visibilityState==="visible")navigator.wakeLock.request("screen").then(function(l){if(el)lock=l;else l.release()}).catch(function(){})}

// ---------- once a second: the countdown, and every 15 seconds a look for changes from the other screen ----------
function run(){if(!iv)iv=setInterval(tick,500)}
function tick(){if(el&&!document.body.contains(el))shut();// closed with the phone's Back
 var c=$("#eltm");if(!c&&!el){clearInterval(iv);iv=0;return}
 if(c){var ev=by(c.dataset.i);if(ev&&ev.r.length){var n=now(),t=tm(ev),L=left(t,n),b=c.querySelector("[role=timer]");if(!L&&b.textContent!=="0:00"){R()}else{b.textContent=clock(L);c.querySelector(".elbar i").style.width=pct(t,n)+"%";$("#elnote").textContent=note(t,n);c.classList.toggle("low",L<=5*MIN)}}}
 paint();
 if(now()-last>=POLL&&document.visibilityState==="visible"){last=now();look()}}
function look(){if(!window.GAsync||!GAsync.pull)return said("");GAsync.pull().then(said,function(){said("off")})}
function said(k){net=k==="ok"?"":k==="off"?"No connection. The timer keeps running.":k==="out"?"Not signed in, so this screen won’t follow your other one.":net;paint()}
// sync.js calls this when changes arrive. A page that is being typed in or has a box open is left alone
function synced(){paint();var f=document.activeElement;if(tab==="ev"&&$("#eltm,.eltv")&&!$("#lb")&&!$(".evscan")&&!(f&&/^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName)))R()}

document.addEventListener("click",function(e){var b=e.target.closest("button"),a=b&&b.dataset.a;if(!a||a.slice(0,2)!=="el")return;
 if(a==="elopen")return open(b.dataset.i);
 if(a==="elshut")return shut();
 if(a==="elmode"){mode=mode==="s"?"t":"s";return paint()}
 if(a==="elfull"){if(document.fullscreenElement)document.exitFullscreen().catch(function(){});else document.documentElement.requestFullscreen().catch(function(){});return}
 var c=b.closest("#eltm"),ev=by(c?c.dataset.i:id);if(!ev||!ev.r.length)return;var t=tm(ev);
 // before the start, −5 and +5 set the length of every round to come
 if(fresh(t)&&(a==="elless"||a==="eladd")&&c){ev.mn=Math.max(5,Math.min(300,Math.round(t.len/MIN)+(a==="eladd"?5:-5)));ev.m=now();if(ev.tm)ev.tm={r:-1,len:0,left:0,at:0,m:Math.max(now(),ev.tm.m+1)}}
 else{var k=a.slice(2);if(["go","pause","add","reset"].indexOf(k)<0)return;ev.tm=change(t,k,now())}
 save();paint();if(tab==="ev"&&$("#eltm")){var h=c&&document.activeElement===b;R();if(h){var x=$('#eltm [data-a="'+a+'"]')||$("#eltm button");if(x)x.focus({preventScroll:true})}}});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&el){awake();last=0}});
document.addEventListener("fullscreenchange",function(){wide=!!document.fullscreenElement;paint()});
// a reload on the second screen goes straight back to the display
window.addEventListener("load",function(){var i="";try{i=sessionStorage.getItem(KEY)}catch(e){}if(i&&FB.evt()&&by(i))open(i)});
return{tm:tm,left:left,fresh:fresh,change:change,clock:clock,warn:warn,next:next,merge:merge,clean:clean,card:card,link:link,synced:synced}})();
