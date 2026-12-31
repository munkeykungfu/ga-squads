// The new card design (Steel unit cards, Official match tactics cards): our own pictures, with no Bandai artwork.
// BEING TRIED OUT: only the app's owner sees it (Firestore admins/{uid}, told to us by FB.auth in feedback.js). Everyone else, testers
// included, sees the usual cards. It is remembered on this device (ga-nc-own) so it also works with no signal, and forgotten on signing
// out or with another account. The owner can switch it off and on under Backup and lists > Card images (ga-nc-off).
// To give it to everyone: make owner() return true, and put the small pictures in CORE in sw.js.
// Pictures are in img/cards, made by tools/new-cards/build.js, which also writes the list below: card number -> version of its pictures.
var NC=(function(){
var K={"DX01-A01":"a7169","DX01-T01":"6feaa","DX01-T02":"db729","DX01-T03":"a9541","DX01-T04":"1f9aa","DX01-T05":"ff995","DX01-T06":"6433d","DX01-T07":"72ee6","DX01-T08":"51459","DX01-T09":"b3e2b","DX01-T10":"c37ec","DX01-T11":"40938","DX01-T12":"e98e8","DX01-T13":"d41a5","DX01-T14":"861e9","DX01-T15":"2cb6e","DX01-T16":"70d53","DX01-T17":"98300","DX01-T18":"58330","DX01-T19":"d1ec6","DX01-T20":"2e00d","DX01-T21":"48750","DX01-T22":"fb8c3","DX01-T23":"ce9b5","DX01-T24":"a4a9f","DX01-T25":"f208e","DX01-T26":"de2df","DX01-T27":"2e61e","DX01-T28":"4585f","DX01-T29":"219f6","DX01-T30":"a6fa4","DX01-T31":"cfbcd","DX01-T32":"1c8ec","DX01-T33":"bd8ef","DX01-T34":"b9e0d","DX01-T35":"2f5f4","DX01-T36":"9bab6","DX01-U01":"8980e","DX01-U02":"67e42","DX01-U03":"1d880","DX01-U04":"f89c8","DX01-U05":"f4161","DX01-U06":"a7a18","DX01-U07":"06125","DX01-U08":"09957","DX01-U09":"4356d","DX01-U09A":"99644","DX01-U10":"1b659","DX01-U10A":"907bf","DX01-U11":"811ea","DX01-U12":"e06a8","EX01-T01":"7fd1a","EX01-T02":"f61e3","EX01-T03":"2d4ac","EX01-T04":"39086","EX01-T05":"bf4ab","EX01-T06":"60965","EX01-T07":"1bb91","EX01-T08":"9c1db","EX01-T09":"d9df7","EX01-U01":"27463","EX01-U02":"fcdf3","EX01-U03":"24642","EX02-T01":"289ee","EX02-T02":"bb13f","EX02-T03":"4b8ed","EX02-T04":"21c0d","EX02-T05":"26562","EX02-T06":"d5fad","EX02-T07":"8692a","EX02-T08":"ad8e5","EX02-T09":"21ecd","EX02-U01":"c9a2a","EX02-U01A":"145fd","EX02-U02":"aee1b","EX02-U02A":"1a27e","EX02-U03":"21a3e","EX02-U03A":"329c9","PA01-T01":"12eb6","PA01-T02":"8ed7d","PA01-T03":"8a3b1","PA01-T04":"3662f","PA01-T05":"0a5e7","PA01-T06":"e226e","PA01-T07":"28bbe","PA01-T08":"58bd2","PA01-T09":"ec03d","PA01-U01":"66f4e","PA01-U02":"49fb0","PA01-U03":"22dac","ST01-T01":"09e58","ST01-T02":"56576","ST01-T03":"400ff","ST01-T04":"a5482","ST01-T05":"b4cb2","ST01-T06":"05afc","ST01-T07":"34411","ST01-T08":"2a7af","ST01-T09":"849da","ST01-T10":"ef93f","ST01-T11":"a7eb9","ST01-T12":"ceb23","ST01-T13":"01390","ST01-T14":"e511b","ST01-T15":"cc1fb","ST01-T16":"6f6cd","ST01-T17":"0b3f0","ST01-T18":"fe671","ST01-U01":"77f0a","ST01-U02":"7e3ca","ST01-U03":"848e8","ST01-U04":"cb7d0","ST01-U05":"34c9f","ST01-U06":"370c8"};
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
 return '<span class="nc-t dksy">'+(w?p('<b>'+esc(w.n)+'</b>'+["tl","rng","str"].map(function(i,j){return '<span class="nc-n">'+CW.icon(i)+esc(w.s[j])+'</span>'}).join("")):"")
  +p(CW.tx(tidy(c.e)))+(w?p(CW.tx(tidy(w.e)))+(w.c?p(CW.tx("[Critical] "+tidy(w.c))):""):"")+(c.scn?p(esc(c.scn)+" only"):"")+'</span>'}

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
