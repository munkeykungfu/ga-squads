// Score tracker for Log game. A switch on the form picks "Type in VP" (as before) or "Score tracker":
// a full-screen view you keep open during the game. Tap an enemy unit each time you defeat it (its VP),
// count Garrisons rescued and destroyed (2 VP each), set who controls each Objective and score it at
// the end of each Phase, and add Other VP for anything else. The totals fill the VP boxes on the form.
// Rules used (Core Rulebook, Rules tab): Defeated Units, Disabling Enemy Carriers, Victory Points,
// Attacking/Rescuing Garrisons, Ending a Phase, Controlling Objectives. Scenario values: SCN[].sc.
// Everything is an event in T.log, so Undo is a pop and the totals are worked out from the log:
//  {t:"u",c,id,v} c defeated an enemy unit (tile id, VP)   {t:"ur",c,id,v} one defeat taken off again
//  {t:"gr"|"gd"|"x"|"cr",c,d} Garrisons rescued / destroyed, Other VP, crates carried (+1/-1)
//  {t:"o",i,w} Objective i now controlled by w ("" neutral)   {t:"ph",n,r,b} Phase n scored: Red r, Blue b
//  {t:"rf"|"rfx",c,id} a Reinforcement put on / taken off column c's list (only when the enemy's tactics aren't tracked)
//  {t:"pl",n,w,e,rn} Singularity pulse n (1-4) resolved: w held Objective 1 ("" nobody), e = effect (0/1), rn:1 = rolled at random
// Scenario extras (Operation Shattered Vortex, sc.flip / sc.nb / sc.pl): tap flips an Objective red <-> blue and hold makes it
// neutral; the Node bonus (sc.nb) and data cores are worked out from the log into s.s (Scenario VP), so Undo still just pops.
// The game in progress is kept on the phone with the rest of the form (hand.js, ga-hand).
// Saved with the game: g.tk (the log) and side.sc {u,g,o:[p1,p2],x,s,k:[[unit,times]]}.
// Chess clock (clock.js): asked for once per game (ASK) when the tracker is first opened. T.ck is the clock, 0 = no thanks,
// missing = not asked yet. It is kept with the game in progress but not saved in History.
// Loaded after hand.js and before app.js; app.js calls ST.form() before HD.form().
var ST=(function(){
var PK="ga-vmode",TT={u:1,ur:1,rf:1,rfx:1,gr:1,gd:1,x:1,cr:1,o:1,ph:1,pl:1};
var MODE=pref(),T={ge:null,log:[]},OPEN=false,END=false,OVER=false,ASK=null,BAR=null,BT=0,HOLD=null,HELD=false,OHOLD=null,OHELD=false;
function pref(){try{return localStorage.getItem(PK)==="trk"?"trk":"type"}catch(e){return"type"}}
function setPref(m){try{localStorage.setItem(PK,m)}catch(e){}}
function form(){return document.getElementById("gf")}
function other(c){return c==="red"?"blue":"red"}
function cfg(){var f=form(),z=f&&f.elements.s?scnBy(f.elements.s.value):null,q=z&&z.sc||{};return{z:z,g:q.g||0,o:q.o||[],cr:q.cr||null,ol:q.ol||[],flip:!!q.flip,nb:q.nb||null,pl:q.pl||null}}
function units(c){var f=form();if(!f)return[];if(poolReg(c))return poolPick(c,"u");var cr=crOf(f,c);return pick(f,c,MAXU,"u").concat(cr?[cr]:[])}
function pname(c){var f=form(),e=f&&f.elements,p=e&&e[c+"p"]&&(e[c+"p"].value==="__new"?e[c+"pn"].value.trim():e[c+"p"].value);return p||(c==="red"?"Red":"Blue")}
function card(n){var k=UI.key(n);if(!k)return null;if(window.CW&&CW.isK(k)){var w=CW.byNo(k);return w?{vp:parseInt(w.vp,10),tr:w.tr||[]}:null}return window.CD&&CD[k]||null}
function short(n){return cname(n).replace(/ \([^()]*\)$/,"")}
// the enemy pieces side c can defeat: the other side's units, plus pieces with their own VP (Zeong Head, RWS tokens)
function foes(c){var L=units(other(c)),out=[],seen={};
 L.forEach(function(n,j){var d=card(n),vp=d&&!isNaN(+d.vp)?+d.vp:0,k=UI.key(n);seen[n]=(seen[n]||0)+1;
  out.push({id:String(j),n:n,l:short(n),vp:vp,car:!!(d&&d.tr&&d.tr.indexOf("Carrier")>=0) });
  if(k&&window.CD)Object.keys(CD).forEach(function(x){var e=CD[x];if(e.vp==null||x===k)return;if(x===k+"A"||e.of===k)out.push({id:j+"a"+x,n:e.name+" ["+x+"]",l:e.name.replace(/ [A-Z]{2,}-?[\dA-Z\/-]*$/,""),vp:+e.vp,ex:1})})});
 var cnt={};out.forEach(function(u){if(u.ex)return;if(seen[u.n]>1){cnt[u.n]=(cnt[u.n]||0)+1;u.l+=" "+cnt[u.n]}});
 reinf(other(c)).forEach(function(r){if(r.sp&&!dep(c,r.id))return;var at=-1;out.forEach(function(u,i){if(!u.ex&&UI.key(u.n)===r.uk&&at<0)at=i});
  if(at<0)out.push(r);else{while(at+1<out.length&&out[at+1].ex)at++;out.splice(at+1,0,r)}});return out}
// Reinforcement rows: a tactics card in side c's squad whose text says "Add a(n) X Reinforcement" (Ball Reinforcements,
// Oggo Reinforcements) gives the other side a row for that unit, matched by the card's signature name (T05 and Ball are
// both "Tactical Pod"). A Reinforcement is worth its unit's VP and is removed from the game when defeated (Q&A 47, 109), so it scores once.
function tacs(c){var f=form();if(!f)return[];return poolReg(c)?poolPick(c,"t"):pick(f,c,9,"t")}
function isRf(t){return !!(t&&t.sig&&/Add an? .+ Reinforcement\b/.test(t.e||""))}
function rfRow(tk,uk,sp){var d=CD[uk],l=d.name.replace(/ [A-Z]{2,}-?[\dA-Z\/-]*$/,"")+" Reinforcement";return{id:"rf"+tk,n:l+" ["+uk+"]",l:l,uk:uk,vp:+d.vp||0,ex:1,rf:1,sp:sp?1:0}}
// side c's tactics aren't tracked in this game (Log game "Don't track" switch, form field <c>nt): we can't see its Reinforcement
// cards, so every unit that has one gets a "deployed" button in the other column instead ({t:"rf"} adds the row, {t:"rfx"} takes it off).
function untracked(c){var f=form(),e=f&&f.elements[c+"nt"];return !!(e&&(e.type==="checkbox"?e.checked:e.value==="1"))}
function reinf(c){var out=[],seen={};if(!window.CD)return out;
 if(untracked(c)){units(c).forEach(function(n){var uk=UI.key(n),d=uk&&CD[uk];if(!d||!d.sig)return;Object.keys(CD).forEach(function(tk){if(!seen[tk]&&/-T\d+$/.test(tk)&&CD[tk].sig===d.sig&&isRf(CD[tk])){seen[tk]=1;out.push(rfRow(tk,uk,1))}})});return out}
 tacs(c).forEach(function(n){var tk=UI.key(n),t=tk&&CD[tk];if(!isRf(t))return;
  var uk=null;Object.keys(CD).forEach(function(x){if(!uk&&/-U\d+$/.test(x)&&CD[x].sig===t.sig)uk=x});if(uk)out.push(rfRow(tk,uk,0))});return out}
// how many times column c has put Reinforcement id on the table (deployed minus taken off)
function dep(c,id){var n=0;T.log.forEach(function(e){if(e.c===c&&e.id===id){if(e.t==="rf")n++;else if(e.t==="rfx")n--}});return n>0}
function spawns(c){return reinf(other(c)).filter(function(r){return r.sp&&!dep(c,r.id)})}
function calc(log,K){K=K||cfg();var R={},ctl=[],sc=0,pls=[];["red","blue"].forEach(function(c){R[c]={u:0,gr:0,gd:0,x:0,cr:0,o:[0,0],k:{},nb:0,imm:false,dc:0,s:0}});
 log.forEach(function(e){var s=R[e.c];
  if(e.t==="pl"){pls.push({n:e.n,w:e.w||"",e:e.e,rn:!!e.rn,imm:["red","blue"].filter(function(c){return R[c].imm})});["red","blue"].forEach(function(c){R[c].imm=false});if(e.w==="red"||e.w==="blue")R[e.w].dc++;return}
  if(e.t==="u"){s.u+=e.v;s.k[e.id]=(s.k[e.id]||0)+1}
  else if(e.t==="ur"){s.u-=e.v;s.k[e.id]=Math.max(0,(s.k[e.id]||0)-1)}
  else if(e.t==="gr"||e.t==="gd"||e.t==="x"||e.t==="cr")s[e.t]+=e.d;
  else if(e.t==="o"){ctl[e.i]=e.w;var w=e.w;if(K.nb&&(w==="red"||w==="blue")&&!R[w].nb&&K.nb.o.every(function(i){return ctl[i]===w})){R[w].nb=K.nb.v;R[w].imm=true}}
  else if(e.t==="ph"){R.red.o[e.n-1]=e.r;R.blue.o[e.n-1]=e.b;sc=Math.max(sc,e.n)}});
 ["red","blue"].forEach(function(c){var s=R[c];s.dv=K.pl?K.pl.core[Math.min(s.dc,K.pl.core.length-1)]||0:0;s.s=s.nb+s.dv;s.g=2*(s.gr+s.gd);s.ob=s.o[0]+s.o[1];s.tot=s.u+s.g+s.ob+s.x+s.s});
 R.ctl=ctl;R.sc=sc;R.pls=pls;return R}
function started(){return T.log.length>0}
function on(){return MODE==="trk"}
// Objective points if the Phase ended now
function phasePts(C,K){var p={red:0,blue:0};K.o.forEach(function(v,i){var w=C.ctl[i];if(w==="red"||w==="blue")p[w]+=v});if(K.cr){p.red+=C.red.cr*K.cr.v;p.blue+=C.blue.cr*K.cr.v}return p}
function brk(s,full){var a=["Units "+s.u,(full?"Garrisons ":"Garr. ")+s.g,(full?"Objectives ":"Obj. ")+s.ob];if(s.s||full&&(cfg().nb||cfg().pl))a.push((full?"Scenario ":"Scen. ")+s.s);if(s.x||full)a.push("Other "+s.x);return a.join(" · ")}

// ---------- Log game form: the switch, the Start button and the VP boxes ----------
function sw(){var t=on(),C=calc(T.log),h='<div class="tmode"><b id="vml">VP</b><div class="sgw" role="group" aria-labelledby="vml"><button type="button" data-a="tkmode" data-v="type" aria-pressed="'+!t+'">'+UI.ic("edit")+'Type in VP</button><button type="button" data-a="tkmode" data-v="trk" aria-pressed="'+t+'">'+ic("bars")+'Score tracker</button></div>';
 h+='<p class="mute">'+(t?"Track VP as you play: enemy units defeated, Garrisons rescued and destroyed, and Objectives at the end of each Phase. The totals fill in the VP boxes.":"Type each player’s VP, or use + and −.")+'</p>';
 if(started())h+='<button type="button" class="tkst" data-a="tkopen"><span><b>Score tracker · '+(C.sc>=2?"finished":C.sc?"Phase 2":"Phase 1")+'</b>Red '+C.red.tot+' · Blue '+C.blue.tot+(t?"":" (not used while Type in VP is on)")+'</span><span class="sm">Open</span></button>';
 return h+'</div>'}
function ready(){return units("red").length>0&&units("blue").length>0}
function paint(){var f=form();if(!f)return;var t=on(),C=calc(T.log);f.classList.toggle("tkm",t);
 var w=document.getElementById("vmw");if(w)w.innerHTML=sw();
 var g=document.getElementById("tkgo");if(g){g.hidden=!t;g.innerHTML=t?(started()&&!gameBad()?'<button type="button" class="tkbig" data-a="tkopen">'+ic("bars")+'Open score tracker</button>':ready()&&gameBad()?'<p class="ferr">'+WARN+'<span>Fix the squad problems shown above to use the score tracker.</span></p>':ready()?'<button type="button" class="tkbig gold" data-a="tkopen">'+ic("play")+'Start score tracker</button>':'<p class="mute">Choose both squads, then start the score tracker.</p>'):""}
 var ch=false;["red","blue"].forEach(function(c){var i=f.elements[c+"v"];if(!i)return;i.readOnly=t;i.placeholder=t?"Tracker":"VP";
  if(t){var v=started()?String(C[c].tot):"";if(i.value!==v){i.value=v;ch=true}}
  var b=document.getElementById("tkb-"+c);if(b){b.hidden=!(t&&started());if(t&&started())b.innerHTML='<span class="tktag">From score tracker</span><span>'+esc(brk(C[c],true))+'</span>'}});
 if(ch)vp();
 if(OPEN)render()}
// called by app.js each time it draws the Log game form, before HD.form() (which may bring back a game in progress)
function onForm(){var cur=ge||"";
 if(T.ge!==cur){T={ge:cur,log:[]};MODE=pref();var g=cur&&S.games.filter(function(x){return x.id===cur})[0];if(g){MODE=g.tk?"trk":"type";if(g.tk)T.log=JSON.parse(JSON.stringify(g.tk))}}
 paint()}
function load(d){if(!d)return;var k=CK.clean(d.ck);if(k!==undefined)T.ck=k;if(d.m==="trk"||d.m==="type")MODE=d.m;if(Array.isArray(d.log))T.log=d.log;paint()}
function dump(){return{m:MODE,log:T.log,ck:T.ck}}
// ---------- chess clock ----------
CK.ctx.g={get:function(){return T.ck},set:function(s){T.ck=s},save:function(){if(window.HD)HD.keep()}};
// Chess clock in the menu: if the game in progress is using a clock, open that one (the draft may not be on the form yet)
function toClock(){var d=null;try{d=JSON.parse(localStorage.getItem("ga-hand")||"null")}catch(e){}
 if(!d||!d.f||!d.tk||d.tk.m!=="trk"||!CK.clean(d.tk.ck)||(d.tk.log||[]).filter(function(e){return e.t==="ph"}).length>=2)return false;
 if(tab!=="log"||(ge||"")!==(d.ge||"")){ge=d.ge||"";go("log")}
 if(!T.ck||!ready()||gameBad())return false;open();CK.open("g");return true}
function clear(){T={ge:null,log:[]};END=false;OVER=false;BAR=null;if(OPEN)shut()}
// a tracker change: keep the game on the phone, update the form and the screen
function changed(){if(window.HD)HD.keep();paint();if(window.HD)HD.paint()}

// ---------- the full-screen tracker ----------
var SVG={bars:'<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',play:'<path d="M7 4l12 8-12 8z"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'};
function ic(k){return SVG[k]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+SVG[k]+'</svg>':UI.ic(k)}
function step(c,k,lab,sub,n,max){return '<div class="tkr"><span class="tkl">'+lab+(sub?'<small>'+sub+'</small>':'')+'</span><button type="button" class="tkpm" data-a="tkn" data-c="'+c+'" data-k="'+k+'" data-d="-1" aria-label="'+lab+' minus 1"'+(n>0?"":" disabled")+'>'+UI.ic("minus")+'</button><b aria-live="polite">'+n+'</b><button type="button" class="tkpm p" data-a="tkn" data-c="'+c+'" data-k="'+k+'" data-d="1" aria-label="'+lab+' plus 1"'+(max!=null&&n>=max?" disabled":"")+'>'+UI.ic("plus")+'</button></div>'}
function column(c,C,K){var s=C[c],o=C[other(c)],L=foes(c),tiles=L.filter(function(u){return!u.ex}).length>4,h='<section class="tkc '+c+'" aria-label="'+esc(pname(c))+'"><div class="tklb">Enemy units defeated</div><div class="'+(tiles?"tkg2":"tkul")+'">';
 L.forEach(function(u){var n=s.k[u.id]||0,dis=(u.car||u.rf)&&n>=1;
  var badge=dis?(u.rf?"Removed · "+u.vp:"Disabled"):n?"×"+n+" · "+u.vp:"+"+u.vp;
  h+='<button type="button" class="tku'+(n?" hit":"")+(dis?" dis":"")+(u.ex?" ex":"")+'" data-a="tku" data-c="'+c+'" data-id="'+esc(u.id)+'"'+(dis?' aria-disabled="true"':'')+' aria-label="'+esc(u.l)+', '+u.vp+' VP, defeated '+n+' times">'+(u.ex?'':UI.thumb(u.n,"tkim"))+(u.car?'<i class="tkcar">Carrier</i>':'')+'<span class="tknm">'+(u.rf?'<i class="tkrf">Reinf.</i>':'')+esc(u.l)+'</span><span class="tkx">'+badge+'</span></button>'});
 h+='</div>';
 spawns(c).forEach(function(r){h+='<button type="button" class="tkadd" data-a="tkrf" data-c="'+c+'" data-id="'+esc(r.id)+'"><b aria-hidden="true">+</b><span>'+esc(r.l)+' deployed<small>Tactics not tracked · tap when it comes on</small></span></button>'});
 var left=K.g?K.g-s.gr-o.gd:null,eleft=K.g?K.g-o.gr-s.gd:null;
 if(END)return h+'<div class="tkfold">Garrisons '+s.g+' · Other '+s.x+'</div></section>';
 h+='<div class="tklb">Garrisons <em>2 VP each</em></div>'+step(c,"gr","Rescued",tiles?"":"yours",s.gr,K.g?s.gr+left:null)+step(c,"gd","Destroyed",tiles?"":"enemy",s.gd,K.g?s.gd+eleft:null);
 if(K.g){var p="";for(var i=0;i<K.g;i++)p+='<i class="'+(i<s.gr?"r":i<s.gr+o.gd?"k":"")+'"></i>';h+='<div class="tkpip" aria-hidden="true">'+p+'</div><div class="tkgl">Your Garrisons: '+left+' of '+K.g+' left</div>'}
 return h+step(c,"x","Other VP",tiles?"":"cards, goals",s.x,null)+'</section>'}
function objs(C,K){var n=C.sc+1,pts=phasePts(C,K),h='<section class="tko'+(END?" hot":"")+'">';
 if(K.o.length){h+='<div class="tklb">'+(END?"Phase "+n+" over: who controls each Objective?":(K.flip?"Objectives <em>tap to flip control, hold to make neutral</em>":"Objectives <em>tap to set who controls it</em>"))+'</div><div class="tkhx">'+K.o.map(function(v,i){var w=C.ctl[i]||"",l=K.ol[i]||"";return '<button type="button" class="tkh '+w+'" data-a="tkob" data-i="'+i+'" aria-label="Objective '+(i+1)+(l?" ("+l+")":"")+', '+v+' VP, '+(w?w+" controls it":"neutral")+'"><span>'+(i+1)+'</span>'+(l?'<small class="tkol">'+esc(l)+'</small>':'')+'<small>'+v+' VP</small></button>'}).join("")+'</div>'+nbChips(C,K)}
 else if(K.cr){h+='<div class="tklb">'+(END?"Phase "+n+" over: crates carried?":"Supply crates carried")+' <em>'+K.cr.v+' VP each</em></div><div class="tkcr">'+["red","blue"].map(function(c){return step(c,"cr",(c==="red"?"Red":"Blue")+" carries","",C[c].cr,C[c].cr+K.cr.n-C.red.cr-C.blue.cr)}).join("")+'</div>'}
 else h+='<div class="tklb">Objectives</div><p class="tkno">'+(K.z?"This scenario has no Objective values in the app.":"No scenario chosen.")+' Add scenario points with Other VP.</p>';
 if(END&&T.ck)h+='<p class="tkres">Both clocks are paused.</p>';
 if(END){var miss=K.pl&&C.pls.length<n*K.pl.at.length;h+='<p class="tkres">'+(K.o.length?(K.flip?"Tap to flip, hold to make neutral":"Neutral · Red · Blue: tap to change"):"")+'</p>'+(miss?'<p class="ferr">'+WARN+'<span>The Round '+K.pl.at[K.pl.at.length-1]+' Singularity pulse of Phase '+n+' isn’t logged yet. Go back to the game to log it first, if it happened.</span></p>':'')+'<button type="button" class="tkbig gold" data-a="tkph">Score Phase '+n+' · Red +'+pts.red+' · Blue +'+pts.blue+'</button>';
  if(n===1&&window.HD&&HD.canP2())h+='<label class="tkhd"><input type="checkbox" id="tkhd" checked> Also draw 3 tactics for each hand</label>';
  h+='<button type="button" class="lnk tkno2" data-a="tkend" data-v="0">Not yet, back to the game</button>'}
 else if(K.o.length||K.cr)h+='<p class="tkres"><span>'+(C.sc?"Phase 1: Red +"+C.red.o[0]+" · Blue +"+C.blue.o[0]:"Scores at the end of each Phase")+'</span><span>Now: <b class="cr">Red '+pts.red+'</b> · <b class="cb">Blue '+pts.blue+'</b></span></p>';
 return h+'</section>'}
// Shattered Vortex: the once-per-player bonus for holding every Node
function nbChips(C,K){if(!K.nb||END)return"";return '<div class="tknb">'+["red","blue"].map(function(c){var s=C[c],nm=c==="red"?"Red":"Blue";return '<span class="tkchip '+(s.nb?c:"")+'">'+(s.nb?nm+": all "+K.nb.o.length+" Nodes · +"+s.nb+(s.imm?" · immune to next pulse":""):nm+": Node bonus not used")+'</span>'}).join("")+'</div>'}
function pnm(w){return w==="red"?"Red":w==="blue"?"Blue":""}
// Shattered Vortex: Singularity pulses (end of rounds 5 and 10 of each Phase) and data cores
function pulses(C,K){if(!K.pl||END)return"";var P=K.pl,done=C.pls.length,n=done+1,per=P.at.length,ph=C.sc+1,h='<section class="tko tkpl"><div class="tklb">Singularity pulses <em>end of rounds '+P.at.join(" and ")+'</em></div><div class="tkpls">';
 P.fx.forEach(function(f,i){var d=C.pls[i],cls=d?"done":i===done?"now":"";h+='<span class="tkp '+cls+'"><b>P'+(Math.floor(i/per)+1)+' · R'+P.at[i%per]+'</b>'+(d?(d.e>=0?esc(f.s[d.e])+(d.rn?" 🎲":" ✓"):"No effect"):esc(f.n.split(" ")[0]))+'</span>'});
 h+='</div>';
 if(done<P.fx.length){var f=P.fx[done],pph=Math.floor(done/per)+1,w=C.ctl[0];
  if(pph>ph)h+='<p class="tkno">Next: '+esc(f.n)+' at the end of Round '+P.at[done%per]+' of Phase '+pph+'.</p>';
  else{h+='<div class="tkpc"><b>Pulse '+n+' · '+esc(f.n)+'</b><span class="mute">End of Round '+P.at[done%per]+', Phase '+pph+'</span>';
   var im=["red","blue"].filter(function(c){return C[c].imm});
   if(w==="red"||w==="blue"){h+='<p><b class="c'+w[0]+'">'+pnm(w)+'</b> controls the Singularity: '+pnm(w)+' chooses the effect and collects a data core.'+(im.length?" "+im.map(pnm).join(" and ")+(im.length>1?" are":" is")+" immune to this pulse.":"")+'</p>';
    f.a.forEach(function(t,j){h+='<button type="button" class="sm wide tkpo" data-a="tkpl" data-w="'+w+'" data-e="'+j+'">'+esc(t)+'</button>'})}
   else h+='<p>Nobody controls the Singularity (Objective 1), so the effect is picked at random and no data core is collected.'+(im.length?" "+im.map(pnm).join(" and ")+(im.length>1?" are":" is")+" immune to this pulse.":"")+'</p><button type="button" class="go wide tkpo" data-a="tkpl" data-w="" data-e="r">Roll for the effect</button>';
   h+='</div>'}}
 var last=C.pls[done-1];
 if(last&&last.e>=0){var lf=P.fx[last.n-1];h+='<p class="tkact">'+(done<P.fx.length?"Until the next pulse: ":"Until the end of the game: ")+'<b>'+esc(lf.a[last.e])+'</b>'+(last.rn?" (rolled)":"")+(last.imm.length?" ("+last.imm.map(pnm).join(" and ")+" unaffected)":"")+'</p>'}
 var cv=function(c){var s=C[c];return pnm(c)+" "+s.dc+(s.dc?" ("+s.dv+" VP)":"")};
 h+='<p class="tkres"><span>Data cores: <b class="cr">'+cv("red")+'</b> · <b class="cb">'+cv("blue")+'</b></span><span>'+P.core.map(function(v,i){return v?i+(i===P.core.indexOf(v)&&v===P.core.filter(Boolean)[0]?" cores = "+v+" VP":" = "+v):""}).filter(Boolean).join(" · ")+'</span></p>';
 return h+'</section>'}
function screen(){var C=calc(T.log),K=cfg(),f=form(),n=C.sc+1,fm=f&&f.elements.fmt&&f.elements.fmt.value==="cc"?"Challenger Cup":"Friendly";
 var h='<div class="pkh"><button type="button" class="ib" data-a="tkx" aria-label="Back to Log game">'+UI.ic("back")+'</button><div><b>Score tracker</b><span>'+esc((K.z?K.z.n:"No scenario")+" · "+fm)+'</span></div>'+(window.DK?DK.btn():'')+'<button type="button" class="tkundo" data-a="tkundo"'+(T.log.length?"":" disabled")+'>'+ic("undo")+'Undo</button></div>';
 var sb=function(c){var s=C[c];return '<div class="tksc '+c+'"><span class="tkpn">'+esc(pname(c))+'</span><b>'+s.tot+'</b><span class="tkbd">'+esc(brk(s))+'</span></div>'};
 h+='<div class="tksb">'+sb("red")+'<div class="tkph"><span class="tkseg"><i class="'+(n===1?"on":"")+'">P1</i><i class="'+(n>=2?"on":"")+'">P2</i></span><small>'+(C.sc>=2?"Game over":END?"Ending":C.sc?"P1 scored":"Phase 1")+'</small></div>'+sb("blue")+'</div>';
 h+='<div class="tkbody"><div class="tkcols'+(END?" dim":"")+'">'+column("red",C,K)+column("blue",C,K)+'</div>'+objs(C,K)+pulses(C,K)+'</div>';
 if(BAR&&BAR.i===T.log.length)h+='<div class="tkbar" role="status"><span>'+BAR.m+'</span>'+(BAR.u?'<button type="button" data-a="tkundo">Undo</button>':'')+'</div>';
 if(T.ck&&!END&&C.sc<2)h+=CK.dock();
 h+='<div class="pkf">'+(END?"":C.sc>=2?'<button type="button" class="go wide" data-a="tkx">Back to Log game</button>':'<button type="button" class="go wide" data-a="tkend" data-v="1">End Phase '+n+' and score objectives</button>')+'</div>';
 if(OVER&&C.sc>=2){var r=C.red,b=C.blue,wn=r.tot>b.tot?"red":b.tot>r.tot?"blue":"";
  var ln=function(l,a,z){return '<span>'+a+'</span><span>'+l+'</span><span>'+z+'</span>'};
  h+='<div class="tkshade"></div><div class="tksheet" role="dialog" aria-label="Game over"><h3>Game over</h3><div class="tkfin"><div class="cr"><span>'+esc(pname("red"))+'</span><b>'+r.tot+'</b>'+(wn==="red"?'<i>Winner</i>':'')+'</div><span class="mute">vs</span><div class="cb"><span>'+esc(pname("blue"))+'</span><b>'+b.tot+'</b>'+(wn==="blue"?'<i>Winner</i>':'')+'</div></div>'
   +(wn?"":'<p class="mute tkc0">Tied on VP: Log game will ask who wins the tie-break.</p>')
   +'<div class="tkln">'+ln("Units",r.u,b.u)+ln("Garrisons",r.g,b.g)+ln("Objectives",r.ob+" ("+r.o[0]+" + "+r.o[1]+")",b.ob+" ("+b.o[0]+" + "+b.o[1]+")")+(r.s||b.s?ln("Scenario",r.s,b.s):"")+ln("Other",r.x,b.x)+(T.ck?ln("Time left",CK.fmt(T.ck.left[0]),CK.fmt(T.ck.left[1])):"")+'</div>'
   +'<button type="button" class="go wide" data-a="tkx">Use these VP in Log game</button><button type="button" class="sm wide" data-a="tkover">Back to tracker</button></div>'}
 if(ASK)h+='<div class="tkshade"></div><div class="tksheet" role="dialog" aria-modal="true" aria-labelledby="ckq"><h3 id="ckq">Use a chess clock?</h3><p class="mute tkc0">Each player gets their own time for the game.</p>'+CK.picks(ASK,"tk")+'<p class="mute tkc0">Minutes each</p>'
  +'<button type="button" class="go wide" data-a="tkck" data-v="1">Yes, use the clock</button><button type="button" class="sm wide" data-a="tkck" data-v="0">No, just the scores</button></div>';
 return h}
function render(){var d=document.getElementById("tk");if(!d)return;var sc=d.querySelector(".tkbody"),top=sc?sc.scrollTop:0;d.innerHTML=screen();d.classList.toggle("ckon",!!d.querySelector(".ckdock"));CK.paint();sc=d.querySelector(".tkbody");if(sc)sc.scrollTop=top}
function open(){OPEN=true;END=false;OVER=false;ASK=T.ck===undefined&&!started()&&!T.ge?CK.fresh():null;var d=document.getElementById("tk");if(!d){d=document.createElement("div");d.id="tk";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Score tracker");document.body.appendChild(d)}
 document.body.classList.add("pko");try{if(!(history.state&&history.state.pk))history.pushState({pk:1},"")}catch(e){}render();var b=d.querySelector(ASK?".tksheet .go":".pkh button");if(b)b.focus()}
function shut(){var d=document.getElementById("tk");if(d)d.remove();OPEN=false;END=false;OVER=false;ASK=null;BAR=null;HELD=false;document.body.classList.remove("pko");if(window.HD)HD.paint();paint()}
function done(){if(history.state&&history.state.pk)history.back();else shut()}
function push(e){T.log.push(e);changed()}
function bar(m,u){BAR={m:m,u:u,i:T.log.length};clearTimeout(BT);BT=setTimeout(function(){BAR=null;if(OPEN)render()},4500);render()}
function tile(c,id){var L=foes(c);for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!b.dataset.a||b.dataset.a.slice(0,2)!=="tk")return;var a=b.dataset.a,c=b.dataset.c,C,K;
 if(a==="tkmode"){MODE=b.dataset.v;setPref(MODE);if(MODE==="type"){var f=form();["red","blue"].forEach(function(x){var i=f&&f.elements[x+"v"];if(i)i.readOnly=false})}return changed()}
 if(a==="tkopen"){if(!ready())return say("Choose both squads first.");if(gameBad())return say("Fix the squad problems shown on Log game to use the score tracker.");if(!on()){MODE="trk";setPref(MODE);changed()}return open()}
 if(a==="tkx")return done();
 if(a==="tkckm"){ASK=CK.fresh(+b.dataset.v);render();var pb=document.querySelector('#tk .ckpick [aria-pressed="true"]');if(pb)pb.focus();return}
 if(a==="tkck"){var yes=b.dataset.v==="1";T.ck=yes?ASK:0;ASK=null;changed();if(yes)CK.open("g");else{var hb=document.querySelector("#tk .pkh button");if(hb)hb.focus()}return}
 if(a==="tkover"){OVER=false;return render()}
 if(a==="tkundo"){if(!T.log.length)return;var last=T.log.pop();BAR=null;if(last.t==="ph"){END=true;if(T.ck){CK.bank(T.ck,Date.now());T.ck.r=0;if(T.ck.pv>=0)T.ck.on=T.ck.pv}}OVER=false;changed();return}
 C=calc(T.log);K=cfg();
 if(a==="tku"){if(HELD){HELD=false;return}var u=tile(c,b.dataset.id);if(!u)return;if(u.car&&(C[c].k[u.id]||0)>=1)return bar(esc(u.l)+" is already disabled. Hold it to take the defeat off.",false);
  if(u.rf&&(C[c].k[u.id]||0)>=1)return bar(esc(u.l)+" is already removed from the game. Hold it to take the defeat off.",false);
  push({t:"u",c:c,id:u.id,v:u.vp});return bar(esc(u.l)+' defeated <b>+'+u.vp+'</b>'+(u.rf?' · removed from the game':''),true)}
 if(a==="tkrf"){var r=reinf(other(c)).filter(function(x){return x.id===b.dataset.id})[0];if(!r||dep(c,r.id))return;push({t:"rf",c:c,id:r.id});return bar(esc(r.l)+' deployed · tap it when it\'s defeated',true)}
 if(a==="tkn"){var k=b.dataset.k,d=+b.dataset.d;if(d<0&&C[c][k]<=0)return;push({t:k,c:c,d:d});return}
 if(a==="tkob"){if(OHELD){OHELD=false;return}var i=+b.dataset.i,w=C.ctl[i]||"",nx=K.flip?(w==="red"?"blue":"red"):w===""?"red":w==="red"?"blue":"";push({t:"o",i:i,w:nx});
  if(K.nb){var C2=calc(T.log,K);if(C2[nx]&&C2[nx].nb&&!C[nx].nb)return bar(pnm(nx)+' holds all '+K.nb.o.length+' Nodes <b>+'+K.nb.v+' VP</b> · immune to the next pulse',true)}return}
 if(a==="tkpl"){if(!K.pl||C.pls.length>=K.pl.fx.length)return;var pw=b.dataset.w,rn=b.dataset.e==="r",pe=rn?(Math.random()<.5?0:1):+b.dataset.e,pn=C.pls.length+1,ev={t:"pl",n:pn,w:pw,e:pe};if(rn)ev.rn=1;push(ev);
  return bar((rn?'Pulse '+pn+' rolled: ':'Pulse '+pn+': ')+esc(K.pl.fx[pn-1].a[pe])+(pw?' · '+pnm(pw)+' data core':' · no data core'),true)}
 if(a==="tkend"){END=b.dataset.v==="1";if(T.ck){if(END){T.ck.r=T.ck.at?1:0;CK.bank(T.ck,Date.now())}else if(T.ck.r&&!T.ck.at)CK.pause(T.ck,Date.now());if(window.HD)HD.keep()}return render()}
 if(a==="tkph"){var p=phasePts(C,K),n=C.sc+1;if(n>2)return;var hd=document.getElementById("tkhd");if(n===1&&hd&&hd.checked&&window.HD)HD.p2();
  END=false;if(T.ck){CK.bank(T.ck,Date.now());T.ck.r=0;if(n===1){if(T.ck.on>=0)T.ck.pv=T.ck.on;T.ck.on=-1}}
  push({t:"ph",n:n,r:p.red,b:p.blue});if(n===2)OVER=true;else bar("Phase 1 scored: Red +"+p.red+" · Blue +"+p.blue+". Phase 2 starts with the same control.",true);render()}});
// press and hold a unit to take one defeat off it
function hold0(){clearTimeout(HOLD);HOLD=null}
document.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest("#tk .tku");if(!b)return;hold0();HELD=false;
 HOLD=setTimeout(function(){HOLD=null;var c=b.dataset.c,u=tile(c,b.dataset.id),C=calc(T.log);if(u&&u.sp&&!(C[c].k[u.id]>0)){HELD=true;push({t:"rfx",c:c,id:u.id});return bar(esc(u.l)+" taken off",true)}if(!u||!(C[c].k[u.id]>0))return;HELD=true;if(navigator.vibrate)try{navigator.vibrate(30)}catch(x){}
  push({t:"ur",c:c,id:u.id,v:u.vp});bar("One defeat taken off "+esc(u.l)+' <b>−'+u.vp+'</b>',true)},550)});
// flip scenarios: press and hold an Objective to make it neutral again
document.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest("#tk .tkh");if(!b)return;clearTimeout(OHOLD);OHELD=false;if(!cfg().flip)return;
 OHOLD=setTimeout(function(){OHOLD=null;var i=+b.dataset.i,C=calc(T.log);if(!C.ctl[i])return;OHELD=true;if(navigator.vibrate)try{navigator.vibrate(30)}catch(x){}
  push({t:"o",i:i,w:""});bar("Objective "+(i+1)+" is neutral again",true)},550)});
function ohold0(){clearTimeout(OHOLD);OHOLD=null}
["pointerup","pointercancel","pointerleave"].forEach(function(t){document.addEventListener(t,hold0,true);document.addEventListener(t,ohold0,true)});
document.addEventListener("contextmenu",function(e){if(e.target.closest&&e.target.closest("#tk .tku,#tk .tkh"))e.preventDefault()});
window.addEventListener("popstate",function(){if(OPEN&&!(history.state&&history.state.pk))shut()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&OPEN&&!document.getElementById("lb"))done()});
// squads or scenario changed on the form: refresh the Start button and boxes
document.addEventListener("change",function(e){var t=e.target;if(t&&t.form&&t.form.id==="gf")setTimeout(paint,0)});

// ---------- saving, cleaning and History ----------
function sideOut(c){var C=calc(T.log),s=C[c],L=foes(c),k=[];L.forEach(function(u){var n=s.k[u.id]||0;if(n)k.push([u.n,n])});var o={u:s.u,g:s.g,o:s.o.slice(),x:s.x,k:k};if(s.s)o.s=s.s;return o}
function fst(p){return esc(String(p||"").split(" ")[0])}
function num(v){v=+v;return isFinite(v)?Math.round(v):0}
function cleanG(g){var str=function(v){return typeof v==="string"?v:""};
 if(g.tk!=null){if(!Array.isArray(g.tk))delete g.tk;else g.tk=g.tk.filter(function(e){return e&&typeof e==="object"&&TT[e.t]}).map(function(e){var o={t:e.t};
  if(e.c!=null)o.c=e.c==="blue"?"blue":"red";["id","w"].forEach(function(k){if(e[k]!=null)o[k]=str(e[k])});["v","d","i","n","r","b","e","rn"].forEach(function(k){if(e[k]!=null)o[k]=num(e[k])});return o})}
 ["red","blue"].forEach(function(c){var s=g[c]&&g[c].sc;if(s==null)return;if(typeof s!=="object"||Array.isArray(s)){delete g[c].sc;return}
  g[c].sc={u:num(s.u),g:num(s.g),o:Array.isArray(s.o)?[num(s.o[0]),num(s.o[1])]:[0,0],x:num(s.x),s:num(s.s),k:Array.isArray(s.k)?s.k.filter(function(p){return Array.isArray(p)&&typeof p[0]==="string"}).map(function(p){return[p[0],num(p[1])]}):[]}})}
function hist(g){var r=g.red.sc,b=g.blue.sc;if(!r||!b)return"";
 var row=function(l,x,y){var m=Math.max(1,x,y,r.u,b.u,r.g,b.g,r.o[0]+r.o[1],b.o[0]+b.o[1]);return '<span>'+l+'</span><span class="tkhb"><i class="r" style="width:'+Math.round(x/m*75)+'%"></i><b>'+x+'</b></span><span class="tkhb"><i class="b" style="width:'+Math.round(y/m*75)+'%"></i><b>'+y+'</b></span>'};
 var kl=function(s){return s.k.length?s.k.map(function(p){return esc(short(p[0]))+(p[1]>1?" ×"+p[1]:"")}).join(", "):"none"};
 return '<section class="card tkhist"><div class="hrow"><h3>VP breakdown <span class="dtag">Score tracker</span></h3></div><div class="tkhg"><span></span><span class="cr">'+fst(g.red.p)+'</span><span class="cb">'+fst(g.blue.p)+'</span>'
  +row("Units",r.u,b.u)+row("Garrisons",r.g,b.g)+row("Objectives",r.o[0]+r.o[1],b.o[0]+b.o[1])+(r.s||b.s?row("Scenario",r.s||0,b.s||0):"")+row("Other",r.x,b.x)+'</div>'
  +'<p class="mute">Phase 1 Objectives: Red '+r.o[0]+' · Blue '+b.o[0]+'. Phase 2: Red '+r.o[1]+' · Blue '+b.o[1]+'.</p>'
  +'<p class="mute"><b class="cr">'+fst(g.red.p)+'</b> defeated: '+kl(r)+'<br><b class="cb">'+fst(g.blue.p)+'</b> defeated: '+kl(b)+'</p></section>'}
return{toClock:toClock,clocked:function(){return!!T.ck},form:onForm,paint:paint,load:load,dump:dump,clear:clear,started:started,on:on,open:open,
 use:function(){return on()&&started()},side:sideOut,log:function(){return JSON.parse(JSON.stringify(T.log))},clean:cleanG,hist:hist};
})();
