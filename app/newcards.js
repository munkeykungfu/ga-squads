// The new card design (Steel unit cards, Official match tactics cards): our own pictures, with no Bandai artwork.
// BEING TRIED OUT: only the app's owner sees it (Firestore admins/{uid}, told to us by FB.auth in feedback.js). Everyone else, testers
// included, sees the usual cards. It is remembered on this device (ga-nc-own) so it also works with no signal, and forgotten on signing
// out or with another account. The owner can switch it off and on under Backup and lists > Card images (ga-nc-off).
// To give it to everyone: make owner() return true, and put the small pictures in CORE in sw.js.
// Pictures are in img/cards, made by tools/new-cards/build.js, which also writes the list below: card number -> version of its pictures.
var NC=(function(){
var K={"DX01-T01":"f3014","DX01-T02":"e95df","DX01-T03":"945c7","DX01-T04":"11c51","DX01-T05":"0f82e","DX01-T06":"01e00","DX01-T07":"8777a","DX01-T08":"259ae","DX01-T09":"6a3c0","DX01-T10":"7480e","DX01-T11":"3ba93","DX01-T12":"42ef4","DX01-T13":"94cf7","DX01-T14":"8f389","DX01-T15":"413dc","DX01-T16":"94644","DX01-T17":"63601","DX01-T18":"03d70","DX01-T19":"7ba1f","DX01-T20":"37712","DX01-T21":"ca2c2","DX01-T22":"f57f7","DX01-T23":"0c0be","DX01-T24":"d3ddb","DX01-T25":"36a0f","DX01-T26":"eb0e5","DX01-T27":"a4615","DX01-T28":"2bf58","DX01-T29":"9f6fa","DX01-T30":"a3af0","DX01-T31":"75fac","DX01-T32":"63b0f","DX01-T33":"1430e","DX01-T34":"94759","DX01-T35":"9c124","DX01-T36":"88b00","DX01-U01":"0ca18","DX01-U02":"20897","DX01-U03":"49c81","DX01-U04":"244fa","DX01-U05":"482c0","DX01-U06":"128d7","DX01-U07":"56682","DX01-U08":"3aea2","DX01-U09":"35319","DX01-U09A":"f6f54","DX01-U10":"976de","DX01-U11":"89ad0","DX01-U12":"cb603","EX01-T01":"890df","EX01-T02":"487bc","EX01-T03":"982ce","EX01-T04":"5b9bc","EX01-T05":"b5f8d","EX01-T06":"9f297","EX01-T07":"2335b","EX01-T08":"129a8","EX01-T09":"13d70","EX01-U01":"f925a","EX01-U02":"e344a","EX01-U03":"5d5ec","EX02-T01":"eedc5","EX02-T02":"1ff8c","EX02-T03":"62fb6","EX02-T04":"ff4f9","EX02-T05":"fa4a9","EX02-T06":"eeb49","EX02-T07":"cddbd","EX02-T08":"20f73","EX02-T09":"2ea20","EX02-U01":"98c17","EX02-U02":"e282f","EX02-U03":"c585f","PA01-T01":"d4793","PA01-T02":"00d9b","PA01-T03":"b3192","PA01-T04":"e90a8","PA01-T05":"c4282","PA01-T06":"628cd","PA01-T07":"2ad47","PA01-T08":"a8dec","PA01-T09":"35e96","PA01-U01":"bc347","PA01-U02":"2492c","PA01-U03":"3a479","ST01-T01":"d2a74","ST01-T02":"323ab","ST01-T03":"c95f8","ST01-T04":"7a5b8","ST01-T05":"2916e","ST01-T06":"7537d","ST01-T07":"2f8ec","ST01-T08":"c73ff","ST01-T09":"1533f","ST01-T10":"80b90","ST01-T11":"8d7c4","ST01-T12":"51c67","ST01-T13":"4865c","ST01-T14":"65cd1","ST01-T15":"6d98f","ST01-T16":"9e0ea","ST01-T17":"e8e1d","ST01-T18":"57e00","ST01-U01":"285eb","ST01-U02":"d248f","ST01-U03":"1f131","ST01-U04":"95fb0","ST01-U05":"cb646","ST01-U06":"07877"};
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
