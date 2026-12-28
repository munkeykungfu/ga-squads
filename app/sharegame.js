// Send a logged game to the other player as a code, link and QR code, so only one of you has to log it.
// Code: GAG1-<header, 4 fields>_<red, 8 fields>_<blue, 8 fields>_<check>, fields joined with underscores:
//  header: game id, date (yyyymmdd), scenario key (or "-" + its name), flags joined with dots:
//   fr|cc, R<round>, L/S/F/W + r|b|d (g.last, g.sec, g.fst, g.w), Z5 (5v5), C (has custom cards)
//  side: player, VP, units, Carrier, tactics ("0" = not tracked), played, drawn, score breakdown
//   units and tactics are packed as in tournament list codes (DX01-U01.U02); a card with no number is "-" + its name
//   played and drawn are positions in the tactics list, one base-36 character each, in the order they were played or drawn
//   breakdown (side.sc): units.garrisons.phase 1.phase 2.other.scenario, then "+" and the units defeated (repeated if more than once)
//  check: 4 hex digits worked out from the rest, so a code that was cut off or mistyped is refused
// The game keeps its id, so opening the same link twice finds the copy you have, and a corrected game can update it.
// Notes, squad names, tournament lists and the tracker's event log (g.tk) stay on the sender's phone.
// Link: the app's address + #gm=<code>. Loaded after share.js (which has the share box, the import box and link handling).
var SG=(function(){
var RX=/GAG1-([A-Za-z0-9%+.-]*(?:_[A-Za-z0-9%+.-]*){19})_([0-9a-f]{4})(?![0-9a-z])/i,CS=["red","blue"],got=null;
var X=SH.x,enc=X.nmEnc,dec=X.nmDec;
function name1(s){return dec(s).slice(0,80)}
function chk(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h=(h^h>>>16)&65535;return("000"+h.toString(16)).slice(-4)}
function ab(w){return w==="red"?"r":w==="blue"?"b":w==="draw"?"d":""}
function wo(c){return c==="r"?"red":c==="b"?"blue":c==="d"?"draw":""}

// ---------- cards ----------
function isC(n){return!!(window.CW&&CW.isN(n))}
function ck(n){return isC(n)?"":X.uKey(n)||X.tKey(n)}
// a custom card's number means a different card on another phone, so only its name is sent
function plain(n){return isC(n)?cname(n).replace(/ [\[(]HB-[UT]\d+[\])]$/,"")+" (custom card)":n}
function pack(L){var set="";return L.map(function(n){var k=ck(n),m=/^([A-Z0-9]+)-(.+)$/.exec(k);if(!m){set="";return"-"+enc(plain(n))}var o=m[1]===set?m[2]:k;set=m[1];return o}).join(".")}
// one entry per card sent, null for a card this phone doesn't know, so played and drawn positions still line up
function unpack(s,map,miss,max){var set="";return(s?s.split("."):[]).slice(0,max).map(function(k){if(k.charAt(0)==="-"){set="";return name1(k.slice(1))||null}
  k=k.toUpperCase();var m=/^([A-Z0-9]+)-(.+)$/.exec(k);if(m)set=m[1];else if(set)k=set+"-"+k;if(map[k])return map[k];if(miss.indexOf(k)<0)miss.push(k);return null})}
function pos(L,t){var used=[];return(L||[]).map(function(n){for(var i=0;i<t.length&&i<36;i++)if(t[i]===n&&!used[i]){used[i]=1;return i.toString(36)}return""}).join("")}
function unpos(s,t){var r=[],seen={};String(s||"").toLowerCase().split("").forEach(function(c){var i=parseInt(c,36);if(t[i]&&!seen[i]){seen[i]=1;r.push(t[i])}});return r}
function byKey(L){return L.filter(Boolean).slice().sort(function(a,b){var x=ck(a)||"~"+a,y=ck(b)||"~"+b;return x<y?-1:x>y?1:0})}

// ---------- code <-> game ----------
function encSide(s,p){var t=byKey(s.t||[]),sc=s.sc,b="";
 if(sc){b=[sc.u,sc.g,sc.o[0],sc.o[1],sc.x,sc.s||0].join(".");var k=[];(sc.k||[]).forEach(function(e){for(var i=0;i<e[1]&&i<20;i++)k.push(e[0])});if(k.length)b+="+"+pack(k)}
 return[enc(p||s.p),typeof s.v==="number"?s.v:"",pack(byKey(s.u||[])),s.cr?pack([s.cr]):"",s.nt?"0":pack(t),pos(s.pl,t),pos(s.dw,t),b].join("_")}
// ps: player names to use instead of the game's own (to compare two copies)
function encode(g,ps){var z=scnBy(g.s),f=[gfmt(g)];
 if(g.rd)f.push("R"+g.rd);[["L","last"],["S","sec"],["F","fst"],["W","w"]].forEach(function(e){var w=ab(g[e[1]]);if(w)f.push(e[0]+w)});
 if(g.sz===5)f.push("Z5");if(window.CW&&CW.gHas(g))f.push("C");
 var body=[/^[A-Za-z0-9]{1,40}$/.test(g.id)?g.id:"",/^\d{4}-\d\d-\d\d$/.test(g.d||"")?g.d.replace(/-/g,""):"",z&&!z.cus&&z.n===g.s?z.k:g.s?"-"+enc(g.s):"",f.join("."),encSide(g.red,ps&&ps.red),encSide(g.blue,ps&&ps.blue)].join("_");
 return"GAG1-"+body+"_"+chk(body)}
function is(txt){return/GAG1-/i.test(String(txt||""))}
// null when there's no whole code in the text, else {g: the game, miss: card numbers this phone doesn't know}
function decode(txt){var m=RX.exec(String(txt||""));if(!m||chk(m[1])!==m[2].toLowerCase())return null;
 var f=m[1].split("_"),M=X.maps(),miss=[],num=function(v){v=parseInt(v,10);return isFinite(v)?Math.max(-999,Math.min(999,v)):0};
 var fl=f[3].split("."),fmt=fl[0]==="cc"?"cc":"fr",g={id:f[0]||ago()+"i",d:/^\d{8}$/.test(f[1])?f[1].replace(/^(....)(..)(..)$/,"$1-$2-$3"):""},z=scnBy(f[2]);
 g.s=f[2].charAt(0)==="-"?name1(f[2].slice(1)):z?z.n:"";
 fl.slice(1).forEach(function(x){var v=x.slice(1),w=wo(v);switch(x.charAt(0)){case"R":if(fmt==="cc"&&RDN[v])g.rd=v;break;case"L":if(w)g.last=w;break;case"S":if(w)g.sec=w;break;case"F":if(w&&w!=="draw")g.fst=w;break;case"W":if(w)g.w=w;break;case"Z":if(v==="5")g.sz=5;break;case"C":g.cc=1}});
 CS.forEach(function(c,i){var a=f.slice(4+i*8,12+i*8),t=a[4]==="0"?[]:unpack(a[4],M.t,miss,12),yes=function(n){return!!n};
  var s={p:name1(a[0])||(c==="red"?"Red":"Blue"),v:a[1]===""?null:num(a[1]),u:unpack(a[2],M.u,miss,5).filter(yes),t:abc(t.filter(yes))},cr=unpack(a[3],M.u,miss,1)[0];
  if(cr)s.cr=cr;if(a[4]==="0")s.nt=1;var pl=unpos(a[5],t),dw=unpos(a[6],t);if(pl.length)s.pl=pl;if(dw.length)s.dw=dw;
  if(a[7]){var j=a[7].indexOf("+"),n=(j<0?a[7]:a[7].slice(0,j)).split(".").map(num),k=[];
   // a defeated piece can be one with no unit card of its own in the picker (Zeong Head, a token), so look in the card data too
   if(j>=0)unpack(a[7].slice(j+1),foeMap(M.u),[],60).filter(yes).forEach(function(x){var e=k.filter(function(y){return y[0]===x})[0];if(e)e[1]++;else k.push([x,1])});
   s.sc={u:n[0]||0,g:n[1]||0,o:[n[2]||0,n[3]||0],x:n[4]||0,k:k};if(n[5])s.sc.s=n[5]}
  g[c]=s});
 g.fmt=fmt;g.mode=fmt==="cc"?"tour":"std";return{g:g,miss:miss}}
function foeMap(u){var m={};if(window.CD)Object.keys(CD).forEach(function(k){m[k]=CD[k].name+" ["+k+"]"});Object.keys(u).forEach(function(k){m[k]=u[k]});return m}

// ---------- share box ----------
function vp(s){return s.v==null?"–":s.v}
function open(g){var code=encode(g),url=SH.link(code,"gm"),a=g.red.p+" "+vp(g.red)+"–"+vp(g.blue)+" "+g.blue.p;
 SH.show({title:"GA SQUADS game: "+a,text:"Our game, "+a+(g.s?", "+g.s:"")+". Open the link in GA SQUADS to add it to your History, or paste this code in Import game: "+code,code:code,url:url},"Send this game",
  '<p><b>'+esc(a)+'</b> <span class="mute">'+esc([g.s,g.d?UI.fd(g.d):""].filter(Boolean).join(" · "))+'</span></p>'
  +(window.CW&&CW.gHas(g)?'<p class="shwarn">Card workshop content arrives as names only: custom cards without their pictures or text, a custom scenario without its map. Share the scenario itself from the Card workshop.</p>':"")
  +(g.note?'<p class="mute">Your notes on this game aren’t sent.</p>':""),"Game code","game",
  'The other player opens the link or scans the QR code, or taps <b>Import game</b> on their History page and pastes the code. Anyone with the link can see the game, player names included.')}

// ---------- import ----------
function known(n){var L=plist(),l=n.toLowerCase();if(L.indexOf(n)>=0)return n;return L.filter(function(x){return x.toLowerCase()===l})[0]||""}
function none(n){return n==="Red"||n==="Blue"}
function pick1(c,n,was){var L=plist(),cur=was||known(n)||n,o=L.slice();if(o.indexOf(cur)<0)o.unshift(cur);if(o.indexOf(n)<0&&!known(n))o.unshift(n);
 return '<label><span class="c'+c.charAt(0)+'">'+(c==="red"?"Red":"Blue")+'</span> player<select id="sg'+c+'">'+o.map(function(x){return '<option value="'+esc(x)+'"'+(x===cur?" selected":"")+'>'+esc(x)+(L.indexOf(x)<0?none(x)?" (no name)":" (new player)":"")+'</option>'}).join("")+'</select></label>'}
function by(id){return S.games.filter(function(x){return x.id===id})[0]||null}
function sameGame(a,b){var ps={red:"x",blue:"x"};return encode(a,ps)===encode(b,ps)}
// a game you logged yourself has another id, so look for the same day, scenario, score and units
function twin(g){return S.games.filter(function(x){return x.id!==g.id&&x.d===g.d&&x.s===g.s&&CS.every(function(c){return x[c].v===g[c].v&&same(x[c].u,g[c].u)})})[0]||null}
function side(g,c){var s=g[c],pl=(s.pl||[]).slice();
 var im=function(L,cls,n,mark){return '<div class="vg c'+n+'">'+L.map(function(x){var j=mark?pl.indexOf(x):-1;if(j>=0)pl.splice(j,1);return '<span class="uc'+(mark&&s.pl&&j<0?" sgnp":"")+'">'+UI.thumb(x,cls)+'<span>'+(j>=0?"✓ ":"")+esc(cname(x))+'</span></span>'}).join("")+'</div>'};
 return '<section class="card tv"><h3 class="c'+c.charAt(0)+'">'+(c==="red"?"Red":"Blue")+': '+esc(s.p)+'</h3>'+im(s.u.concat(s.cr?[s.cr]:[]),"tu",3)
  +(s.nt?'<p class="mute">Tactics cards weren’t tracked.</p>':s.t.length?'<p class="vl">Tactics cards'+(s.pl?" (✓ played)":"")+'</p>'+im(s.t,"tt",5,true):"")+'</section>'}
function preview(d){got=d;var g=d.g,have=by(g.id),eq=have&&sameGame(have,g),tw=!have&&twin(g),z=win(g),f=SX.firstOf(g),up=!!have&&!eq;
 var h='<div class="gh"><strong>Import game</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<p class="mute">'+esc([g.d?UI.fd(g.d):"",gtype(g),g.s,f?(f==="red"?"Red":"Blue")+" went first":""].filter(Boolean).join(" · "))+'</p>'
  +'<div class="gdh"><div><span class="dl red">Red'+(z==="red"?" · Winner":"")+'</span><b>'+esc(g.red.p)+'</b></div><div class="gdv"><span class="cr">'+vp(g.red)+'</span><span class="mute"> – </span><span class="cb">'+vp(g.blue)+'</span></div><div class="rt"><span class="dl blue">Blue'+(z==="blue"?" · Winner":"")+'</span><b>'+esc(g.blue.p)+'</b></div></div>'
  +(z==="draw"?'<p class="mute">Draw</p>':z&&g.red.v===g.blue.v&&g.red.v!=null?'<p class="mute">Won on the tie-break</p>':"");
 if(eq)return dlg("Import game",h+'<p class="sgok"><b>This game is already in your History.</b> There’s nothing to add.</p><p class="acts"><button class="go" data-a="sgopen" data-i="'+esc(g.id)+'">Open game</button></p>');
 h+=(up?'<p class="sgok"><b>You already have this game, but this copy is different.</b> Update yours to match it, or close this to keep yours. Your notes stay.</p>':"")
  +(tw?'<div class="shwarn"><b>You may have logged this game already.</b> There’s one in your History with the same date, scenario, units and score. Saving this one too would count it twice in your stats. <button type="button" class="lnk" data-a="sgopen" data-i="'+esc(tw.id)+'">Open the one you have</button></div>':"")
  +(d.miss.length?'<div class="shwarn"><b>'+(d.miss.length===1?"1 card isn’t":d.miss.length+" cards aren’t")+' in your app yet:</b> '+d.miss.map(esc).join(", ")+'. Close and reopen the app with a connection to update it, then open the link again. If you save now, '+(d.miss.length===1?"that card is":"those cards are")+' left out.</div>':"")
  +'<div class="sgp">'+pick1("red",g.red.p,have&&have.red.p)+pick1("blue",g.blue.p,have&&have.blue.p)+'</div><p class="mute">Choose the names you use for these players, so your stats stay together.</p>'
  +(window.CW&&CW.gHas(g)?'<p class="shwarn">This game used custom cards. They come in as names only, and the game is left out of Stats unless you include those games there.</p>':"")
  +side(g,"red")+side(g,"blue")
  +'<p id="shst" role="status"></p><p class="acts"><button class="go" data-a="sgsave">'+(up?"Update my copy":tw?"Save anyway":"Save to History")+'</button> <button class="sm" data-a="lbx">Cancel</button></p>';
 dlg("Import game",h)}
// link each side to a squad or tournament list saved on this phone when the cards match, so its record counts the game
function own(g){CS.forEach(function(c){var s=g[c];if(s.nt||!s.u.length||!s.t.length)return;
  if(g.fmt==="fr"){var q=S.squads.concat(allSq().filter(function(x){return x.rec})).filter(function(x){return same(x.u,s.u)&&same(x.t,s.t)&&(x.cr||"")===(s.cr||"")})[0];
   // else the one saved 4 + 12 squad that holds these 3 + 9
   if(!q&&!s.cr&&g.sz!==5){var L=S.squads.filter(function(x){return q12(x)&&x4Has(x,s)});if(L.length===1)q=L[0]}if(q)s.sq=q.id;return}
  var hit=[],inn=function(a,b){return a.every(function(x){return b.indexOf(x)>=0})};
  (S.tsq||[]).forEach(function(r){if(tsOk(r))r.regs.forEach(function(q,i){if(inn(s.u,q.u)&&inn(s.t,q.t))hit.push([r.id,i])})});
  if(hit.length===1){s.ts=hit[0][0];s.tq=hit[0][1]}})}
function keep(){if(!got)return;var g=got.g,a=$("#sgred").value,b=$("#sgblue").value,have=by(g.id);
 if(a===b){var st=$("#shst");st.textContent="Red and Blue can’t be the same player.";st.className="ferr";return}
 g.red.p=a;g.blue.p=b;g.m=now();if(have&&have.note)g.note=have.note;
 [a,b].forEach(function(n){if(!none(n)&&S.lib.p.indexOf(n)<0)S.lib.p.push(n)});
 if(!got.miss.length)own(g);
 if(have)S.games=S.games.map(function(x){return x.id===g.id?g:x});else S.games.push(g);
 save();got=null;show(g.id,have?"Game updated.":"Game saved to your History.")}
function show(id,m){lbx();delete FROM.hist;hv=id;hside="red";ge="";sqe=null;go("hist",m);window.scrollTo(0,0)}

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a;
 if(a==="sgshare"){var g=by(b.dataset.i);if(g)open(g)}
 if(a==="sgsave")keep();
 if(a==="sgopen")show(b.dataset.i)});
return{encode:encode,decode:decode,is:is,open:open,preview:preview}})();
