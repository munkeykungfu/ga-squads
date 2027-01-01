// Layout: side drawer menu, colour mode, Home dashboard, game details, the full-screen card picker
// and the "mark played" screen. Loaded after tour.js and before app.js; app.js calls UI.after()
// at the end of every render. The pickers fill the same hidden dropdowns the forms always used,
// so the existing checks (deck, tChk) still decide which cards are allowed.
var hv="",hside="red",homeT="recent",sqv="",tsv="";
// "Came from": a link that jumps to another page's detail view (Stats or Game details to a scenario,
// Home to a game, a custom card to Card workshop) notes the page it left in FROM[view]. That detail
// page's back button then names the page and goes back to it, and so does the phone's Back (nav.js
// presses that button). Opening the detail from its own list, or choosing a tab, forgets it.
var FROM={};
function fromSnap(){var l={home:"Home",log:"Log game",hist:hv?"Game details":"History",sq:sqv?"Squad":"Squads",tour:tsv?"Tournament list":"Tournament",stats:"Stats",
 scn:scv?"Scenario":"Scenarios",db:"Cards",rules:"Rules",col:"Collection",cw:"Card workshop",sw:"Scenario workshop",lib:"Sync, Backup and Settings",fb:"Report",fbm:"My reports",fbi:"Inbox",guide:"User guide",dice:"Dice",prac:"Practice",ev:"Event"}[tab]||"Back";
 return{t:tab,l:l,hv:hv,hside:hside,sqv:sqv,tsv:tsv,scv:scv,y:window.scrollY||0}}
function fromLbl(k,def){return FROM[k]?FROM[k].l:def}
// returns true when it went back to the page noted for view k
function fromBack(k){var s=FROM[k];if(!s)return false;delete FROM[k];
 hv=s.hv;hside=s.hside;sqv=s.sqv;tsv=s.tsv;scv=s.scv;if(s.t!=="log")ge="";sqe=null;if(window.CW&&k==="cw"&&s.t!=="cw")CW.leave();
 if(window.NAV)NAV.to(s.t);else go(s.t);window.scrollTo(0,s.y);return true}
var UI=(function(){
var ICON={shuf:'<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',plus:'<path d="M12 6v12M6 12h12"/>',minus:'<path d="M6 12h12"/>',chev:'<path d="M9 5l7 7-7 7"/>',back:'<path d="M15 5l-7 7 7 7"/>',
 down:'<path d="M6 9l6 6 6-6"/>',up:'<path d="M6 15l6-6 6 6"/>',check:'<path d="M5 12l5 5 9-10"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>'}
function key(n){var m=/\[([A-Z0-9]+-U\d+A?)\]$/.exec(n||"")||/\(([A-Z0-9]+-T\d+)\)$/.exec(n||"");return m?m[1]:""}
function img(n){var k=key(n);return k?NC.th(k):""}
// "" , or the wording of tactics card n to show beside its small picture (new card design only)
function wrd(n){return NC.words(key(n))}
// full: a tactics card with its wording (a hand)
function thumb(n,cls,full){if(window.CW&&CW.isN(n))return CW.thumb(n,cls);var s=full&&key(n)?NC.full(key(n)):img(n);return s?'<img class="'+cls+(full?" nc-f":"")+(NC.has(key(n))?" nc-i":"")+'" src="'+s+'" alt="'+esc(cname(n))+'" loading="lazy" decoding="async">':'<span class="'+cls+' noimg">'+esc(cname(n))+'</span>'}
var TN={A:"Attack",C:"Command",R:"Response"};
function fd(d){if(!d)return"";var x=new Date(d+"T12:00:00");return isNaN(x)?esc(d):x.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}
function byDate(a,b){return b.d<a.d?-1:b.d>a.d?1:b.id<a.id?-1:1}
function seg(list,cur,a){return '<div class="segc" role="group">'+list.map(function(x){return '<button type="button" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(x[0]===cur)+'"'+(x[2]?' class="'+x[2]+'"':"")+'>'+x[1]+'</button>'}).join("")+'</div>'}
function first(p){return esc(String(p||"").split(" ")[0])}

// ---------- drawer and colour mode ----------
function drawer(o){var d=$("#drawer"),v=$("#veil");if(!d)return;d.hidden=!o;v.hidden=!o;$("#mbtn").setAttribute("aria-expanded",String(o));document.body.classList.toggle("dopen",o);
 if(o){var c=d.querySelector('[aria-current="true"]')||d.querySelector("button");if(c)c.focus()}}
function curTheme(){return document.documentElement.dataset.theme||"auto"}
function theme(v){if(v==="auto")delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=v;try{localStorage.setItem("ga-theme",v)}catch(e){}paintTheme()}
function paintTheme(){document.querySelectorAll("[data-a=theme]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.v===curTheme()))});
 var m=document.querySelector('meta[name="theme-color"]'),dk=curTheme()==="dark"||curTheme()==="auto"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches;if(m)m.content=dk?"#10161f":"#16202e"}

// ---------- Home ----------
function row(g){var z=win(g),col=z==="red"?"r":z==="blue"?"b":"d",res=z==="draw"?"Draw":z?first(g[z].p)+" won":"";
 var sc=function(v){return v==null?"–":v};
 return '<button class="gr '+col+'" data-a="hopen" data-i="'+esc(g.id)+'"><i aria-hidden="true"></i><span class="gt"><b><span class="cr">'+first(g.red.p)+'</span> v <span class="cb">'+first(g.blue.p)+'</span>'+(res?" · "+res:"")+'</b><span>'+(window.CW&&CW.gHas(g)?'<i class="ccb">Non-official</i> ':'')+esc([gfmt(g)==="cc"?gtype(g):"Friendly",g.s].filter(Boolean).join(" · "))+(g.d?" · "+fd(g.d):"")+'</span></span><b class="gs">'+sc(g.red.v)+'–'+sc(g.blue.v)+'</b>'+ic("chev")+'</button>'}
function homeStats(){var GS=window.CW?S.games.filter(CW.stOk):S.games;if(!GS.length)return '<p class="empty">Stats appear once you have logged a game.</p>';
 var n=GS.length,rw=0,bw=0,P={},pc=function(a,b){return b?Math.round(a/b*100):0};
 GS.forEach(function(g){var z=win(g);if(z==="red")rw++;if(z==="blue")bw++;["red","blue"].forEach(function(c){var p=g[c].p||c,o=P[p]||(P[p]={n:0,w:0});o.n++;if(z===c)o.w++})});
 var pl=Object.keys(P).map(function(k){return[k,P[k]]}).sort(function(a,b){return pc(b[1].w,b[1].n)-pc(a[1].w,a[1].n)||b[1].n-a[1].n||a[0].localeCompare(b[0])}).slice(0,5);
 var sq=S.squads.map(function(q){return[q,sqRec(q.id)]}).filter(function(e){return e[1].n}).sort(function(a,b){return b[1].w-a[1].w||a[1].l-b[1].l}).slice(0,3);
 var t=function(v,l,c){return '<div class="tile '+c+'"><b>'+v+'</b><span>'+l+'</span></div>'};
 return '<div class="tiles t3">'+t(n,n===1?"Game":"Games","g")+t(pc(rw,n)+"%","Red wins","r")+t(pc(bw,n)+"%","Blue wins","b")+'</div>'
 +'<section class="card"><h3>Win rate by player</h3>'+pl.map(function(e){var p=pc(e[1].w,e[1].n);return '<div class="pr"><span>'+esc(e[0])+'</span><span class="bt"><i style="width:'+Math.max(3,p)+'%"></i></span><span>'+p+'% · '+e[1].w+' of '+e[1].n+'</span></div>'}).join("")+'</section>'
 +(sq.length?'<section class="card"><h3>Top squads</h3>'+sq.map(function(e){var r=e[1];return '<div class="tsr"><span><b>'+esc(e[0].name)+'</b><span>'+r.n+(r.n===1?" game":" games")+'</span></span><b>'+r.w+'–'+r.l+(r.d?'–'+r.d:"")+'</b></div>'}).join("")+'</section>':"")
 +'<p class="more"><button class="lnk" data-t="stats">See all stats</button></p>'}
function home(){var G=S.games.slice().sort(byDate);
 return '<div class="hero"><img src="icons/head.png" alt="" width="72" height="72"><h1>GA SQUADS</h1><p class="sub">Unofficial Gundam Assemble resource hub</p><div class="pips" aria-hidden="true"><i></i><i></i><i></i></div></div>'
 +'<p class="intro">Everything for your games: build squads from your collection, keep score as you play, look up rules and scenarios, and see who’s winning. Works offline; sign in to sync.</p>'
 +(window.HD&&HD.pending()?'<div class="resw"><button class="cta resume" data-a="hdresume"><span class="ci">'+ic("chev")+'</span><span class="ct"><b>Game in progress · Resume</b><span>'+esc(HD.line())+'</span></span></button><button type="button" class="rx" data-a="hdask" aria-label="Discard game in progress"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>':'')+'<button class="cta" data-t="log"><span class="ci">'+ic("plus")+'</span><span class="ct"><b>Log a game</b><span>'+(G.length?"Last game: "+fd(G[0].d):"Record your first game")+'</span></span></button>'
 +seg([["recent","Recent games"],["stats","Stats"]],homeT,"homet")
 +(homeT==="recent"?(G.length?'<div class="rl">'+G.slice(0,5).map(row).join("")+'</div><p class="more"><button class="lnk" data-t="hist">See all history</button></p>':'<p class="empty">No games yet. Tap Log a game to record your first one.</p>'):homeStats())
 +'<p class="disc">This is a fan-made app. It is not made by, endorsed by or affiliated with Bandai Namco or BANDAI SPIRITS. Gundam Assemble, its card art and its card text belong to their owners. The card pictures are drawn for this app. Photos of the models, and Bandai’s own card pictures if you switch to them, are loaded from Bandai’s official card list website.</p>'}

// ---------- History: game details ----------
function detail(id){var g=S.games.filter(function(x){return x.id===id})[0];if(!g){hv="";return null}
 var z=win(g),tie=z&&z!=="draw"&&g.red.v===g.blue.v,c=hside==="blue"?"blue":"red",x=g[c],sv=function(v){return v==null?"–":v};
 var lab=function(k){var w=z===k?' · Winner':"";return '<span class="dl '+k+'">'+(k==="red"?"Red":"Blue")+w+'</span>'};
 var sqn=function(s){var q=s.sq&&sqBy(s.sq),r=s.ts&&tsBy(s.ts);return q?esc(q.name):r?esc(r.name):""};
 var h='<p class="bk"><button class="sm" data-a="hback">'+ic("back")+' '+esc(fromLbl("hist","History"))+'</button></p><h2>Game details</h2>'
 +'<section class="card gd"><p class="mute">'+esc([g.d?fd(g.d):"",gtype(g)].filter(Boolean).join(" · "))+(g.s?' · '+scLink(g.s):"")+(SX.firstOf(g)?' · '+(SX.firstOf(g)==="red"?"Red":"Blue")+' went first':"")+'</p>'
 +'<div class="gdh"><div>'+lab("red")+'<b>'+esc(g.red.p)+'</b><span>'+sqn(g.red)+'</span></div><div class="gdv"><span class="cr">'+sv(g.red.v)+'</span><span class="mute"> – </span><span class="cb">'+sv(g.blue.v)+'</span></div><div class="rt">'+lab("blue")+'<b>'+esc(g.blue.p)+'</b><span>'+sqn(g.blue)+'</span></div></div>'
 +(window.CW&&CW.gHas(g)?'<p class="ccnote">'+WARN+'<span><b>Non-official content:</b> this game used custom cards or a custom scenario. It’s left out of Stats unless you include those games there.</span></p>':'')+(z==="draw"?'<p class="mute">Draw</p>':tie?'<p class="mute">Won on the tie-break</p>':"")+(g.note?'<p class="gnote">'+esc(g.note)+'</p>':"")+'</section>'+(window.ST?ST.hist(g):"")
 +seg([["red","Red: "+first(g.red.p),"red"],["blue","Blue: "+first(g.blue.p),"blue"]],c,"hside");
 var keys=x.u.concat(x.cr?[x.cr]:[],x.t).map(key).filter(Boolean);
 h+='<h3>Units</h3><div class="ug3">'+(x.u.length?x.u.concat(x.cr?[x.cr]:[]).map(function(n){return '<button class="uc" data-a="cvo" data-k="'+key(n)+'" data-l="'+esc(keys.join(","))+'">'+thumb(n,"tu")+'<span>'+esc(cname(n))+(key(n)?'<span class="pkno">'+esc(key(n))+'</span>':'')+'</span></button>'}).join(""):'<p class="empty">No units recorded.</p>')+'</div>';
 // hand-draw games (dw = cards drawn) also say which cards were drawn but not played, and which never came out
 var dw=x.dw&&x.dw.length?x.dw:null,rp=(x.pl||[]).slice(),np=0,rows=x.t.map(function(n){var j=rp.indexOf(n),p=j>=0;if(p){rp.splice(j,1);np++}var t=ty(n);
  return '<div class="tr2'+((x.pl||dw)&&!p?" np":"")+(dw&&!p&&dw.indexOf(n)<0?" nd":"")+'"><button class="tx" data-a="cvo" data-k="'+key(n)+'" data-l="'+esc(keys.join(","))+'" aria-label="Enlarge '+esc(cname(n))+'">'+thumb(n,"tt")+'</button><span class="tn"><b>'+esc(cname(n))+'</b><span class="ty-'+t+'">'+(TN[t]||"")+'</span></span>'+(p?'<span class="pb">'+ic("check")+'Played</span>':dw?'<span class="hst'+(dw.indexOf(n)<0?' nd">Not drawn':'">Drawn, not played')+'</span>':x.pl?'<span class="mute">Not played</span>':"")+'</div>'}).join("");
 h+='<div class="hrow"><h3>Tactics cards'+(dw?' <span class="dtag">Hand draw</span>':"")+'</h3>'+(dw?'<span class="mute">'+np+' played · '+dw.length+' drawn of '+x.t.length+'</span>':x.pl?'<span class="mute">'+np+' of '+x.t.length+' played</span>':"")+'</div>'+(x.t.length?'<div class="card tl2">'+rows+'</div>':'<p class="empty">'+(x.nt?"Tactics cards weren’t tracked in this game.":"No tactics cards recorded.")+'</p>')
 +'<div class="acts"><button class="go" data-a="gedit" data-i="'+esc(g.id)+'">'+ic("edit")+' Edit game</button><button class="sm" data-a="sgshare" data-i="'+esc(g.id)+'">Send to opponent</button><button class="sm" data-a="gdel" data-i="'+esc(g.id)+'">'+(arm==="g"+g.id?"Sure? Delete it":"Delete")+'</button></div>';
 return h}

// ---------- read-only views of a squad and a registration (Edit button to change) ----------
// the tactics cards of a saved squad, in the order picked with the Sort drop-down (tSort, shared with the picker), with a line between groups
function tgrid(list,cols){var nc=NC.on(),L=tSort(list.map(function(n){return{v:n}}),function(e){return e.v}),h=tDiv(L);return grid(L.map(function(e){return e.v}),"tt",cols,function(n,i){return h(L[i],i)},nc)}
function grid(list,cls,cols,pre,nc){var keys=list.map(key).filter(Boolean);return '<div class="vg c'+cols+(nc?" nc-l":"")+'">'+list.map(function(n,i){return(pre?pre(n,i):"")+'<button class="uc'+(nc?" nc-c":"")+'" data-a="cvo" data-k="'+key(n)+'" data-l="'+esc(keys.join(","))+'">'+thumb(n,cls)+'<span'+(nc?' class="nc-h"':"")+'>'+esc(cname(n))+((nc||cls==="tu")&&key(n)?'<span class="pkno">'+esc(key(n))+'</span>':'')+'</span>'+(nc?wrd(n):"")+'</button>'}).join("")+'</div>'}
function mix(t){var c={A:0,C:0,R:0};t.forEach(function(n){if(c[ty(n)]!=null)c[ty(n)]++});return["A","C","R"].filter(function(k){return c[k]}).map(function(k){return '<span class="mx ty-'+k+'"><i></i>'+c[k]+" "+TN[k]+'</span>'}).join("")}
function sqView(id){var q=sqBy(id);if(!q){sqv="";return null}var r=sqRec(q.id);
 return '<p class="bk"><button class="sm" data-a="sqback">'+ic("back")+' Squads</button></p><div class="vh"><h2>'+esc(q.name)+szTag(q)+'</h2>'+(q.rec?'':'<button class="go" data-a="sqedit" data-i="'+esc(q.id)+'">'+ic("edit")+' Edit</button>')+'</div>'+(q.rec?'<p class="mute">Built-in squad'+(q.scn?' for '+esc(q.scn)+(q.side?' ('+(q.side==="red"?"Red":"Blue")+' player)':''):'')+'. Copy it to make your own version.</p>':'')
 +'<p class="rec">'+recTxt(r)+'</p>'+colNote(q.u,q.t)+(window.CW?CW.note(q.u,q.t):"")
 +'<h3>Units</h3>'+grid(q.u,"tu",q12(q)?4:3)+(q.cr?'<h3>Carrier</h3>'+grid([q.cr],"tu",3):'')+'<div class="hrow"><h3>Tactics cards</h3>'+sortSel()+'</div><p class="mxs">'+mix(q.t)+'</p>'+tgrid(q.t,3)
 +(function(){var L=q.t.filter(tscn);return L.length?'<p class="scnote">'+L.map(function(t){return '<b>'+esc(cname(t))+'</b>'}).join(", ")+(L.length>1?" need ":" needs ")+esc(tscn(L[0]))+'. Fine for Friendly games on that scenario, but not allowed in Challenger Cup.</p>':""})()
 +(q.note?'<p class="gnote">'+esc(q.note)+'</p>':"")
 +'<div class="acts"><button class="go" data-a="shopen" data-i="'+esc(q.id)+'">Share code</button><button class="sm" data-a="skopen" data-i="'+esc(q.id)+'">Squad card</button><button class="sm" data-a="sqcopy" data-i="'+esc(q.id)+'">Copy</button><button class="sm" data-a="pdfsq" data-i="'+esc(q.id)+'">PDF</button>'+(q.rec?'':'<button class="sm" data-a="sqdel" data-i="'+esc(q.id)+'">'+(arm==="s"+q.id?"Sure? Delete it":"Delete")+'</button>')+'</div>'+tdView(q)}

// ---------- test draw: a shuffled deck of the squad's tactics; drawn cards build a hand you can mark played. Not saved. ----------
var TD=null;
function rnd(n){if(window.crypto&&crypto.getRandomValues){var a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%n}return Math.floor(Math.random()*n)}
function shuffle(l){var a=l.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),x=a[i];a[i]=a[j];a[j]=x}return a}
function tdFor(q){var sig=q.id+"|"+q.t.join("|");if(!TD||TD.sig!==sig)TD={sig:sig,deck:shuffle(q.t),hand:[],pl:[]};return TD}
function tdView(q){if(!q.t.length)return"";var d=tdFor(q),left=d.deck.length,np=d.pl.filter(Boolean).length,keys=d.hand.map(key).filter(Boolean);
 var hand=d.hand.map(function(n,i){var p=d.pl[i];return '<div class="tdc'+(p?" used":"")+'"><button class="tdi" data-a="cvo" data-k="'+key(n)+'" data-l="'+esc(keys.join(","))+'" aria-label="Enlarge '+esc(cname(n))+'"><i class="tdn">'+(i+1)+'</i>'+thumb(n,"tt",1)+(p?'<span class="tick">'+ic("check")+'</span>':"")+'</button><span class="tdl">'+esc(cname(n))+'</span><button class="tdp" data-a="tdplay" data-i="'+i+'" aria-pressed="'+!!p+'">'+(p?ic("check")+"Played":"Play")+'</button></div>'}).join("");
 return '<section class="td" id="td"><h3>Test draw</h3><p class="mute">A shuffled deck of this squad’s tactics cards. Cards stay in your hand until you reshuffle. Tap Play to mark a card played.'+(q12(q)?" This draws from all 12 cards; in a game you leave 3 out.":"")+'</p>'
 +'<div class="tdk"><div class="tdpile'+(left?"":" empty")+'" aria-label="'+left+' left in deck"><span class="tdb"></span><span class="tdb"></span><span class="tdb"><b>'+left+'</b><small>left in deck</small></span></div>'
 +'<div class="tdbs"><button class="sm" data-a="tdraw" data-n="1"'+(left<1?" disabled":"")+'>Draw 1</button><button class="sm" data-a="tdraw" data-n="3"'+(left<3?" disabled":"")+'>Draw 3</button><button class="sm" data-a="tdraw" data-n="'+left+'"'+(left<1?" disabled":"")+'>'+(d.hand.length?"Draw the rest ("+left+")":"Draw all ("+left+")")+'</button></div></div>'
 +'<div class="hrow"><h4>Your hand · '+d.hand.length+(d.hand.length===1?" card":" cards")+'</h4>'+(d.hand.length?'<span class="mute">'+np+' played</span>':"")+'</div>'
 +(d.hand.length?'<div class="tdh">'+hand+'</div>':'<p class="empty">Draw cards to start a test hand.</p>')
 +'<div class="acts"><button class="sm" data-a="tdre"'+(d.hand.length?"":" disabled")+'>'+ic("shuf")+' Reshuffle</button></div></section>'}
function tdPaint(){var q=sqBy(sqv),el=document.getElementById("td");if(q&&el)el.outerHTML=tdView(q)}
function tsView(id){var r=tsBy(id);if(!r){tsv="";return null}var ok=tsOk(r);
 return '<p class="bk"><button class="sm" data-a="tsback">'+ic("back")+' Tournament</button></p><div class="vh"><h2>'+esc(r.name)+'</h2><button class="go" data-a="tsedit" data-i="'+esc(r.id)+'">'+ic("edit")+' Edit</button></div>'
 +'<p><span class="'+(ok?"rec":"bad")+'">'+(ok?"Valid":"Not valid yet: tap Edit to fix it")+'</span> · <span class="rec">'+recTxt(tsRec(r.id))+'</span></p>'
 +r.regs.map(function(q,i){var lo=leftOut(r,q);return '<section class="card tv"><div class="vh"><h3>'+esc(qn(q,i))+'</h3></div><p class="rec">'+recTxt(tsRec(r.id,q))+'</p>'
  +colNote(q.u.filter(Boolean),q.t.filter(Boolean))+'<p class="vl">Units</p>'+grid(q.u.filter(Boolean),"tu",4)+'<div class="hrow"><p class="vl">Tactics cards</p>'+sortSel()+'</div><p class="mxs">'+mix(q.t)+'</p>'+tgrid(q.t.filter(Boolean),4)
  +(lo.n&&lo.top.length?'<p class="mute">Left out most: '+lo.top.map(esc).join(", ")+'</p>':'')+'<p><button class="sm" data-a="ts2sq" data-v="ts|'+esc(r.id)+'|'+i+'">Save as squad</button></p></section>'}).join("")
 +(r.note?'<p class="gnote">'+esc(r.note)+'</p>':'')
 +'<div class="acts"><button class="go" data-a="shts" data-i="'+esc(r.id)+'">Share code</button><button class="sm" data-a="tscopy" data-i="'+esc(r.id)+'">Copy</button><button class="sm" data-a="pdfts" data-i="'+esc(r.id)+'">PDF</button><button class="sm" data-a="tsdel" data-i="'+esc(r.id)+'">'+(arm==="t"+r.id?"Sure? Delete it":"Delete")+'</button></div>'}

// ---------- summary rows that open the picker ----------
// <button class="pkrow" data-f="gf" data-p="red" data-k="u" data-n="3" data-l="Units">, filled in by paint()
function prow(f,p,k,n,l,big){return '<button type="button" class="pkrow'+(big?" big":"")+'" data-a="pko" data-f="'+f+'" data-p="'+p+'" data-k="'+k+'" data-n="'+n+'" data-l="'+esc(l)+'"></button>'}
function plrow(c){return '<details class="pld" data-p="'+c+'"><summary></summary><div class="pldb"></div></details>'}
// red warning triangle drawn on a chosen card that is no longer valid
var TRI='<svg viewBox="0 0 24 22"><path d="M10.3 1.6a2 2 0 0 1 3.4 0l9.6 17a2 2 0 0 1-1.7 3H2.4a2 2 0 0 1-1.7-3z" fill="#e5434f"/><path d="M12 7v6.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.6" fill="#fff"/></svg>';
// why chosen tactic v can't stay on side p of form f, or "": a trait none of the side's units has (e.g. a unit was swapped
// after copying a squad), a scenario-locked card in the wrong Log game scenario, or a card outside the Challenger Cup pool
function tBad(f,p,v){var r=ctr(v);
 if(r){var us=vals(f,p,"u",MAXU),cr=f.elements[p+"cr0"];if(CR_TRAITS&&cr&&cr.value)us.push(cr.value);
  if(!us.some(function(u){return!UT[u]||UT[u].indexOf(r)>=0}))return"Needs a unit with the trait "+r}
 if(f.id==="gf"&&scnClash(v))return"Needs "+tscn(v);
 if(f.id==="tf"&&!inPool(v))return"Needs "+tscn(v)+" (not in the Challenger Cup)";
 return""}
function vals(f,p,k,n){var a=[];for(var i=0;i<n;i++){var s=f.elements[p+k+i];if(s&&s.value)a.push(s.value)}return a}
function paintPl(){var f=$("#gf");if(!f)return;document.querySelectorAll(".pld").forEach(function(d){var p=d.dataset.p,rows="",n=0,t=0;
 var lk=sideBad(p).length>0;
 for(var i=0;i<9;i++){var s=f.elements[p+"t"+i],c=f.elements[p+"pl"+i];if(!s||!s.value||!c)continue;t++;if(c.checked)n++;var v=s.value,y=ty(v);
  rows+='<button type="button" class="plr'+(c.checked?" on":"")+'" data-a="plt2" data-p="'+p+'" data-i="'+i+'" aria-pressed="'+c.checked+'">'+thumb(v,"tt")+'<span class="tn"><b>'+esc(cname(v))+'</b><span class="ty-'+y+'">'+(TN[y]||"")+'</span></span><span class="tick">'+(c.checked?ic("check"):"")+'</span></button>'}
 d.querySelector("summary").innerHTML='<span class="pkl"><b>Played</b><span>'+(t?(lk?"Fix the squad problems first":n?n+" of "+t+" played":"Tap to mark the cards you play"):"Choose tactics first")+'</span></span>'+ic("down");
 d.querySelector(".pldb").innerHTML=lk&&t?'<p class="ferr">'+WARN+'<span>'+esc(lockTxt(p))+'</span></p>':rows||'<p class="mute">Choose tactics cards first.</p>'})}
function paint(){paintPl();document.querySelectorAll(".pkrow").forEach(function(b){var f=document.getElementById(b.dataset.f||"gf");if(!f)return;var p=b.dataset.p,k=b.dataset.k;
 if(b.classList.contains("pl")){var t=vals(f,p,"t",9),n=0;for(var i=0;i<9;i++){var s=f.elements[p+"t"+i],c=f.elements[p+"pl"+i];if(s&&s.value&&c&&c.checked)n++}
  b.innerHTML='<span class="pkl"><b>Played</b><span>'+(t.length?(sideBad(p).length?"Fix the squad problems first":n?n+(n===1?" card":" cards")+" played":"Tap to mark the cards you played"):"Choose tactics first")+'</span></span>'+ic("chev");b.disabled=!t.length||sideBad(p).length>0;return}
 var N=+b.dataset.n,v=vals(f,p,k,N),cls=k==="t"?"tt":"tu",th="";
 if(k==="t"&&f.id!=="gf")v=tSort(v.map(function(x){return{v:x}}),function(e){return e.v}).map(function(e){return e.v}); // the squad being built: same order as the picker
// a tactic that can't be used here (trait no unit has, wrong scenario in Log game, outside the Challenger Cup pool) gets a red warning triangle
 var flag=function(x){var t0=thumb(x,cls),bad=k==="t"?tBad(f,p,x):"";return bad?'<span class="cw" title="'+esc(bad)+'">'+t0+'<b class="bd" aria-hidden="true">'+TRI+'</b></span>':t0};
 if(b.classList.contains("big")){var nc=k==="t"&&NC.on();if(nc)flag=(function(f0){return function(x){return '<span class="nc-c">'+f0(x)+'<span class="nc-h">'+esc(cname(x))+(key(x)?'<span class="pkno">'+esc(key(x))+'</span>':"")+'</span>'+wrd(x)+'</span>'}})(flag);for(var j=0;j<N;j++)th+=v[j]?flag(v[j]):nc&&v.length?"":'<span class="'+cls+' empt">'+ic("plus")+'</span>'}
 else th=v.map(flag).join("");
 b.innerHTML='<span class="pkl"><b>'+esc(b.dataset.l)+'</b><span>'+v.length+' of '+N+(v.length<N?" · tap to choose":"")+'</span></span>'+(b.classList.contains("big")?"":ic("chev"))+(th?'<span class="pth '+k+(nc&&v.length?" nc-l":"")+'">'+th+'</span>':"")})}

// ---------- full-screen picker ----------
// order of the tactics cards while building a squad, kept on this phone. Same choices and groups as the squad card (squadcard.js)
var tso="trait",GN={trait:["Signature","Trait locked","Generic"],type:["Attack","Command","Response"]};try{tso=localStorage.getItem("ga-pick-sort")||tso}catch(e){}if(tso!=="type"&&tso!=="az")tso="trait";
function tSort(L,get){return L.map(function(e){return{e:e,x:SQK.info(get(e))}}).sort(function(a,b){return SQK.sorter(tso)(a.x,b.x)}).map(function(z){z.e.g=SQK.group(tso,z.x);return z.e})}
// a line and the group's name above each group of a sorted list, unless every card is in the same one
function tDiv(L){var many=L.some(function(e){return e.g!==L[0].g});return function(e,i){return many&&(!i||e.g!==L[i-1].g)?'<h3 class="pgh">'+((GN[tso]||[])[+e.g]||"Other")+'</h3>':""}}
function sortSel(){return '<select class="pks" aria-label="Sort tactics cards by">'+SQK.SO.map(function(x){return '<option value="'+x[0]+'"'+(tso===x[0]?" selected":"")+'>Sort: '+x[1]+'</option>'}).join("")+'</select>'}
var P=null;
function els(){var f=document.getElementById(P.f);if(!f)return[];var r=f.querySelector('.pkrow[data-p="'+P.p+'"][data-k="'+P.k+'"]');if(r)P.n=+r.dataset.n; // fewer slots once extra cards are taken out
 var a=[];for(var i=0;i<P.n;i++){var s=f.elements[P.p+P.k+i];if(s)a.push(s)}return a}
function why(o){var m=/\(([^)]*)\)\s*$/.exec(o.textContent||""),r=m?m[1]:"not allowed";return r.charAt(0).toUpperCase()+r.slice(1)}
function subOf(f,p){var e=f.elements,g=function(n){var x=e[n];if(!x)return"";if(x.value==="__new")return(e[p+"pn"]||{}).value||"";return x.value||""};
 if(f.id==="gf")return g(p+"p")||(p==="red"?"Red player":"Blue player");if(f.id==="sf")return g("sqn")||"New squad";var m=/^q(\d)$/.exec(p);return m?(g(p+"n")||"Squad "+(+m[1]+1))+(g("tn")?" · "+g("tn"):""):""}
function open(b){var f=document.getElementById(b.dataset.f);if(!f)return;
 var c=b.dataset.p,k=b.dataset.k,m=/^q(\d)$/.exec(c),side=c==="red"?"Red ":c==="blue"?"Blue ":m?"Squad "+(+m[1]+1)+" ":"Squad ";
 P={m:"pick",f:b.dataset.f,p:c,k:k,n:+b.dataset.n,title:side+(k==="u"?"units":k==="cr"?"Carrier":"tactics"),sub:subOf(f,c),q:"",ty:"",un:false};show()}
function openPl(c){if(sideBad(c).length)return say(lockTxt(c));P={m:"pl",f:"gf",p:c,title:(c==="red"?"Red":"Blue")+" tactics played",sub:subOf($("#gf"),c)};show()}
function show(){var d=$("#pk");if(!d){d=document.createElement("div");d.id="pk";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");document.body.appendChild(d)}
 d.setAttribute("aria-label",P.title);document.body.classList.add("pko");try{if(!(history.state&&history.state.pk))history.pushState({pk:1},"")}catch(e){}render();var x=d.querySelector(".pkh button");if(x)x.focus()}
function close(){var d=$("#pk");if(d)d.remove();P=null;document.body.classList.remove("pko");paint()}
function done(){if(history.state&&history.state.pk)history.back();else close()}
function fire(s){s.dispatchEvent(new Event("change",{bubbles:true}))}
function render(){var d=$("#pk");if(!d||!P)return;var sc=d.querySelector(".pkc"),top=sc?sc.scrollTop:0;
 d.innerHTML=P.m==="pl"?renderPl():renderPick();if(window.CW)CW.fitIn(d);sc=d.querySelector(".pkc");if(sc)sc.scrollTop=top}
function renderPl(){var f=$("#gf"),rows="",n=0,t=0;for(var i=0;i<9;i++){var s=f.elements[P.p+"t"+i],c=f.elements[P.p+"pl"+i];if(!s||!s.value||!c)continue;t++;if(c.checked)n++;var v=s.value,y=ty(v);
  rows+='<button class="plr'+(c.checked?" on":"")+'" data-a="plt" data-i="'+i+'" aria-pressed="'+c.checked+'">'+thumb(v,"tt")+'<span class="tn"><b>'+esc(cname(v))+'</b><span class="ty-'+y+'">'+(TN[y]||"")+'</span></span><span class="tick">'+(c.checked?ic("check"):"")+'</span></button>'}
 return head()+'<div class="pkc"><p class="pkn"><b>Tap each card you played.</b><span>'+n+' of '+t+' played</span></p>'+(rows||'<p class="empty">Choose tactics cards first.</p>')+'</div><div class="pkf"><button class="go wide" data-a="pkx">Done</button></div>'}
function head(){return '<div class="pkh"><button class="ib" data-a="pkx" aria-label="Back">'+ic("back")+'</button><div><b>'+esc(P.title)+'</b><span>'+esc(P.sub)+'</span></div></div>'}
function renderPick(){var E=els();if(!E.length){close();return""}var f=document.getElementById(P.f);
 var empty=E.filter(function(s){return!s.value}),ref=empty[0]||E[0],full=!empty.length,cnt={},chosen=0;
 E.forEach(function(s){if(s.value){cnt[s.value]=(cnt[s.value]||0)+1;chosen++}});
 var q=P.q.toLowerCase().split(/[\s,]+/).filter(Boolean),av=[],un=[];
 [].slice.call(ref.options,1).sort(function(a,b){return a.dataset.i-b.dataset.i}).forEach(function(o){var v=o.value,y=ty(v);if(P.ty&&y!==P.ty)return;
  var hay=(o.dataset.n+" "+key(v)+" "+(o.dataset.r||"")+" "+(UT[v]||[]).join(" ")+" "+(window.CV?CV.words(key(v)):"")).toLowerCase();if(q.some(function(w){return hay.indexOf(w)<0}))return;
  var c=cnt[v]||0;if(c)av.push({v:v,c:c,bad:P.k==="t"?tBad(f,P.p,v):"",mp:P.k==="u"&&isMP(v)&&!o.disabled,own:P.k==="u"&&isMP(v)&&o.disabled&&/\(you own \d+\)$/.test(o.textContent)?why(o):""});else if(o.disabled)un.push({v:v,w:why(o)});else av.push({v:v,c:0})});
 var nc=P.k==="t"&&NC.on(),tile=function(e){var on=e.c>0,dim=!on&&full,cls=P.k==="t"?"tt":"tu";
  return '<div class="pt'+(nc?" nc-c":"")+(on?" on":"")+(dim?" dim":"")+(e.bad?" bad":"")+'"><button data-a="pkt" data-v="'+esc(e.v)+'" aria-pressed="'+on+'"'+(dim?' disabled aria-label="'+esc(cname(e.v))+', squad full"':' aria-label="'+esc(cname(e.v))+(key(e.v)?", "+esc(key(e.v)):"")+(e.bad?", not valid: "+esc(e.bad):"")+'"')+'>'+thumb(e.v,cls)+(e.bad?'<span class="bd" aria-hidden="true">'+TRI+'</span>':on?'<span class="tick">'+ic("check")+'</span>':"")+(e.c>1?'<span class="cnt">×'+e.c+'</span>':"")+'</button><span class="ptn'+(nc?" nc-h":"")+'">'+esc(cname(e.v))+(window.CW&&CW.isN(e.v)?' <i class="ccb">Custom</i>':'')+(key(e.v)?'<span class="pkno">'+esc(key(e.v))+'</span>':'')+'</span>'+(e.bad?'<span class="ptbad">'+esc(e.bad)+' · tap to remove</span>':"")+(e.mp&&!full?'<button class="sm add" data-a="pkadd" data-v="'+esc(e.v)+'">+ Another</button>':e.own&&!full?'<span class="pkown">'+esc(e.own)+'</span>':"")+(nc?wrd(e.v):"")+'</div>'};
 var ut=function(e){var u=/^In /.test(e.w);return '<div class="pu'+(nc?" nc-c":"")+(u?" used":"")+'"><span class="pui">'+thumb(e.v,P.k==="t"?"tt":"tu")+(u?'<span class="tick">'+ic("check")+'</span>':"")+'</span><b'+(nc?' class="nc-h"':"")+'>'+esc(cname(e.v))+'</b>'+(key(e.v)?'<span class="pkno">'+esc(key(e.v))+'</span>':'')+'<span>'+(u?"Chosen: ":"")+esc(e.w)+'</span>'+(nc?wrd(e.v):"")+'</div>'};
 if(P.k==="t"){av=tSort(av,function(e){return e.v});un=tSort(un,function(e){return e.v})}
 var div=P.k==="t"?tDiv(av):function(){return""};
 un.sort(function(a,b){return(/^In /.test(b.w)?1:0)-(/^In /.test(a.w)?1:0)});
 var filt=P.k==="t"?'<div class="pkty">'+[["","All"],["A","Attack"],["C","Command"],["R","Response"]].map(function(x){return '<button class="sm seg'+(x[0]?" ty-"+x[0]:"")+'" data-a="pkty" data-v="'+x[0]+'" aria-pressed="'+(P.ty===x[0])+'">'+x[1]+'</button>'}).join("")+sortSel()+'</div>':"";
 var cchip=P.f==="sf"||P.f==="tf"?'<div class="cchip"><div><b>My collection only</b><span>'+esc(colSum())+' · set them in Collection</span></div>'+swBtn(colOn(),"colpk","My collection only")+'</div>':"";
 return head()+'<div class="pkc"><input type="search" id="pkq" aria-label="Search cards" placeholder="Search by name, pack number, trait or card text" value="'+esc(P.q)+'" autocomplete="off">'+cchip+filt
 +'<p class="pkn"><b>Available <span class="mute">('+av.length+')</span></b><span><b class="'+(full?"okc":"cr")+'">'+chosen+' of '+E.length+'</b> chosen</span></p>'
 +(av.length?'<div class="pg '+P.k+(nc?" nc-l":"")+'">'+av.map(function(e,i){return div(e,i)+tile(e)}).join("")+'</div>':'<p class="empty">No cards match.</p>')
 +(un.length?'<button class="unh" data-a="pkun" aria-expanded="'+P.un+'"><span><b>Unavailable <span class="mute">('+un.length+')</span></b><span>'+(P.un?"Tap to hide":"Cards you can’t add right now. Tap to see why.")+'</span></span>'+ic(P.un?"up":"down")+'</button>'+(P.un?'<div class="ugr '+P.k+(nc?" nc-l":"")+'">'+un.map(ut).join("")+'</div>':""):"")
 +'</div><div class="pkf"><span>'+(full?"All "+E.length+" chosen.":"Pick "+empty.length+" more.")+'</span><button class="go" data-a="pkx">Done</button></div>'}
function tap(v,add){var E=els(),i;
 if(!add)for(i=E.length-1;i>=0;i--)if(E[i].value===v){E[i].value="";fire(E[i]);return render()}
 for(i=0;i<E.length;i++)if(!E[i].value){E[i].value=v;fire(E[i]);if(E[i].value!==v){E[i].value="";fire(E[i]);say("That card can’t be added.")}return render()}
 say("All "+E.length+" are chosen. Tap a chosen card to remove it first.")}

document.addEventListener("click",function(e){
 if(e.target.id==="veil")return drawer(false);
 var b=e.target.closest("button");if(!b)return;
 if(b.id==="mbtn")return drawer(true);
 if(b.id==="dclose")return drawer(false);
 if(b.dataset.t){hv="";sqv="";tsv="";drawer(false);return}
 var a=b.dataset.a;
 if(a==="theme")return theme(b.dataset.v);
 if(a==="homet"){homeT=b.dataset.v;return R()}
 if(a==="hopen"){if(tab==="home")FROM.hist=fromSnap();else delete FROM.hist;hv=b.dataset.i;hside="red";ge="";sqe=null;return go("hist")}
 if(a==="hback"){if(fromBack("hist"))return;hv="";return go("hist")}
 if(a==="hside"){hside=b.dataset.v;return R()}
 if(a==="sqview"){sqv=b.dataset.i;sqe=null;return go("sq")}
 if(a==="sqback"){sqv="";return go("sq")}
 if(a==="tsview"){tsv=b.dataset.i;tse=null;return go("tour")}
 if(a==="tsback"){tsv="";return go("tour")}
 if((a==="plt2"||a==="plt")&&sideBad(a==="plt"?P&&P.p:b.dataset.p).length)return say(lockTxt(a==="plt"?P.p:b.dataset.p));
 if(a==="plt2"){var cb=$("#gf").elements[b.dataset.p+"pl"+b.dataset.i];if(cb){cb.checked=!cb.checked;fire(cb)}return paintPl()}
 if(a==="tdraw"&&TD){TD.hand=TD.hand.concat(TD.deck.splice(0,+b.dataset.n));return tdPaint()}
 if(a==="tdplay"&&TD){var k=+b.dataset.i;TD.pl[k]=!TD.pl[k];return tdPaint()}
 if(a==="tdre"&&TD){TD=null;return tdPaint()}
 if(a==="cvo"){var L=(b.dataset.l||"").split(",").filter(Boolean);if(window.CV&&b.dataset.k)CV.open(b.dataset.k,L);return}
 if(a==="pko")return open(b);
 if(a==="plo")return openPl(b.dataset.p);
 if(a==="pkx")return done();
 if(!P)return;
 if(a==="pkt")return tap(b.dataset.v);
 if(a==="pkadd")return tap(b.dataset.v,true);
 if(a==="pkty"){P.ty=b.dataset.v;return render()}
 if(a==="pkun"){P.un=!P.un;return render()}
 if(a==="colpk"){colToggle();colRecheck();return render()}
 if(a==="plt"){var c=$("#gf").elements[P.p+"pl"+b.dataset.i];if(c){c.checked=!c.checked;fire(c)}return render()}
});
document.addEventListener("input",function(e){if(e.target.id==="pkq"&&P){P.q=e.target.value;render();var q=$("#pkq");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}}});
document.addEventListener("change",function(e){if(e.target.matches("select.pks")){var pk=e.target.closest("#pk"),n=[].indexOf.call(document.querySelectorAll("#app .pks"),e.target);tso=e.target.value;try{localStorage.setItem("ga-pick-sort",tso)}catch(x){}
  if(pk)render();else R();var s=pk?$("#pk .pks"):document.querySelectorAll("#app .pks")[n];if(s)s.focus({preventScroll:true})}setTimeout(paint,0)});
document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(P)done();else if(!$("#drawer").hidden)drawer(false)});
window.addEventListener("popstate",function(){if(P)close()});
if(window.matchMedia)try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",paintTheme)}catch(e){}

return{shuffle:shuffle,home:home,detail:detail,sqView:sqView,tsView:tsView,row:row,prow:prow,plrow:plrow,thumb:thumb,key:key,ic:ic,paint:paint,fd:fd,seg:seg,rnd:rnd,
 after:function(){paint();paintTheme();document.body.dataset.tab=tab;if(P&&!$("#pk"))P=null}};
})();
