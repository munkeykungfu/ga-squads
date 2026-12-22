// 3v3 and 5v5 squads, Carriers, built-in recommended squads and scenario deck rules (Operation Star One).
// Loaded after tour.js and before app.js. Squads and games store sz:5 for 5v5 (missing = 3v3) and cr = the Carrier card.
// Rulebook v1.2 p.40: the scenario sets 3 or 5 units, and the deck is exactly nine Tactics cards at either size.
var SIZE={3:{u:3,t:9,n:"3v3"},5:{u:5,t:9,n:"5v5",cr:1}},MAXU=5;
// A Carrier's own traits don't unlock tactics cards for now (Liam will decide once the scenario sheets are out). Set to true to count them.
var CR_TRAITS=false;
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
function szTag(q){return qsz(q)===5?'<i class="szt s5">5v5'+(q.cr?" + Carrier":"")+'</i>':'<i class="szt">3v3</i>'}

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
 {id:"rec-ex02",rec:1,name:"EX02 Recommended",u:["EX02-U01","EX02-U02","EX02-U03"],t:["EX02-T01","EX02-T02","EX02-T03","EX02-T04","EX02-T05","EX02-T06","EX02-T07","EX02-T08","EX02-T09"],note:"The 3 units and 9 tactics cards that come in Expansion Pack 02."}
],REC=null;
// card names come from app.js (SEED, SEEDT), so the list is built on first use
function recs(){if(!REC)REC=REC0.map(function(q){q=JSON.parse(JSON.stringify(q));q.u=abc(q.u.map(ukey));q.cr=q.cr?ukey(q.cr):"";q.t=abc(q.t.map(tkey));return q});return REC}
function recBy(id){var L=recs();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function allSq(){return recs().concat(S.squads)}

// ----- forms -----
// Squad editor: hidden input sqsz. Log game: the scenario's size, or the Game size dropdown when the scenario's size isn't known. Challenger Cup is always 3v3.
function fsz(c){var f=$(c==="sq"?"#sf":"#gf");if(!f)return 3;if(c==="sq")return f.elements.sqsz&&f.elements.sqsz.value==="5"?5:3;
 if(f.elements.fmt&&f.elements.fmt.value==="cc")return 3;var s=scnSz(f.elements.s.value);if(s)return s;return f.elements.gsz&&f.elements.gsz.value==="5"?5:3}
function carOpts(){return S.lib.u.concat(window.CW?CW.us():[]).filter(isCar)}
function carSlot(f,c){return '<div class="crw" id="crw-'+c+'" hidden>'+UI.prow(f,c,"cr",1,"Carrier",f==="sf"?1:0)+'</div>'}
function carSel(c){return '<fieldset class="crf"><legend>Carrier</legend><div class="ur">'+sel(c+"cr0",carOpts(),"Carrier")+'</div></fieldset>'}
function crOf(f,c){var s=f.elements[c+"cr0"];return s&&s.value||""}
function szSeg(v){return '<div class="szw"><p class="szl">Game size</p><input type="hidden" name="sqsz" value="'+v+'"><div class="segc" role="group" aria-label="Game size"><button type="button" data-a="sqsz" data-v="3" aria-pressed="'+(v!==5)+'">3v3 · 3 units</button><button type="button" data-a="sqsz" data-v="5" aria-pressed="'+(v===5)+'">5v5 · 5 units + Carrier</button></div><p class="mute szh">The scenario sets the size. Both use 9 tactics cards.'+(v===5?' A 5v5 squad also needs a Carrier.':' Carriers are only used in 5v5.')+'</p></div>'}
// show 3 or 5 unit slots (more if extra units are still chosen, so they can be removed) and the Carrier slot
function szUI(c){var f=$(c==="sq"?"#sf":"#gf");if(!f)return;var N=fsz(c),n=0,i;for(i=0;i<MAXU;i++)if(f.elements[c+"u"+i].value)n++;
 var b=f.querySelector('.pkrow[data-p="'+c+'"][data-k="u"]');if(b)b.dataset.n=Math.max(N,n);
 var w=$("#crw-"+c);if(w)w.hidden=!(N===5||crOf(f,c));
 if(c==="sq"){f.querySelectorAll("[data-a=sqsz]").forEach(function(x){x.setAttribute("aria-pressed",String(+x.dataset.v===N))});var h=f.querySelector(".szh");if(h)h.textContent="The scenario sets the size. Both use 9 tactics cards."+(N===5?" A 5v5 squad also needs a Carrier.":" Carriers are only used in 5v5.")}}
// size and Carrier problems for one side (units us, Carrier cr)
function szProbs(c,us,cr){var N=fsz(c),p=[],who=c==="sq"?"this squad":(c==="red"?"Red":"Blue");
 if(us.length>N)p.push(SIZE[N].n+" squads have "+N+" units. Remove "+(us.length-N)+" ("+us.slice(N).map(cname).join(", ")+").");
 else if(us.length<N)p.push("Choose "+N+" units ("+us.length+" so far).");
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
