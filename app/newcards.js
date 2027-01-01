// The new card design (Steel unit cards, Official match tactics cards): our own pictures, with no Bandai artwork.
// BEING TRIED OUT: only the app's owner sees it (Firestore admins/{uid}, told to us by FB.auth in feedback.js). Everyone else, testers
// included, sees the usual cards. It is remembered on this device (ga-nc-own) so it also works with no signal, and forgotten on signing
// out or with another account. The owner can switch it off and on under Backup and lists > Card images (ga-nc-off).
// To give it to everyone: make owner() return true, and put the small pictures in CORE in sw.js.
// Pictures are in img/cards, made by tools/new-cards/build.js, which also writes the list below: card number -> version of its pictures.
var NC=(function(){
var K={"DX01-A01":"2be14","DX01-T01":"b4725","DX01-T02":"4d129","DX01-T03":"b9056","DX01-T04":"84dbc","DX01-T05":"6212f","DX01-T06":"af9d1","DX01-T07":"21af4","DX01-T08":"73e98","DX01-T09":"e6c58","DX01-T10":"95fdb","DX01-T11":"53dd5","DX01-T12":"d86be","DX01-T13":"62c21","DX01-T14":"bdf09","DX01-T15":"93cd7","DX01-T16":"cfc33","DX01-T17":"6500d","DX01-T18":"b3cdf","DX01-T19":"7e79e","DX01-T20":"f3009","DX01-T21":"a8bd3","DX01-T22":"9a222","DX01-T23":"8b954","DX01-T24":"30050","DX01-T25":"3227b","DX01-T26":"f0b38","DX01-T27":"d85a6","DX01-T28":"6ab04","DX01-T29":"fd1c3","DX01-T30":"f6d3f","DX01-T31":"aaf97","DX01-T32":"4bfaa","DX01-T33":"25a52","DX01-T34":"53781","DX01-T35":"3306f","DX01-T36":"89b99","DX01-U01":"5a25f","DX01-U02":"92b6e","DX01-U03":"92880","DX01-U04":"2ab73","DX01-U05":"62d8c","DX01-U06":"44369","DX01-U07":"b814c","DX01-U08":"5f969","DX01-U09":"40763","DX01-U09A":"ba82e","DX01-U10":"3b012","DX01-U10A":"d9506","DX01-U11":"0592b","DX01-U12":"13faa","EX01-T01":"f0cc0","EX01-T02":"d42b4","EX01-T03":"41f30","EX01-T04":"a1d1c","EX01-T05":"e5dbb","EX01-T06":"9fa69","EX01-T07":"5054f","EX01-T08":"c0e8d","EX01-T09":"d29b0","EX01-U01":"e3dba","EX01-U02":"d7ad4","EX01-U03":"e6763","EX02-T01":"6481f","EX02-T02":"d7249","EX02-T03":"cc877","EX02-T04":"57da9","EX02-T05":"007be","EX02-T06":"806d0","EX02-T07":"89814","EX02-T08":"a28c6","EX02-T09":"b6baa","EX02-U01":"2f9af","EX02-U01A":"de779","EX02-U02":"3cd87","EX02-U02A":"1c46d","EX02-U03":"eaad9","EX02-U03A":"0ea3d","EX03-T01":"e2b61","EX03-T02":"db5d2","EX03-T03":"1422e","EX03-T04":"0affe","EX03-T05":"9b46b","EX03-T06":"239aa","EX03-T07":"37b7b","EX03-T08":"dcf2d","EX03-T09":"2eda2","EX03-U01":"20ce0","EX03-U02":"a0ce3","EX03-U03":"8ebe7","EX04-T01":"dd201","EX04-T02":"9f711","EX04-T03":"e7edb","EX04-T04":"385cf","EX04-T05":"31f12","EX04-T06":"8f533","EX04-T07":"b044b","EX04-T08":"25cd6","EX04-T09":"72c29","EX04-U01":"63fd9","EX04-U02":"d23b9","EX04-U03":"1f481","PA01-T01":"21ee5","PA01-T02":"54dc5","PA01-T03":"c21dd","PA01-T04":"744f5","PA01-T05":"81341","PA01-T06":"106bc","PA01-T07":"fc1ee","PA01-T08":"0e65c","PA01-T09":"4e5f4","PA01-U01":"8e994","PA01-U02":"43a14","PA01-U03":"8ea8c","ST01-T01":"1c1c6","ST01-T02":"c59e4","ST01-T03":"fb363","ST01-T04":"e778e","ST01-T05":"c1a6d","ST01-T06":"d2679","ST01-T07":"612f2","ST01-T08":"fe247","ST01-T09":"23987","ST01-T10":"191ce","ST01-T11":"e976a","ST01-T12":"70411","ST01-T13":"824c9","ST01-T14":"58ea6","ST01-T15":"e8cef","ST01-T16":"39202","ST01-T17":"62feb","ST01-T18":"faeba","ST01-U01":"1e75a","ST01-U02":"fa947","ST01-U03":"211cd","ST01-U04":"d86a9","ST01-U05":"d71a8","ST01-U06":"a1442"};
var HDC="ga-hd",OWN="ga-nc-own",OFF="ga-nc-off";
function get(k){try{return localStorage.getItem(k)||""}catch(e){return""}}
function put(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}}
var own=get(OWN),off=get(OFF);
function owner(){return!!own}
function on(){return owner()&&!off}
// a card from a set that isn't out yet (preview.js) has no other picture, so the switch doesn't change it
function has(k){return(PX.has(k)?owner():on())&&K.hasOwnProperty(k)}
// a picture of card k: "" the card, "r" rules side, "p" a unit as a playing card, "h" its head (coloured squad card), "s" small
function src(k,f){return"img/cards/"+k+(f?"-"+f:"")+".webp?"+K[k]}
function isTok(k){return((window.CD||{})[k]||{}).kind==="token"}
function isU(k){return/-U/.test(k)&&!isTok(k)}
// the small picture of any card: the new one, or the usual one
function th(k){return has(k)?src(k,"s"):"img/"+k+".jpg"}
// pictures the card viewer doesn't show, so "Save all card images" keeps them too
function more(){return on()?Object.keys(K).reduce(function(a,k){a.push(src(k,"s"));if(isU(k))a.push(src(k,"p"),src(k,"h"));return a},[]):[]}

// all the wording of a tactics card, for beside its small picture. Spans, because it can be inside a button
function tidy(s){return String(s||"").replace(/([,.])(?=[A-Za-z(])/g,"$1 ")}
function words(k){var c=(window.CD||{})[k],w,p=function(h){return h?'<span class="nc-p">'+h+'</span>':""};if(!has(k)||isU(k)||isTok(k)||!c)return"";w=(c.w||[])[0];
 return '<span class="nc-t">'+(w?p('<b>'+esc(w.n)+'</b>'+["tl","rng","fistb"].map(function(i,j){return '<span class="nc-n">'+GSYM.icon(i)+esc(w.s[j])+'</span>'}).join("")):"")
  +p(GSYM.tx(esc(tidy(c.e))))+(w?p(GSYM.tx(esc(tidy(w.e))))+(w.c?p(GSYM.tx("[Critical] "+esc(tidy(w.c)))):""):"")+(c.scn?p(esc(c.scn)+" only"):"")+'</span>'}

// keep the small pictures on this device, and the units' playing cards and heads, so squads, lists and Practice v AI work with no signal; drop pictures of older versions
var busy=false;
function keep(){if(busy||!on()||!window.caches||!navigator.serviceWorker||!navigator.serviceWorker.controller)return;busy=true;
 caches.open(HDC).then(function(c){return c.keys().then(function(R){var have={},end=function(){busy=false};
  R.forEach(function(r){var m=/\/img\/cards\/([A-Z0-9-]+?)(-[rpsh])?\.webp\?(\w+)$/.exec(r.url);if(!m)return;if(K[m[1]]===m[3])have[m[1]+(m[2]||"")]=1;else c.delete(r)});
  var L=Object.keys(K),q=L.map(function(k){return[k,"s"]}).concat(L.filter(isU).map(function(k){return[k,"p"]}),L.filter(isU).map(function(k){return[k,"h"]})).filter(function(x){return!have[x[0]+"-"+x[1]]}),next=function(){var x=q.shift();if(!x||!on())return;var u=src(x[0],x[1]);return fetch(u).then(function(r){return r.ok?c.put(u,r):0}).then(next)};
  return Promise.all([next(),next(),next()]).then(end,end)})}).catch(function(){busy=false})}
// redraw the page, unless something is being filled in (it changes the next time the page opens)
function show(){if(!(tab==="log"||tab==="sq"&&sqe!==null||tab==="tour"&&tse!==null||/^(cw|sw|fb|prac|ev|dice)$/.test(tab)||document.getElementById("lb")||document.getElementById("pk")))R();keep()}
// isAdmin: true, false, or null when the check failed (no signal): then the same account keeps what it had
function auth(isAdmin,uid){var o=own;if(isAdmin)own=uid||"1";else if(isAdmin!==null||own!==uid)own="";if(o===own)return;put(OWN,own);if(!!o!==!!own){PX.set(owner());show();/* a game against the AI that uses these cards */if(tab==="prac"&&window.PRAC)R()}}
// the owner's switch, on Backup and lists
function sw(){return owner()?'<div class="cchip"><div><b>New card design</b><span>Only you can see this while it’s being tried out. EX03 and EX04 always use it.</span></div>'+swBtn(!off,"ncsw","New card design")+'</div>':""}
document.addEventListener("click",function(e){var b=e.target.closest("[data-a=ncsw]");if(!b)return;off=off?"":"1";put(OFF,off);R();keep()});
// a small picture that isn't on this device yet, with no signal: use the usual one
document.addEventListener("error",function(e){var m=e.target.tagName==="IMG"&&/img\/cards\/([A-Z0-9-]+)-s\.webp/.exec(e.target.src);if(m)e.target.src=isTok(m[1])?CV.tokImg(m[1]):"img/"+m[1]+".jpg"},true);
window.addEventListener("load",function(){setTimeout(keep,4000)});
return{owner:owner,on:on,has:has,src:src,th:th,more:more,words:words,auth:auth,sw:sw}})();
