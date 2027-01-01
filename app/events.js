// Events (being tested, owner and testers only): run an event from the phone. Players, squad QR scan, table scenarios, Swiss pairings, results and standings.
// Only the owner and chosen testers see the page (FB.evt in feedback.js: Firestore admins/{uid} or testers/{uid}, remembered on this phone
// so it opens with no signal). Everyone has their own events.
// Data: S.ev, one entry per event, synced and backed up like squads (mergeData and clean in app.js):
//  {id, m (last change), n name, d date, ty type (EVT below), rn rounds, lk squads locked at Round 1, lt latecomers allowed, x4 takes 4 + 12 squads as well as 3 + 9,
//   sm "rand"|"same"|"none", sc [scenario names], p [{id, n, sq squad code GA1-…, j rounds missed before joining, dr 1 = dropped}],
//   tb [scenario of table 1, 2, …], r [rounds: [{a, b player ids, w "a"|"b"|"d"|"bye"|"" (not played), va, vb VP, x "ns" no-show|"con" conceded}]],
//   dt {player id: random number, for a tie on everything}, ck [player ids drawn for a squad check], mn and tm (round timer: see eventlive.js)}
// Rules follow Bandai's Organised Play Reference Guide v1.0.1 and the Friendly Battle and Friendly Cup documents. Loaded before app.js.

// ---------- pairing and standings (no page code; checked by tools/events-test.js) ----------
var EVX=(function(){
var W=3,D=1;
function rng(n){return UI.rnd(n)}
function shuf(a,rnd){rnd=rnd||rng;a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function stats(ev){var P={};ev.p.forEach(function(x){P[x.id]={id:x.id,n:x.n,w:0,d:0,l:x.j||0,mp:0,pl:0,op:[],bye:0}});
 ev.r.forEach(function(R){R.forEach(function(m){var a=P[m.a],b=P[m.b];if(!a)return;
  if(!b){a.bye++;a.w++;a.mp+=W;return}
  a.op.push(b.id);b.op.push(a.id);if(!m.w)return;a.pl++;b.pl++;
  if(m.w==="d"){a.d++;b.d++;a.mp+=D;b.mp+=D}else{var x=m.w==="a"?a:b,y=x===a?b:a;x.w++;x.mp+=W;y.l++}})});
 // a player's own match win % leaves out byes and rounds missed before joining, so neither changes their opponents' tiebreaks
 var ids=Object.keys(P),avg=function(x,f){return x.op.length?x.op.reduce(function(s,o){return s+P[o][f]},0)/x.op.length:0};
 ids.forEach(function(k){var x=P[k];x.mw=x.pl?(x.mp-x.bye*W)/(x.pl*W):0});
 ids.forEach(function(k){P[k].omw=avg(P[k],"mw")});ids.forEach(function(k){P[k].oomw=avg(P[k],"omw")});return P}
function cmp(a,b){var e=function(x){return Math.abs(x)<1e-9?0:x};return b.mp-a.mp||e(b.omw-a.omw)||e(b.oomw-a.oomw)}
// ranked list; tie:1 = level with another player on everything and no draw made yet, dr:1 = placed by a random draw
function table(ev){var P=stats(ev),dt=ev.dt||{},L=ev.p.map(function(x){return P[x.id]});
 L.sort(function(a,b){return cmp(a,b)||(dt[b.id]||0)-(dt[a.id]||0)||String(a.n).localeCompare(String(b.n))});
 L.forEach(function(x){var g=L.filter(function(y){return cmp(x,y)===0});if(g.length<2)return;var v=g.map(function(y){return dt[y.id]||0});if(v.indexOf(0)>=0||v.some(function(y,i){return v.indexOf(y)!==i}))x.tie=1;else x.dr=1});
 L.forEach(function(x,i){x.pos=i&&x.tie&&L[i-1].tie&&cmp(x,L[i-1])===0?L[i-1].pos:i+1});return L}
// random inside each points group, no repeat opponents, nobody gets two byes. Backtracks when a group can't be paired;
// repeats are allowed only when there is no other way (R.rematch)
function pair(ev,rnd){var P=stats(ev),L=shuf(ev.p.filter(function(x){return!x.dr}).map(function(x){return P[x.id]}),rnd).sort(function(a,b){return b.mp-a.mp});
 if(L.length<2)return null;var byes=[null];if(L.length%2)byes=L.slice().reverse().sort(function(a,b){return(a.bye-b.bye)||(a.mp-b.mp)});
 for(var allow=0;allow<2;allow++)for(var i=0;i<byes.length;i++){var pool=L.filter(function(x){return x!==byes[i]}),n=0;
  var out=(function go(q){if(!q.length)return[];if(++n>4000)return null;var a=q[0],J=q.slice(1);
   if(allow)J=J.slice().sort(function(x,y){var c=function(z){return a.op.filter(function(o){return o===z.id}).length};return c(x)-c(y)});
   for(var j=0;j<J.length;j++){var b=J[j];if(!allow&&a.op.indexOf(b.id)>=0)continue;var r=go(q.slice(1).filter(function(z){return z!==b}));if(r)return[[a.id,b.id]].concat(r)}return null})(pool);
  if(out){var ms=out.map(function(x){return{a:x[0],b:x[1],w:""}}),re=allow&&out.some(function(x){return P[x[0]].op.indexOf(x[1])>=0});if(byes[i])ms.push({a:byes[i].id,b:"",w:"bye"});return{ms:ms,re:!!re}}}
 return null}
// spread the scenarios evenly over n tables, in random order; keep = tables already set (latecomers need another table)
function tables(n,pool,rnd,keep){var out=(keep||[]).slice(0,n),add=[];if(!pool.length)return out;
 var c=pool.map(function(s){return out.filter(function(x){return x===s}).length});
 while(out.length+add.length<n){var lo=Math.min.apply(null,c),k=[];c.forEach(function(v,i){if(v===lo)k.push(i)});var i=shuf(k,rnd)[0];c[i]++;add.push(pool[i])}
 return out.concat(shuf(add,rnd))}
// Bandai's random squad check: 10% of the field rounded up, at least 4 players, or everyone if there are fewer
function checkN(n){return Math.min(n,Math.max(4,Math.ceil(n/10)))}
return{stats:stats,table:table,pair:pair,tables:tables,shuf:shuf,checkN:checkN,cmp:cmp}})();

var EV=(function(){
// what each event type sets (a new type must set x4 too). x4: 1 = players register 4 + 12 squads, or a 3 + 9; 0 = only 3 + 9; null = you choose. lk: squads locked (null = you choose), lt: latecomers (null = you choose), back: can return after dropping, st: standings
var EVT={
 own:{n:"My own event",x4:null,lk:null,lt:null,back:1,st:1,h:"You choose the rules."},
 fb:{n:"Friendly Battle",x4:0,rn:3,lk:0,lt:1,back:1,st:0,h:"Bandai’s casual event: 3 rounds, squads can change every round, players can join late or come back. No standings, results only set the next pairings."},
 fc:{n:"Friendly Cup",x4:0,rn:3,lk:1,lt:0,back:0,st:1,min:4,h:"Bandai’s cup: 3 rounds with one locked squad. Nobody can join once Round 1 is paired, and there’s no Top Cut."}};
var CUP=["Sleeping Leviathan","Operation Lockdown","Operation Shattered Vortex"];
var cur="",tb="pl",rd=0,ed=null,F=null,SC=null,RS=null,armd="",out=null;
var I={cam:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9h3v3H8zM14 9h2M14 12v3h2M8 15h3"/>',ok:'<path d="M5 12.5l4.500 4.500L19 7.500"/>',
 dice:'<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.600 4-3.500M13 10.500C14 8.600 15 7 17 7h3M17 4l3 3-3 3M17 14l3 3-3 3"/>',go:'<path d="M9 5l7 7-7 7"/>',add:'<path d="M12 5v14M5 12h14"/>',warn:'<path d="M12 4 3 20h18zM12 10v4M12 17v.01"/>',
 cup:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',back:'<path d="M15 5l-7 7 7 7"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
function uid(){return ago()+UI.rnd(46656).toString(36)}
function list(){return S.ev||(S.ev=[])}
function by(id){return list().filter(function(e){return e.id===id})[0]||null}
function E(){return by(cur)}
function P(ev,id){return ev.p.filter(function(p){return p.id===id})[0]||null}
function nm(ev,id){var p=P(ev,id);return p?p.n:"?"}
function keep(ev){ev.m=now();save()}
function pls(n){return n+(n===1?" player":" players")}
function act(ev){return ev.p.filter(function(p){return!p.dr})}
function done(R){return R.every(function(m){return m.w})}
function over(ev){return ev.r.length>=ev.rn&&ev.r.every(done)}
function played(ev,id){return ev.r.some(function(R){return R.some(function(m){return m.a===id||m.b===id})})}
// a squad is fixed once its player has been paired, so a latecomer can still register one
function locked(ev,p){return!!ev.lk&&!!p&&played(ev,p.id)}
function canJoin(ev){return!ev.r.length||!!ev.lt&&ev.r.length<ev.rn}
function state(ev){return over(ev)?"Finished":ev.r.length?"Round "+ev.r.length+" of "+ev.rn:"Not started"}
function msg(t){var e=$("#evmsg");if(e)e.textContent=t;else say(t)}
function seg(list,v,a){return UI.seg(list,v,a)}
function cta(i,t,s,a){return '<button class="cta" data-a="'+a+'"><span class="ci">'+ic(i)+'</span><span class="evc"><b>'+t+'</b><span>'+s+'</span></span></button>'}
function close(){return '<button class="sm" data-a="lbx">Close</button>'}

// ---------- squads: the code from the QR, and the checks for a 3 + 9 or 4 + 12 squad ----------
function qn(d){return d.sz===5?[5,9]:d.x4?[4,12]:[3,9]}
function qs(d){return d.sz===5?"5v5":d.x4?"4 + 12":"3 + 9"}
function probs(ev,d){var N=qn(d),p=[],uc={},tc={},u=d.u.filter(Boolean),t=d.t.filter(Boolean);
 if(d.sz===5)return["This is a 5v5 squad. This event uses 3v3 squads ("+(ev.x4?"4 + 12 or 3 + 9":"3 units and 9 tactics cards")+")."];
 if(d.x4&&!ev.x4)return["This is a 4 + 12 squad. This event only takes 3 + 9 squads."];
 d.miss.forEach(function(x){p.push(x.w)});
 if(u.length+d.miss.filter(function(x){return/unit/.test(x.w)||/-U/.test(x.k)}).length<N[0])p.push("Only "+u.length+" of "+N[0]+" units.");
 if(t.length+d.miss.filter(function(x){return/tactics/.test(x.w)||/-T/.test(x.k)}).length<N[1])p.push("Only "+t.length+" of "+N[1]+" tactics cards.");
 u.forEach(function(n){uc[n]=(uc[n]||0)+1;if(uc[n]===2&&!isMP(n))p.push(cname(n)+" is in the squad more than once and isn’t Mass Produced.");if(isCar(n))p.push(cname(n)+" is a Carrier. Carriers are only used in 5v5.")});
 t.forEach(function(n){var k=cname(n);tc[k]=(tc[k]||0)+1;if(tc[k]===2)p.push(k+" is in the squad more than once.");
  var s=tscn(n);if(s&&ev.sm!=="none"&&ev.sc.indexOf(s)<0)p.push(k+" only works in "+s+", which isn’t used in this event.")});
 // with a unit missing its traits aren't known, so the trait check would be a guess
 return u.length<N[0]?p:p.concat(traitProbs(u,t,"the squad’s"))}
function read(code){return code?SH.decode(code):null}
function find(txt){var s=String(txt||"");try{if(/%2[05B]/i.test(s)&&!SH.x.find(s))s=decodeURIComponent(s)}catch(e){}var m=SH.x.find(s);return m?m[0]:""}
function sqLine(ev,p){if(!p.sq)return"No squad yet";var d=read(p.sq);return d?d.name+(ev.x4?" · "+qs(d):""):"Squad code can’t be read"}

// ---------- pages ----------
function page(){if(!FB.evt())return '<h2>Events</h2><p class="mute">Events is still being tested, so only chosen testers can open it. If that’s you, sign in on Sync, Backup and Settings first.</p>';
 if(ed)return form();var ev=E();return ev?view(ev):home()}
function home(){var L=list().slice().sort(function(a,b){return over(a)-over(b)||(b.d<a.d?-1:b.d>a.d?1:0)||(b.m||0)-(a.m||0)});
 return '<h2>Events</h2><p class="mute">Run an event from your phone. This page is being tested. Your events are only in your own app and account.</p><p class="acts"><button class="go" data-a="evnew">'+ic("add")+'New event</button></p>'
 +(L.length?'<div class="card evl">'+L.map(function(e){return '<button class="evr" data-a="evopen" data-i="'+esc(e.id)+'"><span class="gt"><b>'+esc(e.n)+'</b><span>'+esc([EVT[e.ty].n,UI.fd(e.d),pls(e.p.length)].filter(Boolean).join(" · "))+'</span></span><span class="evst'+(over(e)?"":" on")+'">'+state(e)+'</span>'+ic("go")+'</button>'}).join("")+'</div>':'<p class="empty">No events yet. Tap New event to set one up.</p>')
 +'<p class="mute">Official Bandai events must also be run on BANDAI TABLETOP GAMES (BTG). Its pairings and standings are the ones that count.</p>'}

// new event, or its settings (before Round 1 is paired)
function start(ev){F=ev?JSON.parse(JSON.stringify(ev)):{id:"",n:"",d:today(),ty:"own",x4:0,rn:3,lk:1,lt:1,sm:"rand",sc:CUP.slice(),p:[],tb:[],r:[]};ed=ev?ev.id:"new"}
function pool(){return S.lib.s.filter(function(n){return scnSz(n)!==5&&(CUP.indexOf(n)>=0||F.ty!=="fc")}).sort(function(a,b){return(CUP.indexOf(b)>=0)-(CUP.indexOf(a)>=0)||a.localeCompare(b)})}
function form(){var T=EVT[F.ty],L=pool();
 return '<h2>'+(F.id?"Event settings":"New event")+'</h2><form id="evf"><label>Event name<input name="evn" maxlength="60" autocomplete="off" required value="'+esc(F.n)+'" placeholder="For example January Cup"></label><label>Date<input type="date" name="evd" required value="'+esc(F.d)+'"></label>'
 +'<p class="szl">Event type</p>'+seg([["own","My own"],["fb","Friendly Battle"],["fc","Friendly Cup"]],F.ty,"evty")+'<p class="mute evh">'+T.h+'</p>'
 +(T.rn?"":'<p class="szl">Rounds</p>'+seg([["2","2"],["3","3"],["4","4"],["5","5"],["6","6"]],String(F.rn),"evrn"))
 +(T.x4==null?'<p class="szl">Squad size</p>'+seg([["","3 + 9"],["1","4 + 12"]],F.x4?"1":"","evx4")+'<p class="mute evh">'+(F.x4?"Players register 4 units and 12 tactics cards, and leave out 1 unit and 3 tactics cards each game. A 3 + 9 squad can be registered too.":"3 units and 9 tactics cards. A 4 + 12 squad can’t be registered.")+'</p>':"")
 +(T.lk==null?'<p class="szl">Squads</p>'+seg([["1","Locked at Round 1"],["","Can change"]],F.lk?"1":"","evlk"):"")
 +(T.lt==null?'<p class="szl">Late players</p>'+seg([["1","Can join"],["","Can’t join"]],F.lt?"1":"","evlt")+'<p class="mute evh">Each round they missed counts as a loss.</p>':"")
 +'<p class="szl">Scenarios</p>'+seg([["rand","Random"],["same","Same for all"],["none","None"]],F.sm,"evsm")
 +(F.sm==="none"?'<p class="mute evh">Tables have numbers only. Agree scenarios yourselves.</p>':F.sm==="same"?'<label class="evsl">Scenario<select name="evs1">'+L.map(function(s){return '<option'+(s===F.sc[0]?" selected":"")+'>'+esc(s)+'</option>'}).join("")+'</select></label>'
  :'<div class="card evk">'+L.map(function(s){return '<label><input type="checkbox" name="evs" value="'+esc(s)+'"'+(F.sc.indexOf(s)>=0?" checked":"")+'> <span>'+esc(s)+'</span></label>'}).join("")+'<p class="mute">'+(F.ty==="fc"?"This is Bandai’s Friendly Cup pool.":"The first three are Bandai’s Friendly Cup pool.")+'</p></div>')
 +'<p class="chk" id="evmsg" role="status"></p><div class="acts"><button class="go">'+(F.id?"Save settings":"Create event")+'</button> <button type="button" class="sm" data-a="evcan">Cancel</button></div></form>'}
// keep typed text when a switch redraws the form
function pull(){var f=$("#evf");if(!f)return;F.n=f.elements.evn.value;F.d=f.elements.evd.value;var b=f.querySelectorAll('[name="evs"]');if(b.length)F.sc=[].filter.call(b,function(x){return x.checked}).map(function(x){return x.value});if(f.elements.evs1)F.sc=[f.elements.evs1.value]}
function submit(){pull();F.n=F.n.trim();if(!F.n)return msg("Give the event a name.");if(F.sm!=="none"&&!F.sc.length)return msg("Tick at least one scenario, or choose None.");
 var T=EVT[F.ty];if(T.rn)F.rn=T.rn;if(T.x4!=null)F.x4=T.x4;if(T.lk!=null)F.lk=T.lk;if(T.lt!=null)F.lt=T.lt;
 if(F.id&&!F.x4){var big=F.p.filter(function(p){var d=read(p.sq);return d&&d.x4}).map(function(p){return p.n});if(big.length)return msg(big.join(", ")+(big.length===1?" has":" have")+" a 4 + 12 squad registered. Scan a 3 + 9 squad for "+(big.length===1?"them":"each of them")+" first, or keep this event on 4 + 12.")}
 if(!F.id){F.id=uid();list().push(F)}else{var i=list().map(function(e){return e.id}).indexOf(F.id);if(i<0||list()[i].r.length){ed=null;return go("ev","This event has started, so its settings can’t change.")}F.p=list()[i].p;F.tb=[];list()[i]=F}
 cur=F.id;tb="pl";ed=null;fit(F);keep(F);F=null;go("ev","")}

function tabs(ev){var L=[["pl","Players"]];if(ev.sm!=="none")L.push(["tb","Tables"]);L.push(["rd","Rounds"]);if(EVT[ev.ty].st)L.push(["st","Standings"]);return L}
function view(ev){var T=tabs(ev);if(!T.some(function(x){return x[0]===tb}))tb="pl";
 return '<p class="bk"><button class="sm" data-a="evback">'+ic("back")+'Events</button></p><h2>'+esc(ev.n)+'</h2><p class="mute">'+esc([EVT[ev.ty].n,ev.x4?"4 + 12 squads":"",UI.fd(ev.d),state(ev)].filter(Boolean).join(" · "))+'</p>'+seg(T,tb,"evtab")+({pl:vPl,tb:vTb,rd:vRd,st:vSt})[tb](ev)}

function vPl(ev){var open=canJoin(ev),L=ev.p,ok=0,ck=ev.ck||[];
 var rows=L.map(function(p){var d=read(p.sq),b=p.sq&&(!d||probs(ev,d).length);if(p.sq&&!b)ok++;var can=!locked(ev,p)&&!p.dr&&!over(ev);
  return '<div class="evr'+(p.dr?" off":"")+'"><button class="evn1" data-a="evpl" data-i="'+esc(p.id)+'"><span class="gt"><b>'+esc(p.n)+'</b><span>'+(p.dr?"Dropped":esc(sqLine(ev,p)))+(ck.indexOf(p.id)>=0?' · <em>Check squad</em>':"")+'</span></span></button>'
   +(p.sq?'<span class="'+(b?"evbad":"evok")+'">'+ic(b?"warn":"ok")+(b?"Not valid":"Valid")+'</span>':can?'<button class="sm evs" data-a="evscan" data-i="'+esc(p.id)+'">'+ic("cam")+'Scan</button>':"")+'</div>'}).join("");
 return (open||!ev.lk&&!over(ev)?cta("cam","Scan a squad",open?"Then choose or add the player":"Then choose the player","evscan"):"")
 +(open?'<form id="eva" class="srow evadd"><label>Add a player<input name="evan" maxlength="40" autocomplete="off" list="evnames" placeholder="Name"></label><button class="go">Add</button></form>'+opts("evnames",plist().filter(function(n){return!L.some(function(p){return p.n.toLowerCase()===n.toLowerCase()})})):'<p class="mute">'+(over(ev)?"The event is finished.":ev.lt?"No more rounds to join.":"No new players once Round 1 is paired.")+'</p>')
 +(L.length?'<div class="card evl">'+rows+'</div><p class="mute">'+pls(act(ev).length)+(act(ev).length<L.length?", "+(L.length-act(ev).length)+" dropped":"")+' · '+ok+' of '+L.length+' squads valid. Tap a name to see the squad, rename or remove.</p>':'<p class="empty">No players yet. Scan a squad or type a name.</p>')
 +(ev.ty==="fc"&&ev.r.length?'<div class="card evcd"><h3>Random squad check</h3><p class="mute">'+(ck.length?"Drawn: "+ck.map(function(i){return esc(nm(ev,i))}).join(", ")+".":"Bandai asks for 10% of the players, at least 4, picked at random.")+'</p>'+(ck.length?"":'<button class="sm evs" data-a="evck">'+ic("dice")+'Pick '+EVX.checkN(act(ev).length)+' at random</button>')+'</div>':"")
 +(ev.r.length?"":cta("go",ev.sm==="rand"?"Next: tables":"Next: pair Round 1",pls(act(ev).length),ev.sm==="none"?"evgo1":"evgot"))
 +'<p class="acts evfoot">'+(ev.r.length?"":'<button class="sm" data-a="evset">Event settings</button> ')+'<button class="sm" data-a="evdel">'+(armd==="del"?"Sure? Delete event":"Delete event")+'</button></p>'}

// ---------- tables ----------
function need(ev){return Math.floor(act(ev).length/2)}
// keep one scenario per table: before Round 1 the draw follows the number of players, after it only new tables are added
function fit(ev){if(ev.sm==="none"){ev.tb=[];return}var n=need(ev);if(ev.sm==="same"){var t=[];for(var i=0;i<Math.max(n,ev.tb.length&&ev.r.length?ev.tb.length:0);i++)t.push(ev.sc[0]);ev.tb=t;return}
 if(ev.r.length){if(ev.tb.length<n)ev.tb=EVX.tables(n,ev.sc,null,ev.tb)}else if(ev.tb.length!==n)ev.tb=EVX.tables(n,ev.sc,null,ev.tb.length<n?ev.tb:[])}
function vTb(ev){var st=ev.r.length>0;
 return (ev.tb.length?'<div class="card evl">'+ev.tb.map(function(s,i){var z=scnBy(s);return '<div class="evr"><span class="evn" aria-label="Table '+(i+1)+'">'+(i+1)+'</span>'+(z?'<button class="evmp" data-a="scgo" data-v="'+esc(s)+'" aria-label="Open '+esc(s)+'"><img src="'+scnMap(z)+'" alt="" loading="lazy"></button>':"")+'<span class="gt"><b>'+esc(s)+'</b><span>Table '+(i+1)+'</span></span>'+(!st&&ev.sm==="rand"&&S.lib.s.length>1?'<button class="sm" data-a="evtbc" data-v="'+i+'" aria-label="Change table '+(i+1)+'">Change</button>':"")+'</div>'}).join("")+'</div>':'<p class="empty">Add at least 2 players to get a table.</p>')
 +(ev.sm==="rand"&&!st&&ev.tb.length?'<p class="acts"><button class="sm evs" data-a="evmix">'+ic("dice")+'Randomise again</button></p>':"")
 +'<p class="mute">'+(ev.sm==="same"?"Every table plays the same scenario.":"Your scenarios are spread as evenly as they can be, then shuffled across the tables.")+(st?" Each table keeps its scenario for the whole event.":" Tables are fixed once Round 1 is paired.")+'</p>'
 +(st?"":cta("go","Pair Round 1",pls(act(ev).length)+(act(ev).length%2?", one gets a bye":""),"evgo1"))}
function change(ev,i){dlg("Change table "+(i+1),'<div class="gh"><strong>Table '+(i+1)+' scenario</strong>'+close()+'</div><div class="evch">'+ev.sc.concat(ev.sc.indexOf(ev.tb[i])<0?[ev.tb[i]]:[]).map(function(s){return '<button class="sm" data-a="evtbs" data-i="'+i+'" data-v="'+esc(s)+'" aria-pressed="'+(s===ev.tb[i])+'">'+esc(s)+'</button>'}).join("")+'</div>')}

// ---------- rounds ----------
function why(ev){var A=act(ev),n=ev.r.length,L=[];if(A.length<2)return{stop:"Add at least 2 players first."};
 if(n&&!done(ev.r[n-1]))return{stop:"Enter every Round "+n+" result first."};
 if(!n){var no=A.filter(function(p){return!p.sq}),bad=A.filter(function(p){var d=p.sq&&read(p.sq);return p.sq&&(!d||probs(ev,d).length)});
  if(EVT[ev.ty].min&&A.length<EVT[ev.ty].min)L.push("Bandai’s Friendly Cup needs at least "+EVT[ev.ty].min+" players.");
  if(no.length)L.push("No squad yet: "+no.map(function(p){return p.n}).join(", ")+(ev.lk?". Squads lock when you pair, so scan them first.":"."));if(bad.length)L.push("Squad not valid: "+bad.map(function(p){return p.n}).join(", ")+".")}
 return{warn:L}}
function next(ev,sure){var w=why(ev);if(w.stop)return say(w.stop);
 if(w.warn.length&&!sure)return dlg("Pair Round 1",'<div class="gh"><strong>Before you pair Round 1</strong>'+close()+'</div><ul class="evul">'+w.warn.map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+'</ul><p class="acts"><button class="go" data-a="evgo1" data-v="1">Pair anyway</button> <button class="sm" data-a="lbx">Go back</button></p>');
 fit(ev);var r=EVX.pair(ev);if(!r)return say("These players can’t be paired.");lbx();ev.r.push(r.ms);ev.dt={};keep(ev);tb="rd";rd=ev.r.length-1;armd="";go("ev",r.re?"No way to avoid a repeat this round: at least one pair has already played.":"")}
function vRd(ev){var n=ev.r.length;if(!n){var w=why(ev);return '<p class="mute">Round 1 is paired at random. After that, players on the same points meet, with no repeat opponents while that’s possible.</p>'+(w.stop?'<p class="empty">'+w.stop+'</p>':cta("go","Pair Round 1",pls(act(ev).length),"evgo1"))+EL.link(ev)}
 if(rd>=n)rd=n-1;var R=ev.r[rd],P0=EVX.stats({p:ev.p,r:ev.r.slice(0,rd)}),c=R.filter(function(m){return m.w}).length,sg=[],i;for(i=0;i<ev.rn;i++)sg.push([String(i),(ev.rn>3?"R":"Round ")+(i+1)]);
 var h=seg(sg,String(rd),"evrd").replace(/data-v="(\d)"/g,function(m,x){return m+(+x>=n?" disabled":"")});
 if(rd===n-1&&c<R.length)h+=EL.card(ev);
 h+='<p class="mute">'+(rd===n-1?(c===R.length?"All results are in.":c+" of "+R.length+" results in."):"Paired rounds after this one stay as they are if you change a result.")+'</p>';
 h+=R.map(function(m,k){var side=function(id,z){var pt=P0[id]?P0[id].mp:0,win=m.w===z;return '<span class="evp'+(win?" w":"")+'"><span>'+esc(nm(ev,id))+'</span>'+(typeof m["v"+z]==="number"?'<b>'+m["v"+z]+'</b>':"")+(!m.b?"":'<small>'+(win?"Winner":m.w==="d"?"Draw":m.w?(m.x==="ns"?"No-show":m.x==="con"?"Conceded":"Lost"):EVT[ev.ty].st?pt+(pt===1?" pt":" pts"):"")+'</small>')+'</span>'};
  if(!m.b)return '<div class="card evm"><p><b>'+(ev.ty==="fb"&&R.length===2?"Sits out":"Bye")+'</b> <span class="mute">'+(EVT[ev.ty].st?"counts as a win, 3 points":"no game this round")+'</span></p><div>'+side(m.a,"")+'</div></div>';
  return '<div class="card evm"><p><b>Table '+(k+1)+'</b> <span class="mute">'+esc(ev.tb[k]||"")+'</span></p><div>'+side(m.a,"a")+'<i>v</i>'+side(m.b,"b")+'</div><button class="'+(m.w?"sm":"go")+'" data-a="evres" data-v="'+k+'" aria-label="'+(m.w?"Change":"Enter")+' result for table '+(k+1)+'">'+(m.w?"Change result":"Enter result")+'</button></div>'}).join("");
 if(rd===n-1){if(done(R))h+=n<ev.rn?cta("go","Pair Round "+(n+1),pls(act(ev).length)+(act(ev).length%2?", one gets a bye":""),"evgo1"):EVT[ev.ty].st?cta("cup","See final standings",ev.rn+" rounds played","evfin"):'<p class="rec">That’s all '+ev.rn+' rounds. A Friendly Battle has no final standings.</p>'+files(ev);
  h+=EL.link(ev)+'<p class="acts evfoot"><button class="sm" data-a="evund">'+(armd==="und"?"Sure? This clears Round "+n:"Undo Round "+n+" pairing")+'</button></p>'}
 return h}

// result box: tap the winner, or type both VP scores and the winner follows
function result(ev,k){var m=ev.r[rd][k];RS={r:rd,k:k,w:m.w,va:m.va,vb:m.vb,x:m.x||"",id:ev.id};paintRes(1)}
function paintRes(open){var ev=by(RS.id),m=ev&&ev.r[RS.r]&&ev.r[RS.r][RS.k];if(!m)return lbx();var A=nm(ev,m.a),B=nm(ev,m.b);
 if(open)dlg("Result",'<div class="gh"><strong>Table '+(RS.k+1)+' result</strong>'+close()+'</div><p class="mute">Round '+(RS.r+1)+(ev.tb[RS.k]?" · "+esc(ev.tb[RS.k]):"")+'</p>'
  +(RS.r<ev.r.length-1?'<p class="shwarn">Round '+(RS.r+2)+' is already paired. A change here updates the points but not those pairings. Only fix a clear mistake.</p>':"")
  +'<p class="szl">Who won?</p><div class="segc evwin"><button data-a="evw" data-v="a">'+esc(A)+'</button><button data-a="evw" data-v="d">Draw</button><button data-a="evw" data-v="b">'+esc(B)+'</button></div>'
  +'<div id="evvs"><p class="szl">Victory points (optional)</p><div class="evvs">'+[["a",A],["b",B]].map(function(x){return '<div class="evv"><label for="evv'+x[0]+'">'+esc(x[1])+'</label><div><button class="sm" data-a="evvm" data-v="'+x[0]+'" aria-label="'+esc(x[1])+' minus 1">−</button><input id="evv'+x[0]+'" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="VP"><button class="sm" data-a="evvp" data-v="'+x[0]+'" aria-label="'+esc(x[1])+' plus 1">+</button></div></div>'}).join("")+'</div><p class="mute">The higher score wins and level scores are a draw. VP doesn’t affect the standings.</p></div>'
  +'<label>How it ended<select id="evx"><option value="">Played to the end</option><option value="ns-a">'+esc(A)+' didn’t show up</option><option value="ns-b">'+esc(B)+' didn’t show up</option><option value="con-a">'+esc(A)+' conceded</option><option value="con-b">'+esc(B)+' conceded</option></select></label>'
  +'<p class="chk" id="evmsg" role="status"></p><p class="acts"><button class="go" data-a="evsv">Save result</button>'+(m.w?' <button class="sm" data-a="evcl">Clear result</button>':"")+'</p>');
 document.querySelectorAll('[data-a="evw"]').forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.v===RS.w))});
 ["a","b"].forEach(function(z){var i=$("#evv"+z),v=RS["v"+z];if(i&&document.activeElement!==i||open)i.value=typeof v==="number"?v:""});
 $("#evx").value=RS.x&&RS.w?RS.x+"-"+(RS.w==="a"?"b":"a"):"";$("#evvs").hidden=RS.x==="ns"}
function follow(){if(typeof RS.va==="number"&&typeof RS.vb==="number"){RS.w=RS.va>RS.vb?"a":RS.vb>RS.va?"b":"d";RS.x=""}}
function saveRes(){var ev=by(RS.id),m=ev&&ev.r[RS.r]&&ev.r[RS.r][RS.k];if(!m)return lbx();
 var one=(typeof RS.va==="number")!==(typeof RS.vb==="number");if(one&&!RS.x)return msg("Enter both VP scores, or leave both empty.");if(!RS.w)return msg("Tap who won, or Draw.");
 m.w=RS.w;["va","vb"].forEach(function(z){if(typeof RS[z]==="number"&&RS.x!=="ns"&&!one)m[z]=RS[z];else delete m[z]});if(RS.x)m.x=RS.x;else delete m.x;ev.dt={};RS=null;keep(ev);lbx();R()}

// ---------- standings ----------
function pc(x){return (Math.round(x*1000)/10).toFixed(1)}
function vSt(ev){if(!ev.r.length)return '<p class="empty">Standings appear once Round 1 has results.</p>';
 var T=EVX.table(ev),fin=over(ev),tie=T.filter(function(x){return x.tie}),top=T[0];
 return (fin&&!top.tie?'<div class="card evw"><span class="ci">'+ic("cup")+'</span><span class="gt"><span>Winner</span><b>'+esc(top.n)+'</b></span></div>':"")
 +'<p class="mute">'+(fin?"Final · "+ev.rn+" rounds played":"After "+ev.r.filter(done).length+" of "+ev.rn+" rounds"+(done(ev.r[ev.r.length-1])?"":", with Round "+ev.r.length+" results so far"))+'</p>'
 +(fin&&tie.length?'<div class="card evcd"><h3>Players still tied</h3><p class="mute">'+esc(tie.map(function(x){return x.n}).join(", "))+(tie.length===1?" is":" are")+' level on points, OMW and OOMW. Bandai settles that with a random draw.</p><button class="go evs" data-a="evtie">'+ic("dice")+'Draw at random</button></div>':"")
 +'<div class="card evt"><table><thead><tr><th></th><th>Player</th><th>W-D-L</th><th>Pts</th><th>OMW</th><th>OOMW</th></tr></thead><tbody>'+T.map(function(x){var p=P(ev,x.id);return '<tr><td>'+(x.tie&&fin?"=":"")+x.pos+'</td><td><b>'+esc(x.n)+'</b>'+(p.dr?'<small>Dropped</small>':"")+(fin&&x.dr?'<small>Placed by draw</small>':"")+'</td><td>'+x.w+"-"+x.d+"-"+x.l+'</td><td><b>'+x.mp+'</b></td><td>'+pc(x.omw)+'</td><td>'+pc(x.oomw)+'</td></tr>'}).join("")+'</tbody></table></div>'
 +files(ev)
 +'<p class="mute">Win 3 points, draw 1, bye 3. Equal points are split by OMW % (how well your opponents did), then OOMW % (how well theirs did). Bandai doesn’t publish its exact formula, so BTG could order tied players differently.</p>'}

// two files: the standings as a picture (canvas), or a full report PDF. A Friendly Battle has no standings, so only the report
function files(ev){var st=EVT[ev.ty].st;return '<div class="card evfl"><h3>Save or share</h3><p class="mute">'+(st?"A picture of the standings, or a PDF with the standings, every round’s pairings and results, and the squad lists.":"A PDF with every round’s pairings and results, and the squad lists.")+'</p><p class="acts">'+(st?'<button class="go" data-a="evpic">Standings picture</button> ':"")+'<button class="go" data-a="evpdf">Full report PDF</button></p><p id="evmsg" class="mute" role="status"></p><p class="acts" id="evout"></p></div>'}
// sw.js hands the file out from the ga-export cache, as in pdf.js
function rows(ev){var fin=over(ev);return EVX.table(ev).map(function(x){return[(x.tie&&fin?"=":"")+x.pos,x.n,x.w+"-"+x.d+"-"+x.l,String(x.mp),pc(x.omw),pc(x.oomw)]})}
function fname(ev,k){return(ev.n.replace(/[^A-Za-z0-9 _-]+/g,"").trim().replace(/\s+/g,"-")||"event")+(k==="png"?"-standings.png":"-report.pdf")}
function sub(ev){var st=EVT[ev.ty].st,n=ev.r.filter(done).length;return [EVT[ev.ty].n,ev.x4?"4 + 12 squads":"",UI.fd(ev.d),over(ev)?(st?"Final standings":ev.rn+" rounds played"):(st?"Standings after ":"After ")+n+" of "+ev.rn+" rounds"].filter(Boolean).join(" · ")}
// Some Android phones drop most of the text from a canvas drawn on the graphics chip (Liam's did). So this one is drawn without it
// (willReadFrequently), and every piece of text is looked for afterwards: if one is missing it is redrawn in a system font, then given up on
function draw(ev,CF,BF){var L=rows(ev),w=1080,rh=74,h=300+L.length*rh+70,c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d",{willReadFrequently:true}),ok=true;
 var put=function(t,X,Y,m){t=String(t);while(t.length>1&&x.measureText(t).width>m)t=t.replace(/…$/,"").slice(0,-1)+"…";if(!t.trim())return;x.fillText(t,X,Y);
  var tw=Math.max(4,Math.min(m,Math.ceil(x.measureText(t).width))),d=x.getImageData(Math.max(0,x.textAlign==="right"?X-tw:X),Y-22,tw,44).data;for(var i=4;i<d.length;i+=4)if(d[i]!==d[0]||d[i+1]!==d[1]||d[i+2]!==d[2])return;ok=false};
 x.fillStyle="#fff";x.fillRect(0,0,w,h);x.fillStyle="#16202e";x.fillRect(0,0,w,190);["#c4161c","#e8a900","#0a58ad"].forEach(function(k,i){x.fillStyle=k;x.fillRect(48+i*60,156,52,10)});
 x.textBaseline="middle";x.fillStyle="#fff";x.font="700 68px "+CF;put(ev.n,48,66,w-96);x.font="600 28px "+BF;x.fillStyle="#c9d1db";put(sub(ev),48,122,w-96);
 var X=[48,120,650,760,890,1032],W=[66,400,140,100,120,130],hd=["","Player","W-D-L","Pts","OMW","OOMW"];x.font="600 26px "+BF;x.fillStyle="#5d6b7c";hd.forEach(function(t,i){x.textAlign=i<2?"left":"right";put(t,X[i],236,W[i])});
 L.forEach(function(r,j){var y=300+j*rh;if(j%2===0){x.fillStyle="#eceff3";x.fillRect(24,y-rh/2,w-48,rh)}r.forEach(function(t,i){x.textAlign=i<2?"left":"right";x.fillStyle="#16202e";x.font=(i===1||i===3?"600 34px ":"400 32px ")+BF;put(t,X[i],y,W[i])})});
 x.textAlign="left";x.fillStyle="#5d6b7c";x.font="400 24px "+BF;put("GA SQUADS",48,h-36,400);return ok?c:null}
function picture(ev){var CF='"Barlow Condensed",Impact,sans-serif',BF="Barlow,sans-serif",f=document.fonts;
 return Promise.race([f?Promise.all(["700 68px "+CF,"600 34px "+BF,"400 32px "+BF].map(function(k){return f.load(k)})).catch(function(){}):0,new Promise(function(ok){setTimeout(ok,1500)})]).then(function(){
  var c=draw(ev,CF,BF)||draw(ev,"sans-serif","sans-serif");if(!c)throw{say:"This phone couldn’t draw the picture. Use Full report PDF instead."};
  // not toBlob: Chrome runs it when idle, and it could sit there for seconds
  var d=atob(c.toDataURL("image/png").split(",")[1]),u=new Uint8Array(d.length),k;for(k=0;k<u.length;k++)u[k]=d.charCodeAt(k);return new Blob([u],{type:"image/png"})})}

// the full report: standings, then every round, then each player's registered squad
function pdf(ev){return PDF.lib().then(function(js){var d=new js.jsPDF({unit:"mm",format:"a4"}),t=PDF.txt,INK=[22,32,46],MUTE=[93,107,124],y=26,st=EVT[ev.ty].st;d.setProperties({title:t(ev.n)+" report",creator:"GA SQUADS"});
 // one line of text cut to w mm; at = left edge, or right edge with al "right"
 var put=function(s,at,w,bold,col,size,al){d.setFont("helvetica",bold?"bold":"normal");d.setFontSize(size||10);d.setTextColor.apply(d,col||INK);s=t(String(s));if(d.getTextWidth(s)>w){while(s.length>1&&d.getTextWidth(s+"...")>w)s=s.slice(0,-1);s+="..."}d.text(s,at,y,al?{align:al}:{})};
 var rule=function(){d.setDrawColor(207,214,223);d.line(15,y+2.5,195,y+2.5);y+=7.5};
 var room=function(h,again){if(y+h<=282)return;d.addPage();y=20;if(again)again()};
 var head=function(s){put(s,15,180,1,INK,14);y+=8};
 put(ev.n,15,180,1,INK,20);y+=7;put(sub(ev)+" · "+pls(ev.p.length),15,180,0,MUTE,10);y+=13;
 if(st){head(over(ev)?"Final standings":"Standings");var X=[15,25,120,140,165,195],hd=function(){["","Player","W-D-L","Points","OMW %","OOMW %"].forEach(function(s,i){put(s,X[i],85,1,MUTE,9,i<2?"":"right")});rule()};hd();
  rows(ev).forEach(function(r){room(6,hd);r.forEach(function(s,i){put(s,X[i],i===1?72:24,i===1||i===3,INK,10.5,i<2?"":"right")});rule()});y+=6}
 ev.r.forEach(function(R,n){var hd=function(){[["Table",15],["Scenario",28],["Player",80],["Result",137],["Player",153]].forEach(function(c){put(c[0],c[1],50,1,MUTE,9,c[0]==="Result"?"center":"")});rule()};
  room(30);head("Round "+(n+1));hd();
  R.forEach(function(m,k){room(6,hd);if(!m.b){put(ev.ty==="fb"&&R.length===2?"Sits out":"Bye",28,48,0,MUTE);put(nm(ev,m.a),80,46,1);if(st)put("3 pts",137,24,0,INK,10,"center");return rule()}
   var vp=typeof m.va==="number"&&typeof m.vb==="number",res=!m.w?"Not played":m.x==="ns"?"No-show":m.x==="con"?"Conceded":vp?m.va+" - "+m.vb:m.w==="d"?"Draw":m.w==="a"?"beat":"lost to";
   put(k+1,15,10);put(ev.tb[k]||"-",28,50);put(nm(ev,m.a),80,44,m.w==="a");put(res,137,24,0,INK,10,"center");put(nm(ev,m.b),153,42,m.w==="b");rule()});y+=6});
 room(60);head("Squad lists");put(ev.lk?"Squads were locked when Round 1 was paired.":"Squads could change between rounds, so these are the last ones registered.",15,180,0,MUTE,9);y+=8;
 var card=function(n){var m=/^(.*) [\[(]([A-Z0-9]+-[UT]\d+A?)[\])]$/.exec(String(n||""));return m?m[2]+"  "+m[1]:n||"Empty slot or custom card"};
 ev.p.forEach(function(p){var q=read(p.sq),pr=q?probs(ev,q):[];var N=q?qn(q):[3,9],hf=Math.ceil(N[1]/2);room(q?13+hf*5+pr.length*4.5:14);put(p.n,15,80,1,INK,11.5);put(sqLine(ev,p)+(p.dr?" · Dropped":""),195,95,0,MUTE,10,"right");y+=6;
  if(q){var top=y,big=y,col=function(ttl,L,x,w){y=top;put(ttl,x,w,1,MUTE,9);y+=5;L.forEach(function(n){var c=card(n),z=9.5;d.setFont("helvetica","normal");for(;z>7;z-=.5){d.setFontSize(z);if(d.getTextWidth(t(c))<=w)break}put(c,x,w,0,INK,z);y+=5});big=Math.max(big,y)};
   var U=q.u.slice(),T=q.t.slice();while(U.length<N[0])U.push("");while(T.length<N[1])T.push("");col("Units",U,15,62);col("Tactics cards",T.slice(0,hf),80,56);col("",T.slice(hf),139,56);y=big;
   pr.forEach(function(s){put("Not valid: "+s,15,180,0,[180,20,26],9);y+=4.5})}
  y-=2;rule();y+=1});
 var N=d.getNumberOfPages();for(var i=1;i<=N;i++){d.setPage(i);y=290;put("GA SQUADS",15,60,0,MUTE,8);put("Page "+i+" of "+N,195,60,0,MUTE,8,"right")}
 return d.output("blob")})}
function make(kind){var ev=E();if(!ev)return;msg("Making the "+(kind==="png"?"picture":"PDF")+"…");$("#evout").innerHTML="";
 (kind==="png"?picture(ev):pdf(ev)).then(function(b){var f=fname(ev,kind);out={b:b,f:f,url:"",ty:kind==="png"?"image/png":"application/pdf"};return PDF.stash(out,out.ty)}).then(function(){var o=$("#evout");if(!o)return;
  msg("Ready: "+out.f);o.innerHTML=(navigator.share?'<button class="go" data-a="evshr">Share</button> ':"")+'<button class="sm" data-a="evsav">Save to phone</button>'}).catch(function(e){msg(e&&e.say||"That didn’t work. Open the app once with a connection, then try again.")})}
function share(){if(!out)return;var f=new File([out.b],out.f,{type:out.ty});if(navigator.canShare&&!navigator.canShare({files:[f]}))return msg("This phone can’t share the file from here. Use Save to phone.");
 navigator.share({files:[f],title:out.f}).catch(function(e){if(e&&e.name!=="AbortError")msg("Sharing didn’t work here. Use Save to phone.")})}
function down(){if(!out)return;if(out.url){var i=document.createElement("iframe");i.hidden=true;i.src=out.url;document.body.appendChild(i);setTimeout(function(){i.remove()},60000)}else{var a=document.createElement("a");a.href=URL.createObjectURL(out.b);a.download=out.f;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},60000)}msg("Saving "+out.f+" to Downloads.")}

// ---------- players ----------
function same(ev,n,not){n=n.trim().toLowerCase();return ev.p.some(function(p){return p.id!==not&&p.n.trim().toLowerCase()===n})}
function addP(ev,n){var p={id:uid(),n:n.trim().slice(0,40)};if(ev.r.length)p.j=ev.r.length;ev.p.push(p);fit(ev);return p}
function player(ev,id){var p=P(ev,id);if(!p)return;var d=read(p.sq),pr=d?probs(ev,d):[],been=played(ev,id),T=EVT[ev.ty];
 dlg("Player",'<div class="gh"><strong>'+esc(p.n)+'</strong>'+close()+'</div><form id="evpn" class="srow evadd"><label>Name<input name="evpnn" maxlength="40" autocomplete="off" value="'+esc(p.n)+'"></label><button class="sm" data-i="'+esc(id)+'">Rename</button></form>'
  +(d?squad(ev,d,pr):'<p class="mute">'+(p.sq?"This squad code can’t be read.":"No squad registered.")+'</p>')
  +'<p class="chk" id="evmsg" role="status"></p><p class="acts">'+(!locked(ev,p)&&!p.dr&&!over(ev)?'<button class="go evs" data-a="evscan" data-i="'+esc(id)+'">'+ic("cam")+(p.sq?"Scan a new squad":"Scan squad")+'</button> ':"")
  +(p.dr?(T.back&&!over(ev)?'<button class="sm" data-a="evdrop" data-i="'+esc(id)+'">Bring back</button>':'<span class="mute">'+(over(ev)?"":"A player who drops from a Friendly Cup can’t come back.")+'</span>'):been?(over(ev)?"":'<button class="sm" data-a="evdrop" data-i="'+esc(id)+'">'+(armd==="p"+id?"Sure? Drop player":"Drop from event")+'</button>'):'<button class="sm" data-a="evrem" data-i="'+esc(id)+'">'+(armd==="p"+id?"Sure? Remove player":"Remove player")+'</button>')+'</p>'
  +(locked(ev,p)&&!over(ev)?'<p class="mute">Squads locked when Round 1 was paired.</p>':""))}
function squad(ev,d,pr){var N=qn(d),g=function(L,c,k,n){var a=L.slice();while(a.length<n)a.push("");return '<div class="vg c'+k+'">'+a.map(function(x){return '<span class="uc">'+(x?UI.thumb(x,c):'<span class="'+c+' noimg shmiss">Missing</span>')+'<span>'+esc(x?cname(x):"Empty slot")+'</span></span>'}).join("")+'</div>'};
 return '<p><b>'+esc(d.name)+'</b> <i class="szt">'+qs(d)+'</i></p>'+(pr.length?'<div class="shwarn"><b>Not valid:</b><ul>'+pr.map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+'</ul></div>':'<p class="evok">'+ic("ok")+'Valid: '+N[0]+' units, '+N[1]+' tactics, traits match</p>')
  +'<h3>Units</h3>'+g(d.u,"tu",N[0]===4?4:3,N[0])+'<h3>Tactics cards</h3>'+g(d.t,"tt",N[1]===12?6:5,N[1])}

// ---------- scan: camera, then check the squad and register it to a player ----------
var CAM=null;
function lib(){if(window.jsQR)return Promise.resolve();return new Promise(function(ok,no){var s=document.createElement("script");s.src="lib/jsqr-1.4.0.min.js";s.onload=function(){window.jsQR?ok():no(new Error("scanner"))};s.onerror=function(){s.remove();no(new Error("scanner"))};document.head.appendChild(s)})}
// the phone's own QR reader where there is one (Chrome on Android), otherwise jsQR
function reader(){var nat=window.BarcodeDetector?BarcodeDetector.getSupportedFormats().then(function(f){return f.indexOf("qr_code")>=0?new BarcodeDetector({formats:["qr_code"]}):null}).catch(function(){return null}):Promise.resolve(null);
 return nat.then(function(b){var js=function(v,c){var w=v.videoWidth,h=v.videoHeight,k=Math.min(1,900/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);var x=c.getContext("2d",{willReadFrequently:true});x.drawImage(v,0,0,c.width,c.height);var i=x.getImageData(0,0,c.width,c.height),r=jsQR(i.data,c.width,c.height,{inversionAttempts:"dontInvert"});return r?r.data:""};
  if(!b)return lib().then(function(){return function(v,c){return Promise.resolve(js(v,c))}});
  var bad=0;return function(v,c){if(bad)return lib().then(function(){return js(v,c)});return b.detect(v).then(function(r){return r.length?r[0].rawValue:""}).catch(function(){bad=1;return""})}})}
function stop(){var s=CAM;CAM=null;if(!s)return;s.off=1;if(s.st)s.st.getTracks().forEach(function(t){t.stop()});if(s.el.parentNode)s.el.remove()}
function hint(t){var h=$("#evhint");if(h)h.textContent=t}
function scan(ev,pid){stop();lbx();var p=pid&&P(ev,pid),el=document.createElement("div");el.className="sheet evscan";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Scan a squad");
 el.innerHTML='<video playsinline muted autoplay></video><i class="evf" aria-hidden="true"></i><p class="evsh"><b>'+(p?"Scan squad for "+esc(p.n):"Scan a squad")+'</b><button class="sm" data-a="evsx">Close</button></p><div class="evsb"><p id="evhint" role="status">Starting the camera…</p><p><button class="sm" data-a="evpaste">Paste a code</button> <button class="sm" data-a="evlight" hidden>Light</button></p></div>';
 document.body.appendChild(el);var s=CAM={el:el,ev:ev.id,p:pid||"",off:0},v=el.querySelector("video"),c=document.createElement("canvas"),seen="";
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return hint("This browser can’t use the camera here. Paste the code instead.");
 Promise.all([navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}}}).then(function(st){if(s.off){st.getTracks().forEach(function(t){t.stop()});throw new Error("closed")}s.st=st;v.srcObject=st;return v.play()}),reader()]).then(function(a){
  if(s.off)return;hint("Point the camera at the QR code on their Share squad screen or squad card.");var tr=s.st.getVideoTracks()[0],cp=tr.getCapabilities&&tr.getCapabilities();if(cp&&cp.torch)el.querySelector('[data-a="evlight"]').hidden=false;
  (function look(){if(s.off)return;if(!document.body.contains(el))return stop();// closed with the phone's Back
   var again=function(){setTimeout(look,120)};if(!v.videoWidth)return again();
   a[1](v,c).then(function(t){if(s.off)return;if(!t||t===seen)return again();var k=find(t);
    if(k&&SH.decode(k)){if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}stop();return check(s.ev,s.p,k)}
    seen=t;hint(/GAT1-/i.test(t)?"That’s a tournament list with 3 squads. This event uses one squad: ask for Share squad on the Squads page.":/GAG1-/i.test(t)?"That’s a logged game, not a squad. Ask for Share squad on the Squads page.":"That QR code isn’t a GA SQUADS squad.");again()}).catch(function(){hint("The scanner stopped. Paste the code instead.")})})()})
 .catch(function(e){if(s.off)return;var n=e&&e.name;hint(n==="NotAllowedError"||n==="SecurityError"?"The camera is blocked. Allow it for this app in your phone’s site settings, or paste the code.":n==="NotFoundError"||n==="OverconstrainedError"?"No camera found. Paste the code instead.":n==="NotReadableError"?"Another app is using the camera. Close it and try again.":"The scanner didn’t start. Open the app once with a connection, or paste the code.")})}
function light(b){var t=CAM&&CAM.st&&CAM.st.getVideoTracks()[0];if(!t)return;CAM.lit=!CAM.lit;t.applyConstraints({advanced:[{torch:CAM.lit}]}).then(function(){b.setAttribute("aria-pressed",String(CAM&&CAM.lit))}).catch(function(){b.hidden=true})}
function paste(eid,pid){SC={ev:eid,p:pid};stop();dlg("Paste a code",'<div class="gh"><strong>Paste a squad code</strong>'+close()+'</div><label>Code or link<textarea id="evpc" class="shcode" rows="4" placeholder="GA1-…, or the code on a squad card"></textarea></label><p class="chk" id="evmsg" role="status"></p><p class="acts"><button class="go" data-a="evpok">Check squad</button></p>');$("#evpc").focus()}
function check(eid,pid,code){var ev=by(eid),d=SH.decode(code);if(!ev||!d)return;SC={ev:eid,p:pid,code:code};var pr=probs(ev,d),dup=ev.p.filter(function(p){return p.sq===code&&p.id!==pid})[0],join=canJoin(ev),A=act(ev).filter(function(p){return!locked(ev,p)}),free=A.filter(function(p){return!p.sq}).concat(A.filter(function(p){return p.sq}));
 // a squad that breaks a rule can't be registered: show what's wrong and offer another scan
 if(pr.length){var who=P(ev,pid);return dlg("Can’t register this squad",'<div class="gh"><strong>Can’t register this squad</strong>'+close()+'</div><p class="mute">'+(who?esc(who.n):"The player")+' needs to fix it in their app, then show you the new code.</p>'+squad(ev,d,pr)
  +'<p class="acts"><button class="go" data-a="evscan" data-i="'+esc(pid)+'">Scan again</button> <button class="sm" data-a="lbx">Cancel</button></p>')}
 dlg("Register squad",'<div class="gh"><strong>Register squad</strong>'+close()+'</div><label>Player<select id="evsp">'+(join?'<option value="">New player…</option>':"")+free.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===pid?" selected":"")+'>'+esc(p.n)+(p.sq?" (replace squad)":"")+'</option>'}).join("")+'</select></label>'
  +(join?'<label id="evspw">New player’s name<input id="evspn" maxlength="40" autocomplete="off" list="evnames2"></label>'+opts("evnames2",plist().filter(function(n){return!same(ev,n)})):"")
  +(dup?'<p class="shwarn">'+esc(dup.n)+' already has this exact squad. Check you scanned the right phone.</p>':"")+squad(ev,d,pr)
  +'<p class="chk" id="evmsg" role="status"></p><p class="acts"><button class="go" data-a="evreg">Register squad</button> <button class="sm" data-a="evscan" data-i="'+esc(pid)+'">Scan again</button></p>');spw()}
function spw(){var s=$("#evsp"),w=$("#evspw");if(w)w.hidden=!!s.value}
function register(){var ev=SC&&by(SC.ev),s=$("#evsp");if(!ev||!s||probs(ev,read(SC.code)).length)return;var p=s.value&&P(ev,s.value);if(p&&locked(ev,p))return msg("That squad is locked now that the player has been paired.");
 if(!p){var n=(($("#evspn")||{}).value||"").trim();if(!n)return msg("Type the player’s name.");if(same(ev,n))return msg("There’s already a player called "+n+".");p=addP(ev,n)}
 p.sq=SC.code;keep(ev);SC=null;lbx();tb="pl";go("ev",p.n+"’s squad is registered.")}

// ---------- taps ----------
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 if(b.dataset.t){stop();cur="";ed=null;armd="";rd=99;return}
 var a=b.dataset.a,v=b.dataset.v,i=b.dataset.i;if(!a||a.slice(0,2)!=="ev"||tab!=="ev")return;
 var ev=E(),was=armd;armd="";
 if(a==="evnew"){start(null);return go("ev")}
 if(a==="evopen"){cur=i;ev=E();tb=ev&&ev.r.length?over(ev)&&EVT[ev.ty].st?"st":"rd":"pl";rd=99;return go("ev")}
 if(a==="evback"){cur="";return go("ev")}
 if(a==="evcan"){ed=null;F=null;return go("ev")}
 if(ed){pull();if(a==="evty"){F.ty=v;if(v==="fc")F.sc=CUP.slice()}if(a==="evrn")F.rn=+v;if(a==="evx4")F.x4=v?1:0;if(a==="evlk")F.lk=v?1:0;if(a==="evlt")F.lt=v?1:0;if(a==="evsm"){F.sm=v;if(v==="rand"&&F.sc.length<2)F.sc=CUP.slice();if(v==="same")F.sc=F.sc.slice(0,1)}return R()}
 if(a==="evsx")return stop();
 if(a==="evlight")return light(b);
 if(a==="evpaste"&&CAM)return paste(CAM.ev,CAM.p);
 if(!ev)return;
 if(a==="evtab"){tb=v;return go("ev")}
 if(a==="evset"&&!ev.r.length){start(ev);return go("ev")}
 if(a==="evdel"){if(was!=="del"){armd="del";return R()}S.del[ev.id]=now();S.ev=list().filter(function(x){return x.id!==ev.id});cur="";save();return go("ev","Event deleted.")}
 if(a==="evscan"){if(i&&locked(ev,P(ev,i)))return;return scan(ev,i||"")}
 if(a==="evpok"){var k=find(($("#evpc")||{}).value);if(!k||!SH.decode(k))return msg("This doesn’t look like a full squad code. It starts with GA1-, or it’s the 16 or 20 characters on a squad card.");return check(SC.ev,SC.p,k)}
 if(a==="evreg")return register();
 if(a==="evpl")return player(ev,i);
 if(a==="evrem"||a==="evdrop"){var p=P(ev,i);if(!p)return;if(a==="evdrop"&&p.dr){delete p.dr;fit(ev);keep(ev);lbx();return go("ev",p.n+" is back in from the next round.")}
  if(was!=="p"+i){armd="p"+i;return player(ev,i)}if(a==="evrem")ev.p=ev.p.filter(function(x){return x!==p});else p.dr=1;if(ev.ck)ev.ck=ev.ck.filter(function(x){return a!=="evrem"||x!==i});if(!ev.r.length)fit(ev);keep(ev);lbx();return go("ev",p.n+(a==="evrem"?" removed.":" dropped. They won’t be paired again."))}
 if(a==="evck"){ev.ck=EVX.shuf(act(ev)).slice(0,EVX.checkN(act(ev).length)).map(function(x){return x.id});keep(ev);return R()}
 if(a==="evgot"){tb="tb";return go("ev")}
 if(a==="evmix"&&!ev.r.length){ev.tb=EVX.tables(need(ev),ev.sc);keep(ev);say("Scenarios shuffled.");return R()}
 if(a==="evtbc")return change(ev,+v);
 if(a==="evtbs"&&!ev.r.length){ev.tb[+i]=v;keep(ev);lbx();return R()}
 if(a==="evgo1")return next(ev,v==="1");
 if(a==="evrd"){rd=+v;return go("ev")}
 if(a==="evund"){if(was!=="und"){armd="und";return R()}ev.r.pop();var n=ev.r.length;if(ev.tm)ev.tm={r:-1,len:0,left:0,at:0,m:Math.max(now(),ev.tm.m+1)};ev.p.forEach(function(x){if(x.j>n)x.j=n;if(!x.j)delete x.j});if(!n)delete ev.ck;ev.dt={};keep(ev);rd=99;return go("ev","Round "+(n+1)+" cleared.")}
 if(a==="evres")return result(ev,+v);
 if(a==="evfin"){tb="st";return go("ev")}
 if(a==="evtie"){var T=EVX.table(ev),o=EVX.shuf(T.filter(function(x){return x.tie}));ev.dt=ev.dt||{};o.forEach(function(x,z){ev.dt[x.id]=z+1});keep(ev);return R()}
 if(a==="evpic")return make("png");if(a==="evpdf")return make("pdf");if(a==="evshr")return share();if(a==="evsav")return down();
 if(!RS)return;
 if(a==="evw"){RS.w=v;RS.x="";if(typeof RS.va==="number"&&typeof RS.vb==="number"&&(RS.va>RS.vb?"a":RS.vb>RS.va?"b":"d")!==v){delete RS.va;delete RS.vb}return paintRes()}
 if(a==="evvm"||a==="evvp"){var c=RS["v"+v];RS["v"+v]=Math.max(0,Math.min(999,(typeof c==="number"?c:0)+(a==="evvp"?1:typeof c==="number"?-1:0)));follow();return paintRes()}
 if(a==="evsv")return saveRes();
 if(a==="evcl"){var m=ev.r[RS.r][RS.k];m.w="";delete m.va;delete m.vb;delete m.x;ev.dt={};RS=null;keep(ev);lbx();return R()}});
document.addEventListener("change",function(e){var t=e.target;if(t.id==="evsp")spw();
 if(t.id==="evx"&&RS){var p=t.value.split("-");RS.x=t.value?p[0]:"";if(t.value)RS.w=p[1]==="a"?"b":"a";if(RS.x){delete RS.va;delete RS.vb}paintRes()}});
document.addEventListener("input",function(e){var t=e.target,m=/^evv([ab])$/.exec(t.id||"");if(!m||!RS)return;t.value=t.value.replace(/\D/g,"");if(t.value==="")delete RS["v"+m[1]];else RS["v"+m[1]]=+t.value;follow();paintRes()});
// app.js stops every form's own submit
document.addEventListener("submit",function(e){var f=e.target,ev=E();if(f.id==="evf")return submit();if(!ev)return;
 if(f.id==="eva"){var n=f.elements.evan.value.trim();if(!n)return;if(!canJoin(ev))return;if(same(ev,n))return say("There’s already a player called "+n+".");addP(ev,n);keep(ev);say(n+" added"+(ev.r.length?". They join from Round "+(ev.r.length+1)+".":"."));R();var i=$("#eva input");if(i)i.focus({preventScroll:true})}
 if(f.id==="evpn"){var id=f.querySelector("button").dataset.i,p=P(ev,id),x=f.elements.evpnn.value.trim();if(!p||!x)return;if(same(ev,x,id))return msg("There’s already a player called "+x+".");p.n=x.slice(0,40);keep(ev);lbx();R()}});
document.addEventListener("visibilitychange",function(){if(document.hidden)stop()});

// ---------- backups: check the shape of events from a file ----------
function clean(L){var str=function(v,n){return(typeof v==="string"||typeof v==="number"?String(v):"").slice(0,n||80)},obj=function(v){return v&&typeof v==="object"&&!Array.isArray(v)},arr=function(v){return Array.isArray(v)?v:[]},num=function(v){return typeof v==="number"&&isFinite(v)};
 return arr(L).filter(function(e){return obj(e)&&str(e.id)}).map(function(e){var ids={},o={id:str(e.id),m:num(e.m)?e.m:0,n:str(e.n,60)||"Event",d:str(e.d,10),ty:Object.prototype.hasOwnProperty.call(EVT,e.ty)?e.ty:"own",rn:Math.max(1,Math.min(9,Math.floor(+e.rn)||3)),x4:e.x4?1:0,lk:e.lk?1:0,lt:e.lt?1:0,sm:["rand","same","none"].indexOf(e.sm)>=0?e.sm:"none",sc:arr(e.sc).map(function(s){return str(s)}).filter(Boolean)};
  if(!o.sc.length)o.sm="none";
  o.p=arr(e.p).filter(function(p){return obj(p)&&str(p.id)&&!ids[str(p.id)]&&(ids[str(p.id)]=1)}).map(function(p){var q={id:str(p.id),n:str(p.n,40)||"Player"};if(find(p.sq))q.sq=find(p.sq);if(num(p.j)&&p.j>0)q.j=Math.floor(p.j);if(p.dr)q.dr=1;return q});
  o.tb=arr(e.tb).map(function(s){return str(s)});
  o.r=arr(e.r).slice(0,o.rn).map(function(R){return arr(R).filter(function(m){return obj(m)&&ids[m.a]&&(!m.b||ids[m.b])}).map(function(m){var q={a:str(m.a),b:str(m.b),w:m.b?(["a","b","d"].indexOf(m.w)>=0?m.w:""):"bye"};if(num(m.va))q.va=m.va;if(num(m.vb))q.vb=m.vb;if(m.x==="ns"||m.x==="con")q.x=m.x;return q})});
  o.dt={};if(obj(e.dt))Object.keys(e.dt).forEach(function(k){if(ids[k]&&num(e.dt[k]))o.dt[k]=e.dt[k]});if(Array.isArray(e.ck))o.ck=e.ck.filter(function(k){return ids[k]});return EL.clean(e,o)})}
return{page:page,clean:clean,probs:probs,st:function(ev){return!!EVT[ev.ty].st}}})();
