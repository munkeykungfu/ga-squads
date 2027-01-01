// Tactics hand draw in Log game. A switch on the form picks "Mark played" (tick boxes, as before)
// or "Draw a hand": each side's 9 tactics are shuffled and dealt like the rulebook (3 at the start,
// 3 more when Phase 1 ends, single draws for card effects). Playing a card ticks the same hidden
// Played boxes the form always used, so saving, stats and sync don't change; the cards drawn are
// also saved as side.dw (draw order) for History.
// While a game is in progress (a hand drawn, the score tracker started, or anything changed on the form)
// the whole form is kept on the phone (ga-hand), so a reload, the back button or closing the app doesn't
// lose the game. It is cleared when the game is saved, cancelled or discarded (on Log game, or with the bin on Home's Resume card). score.js (ST) keeps its
// tracker in the same draft.
// Loaded after ui.js and before app.js; app.js calls HD.form() after it draws the Log game form.
var HD=(function(){
var PK="ga-tmode",DK="ga-hand";
var SV={cards:'<rect x="3" y="6" width="11" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',hide:'<path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3 3.4M6.5 7.6A17 17 0 0 0 2 12s4 6 10 6a9.4 9.4 0 0 0 4-.9"/>'};
function sv(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+SV[k]+'</svg>'}
var TN={A:"Attack",C:"Command",R:"Response"};
// FM: this form's mode ("mark" or "draw"). H: hands for the form of game H.ge ("" = new game).
// A hand is {sig, order: the 9 cards shuffled, log: [{d:n,ph:2?} draws | {p:index} plays]}; everything else is worked out from the log.
var FM=pref(),H={ge:null,red:null,blue:null},OPEN="",HIDE=false,ARM="",BASE="";
function pref(){try{return localStorage.getItem(PK)==="draw"?"draw":"mark"}catch(e){return"mark"}}
function setPref(m){try{localStorage.setItem(PK,m)}catch(e){}}
function form(){return document.getElementById("gf")}
function tactics(c){var f=form();if(!f)return[];return poolReg(c)?poolPick(c,"t"):pick(f,c,9,"t")}
function sig(l){return l.slice().sort().join("|")}
function st(h){var n=0,p2=false,pl=[];h.log.forEach(function(e){if(e.d){n+=e.d;if(e.ph)p2=true}else pl.push(e.p)});
 var hand=[];for(var i=0;i<n;i++)if(pl.indexOf(i)<0)hand.push(i);return{n:n,p2:p2,pl:pl,hand:hand,left:h.order.length-n}}
// the side's hand: null when it hasn't got 9 tactics; {stale:1} when the tactics changed after drawing
function get(c){var l=tactics(c);if(l.length!==9)return null;var s=sig(l),h=H[c];
 if(h&&h.sig!==s){if(h.log.length)return{stale:1};h=null}
 if(!h)h=H[c]={sig:s,order:UI.shuffle(l),log:[]};return h}
function live(c){var h=H[c];return h&&!h.stale&&h.log.length&&h.sig===sig(tactics(c))?h:null}
function active(){return FM==="draw"&&!!(live("red")||live("blue"))}
// a game in progress worth keeping: a hand drawn, the score tracker started, or the form changed since it opened
function keeping(){return !!form()&&(active()||!!(window.ST&&(ST.started()||ST.clocked()))||JSON.stringify(snap())!==BASE)}
// ticks the Played boxes (manual rows or tournament pool rows) to match the hand; all: even a hand with nothing drawn yet (after New hand or Undo)
function sync(c,all){var h=all?H[c]:live(c);if(!h||h.sig!==sig(tactics(c)))return;var f=form(),rest=st(h).pl.map(function(i){return h.order[i]});
 if(poolReg(c)){document.querySelectorAll("#pool-"+c+" input[name^=pt-]").forEach(function(x,j){var p=f.elements["pp-"+c+"-"+j];if(!p)return;var k=x.checked?rest.indexOf(x.value):-1;p.checked=k>=0;if(k>=0)rest.splice(k,1)})}
 else setPlayed(c,rest)}
// ---------- keeping the game in progress on the phone ----------
function snap(){var f=form(),a=[];if(!f)return a;[].forEach.call(f.elements,function(e){if(!e.name)return;a.push([e.name,e.type==="checkbox"?e.checked:e.value])});return a}
function store(){if(!form())return;try{if(keeping())localStorage.setItem(DK,JSON.stringify({ge:H.ge||"",fm:FM,H:{red:H.red,blue:H.blue},f:snap(),tk:window.ST?ST.dump():null}));else{var d=draft();if(!d||(d.ge||"")===(H.ge||""))localStorage.removeItem(DK)}}catch(e){}}
function draft(){try{var d=JSON.parse(localStorage.getItem(DK)||"null");return d&&d.f&&d.H?d:null}catch(e){return null}}
function put(f,a){a.forEach(function(x){var e=f.elements[x[0]];if(!e||e.length&&!e.tagName)return;if(e.type==="checkbox")e.checked=!!x[1];else e.value=x[1]})}
function restore(d){var f=form();put(f,d.f);fmtUI();refreshPool("red");refreshPool("blue");put(f,d.f);H.red=d.H.red;H.blue=d.H.blue;FM=d.fm==="mark"||d.fm==="draw"?d.fm:"draw";if(window.ST&&d.tk)ST.load(d.tk);
 deck("red");deck("blue");svUI("red");svUI("blue");vp();scr();scnErr()}
// an edited hand-draw game: rebuild the hands from the cards drawn (dw) and played (pl)
function rebuild(x){var dw=(x.dw||[]).filter(function(n){return x.t.indexOf(n)>=0}),rest=x.t.filter(function(n){return dw.indexOf(n)<0}),o=dw.concat(UI.shuffle(rest)),n=dw.length,log=[];
 if(n)log.push({d:Math.min(3,n)});if(n>3)log.push({d:Math.min(3,n-3),ph:2});for(var i=6;i<n;i++)log.push({d:1});
 (x.pl||[]).forEach(function(p){var k=o.indexOf(p);if(k>=0&&k<n)log.push({p:k})});return{sig:sig(x.t),order:o,log:log}}
// called by app.js each time it draws the Log game form
function onForm(){var f=form();if(!f)return;var cur=ge||"";
 if(H.ge!==cur){H={ge:cur,red:null,blue:null};FM=pref();
  var g=cur&&S.games.filter(function(x){return x.id===cur})[0];if(g){FM=g.red.dw||g.blue.dw?"draw":"mark";["red","blue"].forEach(function(c){if(g[c].dw)H[c]=rebuild(g[c])})}}
 BASE=JSON.stringify(snap());var d=draft();if(d&&(d.ge||"")===cur){restore(d);say("Your game in progress is back where you left it.")}
 else if(FM==="draw")["red","blue"].forEach(sync);
 paint()}
function clear(){H={ge:null,red:null,blue:null};OPEN="";HIDE=false;BASE="";try{localStorage.removeItem(DK)}catch(e){}if(window.ST)ST.clear()}
// ---------- Log game form: the switch and each side's Hand panel ----------
function back(n){return '<span class="hdmini" aria-hidden="true"><i></i><i></i><i></i><em>'+n+'</em></span>'}
function panel(c){var h=get(c);
 if(h&&sideBad(c).length)return '<p class="ferr hdneed">'+WARN+'<span>'+esc((c==="red"?"Red":"Blue")+"’s squad has problems (shown under it). Fix them to draw a hand.")+'</span></p>';
 if(!h)return '<p class="mute hdneed">'+sv("cards")+'Choose 9 tactics cards to draw a hand.</p>';
 if(h.stale)return '<div class="hdbox"><p class="hdwarn"><b>Tactics changed after you drew.</b> Start a new hand to use the new cards.</p><button type="button" class="hdbtn" data-a="hdnew" data-c="'+c+'">'+UI.ic("shuf")+' Shuffle a new hand</button></div>';
 var s=st(h);
 if(!s.n)return '<div class="hdbox"><div class="hdh">'+back(9)+'<b>Hand<span>Shuffled · 9 in deck</span></b></div><button type="button" class="hdbtn" data-a="hdstart" data-c="'+c+'">'+sv("cards")+'Draw starting hand (3)</button></div>';
 var cells=h.order.map(function(n,i){if(i>=s.n)return '<span class="c dk"></span>';var p=s.pl.indexOf(i)>=0;return '<span class="c '+(p?"pl":"hd")+'">'+UI.thumb(n,"tt")+'</span>'}).join("");
 return '<button type="button" class="hdrow" data-a="hdo" data-c="'+c+'"><span class="hdt"><span class="pkl"><b>Hand</b><span>'+s.hand.length+' in hand · '+s.pl.length+' played · '+s.left+' in deck</span></span>'+UI.ic("chev")+'</span><span class="hsum">'+cells+'</span>'
  +'<span class="lgd"><span><i class="lh"></i>In hand</span><span><i class="lp"></i>Played</span><span><i class="ld"></i>Still in deck</span></span></button>'}
function sw(){var dr=FM==="draw";
 return '<div class="tmode"><b id="tml">Tactics cards</b><div class="sgw" role="group" aria-labelledby="tml"><button type="button" data-a="hdmode" data-v="mark" aria-pressed="'+!dr+'">'+sv("list")+'Mark played</button><button type="button" data-a="hdmode" data-v="draw" aria-pressed="'+dr+'">'+sv("cards")+'Draw a hand</button></div>'
  +'<p class="mute">'+(dr?"The app shuffles each squad’s 9 tactics and deals the hand: 3 at the start, 3 more after Phase 1. Cards you play are logged as played.":"Tick the tactics cards each player played.")+'</p>'
  +'</div>'}
function paint(){var f=form();if(!f)return;f.classList.toggle("hdm",FM==="draw");var w=document.getElementById("tmw");if(w)w.innerHTML=sw();
 // Discard game sits next to Save game while a game in progress is being kept
 var k=keeping(),kw=document.getElementById("hdkw"),kn=document.getElementById("hdkn");if(kw)kw.innerHTML=k?'<button type="button" class="sm hdx" data-a="hdreset">'+(ARM==="reset"?"Sure? Discard it":"Discard game")+'</button>':"";if(kn)kn.hidden=!k;
 ["red","blue"].forEach(function(c){var e=document.getElementById("hnd-"+c);if(!e)return;e.hidden=FM!=="draw";if(FM==="draw")e.innerHTML=panel(c)});
 if(OPEN)render()}
// ---------- the full-screen Hand screen ----------
function side(c){var f=form(),e=f.elements,p=e[c+"p"]&&(e[c+"p"].value==="__new"?e[c+"pn"].value.trim():e[c+"p"].value),q=e[c+"sq"]&&e[c+"sq"].value,nm=q&&(sqBy(q)||{}).name||(q&&tsqPick(q)?tsqPick(q).n||"Tournament squad":"");
 return [p||(c==="red"?"Red player":"Blue player"),nm].filter(Boolean).join(" · ")}
function card(h,i,keys,played){var n=h.order[i];
 return '<div class="tdc'+(played?" used":"")+'"><button type="button" class="tdi" data-a="cvo" data-k="'+UI.key(n)+'" data-l="'+esc(keys)+'" aria-label="Enlarge '+esc(cname(n))+'"><i class="tdn">'+(i+1)+'</i>'+UI.thumb(n,"tt",1)+(played?'<span class="tick">'+UI.ic("check")+'</span>':"")+'</button><span class="tdl">'+esc(cname(n))+'</span>'
  +(played?"":'<button type="button" class="tdp" data-a="hdplay" data-i="'+i+'">Play</button>')+'</div>'}
function screen(){var c=OPEN,h=get(c);if(!h||h.stale){OPEN="";return""}var s=st(h),keys=h.order.slice(0,s.n).map(UI.key).filter(Boolean).join(","),last=h.log[h.log.length-1];
 var undo=last?(last.d?"Undo last draw":"Undo playing "+cname(h.order[last.p])):"";
 var main=!s.n?'<button type="button" class="hdbtn" data-a="hddraw" data-n="3">'+sv("cards")+'Draw starting hand (3)</button>':!s.p2?'<button type="button" class="hdbtn" data-a="hddraw" data-n="3" data-ph="2"'+(s.left?"":" disabled")+'>'+sv("cards")+'Phase 1 over: draw '+Math.min(3,s.left)+'</button>':"";
 var body=HIDE?'<div class="hdcover"><p><b>Cards hidden.</b></p><p class="mute">Tap Show when it’s your turn again.</p><button type="button" class="hdbtn" data-a="hdhide">'+sv("eye")+'Show my hand</button></div>'
  :'<div class="hdph"><div class="'+(s.p2?"":"on")+'"><b>Phase 1</b>'+(s.n?"Drew 3 to start":"Draw 3 to start")+'</div><div class="'+(s.p2?"on":"")+'"><b>Phase 2</b>'+(s.p2?"Drew 3 more":"Draw 3 when Phase 1 ends")+'</div></div>'
  +'<div class="hddk"><div class="tdpile'+(s.left?"":" empty")+'" aria-label="'+s.left+' left in deck"><span class="tdb"></span><span class="tdb"></span><span class="tdb"><b>'+s.left+'</b><small>left in deck</small></span></div><div class="hdbs">'+main+(s.n?'<button type="button" class="hdb2" data-a="hddraw" data-n="1"'+(s.left?"":" disabled")+'>Draw 1 (card effect)</button>':"")+'</div></div>'
  +'<div class="hrow"><h4>In hand · '+s.hand.length+'</h4>'+(s.hand.length?'<span class="mute">Tap a card to read it</span>':"")+'</div>'
  +(s.hand.length?'<div class="hdhand">'+s.hand.map(function(i){return card(h,i,keys,false)}).join("")+'</div>':'<p class="empty">'+(s.n?"No cards in hand.":"Draw your starting hand.")+'</p>')
  +'<div class="hrow"><h4>Played · '+s.pl.length+'</h4><span class="mute">Logged with the game</span></div>'
  +(s.pl.length?'<div class="hdpile">'+s.pl.map(function(i){return card(h,i,keys,true)}).join("")+'</div>':'<p class="empty">Cards you play go here.</p>')
  +'<div class="hdacts">'+(undo?'<button type="button" class="lnk" data-a="hdundo">'+esc(undo)+'</button>':"")+(s.n?'<button type="button" class="sm" data-a="hdnew" data-c="'+c+'">'+UI.ic("shuf")+' '+(ARM==="new"?"Sure? Shuffle a new hand":"New hand")+'</button>':"")+'</div>';
 return '<div class="pkh"><button type="button" class="ib" data-a="hdx" aria-label="Back">'+UI.ic("back")+'</button><div><b>'+(c==="red"?"Red":"Blue")+' hand</b><span>'+esc(side(c))+'</span></div><button type="button" class="hdhide" data-a="hdhide" aria-pressed="'+HIDE+'">'+sv(HIDE?"eye":"hide")+(HIDE?"Show":"Hide")+'</button></div>'
  +'<div class="pkc">'+body+'</div><div class="pkf"><button type="button" class="go wide" data-a="hdx">Done</button></div>'}
function render(){var d=document.getElementById("hk");if(!d)return;var sc=d.querySelector(".pkc"),top=sc?sc.scrollTop:0,h=screen();if(!OPEN)return shut();d.innerHTML=h;sc=d.querySelector(".pkc");if(sc)sc.scrollTop=top}
function open(c){OPEN=c;HIDE=false;ARM="";var d=document.getElementById("hk");if(!d){d=document.createElement("div");d.id="hk";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");document.body.appendChild(d)}
 d.setAttribute("aria-label",(c==="red"?"Red":"Blue")+" hand");document.body.classList.add("pko");try{if(!(history.state&&history.state.pk))history.pushState({pk:1},"")}catch(e){}render();var b=d.querySelector(".pkh button");if(b)b.focus()}
function shut(){var d=document.getElementById("hk");if(d)d.remove();OPEN="";ARM="";document.body.classList.remove("pko");paint()}
function done(){if(history.state&&history.state.pk)history.back();else shut()}
// any change to a hand: tick the boxes, keep the game, repaint
function changed(c){sync(c,true);store();UI.paint();paint()}
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!b.dataset.a||b.dataset.a.slice(0,2)!=="hd")return;var a=b.dataset.a,c=b.dataset.c||OPEN,h;
 if(a!=="hdreset"&&a!=="hdnew"&&ARM){ARM=""}
 if(a==="hdmode"){FM=b.dataset.v;setPref(FM);if(FM==="draw")["red","blue"].forEach(sync);store();return paint()}
 if(a==="hdreset"){if(ARM!=="reset"){ARM="reset";return paint()}ARM="";clear();ge="";return go("log","Game in progress discarded.")}
 if(a==="hdresume"){var dr=draft();ge=dr&&dr.ge||"";return go("log")}
 if(a==="hdask")return ask();
 if(a==="hdkeep"){var sh=document.getElementById("hdsh");if(sh)sh.remove();var rx=document.querySelector("[data-a=hdask]");if(rx)rx.focus();return}
 if(a==="hdkill"){var d0=draft(),sh2=document.getElementById("hdsh");if(sh2)sh2.remove();clear();ge="";return go("home",d0&&d0.ge?"Changes discarded.":"Game in progress discarded.")}
 if(a==="hdo"&&sideBad(c).length)return say((c==="red"?"Red":"Blue")+"’s squad has problems. Fix them to draw a hand.");
 if(a==="hdo")return open(c);
 if(a==="hdx")return done();
 if(a==="hdhide"){HIDE=!HIDE;return render()}
 if(a==="hdnew"){h=H[c];if(OPEN&&ARM!=="new"){ARM="new";return render()}ARM="";H[c]=null;get(c);changed(c);if(OPEN)render();return}
 if(sideBad(c).length&&/^hd(o|start|draw|play)$/.test(a))return say((c==="red"?"Red":"Blue")+"’s squad has problems. Fix them to draw a hand.");
 h=get(c);if(!h||h.stale)return;var s=st(h);
 if(a==="hdstart"){if(!s.n)h.log.push({d:Math.min(3,s.left)});changed(c);return open(c)}
 if(a==="hddraw"){var n=Math.min(+b.dataset.n||1,s.left);if(n<1)return;if(!s.n)h.log.push({d:n});else h.log.push(b.dataset.ph&&!s.p2?{d:n,ph:2}:{d:n});return changed(c)}
 if(a==="hdplay"){var i=+b.dataset.i;if(s.hand.indexOf(i)<0)return;h.log.push({p:i});return changed(c)}
 if(a==="hdundo"){h.log.pop();return changed(c)}});
// ---------- Home: which game is in progress, and discarding it ----------
// info(): what the saved draft holds, read from the form snapshot (player names, scenario, score, played ticks) and the tracker log
function info(){var d=draft();if(!d)return null;var v={};d.f.forEach(function(e){v[e[0]]=e[1]});
 var nm=function(c){return (v[c+"p"]==="__new"?String(v[c+"pn"]||""):String(v[c+"p"]||"")).trim()};
 var pl=0;Object.keys(v).forEach(function(k){if(v[k]===true&&/^((red|blue)pl\d+|pp-(red|blue)-\d+)$/.test(k))pl++});
 var lg=d.tk&&Array.isArray(d.tk.log)?d.tk.log:[];
 return{ge:d.ge||"",red:nm("red"),blue:nm("blue"),s:String(v.s||""),fmt:window.FMT&&FMT[v.fmt]?FMT[v.fmt].n:"",rv:String(v.redv==null?"":v.redv),bv:String(v.bluev==null?"":v.bluev),pl:pl,tk:lg.length>0,ph:lg.filter(function(e){return e&&e.t==="ph"}).length}}
function who(i,html){var r=html?'<span class="cr">'+esc(i.red)+'</span>':i.red,b=html?'<span class="cb">'+esc(i.blue)+'</span>':i.blue;return i.red&&i.blue?r+" v "+b:i.red?r:i.blue?b:""}
// the Home card's second line: "Tom v Liam · Operation Gravedigger"
function line(){var i=info();if(!i)return"";var t=[who(i),i.s].filter(Boolean).join(" · ");return t||"Carry on where you left off"}
// the confirmation: a .sheet, so the phone's back button closes it (nav.js)
function ask(){var i=info();if(!i)return;var o=document.getElementById("hdsh");if(o)o.remove();
 var sc=i.rv!==""||i.bv!==""?"score so far "+(i.rv||0)+"–"+(i.bv||0):"";
 var det=[i.fmt,i.s,i.tk?(i.ph>=2?"both Phases scored":"Phase "+(i.ph+1)):"",sc,i.pl?i.pl+(i.pl===1?" tactic":" tactics")+" played":""].filter(Boolean).join(" · ");
 var d=document.createElement("div");d.className="sheet mid";d.id="hdsh";d.addEventListener("click",function(ev){if(ev.target===d)d.remove()});
 d.addEventListener("keydown",function(ev){if(ev.key==="Escape")d.remove()});
 d.innerHTML='<div role="alertdialog" aria-modal="true" aria-labelledby="hdsht" aria-describedby="hdshd"><h3 id="hdsht">'+(i.ge?"Discard your changes?":"Discard game in progress?")+'</h3>'
  +'<p id="hdshd">'+(i.ge?"Your edits to this game haven’t been saved. The game in History stays as it was.":"This game hasn’t been saved. Discarding it can’t be undone.")+'</p>'
  +'<div class="hdsum"><b>'+(who(i,true)||"No players picked yet")+'</b>'+(det?'<span>'+esc(det)+'</span>':"")+'</div>'
  +'<div class="bt2"><button type="button" class="sm" data-a="hdkeep">Keep playing</button><button type="button" class="go dz" data-a="hdkill">'+(i.ge?"Discard changes":"Discard game")+'</button></div></div>';
 document.body.appendChild(d);d.querySelector("button[data-a=hdkeep]").focus()}
// a back press closes the Hand screen; one that only closes the card viewer on top of it doesn't
window.addEventListener("popstate",function(){if(OPEN&&!(history.state&&history.state.pk))shut()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&OPEN&&!document.getElementById("lb"))done()});
// edits to the form while a hand is in progress are kept too
function keep(e){var t=e.target;if(t&&t.form&&t.form.id==="gf"){setTimeout(function(){store();paint()},0)}}
document.addEventListener("change",keep);document.addEventListener("input",function(e){var t=e.target;if(t&&t.form&&t.form.id==="gf")setTimeout(store,0)});
// the app being closed or put in the background: keep the latest form
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")store()});window.addEventListener("pagehide",store);
// end of Phase 1 from the score tracker: deal the 3 new cards to each hand that hasn't had them
function p2(){["red","blue"].forEach(function(c){var h=live(c);if(!h)return;var s=st(h);if(s.p2||!s.left)return;h.log.push({d:Math.min(3,s.left),ph:2});sync(c,true)});store();UI.paint();paint()}
function canP2(){return FM==="draw"&&["red","blue"].some(function(c){var h=live(c),s=h&&st(h);return s&&!s.p2&&s.left>0})}
return{form:onForm,paint:paint,clear:clear,keep:store,keeping:keeping,pending:function(){return!!draft()},line:line,p2:p2,canP2:canP2,
 // cards drawn by side c, in draw order, for saving with the game (null in Mark played mode)
 drawn:function(c){var h=FM==="draw"&&live(c);return h?h.order.slice(0,st(h).n):null},
 on:function(){return FM==="draw"}};
})();
