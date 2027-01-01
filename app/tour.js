// Tournament mode: game formats, Challenger Cup registrations (S.tsq) and their checks.
// Loaded before app.js; everything here runs only when called from app.js or from these listeners.
var FMT={
 fr:{n:"Friendly",play:{u:3,t:9},tie:"last"}, // VP tie: last player to activate wins
 cc:{n:"Challenger Cup",reg:{sq:3,u:4,t:12},pool:["Sleeping Leviathan","Operation Lockdown","Operation Shattered Vortex"],play:{u:3,t:9},rounds:["1","2","3"],cut:["T8","T4","F"],tie:{swiss:"draw",cut:"second"}}
};
var RDN={"1":"Round 1","2":"Round 2","3":"Round 3","T8":"Top 8","T4":"Top 4","F":"Final"};
var tse=null,hft="",sft="";
function gfmt(g){return g.fmt||(g.mode==="tour"?"cc":"fr")}
function isCut(rd){return FMT.cc.cut.indexOf(rd)>=0}
function gtype(g){var f=gfmt(g);return FMT[f].n+(f==="cc"&&g.rd?" · "+RDN[g.rd]:"")}
function win(g){var a=g.red.v,b=g.blue.v;
 if(typeof a==="number"&&typeof b==="number"){if(a!==b)return a>b?"red":"blue";
  var f=gfmt(g);if(f==="fr")return g.last||"draw";if(isCut(g.rd))return g.sec||"draw";return "draw"}
 return g.w||""}
// a card's name without its pack number, so tactics reprints count as the same card. Units are compared by their full name
// with the card number instead: the rulebook only bars repeats of the exact same unit card number, so the 3 Gundams are 3 units
function cname(n){return String(n||"").replace(/ \[[A-Z0-9]+-U\d+A?\]$/,"").replace(/ \([A-Z0-9]+-T\d+\)$/,"")}
function isMP(u){return!!UT[u]&&UT[u].indexOf("Mass Produced")>=0}
// Carriers (units with the Carrier trait, e.g. White Base, Musai) are only for 5v5 games, in their own Carrier slot on top of the 5 units (see five.js). They never go in a unit slot.
function isCar(u){return!!UT[u]&&UT[u].indexOf("Carrier")>=0}
function carWhy(){var s=gscn();return"Carrier: "+(s?"not eligible for "+s:"5v5 only")}
function carProbs(us,N){var seen={};return us.filter(function(u){if(!isCar(u)||seen[cname(u)])return false;return seen[cname(u)]=1}).map(function(u){return N===5?cname(u)+" is a Carrier: put it in the Carrier slot, not with the units.":cname(u)+" is a Carrier. Carriers are only used in 5v5 games"+(gscn()?", and "+gscn()+" is a 3v3 scenario":"")+". Remove it."})}
function tsBy(id){var L=S.tsq||[];for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function regFor(ts,rd){var r=typeof ts==="string"?tsBy(ts):ts;if(!r||!rd)return null;var k=isCut(rd)?"c":"r";
 for(var i=0;i<r.regs.length;i++)if(r.regs[i][k]===rd)return r.regs[i];return null}
// which squad of a tournament list a game side played: the squad picked in Log game (x.tq),
// or for games logged before that, the squad the list gave that round (old lists kept r/c)
function sqOf(r,g,c){r=typeof r==="string"?tsBy(r):r;var x=g&&g[c];if(!r||!x)return null;if(x.tq!=null)return r.regs[+x.tq]||null;return regFor(r,g.rd)}
function qn(q,i){return q.n||"Squad "+(i+1)}
// trait rule: every tactic with a trait needs a unit with that trait
function traitProbs(us,ts,who){var p=[],open=us.some(function(u){return!UT[u]});
 ts.forEach(function(t){var r=ctr(t);if(r&&!open&&!us.some(function(u){return UT[u].indexOf(r)>=0}))p.push(t+" needs the trait "+r+" from one of "+who+" units.")});return p}
// scenario-locked tactics: a card printed "Scenario : X" (CD[key].scn) only works in scenario X.
// Saved squads may hold them; Log game blocks saving when the game's scenario is different;
// Challenger Cup registrations can't hold one whose scenario isn't in FMT.cc.pool.
var WARN='<svg class="swi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 21h20L12 3z" fill="currentColor"/><path d="M12 10v5M12 18v.01" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
function tscn(n){var m=/\(([A-Z0-9]+-T\d+)\)$/.exec(n||""),c=m&&typeof CD!=="undefined"&&CD[m[1]];return c&&c.scn||""}
function gscn(){var f=$("#gf");return f&&f.elements.s?f.elements.s.value:""}
function scnClash(n){var s=gscn(),r=tscn(n);return!!(s&&r&&r!==s)}
// games saved before the scenario check: when editing a game, a card that side already had, on the same scenario, isn't blocked
function scnOld(c,n){var s=gscn();return!!ge&&S.games.some(function(g){return g.id===ge&&g.s===s&&g[c]&&(g[c].t||[]).indexOf(n)>=0})}
function inPool(n){var r=tscn(n);return!r||FMT.cc.pool.indexOf(r)>=0}
function poolTxt(){return FMT.cc.pool.join(", ")}
// Log game check line for one side: deck problems, scenario clashes and a missing VP score. Returns every problem (all block saving).
var DK={};
function gameChk(c,p,ts,note){var f=$("#gf");if(!f)return p;DK[c]={p:p,ts:ts,note:note||""};
 var s=gscn(),cl=ts.filter(function(t){return scnClash(t)&&!scnOld(c,t)}),old=ts.filter(function(t){return scnClash(t)&&scnOld(c,t)}),man=!poolReg(c),all=p.slice(),e=$("#swe-"+c);
 if(old.length)note=(note||"")+"\nNote: "+old.map(cname).join(", ")+(old.length>1?" only work in ":" only works in ")+tscn(old[0])+". Kept because this game was saved before that check.";
 cl.forEach(function(t){all.push(cname(t)+" only works in "+tscn(t)+". This game is "+s+".")});
 if(e){e.hidden=!(cl.length&&man);e.innerHTML=cl.length?'<span class="ic">'+WARN+'</span><span>'+cl.map(function(t){return '<b>'+esc(cname(t))+'</b> only works in <b>'+esc(tscn(t))+'</b>.'}).join(" ")+' This game is '+esc(s)+'. Change the scenario or swap the card to save.</span>':""}
 document.querySelectorAll("#pool-"+c+" input[name^=pt-]").forEach(function(x){x.closest("label").classList.toggle("scx",scnClash(x.value)&&!scnOld(c,x.value))});
 DK[c].bad=all.filter(function(x){return!/^Choose a player or enter a new name\./.test(x)}); // unit and card problems only: these lock Played, the hand draw and the score tracker
 if(f.elements[c+"v"].value.trim()==="")all.push("Enter a VP score.");
 var shown=man?all.filter(function(x){return!/ only works in .+\. This game is /.test(x)}):all,ce=$("#chk-"+c);
 ce.textContent=(shown.length?shown.join("\n"):all.length?"Can’t save yet: see the scenario warning above.":"Deck is valid.")+(note||"");ce.className="chk"+(all.length?"":" ok");return all}
// a side with invalid units or cards can't mark played cards, draw a hand or use the score tracker
function sideBad(c){var d=DK[c];return $("#gf")&&d&&d.bad?d.bad:[]}
function gameBad(){return sideBad("red").length>0||sideBad("blue").length>0}
function lockTxt(c){return(c==="red"?"Red":"Blue")+"’s squad has problems (shown under it). Fix them to mark played cards."}
function lockPaint(){var f=$("#gf");if(!f)return;["red","blue"].forEach(function(c){var b=sideBad(c).length>0;document.querySelectorAll("#pool-"+c+" input[name^=pp-]").forEach(function(x){x.disabled=b;x.closest("label").classList.toggle("lk",b)})});
 UI.paint();if(window.ST)ST.paint();if(window.HD)HD.paint()}
document.addEventListener("change",function(e){var t=e.target;if(t&&t.form&&t.form.id==="gf")setTimeout(lockPaint,0)});
function gameChkAgain(c){var d=DK[c];return d?gameChk(c,d.p,d.ts,d.note):[]}
function scnErr(){var f=$("#gf"),e=$("#scnerr");if(!f||!e)return;var bad=!f.elements.s.value;e.hidden=!bad;f.elements.s.classList.toggle("bad",bad)}
function regCheck(reg){var F=FMT[reg.fmt||"cc"].reg,out={sq:[],all:[]},U={},T={};
 reg.regs.forEach(function(q,i){var p=[],us=q.u.filter(Boolean),ts=q.t.filter(Boolean),uc={},tc={};
  if(us.length!==F.u)p.push("Choose "+F.u+" units ("+us.length+" so far).");
  if(ts.length!==F.t)p.push("Choose "+F.t+" tactics cards ("+ts.length+" so far).");
  us.forEach(function(u){var k=u;uc[k]=(uc[k]||0)+1;if(uc[k]===2&&!isMP(u))p.push(k+" can only be in a squad once because it isn’t Mass Produced.");(U[k]=U[k]||{mp:isMP(u),q:[]});if(U[k].q.indexOf(i)<0)U[k].q.push(i)});
  ts.forEach(function(t){var k=cname(t);tc[k]=(tc[k]||0)+1;if(tc[k]===2)p.push(k+" is chosen more than once.");(T[k]=T[k]||[]);if(T[k].indexOf(i)<0)T[k].push(i)});
  us.forEach(function(u,j){if(isCar(u)&&us.map(cname).indexOf(cname(u))===j)p.push(cname(u)+" is a Carrier. Carriers are only used in 5v5 games, and the Challenger Cup is 3v3.")});
  ts.forEach(function(t){if(!inPool(t))p.push(cname(t)+" can’t go in a tournament list: it only works in "+tscn(t)+", which isn’t in the Challenger Cup scenario pool ("+poolTxt()+").")});
  out.sq.push(p.concat(traitProbs(us,ts,"this squad’s")))});
 var nm=function(a){return a.map(function(i){return qn(reg.regs[i],i)}).join(" and ")};
 Object.keys(U).forEach(function(k){var o=U[k];if(o.q.length>1)out.all.push(k+" is in "+nm(o.q)+(o.mp?". A Mass Produced unit can be in only one squad of a tournament list.":". Units can’t be repeated across the squads of a tournament list."))});
 Object.keys(T).forEach(function(k){if(T[k].length>1)out.all.push(k+" is in "+nm(T[k])+". Tactics cards can’t be repeated across the squads of a tournament list.")});
 out.ok=!out.all.length&&out.sq.every(function(p){return!p.length});return out}
function tsOk(r){return regCheck(r).ok}
// a registration can be picked in Log game when it's valid, or when the game being edited already uses it on that side
// (registrations saved before a rule change, such as the scenario pool, stay linked to their games)
function tsUse(r,c){return tsOk(r)||!!(ge&&S.games.some(function(g){return g.id===ge&&g[c]&&g[c].ts===r.id}))}
function tsGames(id){return S.games.filter(function(g){return g.red.ts===id||g.blue.ts===id})}
function tsRec(id,q){var r={n:0,w:0,l:0,d:0};S.games.forEach(function(g){var z=win(g);["red","blue"].forEach(function(c){if(g[c].ts!==id)return;if(q&&sqOf(id,g,c)!==q)return;r.n++;if(z===c)r.w++;else if(z==="draw")r.d++;else if(z)r.l++})});return r}
// how often each card of a registered squad was left out of the 3 + 9 actually played
function leftOut(reg,q){var m={},n=0;S.games.forEach(function(g){["red","blue"].forEach(function(c){var x=g[c];if(x.ts!==reg.id||sqOf(reg,g,c)!==q)return;n++;
 var rest=x.u.concat(x.t);q.u.concat(q.t).forEach(function(k){var j=rest.indexOf(k);if(j>=0)rest.splice(j,1);else m[k]=(m[k]||0)+1})})});
 return{n:n,top:Object.keys(m).sort(function(a,b){return m[b]-m[a]||a.localeCompare(b)}).slice(0,4).map(function(k){return cname(k)+" ×"+m[k]})}}
function rdSel(name,list,v){return '<select name="'+name+'">'+list.map(function(rd){return '<option value="'+rd+'"'+(rd===v?" selected":"")+'>'+RDN[rd]+'</option>'}).join("")+(window.SM?SM.options():"")+'</select>'}
function chips(a){return a.map(function(n){return '<span class="chip ty-'+ty(n)+'">'+esc(n)+"</span>"}).join("")}

function vTour(){
 if(tse===null&&tsv){var tv0=UI.tsView(tsv);if(tv0)return tv0}
 if(tse!==null){var r=tsBy(tse);
  var pan=[0,1,2].map(function(i){var h="",k;for(k=0;k<4;k++)h+='<div class="ur">'+sel("q"+i+"u"+k,PX.us(S.lib.u),"Unit "+(k+1))+'</div>';var tt="";for(k=0;k<12;k++)tt+=selT("q"+i+"t"+k,PX.ts(S.lib.t),"Card "+(k+1));
   return '<section class="side tsq"><h3>Squad '+(i+1)+'</h3><label>Squad name<input name="q'+i+'n" autocomplete="off" placeholder="For example Zeon swarm"></label>'
   +(S.squads.length?'<label>Start from a saved squad<select data-a="tfrom" data-q="'+i+'"><option value="">Pick a saved squad (optional)</option>'+abcBy(S.squads,"name").map(function(s){return '<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>'}).join("")+'</select></label>':'')
   +UI.prow("tf","q"+i,"u",4,"Units",1)+UI.prow("tf","q"+i,"t",12,"Tactics",1)+'<div class="slots" hidden><fieldset><legend>Units (4)</legend>'+h+'</fieldset><fieldset><legend>Tactics cards (12)</legend>'+tt+'</fieldset></div><p class="chk" id="tchk-'+i+'"></p></section>'}).join("");
  return '<h2>'+(r?"Edit tournament squads":"New tournament squads")+'</h2><form id="tf"><div class="top"><label>List name<input name="tn" required autocomplete="off" placeholder="For example Challenger Cup, March"></label><label>Format<select name="tfmt"><option value="cc">Challenger Cup</option></select></label></div>'
  +'<p class="mute">Build 3 squads of 4 units and 12 tactics cards. No unit or tactics card can be in more than one squad, and a Mass Produced unit can repeat only inside one squad. Units with the same name but different card numbers count as different units. Every trait card needs a unit with that trait in its squad. Cards you can’t add are listed under Unavailable in the picker.</p><p class="chk" id="tchk-all"></p><div class="tsqs">'+pan+'</div><label>Notes<textarea name="tnote" class="note" placeholder="Meta notes, matchups, plans for each round"></textarea></label><div class="acts"><button class="go">Save list</button> <button type="button" class="sm" data-a="tscancel">Cancel</button></div></form>'}
 var h='<h2>Tournament lists</h2><p class="mute">Build your 3 Challenger Cup squads here as a tournament list (4 units and 12 tactics cards each), then pick the list when you log a Challenger Cup game. You can save a list before it’s finished, but it can’t be used in Log game until it’s valid.</p><p class="acts"><button class="go" data-a="tsnew">New tournament list</button> <button class="sm" data-a="shimp">Import</button></p>';
 var L=S.tsq||[];if(!L.length)return h+'<p class="empty">No tournament lists yet.</p>';
 return h+L.map(function(r){var ok=tsOk(r);return '<article class="sqc"><button class="sqo" data-a="tsview" data-i="'+esc(r.id)+'"><span class="sqt"><span><b>'+esc(r.name)+'</b><span class="'+(ok?"rec":"bad")+'">'+(ok?"Valid":"Not valid")+'</span><span class="mute"> · '+recTxt(tsRec(r.id))+'</span>'+colBadge([].concat.apply([],r.regs.map(function(q){return q.u})),[].concat.apply([],r.regs.map(function(q){return q.t})))+'</span></span>'
  +'<span class="tsn">'+r.regs.map(function(q,i){return '<span><b>'+esc(qn(q,i))+'</b> <span class="mute">'+q.u.filter(Boolean).length+' units · '+q.t.filter(Boolean).length+' tactics</span></span>'}).join("")+'</span></button>'
  +'<div class="sqa"><button class="go" data-a="shts" data-i="'+esc(r.id)+'">Share code</button><button class="sm" data-a="tsedit" data-i="'+esc(r.id)+'">Edit</button><button class="sm" data-a="tscopy" data-i="'+esc(r.id)+'">Copy</button><button class="sm" data-a="pdfts" data-i="'+esc(r.id)+'">PDF</button><button class="sm" data-a="tsdel" data-i="'+esc(r.id)+'">'+(arm==="t"+r.id?"Sure?":"Delete")+'</button></div></article>'}).join("")}
function readTf(f){var e=f.elements,g=function(n){return e[n]?e[n].value.trim():""};
 return{name:g("tn"),fmt:g("tfmt")||"cc",note:g("tnote"),regs:[0,1,2].map(function(i){var u=[],t=[],k;for(k=0;k<4;k++)u.push(g("q"+i+"u"+k));for(k=0;k<12;k++)t.push(g("q"+i+"t"+k));var q={n:g("q"+i+"n"),u:u.filter(Boolean),t:t.filter(Boolean)},o=tse&&tsBy(tse),oq=o&&o.regs[i];if(oq&&oq.r)q.r=oq.r;if(oq&&oq.c)q.c=oq.c;return q})}} // keep old round tags so games logged before still find their squad
function fillTs(){var r=tsBy(tse),f=$("#tf");if(!r||!f)return;var e=f.elements;e.tn.value=r.name||"";e.tfmt.value=r.fmt||"cc";e.tnote.value=r.note||"";
 r.regs.forEach(function(q,i){e["q"+i+"n"].value=q.n||"";var k;for(k=0;k<4;k++)e["q"+i+"u"+k].value=q.u[k]||"";for(k=0;k<12;k++)e["q"+i+"t"+k].value=q.t[k]||""})}
// grey out and move to the bottom: cards already used (in any squad), tactics whose trait no unit in that squad has, and tactics tied to a scenario outside the pool
function tOpts(f){var e=f.elements,i,k,j,us=[],ts=[];
 for(i=0;i<3;i++){us.push([]);ts.push([]);for(k=0;k<4;k++)us[i].push(e["q"+i+"u"+k].value);for(k=0;k<12;k++)ts[i].push(e["q"+i+"t"+k].value)}
 var where=function(L,n,si,sk,nm){for(var a=0;a<3;a++)for(var b=0;b<L[a].length;b++)if((a!==si||b!==sk)&&L[a][b]&&(nm?nm(L[a][b]):L[a][b])===n)return a;return-1};
 var order=function(s){var cur=s.value;[].slice.call(s.options,1).sort(function(a,b){return(a.disabled-b.disabled)||(a.dataset.i-b.dataset.i)}).forEach(function(o){s.appendChild(o)});s.value=cur};
 var why=function(a,si){return a===si?"already chosen":"in "+qn({n:e["q"+a+"n"].value.trim()},a)};
 for(i=0;i<3;i++){var tr={},open=false;us[i].forEach(function(u){if(!u)return;if(!UT[u])open=true;else UT[u].forEach(function(x){tr[x]=1})});
  for(k=0;k<4;k++){var s=e["q"+i+"u"+k];for(j=1;j<s.options.length;j++){var o=s.options[j],a=o.value===s.value?-1:where(us,o.value,i,k);
    if(a===i&&isMP(o.value))a=-1; // a Mass Produced unit can repeat inside its own squad
    var cw=a<0&&o.value!==s.value?colWhy(o.value,us[i].filter(function(x,j){return j!==k&&x===o.value}).length):""; // collection switch (squad building only)
    if(a<0&&!cw&&o.value!==s.value&&isCar(o.value))cw="Carrier: 5v5 only"; // Challenger Cup is 3v3
    o.disabled=a>=0||!!cw;o.textContent=a>=0?"⬜ "+o.dataset.n+" ("+why(a,i)+")":cw?"⬜ "+o.dataset.n+" ("+cw+")":o.dataset.n}order(s)}
  for(k=0;k<12;k++){var t=e["q"+i+"t"+k];for(j=1;j<t.options.length;j++){var p=t.options[j],r=p.dataset.r,need=!!r&&!open&&!tr[r],b=p.value===t.value?-1:where(ts,cname(p.value),i,k,cname);
    var sx=!inPool(p.value),cw2=!sx&&!need&&b<0&&p.value!==t.value?colWhy(p.value,0):"";p.disabled=sx||need||b>=0||!!cw2;p.textContent=sx?"⬜ "+p.dataset.n+" ("+tscn(p.value)+" only)":need?"⬜ "+p.dataset.n+" (needs "+r+")":b>=0?"⬜ "+p.dataset.n+" ("+why(b,i)+")":cw2?"⬜ "+p.dataset.n+" ("+cw2+")":p.dataset.l}order(t)}}}
function tChk(){var f=$("#tf");if(!f)return null;tOpts(f);var c=regCheck(readTf(f));
 f.querySelectorAll("select[data-k=t]").forEach(function(s){s.className=ty(s.value)?"ty-"+ty(s.value):""});
 var rd=readTf(f);c.sq.forEach(function(p,i){var cp=colProbs(rd.regs[i].u,rd.regs[i].t);p=p.concat(cp);var e=$("#tchk-"+i);e.textContent=p.length?p.join("\n"):"Squad is valid.";e.className="chk"+(p.length?"":" ok")});
 var a=$("#tchk-all");a.textContent=c.all.length?c.all.join("\n"):(c.ok?"Tournament list is valid.":"");a.className="chk"+(c.all.length?"":" ok");return c}

// Log game: Challenger Cup pool (the round's 4 + 12, untick 1 unit and 3 tactics)
// Pools: a registered squad's 4 + 12 shown as tick boxes, used by Challenger Cup games,
// Friendly games that pick a tournament squad or a saved 4 + 12 squad, and the Squads editor ("sq")
function pform(c){return $(c==="sq"?"#sf":"#gf")}
function tsqOpts(){var h="";(S.tsq||[]).forEach(function(r){r.regs.forEach(function(q,i){if(q.u.length||q.t.length)h+='<option value="ts|'+esc(r.id)+'|'+i+'">'+esc(r.name+" · "+qn(q,i))+'</option>'})});return h}
function tsqPick(v){var m=/^ts\|(.+)\|(\d)$/.exec(v||"");if(!m)return null;var r=tsBy(m[1]);return r&&r.regs[+m[2]]||null}
function poolKey(c){var f=pform(c);if(!f)return"";if(c==="sq")return(f.elements.sqts||{}).value||"";if(f.elements.fmt.value==="cc"){var s=f.elements[c+"ts"],w=f.elements[c+"tq"];return(s&&s.value||"")+"|"+(w&&w.value||"")}var q=f.elements[c+"sq"];return q?q.value:""}
// the saved 4 + 12 squad (five.js) picked for a Log game side, or null
function poolSq(c){var f=pform(c);if(!f||c==="sq"||f.elements.fmt.value==="cc"||!f.elements[c+"sq"])return null;var q=sqBy(f.elements[c+"sq"].value);return q12(q)?q:null}
// true when a game side's cards all come from that squad (false once the squad was edited since)
function x4Has(q,x){var rest=q.u.concat(q.t);return x.u.concat(x.t).every(function(n){var j=rest.indexOf(n);if(j<0)return false;rest.splice(j,1);return true})}
function poolReg(c){var f=pform(c);if(!f)return null;
 if(c==="sq")return f.elements.sqts?tsqPick(f.elements.sqts.value):null;
 var s4=poolSq(c);if(s4)return{n:s4.name,u:s4.u,t:s4.t};
 if(f.elements.fmt.value!=="cc")return f.elements[c+"sq"]?tsqPick(f.elements[c+"sq"].value):null;
 var s=f.elements[c+"ts"],w=f.elements[c+"tq"];if(!s||!s.value||!w||w.value==="")return null;var r=tsBy(s.value);return r&&tsUse(r,c)?r.regs[+w.value]||null:null}
// Log game: the Squad dropdown under Tournament list, filled from the chosen list; v = squad index to select
function tqFill(c,v){var f=$("#gf");if(!f)return;var s=f.elements[c+"ts"],w=f.elements[c+"tq"],l=$("#tqw-"+c);if(!s||!w)return;var r=s.value&&tsBy(s.value);
 w.innerHTML=r?r.regs.map(function(q,i){return '<option value="'+i+'">'+esc(qn(q,i))+'</option>'}).join(""):"";if(l)l.hidden=!r;if(r)w.value=String(v!=null&&r.regs[+v]?+v:0)}
function refreshPool(c,u,t,pl){var f=pform(c);if(!f)return;var q=poolReg(c),pe=$("#pool-"+c),me=$("#man-"+c);if(!pe)return;
 if(!q){pe.hidden=true;pe.innerHTML="";pe.dataset.k="";me.hidden=false;return}
 var key=poolKey(c);me.hidden=true;pe.hidden=false;if(pe.dataset.k===key&&!u)return;pe.dataset.k=key;
 var ru=(u||q.u).slice(),rt=(t||q.t).slice(),rp=(pl||[]).slice(),on=function(rest,k){var j=rest.indexOf(k);if(j<0)return false;rest.splice(j,1);return true},game=c!=="sq";
 pe.innerHTML='<p class="mute">'+esc(q.n||"Tournament squad")+': untick 1 unit<span class="ptx"> and 3 tactics cards</span>'+(game?" you didn’t play":" to leave 3 + 9")+'.</p><fieldset><legend>Units (3 of 4)</legend>'+q.u.map(function(n,i){return '<label class="pk"><input type="checkbox" name="pu-'+c+'-'+i+'" value="'+esc(n)+'"'+(on(ru,n)?" checked":"")+'> '+up(n)+'</label>'}).join("")
 +'</fieldset><fieldset class="ptf"><legend>Tactics cards (9 of 12)'+(game?' · tick Played for cards used this game':'')+'</legend>'+q.t.map(function(n,i){var inn=on(rt,n);return '<div class="pkr"><label class="pk ty-'+ty(n)+'"><input type="checkbox" name="pt-'+c+'-'+i+'" value="'+esc(n)+'"'+(inn?" checked":"")+'> '+(EM[ty(n)]||"")+esc(n)+'</label>'+(game?'<label class="ply"><input type="checkbox" name="pp-'+c+'-'+i+'"'+(inn&&on(rp,n)?" checked":"")+'> Played</label>':'')+'</div>'}).join("")+'</fieldset>'}
function poolPick(c,k){return[].slice.call(document.querySelectorAll("#pool-"+c+" input[name^=p"+k+"-]:checked")).map(function(x){return x.value})}
// played tactics: manual rows (c+"pl"+i next to c+"t"+i) or pool rows (pp- next to pt-)
function playedOf(c){var f=$("#gf"),a=[],i;if(poolReg(c)){document.querySelectorAll("#pool-"+c+" input[name^=pt-]").forEach(function(x,j){var p=f.elements["pp-"+c+"-"+j];if(x.checked&&p&&p.checked)a.push(x.value)});return a}
 for(i=0;i<9;i++){var s=f.elements[c+"t"+i],p2=f.elements[c+"pl"+i];if(s&&s.value&&p2&&p2.checked)a.push(s.value)}return a}
function setPlayed(c,pl){var f=$("#gf"),rest=(pl||[]).slice();for(var i=0;i<9;i++){var s=f.elements[c+"t"+i],p=f.elements[c+"pl"+i];if(!p)continue;var j=rest.indexOf(s.value);p.checked=!!s.value&&j>=0;if(j>=0)rest.splice(j,1)}}
function poolDeck(c){var f=pform(c),p=[],us=poolPick(c,"u"),nt=c!=="sq"&&ntOn(c),ts=nt?[]:poolPick(c,"t"),dup=null,rd="";
 if(c!=="sq"){var ps=f.elements[c+"p"],pn=f.elements[c+"pn"];pn.hidden=ps.value!=="__new";if(!(ps.value==="__new"?pn.value.trim():ps.value))p.push("Choose a player or enter a new name.")}
 if(us.length!==3)p.push("Tick 3 units ("+us.length+" ticked).");if(!nt&&ts.length!==9)p.push("Tick 9 tactics cards ("+ts.length+" ticked).");
 p=p.concat(traitProbs(us,ts,"your chosen"));p=p.concat(carProbs(us));
 if(c!=="sq"&&fsz(c)===5)p.push("This is a 3v3 squad, and this is a 5v5 game. Pick a 5v5 squad.");
 if(c!=="sq"&&window.CW){p=p.concat(CW.probs(c,us,ts));CW.logWarn(c,us,ts)}
 if(c!=="sq"&&f.elements.fmt.value==="cc"){var id=f.elements[c+"ts"].value;rd=f.elements.rd.value;dup=S.games.filter(function(g){return g.id!==ge&&g.rd===rd&&(g.red.ts===id||g.blue.ts===id)})[0]}
 var dn=dup?"\nNote: "+RDN[rd]+" for this tournament list is already logged ("+dup.d+").":"";if(c!=="sq")return gameChk(c,p,ts,dn);
 var e=$("#chk-"+c);e.textContent=(p.length?p.join("\n"):"Squad is valid.")+dn;e.className="chk"+(p.length?"":" ok");return p}
// "save this squad" box in Log game: hidden when the side is exactly a squad from the Squads list
function svUI(c){var f=$("#gf"),w=$("#svw-"+c);if(!f||!w)return;var s=f.elements[c+"sq"],q=s&&sqBy(s.value),same0=q&&!poolReg(c)&&same(q.u,pick(f,c,MAXU,"u"))&&same(q.t,pick(f,c,9,"t"))&&(q.cr||"")===crOf(f,c);w.hidden=!!same0||!!poolSq(c);
 f.elements[c+"svn"].hidden=!f.elements[c+"sv"].checked}
// show the right squad source and tie question for the game type
function fmtUI(){var f=$("#gf");if(!f)return;var cc=f.elements.fmt.value==="cc";$("#rdw").hidden=!cc;
 ["red","blue"].forEach(function(c){var a=$("#sqw-"+c),b=$("#tsw-"+c);if(a)a.hidden=cc;if(b)b.hidden=!cc;refreshPool(c);deck(c);svUI(c)});if(window.SM)SM.logUI();gszUI()}

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 if(b.dataset.t){tse=null;return}
 var a=b.dataset.a,i=b.dataset.i;
 if(a==="tsnew"){tse="";go("tour")}
 if(a==="ts2sq"){var v0=b.dataset.v;sqe="";go("sq");var sf=$("#sf");if(sf&&sf.elements.sqts){sf.elements.sqts.value=v0;var tq=tsqPick(v0),rr=tsBy(v0.split("|")[1]);sf.elements.sqn.value=rr&&tq?rr.name+" · "+qn(tq,+v0.split("|")[2]):"";refreshPool("sq");deck("sq")}}
 if(a==="tsedit"){tse=i;go("tour")}
 if(a==="tscancel"){tse=null;go("tour")}
 if(a==="tscopy"){var r=tsBy(i),c=JSON.parse(JSON.stringify(r));c.id=ago()+"c";c.m=now();c.name=r.name+" (copy)";S.tsq.push(c);save();tse=c.id;go("tour","Copied. Change it and save.")}
 if(a==="tsdel"){if(arm!=="t"+i){arm="t"+i;return R()}S.del[i]=now();S.tsq=S.tsq.filter(function(r){return r.id!==i});arm="";save();say("Deleted.");R()}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="hft"){hft=t.value;return R()}
 if(t.id==="sft"){sft=t.value;return R()}
 if(t.form&&t.form.id==="tf"){if(t.dataset.a==="tfrom"){var s=sqBy(t.value),f=t.form,q=t.dataset.q,k;if(s){for(k=0;k<4;k++)f.elements["q"+q+"u"+k].value=s.u[k]||"";for(k=0;k<12;k++)f.elements["q"+q+"t"+k].value=s.t[k]||"";if(!f.elements["q"+q+"n"].value)f.elements["q"+q+"n"].value=s.name}t.value=""}tChk();return}
 if(t.form&&t.form.id==="sf"&&t.name==="sqts"){x4Fill();refreshPool("sq");deck("sq");return}
 if(t.form&&t.form.id==="sf"&&/^p[ut]-sq-\d+$/.test(t.name||"")){deck("sq");return}
 if(t.form&&t.form.id==="gf"){if(t.dataset.a==="usq"){refreshPool(t.dataset.c);setTimeout(function(){svUI(t.dataset.c)});return}
  var sm=/^(red|blue)(sv|[ut]\d)$/.exec(t.name||"");if(sm)svUI(sm[1]);
  if(t.name==="fmt")return fmtUI();
  if(t.name==="rd"){refreshPool("red");refreshPool("blue");deck("red");deck("blue");return}
  var m=/^(red|blue)ts$/.exec(t.name);if(m){tqFill(m[1]);refreshPool(m[1]);deck(m[1]);return}
  m=/^(red|blue)tq$/.exec(t.name);if(m){refreshPool(m[1]);deck(m[1]);return}
  m=/^p[ut]-(red|blue)-\d+$/.exec(t.name);if(m)deck(m[1])}
});
document.addEventListener("submit",function(e){var f=e.target;if(f.id!=="tf")return;e.preventDefault();
 var r=readTf(f),c=regCheck(r);r.regs.forEach(function(q){q.u=abc(q.u);q.t=abc(q.t)});r.id=tse||ago();r.m=now();if(!r.note)delete r.note;
 if(tse)S.tsq=S.tsq.map(function(x){return x.id===tse?r:x});else S.tsq.push(r);
 tse=null;save();go("tour",c.ok?"Tournament list saved.":"Saved, but it isn’t valid yet. Fix the problems before using it in Log game.")});
