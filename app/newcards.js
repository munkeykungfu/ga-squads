// The new card design (Steel unit cards, Official match tactics cards): our own pictures, with no Bandai artwork.
// BEING TRIED OUT: only the app's owner sees it (Firestore admins/{uid}, told to us by FB.auth in feedback.js). Everyone else, testers
// included, sees the usual cards. It is remembered on this device (ga-nc-own) so it also works with no signal, and forgotten on signing
// out or with another account. The owner can switch it off and on under Backup and lists > Card images (ga-nc-off).
// To give it to everyone: make owner() return true, and put the small pictures in CORE in sw.js.
// Pictures are in img/cards, made by tools/new-cards/build.js, which also writes the list below: card number -> version of its pictures.
var NC=(function(){
var K={"DX01-A01":"79f5a","DX01-T01":"441c9","DX01-T02":"6ee9d","DX01-T03":"75c1b","DX01-T04":"0523d","DX01-T05":"7559e","DX01-T06":"ec11d","DX01-T07":"6b978","DX01-T08":"5cbe3","DX01-T09":"9dbae","DX01-T10":"a7e94","DX01-T11":"7cbb0","DX01-T12":"c23ff","DX01-T13":"b39f5","DX01-T14":"ee50c","DX01-T15":"459a9","DX01-T16":"35620","DX01-T17":"7b47f","DX01-T18":"25908","DX01-T19":"73fcd","DX01-T20":"7b042","DX01-T21":"2738b","DX01-T22":"d4de6","DX01-T23":"6be9e","DX01-T24":"181c6","DX01-T25":"2769c","DX01-T26":"ba737","DX01-T27":"92875","DX01-T28":"8b172","DX01-T29":"ac759","DX01-T30":"c40c9","DX01-T31":"d7945","DX01-T32":"a218f","DX01-T33":"ef26d","DX01-T34":"ab2bc","DX01-T35":"1e9d1","DX01-T36":"4aef4","DX01-U01":"cbc80","DX01-U02":"2e2c0","DX01-U03":"e59da","DX01-U04":"2d083","DX01-U05":"1aebc","DX01-U06":"60f0c","DX01-U07":"4b2d3","DX01-U08":"e0f54","DX01-U09":"a9064","DX01-U09A":"c5bd4","DX01-U10":"e05d9","DX01-U10A":"c5505","DX01-U11":"e9304","DX01-U12":"d2971","EX01-T01":"22569","EX01-T02":"86ee7","EX01-T03":"301f6","EX01-T04":"528e2","EX01-T05":"348ab","EX01-T06":"f34e8","EX01-T07":"539b8","EX01-T08":"2f4d1","EX01-T09":"33253","EX01-U01":"41772","EX01-U02":"d5d98","EX01-U03":"6bbd7","EX02-T01":"63651","EX02-T02":"87f93","EX02-T03":"bc137","EX02-T04":"a5fc8","EX02-T05":"86c99","EX02-T06":"94a18","EX02-T07":"5149d","EX02-T08":"ee617","EX02-T09":"3980b","EX02-U01":"ba4f3","EX02-U01A":"c7acb","EX02-U02":"b1163","EX02-U02A":"4b050","EX02-U03":"daad2","EX02-U03A":"e6da6","PA01-T01":"f0259","PA01-T02":"6d36f","PA01-T03":"1ad4e","PA01-T04":"305aa","PA01-T05":"b5dd4","PA01-T06":"0fd50","PA01-T07":"aac85","PA01-T08":"d965a","PA01-T09":"26f98","PA01-U01":"db7e9","PA01-U02":"28dbf","PA01-U03":"cea76","ST01-T01":"ca32f","ST01-T02":"1f60f","ST01-T03":"a0a0f","ST01-T04":"ce7fa","ST01-T05":"9afe4","ST01-T06":"7ec79","ST01-T07":"45627","ST01-T08":"b2af3","ST01-T09":"42bd3","ST01-T10":"1d663","ST01-T11":"070b6","ST01-T12":"de7b4","ST01-T13":"37e63","ST01-T14":"512c2","ST01-T15":"c6e3a","ST01-T16":"6d692","ST01-T17":"b191f","ST01-T18":"562c8","ST01-U01":"8ba1d","ST01-U02":"82ad4","ST01-U03":"e7c24","ST01-U04":"8bb23","ST01-U05":"52956","ST01-U06":"3f7ec"};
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
