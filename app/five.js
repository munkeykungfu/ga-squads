// 3v3 and 5v5 squads, Carriers, built-in recommended squads and scenario deck rules (Operation Star One).
// Loaded after tour.js and before app.js. Squads and games store sz:5 for 5v5 (missing = 3v3) and cr = the Carrier card.
// Rulebook v1.2 p.40: the scenario sets 3 or 5 units, and the deck is exactly nine Tactics cards at either size.
var SIZE={3:{u:3,t:9,n:"3v3"},5:{u:5,t:9,n:"5v5",cr:1}},MAXU=5;
// A Carrier's own traits count when checking which tactics cards a squad can use (White Base: Earth Federation, Musai: Zeon).
var CR_TRAITS=true;
// Scenarios with no overview yet (no SCN entry): their size, whether they use Carriers, and cards each side must include (by card number),
// for example "Name":{u:5,cr:1,req:{blue:["DX01-T31"],red:["DX01-T34"]}}. Blue = Player 1, Red = Player 2.
// A scenario with an SCN entry (scenarios.js) carries these on that entry instead: Operation Star One and Operation Ghost Colony do.
var SCX={};
function scnX(n){var z=scnBy(n);return z&&z.u?z:SCX[n]||null}
function scnSz(n){var z=scnX(n);return z&&z.u===5?5:z?3:0} // 0 = size not known
function scnReq(n,c){var z=scnX(n);return(z&&z.req&&z.req[c]||[]).map(tkey).filter(Boolean)}
function tkey(k){for(var i=0;i<SEEDT.length;i++)if(SEEDT[i].slice(-k.length-2)==="("+k+")")return SEEDT[i];return""}
function ukey(k){for(var i=0;i<SEED.length;i++)if(upk(SEED[i])===k)return SEED[i];return""}
function qsz(q){return q&&q.sz===5?5:3}
function scnTag(n){var z=scnSz(n),x=scnX(n);return z?'<i class="szt'+(z===5?" s5":"")+'">'+z+"v"+z+(x&&x.cr?" + Carrier":"")+'</i>':""}
// A saved 3v3 squad is 3 + 9, or 4 + 12 (x4:1): 4 units and 12 tactics cards, cut to 3 + 9 for each game. Log game shows a 4 + 12 squad
// as the same tick boxes as a tournament squad (poolReg in tour.js): untick 1 unit and 3 tactics cards.
function q12(q){return!!q&&q.x4===1&&q.sz!==5}
function x4f(){var f=$("#sf"),e=f&&f.elements.sqx4;return!!e&&e.value==="1"&&fsz("sq")===3}
function uN(c){return c==="sq"&&x4f()?4:fsz(c)}   // units this side needs
function tN(c){return c==="sq"&&x4f()?12:9}       // tactics cards this side needs
function tS(c){return c==="sq"?12:9}              // tactics slots in the form
// squad editor, 4 + 12 chosen: a tournament squad fills the whole squad instead of showing tick boxes
function x4Fill(){var f=$("#sf"),q=x4f()&&poolReg("sq");if(!q)return;fillSide(f,"sq",q.u,q.t,"");f.elements.sqts.value="";refreshPool("sq")}
function szTag(q){return q12(q)?'<i class="szt">3v3 · 4+12</i>':qsz(q)===5?'<i class="szt s5">5v5'+(q.cr?" + Carrier":"")+'</i>':'<i class="szt">3v3 · 3+9</i>'}

// Built-in squads every user sees, signed in or not. They are not saved data, so sync can't remove them. Copy makes an editable one.
// From the Operation Star One scenario book. The book lists Zeonic Devotion as DX01-T27; the card itself is DX01-T24.
var REC0=[
 {id:"rec-oso-blue",rec:1,sz:5,name:"OSO Recommended Blue",scn:"Operation Star One",side:"blue",u:["DX01-U01","DX01-U02","DX01-U03","DX01-U04","DX01-U05"],cr:"DX01-U06",t:["DX01-T01","DX01-T02","DX01-T03","DX01-T04","DX01-T05","DX01-T11","DX01-T31","DX01-T32","DX01-T33"],note:"Recommended Earth Federation squad (Player 1) from the Operation Star One scenario."},
 {id:"rec-oso-red",rec:1,sz:5,name:"OSO Recommended Red",scn:"Operation Star One",side:"red",u:["DX01-U07","DX01-U08","DX01-U09","DX01-U10","DX01-U11"],cr:"DX01-U12",t:["DX01-T16","DX01-T17","DX01-T18","DX01-T19","DX01-T20","DX01-T24","DX01-T34","DX01-T35","DX01-T36"],note:"Recommended Zeon squad (Player 2) from the Operation Star One scenario."},
 // 3v3: the Sleeping Leviathan scenario sheet, then the cards that come in the paint pack and each expansion pack
 {id:"rec-sl-blue",rec:1,name:"Recommended ST01-1",scn:"Sleeping Leviathan",side:"blue",u:["ST01-U01","ST01-U02","ST01-U03"],t:["ST01-T01","ST01-T02","ST01-T03","ST01-T04","ST01-T05","ST01-T06","ST01-T07","ST01-T08","ST01-T09"],note:"Recommended squad for Player 1 from the Sleeping Leviathan scenario."},
 {id:"rec-sl-red",rec:1,name:"Recommended ST01-2",scn:"Sleeping Leviathan",side:"red",u:["ST01-U04","ST01-U05","ST01-U06"],t:["ST01-T10","ST01-T11","ST01-T12","ST01-T13","ST01-T14","ST01-T15","ST01-T16","ST01-T17","ST01-T18"],note:"Recommended squad for Player 2 from the Sleeping Leviathan scenario."},
 {id:"rec-pa01",rec:1,name:"PA01 Recommended",u:["PA01-U01","PA01-U02","PA01-U03"],t:["PA01-T01","PA01-T02","PA01-T03","PA01-T04","PA01-T05","PA01-T06","PA01-T07","PA01-T08","PA01-T09"],note:"The 3 units and 9 tactics cards that come in Paint Pack 01."},
 {id:"rec-ex01",rec:1,name:"EX01 Recommended",u:["EX01-U01","EX01-U02","EX01-U03"],t:["EX01-T01","EX01-T02","EX01-T03","EX01-T04","EX01-T05","EX01-T06","EX01-T07","EX01-T08","EX01-T09"],note:"The 3 units and 9 tactics cards that come in Expansion Pack 01."},
 {id:"rec-ex02",rec:1,name:"EX02 Recommended",u:["EX02-U01","EX02-U02","EX02-U03"],t:["EX02-T01","EX02-T02","EX02-T03","EX02-T04","EX02-T05","EX02-T06","EX02-T07","EX02-T08","EX02-T09"],note:"The 3 units and 9 tactics cards that come in Expansion Pack 02."},
 {id:"rec-ex03",rec:1,name:"EX03 Recommended",u:["EX03-U01","EX03-U02","EX03-U03"],t:["EX03-T01","EX03-T02","EX03-T03","EX03-T04","EX03-T05","EX03-T06","EX03-T07","EX03-T08","EX03-T09"],note:"The 3 units and 9 tactics cards that come in Expansion Pack 03."},
 {id:"rec-ex04",rec:1,name:"EX04 Recommended",u:["EX04-U01","EX04-U02","EX04-U03"],t:["EX04-T01","EX04-T02","EX04-T03","EX04-T04","EX04-T05","EX04-T06","EX04-T07","EX04-T08","EX04-T09"],note:"The 3 units and 9 tactics cards that come in Expansion Pack 04."}
],REC=null;
// card names come from app.js (SEED, SEEDT), so the list is built on first use
function recs(){if(!REC)REC=REC0.map(function(q){q=JSON.parse(JSON.stringify(q));q.u=abc(q.u.map(ukey));q.cr=q.cr?ukey(q.cr):"";q.t=abc(q.t.map(tkey));return q});return REC}
function recBy(id){var L=recs();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function allSq(){return recs().concat(S.squads)}

// ----- forms -----
// Squad editor: hidden input sqsz. Log game: the scenario's size, or the Game size dropdown when the scenario's size isn't known. Challenger Cup is always 3v3.
function fsz(c){var f=$(c==="sq"?"#sf":"#gf");if(!f)return 3;if(c==="sq")return f.elements.sqsz&&f.elements.sqsz.value==="5"?5:3;
 if(f.elements.fmt&&f.elements.fmt.value==="cc")return 3;var s=scnSz(f.elements.s.value);if(s)return s;return f.elements.gsz&&f.elements.gsz.value==="5"?5:3}
function carOpts(){return PX.us(S.lib.u).concat(window.CW?CW.us():[]).filter(isCar)}
function carSlot(f,c){return '<div class="crw" id="crw-'+c+'" hidden>'+UI.prow(f,c,"cr",1,"Carrier",f==="sf"?1:0)+'</div>'}
function carSel(c){return '<fieldset class="crf"><legend>Carrier</legend><div class="ur">'+sel(c+"cr0",carOpts(),"Carrier")+'</div></fieldset>'}
function crOf(f,c){var s=f.elements[c+"cr0"];return s&&s.value||""}
function szHelp(v){return v===5?"The scenario sets the size. 5v5 uses 9 tactics cards and needs a Carrier.":"The scenario sets the size. Carriers are only used in 5v5."}
function x4Help(x){return x?"You pick the 3 units and 9 tactics cards to play each time you log a game.":"The 3 units and 9 tactics cards you play."}
function szSeg(v,x){return '<div class="szw"><p class="szl">Game size</p><input type="hidden" name="sqsz" value="'+v+'"><div class="segc" role="group" aria-label="Game size"><button type="button" data-a="sqsz" data-v="3" aria-pressed="'+(v!==5)+'">3v3</button><button type="button" data-a="sqsz" data-v="5" aria-pressed="'+(v===5)+'">5v5 · 5 units + Carrier</button></div><p class="mute szh">'+szHelp(v)+'</p><div id="x4w"'+(v===5?" hidden":"")+'><p class="szl">Squad list</p><input type="hidden" name="sqx4" value="'+(x?1:0)+'"><div class="segc" role="group" aria-label="Squad list"><button type="button" data-a="sqx4" data-v="0" aria-pressed="'+!x+'">3 units + 9 tactics</button><button type="button" data-a="sqx4" data-v="1" aria-pressed="'+!!x+'">4 units + 12 tactics</button></div><p class="mute szh" id="x4h">'+x4Help(x)+'</p></div></div>'}
// how many slots of one kind to show: N, or more if extra cards are still chosen (they move up to the first slots so none is hidden)
function slotN(f,c,k,S0,N){var a=pick(f,c,S0,k),n=Math.max(N,a.length),i,gap=false;for(i=n;i<S0;i++)if(f.elements[c+k+i].value)gap=true;
 if(gap)for(i=0;i<S0;i++)f.elements[c+k+i].value=a[i]||"";
 var b=f.querySelector('.pkrow[data-p="'+c+'"][data-k="'+k+'"]');if(b)b.dataset.n=n}
// show 3 or 5 unit slots (more if extra units are still chosen, so they can be removed) and the Carrier slot
function szUI(c){var f=$(c==="sq"?"#sf":"#gf");if(!f)return;var N=fsz(c);slotN(f,c,"u",MAXU,uN(c));if(c==="sq")slotN(f,c,"t",tS(c),tN(c));
 var w=$("#crw-"+c);if(w)w.hidden=!(N===5||crOf(f,c));
 if(c==="sq"){f.querySelectorAll("[data-a=sqsz]").forEach(function(x){x.setAttribute("aria-pressed",String(+x.dataset.v===N))});var h=f.querySelector(".szh");if(h)h.textContent=szHelp(N);
  var x=x4f(),xw=$("#x4w");if(xw){xw.hidden=N===5;xw.querySelectorAll("[data-a=sqx4]").forEach(function(y){y.setAttribute("aria-pressed",String((y.dataset.v==="1")===x))});$("#x4h").textContent=x4Help(x)}}}
// size and Carrier problems for one side (units us, Carrier cr)
function szProbs(c,us,cr){var N=fsz(c),M=uN(c),p=[],who=c==="sq"?"this squad":(c==="red"?"Red":"Blue");
 if(us.length>M)p.push((c==="sq"&&N===3?(M===4?"4 + 12":"3 + 9"):SIZE[N].n)+" squads have "+M+" units. Remove "+(us.length-M)+" ("+us.slice(M).map(cname).join(", ")+").");
 else if(us.length<M)p.push("Choose "+M+" units ("+us.length+" so far).");
 if(N===5&&!cr)p.push("Choose a Carrier: every 5v5 squad needs one"+(c==="sq"?".":" ("+who+")."));
 if(N!==5&&cr)p.push(cname(cr)+" is a Carrier. Carriers are only used in 5v5"+(c!=="sq"&&gscn()?", and "+gscn()+" is a 3v3 scenario":"")+". Remove it.");
 return p}
// cards the scenario says this side must include (Log game only)
function reqProbs(c,ts){if(c==="sq")return[];var s=gscn(),R=scnReq(s,c);if(!R.length)return[];var miss=R.filter(function(n){return!ts.some(function(t){return cname(t)===cname(n)})});
 return miss.length?[s+" needs "+(c==="red"?"Red":"Blue")+" to include "+miss.map(cname).join(", ")+"."]:[]}
// Star One: a side with no saved squad gets its required cards put in empty tactics slots
function reqFill(c){var f=$("#gf");if(!f||c==="sq"||poolReg(c))return;var q=f.elements[c+"sq"];if(q&&q.value)return;
 var R=scnReq(gscn(),c);if(!R.length)return;var ts=pick(f,c,9,"t"),i,ch=0;
 R.forEach(function(n){if(ts.some(function(t){return cname(t)===cname(n)}))return;for(i=0;i<9;i++){var s=f.elements[c+"t"+i];if(!s.value){s.value=n;ts.push(n);ch=1;break}}});
 return ch}
function reqNote(c){var e=$("#rqn-"+c),f=$("#gf");if(!e||!f)return;var R=scnReq(gscn(),c);e.hidden=!R.length;
 e.innerHTML=R.length?'<b>'+esc(gscn())+':</b> '+(c==="red"?"Red":"Blue")+' must include '+R.map(function(n){return '<span class="chip ty-'+ty(n)+'">'+esc(cname(n))+'</span>'}).join("")+' Pick the other 6.':""}
// Log game: the Game size dropdown follows the scenario when its size is known
function gszUI(){var f=$("#gf");if(!f||!f.elements.gsz)return;var cc=f.elements.fmt.value==="cc",s=scnSz(f.elements.s.value),w=$("#gszw");
 if(s)f.elements.gsz.value=String(s);if(cc)f.elements.gsz.value="3";f.elements.gsz.disabled=!!s||cc;if(w)w.hidden=cc;
 var h=$("#gszh");if(h)h.textContent=cc?"":s?"Set by the scenario.":"This scenario’s size isn’t known: choose it.";
 ["red","blue"].forEach(function(c){var q=f.elements[c+"sq"];if(!q)return;var N=fsz(c);[].forEach.call(q.options,function(o){if(!o.dataset.sz)return;var bad=+o.dataset.sz!==N&&!cc;o.disabled=bad;o.textContent=(bad?"⬜ ":"")+o.dataset.n+(bad?" ("+SIZE[+o.dataset.sz].n+" squad)":"")});szUI(c);reqNote(c)})}
