// The printed pages of a custom scenario: Mission briefing, Battle map and Field sheet (styles in scenario.css), and the PDF made from them.
// Setup steps, the token key and the scoring rows write themselves from the map. Rules that don't fit run on to another page.
// How a page becomes a picture: it is laid out off screen in a shadow root, its text and boxes are painted by CW.paint (custom.js),
// then the map and the token pictures are drawn on top at full print sharpness. Works offline. Loaded after board.js and custom.js.
var PG=(function(){
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})},br=function(s){return esc(s).replace(/\n+/g,"<br>")};
var li=function(a){return a.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")};
var NM={G:["Garrison","Garrisons"],O:["Objective","Objectives"],U:["Upgrade","Upgrades"],E:["Energy","Energy"],X:["Impassable Terrain","Impassable Terrain"],I:["Interaction Point","Interaction Points"]};
var five=function(m){return m.nc>15};
function setup(m){var n=CB.count(m),s=["Place the game board in the center of the play space and raise the terrain."],a=function(ok,t){if(ok)s.push(t+" in the indicated positions.")};
 a(n.Br||n.Bb,"Place both players’ "+(five(m)?"Carriers":"Bases"));a(n.Gr||n.Gb,"Place both players’ Garrisons");a(n.O,"Place the neutral Objectives");a(n.U,"Randomly place the Upgrades face down");
 a(n.I,"Place the Interaction Point tokens");a(n.E,"Place the Energy tokens");a(n.X,"Place the Impassable Terrain tokens");s.push("Place the scenario page within sight of both players.");return s}
// [token, name, how many, each side?]; a Carrier covers several hexes but is one piece
function parts(m){var n=CB.count(m),o=[],b=Math.max(n.Br||0,n.Bb||0);if(b)o.push(["B",five(m)?"Carrier":b>1?"Bases":"Base",five(m)?1:b,1]);
 var g=Math.max(n.Gr||0,n.Gb||0);if(g)o.push(["G",NM.G[g>1?1:0],g,1]);["O","U","E","X","I"].forEach(function(t){if(n[t])o.push([t,NM[t][n[t]>1?1:0],n[t],0])});return o}
function has(m){var h={};for(var k in m.ter)h[m.ter[k]]=1;for(k in m.lv)h[m.lv[k]]=1;return h}
var cvs=function(t,ink,n){return'<canvas width="10" height="10" data-t="'+t+'"'+(n?' data-n="'+n+'"':'')+(ink?' data-ink="1"':'')+'></canvas>'};
function key(m,ink){var h=has(m),k=function(x){return'<span class="k">'+x+"</span>"},sw=function(c,t){return'<i class="sw" style="background:'+(ink?"#fff":c)+'">'+(ink?t:"")+"</i>"};
 return parts(m).map(function(p){return k((p[3]?cvs(p[0]+"r",ink)+cvs(p[0]+"b",ink):cvs(p[0],ink))+"<b>"+p[1]+"</b> × "+p[2]+(p[3]?" each":""))}).join("")
 +(h[1]?k('<i class="tr">▲</i><b>Level 1</b>'):"")+(h[2]?k('<i class="tr">▲▲</i><b>Level 2</b>'):"")+(h.w?k(sw("#3a82b8","≈")+"<b>Water</b>"):"")+(h.m?k(sw("#1f8f8d","∴")+"<b>Minovsky Particles</b>"):"")}
// Objectives worth the same VP share a row
function groups(vp){var g={},o=[];vp.forEach(function(v,i){if(!g[v]){g[v]=[];o.push(v)}g[v].push(i+1)});return o.map(function(v){return[+v,g[v]]})}
function goals(d,ink){return groups(d.vp).map(function(g){return'<div class="g"><span>'+g[1].map(function(i){return cvs("O",ink,i)}).join("")+"</span><strong>"+g[0]+" VP</strong>"+(g[1].length>1?"<em>each</em>":"")+"</div>"}).join("")}
function facts(m,d){return'<span class="fx"><b>'+(five(m)?"5 v 5":"3 v 3")+"</b><b>2 players</b>"+(d.min?"<b>About "+esc(d.min)+" min</b>":"")+"</span>"}
function rule(r){return(r[0]?"<h4>"+esc(r[0])+"</h4>":"")+"<p>"+br(r[1])+"</p>"}
var foot=function(d){return"<footer><span>"+(d.by?"By "+esc(d.by)+" · ":"")+"Fan-made scenario, not official Gundam Assemble content</span><b>GA SQUADS</b></footer>"},TAG='<i class="tag">CUSTOM SCENARIO</i>',PIP='<i class="pip"><u></u><u></u><u></u></i>',MAP="<canvas data-b></canvas>";
var goalBox=function(d){return'<div class="gc"><i>SCENARIO GOALS</i><p>'+br(d.goal)+"</p>"+goals(d)+(d.vp.length?"<small>Scored at the end of each Phase, for each Objective you control.</small>":"")+"</div>"};
var T={brief:{n:"Mission briefing",d:"Two A4 pages: the story and map, then setup, scoring and rules."},poster:{n:"Battle map",d:"One A4 page on its side with the map as big as it goes. Best on the table."},field:{n:"Field sheet",d:"One A4 page in black and white, for any printer. Red pieces are solid, blue pieces are outlined."}};
// ---------- the pages ----------
function node(h){var e=document.createElement("div");e.innerHTML=h;return e.firstElementChild}
// two-column pages that fill up in order; next() moves on to a new column. More pages are added as they are needed
function columns(root,d,first){var pg=null,c=null,i=2;
 function next(){if(i>1){pg=node('<section class="pg p brief b2"><header class="sm"><h1>'+esc(d.name)+"</h1>"+(first?PIP:TAG)+'</header><div class="cols"><div></div><div></div></div>'+foot(d)+"</section>");root.appendChild(pg);i=0}c=pg.querySelectorAll(".cols>div")[i++]}
 next();return{next:next,add:function(h){var e=node(h);c.appendChild(e);if(c.scrollHeight>c.clientHeight+1&&c.children.length>1){e.remove();next();c.appendChild(e)}}}}
function ruleBlocks(d){return d.rules.map(function(r,i){return"<section>"+(i?"":"<h3>Special rules</h3>")+rule(r)+"</section>"})}
var over=function(e){return e.scrollHeight>e.clientHeight+1};
var F={
 brief:function(root,m,d){root.appendChild(node('<section class="pg p brief"><header>'+TAG+"<h1>"+esc(d.name)+"</h1>"+facts(m,d)+"</header>"+(d.story?'<p class="st">'+br(d.story)+"</p>":"")+(d.mission||d.brief?'<div class="ms">'+(d.mission?"<h2>"+esc(d.mission)+"</h2>":"")+"<p>"+br(d.brief)+"</p></div>":"")+'<div class="bd">'+MAP+'</div><div class="ky">'+key(m)+"</div>"+foot(d)+"</section>"));
  var c=columns(root,d,1);c.add("<section><h3>Set up the table</h3><ol>"+li(setup(m))+"</ol></section>");c.add("<section><h3>Set up your squad</h3><ol>"+li(SCN_SQUAD)+"</ol></section>");c.next();
  c.add(goalBox(d));ruleBlocks(d).forEach(c.add);c.add("<section><h3>Winning the game</h3><p>"+br(d.win)+"</p></section>")},
 poster:function(root,m,d){one(root,d,function(cls,rules){return'<section class="pg l poster '+cls+'"><div class="mp">'+MAP+'</div><div class="rl">'+TAG+"<h1>"+esc(d.name)+"</h1>"+PIP+facts(m,d)+'<p class="st">'+br(d.brief)+"</p>"+(d.vp.length?"<h3>Score each Phase</h3>"+goals(d):"")+rules+"<h3>Winning</h3><p>"+br(d.win)+'</p><div class="ky">'+key(m)+"</div>"+foot(d)+"</div></section>"},".rl")},
 field:function(root,m,d){one(root,d,function(cls,rules){return'<section class="pg p field '+cls+'"><header><h1>'+esc(d.name)+"</h1>"+TAG+facts(m,d)+'</header><p class="st"><b>'+esc(d.mission)+"</b> "+br(d.brief)+'</p><div class="bd"><canvas data-b data-ink="1"></canvas></div><div class="ky">'+key(m,1)+'</div><div class="c3"><div>'+(d.vp.length?"<h3>Score each Phase</h3>"+goals(d,1):"")+"<h3>Winning</h3><p>"+br(d.win)+"</p></div><div>"+rules+"</div><div><h3>Table setup</h3><ol>"+li(setup(m))+"</ol></div></div>"+foot(d)+"</section>"},"")}};
// one-page designs: all on the page, else the rules go on their own page, else smaller text as well
function one(root,d,html,box){var full=d.rules.length?"<h3>Special rules</h3>"+d.rules.map(rule).join(""):"",ref=full?"<h3>Special rules</h3><p>See the rules page.</p>":"",tries=[["",full],["",ref],["tight",ref]];
 for(var i=0;i<3;i++){var e=node(html(tries[i][0],tries[i][1]));root.appendChild(e);size(e);if(i===2||!over(box?e.querySelector(box):e))break;e.remove()}
 if(i&&full){var c=columns(root,d,0);ruleBlocks(d).forEach(c.add)}}
var MM=null;
// the map as large as its box allows (width set by the shape of the board)
function size(e){var c=e.querySelector("canvas[data-b]");if(!c)return;var g=CB.geo(MM,1),p=c.parentElement,l=p.classList.contains("mp"),h=l?742:p.clientHeight,w=l?9999:p.clientWidth,s=Math.min(h/g.h,w/g.w);c.style.width=g.w*s+"px";c.style.height=g.h*s+"px"}
var CSS=null;
function css(){if(!CSS){CSS=fetch("scenario.css").then(function(r){if(!r.ok)throw new Error("css");return r.text()});CSS.catch(function(){CSS=null})}return CSS}
// pages as JPEG pictures: [{src,l:landscape}]. step(n,of) reports progress
var K=2.5;
function build(k,m,d,step){return Promise.all([css(),CW.css(),CW.fontsReady(),CB.ready]).then(function(a){
 var host=document.createElement("div");host.style.cssText="position:fixed;left:-10000px;top:0;width:1200px;pointer-events:none";document.body.appendChild(host);var sh=host.attachShadow({mode:"open"}),st=document.createElement("style"),root=document.createElement("div");st.textContent=a[0];sh.appendChild(st);sh.appendChild(root);
 try{MM=m;F[k](root,m,d);[].forEach.call(root.children,size)}catch(e){host.remove();throw e}
 var L=[].slice.call(root.children),out=[];
 return L.reduce(function(p,e,i){return p.then(function(){if(step)step(i+1,L.length);return pic(e,m,a[1]+a[0])}).then(function(s){out.push(s)})},Promise.resolve()).then(function(){host.remove();return out},function(e){host.remove();throw e})})}
function pic(e,m,css){var R=e.getBoundingClientRect(),w=Math.round(R.width),h=Math.round(R.height),W=Math.round(w*K),H=Math.round(h*K),
  spots=[].map.call(e.querySelectorAll("canvas"),function(c){var r=c.getBoundingClientRect();return{c:c,x:(r.left-R.left)*K,y:(r.top-R.top)*K,w:r.width*K,h:r.height*K}});
 return CW.paint(e,css,w,h,W,H,true).then(function(cv){var x=cv.getContext("2d");
  spots.forEach(function(q){var ink=!!q.c.dataset.ink;if("b"in q.c.dataset){var t=document.createElement("canvas");CB.draw(t,ink?Object.assign({},m,{look:"ink"}):m,{s:q.h/CB.geo(m,1).h});x.drawImage(t,q.x,q.y,q.w,q.h);t.width=t.height=0}
   else CB.token(x,q.c.dataset.t,q.x+q.w/2,q.y+q.h/2,q.w*.84,CB.face,q.c.dataset.n||1,ink,false)});
  var s=cv.toDataURL("image/jpeg",.9);cv.width=cv.height=0;return{src:s,l:w>h}})}
function pdf(pages,title){return PDF.lib().then(function(js){var o=function(p){return p.l?"landscape":"portrait"},d=new js.jsPDF({unit:"mm",format:"a4",orientation:o(pages[0])});d.setProperties({title:title,creator:"GA SQUADS"});
 pages.forEach(function(p,i){if(i)d.addPage("a4",o(p));d.addImage(p.src,"JPEG",0,0,p.l?297:210,p.l?210:297)});return d.output("blob")})}
return{T:T,setup:setup,parts:parts,has:has,groups:groups,build:build,pdf:pdf}})();
