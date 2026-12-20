// Rules tab: the Official Core Rulebook (rules.js) as topic pages, Bandai's official Q&A (qa.js)
// open under each rule and by topic or set, glossary words that open a sheet, and one search over all of it.
// A topic page is a whole chapter with every section inline; Gameplay is too long for one page,
// so each of its level-2 sections is a topic page of its own.
(function(){
var RB=window.RB,QA=window.QA;
var st={v:"toc",id:"",at:"",cat:"",set:"",q:"",hl:"",open:{}},back=[],LAST="ga-rules-last";
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var dec=document.createElement("textarea");
function txt(h){dec.innerHTML=String(h).replace(/<br\s*\/?>/gi,"\n").replace(/<[^>]+>/g,"");return dec.value}
function fmtDate(d){var p=d.split("-");return +p[2]+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+p[1]-1]+" "+p[0]}
// hand-written extra rules (rules-extra.js): text added below a rulebook section, or new sections
var RBX=window.RBX||{src:{},list:[]};
function xsrc(e){return RBX.src[e.src]||{t:"Supplementary rules",d:""}}
RBX.list.forEach(function(e){var i=-1;RB.secs.some(function(s,j){if(s.id===(e.after||e.id)){i=j;return true}});if(i<0)return;
 if(e.after)RB.secs.splice(i+1,0,{id:e.id,t:e.t,l:e.l,p:0,h:"",x:e.x,xs:[e]});
 else{var s=RB.secs[i];(s.xs=s.xs||[]).push(e);s.x+=" "+e.x}});
function pg(s){return s.p?"p."+s.p:"Extra"}
function xtra(s){return(s.xs||[]).map(function(e){var c=xsrc(e);return '<p class="rxsrc">'+(s.p?"Also in the ":"From the ")+(c.u?'<a href="'+esc(c.u)+'" target="_blank" rel="noopener">'+esc(c.t)+'</a>':esc(c.t))+(c.d?" · added "+fmtDate(c.d):"")+'</p><div class="rtxt rxtra">'+e.h+'</div>'}).join("")}
var SEC={},KIDS={},ORDER=[];
(function(){var stack=[];RB.secs.forEach(function(s){SEC[s.id]=s;ORDER.push(s.id);
 while(stack.length&&stack[stack.length-1].l>=s.l)stack.pop();s.par=stack.length?stack[stack.length-1].id:"";s.ch=stack.length?stack[0].id:s.id;
 if(s.par)(KIDS[s.par]=KIDS[s.par]||[]).push(s.id);stack.push(s)})})();
function desc(id){var o=[];(KIDS[id]||[]).forEach(function(k){o.push(k);o=o.concat(desc(k))});return o}
// topic pages, in book order
var SPLIT={gameplay:1},TOPICS=[],ISTOP={};
RB.secs.forEach(function(s){if(s.l!==1||s.id==="glossary")return;(SPLIT[s.id]?(KIDS[s.id]||[]):[s.id]).forEach(function(id){TOPICS.push(id);ISTOP[id]=1})});
function topicOf(id){var s=SEC[id];while(s&&!ISTOP[s.id])s=SEC[s.par];return s?s.id:(SPLIT[id]&&KIDS[id]?KIDS[id][0]:"")}
// plain text for search
QA.list.forEach(function(x){x.qt=txt(x.q);x.at=txt(x.a);x.lc=(x.qt+" "+x.at).toLowerCase()});
RB.secs.forEach(function(s){s.lc=(s.t+" "+s.x).toLowerCase()});
RB.gl.forEach(function(g){g.x=txt(g.h);g.lc=(g.t+" "+g.x).toLowerCase()});
var GL={};RB.gl.forEach(function(g){GL[g.id]=g});
function qaFor(id){return QA.list.filter(function(x){return x.r.indexOf(id)>=0})}
function qaDeep(id){var ids=[id].concat(desc(id));return QA.list.filter(function(x){return x.r.some(function(r){return ids.indexOf(r)>=0})})}
function cats(){var m={};QA.list.forEach(function(x){x.c.forEach(function(c){m[c]=(m[c]||0)+1})});return Object.keys(m).map(function(c){return[c,m[c]]}).sort(function(a,b){return b[1]-a[1]||a[0].localeCompare(b[0])})}
function sets(){var m={};QA.list.forEach(function(x){x.s.forEach(function(c){m[c]=(m[c]||0)+1})});return Object.keys(m).sort().map(function(c){return[c,m[c]]})}
// text Bandai highlighted as changed in this rulebook version (build-rules.py wraps it in <mark class="rbn">)
function chg(h){return (h||"").indexOf('class="rbn"')>=0}
function upd(id){return chg(SEC[id].h)||desc(id).some(function(k){return chg(SEC[k].h)})}
var UPD='<span class="rupd">Updated</span>';
// ---- search ----
function words(q){return q.toLowerCase().split(/\s+/).filter(function(w){return w.length>1})}
function hit(lc,w){return w.every(function(x){return lc.indexOf(x)>=0})}
function rx(w){return new RegExp("("+w.map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("|")+")","gi")}
function mark(s,w){s=esc(s);if(!w.length)return s;return s.replace(rx(w.map(esc)),"<mark>$1</mark>")}
function snip(t,w){var lc=t.toLowerCase(),i=-1;w.some(function(x){i=lc.indexOf(x);return i>=0});if(i<0)return t.slice(0,140)+(t.length>140?"…":"");
 var a=Math.max(0,i-60),b=Math.min(t.length,i+110);return(a?"…":"")+t.slice(a,b).trim()+(b<t.length?"…":"")}
// ---- pieces ----
function ver(){return '<details class="rver2"><summary><b>Rulebook v'+esc(RB.v)+'</b> · Q&amp;A checked '+fmtDate(QA.checked)+'<span>Sources</span></summary><div class="rver"><b>Official Core Rulebook v'+esc(RB.v)+'</b> · updated '+fmtDate(RB.upd)+' · '+RB.pages+' pages <a href="'+esc(RB.url)+'" target="_blank" rel="noopener">PDF</a><br>Q&amp;A: '+QA.list.length+' answers from Bandai · checked '+fmtDate(QA.checked)+' <a href="'+esc(QA.url)+'" target="_blank" rel="noopener">Bandai Q&amp;A</a></div></details>'}
function crumb(s){var a=[],p=s.par;while(p){a.unshift(SEC[p].t);p=SEC[p].par}return a}
function cardName(k){var c=(window.CD||{})[k];return c?c.name:k}
// answers are open unless the question was tapped shut
function qaItem(x,w){w=w||[];var o=st.open[x.n]!==false;
 var badge=x.new?'<span class="rnew">New</span>':(x.upd?'<span class="rnew">Updated</span>':"");
 var h='<div class="rqa'+(o?" open":"")+'"><button class="rqq" data-rv="qt" data-v="'+x.n+'" aria-expanded="'+o+'"><span class="rqn">Q'+x.n+'</span><span>'+mark(x.qt,w).replace(/\n/g,"<br>")+badge+'</span></button>';
 if(o){h+='<div class="rqb"><p class="rqa-a"><b>A</b> '+mark(x.at,w).replace(/\n+/g,"<br>")+'</p><div class="rtags">'
  +x.k.map(function(k){return '<button class="rtag c" data-rv="card" data-v="'+esc(k)+'">🃏 '+esc(cardName(k))+'</button>'}).join("")
  +x.r.map(function(id){return '<button class="rtag r" data-rv="sec" data-v="'+id+'">📖 '+esc(SEC[id].t)+' '+pg(SEC[id])+'</button>'}).join("")
  +(x.g?'<button class="rtag r" data-rv="gl" data-v="'+x.g+'">📖 Glossary</button>':"")
  +x.s.map(function(s){return '<button class="rtag s" data-rv="set" data-v="'+esc(s)+'">'+esc(s)+'</button>'}).join("")
  +x.c.map(function(c){return '<button class="rtag" data-rv="cat" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join("")
  +'</div></div>'}
 return h+'</div>'}
// Q&A under one rule: the first 3 open, the rest behind "Show more"
function qaBlock(id){var q=qaFor(id);if(!q.length)return"";var all=st.open["s"+id];
 return '<h4 class="rqah">Q&amp;A on this rule · '+q.length+'</h4>'+(all?q:q.slice(0,3)).map(function(x){return qaItem(x)}).join("")
  +(q.length>3&&!all?'<button class="rmore" data-rv="qmore" data-v="'+id+'">Show '+(q.length-3)+' more answers ▾</button>':"")}
function seg(){return '<div class="rseg" role="tablist"><button data-rv="toc" aria-pressed="'+(st.v!=="qa")+'">Contents</button><button data-rv="qa" aria-pressed="'+(st.v==="qa")+'">All Q&amp;A ('+QA.list.length+')</button></div>'}
function srch(){return '<div class="rsrch"><input id="rq" type="search" placeholder="Search rules, Q&amp;A and glossary" autocomplete="off" value="'+esc(st.q)+'" aria-label="Search rules, Q&amp;A and glossary"></div>'}
function upButton(){return back.length?'<button class="rup" data-rv="back">‹ Back</button>':'<button class="rup" data-rv="toc">‹ Contents</button>'}
// short chip names for long section titles
var SHORT={"the-timeline-tl-system":"Timeline system","the-timeline-track":"Timeline track","setting-up-the-timeline-track":"Timeline setup","progressing-through-the-timeline":"Progressing","you-must-choose-one-primary-action":"Primary action","collecting-upgrades-and-energy-on-the-map":"Collecting","redistributing-or-taking-upgrades-or-energy":"Redistributing","garrisons-line-of-sight-movement-and-engagement":"Line of Sight and movement","multiple-copies-of-mass-produced-units":"Mass Produced copies","hits-misses-and-accuracy-modifiers":"Hits and misses","attack-timing-and-responses":"Timing and responses"};
function short(id){return SHORT[id]||SEC[id].t}
// ---- views ----
function lastRead(){try{var l=JSON.parse(localStorage.getItem(LAST)||"null");if(l&&ISTOP[l.id]&&(!l.at||SEC[l.at]))return l}catch(e){}return null}
function vToc(){var l=lastRead(),h="";
 if(l)h+='<button class="rcont" data-rv="topic" data-v="'+l.id+'" data-at="'+(l.at||"")+'"><span><small>Carry on where you left off</small><b>'+esc(SEC[l.id].t)+(l.at&&l.at!==l.id?" › "+esc(SEC[l.at].t):"")+'</b></span><span class="rgo" aria-hidden="true">›</span></button>';
 RB.secs.filter(function(s){return s.l===1}).forEach(function(c){
  if(c.id==="glossary"){h+='<div class="rchap"><button class="rchh" data-rv="gl" data-v="glossary">Glossary<span class="rcnt">'+RB.gl.length+' terms</span>'+(RB.gl.some(function(g){return chg(g.h)})?UPD:"")+'<span class="rpg">p.'+c.p+' ›</span></button></div>';return}
  var split=SPLIT[c.id],chips=KIDS[c.id]||[],n=qaDeep(c.id).length;
  h+='<div class="rchap"><button class="rchh" data-rv="topic" data-v="'+(split?chips[0]:c.id)+'">'+esc(c.t)+(c.id!=="change-log"&&upd(c.id)?UPD:"")+'<span class="rpg">p.'+c.p+' ›</span></button>'
   +(chips.length?'<div class="rchips">'+chips.map(function(id){var q=qaDeep(id).length;return '<button class="rcp'+(q>4?" hot":"")+'" data-rv="topic" data-v="'+(split?id:c.id)+'"'+(split?"":' data-at="'+id+'"')+'>'+esc(short(id))+(q?'<i>'+q+'</i>':"")+'</button>'}).join("")+'</div>'
    :'<p class="rone">One page'+(n?" · "+n+" Q&amp;A":"")+'</p>')+'</div>'});
 return h}
function vQa(){var c=cats();return qaGaps()+'<h3 class="rgrp"><label for="rcat">By topic</label></h3><div class="rsel"><select id="rcat"><option value="">Choose a topic ('+c.length+')</option>'+c.map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[0])+' · '+x[1]+'</option>'}).join("")+'</select></div>'
 +'<h3 class="rgrp">By set (card rulings)</h3><div class="rchips">'+sets().map(function(x){return '<button class="rtag s" data-rv="set" data-v="'+esc(x[0])+'">'+esc(x[0])+' · '+x[1]+'</button>'}).join("")+'</div>'
 +'<h3 class="rgrp">Every answer</h3>'+QA.list.map(function(x){return qaItem(x)}).join("")}
function vList(){var l=st.cat?QA.list.filter(function(x){return x.c.indexOf(st.cat)>=0}):QA.list.filter(function(x){return x.s.indexOf(st.set)>=0});
 return '<button class="rup" data-rv="back">‹ Back</button><h3 class="rcht">'+esc(st.cat||("Set "+st.set))+'<span class="rpg">'+l.length+' answers</span></h3>'+l.map(function(x){return qaItem(x)}).join("")}
function secBody(s){return(s.h?'<div class="rtxt'+(s.id==="change-log"?" rnog":"")+'">'+s.h+'</div>':"")+xtra(s)+qaBlock(s.id)+(s.id==="change-log"?qaLog():"")}
// ---- Q&A changes, shown at the end of the Change Log ----
// word diff: removed words struck through, added words highlighted
function wdiff(a,b){a=a.split(/\s+/).filter(Boolean);b=b.split(/\s+/).filter(Boolean);var n=a.length,m=b.length,L=[],i,j;
 for(i=0;i<=n;i++){L.push(new Array(m+1).fill(0))}
 for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 var o=[],n0=[];i=0;j=0;
 while(i<n||j<m){if(i<n&&j<m&&a[i]===b[j]){o.push(esc(a[i]));n0.push(esc(b[j]));i++;j++}
  else if(j<m&&(i>=n||L[i][j+1]>=L[i+1][j])){n0.push('<ins>'+esc(b[j])+'</ins>');j++}
  else{o.push('<del>'+esc(a[i])+'</del>');i++}}
 return [o.join(" ").replace(/<\/del> <del>/g," "),n0.join(" ").replace(/<\/ins> <ins>/g," ")]}
function qaLog(){var d={};QA.list.forEach(function(x){[x.new,x.upd].forEach(function(t){if(t)d[t]=1})});
 var ds=Object.keys(d).sort().reverse();if(!ds.length)return"";
 return '<h3 class="rgrp" id="qa-changes">Q&amp;A changes</h3>'+ds.map(function(t){
  var nw=QA.list.filter(function(x){return x.new===t}),up=QA.list.filter(function(x){return x.upd===t});
  return '<p class="mute rqlh">Bandai Q&amp;A checked '+fmtDate(t)+': '+nw.length+' new, '+up.length+' updated</p>'
   +nw.map(function(x){return '<details class="rqlog"><summary><span class="rnew">New</span> <b>Q'+x.n+'</b> '+esc(x.qt)+'</summary><p class="rqa-a"><b>A</b> '+esc(x.at).replace(/\n+/g,"<br>")+'</p></details>'}).join("")
   +up.map(function(x){var w=x.was,h='<details class="rqlog"><summary><span class="rnew">Updated</span> <b>Q'+x.n+'</b> '+esc(x.qt)+(w&&w.n!==x.n?' <span class="mute">(was Q'+w.n+')</span>':"")+'</summary>';
    if(!w)return h+'<p class="mute">Earlier wording not kept.</p></details>';
    var q=wdiff(txt(w.q),x.qt),a=wdiff(txt(w.a),x.at);
    if(q[0]!==q[1])h+='<p class="rqd"><span>Question before</span>'+q[0]+'</p><p class="rqd"><span>Question after</span>'+q[1]+'</p>';
    h+=a[0]===a[1]?'<p class="mute">Answer unchanged.</p>':'<p class="rqd"><span>Before</span>'+a[0]+'</p><p class="rqd"><span>After</span>'+a[1]+'</p>';
    return h+'</details>'}).join("")}).join("")}
// Bandai's numbering skips some Q numbers; say so, so the count doesn't look short
function qaGaps(){var ns={},mx=0;QA.list.forEach(function(x){ns[x.n]=1;if(x.n>mx)mx=x.n});var g=[];for(var i=1;i<mx;i++)if(!ns[i])g.push("Q"+i);
 return '<p class="rchg">'+QA.list.length+' answers, numbered Q1 to Q'+mx+'.'+(g.length?' Bandai\u2019s numbering skips '+g.join(", ").replace(/, ([^,]*)$/," and $1")+': those questions are not on Bandai\u2019s site either.':"")+'</p>'}
function vTopic(){var t=SEC[st.id],i=TOPICS.indexOf(t.id),pv=SEC[TOPICS[i-1]],nx=SEC[TOPICS[i+1]],k=desc(t.id),jump=KIDS[t.id]||[];
 var pp=[t].concat(k.map(function(x){return SEC[x]})).filter(function(x){return x.p}).map(function(x){return x.p}),n=qaDeep(t.id).length;
 var meta=(t.par?esc(SEC[t.par].t)+" · ":"")+(pp.length?"p."+Math.min.apply(0,pp)+(Math.max.apply(0,pp)>Math.min.apply(0,pp)?"–"+Math.max.apply(0,pp):""):"Extra")+(n?" · "+n+" Q&amp;A":"");
 var h='<div class="rtb">'+'<div class="rtb1">'+upButton()+'<small>'+meta+'</small></div><h2>'+esc(t.t)+(t.id!=="change-log"&&upd(t.id)?UPD:"")+'</h2>'
  +(jump.length?'<div class="rjump">'+jump.map(function(x){return '<button class="rcp" data-rv="jump" data-v="'+x+'">'+esc(short(x))+'</button>'}).join("")+'</div>':"")+'</div>'
  +(t.id!=="change-log"&&upd(t.id)&&SEC["change-log"]?'<p class="rchg">Highlighted text is new or changed in v'+esc(RB.v)+'. <button class="lnk" data-rv="topic" data-v="change-log">Change log</button></p>':"")
  +'<section class="rsub" id="rs-'+t.id+'">'+secBody(t)+'</section>';
 k.forEach(function(x){var s=SEC[x],d=s.l-t.l;h+='<section class="rsub d'+d+'" id="rs-'+x+'">'+(d>1?'<h4 class="rsh">':'<h3 class="rsh">')+esc(s.t)+(chg(s.h)?UPD:"")+'<span class="rpg">'+pg(s)+'</span>'+(d>1?'</h4>':'</h3>')+secBody(s)+'</section>'});
 h+='<p class="mute rsrc">'+(t.id==="change-log"?"":"From the Official Core Rulebook v"+esc(RB.v)+(pp.length?", "+(pp.length>1&&Math.max.apply(0,pp)>Math.min.apply(0,pp)?"pages "+Math.min.apply(0,pp)+"–"+Math.max.apply(0,pp):"page "+pp[0]):"")+".")+'</p>'
  +'<div class="rpn">'+(pv?'<button data-rv="topic" data-v="'+pv.id+'" data-nb="1">‹ '+esc(pv.t)+'</button>':'<span></span>')+'<button class="m" data-rv="toc">Contents</button>'+(nx?'<button data-rv="topic" data-v="'+nx.id+'" data-nb="1">'+esc(nx.t)+' ›</button>':'<span></span>')+'</div>';
 return h}
function vGl(){return upButton()+'<p class="rcr">p.'+SEC.glossary.p+'</p><h2>Glossary</h2><dl class="rgl">'
 +RB.gl.map(function(g){return '<dt id="'+g.id+'">'+esc(g.t)+(chg(g.h)?UPD:"")+'</dt><dd>'+g.h+'</dd>'}).join("")+'</dl>'}
// search: answers show on the results screen; short rulebook sections show whole, long ones a snippet
function results(){var w=words(st.q);if(!w.length)return"";
 var s=RB.secs.filter(function(x){return x.id!=="glossary"&&x.id!=="change-log"&&hit(x.lc,w)}),g=RB.gl.filter(function(x){return hit(x.lc,w)}),q=QA.list.filter(function(x){return hit(x.lc,w)});
 if(!s.length&&!g.length&&!q.length)return '<p class="empty">Nothing matches “'+esc(st.q)+'”.</p>';
 var more=function(n,k){return n>5&&!st.open["m"+k]?'<button class="rmore" data-rv="more" data-v="'+k+'">Show all '+n+' ▾</button>':""},cut=function(a,k){return st.open["m"+k]?a:a.slice(0,5)};
 return(g.length?'<h3 class="rgrp">Glossary ('+g.length+')</h3>'+cut(g,"g").map(function(x){return '<div class="rres rgres"><button class="rrt" data-rv="gl" data-v="'+x.id+'">'+mark(x.t,w)+' ›</button><span>'+mark(x.x,w)+'</span></div>'}).join("")+more(g.length,"g"):"")
  +(s.length?'<h3 class="rgrp">In the rulebook ('+s.length+')</h3>'+cut(s,"s").map(function(x,i){var c=crumb(x),whole=x.h&&x.x.length<1400&&i<3;
   return '<div class="rres"><small>'+pg(x)+(c.length?" · "+esc(c.join(" › ")):"")+'</small><button class="rrt" data-rv="sec" data-v="'+x.id+'" data-hl="1">'+mark(x.t,w)+' ›</button>'
    +(whole?'<div class="rtxt rin" data-hl="1">'+x.h+'</div>':'<span>'+mark(snip(x.x,w),w)+'</span>')+'</div>'}).join("")+more(s.length,"s"):"")
  +(q.length?'<h3 class="rgrp">In the Q&amp;A ('+q.length+')</h3>'+cut(q,"q").map(function(x){return qaItem(x,w)}).join("")+more(q.length,"q"):"")}
function view(){var h='<h2>Rules</h2>';
 if(st.v==="topic")return vTopic();if(st.v==="gl")return vGl();if(st.v==="list")return vList();
 h+=ver()+srch()+'<div id="rres">'+results()+'</div>';
 if(st.q.trim())return h;
 h+=seg()+(st.v==="qa"?vQa():vToc());return h}
// ---- glossary words in rule text ----
// The first few glossary terms in each block of rule text become tappable; very common words are left alone.
var GSKIP={"Ability":1,"Attack":1,"Unit":1,"Enemy":1,"Move":1,"Command":1,"Response":1,"Setup":1,"Round":1,"Phase":1,"Squad":1,"Additional":1,"Away":1,"Ally":1,"Attack Dice":1,"Primary":1,"Trait":1,"Battlefield":1,"Speed":1,"Strength":1,"Ongoing":1,"Upgrade":1,"Activation":1,"Defending":1};
var TERMS=RB.gl.map(function(g){var t=g.t.replace(/\s*\(.*\)\s*/g,"").trim();return{g:g,re:new RegExp("\\b"+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(s|ed|d)?\\b"),t:t}}).filter(function(x){return!GSKIP[x.t]}).sort(function(a,b){return b.t.length-a.t.length});
function linkTerms(root){[].forEach.call(root.querySelectorAll(".rsub>.rtxt:not(.rnog)"),function(b){var n=0,used={},tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),ns=[];
 while(tw.nextNode())if(!tw.currentNode.parentNode.closest("a,button,.rgt,figure"))ns.push(tw.currentNode);
 ns.forEach(function(nd){while(nd&&n<3){var best=null;TERMS.forEach(function(T){if(used[T.g.id])return;var m=T.re.exec(nd.nodeValue);if(m&&(!best||m.index<best.i))best={i:m.index,l:m[0].length,T:T}});if(!best)return;
  var a=nd.splitText(best.i),rest=a.splitText(best.l),sp=document.createElement("span");sp.className="rgt";sp.setAttribute("role","button");sp.tabIndex=0;sp.dataset.rv="term";sp.dataset.v=best.T.g.id;sp.textContent=a.nodeValue;
  a.parentNode.replaceChild(sp,a);used[best.T.g.id]=1;n++;nd=rest}})})}
function closeSheet(){var s=document.getElementById("rsheet");if(s)s.remove()}
function termSheet(id){var g=GL[id];if(!g)return;closeSheet();var d=document.createElement("div");d.className="sheet";d.id="rsheet";
 d.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="rsht"><h3 id="rsht">'+esc(g.t)+' <small class="rshs">Glossary · p.'+SEC.glossary.p+'</small></h3><div class="rshb">'+g.h+'</div><div class="bt2"><button class="sm" data-rv="gl" data-v="'+id+'">Open glossary</button><button data-rv="shut">Close</button></div></div>';
 document.body.appendChild(d);d.querySelector('[data-rv="shut"]').focus()}
// ---- behaviour ----
function paint(){var a=document.getElementById("app");if(!a)return;a.innerHTML=view();after(1)}
function after(noScroll){var i=document.getElementById("rq");if(i&&st.focus){i.focus();i.setSelectionRange(i.value.length,i.value.length);st.focus=0}
 var top=document.getElementById("top");document.documentElement.style.setProperty("--toph",(top?top.offsetHeight:0)+"px");
 var a=document.getElementById("app");if(a&&st.v==="topic"){linkTerms(a);spy()}
 if(a&&st.q)[].forEach.call(a.querySelectorAll(".rin"),function(b){highlight(b,words(st.q))});
 if(!noScroll)scrollTargets()}
function barH(){var t=document.getElementById("top"),b=document.querySelector(".rtb");return(t?t.offsetHeight:0)+(b?b.offsetHeight:0)+6}
function scrollTargets(){
 if(st.v==="topic"){var e=st.at&&st.at!==st.id&&document.getElementById("rs-"+st.at);
  if(st.hl){var w=words(st.hl),root=e||document.getElementById("app");[].forEach.call(root.querySelectorAll(".rtxt"),function(b){highlight(b,w)});var m=root.querySelector(".rtxt mark");if(m){m.scrollIntoView({block:"center"});return}}
  if(e)window.scrollTo(0,e.getBoundingClientRect().top+window.scrollY-barH())}
 if(st.v==="gl"&&st.id){var d=document.getElementById(st.id);if(d){d.classList.add("hi");d.scrollIntoView({block:"start"})}}}
function highlight(root,w){if(!w.length)return;var re=rx(w),tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];
 while(tw.nextNode())ns.push(tw.currentNode);ns.forEach(function(n){re.lastIndex=0;if(!re.test(n.nodeValue))return;re.lastIndex=0;var s=document.createElement("span");s.innerHTML=esc(n.nodeValue).replace(re,"<mark>$1</mark>");n.parentNode.replaceChild(s,n)})}
// the jump chip for the section on screen is shown as current, and where you are is remembered for "Carry on"
var spyOn=0;function spy(){if(spyOn)return;spyOn=1;var raf=0;window.addEventListener("scroll",function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;mark1()})},{passive:true});setTimeout(mark1,0)}
function mark1(){if(st.v!=="topic"||!document.querySelector(".rtb"))return;var y=barH()+8,cur=st.id,ids=[st.id].concat(desc(st.id));
 ids.forEach(function(id){var e=document.getElementById("rs-"+id);if(e&&e.getBoundingClientRect().top<=y)cur=id});
 var j=cur;while(j&&SEC[j].par!==st.id&&j!==st.id)j=SEC[j].par;
 [].forEach.call(document.querySelectorAll(".rjump .rcp"),function(b){var on=b.dataset.v===j;if(on!==b.classList.contains("on")){b.classList.toggle("on",on);if(on){var r=b.parentNode;r.scrollTo({left:b.offsetLeft-r.offsetLeft-16,behavior:"smooth"})}}});
 save(st.id,cur)}
function save(id,at){try{localStorage.setItem(LAST,JSON.stringify({id:id,at:at===id?"":at}))}catch(e){}}
function push(){back.push(JSON.stringify({v:st.v,id:st.id,at:st.at,cat:st.cat,set:st.set,q:st.q,y:window.scrollY}))}
function goTo(o,keep){closeSheet();if(!keep)push();Object.keys(o).forEach(function(k){st[k]=o[k]});paint();window.scrollTo(0,o.y||0);if(st.v==="topic")save(st.id,st.at);scrollTargets()}
function openSec(id,hl,keep){var t=topicOf(id);if(!t)return;goTo({v:"topic",id:t,at:id,hl:hl||""},keep)}
document.addEventListener("click",function(e){var sh=document.getElementById("rsheet");if(sh&&e.target===sh)return closeSheet();
 var b=e.target.closest("[data-rv]");if(!b)return;var a=b.dataset.rv,v=b.dataset.v;
 if(a==="shut")return closeSheet();
 if(a==="term")return termSheet(v);
 if(a==="toc"){back=[];return goTo({v:"toc",id:"",at:"",q:"",hl:""},1)}
 if(a==="qa"){back=[];return goTo({v:"qa",q:"",hl:""},1)}
 if(a==="topic")return goTo({v:"topic",id:v,at:b.dataset.at||"",hl:""},!!b.dataset.nb||st.v==="toc");
 if(a==="sec")return openSec(v,b.dataset.hl?st.q:"");
 if(a==="jump"){var el=document.getElementById("rs-"+v);if(el)window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-barH(),behavior:"smooth"});return}
 if(a==="gl")return goTo({v:"gl",id:v==="glossary"?"":v,hl:""});
 if(a==="cat")return goTo({v:"list",cat:v,set:""});
 if(a==="set")return goTo({v:"list",set:v,cat:""});
 if(a==="card"){if(window.CV)CV.open(v);return}
 if(a==="back"){var p=back.pop();if(!p)return goTo({v:"toc",id:"",at:""},1);p=JSON.parse(p);p.hl="";p.at=p.v==="topic"?"":p.at;return goTo(p,1)}
 if(a==="more"){st.open["m"+v]=1;return paint()}
 if(a==="qmore"){st.open["s"+v]=1;var blk=b.parentNode,y=window.scrollY;paint();window.scrollTo(0,y);return}
 if(a==="qt"){var n=+v,wrap=b.parentNode,open=!wrap.classList.contains("open");st.open[n]=open;
  var x=QA.list.find(function(y){return y.n===n}),t=document.createElement("div");t.innerHTML=qaItem(x,words(st.q));wrap.replaceWith(t.firstChild);return}});
// By topic dropdown on All Q&A: picking a topic opens its answers
document.addEventListener("change",function(e){if(e.target.id!=="rcat"||!e.target.value)return;goTo({v:"list",cat:e.target.value,set:""})});
document.addEventListener("keydown",function(e){if(e.key==="Escape")return closeSheet();var t=e.target;if((e.key==="Enter"||e.key===" ")&&t.classList&&t.classList.contains("rgt")){e.preventDefault();termSheet(t.dataset.v)}});
var tmr;document.addEventListener("input",function(e){if(e.target.id!=="rq")return;clearTimeout(tmr);var val=e.target.value;tmr=setTimeout(function(){
 var had=!!st.q.trim();st.q=val;st.open={};if(!!st.q.trim()!==had){st.focus=1;paint()}else{var r=document.getElementById("rres");if(r){r.innerHTML=results();after(1)}}},150)});
// rulings shown on a card in the card viewer
function cardRulings(k){var l=QA.list.filter(function(x){return x.k.indexOf(k)>=0});if(!l.length)return"";
 return '<h3>Rulings</h3>'+l.map(function(x){return '<div class="cvw cvq"><p class="cvqq"><b>Q'+x.n+'</b> '+esc(x.qt)+'</p><p>'+esc(x.at).replace(/\n+/g,"<br>")+'</p></div>'}).join("")
  +'<p class="mute">From Bandai’s official Q&amp;A, checked '+fmtDate(QA.checked)+'.</p>'}
window.RV={view:view,after:after,reset:function(){closeSheet();st.v="toc";st.q="";st.hl="";back=[]},cardRulings:cardRulings};
})();
