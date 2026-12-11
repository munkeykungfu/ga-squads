// Rules tab: the Official Core Rulebook (rules.js) as a contents page and a page-by-page reader,
// Bandai's official Q&A (qa.js) under each rule and by topic or set, and one search over both.
(function(){
var RB=window.RB,QA=window.QA;
var st={v:"toc",id:"",ch:"",cat:"",set:"",q:"",hl:"",open:{}},back=[];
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
function xtra(s){return(s.xs||[]).map(function(e){var c=xsrc(e);return '<p class="rxsrc">'+(s.p?"Also in the ":"From the ")+(c.u?'<a href="'+esc(c.u)+'" target="_blank" rel="noopener">'+esc(c.t)+'</a>':esc(c.t))+(c.d?" · added "+fmtDate(c.d):"")+'</p><div class="rtxt rx">'+e.h+'</div>'}).join("")}
var SEC={},KIDS={},ORDER=[];
(function(){var stack=[];RB.secs.forEach(function(s){SEC[s.id]=s;ORDER.push(s.id);
 while(stack.length&&stack[stack.length-1].l>=s.l)stack.pop();s.par=stack.length?stack[stack.length-1].id:"";s.ch=stack.length?stack[0].id:s.id;
 if(s.par)(KIDS[s.par]=KIDS[s.par]||[]).push(s.id);stack.push(s)})})();
// plain text for search
QA.list.forEach(function(x){x.qt=txt(x.q);x.at=txt(x.a);x.lc=(x.qt+" "+x.at).toLowerCase()});
RB.secs.forEach(function(s){s.lc=(s.t+" "+s.x).toLowerCase()});
RB.gl.forEach(function(g){g.x=txt(g.h);g.lc=(g.t+" "+g.x).toLowerCase()});
function qaFor(id){return QA.list.filter(function(x){return x.r.indexOf(id)>=0})}
function qaCount(id){return qaFor(id).length}
function cats(){var m={};QA.list.forEach(function(x){x.c.forEach(function(c){m[c]=(m[c]||0)+1})});return Object.keys(m).map(function(c){return[c,m[c]]}).sort(function(a,b){return b[1]-a[1]||a[0].localeCompare(b[0])})}
function sets(){var m={};QA.list.forEach(function(x){x.s.forEach(function(c){m[c]=(m[c]||0)+1})});return Object.keys(m).sort().map(function(c){return[c,m[c]]})}
// ---- search ----
function words(q){return q.toLowerCase().split(/\s+/).filter(function(w){return w.length>1})}
function hit(lc,w){return w.every(function(x){return lc.indexOf(x)>=0})}
function mark(s,w){s=esc(s);if(!w.length)return s;var re=new RegExp("("+w.map(function(x){return esc(x).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("|")+")","gi");return s.replace(re,"<mark>$1</mark>")}
function snip(t,w){var lc=t.toLowerCase(),i=-1;w.some(function(x){i=lc.indexOf(x);return i>=0});if(i<0)return t.slice(0,140)+(t.length>140?"…":"");
 var a=Math.max(0,i-60),b=Math.min(t.length,i+110);return(a?"…":"")+t.slice(a,b).trim()+(b<t.length?"…":"")}
// ---- pieces ----
function ver(){return '<div class="rver"><b>Official Core Rulebook v'+esc(RB.v)+'</b> · updated '+fmtDate(RB.upd)+' · '+RB.pages+' pages <a href="'+esc(RB.url)+'" target="_blank" rel="noopener">PDF</a><br>Q&amp;A: '+QA.list.length+' answers from Bandai · checked '+fmtDate(QA.checked)+' <a href="'+esc(QA.url)+'" target="_blank" rel="noopener">Bandai Q&amp;A</a></div>'}
function crumb(s){var a=[],p=s.par;while(p){a.unshift(SEC[p].t);p=SEC[p].par}return a}
function cardName(k){var c=(window.CD||{})[k];return c?c.name:k}
function qaItem(x,w,open){w=w||[];var o=open||st.open[x.n];
 var badge=x.new?'<span class="rnew">New</span>':(x.upd?'<span class="rnew">Updated</span>':"");
 var h='<div class="rqa'+(o?" open":"")+'"><button class="rqq" data-rv="qt" data-v="'+x.n+'" aria-expanded="'+!!o+'"><span class="rqn">Q'+x.n+'</span><span>'+mark(x.qt,w).replace(/\n/g,"<br>")+badge+'</span></button>';
 if(o){h+='<div class="rqb"><p class="rqa-a"><b>A</b> '+mark(x.at,w).replace(/\n+/g,"<br>")+'</p><div class="rtags">'
  +x.k.map(function(k){return '<button class="rtag c" data-rv="card" data-v="'+esc(k)+'">🃏 '+esc(cardName(k))+'</button>'}).join("")
  +x.r.map(function(id){return '<button class="rtag r" data-rv="sec" data-v="'+id+'">📖 '+esc(SEC[id].t)+' '+pg(SEC[id])+'</button>'}).join("")
  +(x.g?'<button class="rtag r" data-rv="gl" data-v="'+x.g+'">📖 Glossary</button>':"")
  +x.s.map(function(s){return '<button class="rtag s" data-rv="set" data-v="'+esc(s)+'">'+esc(s)+'</button>'}).join("")
  +x.c.map(function(c){return '<button class="rtag" data-rv="cat" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join("")
  +'</div></div>'}
 return h+'</div>'}
function seg(){return '<div class="rseg" role="tablist"><button data-rv="toc" aria-pressed="'+(st.v!=="qa")+'">Contents</button><button data-rv="qa" aria-pressed="'+(st.v==="qa")+'">All Q&amp;A ('+QA.list.length+')</button></div>'}
function srch(){return '<div class="rsrch"><input id="rq" type="search" placeholder="Search rules, Q&amp;A and glossary" autocomplete="off" value="'+esc(st.q)+'" aria-label="Search rules, Q&amp;A and glossary"></div>'}
// text Bandai highlighted as changed in this rulebook version (build-rules.py wraps it in <mark class="rbn">)
function chg(h){return (h||"").indexOf('class="rbn"')>=0}
function upd(id){return chg(SEC[id].h)||desc(id).some(function(k){return chg(SEC[k].h)})}
var UPD='<span class="rupd">Updated</span>';
function row(id,deep){var s=SEC[id],n=qaCount(id);return '<button class="rrow l'+(deep?s.l:1)+'" data-rv="sec" data-v="'+id+'"><span>'+esc(s.t)+(chg(s.h)?UPD:"")+(n?'<span class="rcnt">'+n+' Q&amp;A</span>':"")+'</span><span class="rpg">'+pg(s)+'</span></button>'}
// ---- views ----
function vToc(){var top=RB.secs.filter(function(s){return s.l===1});
 return top.map(function(s){var k=KIDS[s.id]||[];
  return '<button class="rrow ch" data-rv="'+(s.id==="glossary"?"gl":(k.length?"ch":"sec"))+'" data-v="'+s.id+'"><span>'+esc(s.t)+(s.id==="glossary"?'<span class="rcnt">'+RB.gl.length+' terms</span>':"")+((s.id==="glossary"?RB.gl.some(function(g){return chg(g.h)}):s.id!=="change-log"&&upd(s.id))?UPD:"")+'</span><span class="rpg">p.'+s.p+' ›</span></button>'}).join("")}
function desc(id){var o=[];(KIDS[id]||[]).forEach(function(k){o.push(k);o=o.concat(desc(k))});return o}
function vCh(){var s=SEC[st.ch];return '<button class="rup" data-rv="toc">‹ All chapters</button><h3 class="rcht">'+esc(s.t)+'<span class="rpg">p.'+s.p+'</span></h3>'
 +(s.h?row(s.id).replace(esc(s.t),"Introduction"):"")+desc(s.id).map(function(k){return row(k,true)}).join("")}
function vQa(){var c=cats();return '<h3 class="rgrp">By topic</h3><div class="rlist">'+c.map(function(x){return '<button class="rrow" data-rv="cat" data-v="'+esc(x[0])+'"><span>'+esc(x[0])+'</span><span class="rpg">'+x[1]+' ›</span></button>'}).join("")+'</div>'
 +'<h3 class="rgrp">By set (card rulings)</h3><div class="rchips">'+sets().map(function(x){return '<button class="rtag s" data-rv="set" data-v="'+esc(x[0])+'">'+esc(x[0])+' · '+x[1]+'</button>'}).join("")+'</div>'
 +'<h3 class="rgrp">Every answer</h3>'+QA.list.map(function(x){return qaItem(x)}).join("")}
function vList(){var l=st.cat?QA.list.filter(function(x){return x.c.indexOf(st.cat)>=0}):QA.list.filter(function(x){return x.s.indexOf(st.set)>=0});
 return '<button class="rup" data-rv="back">‹ Back</button><h3 class="rcht">'+esc(st.cat||("Set "+st.set))+'<span class="rpg">'+l.length+' answers</span></h3>'+l.map(function(x){return qaItem(x)}).join("")}
function vSec(){var s=SEC[st.id],i=ORDER.indexOf(s.id),pv=SEC[ORDER[i-1]],nx=SEC[ORDER[i+1]],q=qaFor(s.id),k=KIDS[s.id]||[];
 if(nx&&nx.id==="glossary")nx=null;if(pv&&pv.id==="glossary")pv=null;
 return '<button class="rup" data-rv="back">‹ Back</button><p class="rcr">'+crumb(s).map(esc).join(" › ")+(crumb(s).length?" · ":"")+pg(s)+'</p><h2>'+esc(s.t)+'</h2>'
  +(chg(s.h)&&SEC["change-log"]?'<p class="rchg">Highlighted text is new or changed in v'+esc(RB.v)+'. <button class="lnk" data-rv="sec" data-v="change-log">Change log</button></p>':"")
  +(s.h?'<div class="rtxt">'+s.h+'</div>':"")+xtra(s)
  +(k.length?'<div class="rlist">'+k.map(function(id){return row(id)}).join("")+'</div>':"")
  +(q.length?'<h3 class="rgrp">Q&amp;A on this rule ('+q.length+')</h3>'+q.map(function(x){return qaItem(x)}).join(""):"")
  +'<p class="mute rsrc">'+(s.p?'From the Official Core Rulebook v'+esc(RB.v)+', page '+s.p+'.':'Not in the Official Core Rulebook v'+esc(RB.v)+'.')+'</p>'
  +'<div class="rpn">'+(pv?'<button data-rv="sec" data-v="'+pv.id+'" data-nb="1">‹ '+esc(pv.t)+'</button>':'<span></span>')+'<button class="m" data-rv="toc">Contents</button>'+(nx?'<button data-rv="sec" data-v="'+nx.id+'" data-nb="1">'+esc(nx.t)+' ›</button>':'<span></span>')+'</div>'}
function vGl(){return '<button class="rup" data-rv="back">‹ Back</button><p class="rcr">p.'+SEC.glossary.p+'</p><h2>Glossary</h2><dl class="rgl">'
 +RB.gl.map(function(g){return '<dt id="'+g.id+'">'+esc(g.t)+(chg(g.h)?UPD:"")+'</dt><dd>'+g.h+'</dd>'}).join("")+'</dl>'}
function results(){var w=words(st.q);if(!w.length)return"";
 var s=RB.secs.filter(function(x){return x.id!=="glossary"&&hit(x.lc,w)}),g=RB.gl.filter(function(x){return hit(x.lc,w)}),q=QA.list.filter(function(x){return hit(x.lc,w)});
 if(!s.length&&!g.length&&!q.length)return '<p class="empty">Nothing matches “'+esc(st.q)+'”.</p>';
 var more=function(n,k){return n>5&&!st.open["m"+k]?'<button class="rmore" data-rv="more" data-v="'+k+'">Show all '+n+' ▾</button>':""},cut=function(a,k){return st.open["m"+k]?a:a.slice(0,5)};
 return(s.length?'<h3 class="rgrp">In the rulebook ('+s.length+')</h3>'+cut(s,"s").map(function(x){var c=crumb(x);return '<button class="rres" data-rv="sec" data-v="'+x.id+'" data-hl="1"><small>'+pg(x)+(c.length?" · "+esc(c.join(" › ")):"")+'</small><b>'+mark(x.t,w)+'</b><span>'+mark(snip(x.x,w),w)+'</span></button>'}).join("")+more(s.length,"s"):"")
  +(g.length?'<h3 class="rgrp">Glossary ('+g.length+')</h3>'+cut(g,"g").map(function(x){return '<button class="rres" data-rv="gl" data-v="'+x.id+'"><b>'+mark(x.t,w)+'</b><span>'+mark(snip(x.x,w),w)+'</span></button>'}).join("")+more(g.length,"g"):"")
  +(q.length?'<h3 class="rgrp">In the Q&amp;A ('+q.length+')</h3>'+cut(q,"q").map(function(x,i){return qaItem(x,w,i===0&&st.open[x.n]!==false)}).join("")+more(q.length,"q"):"")}
function view(){var h='<h2>Rules</h2>';
 if(st.v==="sec")return vSec();if(st.v==="gl")return vGl();if(st.v==="list")return vList();
 h+=ver()+srch()+'<div id="rres">'+results()+'</div>';
 if(st.q.trim())return h;
 h+=seg()+(st.v==="qa"?vQa():st.v==="ch"?vCh():vToc());return h}
// ---- behaviour ----
function paint(){var a=document.getElementById("app");if(!a)return;a.innerHTML=view();after(1)}
function after(noScroll){var i=document.getElementById("rq");if(i&&st.focus){i.focus();i.setSelectionRange(i.value.length,i.value.length);st.focus=0}
 if(!noScroll)scrollTargets()}
function scrollTargets(){
 if(st.v==="sec"&&st.hl){var w=words(st.hl),bx=document.querySelectorAll(".rtxt");if(bx.length&&w.length){[].forEach.call(bx,function(b){highlight(b,w)});var m=document.querySelector(".rtxt mark");if(m)m.scrollIntoView({block:"center"})}}
 if(st.v==="gl"&&st.id){var d=document.getElementById(st.id);if(d){d.classList.add("hi");d.scrollIntoView({block:"start"})}}}
function highlight(root,w){var re=new RegExp("("+w.map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("|")+")","gi"),tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];
 while(tw.nextNode())ns.push(tw.currentNode);ns.forEach(function(n){if(!re.test(n.nodeValue))return;re.lastIndex=0;var s=document.createElement("span");s.innerHTML=esc(n.nodeValue).replace(re,"<mark>$1</mark>");n.parentNode.replaceChild(s,n)})}
function push(){back.push(JSON.stringify({v:st.v,id:st.id,ch:st.ch,cat:st.cat,set:st.set,q:st.q,y:window.scrollY}))}
function goTo(o,keep){if(!keep)push();Object.keys(o).forEach(function(k){st[k]=o[k]});paint();window.scrollTo(0,o.y||0);scrollTargets()}
document.addEventListener("click",function(e){var b=e.target.closest("[data-rv]");if(!b)return;var a=b.dataset.rv,v=b.dataset.v;
 if(a==="toc"){back=[];return goTo({v:"toc",ch:"",id:"",q:"",hl:""},1)}
 if(a==="qa"){back=[];return goTo({v:"qa",q:"",hl:""},1)}
 if(a==="ch")return goTo({v:"ch",ch:v,hl:""});
 if(a==="sec")return goTo({v:"sec",id:v,hl:b.dataset.hl?st.q:""},!!b.dataset.nb);
 if(a==="gl")return goTo({v:"gl",id:v==="glossary"?"":v,hl:""});
 if(a==="cat")return goTo({v:"list",cat:v,set:""});
 if(a==="set")return goTo({v:"list",set:v,cat:""});
 if(a==="card"){if(window.CV)CV.open(v);return}
 if(a==="back"){var p=back.pop();if(!p)return goTo({v:"toc",ch:"",id:""},1);p=JSON.parse(p);p.hl="";return goTo(p,1)}
 if(a==="more"){st.open["m"+v]=1;return paint()}
 if(a==="qt"){var n=+v,wrap=b.parentNode,open=!wrap.classList.contains("open");st.open[n]=open;
  var x=QA.list.find(function(y){return y.n===n}),t=document.createElement("div");t.innerHTML=qaItem(x,words(st.q),open);wrap.replaceWith(t.firstChild);return}});
var tmr;document.addEventListener("input",function(e){if(e.target.id!=="rq")return;clearTimeout(tmr);var val=e.target.value;tmr=setTimeout(function(){
 var had=!!st.q.trim();st.q=val;st.open={};if(!!st.q.trim()!==had){st.focus=1;paint()}else{var r=document.getElementById("rres");if(r)r.innerHTML=results()}},150)});
// rulings shown on a card in the card viewer
function cardRulings(k){var l=QA.list.filter(function(x){return x.k.indexOf(k)>=0});if(!l.length)return"";
 return '<h3>Rulings</h3>'+l.map(function(x){return '<div class="cvw cvq"><p class="cvqq"><b>Q'+x.n+'</b> '+esc(x.qt)+'</p><p>'+esc(x.at).replace(/\n+/g,"<br>")+'</p></div>'}).join("")
  +'<p class="mute">From Bandai’s official Q&amp;A, checked '+fmtDate(QA.checked)+'.</p>'}
window.RV={view:view,after:after,reset:function(){st.v="toc";st.q="";st.hl="";back=[]},cardRulings:cardRulings};
})();
