// Collection: how many copies of each released set you own (S.col.s, e.g. {ST01:2,DX01:1}) and the
// switch that limits squad building to those cards (S.col.on). Only squad building uses it: the
// Squads editor and Tournament registrations. Log game, Test draw, History and Stats never do.
// Tactics cards count as owned when any owned set has a card with the same name (reprints count).
// Units are matched by card number: the 3 Gundams are 3 different units (see ckey). The number of
// copies only matters for Mass Produced units, the one kind that can repeat in a squad.
// The set list is built from the card numbers, so a set added by a card re-scrape appears by itself.
// Loaded after tour.js and before ui.js; app.js, tour.js and ui.js call these functions.
var SETP={ST:"Starter Set",DX:"Deluxe Set",EX:"Expansion Pack",PA:"Paint Pack"},SETO=["ST","DX","EX","PA"],COLMAX=9,COLX=null;
function colS(){var c=S.col;if(!c||typeof c!=="object")c=S.col={s:{},on:false,m:0};if(!c.s||typeof c.s!=="object")c.s={};return c}
function setOf(k){return String(k||"").split("-")[0]}
function setName(c){var m=/^([A-Z]+)0*(\d+)$/.exec(c);return m&&SETP[m[1]]?SETP[m[1]]+" "+(m[2].length<2?"0":"")+m[2]:c}
// what a card is matched on: units by full name with card number, tactics cards by name
function ckey(n){return upk(n)?n:cname(n)}
// every set's cards, and for each card name how many of that card each set holds
function colIdx(){if(COLX)return COLX;var sets={},nm={};
 var add=function(k,name,kind){var c=setOf(k),s=sets[c]||(sets[c]={u:[],t:[]});s[kind].push(k);var e=nm[name]||(nm[name]={k:kind,s:{}});e.s[c]=(e.s[c]||0)+1};
 SEED.forEach(function(n){var k=upk(n);if(k)add(k,ckey(n),"u")});
 TAC.forEach(function(r){r=r.split("|");add(r[0],r[1],"t")});
 var rank=function(c){var m=/^([A-Z]+)(\d+)$/.exec(c),i=m?SETO.indexOf(m[1]):-1;return[i<0?99:i,m?+m[2]:0]};
 var order=Object.keys(sets).sort(function(a,b){var x=rank(a),y=rank(b);return x[0]-y[0]||x[1]-y[1]||a.localeCompare(b)});
 return COLX={sets:sets,nm:nm,order:order}}
// unit cards without the extra "A" cards (such as Zeong Head), for counting and pictures
function mainU(s){return s.u.filter(function(k){return!/A$/.test(k)})}
function colOn(){return!!colS().on}
function setCopies(c){var v=+colS().s[c];return v>0?Math.min(COLMAX,Math.floor(v)):0}
// how many of this card you own; cards the app can't place in a set (typed into the lists by hand) count as owned
function copies(n){var e=colIdx().nm[ckey(n)];if(!e)return Infinity;var t=0;for(var c in e.s)t+=setCopies(c)*e.s[c];return t}
function owned(n){return copies(n)>0}
function colSets(n){var e=colIdx().nm[ckey(n)];return e?Object.keys(e.s).join(", "):""}
// the reason shown in the picker's Unavailable list (and on the hidden dropdown option), or "" if the card can be added
// cnt = how many of this card the squad already has, not counting the slot being filled
function colWhy(n,cnt){if(!colOn())return"";var c=copies(n);if(!c)return"not in your collection · "+colSets(n);if(cnt>=c&&isMP(n))return"you own "+c;return""}
// cards of a squad that the collection doesn't cover: each card name once, with how many are missing
function colMiss(us,ts){var out=[],seen={},cnt={};us.concat(ts).forEach(function(n){var k=ckey(n);cnt[k]=(cnt[k]||0)+1});
 us.concat(ts).forEach(function(n){var k=ckey(n);if(seen[k])return;seen[k]=1;var c=copies(n);if(cnt[k]>c)out.push({n:n,k:k,have:c,need:cnt[k]})});return out}
function colProbs(us,ts){if(!colOn())return[];return colMiss(us,ts).map(function(x){return x.have?"You own "+x.have+" "+x.k+", but this squad has "+x.need+".":x.k+" isn’t in your collection ("+colSets(x.n)+")."})}
function colBadge(us,ts){if(!colOn())return"";var n=colMiss(us,ts).length;return n?' <i class="colb">'+n+' not owned</i>':""}
function colNote(us,ts){if(!colOn())return"";var L=colMiss(us,ts);if(!L.length)return"";var sets=[];L.forEach(function(x){colSets(x.n).split(", ").forEach(function(s){if(s&&sets.indexOf(s)<0)sets.push(s)})});
 return '<p class="colnote"><b>'+L.length+(L.length===1?" card isn’t":" cards aren’t")+' in your collection</b> ('+esc(sets.join(", "))+'): '+L.map(function(x){return esc(x.k)+(x.have?" (you own "+x.have+")":"")}).join(", ")+'. It can still be logged. Edit it to swap them out.</p>'}
function colSum(){var I=colIdx(),n=I.order.filter(setCopies).length;return n?n+" of "+I.order.length+" sets":"No sets chosen yet"}
function colTally(kind){var I=colIdx(),a=0,b=0;Object.keys(I.nm).forEach(function(k){var e=I.nm[k];if(e.k!==kind)return;b++;for(var c in e.s)if(setCopies(c)){a++;break}});return a+" of "+b}
function colSet(c,v){var o=colS();v=Math.max(0,Math.min(COLMAX,v));if(v)o.s[c]=v;else delete o.s[c];o.m=now();save()}
function colToggle(){var o=colS();o.on=!o.on;o.m=now();save()}
function swBtn(on,a,label){return '<button type="button" class="sw'+(on?" on":"")+'" data-a="'+a+'" role="switch" aria-checked="'+on+'" aria-label="'+esc(label)+'"><i></i></button>'}
function vCol(){var I=colIdx(),on=colOn();
 return '<h2>Collection</h2><p class="mute">Set how many of each set you own. Turn on the switch to build squads only from cards you have.</p>'
 +'<section class="card colsw"><div><b>Build squads from my collection</b><span class="mute">Squads and tournament squads list cards you don’t own under Unavailable. Log game is never limited.</span></div>'+swBtn(on,"colsw","Build squads from my collection")+'</section>'
 +'<div class="tiles t3"><div class="tile"><b>'+I.order.filter(setCopies).length+' of '+I.order.length+'</b><span>Sets owned</span></div><div class="tile"><b>'+colTally("u")+'</b><span>Units</span></div><div class="tile"><b>'+colTally("t")+'</b><span>Tactics</span></div></div>'
 +'<h3>Released sets</h3>'+I.order.map(function(c){var s=I.sets[c],n=setCopies(c);
  return '<div class="setr'+(n?"":" off")+'"><div class="sn"><b><span class="code">'+esc(c)+'</span>'+esc(setName(c))+'</b><span>'+mainU(s).length+(mainU(s).length===1?" unit":" units")+' · '+s.t.length+' tactics</span></div>'
  +'<div class="stp" role="group" aria-label="Copies of '+esc(c)+'"><button type="button" data-a="colm" data-v="'+esc(c)+'" aria-label="One fewer '+esc(c)+'"'+(n?"":" disabled")+'>−</button><b aria-live="polite">'+(n?"×"+n:"None")+'</b><button type="button" data-a="colp" data-v="'+esc(c)+'" aria-label="One more '+esc(c)+'"'+(n>=COLMAX?" disabled":"")+'>+</button></div>'
  +'<div class="sst">'+mainU(s).slice(0,3).map(function(k){return '<img src="img/'+esc(k)+'.jpg" alt="" loading="lazy" decoding="async">'}).join("")+'</div></div>'}).join("")
 +'<p class="mute">Owning 2 copies of a set lets you field 2 of its Mass Produced units. New sets appear here when the card lists are updated.</p>'}
// re-check whichever squad editor is open after the switch or a count changes
function colRecheck(){if($("#sf"))deck("sq");if($("#tf"))tChk()}
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a,c=b.dataset.v;
 if(a==="colsw"){colToggle();return R()}
 if(a==="colp"||a==="colm"){colSet(c,setCopies(c)+(a==="colp"?1:-1));return R()}
});
