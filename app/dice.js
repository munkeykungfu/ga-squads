// Dice roller: the Dice page (menu, under Play) and the same roller as a full-screen overlay opened
// with the dice button on Log game and the score tracker, so you never leave the game.
// Two tabs:
//  Quick roll  : any number of D10s, animated, with hits (4+), crits (9-10, or 7-10 with Zero System)
//                and a count per face. Tap a die to re-roll it.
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
function sv(){try{localStorage.setItem(PK,JSON.stringify({n:Q.n,h:Q.hits,z:Q.zero,t:TAB}))}catch(e){}}
var P=ld();
var TAB=P.t==="atk"?"atk":"quick",MODE="",HOST=null; // MODE "page" (Dice tab) or "ovl" (over a game)
var Q={n:P.n>0&&P.n<=30?P.n:6,hits:P.h!==false,zero:!!P.z,res:[],hist:[]};
var A={side:"red",att:"",w:0,tgt:"",str:0,xs:0,elev:0,ter:{w:[0,0],d:[0,0],m:[0,0]},adj:false,xa:0,sh:0,red:0,dis:false,fra:false,hp:null,all:false,sk:"",gsig:""};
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
function setc(k){var a=(cd(k)||{}).a||[];for(var i=0;i<a.length;i++){var m=/sets? (\d+) (?:of those dice|dice?) to (?:a )?\[Crit\]/i.exec(a[i].e||"");if(m)return{n:a[i].n,k:+m[1]}}return null}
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
  g[c]={p:nm||(c==="red"?"Red":"Blue"),u:L.map(function(n){return window.UI?UI.key(n):""}).filter(armed)}});
 return g.red.u.length&&g.blue.u.length?g:null}
var G=null;
function opp(c){return c==="red"?"blue":"red"}
function setup(){G=game();var sig=G?JSON.stringify([G.red.u,G.blue.u]):"";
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
function tot(){var w=W(),m=auto(),mp=(on("m",0)||on("m",1))&&!adj()?-2:0;
 return{dice:Math.max(0,w.s[2]+A.str+A.xs+m.str),acc:A.elev-on("w",0)-on("w",1)-on("d",0)-on("d",1)+mp+A.xa+m.acc,m:m,mp:mp}}
function need(acc){var n=4-acc;if(n>=CM)return CM+"+ (crits only)";return Math.max(2,n)+"+"}
// what a piece of card text does, sorted by who it happens to
function sorts(t){var s=String(t||"").replace(/^\s*\[(Before Attack Roll|After Attack Roll|After Combat Damage)\]\s*/i,"");
 if(/\b(Disarm|Slow|Fracture)\]? the targets?/i.test(s)||/\b(Push|Pull) \d/i.test(s)||/on the target|the target'?s?\b/i.test(s))return"t";
 if(/^(Gain|This unit Moves|Move \d)|Upgrade on this unit|this unit/i.test(s))return"a";
 if(/Repeat this attack|additional (Dash|attack)|make an attack|Moves 2 towards the target, then may make an attack/i.test(s))return"x";
 return"o"}
function clean(t){return String(t||"").replace(/\[(Before Attack Roll|After Attack Roll|After Combat Damage)\]\s*/gi,"").replace(/\[|\]/g,"").trim()}
function timing(t){var m=/\[(Before Attack Roll|After Attack Roll|After Combat Damage)\]/i.exec(t||"");return m?m[1].replace(/\b\w/g,function(c){return c.toLowerCase()}).replace(/^./,function(c){return c.toUpperCase()}):""}
function critFx(w,crits,dis){var c=w.c||"",bonus=0,extra=0,num=false,m;
 if((m=/\[Damage \+1\] for each \[Crit\] rolled \(max\. ?\+(\d)\)/i.exec(c))){bonus=Math.min(crits,+m[1]);num=true}
 else if((m=/^\s*\[Damage \+(\d)\]\.?\s*$/i.exec(c))){bonus=+m[1];num=true}
 else if(/Roll (\d) addi?tional dice/i.test(c)){extra=+/Roll (\d)/i.exec(c)[1];num=true}
 if(!crits||dis){bonus=0;extra=0}
 return{bonus:bonus,extra:extra,num:num,txt:clean(c)}}

// ---------- drawing ----------
function seg(k,opts,v){return '<div class="dkseg" role="group">'+opts.map(function(o){return '<button type="button" data-dk="'+k+'" data-v="'+o[0]+'" aria-pressed="'+(String(v)===String(o[0]))+'">'+o[1]+(o[2]?'<small>'+o[2]+'</small>':'')+'</button>'}).join("")+'</div>'}
function step(k,v,name,sub,sign){return '<div class="dkrow"><div><b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><div class="dkms"><button type="button" class="dkrb" data-dk="m" data-k="'+k+'" data-d="-1" aria-label="'+esc(name)+' minus 1">−</button><output>'+(sign&&v>0?"+"+v:v)+'</output><button type="button" class="dkrb p" data-dk="m" data-k="'+k+'" data-d="1" aria-label="'+esc(name)+' plus 1">+</button></div></div>'}
function sw(k,v,name,sub,dis){return '<div class="dkrow"><div><b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><button type="button" class="dksw" role="switch" data-dk="sw" data-k="'+k+'" aria-checked="'+!!v+'" aria-label="'+esc(name)+'"'+(dis?" disabled":"")+'></button></div>'}
function quick(){CM=Q.zero?7:9;
 return '<div class="dkc"><p class="dkl">Number of dice <span>D10</span></p><div class="dkstep"><button type="button" class="dkrb" data-dk="qn" data-d="-1" aria-label="One less die">−</button><output class="dkbig">'+Q.n+'</output><button type="button" class="dkrb p" data-dk="qn" data-d="1" aria-label="One more die">+</button></div>'+
  '<div class="dkqc">'+[3,4,5,6,7,8,10,13].map(function(v){return '<button type="button" data-dk="qv" data-v="'+v+'" aria-pressed="'+(v===Q.n)+'">'+v+'</button>'}).join("")+'</div></div>'+
  '<div class="dktray" id="dkqt" aria-live="polite">'+(Q.res.length?dice(Q.res,0,Q.hits):'<p class="mute">Tap Roll to roll '+Q.n+' dice</p>')+'</div>'+
  '<div class="dkc" id="dkqs"'+(Q.res.length?'':' hidden')+'>'+(Q.res.length?qsum():'')+'</div>'+
  '<div class="dkc">'+sw("hits",Q.hits,"Count hits and crits","Hit on 4+, crit on 9–10, 1 always misses")+sw("zero",Q.zero,"Zero System","7s and 8s also count as crits (Wing Gundam Zero)")+'</div>'+
  (Q.hist.length?'<div class="dkc dkh"><p class="dkl">Earlier rolls</p>'+Q.hist.slice(0,4).map(function(x){return '<div><span>'+x.r.length+' dice · '+x.r.slice().sort(function(a,b){return b-a}).join(" ")+'</span></div>'}).join("")+'</div>':'')}
function dice(vs,acc,mark){return vs.map(function(v){var k=mark?cls(v,acc):"";return '<button type="button" class="dkd '+k+'" data-dk="rr" aria-label="Die '+v+(k&&k!=="one"?", "+k:"")+'. Tap to re-roll">'+DIE+'<span>'+v+'</span></button>'}).join("")}
function qsum(){CM=Q.zero?7:9;var r=Q.res,c=[0,0,0,0,0,0,0,0,0,0,0];r.forEach(function(v){c[v]++});
 var h=r.filter(function(v){return hitK(cls(v,0))}).length,cr=r.filter(function(v){return cls(v,0)==="crit"}).length,t=r.reduce(function(a,b){return a+b},0);
 return (Q.hits?'<div class="dksum"><div><b>'+h+'</b><small>hits (4+)</small></div><div class="c"><b>'+cr+'</b><small>crits ('+CM+'–10)</small></div><div><b>'+(r.length-h)+'</b><small>misses</small></div></div>':
  '<div class="dksum"><div><b>'+r.length+'</b><small>dice</small></div><div><b>'+t+'</b><small>total</small></div><div><b>'+Math.max.apply(null,r)+'</b><small>highest</small></div></div>')+
  '<div class="dkfaces">'+[1,2,3,4,5,6,7,8,9,10].map(function(f){return '<div><i>'+c[f]+'</i>'+f+'</div>'}).join("")+'</div><p class="dkhint">Tap a die to re-roll just that one</p>'}
function tile(k,dk,sel,c){var u=cd(k),im=k==="GAR"?'<span class="dkgi" aria-hidden="true">⬡</span>':'<img alt="" loading="lazy" src="img/'+esc(k)+'.jpg">';
 return '<button type="button" class="dku '+(c||"")+'" data-dk="'+dk+'" data-v="'+esc(k)+'" aria-pressed="'+sel+'">'+im+'<span><b>'+esc(short(k))+'</b><small>'+(k==="GAR"?"1 HP · 2 VP":esc(u.tr.join(" · ")))+'</small></span><span class="dkhp">'+u.hp+' HP · '+u.vp+' VP</span></button>'}
function wbtn(w,i,sel){return '<button type="button" class="dkw2" data-dk="w" data-v="'+i+'" aria-pressed="'+sel+'"><b>'+esc(w.n)+'</b><span class="dkst"><span class="s">Strength '+w.s[2]+'</span><span>Range '+(w.s[1]==="SP"?"Special":w.s[1])+'</span><span>TL '+w.s[0]+'</span>'+((w.tags||[]).indexOf("AOE")>=0?'<span>AoE</span>':'')+'</span>'+(w.e?'<small>'+esc(clean(w.e))+'</small>':'')+'<small><em>Crit:</em> '+esc(clean(w.c))+'</small></button>'}
function sel(dk,v,L,extra){return '<select class="dksel" data-dk="'+dk+'">'+L.map(function(k){return '<option value="'+esc(k)+'"'+(k===v?" selected":"")+'>'+esc(short(k))+'</option>'}).join("")+(extra||"")+'</select>'}
function terr(){var t=ter(),z=scn(),r1=W().s[1]===1,rows=[["w","Water","−1 for each one in it"],["d","Debris field","−1 for each one in it"],["m","Minovsky Particles","−2 if either is in it, not vs adjacent"]].filter(function(r){return t.indexOf(r[0])>=0});
 var L=(window.SCN||[]).map(function(x){return x.n});
 var h='<div class="dkrow"><div><b>Scenario</b><small>Only its map\'s terrain is shown</small></div><select class="dksel" data-dk="sk"><option value="">No scenario / custom map</option>'+L.map(function(n){return '<option'+(n===A.sk?" selected":"")+'>'+esc(n)+'</option>'}).join("")+'</select></div>';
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
 h+='</div><div class="dkc"><p class="dkl">2 · Weapon</p><div class="dkws">'+u.w.map(function(w,i){return wbtn(w,i,i===A.w)}).join("")+'</div></div>';
 h+='<div class="dkc"><p class="dkl">3 · Target'+(G?' <span>'+esc(G[o].p)+'\'s units</span>':'')+'</p>';
 if(G)h+='<div class="dkus">'+G[o].u.concat(["GAR"]).map(function(k){return tile(k,"tgt",k===A.tgt,o==="red"?"r":"b")}).join("")+'</div>';
 else h+='<label class="dklab">Target'+sel("tgts",A.tgt,allUnits(),'<option value="GAR"'+(A.tgt==="GAR"?" selected":"")+'>Garrison</option>')+'</label>';
 h+='</div><div class="dkc"><p class="dkl">4 · Dice (Strength)</p>'+step("str",A.str,"Strength Upgrades","Tokens on "+esc(short(A.att)))+step("xs",A.xs,"Other Strength","Tactics cards, abilities, scenario",1)+
  (T.m.tags.length?'<div class="dkauto">'+T.m.tags.map(function(t){return '<span>✓ '+esc(t)+'</span>'}).join("")+'</div>':'')+
  (/may spend|\[Before Attack Roll\].*Strength/i.test(W().e||"")?'<p class="dknote">'+esc(clean(W().e))+' Add it with Other Strength.</p>':'')+'</div>';
 h+='<div class="dkc"><p class="dkl">5 · Accuracy</p>'+seg("elev",[[-1,"Target higher","−1 Accuracy"],[0,"Same level","±0"],[1,"Target lower","+1 Accuracy"]],A.elev)+terr()+step("xa",A.xa,"Other Accuracy","Cards, abilities",1)+
  '<div class="dkneed" aria-hidden="true">'+[1,2,3,4,5,6,7,8,9,10].map(function(f){var k=cls(f,T.acc);return '<i class="'+(k==="crit"?"c":k==="hit"?"h":"")+'">'+f+'</i>'}).join("")+'</div><p class="dknote">Dark = hit, gold = crit. You need <b>'+need(T.acc)+'</b> to hit'+(T.acc?' (Accuracy '+(T.acc>0?"+":"")+T.acc+')':'')+'.</p></div>';
 h+='<div class="dkc"><p class="dkl">6 · Target defences and status</p>'+step("red",A.red,"Damage reduction","Cards and abilities that reduce damage (before Fracture and Shields)")+
  (T.m.noSh?'<p class="dknote">This weapon switches off the target\'s Shield Upgrades.</p>':step("sh",A.sh,"Active Shields","Face-up Shield Upgrades on the target"))+
  sw("fra",A.fra,"Target is Fractured","+3 damage if the attack deals 3 or more")+sw("dis",A.dis,"Attacker is Disarmed","Re-roll every hit once, no crit effect")+
  step("hp",hp0(),"Target HP before this attack","Starts at "+cd(A.tgt).hp+". Only used to show if it's defeated")+'</div>';
 return h}
function body(){return '<div class="dktabs" role="tablist">'+[["quick","Quick roll"],["atk","Attack roll"]].map(function(x){return '<button type="button" role="tab" data-dk="tab" data-v="'+x[0]+'" aria-selected="'+(TAB===x[0])+'">'+x[1]+'</button>'}).join("")+'</div><div id="dkb">'+(TAB==="quick"?quick():atk())+'</div>'}
function bar(){if(TAB==="quick")return '<p>'+Q.n+' × D10'+(Q.zero?' · Zero System':'')+'</p><button type="button" class="go wide dkgo" data-dk="roll">'+ICO+'Roll '+Q.n+(Q.n===1?" die":" dice")+'</button>';
 var T=tot();return '<p><b>'+T.dice+(T.dice===1?" die":" dice")+'</b> · hit on '+need(T.acc)+' · crit on '+CM+'–10</p><button type="button" class="go wide dkgo" data-dk="roll"'+(T.dice?"":" disabled")+'>'+ICO+'Roll attack</button>'}
function page(){MODE="page";return '<h2>Dice</h2><div class="dkw">'+body()+'<div class="dkbar" id="dkbar">'+bar()+'</div></div>'}
function draw(){var y=HOST?HOST.scrollTop:window.scrollY;
 if(MODE==="ovl"&&HOST){$("#dko .dkw").innerHTML=body();$("#dko .pkf").innerHTML=bar();HOST.scrollTop=y}
 else if(MODE==="page"&&$("#app .dkw")){$("#app .dkw").innerHTML=body()+'<div class="dkbar" id="dkbar">'+bar()+'</div>';window.scrollTo(0,y)}
 sv()}
function after(){}
// the overlay over Log game / the score tracker
function open(){setup();MODE="ovl";var d=document.getElementById("dko");if(!d){d=document.createElement("div");d.id="dko";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Dice");document.body.appendChild(d)}
 d.innerHTML='<div class="pkh"><button type="button" class="ib" data-dk="close" aria-label="Back to the game">'+(window.UI?UI.ic("back"):"‹")+'</button><div><b>Dice</b><span>'+esc(G?(G.red.p+" v "+G.blue.p+(G.s?" · "+G.s:"")):"No game in progress")+'</span></div></div><div class="dkscroll"><div class="dkw"></div></div><div class="pkf"></div>';
 HOST=$("#dko .dkscroll");try{history.pushState({pk:1,dk:1},"")}catch(e){}draw()}
function close(){var d=document.getElementById("dko");if(d)d.remove();var r=document.getElementById("dkr");if(r)r.remove();HOST=null;MODE=tab==="dice"?"page":""}

// ---------- rolling ----------
function spin(b,v,t,acc,mark,done){var sp=b.querySelector("span");b.className="dkd roll";b.style.setProperty("--t",t+"ms");b.style.setProperty("--x",(Math.random()*160-80)+"px");
 var land=function(){b.classList.remove("roll");sp.textContent=v;var k=mark?cls(v,acc):"";if(k)b.classList.add(k);b.classList.add("land");b.setAttribute("aria-label","Die "+v+(k&&k!=="one"?", "+k:"")+". Tap to re-roll");if(k==="crit")vib([15,30,15]);if(done)done()};
 if(RM||!t){land();return}
 var iv=setInterval(function(){sp.textContent=1+Math.floor(Math.random()*10)},55);setTimeout(function(){clearInterval(iv);land()},t)}
function roll(tray,vs,acc,mark,done){tray.innerHTML=vs.map(function(){return '<button type="button" class="dkd roll" data-dk="rr">'+DIE+'<span>'+(1+Math.floor(Math.random()*10))+'</span></button>'}).join("");
 var els=[].slice.call(tray.children);els.forEach(function(b,i){spin(b,vs[i],RM?0:520+i*70+Math.random()*120,acc,mark)});vib(12);
 setTimeout(function(){if(done)done(els)},RM?0:640+vs.length*70+120)}
function rollQuick(){CM=Q.zero?7:9;if(Q.res.length){Q.hist.unshift({r:Q.res.slice()});Q.hist.length=Math.min(Q.hist.length,8)}
 Q.res=[];for(var i=0;i<Q.n;i++)Q.res.push(d10());var s=$("#dkqs");if(s)s.hidden=true;
 roll($("#dkqt"),Q.res,0,Q.hits,function(){var s=$("#dkqs");if(s){s.innerHTML=qsum();s.hidden=false}})}
// attack: one result sheet; vs holds the dice, R the result state
var RS=null;
function rollAtk(){setup();var T=tot(),w=W(),vs=[];for(var i=0;i<T.dice;i++)vs.push(d10());
 RS={T:T,w:w,vs:vs,att:A.att,tgt:A.tgt,side:A.side,extra:0,sc:false,dz:false};
 var o=document.getElementById("dkr");if(o)o.remove();o=document.createElement("div");o.id="dkr";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Attack result");
 var ca=A.side==="red"?"cr":"cb",ct=A.side==="red"?"cb":"cr";
 o.innerHTML='<div class="dkrp"><div class="dkgrab"></div><p class="dkvs"><b class="'+(G?ca:"")+'">'+esc(short(A.att))+'</b> <span>'+esc(w.n)+' →</span> <b class="'+(G?ct:"")+'">'+esc(short(A.tgt))+'</b></p><div class="dktray" id="dkat" aria-live="polite"></div><p class="dkhint" id="dkah">'+T.dice+' dice · hit on '+need(T.acc)+'</p><div id="dkres"></div></div>';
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
function pickBar(){var sc=setc(RS.att),w=$("#dkscw");if(!w)return;w.innerHTML='<div class="dkpkb" role="status"><b>'+esc(sc.n)+': tap '+RS.pick+(RS.pick===1?" die":" dice")+' to set to Crit</b><small>Tap the dice above. Dice that are already crits can\'t be picked.</small><button type="button" class="sm" data-dk="pkx">Cancel</button></div>'}
function effects(w,crits,fx){var L={t:[],a:[],x:[],o:[]},add=function(t,src){if(!t)return;L[sorts(t)].push({t:clean(t),s:src})};
 // weapon effects that happen on every attack with it (timed text); conditional Strength/Accuracy text is used before the roll
 String(w.e||"").split(/(?<=\.)\s+(?=\[)/).forEach(function(p){if(/\[(After Attack Roll|After Combat Damage)\]/i.test(p)&&!/may|Deactivate all \[Shield\]/i.test(p))add(p,timing(p)+" · weapon");
  else if(/\[Before Attack Roll\]/i.test(p)&&!/may/i.test(p))add(p,"Before attack roll · weapon");
  else if(/also targets each enemy adjacent/i.test(p))L.o.push({t:clean(p),s:"Weapon"})});
 if(crits&&!A.dis&&!fx.num&&!(RS.tgt==="GAR"&&/\b(Disarm|Slow|Fracture)\]? the target/i.test(w.c)))add(w.c,"Crit effect"+(timing(w.c)?" · "+timing(w.c):""));
 return L}
function finish(){var T=RS.T,vs=RS.vs,w=RS.w,t=cd(RS.tgt),a=cd(RS.att);
 var crits=vs.filter(function(v){return cls(v,T.acc)==="crit"}).length,hits=vs.filter(function(v){return hitK(cls(v,T.acc))}).length,fx=critFx(w,crits,A.dis);
 var rows=[['Hits <small>('+(hits-crits)+' + '+crits+(crits===1?" crit":" crits")+')</small>',"+"+hits,""]],dmg=hits;
 if(fx.bonus){rows.push(["Crit: "+esc(fx.txt),"+"+fx.bonus,""]);dmg+=fx.bonus}
 if(A.red){var r=Math.min(A.red,dmg);rows.push(["Damage reduction","−"+r,"n"]);dmg-=r}
 if(A.fra&&RS.tgt!=="GAR"){if(dmg>=3){rows.push(["Fracture (3 or more damage)","+3",""]);dmg+=3}else rows.push(["Fracture: under 3 damage, no extra","+0","m"])}
 var shOn=!T.m.noSh&&A.sh;if(shOn){var s=Math.min(A.sh,dmg);rows.push(["Active Shields ("+A.sh+")","−"+s,"n"]);dmg-=s}
 var h0=hp0(),h1=Math.max(0,h0-dmg),def=dmg>0&&h1===0,pc=function(x){return Math.round(x/t.hp*100)};
 var h='<div class="dkdmg"><div class="n">'+dmg+'</div><div class="t"><b>damage taken by '+esc(short(RS.tgt))+'</b><small>HP '+h0+' → '+h1+' of '+t.hp+'</small><div class="dkbar2"><i style="width:'+pc(h1)+'%"></i><u style="left:'+pc(h1)+'%;width:'+(pc(h0)-pc(h1))+'%"></u></div>'+(def?'<span class="dkdef">DEFEATED · '+t.vp+' VP</span>':'')+'</div></div>';
 h+='<div class="dkcalc">'+rows.map(function(r){return '<div class="'+r[2]+'"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'}).join("")+'<div class="tot"><span>Damage taken</span><b>'+dmg+'</b></div></div>';
 var E=effects(w,crits,fx),blk=function(k,title){return E[k].length?'<div class="dkfx"><p>'+title+'</p>'+E[k].map(function(e){return '<div><b>'+esc(e.t)+'</b><small>'+esc(e.s)+'</small></div>'}).join("")+'</div>':''};
 var fxh=blk("t","To "+short(RS.tgt)+" (target)")+blk("a","To "+short(RS.att)+" (attacker)")+blk("x","Extra attacks and actions")+blk("o","Other effects");
 if(!fxh)fxh='<div class="dkfx none"><p>Other effects</p><div><b>None</b><small>'+(A.dis&&crits?"Crit rolled, but the Disarmed attacker can't trigger the crit effect":crits&&!fx.num?"Crit effect ("+esc(fx.txt)+") doesn't affect Garrisons":crits?"Crit effect counted in the damage above":"No crit rolled · crit effect: "+esc(fx.txt))+'</small></div></div>';
 else if(A.dis&&crits)fxh+='<div class="dkfx none"><p>Crit effect</p><div><b>Not triggered</b><small>The attacker was Disarmed</small></div></div>';
 else if(!crits)fxh+='<div class="dkfx none"><p>Crit effect</p><div><b>No crit rolled</b><small>'+esc(fx.txt)+'</small></div></div>';
 h+='<div id="dkfxw">'+fxh+'</div>';
 var sc=setc(RS.att);RS.pick=0;$("#dkat").classList.remove("dkpk");if(sc&&!RS.sc&&vs.some(function(v){return cls(v,T.acc)!=="crit"}))h+='<div id="dkscw"><button type="button" class="go wide dkset" data-dk="setc">Use '+esc(sc.n)+': set '+sc.k+(sc.k===1?" die":" dice")+' to Crit</button></div>';
 h+='<div class="dkacts"><button type="button" class="go" data-dk="again">Roll again</button><button type="button" class="sm" data-dk="rclose">Change attack</button></div><p class="dkhint">Tap a die to re-roll it (for re-roll cards). Nothing here is saved to your game.</p>';
 $("#dkres").innerHTML=h;$("#dkah").textContent=vs.length+(vs.length===1?" die":" dice")+" · hit on "+need(T.acc)+" · "+hits+(hits===1?" hit":" hits")}

// ---------- taps ----------
document.addEventListener("click",function(e){var b=e.target.closest("[data-dk]");if(!b||b.tagName==="SELECT")return;var k=b.dataset.dk,v=b.dataset.v,n;
 if(k==="open"){e.preventDefault();return open()}
 if(k==="close")return history.state&&history.state.dk===1?history.back():close();
 if(k==="tab"){TAB=v;return draw()}
 if(k==="roll")return TAB==="quick"?rollQuick():rollAtk();
 if(k==="rr"&&RS&&RS.pick&&b.parentNode.id==="dkat"){var j2=[].indexOf.call(b.parentNode.children,b);if(cls(RS.vs[j2],RS.T.acc)==="crit")return;RS.vs[j2]=10;b.className="dkd crit land rr";b.querySelector("span").textContent="10";b.setAttribute("aria-label","Die 10, crit");vib(15);RS.pick--;if(!RS.pick){RS.sc=true;return finish()}return pickBar()}
 if(k==="rr"){var tr=b.parentNode,i=[].indexOf.call(tr.children,b),nv=d10();
  if(tr.id==="dkqt"){CM=Q.zero?7:9;Q.res[i]=nv;b.classList.add("rr");spin(b,nv,RM?0:480,0,Q.hits,function(){var s=$("#dkqs");if(s)s.innerHTML=qsum()})}
  else if(tr.id==="dkat"&&RS&&$("#dkres").innerHTML){RS.vs[i]=nv;b.classList.add("rr");spin(b,nv,RM?0:480,RS.T.acc,true,finish)}return}
 if(k==="setc"&&RS){var sc=setc(RS.att);RS.pick=sc.k;$("#dkat").classList.add("dkpk");pickBar();$("#dkat").scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"});return}
 if(k==="pkx"&&RS){RS.pick=0;return finish()}
 if(k==="again")return rollAtk();
 if(k==="rclose")return shut();
 if(k==="qn"){Q.n=Math.max(1,Math.min(30,Q.n+(+b.dataset.d)));return draw()}
 if(k==="qv"){Q.n=+v;return draw()}
 if(k==="sw"){n=b.dataset.k;if(n==="hits"){Q.hits=!Q.hits}else if(n==="zero"){Q.zero=!Q.zero}else A[n]=!A[n];return draw()}
 if(k==="side"){A.side=v;A.att=G[v].u[0];A.w=0;A.tgt=G[opp(v)].u[0];A.hp=null;return draw()}
 if(k==="att"){A.att=v;A.w=0;return draw()}
 if(k==="w"){A.w=+v;return draw()}
 if(k==="tgt"){A.tgt=v;A.hp=null;return draw()}
 if(k==="elev"){A.elev=+v;return draw()}
 if(k==="ter"){n=b.dataset.k;A.ter[n][+v]=A.ter[n][+v]?0:1;return draw()}
 if(k==="allt"){A.all=true;return draw()}
 if(k==="m"){n=b.dataset.k;var d=+b.dataset.d;if(n==="hp")A.hp=Math.max(1,Math.min(cd(A.tgt).hp,hp0()+d));else A[n]=Math.max(n==="xa"||n==="xs"?-6:0,Math.min(20,A[n]+d));return draw()}
});
function shut(){if(history.state&&history.state.dk===2)history.back();else{var r=document.getElementById("dkr");if(r)r.remove()}}
document.addEventListener("click",function(e){var r=document.getElementById("dkr");if(r&&e.target===r)shut()});
// the back button: close the result sheet, then the overlay (each pushed its own history entry)
window.addEventListener("popstate",function(){var s=history.state,r=document.getElementById("dkr");if(r&&!(s&&s.dk===2))r.remove();if(document.getElementById("dko")&&!(s&&s.dk))close()});
document.addEventListener("change",function(e){var s=e.target;if(!s.dataset||!s.dataset.dk)return;var k=s.dataset.dk;
 if(k==="atts"){A.att=s.value;A.w=0}else if(k==="tgts"){A.tgt=s.value;A.hp=null}else if(k==="sk"){A.sk=s.value;A.all=false}else return;draw()});
// shake the phone to roll (Dice page or overlay, results sheet closed)
var lastS=0;window.addEventListener("devicemotion",function(e){var a=e.accelerationIncludingGravity;if(!a||!(MODE==="ovl"||tab==="dice")||document.getElementById("dkr"))return;
 if(Math.abs(a.x||0)+Math.abs(a.y||0)+Math.abs(a.z||0)>38&&Date.now()-lastS>1500){lastS=Date.now();var g=$(".dkgo");if(g&&!g.disabled)g.click()}});
// the dice button for Log game and the score tracker
function btn(cls){return '<button type="button" class="'+(cls||"tkundo")+' dkopen" data-dk="open" aria-label="Dice roller">'+ICO+'<span>Dice</span></button>'}
return{page:function(){setup();return page()},after:after,open:open,btn:btn,_t:{cls:cls,critFx:critFx,sorts:sorts,cm:cm,setc:setc,setCM:function(x){CM=x}}};
})();
