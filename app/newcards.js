// The new card design (Steel unit cards, Official match tactics cards): our own pictures, with no Bandai artwork.
// BEING TRIED OUT: only the app's owner sees it (Firestore admins/{uid}, told to us by FB.auth in feedback.js). Everyone else, testers
// included, sees the usual cards. It is remembered on this device (ga-nc-own) so it also works with no signal, and forgotten on signing
// out or with another account. The owner can switch it off and on under Backup and lists > Card images (ga-nc-off).
// To give it to everyone: make owner() return true, and put the small pictures in CORE in sw.js.
// Pictures are in img/cards, made by tools/new-cards/build.js, which also writes the list below: card number -> version of its pictures.
var NC=(function(){
var K={"DX01-A01":"ac56e","DX01-T01":"3375d","DX01-T02":"3db04","DX01-T03":"0af14","DX01-T04":"8b05e","DX01-T05":"d8a7f","DX01-T06":"ec482","DX01-T07":"1c220","DX01-T08":"bfa55","DX01-T09":"c4c38","DX01-T10":"d8a7d","DX01-T11":"45988","DX01-T12":"1e771","DX01-T13":"5987a","DX01-T14":"c09e0","DX01-T15":"6194a","DX01-T16":"7de0f","DX01-T17":"a2dde","DX01-T18":"a7160","DX01-T19":"2002a","DX01-T20":"e93ca","DX01-T21":"ca6f9","DX01-T22":"a4368","DX01-T23":"59ed6","DX01-T24":"4cb49","DX01-T25":"c674e","DX01-T26":"b02f3","DX01-T27":"4496a","DX01-T28":"5359f","DX01-T29":"b0caa","DX01-T30":"20d56","DX01-T31":"4fa21","DX01-T32":"7dc7d","DX01-T33":"2f466","DX01-T34":"3096f","DX01-T35":"f9805","DX01-T36":"45101","DX01-U01":"7f92a","DX01-U02":"93a63","DX01-U03":"9dc08","DX01-U04":"7cd14","DX01-U05":"db1f4","DX01-U06":"b707b","DX01-U07":"b9843","DX01-U08":"14ccf","DX01-U09":"9adc4","DX01-U09A":"9106b","DX01-U10":"8ed4b","DX01-U10A":"0e58a","DX01-U11":"56197","DX01-U12":"52702","EX01-T01":"a1942","EX01-T02":"49bbc","EX01-T03":"8b3f6","EX01-T04":"f5398","EX01-T05":"b64ee","EX01-T06":"e772f","EX01-T07":"e2d25","EX01-T08":"d7436","EX01-T09":"3ab02","EX01-U01":"1bf1d","EX01-U02":"30498","EX01-U03":"b0ae1","EX02-T01":"dd835","EX02-T02":"0e85e","EX02-T03":"7deca","EX02-T04":"e54b9","EX02-T05":"7f1ba","EX02-T06":"806d5","EX02-T07":"3abc3","EX02-T08":"6b7d7","EX02-T09":"7165a","EX02-U01":"23524","EX02-U01A":"d3f15","EX02-U02":"b4650","EX02-U02A":"629e6","EX02-U03":"08553","EX02-U03A":"61f70","PA01-T01":"b230f","PA01-T02":"b38b4","PA01-T03":"214f0","PA01-T04":"fd6c5","PA01-T05":"cf26d","PA01-T06":"e6fa8","PA01-T07":"bbf36","PA01-T08":"2f6ba","PA01-T09":"6fdb5","PA01-U01":"951ef","PA01-U02":"8996e","PA01-U03":"9f69d","ST01-T01":"d1e05","ST01-T02":"3a5e0","ST01-T03":"778cc","ST01-T04":"f960e","ST01-T05":"17f5d","ST01-T06":"87b4a","ST01-T07":"3b4bf","ST01-T08":"581d3","ST01-T09":"eebb1","ST01-T10":"fdcd8","ST01-T11":"b159e","ST01-T12":"92218","ST01-T13":"24ee5","ST01-T14":"ef051","ST01-T15":"1d95b","ST01-T16":"2dd1e","ST01-T17":"ce1a7","ST01-T18":"da482","ST01-U01":"bba4a","ST01-U02":"ccf6c","ST01-U03":"16f8d","ST01-U04":"40444","ST01-U05":"3f5b7","ST01-U06":"d10ca"};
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
