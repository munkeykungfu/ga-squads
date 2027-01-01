// Full-screen card viewer: sharp images from Bandai's official card list, card details from carddata.js,
// flip between card sides, pinch or double-tap to zoom, swipe or arrows for the next card.
(function(){
var HD="https://global.bandai-hobby.net/en-us/site/gundam-assemble/images/";
var HDC="ga-hd"; // cache kept across app updates (see sw.js)
var st={list:[],i:0,f:0,z:1,sum:false};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
// [Damage 2] style keywords become the card symbols
function tx(s){return GSYM.tx(esc(s))}
function isTok(k){var c=cd(k);return!!(c&&c.kind==="token")}
function isU(k){return /-U/.test(k)&&!isTok(k)}
function tokImg(k){return "https://global.bandai-hobby.net/en-others/site/gundam-assemble/images/othercard/card/img_card_"+k.toLowerCase()+"_en.webp"}
function faces(k){var l=k.toLowerCase(),nw=NC.has(k);
 if(nw&&!isU(k))return isTok(k)?[{n:"Card",src:NC.src(k),th:NC.th(k),nw:1}]:[{n:"Full card",src:NC.src(k),th:NC.th(k),nw:1},{n:"Summary",src:NC.src(k,"b"),th:NC.th(k),nw:1}];
 if(isU(k))return nw?[{n:"Card",src:NC.src(k),th:NC.th(k),nw:1},{n:"Rules",src:NC.src(k,"r"),nw:1}].concat(PX.has(k)?[]:[{n:"Model",src:HD+"unitlist/unit/img_unit_"+l+".webp"}]):[{n:"Card",src:HD+"unitlist/card/img_card_"+l+"_en.webp",th:"img/"+k+".jpg"},{n:"Rules",src:HD+"unitlist/card/img_card_front_"+l+"_en.webp"},{n:"Model",src:HD+"unitlist/unit/img_unit_"+l+".webp"}];
if(isTok(k))return[{n:"Card",src:tokImg(k)}];
 return[{n:"Card",src:HD+"tacticscard/card/img_card_"+l+"_en.webp",th:"img/"+k+".jpg"}]}
// the side a card opens on. The Database list already shows the whole tactics card, so from there it opens on the Summary
function first(){var F=faces(st.list[st.i]);return st.sum&&F[1]&&F[1].n==="Summary"?1:0}
function cd(k){return(window.CD||{})[k]}
// all searchable words for a card (weapon, ability and effect text)
function words(k){var c=cd(k);if(!c)return"";var a=[c.sig,c.type,c.e,c.c,c.tok&&c.tok.n,c.tok&&"token"];
 (c.w||[]).forEach(function(w){a.push(w.n,w.e,w.c,(w.tags||[]).join(" "))});(c.a||[]).forEach(function(x){a.push(x.n,x.k,x.e)});
 if(window.ERR)a.push(ERR.words(k));return a.filter(Boolean).join(" ")}
// Special range area: grey origin hex (this unit) and red target hexes, flat-top, from weapon hx
function hexSvg(t,R){var h=Math.sqrt(3)/2*R,pts=[[0,0,1]].concat(t.map(function(p){return[p[0],p[1],0]}));
 var xs=pts.map(function(p){return p[0]*1.5*R}),ys=pts.map(function(p){return p[1]*h}),
  x0=Math.min.apply(0,xs)-R-1,y0=Math.min.apply(0,ys)-h-1,w=Math.max.apply(0,xs)+R+1-x0,ht=Math.max.apply(0,ys)+h+1-y0;
 function poly(cx,cy){var a=[];for(var i=0;i<6;i++){var g=Math.PI/3*i;a.push((cx+R*.94*Math.cos(g)).toFixed(1)+","+(cy+R*.94*Math.sin(g)).toFixed(1))}return a.join(" ")}
 return '<svg viewBox="'+x0.toFixed(1)+' '+y0.toFixed(1)+' '+w.toFixed(1)+' '+ht.toFixed(1)+'" width="'+Math.round(w)+'" height="'+Math.round(ht)+'" aria-hidden="true">'
  +pts.map(function(p,i){return '<polygon class="'+(p[2]?"o":"t")+'" points="'+poly(xs[i],ys[i])+'"/>'}).join("")+'</svg>'}
function area(w){var t=w.hx;if(!t||!t.length)return"";
 return '<div class="cvhx" role="img" aria-label="Attack area: '+t.length+' target hexes">'+hexSvg(t,13)
  +'<div><p><b>Attack area</b> · '+t.length+' hexes</p><p class="lg"><i class="o"></i>This unit <i class="t"></i>Targets</p></div></div>'}
var fixed=[];function fx(n){return fixed.indexOf(n)>=0?'<span class="erFix">Corrected</span>':""}
function weap(w){var s=w.s||[];
 return '<div class="cvw"><div class="cvwh"><b>'+esc(w.n)+'</b>'+fx(w.n)+(w.tags||[]).map(function(t){return '<span class="kw">'+esc(t)+'</span>'}).join("")+'</div>'
  +(s.length?'<div class="cvst"><span>'+GSYM.icon("tl")+'<i>Timeline</i>'+esc(s[0])+'</span><span>'+GSYM.icon("rng")+'<i>Range</i>'+esc(s[1]==="SP"?"Special":s[1])+'</span><span>'+GSYM.icon("fistb")+'<i>Strength</i>'+esc(s[2])+'</span></div>':"")+area(w)
  +(w.e?'<p><em>Effect</em> '+tx(w.e)+'</p>':"")+(w.c?'<p>'+GSYM.tag("Critical")+' '+tx(w.c)+'</p>':"")+'</div>'}
// signature pair: a unit and its signature tactics card(s) share the same sig trait
function nsig(s){return String(s||"").replace(/[\u2018\u2019]/g,"'").trim().toLowerCase()}
function sigMates(k){var c=cd(k),u=isU(k);if(!c||!c.sig||isTok(k))return[];var s=nsig(c.sig);
 return Object.keys(window.CD||{}).filter(function(j){return j!==k&&!isTok(j)&&isU(j)!==u&&nsig(cd(j).sig)===s}).sort()}
function brief(e){e=String(e||"").replace(/\[([^\]]+)\]/g,"$1");var m=e.match(/^.*?[.!?](?=\s+[A-Z]|$)/);e=m?m[0].trim():e;return e.length>110?e.slice(0,107).replace(/\s+\S*$/,"")+"…":e}
function sigPanel(k){var M=sigMates(k),u=isU(k);if(!M.length)return"";
 return M.map(function(j){var c=cd(j),sub=u?brief(c.e||(c.w&&c.w[0]&&c.w[0].e)):("HP "+c.hp+" · VP "+c.vp+(c.tl!=null?" · TL "+c.tl:"")+" · "+j);
  return '<button class="cvsig'+(u?"":" u")+'" data-cv="go" data-v="'+esc(j)+'" aria-label="Open signature '+(u?"tactics card":"unit")+' '+esc(c.name)+'"><img alt="" loading="lazy" src="'+esc(NC.th(j))+'">'
   +'<span class="t"><span class="h">Signature '+(u?"tactics":"unit")+'</span><b>'+esc(c.name)+(u&&c.type?' '+GSYM.tag(c.type):"")+'</b>'
   +(sub?'<span class="s">'+esc(sub)+'</span>':"")+'</span><span class="ar" aria-hidden="true">›</span></button>'}).join("")}
function info(k){var c=cd(k);if(!c)return'<p class="mute">No details for this card yet.</p>';var h=window.ERR?ERR.box(k):"";fixed=window.ERR?ERR.marks(k):[];
 if(isTok(k)){h+='<p class="cvty">Token</p>';if(c.of&&cd(c.of))h+='<p><em>Placed by</em> <button class="tg" data-cv="go" data-v="'+esc(c.of)+'">'+esc(cd(c.of).name)+'</button></p>';if(c.hp!=null)h+='<div class="cvhp"><span><i>HP</i>'+esc(c.hp)+'</span><span><i>VP</i>'+esc(c.vp)+'</span></div>'}
 else if(isU(k))h+='<div class="cvhp"><span><i>HP</i>'+esc(c.hp)+'</span><span><i>VP</i>'+esc(c.vp)+'</span>'+(c.tl!=null?'<span><i>TL</i>'+esc(c.tl)+'</span>':"")+'</div>';
 else if(c.type)h+='<p class="cvty">'+GSYM.tag(c.type)+'</p>';
 var tags=(c.sig?'<span class="tg k">'+esc(c.sig)+'</span>':"")+(c.tr||[]).map(function(t){return '<span class="tg w">'+esc(t)+'</span>'}).join("");
 if(tags)h+='<div class="cvtags">'+tags+'</div>';
 h+=sigPanel(k);
 if(c.scn)h+='<p class="cvscn"><em>Scenario</em> '+esc(c.scn)+' only</p>';
 if(c.tok)h+='<p class="cvtok"><em>Tokens</em> '+(c.tok.k&&cd(c.tok.k)?'<button class="tg" data-cv="go" data-v="'+esc(c.tok.k)+'">'+esc(c.tok.n)+'</button>':esc(c.tok.n))+' ×'+esc(c.tok.q)+(/^ammo$/i.test(c.tok.n)?'':' <span class="mute">(placed on the board)</span>')+'</p>';
 if(c.e)h+='<p><em>Effect</em> '+tx(c.e)+'</p>';if(c.c)h+='<p>'+GSYM.tag("Critical")+' '+tx(c.c)+'</p>';
 if(c.w&&c.w.length)h+='<h3>'+(c.w.length>1?"Weapons":"Weapon")+'</h3>'+c.w.map(weap).join("");
 if(c.a&&c.a.length)h+='<h3>Abilities</h3>'+c.a.map(function(x){return '<div class="cvw"><div class="cvwh"><b>'+esc(x.n)+'</b>'+fx(x.n)+(x.k?GSYM.tag(x.k):"")+(x.cost?GSYM.tag(x.cost):"")+'</div>'+(x.e?'<p>'+tx(x.e)+'</p>':"")+'</div>'}).join("");
 h+='<p class="mute">'+esc(c.set)+' · details from the official card list</p>';
 if(window.RV)h+=RV.cardRulings(k);return h}
function hasHD(){return typeof caches!=="undefined"}
function setImg(){var k=st.list[st.i],F=faces(k),f=F[st.f],box=document.querySelector("#lb .cvimg");if(!box)return;
 var im=box.querySelector("img"),msg=box.querySelector(".cvmsg"),want=f.src;st.z=1;zoom(1);
 box.classList.toggle("nc-v",!!f.nw);im.classList.add("lo");im.alt=(cd(k)||{}).name||k;
 if(f.th){im.src=f.th;msg.textContent=""}else{im.removeAttribute("src");msg.textContent="Loading the sharp image…"}
 var hi=new Image();function erOn(){return!!document.querySelector("#lb [data-er=img][aria-pressed=true]")}
 hi.onload=function(){if(st.list[st.i]!==k||faces(k)[st.f].src!==want||erOn())return;im.src=want;im.classList.remove("lo");msg.textContent=""};
 hi.onerror=function(){if(st.list[st.i]!==k||erOn())return;msg.textContent=f.th?"Showing the small image. The sharp one needs internet the first time.":"This side needs internet the first time you open it."};hi.src=want;
 document.querySelectorAll("#lb .cvf button").forEach(function(b,j){b.setAttribute("aria-pressed",j===st.f)});erBtn(false)}
// errata button: show Bandai's errata picture in the image area (zoom still works), press again for the card
function erBtn(on){var b=document.querySelector("#lb [data-er=img]");if(!b)return;b.setAttribute("aria-pressed",String(on));b.textContent=on?"Back to the card":"See Bandai’s errata image"}
function erImg(){var k=st.list[st.i],e=window.ERR&&ERR.get(k),d=document.getElementById("lb");if(!e||!d)return;
 var b=d.querySelector("[data-er=img]");if(b&&b.getAttribute("aria-pressed")==="true"){setImg();return}
 var box=d.querySelector(".cvimg"),im=box.querySelector("img");st.z=1;zoom(1);im.src=e.img;im.alt="Bandai errata for "+((cd(k)||{}).name||k);im.classList.remove("lo");box.querySelector(".cvmsg").textContent="";box.classList.remove("nc-v");
 d.querySelectorAll(".cvf .seg").forEach(function(x){x.setAttribute("aria-pressed","false")});erBtn(true);d.querySelector(".cvwrap").scrollTop=0}
function paint(){var k=st.list[st.i],c=cd(k)||{},F=faces(k),n=st.list.length,d=document.getElementById("lb");
 d.setAttribute("aria-label",c.name||k);
 d.querySelector(".cvt").innerHTML='<b>'+esc(c.name||k)+'</b> <span class="pill">'+esc(k)+'</span>'+(window.ERR?ERR.tag(k):"")+(n>1?'<span class="mute cvn">'+(st.i+1)+' of '+n+'</span>':"");
 d.querySelector(".cvf").innerHTML=(F.length>1?F.map(function(f,j){return '<button class="sm seg" data-cv="f" data-v="'+j+'">'+f.n+'</button>'}).join(""):"")+'<button class="sm" data-cv="z">Zoom</button>';
 d.querySelector(".cvinfo").innerHTML=info(k);
 d.querySelector("[data-cv=p]").disabled=st.i<=0;d.querySelector("[data-cv=n]").disabled=st.i>=n-1;
 d.querySelector(".cvwrap").scrollTop=0;setImg()}
function zoom(z){st.z=Math.max(1,Math.min(4,z));var box=document.querySelector("#lb .cvimg");if(!box)return;
 box.querySelector("img").style.width=(st.z*100)+"%";box.classList.toggle("zm",st.z>1)}
function step(d){var j=st.i+d;if(j<0||j>=st.list.length)return;st.i=j;st.f=first();paint()}
function open(k,list,sum){list=(list&&list.indexOf(k)>=0)?list:[k];st.list=list;st.i=list.indexOf(k);st.sum=!!sum;st.f=first();
 var x=document.getElementById("lb");if(x)x.remove();var d=document.createElement("div");d.id="lb";d.className="cv";d.setAttribute("role","dialog");
 d.innerHTML='<div class="cvwrap"><div class="cvbar"><button class="sm" data-cv="p" aria-label="Previous card">‹</button><div class="cvt"></div><button class="sm" data-cv="n" aria-label="Next card">›</button><button class="sm" data-a="lbx" aria-label="Close">✕</button></div>'
  +'<div class="cvimg"><img alt="" decoding="async"><p class="cvmsg mute" role="status"></p></div><div class="cvf"></div><div class="cvinfo"></div></div>';
 document.body.appendChild(d);
 if(!(history.state&&history.state.cv))history.pushState({cv:1},"");
 wire(d.querySelector(".cvimg"));paint()}
function close(){var x=document.getElementById("lb");if(x&&x.classList.contains("cv"))x.remove()}
// touch: swipe sideways for next card, pinch or double-tap to zoom, drag to pan when zoomed
function wire(box){var P={},d0=0,z0=1,sx=0,sy=0,t0=0,lastTap=0,pinched=false;
 box.addEventListener("pointerdown",function(e){P[e.pointerId]=e;var ids=Object.keys(P);
  if(ids.length===1){sx=e.clientX;sy=e.clientY;t0=Date.now();pinched=false}
  if(ids.length===2){var a=P[ids[0]],b=P[ids[1]];d0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);z0=st.z;pinched=true}});
 box.addEventListener("pointermove",function(e){if(!P[e.pointerId])return;P[e.pointerId]=e;var ids=Object.keys(P);
  if(ids.length===2&&d0){var a=P[ids[0]],b=P[ids[1]];zoom(z0*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/d0)}});
 function up(e){if(!P[e.pointerId])return;delete P[e.pointerId];if(Object.keys(P).length)return;d0=0;
  var dx=e.clientX-sx,dy=e.clientY-sy,dt=Date.now()-t0;if(pinched)return;
  if(st.z===1&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5&&dt<700){step(dx<0?1:-1);return}
  if(Math.abs(dx)<10&&Math.abs(dy)<10&&dt<300){var n=Date.now();if(n-lastTap<350){var r=box.getBoundingClientRect(),fx=(e.clientX-r.left+box.scrollLeft)/box.scrollWidth,fy=(e.clientY-r.top+box.scrollTop)/box.scrollHeight;
   zoom(st.z>1?1:2.5);box.scrollLeft=fx*box.scrollWidth-(e.clientX-r.left);box.scrollTop=fy*box.scrollHeight-(e.clientY-r.top);lastTap=0}else lastTap=n}}
 box.addEventListener("pointerup",up);box.addEventListener("pointercancel",function(e){delete P[e.pointerId];d0=0})}
document.addEventListener("click",function(e){if(e.target.closest("#lb [data-er=img]")){erImg();return}var b=e.target.closest("[data-cv]");if(!b||!document.getElementById("lb"))return;var a=b.dataset.cv;
 if(a==="p")step(-1);if(a==="n")step(1);if(a==="f"){st.f=+b.dataset.v;setImg()}if(a==="z")zoom(st.z>1?1:2.5);
 if(a==="go"){var g=b.dataset.v,j=st.list.indexOf(g);if(j<0){st.list=st.list.slice(0,st.i+1).concat([g],st.list.slice(st.i+1));j=st.i+1}st.i=j;st.f=first();paint()}});
document.addEventListener("keydown",function(e){var d=document.getElementById("lb");if(!d||!d.classList.contains("cv"))return;
 if(e.key==="ArrowLeft")step(-1);if(e.key==="ArrowRight")step(1)});
// Android back button closes the viewer instead of leaving the app
window.addEventListener("popstate",function(){close()});
// save every sharp image for use without internet
function all(){var urls=NC.more();Object.keys(window.CD||{}).forEach(function(k){faces(k).forEach(function(f){urls.push(f.src)})});return urls}
function saveAll(onp){if(!hasHD())return Promise.reject(new Error("no cache"));var urls=all(),done=0,bad=0;
 return caches.open(HDC).then(function(c){var q=urls.slice();function next(){var u=q.shift();if(!u)return Promise.resolve();
  return c.match(u).then(function(m){return m||fetch(u,{mode:"no-cors"}).then(function(r){return c.put(u,r)})}).catch(function(){bad++}).then(function(){done++;onp(done,urls.length,bad);return next()})}
  return Promise.all([next(),next(),next(),next()])}).then(function(){return{n:urls.length,bad:bad}})}
function savedCount(){if(!hasHD())return Promise.resolve(0);return caches.open(HDC).then(function(c){return c.keys()}).then(function(k){if(!NC.on())return k.length;var have={};k.forEach(function(r){have[r.url]=1});return all().filter(function(u){return have[new URL(u,location.href).href]}).length})}
window.CV={open:open,faces:faces,isTok:isTok,tokImg:tokImg,close:close,words:words,saveAll:saveAll,savedCount:savedCount,total:function(){return all().length}};
})();
