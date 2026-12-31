// The new card design (Steel unit cards, Official match tactics cards): our own pictures, with no Bandai artwork.
// BEING TRIED OUT: only the app's owner sees it (Firestore admins/{uid}, told to us by FB.auth in feedback.js). Everyone else, testers
// included, sees the usual cards. It is remembered on this device (ga-nc-own) so it also works with no signal, and forgotten on signing
// out or with another account. The owner can switch it off and on under Backup and lists > Card images (ga-nc-off).
// To give it to everyone: make owner() return true, and put the small pictures in CORE in sw.js.
// Pictures are in img/cards, made by tools/new-cards/build.js, which also writes the list below: card number -> version of its pictures.
var NC=(function(){
var K={"DX01-T01":"61100","DX01-T02":"381cb","DX01-T03":"a6cea","DX01-T04":"9a2d7","DX01-T05":"0388a","DX01-T06":"9e077","DX01-T07":"da621","DX01-T08":"bf7c2","DX01-T09":"8787f","DX01-T10":"9249b","DX01-T11":"26daa","DX01-T12":"afe63","DX01-T13":"508a9","DX01-T14":"f8936","DX01-T15":"a80a5","DX01-T16":"28ad4","DX01-T17":"c2391","DX01-T18":"b23c1","DX01-T19":"e5839","DX01-T20":"1196d","DX01-T21":"1cf89","DX01-T22":"d688a","DX01-T23":"d784a","DX01-T24":"eb0d7","DX01-T25":"c3448","DX01-T26":"679b0","DX01-T27":"03424","DX01-T28":"e10bd","DX01-T29":"5a05c","DX01-T30":"c050b","DX01-T31":"1d50c","DX01-T32":"41717","DX01-T33":"ff53a","DX01-T34":"f1e70","DX01-T35":"1f658","DX01-T36":"e8cde","DX01-U01":"26128","DX01-U02":"12f23","DX01-U03":"0fc81","DX01-U04":"3ee08","DX01-U05":"4d434","DX01-U06":"8bf71","DX01-U07":"01e88","DX01-U08":"60c9d","DX01-U09":"b0983","DX01-U09A":"967f1","DX01-U10":"8e21b","DX01-U11":"e95c5","DX01-U12":"e83da","EX01-T01":"dd598","EX01-T02":"8afda","EX01-T03":"f1e4d","EX01-T04":"ddb23","EX01-T05":"6ba74","EX01-T06":"48aa4","EX01-T07":"755ad","EX01-T08":"37bfb","EX01-T09":"cab0f","EX01-U01":"46a5c","EX01-U02":"354f4","EX01-U03":"a6de9","EX02-T01":"ef686","EX02-T02":"effb6","EX02-T03":"3242e","EX02-T04":"f0348","EX02-T05":"e8d9e","EX02-T06":"467d5","EX02-T07":"aeba4","EX02-T08":"99b27","EX02-T09":"efe24","EX02-U01":"cb6ed","EX02-U02":"1d986","EX02-U03":"b57cc","PA01-T01":"5b9eb","PA01-T02":"4e103","PA01-T03":"a7041","PA01-T04":"3d1b8","PA01-T05":"cee8d","PA01-T06":"065ca","PA01-T07":"0c56a","PA01-T08":"8a4c4","PA01-T09":"d7138","PA01-U01":"a058a","PA01-U02":"74cc1","PA01-U03":"0ef58","ST01-T01":"bfe79","ST01-T02":"8e1e2","ST01-T03":"91c00","ST01-T04":"4c376","ST01-T05":"a4487","ST01-T06":"fcabf","ST01-T07":"af31f","ST01-T08":"ea248","ST01-T09":"79c44","ST01-T10":"497c7","ST01-T11":"475e7","ST01-T12":"1b1de","ST01-T13":"a93ad","ST01-T14":"ea2c2","ST01-T15":"482ae","ST01-T16":"678ff","ST01-T17":"4bd78","ST01-T18":"c0fb5","ST01-U01":"8f54b","ST01-U02":"45dbc","ST01-U03":"e0ae5","ST01-U04":"c432d","ST01-U05":"8b47b","ST01-U06":"82a01"};
var HDC="ga-hd",OWN="ga-nc-own",OFF="ga-nc-off";
function get(k){try{return localStorage.getItem(k)||""}catch(e){return""}}
function put(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}}
var own=get(OWN),off=get(OFF);
function owner(){return!!own}
function on(){return owner()&&!off}
function has(k){return on()&&K.hasOwnProperty(k)}
// a picture of card k: "" the card, "r" rules side, "p" a unit as a playing card, "s" small
function src(k,f){return"img/cards/"+k+(f?"-"+f:"")+".webp?"+K[k]}
function isU(k){return/-U/.test(k)}
// the small picture of any card: the new one, or the usual one
function th(k){return has(k)?src(k,"s"):"img/"+k+".jpg"}
// pictures the card viewer doesn't show, so "Save all card images" keeps them too
function more(){return on()?Object.keys(K).reduce(function(a,k){a.push(src(k,"s"));if(isU(k))a.push(src(k,"p"));return a},[]):[]}

// all the wording of a tactics card, for beside its small picture. Spans, because it can be inside a button
function tidy(s){return String(s||"").replace(/([,.])(?=[A-Za-z(])/g,"$1 ")}
function words(k){var c=(window.CD||{})[k],w,p=function(h){return h?'<span class="nc-p">'+h+'</span>':""};if(!has(k)||isU(k)||!c)return"";w=(c.w||[])[0];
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
document.addEventListener("error",function(e){var m=e.target.tagName==="IMG"&&/img\/cards\/([A-Z0-9-]+)-s\.webp/.exec(e.target.src);if(m)e.target.src="img/"+m[1]+".jpg"},true);
window.addEventListener("load",function(){setTimeout(keep,4000)});
return{on:on,has:has,src:src,th:th,more:more,words:words,auth:auth,sw:sw}})();
