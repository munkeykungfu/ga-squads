// The new card design (Steel unit cards, Official match tactics cards): our own pictures, with no Bandai artwork.
// BEING TRIED OUT: only the app's owner sees it (Firestore admins/{uid}, told to us by FB.auth in feedback.js). Everyone else, testers
// included, sees the usual cards. It is remembered on this device (ga-nc-own) so it also works with no signal, and forgotten on signing
// out or with another account. The owner can switch it off and on under Backup and lists > Card images (ga-nc-off).
// To give it to everyone: make owner() return true, and put the small pictures in CORE in sw.js.
// Pictures are in img/cards, made by tools/new-cards/build.js, which also writes the list below: card number -> version of its pictures.
var NC=(function(){
var K={"DX01-A01":"ba9e1","DX01-T01":"96a52","DX01-T02":"431b7","DX01-T03":"dd658","DX01-T04":"14407","DX01-T05":"b4d41","DX01-T06":"edeb4","DX01-T07":"e311c","DX01-T08":"24f12","DX01-T09":"cee06","DX01-T10":"f897b","DX01-T11":"fafed","DX01-T12":"cbb58","DX01-T13":"523c1","DX01-T14":"b0fd4","DX01-T15":"11d4a","DX01-T16":"7a130","DX01-T17":"c540a","DX01-T18":"eb8d6","DX01-T19":"3f6c1","DX01-T20":"c599f","DX01-T21":"9f9e8","DX01-T22":"84318","DX01-T23":"67f97","DX01-T24":"bc797","DX01-T25":"0a93a","DX01-T26":"b345f","DX01-T27":"54caa","DX01-T28":"38fae","DX01-T29":"51564","DX01-T30":"b3f80","DX01-T31":"23e6c","DX01-T32":"efce5","DX01-T33":"2b53f","DX01-T34":"36d80","DX01-T35":"f6cf9","DX01-T36":"56c08","DX01-U01":"6a3a6","DX01-U02":"0354d","DX01-U03":"59e08","DX01-U04":"c31c3","DX01-U05":"5670b","DX01-U06":"93954","DX01-U07":"22a51","DX01-U08":"18d5c","DX01-U09":"d86f3","DX01-U09A":"4d47c","DX01-U10":"4d546","DX01-U10A":"c1914","DX01-U11":"60aa4","DX01-U12":"288d8","EX01-T01":"6da65","EX01-T02":"55067","EX01-T03":"ff3b7","EX01-T04":"aef08","EX01-T05":"0b611","EX01-T06":"e932d","EX01-T07":"40fb1","EX01-T08":"1117e","EX01-T09":"1973c","EX01-U01":"3fd8c","EX01-U02":"abdca","EX01-U03":"3d9fb","EX02-T01":"e01d1","EX02-T02":"e66db","EX02-T03":"905cb","EX02-T04":"63f96","EX02-T05":"631fd","EX02-T06":"39a9b","EX02-T07":"83480","EX02-T08":"ef84e","EX02-T09":"db688","EX02-U01":"d6ed8","EX02-U01A":"3c03d","EX02-U02":"70e17","EX02-U02A":"2dfdb","EX02-U03":"47e8b","EX02-U03A":"14362","PA01-T01":"ad15f","PA01-T02":"ff8fd","PA01-T03":"f78a4","PA01-T04":"47a70","PA01-T05":"f4bba","PA01-T06":"82384","PA01-T07":"9569b","PA01-T08":"b6d1c","PA01-T09":"a709e","PA01-U01":"29855","PA01-U02":"3102f","PA01-U03":"ba8ec","ST01-T01":"d519d","ST01-T02":"ffa90","ST01-T03":"21a83","ST01-T04":"9aa27","ST01-T05":"9e709","ST01-T06":"49d55","ST01-T07":"b34c8","ST01-T08":"6b60e","ST01-T09":"17f4c","ST01-T10":"8d7d5","ST01-T11":"03d37","ST01-T12":"c0633","ST01-T13":"dacdd","ST01-T14":"8d6f3","ST01-T15":"c288c","ST01-T16":"3ab72","ST01-T17":"a0449","ST01-T18":"54a93","ST01-U01":"b75c4","ST01-U02":"c3b90","ST01-U03":"62b01","ST01-U04":"c1a4d","ST01-U05":"c486f","ST01-U06":"078d7"};
var HDC="ga-hd",OWN="ga-nc-own",OFF="ga-nc-off";
function get(k){try{return localStorage.getItem(k)||""}catch(e){return""}}
function put(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}}
var own=get(OWN),off=get(OFF);
function owner(){return!!own}
function on(){return owner()&&!off}
function has(k){return on()&&K.hasOwnProperty(k)}
// a picture of card k: "" the card, "r" rules side, "p" a unit as a playing card, "s" small
function src(k,f){return"img/cards/"+k+(f?"-"+f:"")+".webp?"+K[k]}
function isTok(k){return((window.CD||{})[k]||{}).kind==="token"}
function isU(k){return/-U/.test(k)&&!isTok(k)}
// the small picture of any card: the new one, or the usual one
function th(k){return has(k)?src(k,"s"):"img/"+k+".jpg"}
// pictures the card viewer doesn't show, so "Save all card images" keeps them too
function more(){return on()?Object.keys(K).reduce(function(a,k){a.push(src(k,"s"));if(isU(k))a.push(src(k,"p"));return a},[]):[]}

// all the wording of a tactics card, for beside its small picture. Spans, because it can be inside a button
function tidy(s){return String(s||"").replace(/([,.])(?=[A-Za-z(])/g,"$1 ")}
function words(k){var c=(window.CD||{})[k],w,p=function(h){return h?'<span class="nc-p">'+h+'</span>':""};if(!has(k)||isU(k)||isTok(k)||!c)return"";w=(c.w||[])[0];
 return '<span class="nc-t">'+(w?p('<b>'+esc(w.n)+'</b>'+["tl","rng","fistb"].map(function(i,j){return '<span class="nc-n">'+GSYM.icon(i)+esc(w.s[j])+'</span>'}).join("")):"")
  +p(GSYM.tx(esc(tidy(c.e))))+(w?p(GSYM.tx(esc(tidy(w.e))))+(w.c?p(GSYM.tx("[Critical] "+esc(tidy(w.c)))):""):"")+(c.scn?p(esc(c.scn)+" only"):"")+'</span>'}

// keep the small pictures on this device, so squads and lists work with no signal; drop pictures of older versions
var busy=false;
function keep(){if(busy||!on()||!window.caches||!navigator.serviceWorker||!navigator.serviceWorker.controller)return;busy=true;
 caches.open(HDC).then(function(c){return c.keys().then(function(R){var have={},end=function(){busy=false};
  R.forEach(function(r){var m=/\/img\/cards\/([A-Z0-9-]+?)(-[rps])?\.webp\?(\w+)$/.exec(r.url);if(!m)return;if(K[m[1]]===m[3])have[m[1]+(m[2]||"")]=1;else c.delete(r)});
  var q=Object.keys(K).filter(function(k){return!have[k+"-s"]}),next=function(){var k=q.shift();if(!k||!on())return;return fetch(src(k,"s")).then(function(r){return r.ok?c.put(src(k,"s"),r):0}).then(next)};
  return Promise.all([next(),next(),next()]).then(end,end)})}).catch(function(){busy=false})}
// redraw the page, unless something is being filled in (it changes the next time the page opens)
function show(){if(!(tab==="log"||tab==="sq"&&sqe!==null||tab==="tour"&&tse!==null||/^(cw|sw|fb|prac|ev|dice)$/.test(tab)||document.getElementById("lb")||document.getElementById("pk")))R();keep()}
// isAdmin: true, false, or null when the check failed (no signal): then the same account keeps what it had
function auth(isAdmin,uid){var o=own;if(isAdmin)own=uid||"1";else if(isAdmin!==null||own!==uid)own="";if(o===own)return;put(OWN,own);if(!!o!==!!own)show()}
// the owner's switch, on Backup and lists
function sw(){return owner()?'<div class="cchip"><div><b>New card design</b><span>Only you can see this while it’s being tried out.</span></div>'+swBtn(!off,"ncsw","New card design")+'</div>':""}
document.addEventListener("click",function(e){var b=e.target.closest("[data-a=ncsw]");if(!b)return;off=off?"":"1";put(OFF,off);R();keep()});
// a small picture that isn't on this device yet, with no signal: use the usual one
document.addEventListener("error",function(e){var m=e.target.tagName==="IMG"&&/img\/cards\/([A-Z0-9-]+)-s\.webp/.exec(e.target.src);if(m)e.target.src=isTok(m[1])?CV.tokImg(m[1]):"img/"+m[1]+".jpg"},true);
window.addEventListener("load",function(){setTimeout(keep,4000)});
return{on:on,has:has,src:src,th:th,more:more,words:words,auth:auth,sw:sw}})();
