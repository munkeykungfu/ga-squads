// High-res card pages for Export > Card images. Bandai's site lets the app show its card images but not copy them into
// a file, so jsPDF can't use them: instead the pages are laid out as HTML (#prt in cards.css) and sent to the browser's
// print screen, which can also save them as a PDF. Page plan: PDF.layout in pdf.js.
var PRT=(function(){
var HDC="ga-hd",WAIT=30000,old="";
function load(u){return new Promise(function(ok,no){var i=new Image(),t=setTimeout(function(){i.src="";no(new Error("timeout"))},WAIT);
 i.onload=function(){clearTimeout(t);i.naturalWidth?ok({u:u,r:i.naturalHeight/i.naturalWidth}):no(new Error("empty"))};i.onerror=function(){clearTimeout(t);no(new Error("failed"))};i.src=u})}
// a failed answer can end up in the sharp image cache (sw.js can't tell them apart): forget it so Try again really tries again
function forget(u){return window.caches?caches.open(HDC).then(function(c){return c.delete(u)}).catch(function(){}):Promise.resolve()}
function custom(k){return!!(window.CW&&CW.isK(k))}
function drawn(k){return!NC.has(k)&&!!(window.PCARD&&window.CD&&CD[k])}
function src(k,s){if(s==="u"&&NC.has(k))return NC.src(k,"p");var F=CV.faces(k);return s==="rules"?F[1].src:F[0].src}
function low(k,s){return s==="rules"||s==="u"&&NC.has(k)?"":NC.th(k)}
function clear(){var p=document.getElementById("prt");if(p)p.remove();document.body.classList.remove("prting");if(old){document.title=old;old=""}}
function card(c,G){var g=G[c.k+"|"+c.s],box='<div class="pcard" style="left:'+c.x+'mm;top:'+c.y+'mm;width:'+c.w+'mm;height:'+c.h.toFixed(2)+'mm">';
 if(c.s==="u"&&!custom(c.k)&&drawn(c.k))return box+PCARD.html(c.k,"",g&&g.u)+'</div>';
 if(!g)return box+'<div class="pmiss">'+esc(c.n)+'</div></div>';
 return box+'<img alt="'+esc(c.n)+'"'+(c.s==="u"&&custom(c.k)?' class="up"':"")+' src="'+esc(g.u)+'"></div>'}
function cuts(p){var d="",g=1.5,add=function(X,Y,L){var x0=X[0],x1=X[X.length-1],y0=Y[0],y1=Y[Y.length-1];X.forEach(function(x){d+="M"+x+" "+(y0-g-L)+"v"+L+"M"+x+" "+(y1+g)+"v"+L});Y.forEach(function(y){d+="M"+(x0-g-L)+" "+y+"h"+L+"M"+(x1+g)+" "+y+"h"+L})};
 if(p.each)p.c.forEach(function(c){add([c.x,c.x+c.w],[c.y,c.y+c.h],4)});else add(p.xs,p.ys,5);
 return '<svg class="pcuts" viewBox="0 0 210 297"><path d="'+d+'"/></svg>'}
// o: player, date, units, low = use the app's small images where a download failed, step(done, of), live() = still wanted
// -> {pages, bad: names of images that didn't download}
function make(spec,o){clear();var G={},want={},plan=function(){return spec.list.map(function(q){return PDF.layout(q,o.units,true,function(k,s){var g=G[k+"|"+s];return Math.min(PDF.FH+4,g?PDF.FW*g.r:PDF.FH)})})};
 plan().forEach(function(P){P.forEach(function(p){p.c.forEach(function(c){if(c.k)want[c.k+"|"+c.s]=c})})});
 var ids=Object.keys(want),q=ids.slice(),done=0,bad=[];
 function next(){var id=q.shift();if(!id||!o.live())return Promise.resolve();var c=want[id],job;
  if(custom(c.k))job=CW.jpeg(c.k).then(function(u){if(u)G[id]={u:u,r:63/88}});
  else{var u=src(c.k,c.s);job=load(u).catch(function(){return forget(u).then(function(){bad.push(c.n);var l=o.low&&low(c.k,c.s);return l?load(l).catch(function(){}):null})}).then(function(g){if(g)G[id]=g})}
  return job.then(function(){o.step(++done,ids.length);return next()})}
 return Promise.all([next(),next(),next(),next(),CW.fontsReady()]).then(function(){if(!o.live())return null;if(bad.length&&!o.low)return{pages:0,bad:bad};
  var n=0,h="",L=spec.list,all=plan(),tot=all.reduce(function(s,P){return s+P.length},0);
  L.forEach(function(sq,i){var w=PDF.warning(sq);all[i].forEach(function(p){n++;h+='<section class="ppg"><p class="pline pl1">'+esc(PDF.title(sq,o,L.length>1?spec.title:""))+'</p><p class="pline pl2">Print at 100% (actual size)</p>'+(w?'<p class="pline pl3">'+esc(w)+'</p>':"")
   +p.c.map(function(c){return card(c,G)}).join("")+cuts(p)+'<p class="pline pl4">GA SQUADS · Page '+n+' of '+tot+'</p></section>'})});
  var d=document.createElement("div");d.id="prt";d.setAttribute("aria-hidden","true");d.innerHTML='<style>@page{size:A4 portrait;margin:0}</style>'+h;document.body.appendChild(d);d.querySelectorAll(".pcd").forEach(PCARD.fit);
  return Promise.all([].map.call(d.querySelectorAll("img"),function(i){return i.decode?i.decode().catch(function(){}):null})).then(function(){return{pages:n,bad:bad}})})}
// one page with one picture of w x h mm at the top, with cut lines (the squad card)
function one(img,n,w,h){clear();var x=(210-w)/2,y=20,d=document.createElement("div");d.id="prt";d.setAttribute("aria-hidden","true");
 d.innerHTML='<style>@page{size:A4 portrait;margin:0}</style><section class="ppg"><p class="pline pl1">'+esc(n)+'</p><p class="pline pl2">Print at 100% (actual size)</p><div class="pcard" style="left:'+x+'mm;top:'+y+'mm;width:'+w+'mm;height:'+h+'mm"><img alt="'+esc(n)+'" src="'+img+'"></div>'+cuts({xs:[x,x+w],ys:[y,y+h]})+'<p class="pline pl4">GA SQUADS</p></section>';
 document.body.appendChild(d);var i=d.querySelector("img");return i.decode?i.decode().catch(function(){}):Promise.resolve()}
// the file name browsers suggest for Save as PDF is the page title
function print(name){if(!document.getElementById("prt"))return;document.body.classList.add("prting");if(!old)old=document.title;document.title=name;window.print()}
// put the title back afterwards; the pages stay until the box closes, because Android prints them later than it says
window.addEventListener("afterprint",function(){if(old){document.title=old;old=""}});
return{make:make,one:one,print:print,clear:clear}})();
