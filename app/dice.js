// Dice roller: the Dice page (menu, under Play) and the same roller as a full-screen overlay opened
// with the dice button on Log game and the score tracker, so you never leave the game.
// Two tabs:
//  Quick roll  : any number of D10s, animated, with hits (4+), crits (9-10, or 7-10 with Zero System)
//                and a count per face, with an Accuracy modifier (-6 to +6, added to any from cards).
//                Tap a die to re-roll it.
//  Attack roll : attacker, weapon and target from the game in progress (or any units without a game),
//                Strength and Accuracy modifiers, terrain the scenario's map has (SCN[].ter), target
//                Shields / damage reduction / Fracture, attacker Disarmed. Rolls with the same animation
//                and works out damage and every effect of the attack (crit effect, weapon effects).
//                Nothing is saved to the game: many cards can change the result at the table.
// Rules (Core Rulebook, Rules tab): Attack Rolls; Hits, Misses, and Accuracy Modifiers; Critical Hits;
// Damage and Shields; Disarm; Fracture; Strength Upgrades; Elevation; Water; Debris Fields; Minovsky Particles.
//  - each die: 1 always misses; a crit (9-10) always hits; otherwise hit if die + Accuracy >= 4
//  - Disarmed attacker: every hit die is re-rolled once, and no crit effect
//  - a crit effect triggers once (if at least one crit) unless it says otherwise
//  - damage = hits + crit bonus - damage reduction; then Fracture (+3 if that is 3 or more); then Shields
// Unit rules read from card text so new cards with the same wording work:
//  "count 7's and 8's as [Crit]" (Zero System), "sets 2 of those dice to [Crit]" / "set 1 die to a [Crit]".
// Random numbers: crypto.getRandomValues with rejection sampling (fair D10s).
// Loaded after score.js and before app.js; app.js calls DK.page() for the tab and DK.after() after drawing it.
var DK=(function(){
var PK="ga-dice";
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function $(s,r){return (r||document).querySelector(s)}
function ld(){try{return JSON.parse(localStorage.getItem(PK)||"{}")||{}}catch(e){return{}}}
function sv(){try{localStorage.setItem(PK,JSON.stringify({n:Q.n,ac:Q.acc,h:Q.hits,ab:Q.ab,t:TAB}))}catch(e){}}
var P=ld();
var TAB=P.t==="atk"?"atk":"quick",MODE="",HOST=null; // MODE "page" (Dice tab) or "ovl" (over a game)
var Q={n:P.n>0&&P.n<=30?P.n:6,acc:P.ac>=-6&&P.ac<=6?Math.round(P.ac):0,hits:P.h!==false,ab:Array.isArray(P.ab)?P.ab:P.z?[{id:"ST01-U02:1",x:1}]:[],res:[],hist:[],used:{}};
var PICK=null; // after-roll ability in use: {w:"q"|"a", id, n, t:"sc"|"rm", left, done}
// attack settings: the Dice page keeps its own (any units), a game gets fresh ones each time Dice is opened from it
function fresh(){return{side:"red",att:"",w:0,tgt:"",str:0,xs:0,elev:0,ter:{w:[0,0],d:[0,0],m:[0,0]},adj:false,ab:[],xa:0,sh:0,red:0,dis:false,fra:false,hp:null,all:false,allc:false,sk:"",gsig:""}}
var AP=fresh(),A=AP;
var RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
function d10(){var a=new Uint8Array(1);try{do{crypto.getRandomValues(a)}while(a[0]>=250);return 1+a[0]%10}catch(e){return 1+Math.floor(Math.random()*10)}}
function vib(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
var DIE='<svg viewBox="0 0 100 100" aria-hidden="true"><path class="f" d="M50 3 94 37 81 81 50 97 19 81 6 37Z"/><path class="l" d="M50 3 28 50 50 64 72 50Z M6 37 28 50 M94 37 72 50 M50 64 50 97 M19 81 28 50 M81 81 72 50"/></svg>';
var ICO='<svg viewBox="0 0 100 100" aria-hidden="true" class="dki"><path d="M50 4 92 38 80 80 50 96 20 80 8 38Z"/><path d="M50 4 30 52 50 66 70 52Z M8 38 30 52 M92 38 70 52 M50 66 50 96"/></svg>';

// ---------- cards ----------
function cd(k){return k==="GAR"?{name:"Garrison",hp:1,vp:2,tr:[],w:[],a:[]}:window.CD&&CD[k]||null}
function short(k){var u=cd(k);return u?u.name.replace(/ \(EW\)/,"").replace(/ [A-Z]{2,}[\-0-9A-Z\/]*$/,"").replace(/ RX-[\d-]+$/,""):k}
function armed(k){var u=cd(k);return !!(u&&u.w&&u.w.length&&u.hp)}
function allUnits(){return window.CD?Object.keys(CD).filter(armed).sort(function(a,b){return short(a).localeCompare(short(b))}):[]}
// crit range from an ongoing ability such as Zero System
function cm(k){var a=(cd(k)||{}).a||[];for(var i=0;i<a.length;i++){var m=/count (\d+)'s and (\d+)'s as \[Crit\]/i.exec(a[i].e||"");if(m)return{min:Math.min(+m[1],+m[2]),n:a[i].n}}return{min:9}}
// "set dice to [Crit]" response abilities on the attacker (Newtype Reflexes, Permet Burst)
function setc(k){var a=(cd(k)||{}).a||[];for(var i=0;i<a.length;i++){var m=/sets? (\d+) (?:of those dice|dice|die) to (?:a )?\[Crit\]/i.exec(a[i].e||"");if(m)return{n:a[i].n,k:+m[1]}}return null}
// every unit ability and tactics card that changes the dice: crit range, set dice to Crit, re-roll misses, Accuracy, Strength
var CAT=null;
function model(k){var u=cd(k);if(!u)return"";var m=/ ((?:[A-Z]{2,}|RX)[\-0-9A-Z\/]*)$/.exec(u.name);return m?m[1]:""}
function label(k){var u=cd(k);if(!u)return k;if(k==="GAR")return"Garrison";var m=model(k);return short(k)+(/ \(EW\)/.test(u.name)?" (EW)":"")+(m?" » "+m:"")+" » "+k+" » "+(u.set||k.split("-")[0])}
function fxOf(e){e=String(e||"");var f={},m;
 if((m=/count (\d+)'s and (\d+)'s as \[Crit\]/i.exec(e)))f.cm=Math.min(+m[1],+m[2]);
 if((m=/sets? (\d+) (?:of those dice|dice|die) to (?:a )?\[Crit\]/i.exec(e)))f.sc=+m[1];
 if((m=/re-?roll (?:up to (\d+)|any number of) misses/i.exec(e)))f.rm=m[1]?+m[1]:99;
 if((m=/\[Accuracy ([+-]\d+)\]/i.exec(e)))f.acc=+m[1];
 if((m=/\[Strength \+(\d+)\]/i.exec(e)))f.str=+m[1];
 if(f.str&&/for each|an additional \[Strength/i.test(e))f.per=1;
 return f.cm||f.sc||f.rm||f.acc||f.str?f:null}
function cat(){if(CAT)return CAT;CAT=[];if(!window.CD)return CAT;
 Object.keys(CD).forEach(function(k){var c=CD[k];
  (c.a||[]).forEach(function(a,i){var f=fxOf(a.e);if(f)CAT.push({id:k+":"+i,n:a.n,k:k,e:a.e,u:1,f:f})});
  if(/-T\d/.test(k)&&c.e){var f=fxOf(c.e);if(f)CAT.push({id:k,n:c.name,k:k,e:c.e,u:0,f:f})}});
 CAT.sort(function(a,b){return a.n.localeCompare(b.n)});return CAT}
function ab(id){var L=cat();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function abSrc(x){return x.u?label(x.k):"Tactics card » "+x.k+" » "+((cd(x.k)||{}).set||x.k.split("-")[0])}
function abWhat(x,n){var f=x.f,o=[];n=n||1;
 if(f.cm)o.push("crit on "+f.cm+"–10");if(f.sc)o.push("after the roll: set "+f.sc+(f.sc===1?" die":" dice")+" to Crit");
 if(f.rm)o.push("after the roll: re-roll "+(f.rm>=99?"any number of":"up to "+f.rm)+" misses");
 if(f.acc)o.push("Accuracy "+(f.acc>0?"+":"")+f.acc);if(f.str)o.push("Strength +"+f.str*n+" ("+f.str*n+" more "+(f.str*n===1?"die":"dice")+")");
 var t=o.join(" · ");return t.charAt(0).toUpperCase()+t.slice(1)}
// what the chosen abilities add up to
function mods(list){var m={cm:9,acc:0,str:0,post:[],tags:[]};(list||[]).forEach(function(c){var x=ab(c.id);if(!x)return;var f=x.f,n=f.per?c.x||1:1;
  if(f.cm)m.cm=Math.min(m.cm,f.cm);if(f.acc)m.acc+=f.acc;if(f.str)m.str+=f.str*n;
  if(f.sc)m.post.push({id:x.id,n:x.n,t:"sc",k:f.sc});if(f.rm)m.post.push({id:x.id+"#rm",n:x.n,t:"rm",k:f.rm});
  m.tags.push(x.n+": "+abWhat(x,n).replace(/ \(\d+ more dic?e\)/,""))});return m}
function abPick(w,list,own){var L=cat(),inG=w==="a"&&G&&!A.allc?gameKeys():null,G2=[["Crit range",function(f){return f.cm}],["Set dice to Crit (after the roll)",function(f){return f.sc}],["Re-roll misses (after the roll)",function(f){return f.rm}],["Accuracy",function(f){return f.acc}],["Strength (more dice)",function(f){return f.str}]],seen={},have={};
 list.forEach(function(c){have[c.id]=1});if(inG)L=L.filter(function(x){return inG[x.k]});
 var opt=function(x){seen[x.id]=1;return '<option value="'+esc(x.id)+'"'+(have[x.id]?" disabled":"")+'>'+esc(x.n+": "+abSrc(x))+'</option>'};
 var h='<select class="dksel dkabs" data-dk="'+w+'ab+" aria-label="Add an ability or tactics card"><option value="">+ Add an ability or tactics card…</option>';
 if(own){var mine=L.filter(function(x){return x.k===own});if(mine.length)h+='<optgroup label="'+esc(short(own))+'\'s abilities">'+mine.map(opt).join("")+'</optgroup>'}
 G2.forEach(function(g){var xs=L.filter(function(x){return !seen[x.id]&&g[1](x.f)});if(xs.length)h+='<optgroup label="'+g[0]+'">'+xs.map(opt).join("")+'</optgroup>'});
 return h+'</select>'}
function abList(w,list){return list.map(function(c){var x=ab(c.id);if(!x)return"";var n=c.x||1;
 return '<div class="dkab"><div><b>'+esc(x.n)+'</b><small>'+esc(abSrc(x))+'</small><small class="dksy">'+esc(abWhat(x,n))+'</small></div>'+
  (x.f.per?'<div class="dkms"><button type="button" class="dkrb" data-dk="abm" data-w="'+w+'" data-v="'+esc(c.id)+'" data-d="-1" aria-label="Fewer">−</button><output>×'+n+'</output><button type="button" class="dkrb p" data-dk="abm" data-w="'+w+'" data-v="'+esc(c.id)+'" data-d="1" aria-label="More">+</button></div>':'')+
  '<button type="button" class="dkabx" data-dk="abx" data-w="'+w+'" data-v="'+esc(c.id)+'" aria-label="Remove '+esc(x.n)+'">×</button></div>'}).join("")}
// in a game: only the attacker's squad's units and the tactics cards in both decks (the defender may play one too, e.g. Interference)
function gameKeys(){var o={},n=0;G[A.side].u.forEach(function(k){o[k]=1});["red","blue"].forEach(function(c){G[c].t.forEach(function(k){o[k]=1;n++})});
 if(!n)cat().forEach(function(x){if(!x.u)o[x.k]=1});return o}
function abCard(w,list,own,title){var g=w==="a"&&G,nt=g&&G.red.t.length+G.blue.t.length;
 return '<div class="dkc"><p class="dkl">'+title+'</p>'+abList(w,list)+abPick(w,list,own)+
 '<p class="dknote">'+(g&&!A.allc?(nt?'Showing the abilities of the attacker\'s squad and the tactics cards in both players\' decks (the defender can play one too). ':'Showing the abilities of the attacker\'s squad. No tactics cards are entered on Log game yet, so all tactics cards are listed. ')+'<button type="button" class="dklnk" data-dk="allc">Show every card</button> ':g?'Showing every card. <button type="button" class="dklnk" data-dk="allc">Only this game\'s cards</button> ':'')+
 'Add the unit abilities and tactics cards used on this roll. Ones that change the dice after the roll become buttons on the result.</p></div>'}
var CM=9;
function cls(v,acc){if(v===1)return"one";if(v>=CM)return"crit";if(v+acc>=4)return"hit";return""}
function hitK(k){return k==="hit"||k==="crit"}

// ---------- the game in progress ----------
// read the Log game form when it is on screen, otherwise the kept draft (hand.js, ga-hand)
function vals(){var f=document.getElementById("gf"),v={};
 if(f){[].forEach.call(f.elements,function(e){if(e.name)v[e.name]=e.type==="checkbox"?e.checked:e.value});
  ["red","blue"].forEach(function(c){if(typeof poolReg==="function"&&poolReg(c))v["_pool"+c]=poolPick(c,"u")})}
 else{try{var d=JSON.parse(localStorage.getItem("ga-hand")||"null");if(!d||!d.f)return null;d.f.forEach(function(e){v[e[0]]=e[1]})}catch(e){return null}}
 return v}
function game(){var v=vals();if(!v)return null;var g={s:String(v.s||"")};
 ["red","blue"].forEach(function(c){var L=v["_pool"+c]||[];if(!L.length)for(var i=0;i<5;i++)if(v[c+"u"+i])L.push(v[c+"u"+i]);if(v[c+"cr0"])L.push(v[c+"cr0"]);
  var nm=(v[c+"p"]==="__new"?String(v[c+"pn"]||""):String(v[c+"p"]||"")).trim();
  var T=[];for(var j=0;j<9;j++)if(v[c+"t"+j]&&window.UI)T.push(UI.key(v[c+"t"+j]));
  g[c]={p:nm||(c==="red"?"Red":"Blue"),u:L.map(function(n){return window.UI?UI.key(n):""}).filter(armed),t:T.filter(Boolean)}});
 return g.red.u.length&&g.blue.u.length?g:null}
var G=null;
function opp(c){return c==="red"?"blue":"red"}
function setup(){G=MODE==="ovl"?game():null;var sig=G?JSON.stringify([G.red.u,G.blue.u]):"";
 if(sig!==A.gsig||!armed(A.att)){A.gsig=sig;A.hp=null;if(G){A.side="red";A.att=G.red.u[0];A.tgt=G.blue.u[0]}else{var L=allUnits();A.att=A.att&&armed(A.att)?A.att:L[0];A.tgt=A.tgt&&(armed(A.tgt)||A.tgt==="GAR")?A.tgt:L[1]}A.w=0}
 if(G&&!A.sk)A.sk=G.s}
// terrain on the scenario's map: "w" water, "d" debris fields, "m" Minovsky Particles. No scenario: all of them.
function scn(){var n=A.sk;return typeof scnBy==="function"&&n?scnBy(n):null}
function ter(){if(A.all)return"wdm";var z=scn();return z&&typeof z.ter==="string"?z.ter:"wdm"}

// ---------- attack maths ----------
function W(){var u=cd(A.att);return u&&u.w[A.w]||u&&u.w[0]}
function hp0(){var t=cd(A.tgt);return A.hp!=null?A.hp:t.hp}
function auto(){var w=W(),t=cd(A.tgt),e=w.e||"",m={str:0,acc:0,tags:[],noSh:false};var z=cm(A.att);CM=z.min;
 if(z.n)m.tags.push(z.n+": crit on "+z.min+"–10");
 if(/\[Accuracy \+(\d)\]/.test(e)){var x=+/\[Accuracy \+(\d)\]/.exec(e)[1];m.acc+=x;m.tags.push("Weapon: Accuracy +"+x)}
 var s=/\[Strength \+(\d)\] when targeting Carriers/i.exec(e);if(s&&t.tr.indexOf("Carrier")>=0){m.str+=+s[1];m.tags.push("Strength +"+s[1]+" vs Carrier")}
 s=/\[Strength \+(\d)\] while targeting enemies worth (\d+) or more VP/i.exec(e);if(s&&t.vp>=+s[2]){m.str+=+s[1];m.tags.push("Strength +"+s[1]+" (target worth "+t.vp+" VP)")}
 if(/Deactivate all \[Shield\] Upgrades on the target/i.test(e)){m.noSh=true;m.tags.push("Target's Shields are switched off")}
 return m}
function adj(){return W().s[1]===1||A.adj}
function on(k,i){return ter().indexOf(k)>=0&&A.ter[k][i]?1:0}
function tot(){var w=W(),m=auto(),x=mods(A.ab);CM=Math.min(CM,x.cm);var mp=(on("m",0)||on("m",1))&&!adj()?-2:0;
 return{dice:Math.max(0,w.s[2]+A.str+A.xs+m.str+x.str),acc:A.elev-on("w",0)-on("w",1)-on("d",0)-on("d",1)+mp+A.xa+m.acc+x.acc,m:m,mp:mp,x:x}}
function need(acc){var n=4-acc;if(n>=CM)return CM+"+ (crits only)";return Math.max(2,n)+"+"}
// what a piece of card text does, sorted by who it happens to
function sorts(t){var s=String(t||"").replace(/^\s*\[(Before Attack Roll|After Attack Roll|After Combat Damage)\]\s*/i,"");
 if(/\b(Disarm|Slow|Fracture)\]? the targets?/i.test(s)||/\b(Push|Pull) \d/i.test(s)||/on the target|the target'?s?\b/i.test(s))return"t";
 if(/^(Gain|This unit Moves|Move \d)|Upgrade on this unit|this unit/i.test(s))return"a";
 if(/Repeat this attack|additional (Dash|attack)|make an attack|Moves 2 towards the target, then may make an attack/i.test(s))return"x";
 return"o"}
function clean(t){return String(t||"").replace(/\[(Before Attack Roll|After Attack Roll|After Combat Damage)\]\s*/gi,"").replace(/\[|\]/g,"").trim()}
// card text with its [Keywords] drawn as the card symbols (Card workshop icons); timing tags dropped
function sym(t){var s=String(t||"").replace(/\[(Before Attack Roll|After Attack Roll|After Combat Damage)\]\s*/gi,"").trim();return window.CW&&CW.tx?CW.tx(s).replace(/<span class="([^"]*) io" title="([^"]+)">(<svg[\s\S]*?<\/svg>)<\/span>/g,'<span class="$1">$3$2</span>'):esc(s.replace(/\[|\]/g,""))} // icon-only symbols get their name too
function timing(t){var m=/\[(Before Attack Roll|After Attack Roll|After Combat Damage)\]/i.exec(t||"");return m?m[1].replace(/\b\w/g,function(c){return c.toLowerCase()}).replace(/^./,function(c){return c.toUpperCase()}):""}
function critFx(w,crits,dis){var c=w.c||"",bonus=0,extra=0,num=false,m;
 if((m=/\[Damage \+1\] for each \[Crit\] rolled \(max\. ?\+(\d)\)/i.exec(c))){bonus=Math.min(crits,+m[1]);num=true}
 else if((m=/^\s*\[Damage \+(\d)\]\.?\s*$/i.exec(c))){bonus=+m[1];num=true}
 else if(/Roll (\d) addi?tional dice/i.test(c)){extra=+/Roll (\d)/i.exec(c)[1];num=true}
 if(!crits||dis){bonus=0;extra=0}
 return{bonus:bonus,extra:extra,num:num,txt:clean(c)}}

// ---------- drawing ----------
function seg(k,opts,v){return '<div class="dkseg" role="group">'+opts.map(function(o){return '<button type="button" data-dk="'+k+'" data-v="'+o[0]+'" aria-pressed="'+(String(v)===String(o[0]))+'">'+o[1]+(o[2]?'<small>'+o[2]+'</small>':'')+'</button>'}).join("")+'</div>'}
function step(k,v,name,sub,sign){return '<div class="dkrow"><div><b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><div class="dkms"><button type="button" class="dkrb" data-dk="m" data-k="'+k+'" data-d="-1" aria-label="'+esc(name)+' minus 1">−</button><output>'+(sign&&v>0?"+"+v:v<0?"−"+-v:v)+'</output><button type="button" class="dkrb p" data-dk="m" data-k="'+k+'" data-d="1" aria-label="'+esc(name)+' plus 1">+</button></div></div>'}
function sw(k,v,name,sub,dis){return '<div class="dkrow"><div><b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><button type="button" class="dksw" role="switch" data-dk="sw" data-k="'+k+'" aria-checked="'+!!v+'" aria-label="'+esc(name)+'"'+(dis?" disabled":"")+'></button></div>'}
function QM(){var m=mods(Q.ab);CM=m.cm;m.mark=Q.hits||Q.ab.length>0;m.n=Math.max(1,Q.n+m.str);m.cards=m.acc;m.acc+=Q.acc;return m}
function quick(){var qm=QM();
 return '<div class="dkc"><p class="dkl">Number of dice <span>D10</span></p><div class="dkstep"><button type="button" class="dkrb" data-dk="qn" data-d="-1" aria-label="One less die">−</button><output class="dkbig">'+Q.n+'</output><button type="button" class="dkrb p" data-dk="qn" data-d="1" aria-label="One more die">+</button></div>'+
  '<div class="dkqc">'+[3,4,5,6,7,8,10,13].map(function(v){return '<button type="button" data-dk="qv" data-v="'+v+'" aria-pressed="'+(v===Q.n)+'">'+v+'</button>'}).join("")+'</div>'+(qm.mark?'<div class="dkqa">'+step("qacc",Q.acc,"Accuracy modifier","Hit on "+need(qm.acc)+(qm.cards?" with your cards ("+(qm.cards>0?"+":"−")+Math.abs(qm.cards)+")":""),1)+'</div>':'')+'</div>'+
  '<div class="dktray" id="dkqt" aria-live="polite">'+(Q.res.length?dice(Q.res,qm.acc,qm.mark):'<p class="mute">Tap Roll to roll '+qm.n+' dice</p>')+'</div>'+
  '<div class="dkc" id="dkqs"'+(Q.res.length?'':' hidden')+'>'+(Q.res.length?qsum():'')+'</div>'+
  '<div class="dkc">'+sw("hits",Q.hits,"Count hits and crits","Hit on "+need(qm.acc)+", crit on "+CM+"–10, 1 always misses")+'</div>'+abCard("q",Q.ab,"","Abilities and tactics cards")+
  (Q.hist.length?'<div class="dkc dkh"><p class="dkl">Earlier rolls</p>'+Q.hist.slice(0,4).map(function(x){return '<div><span>'+x.r.length+' dice · '+x.r.slice().sort(function(a,b){return b-a}).join(" ")+'</span></div>'}).join("")+'</div>':'')}
function dice(vs,acc,mark){return vs.map(function(v){var k=mark?cls(v,acc):"";return '<button type="button" class="dkd '+k+'" data-dk="rr" aria-label="Die '+v+(k&&k!=="one"?", "+k:"")+'. Tap to re-roll">'+DIE+'<span>'+v+'</span></button>'}).join("")}
function qsum(){var qm=QM(),A0=qm.acc,r=Q.res,c=[0,0,0,0,0,0,0,0,0,0,0];r.forEach(function(v){c[v]++});
 var h=r.filter(function(v){return hitK(cls(v,A0))}).length,cr=r.filter(function(v){return cls(v,A0)==="crit"}).length,t=r.reduce(function(a,b){return a+b},0);
 return (qm.mark?'<div class="dksum"><div><b>'+h+'</b><small>hits ('+need(A0)+')</small></div><div class="c"><b>'+cr+'</b><small>crits ('+CM+'–10)</small></div><div><b>'+(r.length-h)+'</b><small>misses</small></div></div>':
  '<div class="dksum"><div><b>'+r.length+'</b><small>dice</small></div><div><b>'+t+'</b><small>total</small></div><div><b>'+Math.max.apply(null,r)+'</b><small>highest</small></div></div>')+
  '<div class="dkfaces">'+[1,2,3,4,5,6,7,8,9,10].map(function(f){return '<div><i>'+c[f]+'</i>'+f+'</div>'}).join("")+'</div>'+postBtns("q",qm.post,Q.used,r,A0)+'<p class="dkhint">Tap a die to re-roll just that one</p>'}
// buttons for after-roll abilities (set dice to Crit, re-roll misses), each used once per roll; while one is in use, a bar says what to tap
function postBtns(w,post,used,vs,acc){if(PICK&&PICK.w===w)return '<div id="dkpkw'+w+'">'+pickHtml()+'</div>';
 return '<div id="dkpkw'+w+'">'+post.filter(function(p){return !used[p.id]&&vs.some(function(v){var c=cls(v,acc);return p.t==="sc"?c!=="crit":!hitK(c)})}).map(function(p){
  return '<button type="button" class="go wide dkset" data-dk="use" data-w="'+w+'" data-v="'+esc(p.id)+'">Use '+esc(p.n)+': '+(p.t==="sc"?'set '+p.k+(p.k===1?" die":" dice")+' to Crit':'re-roll '+(p.k>=99?'any misses':'up to '+p.k+(p.k===1?" miss":" misses")))+'</button>'}).join("")+'</div>'}
function pickHtml(){var p=PICK;return '<div class="dkpkb" role="status"><b>'+esc(p.n)+': '+(p.t==="sc"?'tap '+p.left+(p.left===1?" die":" dice")+' to set to Crit':p.any?'tap each miss to re-roll it':'tap up to '+p.left+(p.left===1?" miss":" misses")+' to re-roll')+'</b><small>'+(p.t==="sc"?'Tap the dice above. Dice that are already crits can\'t be picked.':'Tap the misses above. Hits and crits can\'t be picked.')+'</small><button type="button" class="sm" data-dk="pkx">'+(p.done?"Done":"Cancel")+'</button></div>'}
function tile(k,dk,sel,c){var u=cd(k),im=k==="GAR"?'<span class="dkgi" aria-hidden="true">⬡</span>':'<img alt="" loading="lazy" src="img/'+esc(k)+'.jpg">';
 return '<button type="button" class="dku '+(c||"")+'" data-dk="'+dk+'" data-v="'+esc(k)+'" aria-pressed="'+sel+'">'+im+'<span><b>'+esc(short(k))+'</b><small>'+(k==="GAR"?"1 HP · 2 VP":esc(u.tr.join(" · ")))+'</small></span><span class="dkhp">'+u.hp+' HP · '+u.vp+' VP</span></button>'}
function wbtn(w,i,sel){return '<button type="button" class="dkw2" data-dk="w" data-v="'+i+'" aria-pressed="'+sel+'"><b>'+esc(w.n)+'</b><span class="dkst"><span class="s">Strength '+w.s[2]+'</span><span>Range '+(w.s[1]==="SP"?"Special":w.s[1])+'</span><span>TL '+w.s[0]+'</span>'+((w.tags||[]).indexOf("AOE")>=0?'<span>AoE</span>':'')+'</span>'+(w.e?'<small>'+sym(w.e)+'</small>':'')+'<small><em>Crit:</em> '+sym(w.c)+'</small></button>'}
function sel(dk,v,L,extra){return '<select class="dksel" data-dk="'+dk+'">'+L.map(function(k){return '<option value="'+esc(k)+'"'+(k===v?" selected":"")+'>'+esc(label(k))+'</option>'}).join("")+(extra||"")+'</select>'}
function terr(){var t=ter(),z=scn(),r1=W().s[1]===1,rows=[["w","Water","−1 for each one in it"],["d","Debris field","−1 for each one in it"],["m","Minovsky Particles","−2 if either is in it, not vs adjacent"]].filter(function(r){return t.indexOf(r[0])>=0});
 var L=(window.SCN||[]).concat(window.SM?SM.all():[]).map(function(x){return x.n}).sort(function(a,b){return a.localeCompare(b)});
 var h=G&&G.s?'<p class="dknote">Scenario: <b>'+esc(G.s)+'</b> (from your game). Only its map\'s terrain is shown.</p>':'<div class="dkrow"><div><b>Scenario</b><small>Only its map\'s terrain is shown</small></div><select class="dksel" data-dk="sk"><option value="">No scenario / custom map</option>'+L.map(function(n){return '<option'+(n===A.sk?" selected":"")+'>'+esc(n)+'</option>'}).join("")+'</select></div>';
 if(!rows.length)return h+'<p class="dknote">'+esc(z?z.n:"This scenario")+' has no water, debris fields or Minovsky Particles, so terrain doesn\'t change this attack. <button type="button" class="dklnk" data-dk="allt">Show terrain anyway</button></p>';
 h+='<p class="dknote">Tap who is standing in each kind of terrain.</p>'+rows.map(function(r){return '<div class="dkter"><div><b>'+r[1]+'</b><small>'+r[2]+'</small></div><div class="dktb">'+[0,1].map(function(i){var o=!!A.ter[r[0]][i],n=i?"Target":"Attacker";return '<button type="button" data-dk="ter" data-k="'+r[0]+'" data-v="'+i+'" aria-pressed="'+o+'">'+(o?"✓ "+n+" in it":n+" not in it")+'</button>'}).join("")+'</div></div>'}).join("");
 if(t.indexOf("m")>=0){h+=sw("adj",adj(),"Target is adjacent",r1?"Range 1 weapon: always adjacent":"Minovsky Particles don't count against an adjacent target",r1);
  if(on("m",0)||on("m",1))h+='<p class="dknote">'+(adj()?"Minovsky Particles: no penalty against an adjacent target.":"Minovsky Particles: −2 Accuracy (never −4, even if both are in them).")+'</p>'}
 return h}
function atk(){setup();var u=cd(A.att),T=tot(),o=opp(A.side),h="";
 if(G)h+='<p class="dkgame">Using the squads from your game in progress'+(G.s?' · '+esc(G.s):'')+'</p>';
 h+='<div class="dkc"><p class="dkl">1 · Attacker</p>';
 if(G)h+=seg("side",[["red",esc(G.red.p)+" (Red)"],["blue",esc(G.blue.p)+" (Blue)"]],A.side).replace('data-v="red"','data-v="red" class="r"').replace('data-v="blue"','data-v="blue" class="b"')+'<div class="dkus">'+G[A.side].u.map(function(k){return tile(k,"att",k===A.att,A.side==="red"?"r":"b")}).join("")+'</div>';
 else h+='<p class="dknote">No game in progress, so pick any units. Start a game on Log game to use your squads.</p><label class="dklab">Attacker'+sel("atts",A.att,allUnits())+'</label>';
 h+='</div><div class="dkc"><p class="dkl">2 · Weapon</p><div class="dkws dksy">'+u.w.map(function(w,i){return wbtn(w,i,i===A.w)}).join("")+'</div></div>';
 h+='<div class="dkc"><p class="dkl">3 · Target'+(G?' <span>'+esc(G[o].p)+'\'s units</span>':'')+'</p>';
 if(G)h+='<div class="dkus">'+G[o].u.concat(["GAR"]).map(function(k){return tile(k,"tgt",k===A.tgt,o==="red"?"r":"b")}).join("")+'</div>';
 else h+='<label class="dklab">Target'+sel("tgts",A.tgt,allUnits(),'<option value="GAR"'+(A.tgt==="GAR"?" selected":"")+'>Garrison</option>')+'</label>';
 h+='</div><div class="dkc"><p class="dkl">4 · Dice (Strength)</p>'+step("str",A.str,"Strength Upgrades","Tokens on "+esc(short(A.att)))+step("xs",A.xs,"Other Strength","Tactics cards, abilities, scenario",1)+
  (T.m.tags.length?'<div class="dkauto">'+T.m.tags.map(function(t){return '<span>✓ '+esc(t)+'</span>'}).join("")+'</div>':'')+
  (/may spend|\[Before Attack Roll\].*Strength/i.test(W().e||"")?'<p class="dknote dksy">'+sym(W().e)+' Add it with Other Strength.</p>':'')+'</div>';
 h+='<div class="dkc"><p class="dkl">5 · Accuracy</p>'+seg("elev",[[-1,"Target higher","−1 Accuracy"],[0,"Same level","±0"],[1,"Target lower","+1 Accuracy"]],A.elev)+terr()+step("xa",A.xa,"Other Accuracy","Cards, abilities",1)+
  '<div class="dkneed" aria-hidden="true">'+[1,2,3,4,5,6,7,8,9,10].map(function(f){var k=cls(f,T.acc);return '<i class="'+(k==="crit"?"c":k==="hit"?"h":"")+'">'+f+'</i>'}).join("")+'</div><p class="dknote">Dark = hit, gold = crit. You need <b>'+need(T.acc)+'</b> to hit'+(T.acc?' (Accuracy '+(T.acc>0?"+":"")+T.acc+')':'')+'.</p></div>';
 h+=abCard("a",A.ab,A.att,"6 · Abilities and tactics cards");
 h+='<div class="dkc"><p class="dkl">7 · Target defences and status</p>'+step("red",A.red,"Damage reduction","Cards and abilities that reduce damage (before Fracture and Shields)")+
  (T.m.noSh?'<p class="dknote">This weapon switches off the target\'s Shield Upgrades.</p>':step("sh",A.sh,"Active Shields","Face-up Shield Upgrades on the target"))+
  sw("fra",A.fra,"Target is Fractured","+3 damage if the attack deals 3 or more")+sw("dis",A.dis,"Attacker is Disarmed","Re-roll every hit once, no crit effect")+
  step("hp",hp0(),"Target HP before this attack","Starts at "+cd(A.tgt).hp+". Only used to show if it's defeated")+'</div>';
 return h}
function body(){return '<div class="dktabs" role="tablist">'+[["quick","Quick roll"],["atk","Attack roll"]].map(function(x){return '<button type="button" role="tab" data-dk="tab" data-v="'+x[0]+'" aria-selected="'+(TAB===x[0])+'">'+x[1]+'</button>'}).join("")+'</div><div id="dkb">'+(TAB==="quick"?quick():atk())+'</div>'}
function bar(){if(TAB==="quick"){var qm=QM();return '<p>'+qm.n+' × D10'+(qm.str?' ('+Q.n+' + '+qm.str+' from abilities)':'')+(Q.ab.length||qm.mark&&Q.acc?' · hit on '+need(qm.acc)+' · crit on '+CM+'–10':'')+'</p><button type="button" class="go wide dkgo" data-dk="roll">'+ICO+'Roll '+qm.n+(qm.n===1?" die":" dice")+'</button>'}
 var T=tot();return '<p><b>'+T.dice+(T.dice===1?" die":" dice")+'</b> · hit on '+need(T.acc)+' · crit on '+CM+'–10</p><button type="button" class="go wide dkgo" data-dk="roll"'+(T.dice?"":" disabled")+'>'+ICO+'Roll attack</button>'}
function page(){MODE="page";A=AP;setup();return '<h2>Dice</h2><div class="dkw">'+body()+'<div class="dkbar" id="dkbar">'+bar()+'</div></div>'}
function draw(){var y=HOST?HOST.scrollTop:window.scrollY;
 if(MODE==="ovl"&&HOST){$("#dko .dkw").innerHTML=body();$("#dko .pkf").innerHTML=bar();HOST.scrollTop=y}
 else if(MODE==="page"&&$("#app .dkw")){$("#app .dkw").innerHTML=body()+'<div class="dkbar" id="dkbar">'+bar()+'</div>';window.scrollTo(0,y)}
 sv()}
function after(){}
// the overlay over Log game / the score tracker
function open(){MODE="ovl";A=fresh();setup();var d=document.getElementById("dko");if(!d){d=document.createElement("div");d.id="dko";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Dice");document.body.appendChild(d)}
 d.innerHTML='<div class="pkh"><button type="button" class="ib" data-dk="close" aria-label="Back to the game">'+(window.UI?UI.ic("back"):"‹")+'</button><div><b>Dice</b><span>'+esc(G?(G.red.p+" v "+G.blue.p+(G.s?" · "+G.s:"")):"No game in progress")+'</span></div></div><div class="dkscroll"><div class="dkw"></div></div><div class="pkf"></div>';
 HOST=$("#dko .dkscroll");try{history.pushState({pk:1,dk:1},"")}catch(e){}draw()}
function close(){var d=document.getElementById("dko");if(d)d.remove();var r=document.getElementById("dkr");if(r)r.remove();HOST=null;MODE=tab==="dice"?"page":"";A=AP}

// ---------- rolling ----------
function spin(b,v,t,acc,mark,done){var sp=b.querySelector("span");b.className="dkd roll";b.style.setProperty("--t",t+"ms");b.style.setProperty("--x",(Math.random()*160-80)+"px");
 var land=function(){b.classList.remove("roll");sp.textContent=v;var k=mark?cls(v,acc):"";if(k)b.classList.add(k);b.classList.add("land");b.setAttribute("aria-label","Die "+v+(k&&k!=="one"?", "+k:"")+". Tap to re-roll");if(k==="crit")vib([15,30,15]);if(done)done()};
 if(RM||!t){land();return}
 var iv=setInterval(function(){sp.textContent=1+Math.floor(Math.random()*10)},55);setTimeout(function(){clearInterval(iv);land()},t)}
function roll(tray,vs,acc,mark,done){tray.innerHTML=vs.map(function(){return '<button type="button" class="dkd roll" data-dk="rr">'+DIE+'<span>'+(1+Math.floor(Math.random()*10))+'</span></button>'}).join("");
 var els=[].slice.call(tray.children);els.forEach(function(b,i){spin(b,vs[i],RM?0:520+i*70+Math.random()*120,acc,mark)});vib(12);
 setTimeout(function(){if(done)done(els)},RM?0:640+vs.length*70+120)}
function rollQuick(){var qm=QM();PICK=null;Q.used={};if(Q.res.length){Q.hist.unshift({r:Q.res.slice()});Q.hist.length=Math.min(Q.hist.length,8)}
 Q.res=[];for(var i=0;i<qm.n;i++)Q.res.push(d10());var s=$("#dkqs");if(s)s.hidden=true;
 roll($("#dkqt"),Q.res,qm.acc,qm.mark,function(){var s=$("#dkqs");if(s){s.innerHTML=qsum();s.hidden=false}})}
// attack: one result sheet; vs holds the dice, R the result state
var RS=null;
function rollAtk(){setup();var T=tot(),w=W(),vs=[];for(var i=0;i<T.dice;i++)vs.push(d10());
 RS={T:T,w:w,vs:vs,att:A.att,tgt:A.tgt,side:A.side,extra:0,dz:false,used:{}};PICK=null;
 var o=document.getElementById("dkr");if(o)o.remove();o=document.createElement("div");o.id="dkr";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Attack result");
 var ca=A.side==="red"?"cr":"cb",ct=A.side==="red"?"cb":"cr";
 o.innerHTML='<div class="dkrp dksy"><div class="dkgrab"></div><p class="dkvs"><b class="'+(G?ca:"")+'">'+esc(short(A.att))+'</b> <span>'+esc(w.n)+' →</span> <b class="'+(G?ct:"")+'">'+esc(short(A.tgt))+'</b></p><div class="dktray" id="dkat" aria-live="polite"></div><p class="dkhint" id="dkah">'+T.dice+' dice · hit on '+need(T.acc)+'</p><div id="dkres"></div></div>';
 document.body.appendChild(o);if(!(history.state&&history.state.dk===2))try{history.pushState({pk:1,dk:2},"")}catch(e){}
 roll($("#dkat"),vs,T.acc,true,function(){phase2()})}
function phase2(){var T=RS.T,vs=RS.vs,els=[].slice.call($("#dkat").children);
 if(A.dis&&!RS.dz){RS.dz=true;var idx=[];vs.forEach(function(v,i){if(hitK(cls(v,T.acc)))idx.push(i)});
  if(idx.length){$("#dkah").textContent="Disarmed: re-rolling "+idx.length+(idx.length===1?" hit":" hits");idx.forEach(function(i){vs[i]=d10();els[i].classList.add("rr");spin(els[i],vs[i],RM?0:520,T.acc,true)});setTimeout(phase2,RM?0:800);return}}
 var crits=vs.filter(function(v){return cls(v,T.acc)==="crit"}).length,fx=critFx(RS.w,crits,A.dis);
 if(fx.extra&&!RS.extra){RS.extra=fx.extra;$("#dkah").textContent="Crit: rolling "+fx.extra+" additional dice";var tray=$("#dkat");
  for(var i=0;i<fx.extra;i++){var v=d10();vs.push(v);var b=document.createElement("button");b.type="button";b.className="dkd rr";b.dataset.dk="rr";b.innerHTML=DIE+'<span>1</span>';tray.appendChild(b);spin(b,v,RM?0:600+i*90,T.acc,true)}
  setTimeout(finish,RM?0:900);return}
 finish()}
function effects(w,crits,fx){var L={t:[],a:[],x:[],o:[]},add=function(t,src){if(!t)return;L[sorts(t)].push({t:clean(t),r:t,s:src})};
 // weapon effects that happen on every attack with it (timed text); conditional Strength/Accuracy text is used before the roll
 String(w.e||"").split(/(?<=\.)\s+(?=\[)/).forEach(function(p){if(/\[(After Attack Roll|After Combat Damage)\]/i.test(p)&&!/may|Deactivate all \[Shield\]/i.test(p))add(p,timing(p)+" · weapon");
  else if(/\[Before Attack Roll\]/i.test(p)&&!/may/i.test(p))add(p,"Before attack roll · weapon");
  else if(/also targets each enemy adjacent/i.test(p))L.o.push({t:clean(p),r:p,s:"Weapon"})});
 if(crits&&!A.dis&&!fx.num&&!(RS.tgt==="GAR"&&/\b(Disarm|Slow|Fracture)\]? the target/i.test(w.c)))add(w.c,"Crit effect"+(timing(w.c)?" · "+timing(w.c):""));
 return L}
// after-roll abilities on an attack: the attacker's own (Newtype Reflexes, Permet Burst) plus the ones added
function aPost(){var L=RS.T.x.post.slice(),sc=setc(RS.att),has=function(n){return L.some(function(p){return p.n===n||p.n.indexOf(n+" (")===0})};
 if(sc&&!has(sc.n))L.unshift({id:"own",n:sc.n,t:"sc",k:sc.k});
 // allies in the game whose abilities work when another allied unit attacks (Permet Burst, Inspiring Presence)
 if(G)G[RS.side].u.forEach(function(k,j){if(k===RS.att)return;((cd(k)||{}).a||[]).forEach(function(a,i){var f=fxOf(a.e);
  if(f&&(f.sc||f.rm)&&/another allied unit/i.test(a.e)&&!has(a.n))L.push({id:"ally"+j+":"+i,n:a.n+" ("+short(k)+")",t:f.sc?"sc":"rm",k:f.sc||f.rm})})});
 return L}
function finish(){var T=RS.T,vs=RS.vs,w=RS.w,t=cd(RS.tgt),a=cd(RS.att);
 var crits=vs.filter(function(v){return cls(v,T.acc)==="crit"}).length,hits=vs.filter(function(v){return hitK(cls(v,T.acc))}).length,fx=critFx(w,crits,A.dis);
 var rows=[['Hits <small>('+(hits-crits)+' + '+crits+(crits===1?" crit":" crits")+')</small>',"+"+hits,""]],dmg=hits;
 if(fx.bonus){rows.push(["Crit: "+sym(w.c),"+"+fx.bonus,""]);dmg+=fx.bonus}
 if(A.red){var r=Math.min(A.red,dmg);rows.push(["Damage reduction","−"+r,"n"]);dmg-=r}
 if(A.fra&&RS.tgt!=="GAR"){if(dmg>=3){rows.push([sym("[Fracture]")+" (3 or more damage)","+3",""]);dmg+=3}else rows.push([sym("[Fracture]")+" under 3 damage, no extra","+0","m"])}
 var shOn=!T.m.noSh&&A.sh;if(shOn){var s=Math.min(A.sh,dmg);rows.push(["Active "+sym("[Shield]")+" Upgrades ("+A.sh+")","−"+s,"n"]);dmg-=s}
 var h0=hp0(),h1=Math.max(0,h0-dmg),def=dmg>0&&h1===0,pc=function(x){return Math.round(x/t.hp*100)};
 var h='<div class="dkdmg"><div class="n">'+dmg+'</div><div class="t"><b>damage taken by '+esc(short(RS.tgt))+'</b><small>HP '+h0+' → '+h1+' of '+t.hp+'</small><div class="dkbar2"><i style="width:'+pc(h1)+'%"></i><u style="left:'+pc(h1)+'%;width:'+(pc(h0)-pc(h1))+'%"></u></div>'+(def?'<span class="dkdef">DEFEATED · '+t.vp+' VP</span>':'')+'</div></div>';
 h+='<div class="dkcalc">'+rows.map(function(r){return '<div class="'+r[2]+'"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join("")+'<div class="tot"><span>Damage taken</span><b>'+dmg+'</b></div></div>';
 var E=effects(w,crits,fx),blk=function(k,title){return E[k].length?'<div class="dkfx"><p>'+title+'</p>'+E[k].map(function(e){return '<div><b>'+sym(e.r)+'</b><small>'+esc(e.s)+'</small></div>'}).join("")+'</div>':''};
 var fxh=blk("t","To "+short(RS.tgt)+" (target)")+blk("a","To "+short(RS.att)+" (attacker)")+blk("x","Extra attacks and actions")+blk("o","Other effects");
 if(!fxh)fxh='<div class="dkfx none"><p>Other effects</p><div><b>None</b><small>'+(A.dis&&crits?"Crit rolled, but the Disarmed attacker can't trigger the crit effect":crits&&!fx.num?"Crit effect ("+sym(w.c)+") doesn't affect Garrisons":crits?"Crit effect counted in the damage above":"No crit rolled · crit effect: "+sym(w.c))+'</small></div></div>';
 else if(A.dis&&crits)fxh+='<div class="dkfx none"><p>Crit effect</p><div><b>Not triggered</b><small>The attacker was Disarmed</small></div></div>';
 else if(!crits)fxh+='<div class="dkfx none"><p>Crit effect</p><div><b>No crit rolled</b><small>'+sym(w.c)+'</small></div></div>';
 h+='<div id="dkfxw">'+fxh+'</div>';
 $("#dkat").classList.remove("dkpk","dkpkm");h+=postBtns("a",aPost(),RS.used,vs,T.acc);
 h+='<div class="dkacts"><button type="button" class="go" data-dk="again">Roll again</button><button type="button" class="sm" data-dk="rclose">Change attack</button></div><p class="dkhint">Tap a die to re-roll it (for re-roll cards). Nothing here is saved to your game.</p>';
 $("#dkres").innerHTML=h;$("#dkah").textContent=vs.length+(vs.length===1?" die":" dice")+" · hit on "+need(T.acc)+" · "+hits+(hits===1?" hit":" hits")}

// ---------- taps ----------
document.addEventListener("click",function(e){var b=e.target.closest("[data-dk]");if(!b||b.tagName==="SELECT")return;var k=b.dataset.dk,v=b.dataset.v,n;
 if(k==="open"){e.preventDefault();return open()}
 if(k==="close")return history.state&&history.state.dk===1?history.back():close();
 if(k==="tab"){TAB=v;return draw()}
 if(k==="roll")return TAB==="quick"?rollQuick():rollAtk();
 if(k==="rr"&&PICK&&b.parentNode.id===(PICK.w==="q"?"dkqt":"dkat"))return pickTap(b);
 if(k==="rr"){var tr=b.parentNode,i=[].indexOf.call(tr.children,b),nv=d10();
  if(tr.id==="dkqt"){var qm=QM();Q.res[i]=nv;b.classList.add("rr");spin(b,nv,RM?0:480,qm.acc,qm.mark,function(){var s=$("#dkqs");if(s)s.innerHTML=qsum()})}
  else if(tr.id==="dkat"&&RS&&$("#dkres").innerHTML){RS.vs[i]=nv;b.classList.add("rr");spin(b,nv,RM?0:480,RS.T.acc,true,finish)}return}
 if(k==="use"){var w=b.dataset.w,L=w==="q"?QM().post:RS?aPost():[],p=L.filter(function(x){return x.id===v})[0];if(!p)return;
  PICK={w:w,id:p.id,n:p.n,t:p.t,left:p.k,any:p.k>=99,done:false};var tr=$(w==="q"?"#dkqt":"#dkat");tr.classList.add(p.t==="sc"?"dkpk":"dkpkm");pickBar();tr.scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"});return}
 if(k==="pkx"&&PICK)return endPick();
 if(k==="again")return rollAtk();
 if(k==="rclose")return shut();
 if(k==="qn"){Q.n=Math.max(1,Math.min(30,Q.n+(+b.dataset.d)));return draw()}
 if(k==="qv"){Q.n=+v;return draw()}
 if(k==="sw"){n=b.dataset.k;if(n==="hits"){Q.hits=!Q.hits}else A[n]=!A[n];return draw()}
 if(k==="abx"){var Lx=b.dataset.w==="q"?Q.ab:A.ab;for(var j=0;j<Lx.length;j++)if(Lx[j].id===v)Lx.splice(j,1);return draw()}
 if(k==="abm"){var Lm=b.dataset.w==="q"?Q.ab:A.ab;Lm.forEach(function(c){if(c.id===v)c.x=Math.max(1,Math.min(6,(c.x||1)+(+b.dataset.d)))});return draw()}
 if(k==="side"){A.side=v;A.att=G[v].u[0];A.w=0;A.tgt=G[opp(v)].u[0];A.hp=null;return draw()}
 if(k==="att"){A.att=v;A.w=0;return draw()}
 if(k==="w"){A.w=+v;return draw()}
 if(k==="tgt"){A.tgt=v;A.hp=null;return draw()}
 if(k==="elev"){A.elev=+v;return draw()}
 if(k==="ter"){n=b.dataset.k;A.ter[n][+v]=A.ter[n][+v]?0:1;return draw()}
 if(k==="allt"){A.all=true;return draw()}
 if(k==="allc"){A.allc=!A.allc;return draw()}
 if(k==="m"){n=b.dataset.k;var d=+b.dataset.d;if(n==="qacc")Q.acc=Math.max(-6,Math.min(6,Q.acc+d));else if(n==="hp")A.hp=Math.max(1,Math.min(cd(A.tgt).hp,hp0()+d));else A[n]=Math.max(n==="xa"||n==="xs"?-6:0,Math.min(20,A[n]+d));return draw()}
});
// using an after-roll ability: tap dice to set them to Crit, or misses to re-roll them
function pickBar(){var w=$("#dkpkw"+PICK.w);if(w)w.innerHTML=pickHtml()}
function pickTap(b){var p=PICK,q=p.w==="q",tr=b.parentNode,i=[].indexOf.call(tr.children,b),vs=q?Q.res:RS.vs,acc=q?QM().acc:RS.T.acc,c=cls(vs[i],acc);
 if(p.t==="sc"){if(c==="crit")return;vs[i]=10;b.className="dkd crit land rr";b.querySelector("span").textContent="10";b.setAttribute("aria-label","Die 10, crit");vib(15)}
 else{if(hitK(c))return;vs[i]=d10();b.classList.add("rr");spin(b,vs[i],RM?0:480,acc,true)}
 p.left--;p.done=true;if(p.left<=0)return setTimeout(endPick,p.t==="rm"&&!RM?560:0);pickBar()}
function endPick(){var p=PICK;if(!p)return;PICK=null;var q=p.w==="q",tr=$(q?"#dkqt":"#dkat");if(tr)tr.classList.remove("dkpk","dkpkm");
 if(p.done)(q?Q.used:RS.used)[p.id]=1;
 if(q){var s=$("#dkqs");if(s)s.innerHTML=qsum()}else if(RS)finish()}
function shut(){if(history.state&&history.state.dk===2)history.back();else{var r=document.getElementById("dkr");if(r)r.remove()}}
document.addEventListener("click",function(e){var r=document.getElementById("dkr");if(r&&e.target===r)shut()});
// the back button: close the result sheet, then the overlay (each pushed its own history entry)
window.addEventListener("popstate",function(){var s=history.state,r=document.getElementById("dkr");if(r&&!(s&&s.dk===2))r.remove();if(document.getElementById("dko")&&!(s&&s.dk))close()});
document.addEventListener("change",function(e){var s=e.target;if(!s.dataset||!s.dataset.dk)return;var k=s.dataset.dk;
 if(k==="qab+"||k==="aab+"){var Ls=k==="qab+"?Q.ab:A.ab;if(s.value&&!Ls.some(function(c){return c.id===s.value}))Ls.push({id:s.value,x:1})}
 else if(k==="atts"){A.att=s.value;A.w=0}else if(k==="tgts"){A.tgt=s.value;A.hp=null}else if(k==="sk"){A.sk=s.value;A.all=false}else return;draw()});
// shake the phone to roll (Dice page or overlay, results sheet closed)
var lastS=0;window.addEventListener("devicemotion",function(e){var a=e.accelerationIncludingGravity;if(!a||!(MODE==="ovl"||window.tab==="dice")||document.getElementById("dkr"))return;
 if(Math.abs(a.x||0)+Math.abs(a.y||0)+Math.abs(a.z||0)>38&&Date.now()-lastS>1500){lastS=Date.now();var g=$(".dkgo");if(g&&!g.disabled)g.click()}});
// the dice button for Log game and the score tracker
function btn(cls){return '<button type="button" class="'+(cls||"tkundo")+' dkopen" data-dk="open" aria-label="Dice roller">'+ICO+'<span>Dice</span></button>'}
return{page:function(){return page()},after:after,open:open,btn:btn,_t:{cls:cls,critFx:critFx,sorts:sorts,cm:cm,setc:setc,cat:cat,fxOf:fxOf,label:label,mods:mods,setCM:function(x){CM=x}}};
})();
