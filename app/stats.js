// Stats > v Players: Overview, Units, Squads, Tactics, Matchups and Winning, all from History. app.js draws the title.
// The same layout as Stats > v AI (practice-stats.js); the bars and lists they share are in stats-kit.js.
// With no player picked both sides of every game count; with one picked, only their side does.
// Win rates here only count games with a winner, so draws are shown but not in the percentage.
// Going first uses g.fst ("red" or "blue"), the optional "Who went first?" on Log game. Where the VP came from uses side.sc (score.js).
// Loaded after custom.js and before app.js; uses S, win, stG, spf, sft, ftSel, upk, sqBy, scnBy and esc.
var SX=(function(){
var MIN=3,GOOD=60,BAD=40; // games needed to be listed, and the win % that counts as well / badly
var tab0="o",kind="u",pickU="",pickS="",few=false;
function pc(a,b){return b?Math.round(a/b*100):0}
function sgb(list,cur,a,l){return '<div class="segc" role="group" aria-label="'+l+'">'+list.map(function(x){return '<button type="button" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(x[0]===cur)+'">'+x[1]+'</button>'}).join("")+'</div>'}
function units(s){return s.u.concat(s.cr?[s.cr]:[])}
// who went first: asked on Log game; a tied Challenger Cup top cut game says who went second
function firstOf(g){if(g.fst==="red"||g.fst==="blue")return g.fst;return g.sec==="red"?"blue":g.sec==="blue"?"red":""}
function name(n){return n.replace(/ \[[^\]]*\]$/,"").replace(/ \((?!EW|Destroy)[^)]*\)/g,"")}
var K=SK,range=K.range,bar=K.bar;

// ---------- filters ----------
var F={s:"",when:"",sz:""},WHEN=[["","Any time"],["30","Last 30 days"],["90","Last 90 days"],["365","Last 12 months"]],FEW=5; // FEW: games with a winner before something is ranked
function size(g){return g.sz===5?"5":"3"}
// the scenario, date and squad size filters (app.js, stG, has the game type and player)
function ok(g){if(F.s&&g.s!==F.s||F.sz&&size(g)!==F.sz)return false;if(!F.when)return true;var t=Date.parse(g.d+"T12:00:00");return !isNaN(t)&&t>=Date.now()-F.when*864e5}
function filters(){var sc=[],z={};S.games.forEach(function(g){z[size(g)]=1;if(g.s&&sc.indexOf(g.s)<0)sc.push(g.s)});sc.sort(function(a,b){return a.localeCompare(b)});if(sc.indexOf(F.s)<0)F.s="";if(!z[5]||!z[3])F.sz="";
 var ps=plist();if(spf&&ps.indexOf(spf)<0)ps.unshift(spf);
 return '<div class="filt axfl pl"><label>Player<select id="spf"><option value="">All players</option>'+ps.map(function(p){return '<option'+(p===spf?" selected":"")+'>'+esc(p)+'</option>'}).join("")+'</select></label><label>Game type'+ftSel("sft",sft)+'</label>'
 +K.sel("Scenario","x-s",[["","All scenarios"]].concat(sc.map(function(n){return[n,short(n)]})),F.s)+K.sel("When","x-when",WHEN,F.when)+(z[5]&&z[3]?K.sel("Squad size","x-sz",[["","3v3 and 5v5"],["3","3v3"],["5","5v5"]],F.sz):"")+'</div>'}

// ---------- the numbers ----------
var OT={red:"blue",blue:"red"};
function short(n){return n.replace("Operation ","")}
function num(x){return typeof x==="number"}
// one record for each side that counts: w is 1 won, 0 lost, null for a draw or a game without a result
function recs(p){var r=[];S.games.filter(stG).forEach(function(g){var z=win(g);["red","blue"].forEach(function(c){if(!p||g[c].p===p)r.push({g:g,c:c,me:g[c],op:g[OT[c]],w:z===c?1:z===OT[c]?0:null})})});return r}
// add up sides by one or more keys each: g is every game, n and w only those with a winner
function agg(L,f){var m={};L.forEach(function(x){[].concat(f(x)).filter(function(k,i,a){return k&&a.indexOf(k)===i}).forEach(function(k){var o=m[k]||(m[k]={k:k,g:0,n:0,w:0,L:[]});o.g++;o.L.push(x);if(x.w!==null){o.n++;o.w+=x.w}})});return Object.keys(m).map(function(k){return m[k]})}
function one(L){return agg(L,function(){return "x"})[0]||{g:0,n:0,w:0,L:[]}}
function pic(n,c){var k=UI.key(n),t=UI.thumb(n,"axp"+(c?" "+c:""));return k&&!(window.CW&&CW.isN(n))?'<button type="button" class="axo" data-a="cvo" data-k="'+esc(k)+'" data-l="'+esc(k)+'" aria-label="Open '+esc(name(n))+'">'+t+'</button>':'<span class="axo">'+t+'</span>'}
function trio(q){return '<span class="axt" aria-hidden="true">'+q.u.slice(0,3).map(function(n){return UI.thumb(n,"axp")}).join("")+'</span>'}
function map(n){var z=scnBy(n);return z&&window.scnMap?'<img class="axp" src="'+scnMap(z)+'" alt="" loading="lazy" decoding="async">':""}
function gms(n){return n+" game"+K.s1(n)}
function enough(o){return o.n>=FEW}
function ranked(L){return L.filter(enough).sort(K.best)}
K.opts.xu=[["wr","Win rate"],["g","Games"]];K.opts.xs=K.opts.xu;K.opts.xt=[["wr","Win rate"],["g","Times played"],["d","In most squads"]];K.sort.xu=K.sort.xs=K.sort.xt="wr";
function list(id,t,L,draw,foot){return K.listCard(id,t,'<div class="ax2">'+K.rows(id,L.sort(K.by(K.sort[id])),draw,enough,FEW+" games")+'</div>',(foot||"")+K.KEYT)}
// cards: d is the squads they were in, g the games they were ticked as Played
function tactics(L){var m={};L.forEach(function(x){var pl=x.me.pl||[];(x.me.t||[]).filter(function(k,i,a){return a.indexOf(k)===i}).forEach(function(k){var o=m[k]||(m[k]={k:k,d:0,dp:0,g:0,n:0,w:0});o.d++;if(x.me.pl)o.dp++;if(pl.indexOf(k)<0)return;o.g++;if(x.w!==null){o.n++;o.w+=x.w}})});return Object.keys(m).map(function(k){return m[k]})}

function unitP(L){return list("xu","Units",agg(L,function(x){return units(x.me)}),function(o){return K.wrow(pic(o.k),esc(name(o.k)),[upk(o.k),"in "+gms(o.g)].filter(Boolean).join(" · "),o)},'<p class="mute axk">A win counts for the whole squad, not for what one unit did.</p>')}
function squadP(L){var A=agg(L,function(x){return x.me.sq&&sqBy(x.me.sq)?x.me.sq:""}),no=L.filter(function(x){return !x.me.sq||!sqBy(x.me.sq)}).length;
 if(!A.length)return K.card("Squads",'<p>No games with a saved squad here yet. Pick a saved squad for a player on Log game and its record shows here.</p>');
 return list("xs","Squads",A,function(o){var q=sqBy(o.k),n=agg(o.L,function(x){return x.g.s}).length;return K.wrow(trio(q),esc(q.name),gms(o.g)+(n?" on "+n+" scenario"+K.s1(n):""),o,"axq")},no?'<p class="mute axk">'+'Left out: '+(no===1?"one time":no+" times")+' a player didn’t use a saved squad.</p>':"")}
var TYN={A:"Attack",C:"Command",R:"Response"};
function cardP(L){var T=tactics(L);if(!T.length)return K.card("Tactics cards","<p>No tactics cards logged here yet.</p>");
 return list("xt","Tactics cards",T,function(o){return K.wrow(pic(o.k,"tc"),esc(name(o.k).replace(/ \([A-Z0-9]+-T\d+\)$/,"")),[TYN[ty(o.k)],"in "+o.d+" squad"+K.s1(o.d),o.dp?"played in "+o.g+" of "+o.dp:""].filter(Boolean).join(" · "),o)},'<p class="mute axk">Win rate in the games where the card was ticked as Played. Games where nothing was ticked are left out of it.</p>')}

// where the VP came from, in games scored with the Score tracker
var SRC=[["u","Units defeated"],["g","Garrisons"],["o","Objectives"],["s","Scenario and other"]];
function vpOf(s,k){return k==="o"?(s.o||[]).reduce(function(a,b){return a+b},0):k==="s"?(s.s||0)+(s.x||0):s[k]||0}
function sources(L,p){var T=L.filter(function(x){return x.me.sc&&x.w!==null}),W=T.filter(function(x){return x.w}),Z=T.filter(function(x){return !x.w}),av=function(A,k){return A.length?K.sum(A,function(x){return vpOf(x.me.sc,k)})/A.length:0};
 if(W.length<3||Z.length<3)return{h:'<p>This needs at least 3 wins and 3 losses scored with the Score tracker on Log game.</p>'};
 var X=SRC.filter(function(k){return k[0]!=="s"||av(W,"s")||av(Z,"s")});
 var mx=Math.max.apply(null,[1].concat(SRC.map(function(k){return Math.max(av(W,k[0]),av(Z,k[0]))}))),top=SRC.map(function(k){return[k[0],Math.round(av(W,k[0])-av(Z,k[0]))]}).sort(function(a,b){return b[1]-a[1]})[0];
 return{h:(top[1]>0?'<p class="axs">'+(p?esc(p)+" scores":"Winners score")+' <b>'+top[1]+' more VP</b> from '+{u:"defeating units",g:"Garrisons",o:"Objectives",s:"the scenario and other points"}[top[0]]+(p?" when they win":" than losers")+'.</p>':"")
 +'<p class="axlg"><i></i>'+(p?"Games won":"Winners")+' <i class="m"></i>'+(p?"Games lost":"Losers")+'</p>'+X.map(function(k){return '<div class="axpr"><b>'+k[1]+'</b>'+[[W,"pl"],[Z,"pl gy"]].map(function(x){var v=av(x[0],k[0]);return '<div>'+K.mbar(v,mx,x[1])+'<em>'+K.f1(v)+'</em></div>'}).join("")+'</div>'}).join("")
 +'<p class="mute axk">VP a game, from the '+gms(T.filter(function(x,i){return T.findIndex(function(y){return y.g===x.g})===i}).length)+' scored with the Score tracker.</p>'}}
function winP(L,p){var red=one(L.filter(function(x){return x.c==="red"})),blue=one(L.filter(function(x){return x.c==="blue"}));
 return K.card("Where the VP came from",sources(L,p).h)+K.card("Red or Blue",K.line(p?"As Red":"Red won",red)+K.line(p?"As Blue":"Blue won",blue)||"<p>No games with a winner yet.</p>")
 +(p?K.card("By scenario",agg(L,function(x){return x.g.s}).sort(K.best).map(function(o){return K.line(esc(short(o.k)),o)}).join("")):"")+K.KEYT+going(p)}

// ---------- Overview ----------
function scns(){var G=S.games.filter(stG),m={};G.forEach(function(g){var k=g.s||"No scenario",z=m[k]||(m[k]={k:k,n:0,v:0,w:0,m:0,b:0}),a=g.red.v,b=g.blue.v;z.n++;if(num(a)&&num(b)){z.b++;z.v+=a+b;z.w+=Math.max(a,b);z.m+=Math.abs(a-b)}});
 var L=Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.n-a.n||a.k.localeCompare(b.k)}),f=function(v,b){return b?K.f1(v/b):"–"};
 return K.card("Scenarios",'<table class="fst fsz"><thead><tr><th scope="col">Average VP</th><th scope="col">Each player</th><th scope="col">Winner</th><th scope="col">Won by</th></tr></thead><tbody>'+L.map(function(z){return '<tr><th scope="row">'+(scnBy(z.k)?'<button type="button" class="lnk" data-a="scgo" data-v="'+esc(z.k)+'">'+esc(short(z.k))+'</button>':esc(z.k))+'<span class="mute">'+gms(z.n)+'</span></th><td>'+f(z.v,2*z.b)+'</td><td>'+f(z.w,z.b)+'</td><td>'+f(z.m,z.b)+'</td></tr>'}).join("")+'</tbody></table>')}
function more(){return K.card("See all the numbers",'<div class="acts axmo">'+TABS.slice(1).map(function(x){return '<button type="button" class="sec" data-a="sxt" data-v="'+x[0]+'">'+x[1]+' ›</button>'}).join("")+'</div>')}
function won(o){return "Won "+o.w+" of "+o.n}
function cardN(k){return esc(name(k).replace(/ \([A-Z0-9]+-T\d+\)$/,""))}
function overAll(L){
 var P=agg(L,function(x){return x.me.p}),R0=ranked(P),t=R0[0],U=ranked(agg(L,function(x){return units(x.me)}))[0],T=ranked(tactics(L))[0],Q=ranked(agg(L,function(x){return x.me.sq&&sqBy(x.me.sq)?x.me.sq:""}))[0];
 var up=R0.filter(function(o){return range(o.w,o.n)[0]>.5}).map(function(o){return "<b>"+esc(o.k)+"</b>"});
 var good=(U?K.find(pic(U.k),esc(name(U.k))+" wins most often",won(U)):"")+(Q?K.find(trio(sqBy(Q.k)),esc(sqBy(Q.k).name)+" is the best squad",won(Q)):"")+(T?K.find(pic(T.k,"tc"),cardN(T.k)+" is the best card to play",won(T)+" when played"):"");
 var ply=function(o){var v=o.L.map(function(x){return x.me.v}).filter(num),h='<button type="button" class="lnk" data-a="sxpl" data-v="'+esc(o.k)+'">'+esc(o.k)+'</button><em>'+(v.length?"avg "+K.f1(K.sum(v,function(x){return x})/v.length)+" VP":gms(o.g))+(o.g-o.n?" · "+(o.g-o.n)+" without a winner":"")+'</em>';return o.n?K.line(h,o):'<div class="axl"><span>'+h+'</span></div>'};
 return K.card("Who is winning?",'<p class="axs">'+(up.length?K.and(up)+(up.length>1?" usually win":" usually wins")+".":t?"Too close to call so far.":"It’s too early to say. A player needs "+FEW+" games.")+'</p>'+K.rows("xp",P.sort(K.best),ply,enough,FEW+" games")+'<p class="mute axk">Tap a player to see what works for them. The shaded part is the likely range. The line is 50%.</p>')
 +K.card("What stands out",good||'<p>Log a few more games to see this. A unit, squad or card needs '+FEW+' games with a winner.</p>',good?["g","✓"]:0)+scns()+more()}
function overP(L,p){
 var me=esc(p),t=one(L),dr=t.g-t.n,O=agg(L,function(x){return x.op.p}).sort(K.best),en=O.filter(enough),B=function(o){return "<b>"+esc(o.k)+"</b>"},up=en.filter(function(o){return range(o.w,o.n)[0]>.5}).map(B),dn=en.filter(function(o){return range(o.w,o.n)[1]<.5}).map(B);
 var say=me+" has won "+t.w+" and lost "+(t.n-t.w)+(dr?", with "+dr+" drawn or without a result":"")+"."+(up.length?" "+me+" usually beats "+K.and(up)+".":"")+(dn.length?" "+K.and(dn)+(dn.length>1?" usually beat ":" usually beats ")+me+".":"");
 // the best goes under working and the worst under costing, never the same one in both
 var ends=function(A){A=ranked(A);var a=A[0],b=A[A.length-1];return A.length>1&&a.w/a.n>b.w/b.n?[a,b.w/b.n<.5?b:null]:[a&&a.w/a.n>.5?a:null,a&&a.w/a.n<.5?a:null]};
 var U=ends(agg(L,function(x){return units(x.me)})),M=ends(agg(L,function(x){return x.g.s})),T=ends(tactics(L)),W=en[en.length-1];
 var good=(U[0]?K.find(pic(U[0].k),esc(name(U[0].k))+" wins most often",won(U[0])):"")+(T[0]?K.find(pic(T[0].k,"tc"),cardN(T[0].k)+" is the best card to play",won(T[0])+" when played"):"")+(M[0]?K.find(map(M[0].k),esc(short(M[0].k))+" is the best scenario",won(M[0])):"");
 var bad=(M[1]?K.find(map(M[1].k),esc(short(M[1].k))+" is the hardest scenario",won(M[1])):"")+(U[1]?K.find(pic(U[1].k),esc(name(U[1].k))+" wins least often",won(U[1])):"")+(W&&W.w/W.n<.5?K.find("",esc(W.k)+" is the hardest opponent",won(W)+" against them"):"");
 return K.card("How is "+me+" doing?",'<p class="axs">'+say+'</p>'+O.map(function(o){return K.line("Against "+esc(o.k),o)}).join("")+K.KEYT)
 +(good||bad?'<div class="axc">'+K.card("What’s working",good,["g","✓"])+K.card("What’s costing games",bad,["b","!"])+'</div>':K.card("What’s working",'<p>Log a few more games to see this. A unit, scenario or card needs '+FEW+' games with a winner.</p>'))
 +K.card("What do the wins have in common?",sources(L,p).h)+scns()+more()}

// ---------- the page ----------
var TABS=[["o","Overview"],["u","Units"],["s","Squads"],["t","Tactics"],["m","Matchups"],["f","Winning"]];
var wide=matchMedia("(min-width:800px)");wide.addEventListener("change",function(){if(tab==="stats"&&psv==="p")R()});
function signed(m){return(m>0?"+":m<0?"−":"")+Math.abs(m)}
function page(p){
 if(!S.games.length)return '<p class="empty">Stats appear once you have logged a game.</p>';
 var top=filters()+(window.CW?CW.stToggle():""),L=recs(p),G=S.games.filter(stG);if(!L.length)return top+'<p class="empty">No games match these filters.</p>';
 var t=one(L),B=G.filter(function(g){return num(g.red.v)&&num(g.blue.v)}),V=L.map(function(x){return x.me.v}).filter(num),na="–";
 var mg=p?L.filter(function(x){return num(x.me.v)&&num(x.op.v)}).map(function(x){return x.me.v-x.op.v}):B.map(function(g){return Math.abs(g.red.v-g.blue.v)}),m=mg.length?K.mid(mg):null,ps=agg(L,function(x){return x.me.p}).length,rd=one(L.filter(function(x){return x.c==="red"}));
 var tl=K.tile(G.length,"Game"+K.s1(G.length))+(p?K.tile(t.n?K.pc(t.w,t.n):na,"Won"):K.tile(ps,"Player"+K.s1(ps)))+K.tile(m===null?na:p?signed(m):m,p?"Usual VP margin":"Usual margin");
 if(wide.matches)tl+=K.tile(V.length?K.mid(V):na,"Usual VP")+(p?K.tile(agg(L,function(x){return x.op.p}).length,"Opponents"):K.tile(B.length?K.mid(B.map(function(g){return Math.max(g.red.v,g.blue.v)})):na,"Usual winning VP"))+K.tile(rd.n?K.pc(rd.w,rd.n):na,p?"Won as Red":"Won by Red");
 return top+'<div class="tiles t3 axti">'+tl+'</div><div class="axtb" role="group" aria-label="Stats page">'+TABS.map(function(x){return '<button type="button" data-a="sxt" data-v="'+x[0]+'" aria-pressed="'+(x[0]===tab0)+'">'+x[1]+'</button>'}).join("")+'</div>'
 +({o:p?overP:overAll,u:unitP,s:squadP,t:cardP,m:function(){return match(p)},f:winP})[tab0](L,p)
 +'<p class="mute axk">'+(p?"Only "+esc(p)+"’s side of each game is counted. ":"Both sides of every game are counted. ")+'Win rates leave out draws and games without a result.</p>'}

// ---------- matchups ----------
// every side in the chosen games that the player filter allows, with the side it faced
function sides(p){var r=[];S.games.filter(stG).forEach(function(g){var z=win(g);if(z)["red","blue"].forEach(function(c){if(!p||g[c].p===p)r.push({me:g[c],op:g[c==="red"?"blue":"red"],r:z==="draw"?"d":z===c?"w":"l"})})});return r}
// res(mine): the record against each unit or squad in keys(other side); skipped when it is on both sides
function against(L,has,keys){var m={};L.forEach(function(x){if(!has(x.me))return;var mine=keys(x.me),seen={};keys(x.op).forEach(function(k){if(seen[k]||mine.indexOf(k)>=0)return;seen[k]=1;var o=m[k]||(m[k]={k:k,n:0,w:0,d:0});if(x.r==="d")o.d++;else{o.n++;if(x.r==="w")o.w++}})});return Object.keys(m).map(function(k){return m[k]})}
function row(o){var sq=kind==="s"&&sqBy(o.k),n=sq?sq.u[0]:o.k,t=sq?esc(sq.name):esc(name(o.k)),sub=sq?sq.u.map(name).map(esc).join(", "):esc(upk(o.k)),k=UI.key(n);
 var pic=UI.thumb(n,"tu");return '<div class="mur">'+(sq||!k&&!(window.CW&&CW.isN(n))?'<span class="mup">'+pic+'</span>':'<button type="button" class="mup" data-a="cvo" data-k="'+esc(k)+'" data-l="'+esc(k)+'" aria-label="Open '+t+'">'+pic+'</button>')
 +'<div class="mun"><b>'+t+'</b><span>'+sub+'</span></div><div class="muv">'+(o.n?'<b>'+pc(o.w,o.n)+'%</b><span>won '+o.w+' of '+o.n+'</span>':"")+(o.d?'<span>'+o.d+' drawn</span>':"")+'</div></div>'}
function lists(L){
 var by=function(f,s){return L.filter(function(o){return o.n>=MIN&&f(o.w/o.n*100)}).sort(function(a,b){return s*(b.w/b.n-a.w/a.n)||b.n-a.n||a.k.localeCompare(b.k)})};
 var sec=function(c,i,t,a){return a.length?'<section class="card"><h3 class="muh"><i class="'+c+'" aria-hidden="true">'+i+'</i>'+t+'</h3>'+a.map(row).join("")+'</section>':""};
 var lo=L.filter(function(o){return o.n<MIN}).sort(function(a,b){return b.n-a.n||a.k.localeCompare(b.k)});
 var h=sec("g","✓","Does well against",by(function(p){return p>=GOOD},1))+sec("b","!","Struggles against",by(function(p){return p<=BAD},-1))+sec("e","=","About even",by(function(p){return p>BAD&&p<GOOD},1));
 return (h?'<div class="mul">'+h+'</div>':'<p class="empty">Nothing has been faced '+MIN+' times yet. The lists fill up as you log more games.</p>')
 +(lo.length?'<details class="card muf"'+(few?" open":"")+'><summary>Not enough games yet ('+lo.length+')</summary>'+lo.map(row).join("")+'</details>':"")}
function opt(v,t,c){return '<option value="'+esc(v)+'"'+(v===c?" selected":"")+'>'+esc(t)+'</option>'}
function match(p){
 var L=sides(p),cnt={},ks=kind==="u"?units:function(s){return s.sq&&sqBy(s.sq)?[s.sq]:[]};
 L.forEach(function(x){ks(x.me).filter(function(k,i,a){return a.indexOf(k)===i}).forEach(function(k){cnt[k]=(cnt[k]||0)+1})});
 var nm=function(k){return kind==="u"?name(k)+(upk(k)?" · "+upk(k):""):sqBy(k).name},keys=Object.keys(cnt).sort(function(a,b){return nm(a).localeCompare(nm(b))});
 var h=sgb([["u","Units"],["s","Squads"]],kind,"sxk","Matchups for");
 if(!keys.length)return h+'<p class="empty">'+(kind==="u"?"No games with a winner here yet.":"No games with a saved squad here yet. Pick a saved squad for each player on Log game to compare squads.")+'</p>';
 // starts on the one with the most games
 var cur=kind==="u"?pickU:pickS;if(!cnt[cur])cur=keys.slice().sort(function(a,b){return cnt[b]-cnt[a]||nm(a).localeCompare(nm(b))})[0];
 return h+'<label class="mus">'+(kind==="u"?"Unit":"Squad")+'<select id="sxp">'+keys.map(function(k){return opt(k,nm(k)+" ("+cnt[k]+(cnt[k]===1?" game)":" games)"),cur)}).join("")+'</select></label>'
 +lists(against(L,function(s){return ks(s).indexOf(cur)>=0},ks))
 +'<p class="mute">'+MIN+' games with a winner are needed to be listed: '+GOOD+'% or more is “does well”, '+BAD+'% or less is “struggles”. '+(kind==="u"?"A win counts for the whole squad, not for what one unit did. Games with the unit on both sides are left out.":"Only games where both players used a saved squad count here.")+(p?" Only "+esc(p)+"’s side of each game is counted.":"")+'</p>'}

// ---------- going first ----------
function of(o){return o.n?'<b>'+pc(o.w,o.n)+'%</b> <span class="mute">'+o.w+' of '+o.n+'</span>':'<span class="mute">No games</span>'}
function table(t,h,rows){return '<h3>'+t+'</h3><table class="fst"><thead><tr>'+h.map(function(x){return '<th scope="col">'+x+'</th>'}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return '<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(function(x){return '<td>'+x+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table>'}
function going(p){
 var A=S.games.filter(stG),K=A.filter(firstOf),D=K.filter(function(g){var z=win(g);return z==="red"||z==="blue"}),un=A.length-K.length,dr=K.length-D.length;
 var left='<p class="mute">'+(un?un+(un===1?" game doesn’t":" games don’t")+" say who went first, so "+(un===1?"it’s":"they’re")+" left out. To add it, open the game in History and tap Edit game. ":"")+(dr?dr+(dr===1?" game":" games")+" without a winner left out.":"")+'</p>';
 if(!D.length)return '<section class="card"><h3>Does going first help?</h3><p>No finished games say who went first yet. Answer “Who went first?” on Log game and the result shows here.</p>'+left+'</section>';
 var tot=function(L,f){var o={n:0,w:0};L.forEach(function(g){if(!f||f(g)){o.n++;if(win(g)===firstOf(g))o.w++}});return o};
 // one player's record when they went first (y) or second
 var ply=function(L,q,y){var o={n:0,w:0};L.forEach(function(g){["red","blue"].forEach(function(c){if(g[c].p===q&&(firstOf(g)===c)===y){o.n++;if(win(g)===c)o.w++}})});return o};
 var scn=D.reduce(function(a,g){var k=g.s||"No scenario";if(a.indexOf(k)<0)a.push(k);return a},[]).sort(function(a,b){return a.localeCompare(b)}),on=function(k){return D.filter(function(g){return(g.s||"No scenario")===k})};
 var h,t;
 if(p){var a=ply(D,p,true),b=ply(D,p,false),v="Not enough games both ways to compare yet.";
  if(a.n&&b.n){var x=a.w/a.n,y=b.w/b.n,ra=range(a.w,a.n),rb=range(b.w,b.n),lo=x-y-Math.sqrt(Math.pow(x-ra[0],2)+Math.pow(rb[1]-y,2)),hi=x-y+Math.sqrt(Math.pow(ra[1]-x,2)+Math.pow(y-rb[0],2));v=lo>0?"Going first looks like a help for "+esc(p)+".":hi<0?"Going second looks better for "+esc(p)+".":"Too close to call. More games would narrow it down."}
  var one=function(l,o){return '<p class="fsl"><span>'+l+'</span><span>'+of(o)+'</span></p>'+(o.n?bar(o.w,o.n):"")};
  h='<h3>Does going first help '+esc(p)+'?</h3>'+one("Going first",a)+one("Going second",b)+'<p class="fsk"><span>The shaded part is the likely range, the line is 50%.</span></p><p><b>'+v+'</b></p>';
  t=table("By scenario",["Scenario","Going first","Going second"],scn.map(function(k){return[esc(k),of(ply(on(k),p,true)),of(ply(on(k),p,false))]}))}
 else{var o=tot(D),r=range(o.w,o.n);
  h='<h3>Does going first help?</h3><p class="fsw"><b>'+pc(o.w,o.n)+'%</b> won by the player who went first</p>'+bar(o.w,o.n)+'<p class="fsk"><span>0%</span><span>50% is even</span><span>100%</span></p><p>'+o.w+' of '+o.n+(o.n===1?" game":" games")+'. With this many games, the real rate is probably between '+Math.round(r[0]*100)+'% and '+Math.round(r[1]*100)+'%.</p><p><b>'+(r[0]>.5?"Going first looks like a help.":r[1]<.5?"Going second looks better.":"Too close to call. More games would narrow it down.")+'</b></p>';
  var ps=D.reduce(function(a,g){[g.red.p,g.blue.p].forEach(function(n){if(a.indexOf(n)<0)a.push(n)});return a},[]).sort(function(a,b){return a.localeCompare(b)});
  t=table("By scenario",["Scenario","First player won"],scn.map(function(k){return[esc(k),of(tot(on(k)))]}))+table("By player",["Player","Going first","Going second"],ps.map(function(q){return[esc(q),of(ply(D,q,true)),of(ply(D,q,false))]}))}
 return '<div class="fsg"><section class="card">'+h+left+'</section><section class="card">'+t+'</section></div>'}

document.addEventListener("click",function(e){var b=e.target.closest("button[data-a]");if(!b)return;var a=b.dataset.a,v=b.dataset.v;
 if(a==="sxt"){var far=!b.closest(".axtb");tab0=v;K.again('.axtb [data-v="'+v+'"]');if(far)document.querySelector(".axtb").scrollIntoView({block:"start"});return}
 if(a==="sxpl"){spf=v;tab0="o";R();scrollTo(0,0);return}
  if(a==="sxk")kind=v;else if(a==="fst")return setFst(v);else return;
 R();var n=document.querySelector('button[data-a="'+a+'"][data-v="'+v+'"]');if(n)n.focus({preventScroll:true})});
document.addEventListener("change",function(e){var xf=tab==="stats"&&e.target.dataset&&e.target.dataset.psf;if(xf&&/^x-/.test(xf)){F[xf.slice(2)]=e.target.value;K.again('[data-psf="'+xf+'"]');return}
 if(e.target.id!=="sxp")return;if(kind==="u")pickU=e.target.value;else pickS=e.target.value;R();var n=document.getElementById("sxp");if(n)n.focus({preventScroll:true})});
document.addEventListener("toggle",function(e){if(e.target.classList&&e.target.classList.contains("muf"))few=e.target.open},true);

// ---------- Log game: Who went first? (hidden input "fst", so the game in progress keeps it) ----------
function ask(){return '<div class="fsq"><input type="hidden" name="fst" value=""><b id="fstl">Who went first?</b><div class="segc" role="group" aria-labelledby="fstl"><button type="button" class="red" data-a="fst" data-v="red">Red</button><button type="button" class="blue" data-a="fst" data-v="blue">Blue</button><button type="button" data-a="fst" data-v="">Not sure</button></div><span class="mute">Optional. Stats use it to show if going first helps.</span></div>'}
function askUI(){var f=document.getElementById("gf"),i=f&&f.elements.fst;if(i)f.querySelectorAll("button[data-a=fst]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.v===i.value))})}
function setFst(v){var f=document.getElementById("gf"),i=f&&f.elements.fst;if(!i)return;i.value=v;askUI();i.dispatchEvent(new Event("change",{bubbles:true}))}
return{page:page,ok:ok,firstOf:firstOf,ask:ask,askUI:askUI}})();
