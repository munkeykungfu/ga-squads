// Squad PDF export: a text list or card images, made on the phone with jsPDF (lib/, cached for offline use).
// Loaded before app.js; runs only when an Export PDF button is pressed.
var PDF=(function(){
var TYN={A:"Attack",C:"Command",R:"Response"},TYC={A:[196,22,28],C:[35,43,120],R:[230,115,0]},INK=[22,32,46],MUTE=[93,107,124],LINE=[207,214,223];
var W=210,H=297,M=12,CW=W-2*M,job=null,out=null;
function lib(){if(window.jspdf)return Promise.resolve(window.jspdf);
 return new Promise(function(ok,no){var s=document.createElement("script");s.src="lib/jspdf.umd.min.js";s.onload=function(){ok(window.jspdf)};s.onerror=function(){no(new Error("The PDF tool didn’t load. Open the app once with a connection so it can save it for offline use."))};document.head.appendChild(s)})}
// the built-in PDF fonts only cover Western European letters
function t(s){return String(s==null?"":s).replace(/[‘’ʼ]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,"-").replace(/…/g,"...").replace(/[^\x00-\xff]/g,"")}
function uName(n){return n.replace(/ \[[A-Z0-9]+-U\d+A?\]$/,"")}
function tKey(n){var m=/\(([A-Z0-9]+-T\d+)\)$/.exec(n);return m?m[1]:""}
function tName(n){return n.replace(/ \([A-Z0-9]+-T\d+\)$/,"")}
function fname(s){return (t(s).replace(/[^A-Za-z0-9 _-]+/g,"").trim().replace(/\s+/g,"-")||"squad")+".pdf"}
function img(src){return fetch(src).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return new Promise(function(ok){var f=new FileReader();f.onload=function(){ok(f.result)};f.onerror=function(){ok(null)};f.readAsDataURL(b)})}).catch(function(){return null})}
// a picture of the new card design as a JPEG, or null when it isn't on this device
function webp(src){return new Promise(function(ok){var i=new Image();i.onload=function(){try{var c=document.createElement("canvas");c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext("2d").drawImage(i,0,0);ok(c.toDataURL("image/jpeg",.9))}catch(e){ok(null)}};i.onerror=function(){ok(null)};i.src=src})}
// squads to print: {name, sub, u:[], t:[], note, probs:[]}
function tyo(n){var i="ACR".indexOf(ty(n));return i<0?3:i}
function fromSquad(q){return{name:q.name+(qsz(q)===5?" (5v5)":q12(q)?" (4 + 12)":""),u:q.u.concat(q.cr?[q.cr]:[]).filter(Boolean),t:q.t.filter(Boolean),note:q.note||"",cc:!!(window.CW&&window.CW.has(q.u,q.t))}}
// squads with custom cards say so on the sheet
function ccMark(d,q,y){if(!q.cc)return y;d.setFont("helvetica","bold");y=para(d,"NON-OFFICIAL CONTENT: this squad uses custom cards (not allowed in the Challenger Cup).",M,y,CW,9,[142,47,181]);d.setFont("helvetica","normal");return y+3}
function fromReg(r){var c=regCheck(r);return{title:r.name,note:r.note||"",probs:c.all,list:r.regs.map(function(q,i){return{name:qn(q,i),sub:"Squad "+(i+1),u:q.u.filter(Boolean),t:q.t.filter(Boolean),probs:c.sq[i]}})}}

function head(d,title,meta){d.setTextColor.apply(d,INK);d.setFont("helvetica","bold");d.setFontSize(20);d.text(d.splitTextToSize(t(title),CW)[0],M,M+8);
 d.setFont("helvetica","normal");d.setFontSize(10);d.setTextColor.apply(d,MUTE);d.text(t(meta),M,M+14);
 d.setDrawColor(196,22,28);d.setLineWidth(1.2);d.line(M,M+17,M+CW/3,M+17);d.setDrawColor(10,88,173);d.line(M+CW/3,M+17,M+2*CW/3,M+17);d.setDrawColor(232,169,0);d.line(M+2*CW/3,M+17,M+CW,M+17);return M+25}
function meta(o){return [o.player,o.date].filter(Boolean).join("   ·   ")}
function foot(d){var n=d.getNumberOfPages();for(var i=1;i<=n;i++){d.setPage(i);d.setFont("helvetica","normal");d.setFontSize(8);d.setTextColor.apply(d,MUTE);d.text("GA SQUADS",M,H-7);d.text("Page "+i+" of "+n,W-M,H-7,{align:"right"})}}
function para(d,s,x,y,w,sz,col){d.setFontSize(sz);d.setTextColor.apply(d,col||INK);var L=d.splitTextToSize(t(s),w);d.text(L,x,y);return y+L.length*sz*0.42}
function probs(d,a,y){if(!a||!a.length)return y;d.setFont("helvetica","bold");y=para(d,"Not valid yet:",M,y,CW,9,[196,22,28]);d.setFont("helvetica","normal");a.forEach(function(p){y=para(d,"- "+p,M+2,y,CW-2,9,[196,22,28])});return y+5}

// text list: units with traits, tactics grouped by type
function textSq(d,q,y,solo){var need=20+q.u.length*5+(q.t.length>9?Math.ceil(q.t.length/2)*5+3:q.t.length*5)+8+(q.note?12:0);if(y+need>H-16){d.addPage();y=M+4}
 if(!solo){d.setFont("helvetica","bold");d.setTextColor.apply(d,INK);d.setFontSize(14);d.text(t(q.name),M,y);
 if(q.sub){d.setFont("helvetica","normal");d.setFontSize(10);d.setTextColor.apply(d,MUTE);d.text(t(q.sub),W-M,y,{align:"right"})}
 y+=3;d.setDrawColor.apply(d,LINE);d.setLineWidth(.3);d.line(M,y,W-M,y);y+=6}y=ccMark(d,q,probs(d,q.probs,y));
 d.setFont("helvetica","bold");d.setFontSize(10);d.setTextColor.apply(d,MUTE);d.text("UNITS ("+q.u.length+")",M,y);y+=5.5;
 q.u.forEach(function(n){var k=upk(n),tr=UT[n]||[];d.setFont("helvetica","bold");d.setFontSize(10.5);d.setTextColor.apply(d,INK);d.text(t(uName(n)),M+2,y);
  d.setFont("helvetica","normal");d.setFontSize(9);d.setTextColor.apply(d,MUTE);if(k)d.text(k,M+92,y);d.text(d.splitTextToSize(t(tr.join(", ")),CW-112)[0]||"",M+112,y);y+=5});
 y+=2;d.setFont("helvetica","bold");d.setFontSize(10);d.setTextColor.apply(d,MUTE);d.text("TACTICS CARDS ("+q.t.length+")",M,y);y+=5.5;
 if(q.t.length>9){var ts=q.t.slice().sort(function(a,b){return tyo(a)-tyo(b)||a.localeCompare(b)}),rows=Math.ceil(ts.length/2);
  ts.forEach(function(n,i){var x=M+2+(i<rows?0:CW/2),yy=y+(i%rows)*5,g=ty(n),c=TYC[g]||MUTE;d.setFillColor.apply(d,c);d.rect(x,yy-3.2,1.6,4,"F");
   d.setFont("helvetica","bold");d.setFontSize(8);d.setTextColor.apply(d,c);d.text(g||"-",x+3.5,yy);
   d.setFont("helvetica","normal");d.setFontSize(10);d.setTextColor.apply(d,INK);d.text(d.splitTextToSize(t(tName(n)),52)[0],x+8,yy);
   d.setFontSize(8.5);d.setTextColor.apply(d,MUTE);var k=tKey(n);if(k)d.text(k,x+CW/2-6,yy,{align:"right"})});
  y+=rows*5;d.setFontSize(8);d.setTextColor.apply(d,MUTE);d.text("A = Attack, C = Command, R = Response",M+2,y);y+=3}
 else ["A","C","R",""].forEach(function(g){var a=q.t.filter(function(n){return ty(n)===g}).sort(function(x,z){return x.localeCompare(z)});if(!a.length)return;
  a.forEach(function(n,i){var c=TYC[g]||MUTE;d.setFillColor.apply(d,c);d.rect(M+2,y-3.2,1.6,4,"F");
   if(!i){d.setFont("helvetica","bold");d.setFontSize(8.5);d.setTextColor.apply(d,c);d.text(TYN[g]||"Other",M+6,y)}
   d.setFont("helvetica","normal");d.setFontSize(10.5);d.setTextColor.apply(d,INK);d.text(t(tName(n)),M+30,y);
   d.setFontSize(9);d.setTextColor.apply(d,MUTE);var k=tKey(n);if(k)d.text(k,M+92,y);var r=ctr(n);if(r)d.text(t("Needs "+r),M+112,y);y+=5})});
 if(q.note){y+=1;d.setFont("helvetica","italic");y=para(d,q.note,M,y+1,CW,9.5,MUTE);d.setFont("helvetica","normal")}
 return y+8}

// card images: real-size cards to print and cut out. Tactics (and units, if picked) are playing cards, 63 x 88 mm,
// nine to a page and edge to edge; full-size units are 148 mm wide (the card is A6 plus its bottom tab), two to a page.
// Two outputs share layout(): cardprint.js prints Bandai's sharp images (needs internet), cardSq below makes a PDF
// without internet: units are drawn by the app at either size (pcard.js), tactics use the small images kept in the app.
var PW=63,PH=88,PX=10.5,PY=16.5,FW=148,FH=FW*207/281,DH=105,GAP=12;
// cut lines sit just outside the cards: at every column and row edge
function cuts(d,xs,ys,len){var g=1.5,x0=xs[0],x1=xs[xs.length-1],y0=ys[0],y1=ys[ys.length-1];d.setDrawColor(0);d.setLineWidth(.2);
 xs.forEach(function(x){d.line(x,y0-g-len,x,y0-g);d.line(x,y1+g,x,y1+g+len)});ys.forEach(function(y){d.line(x0-g-len,y,x0-g,y);d.line(x1+g,y,x1+g+len,y)})}
function seq(n,at,step){var a=[];for(var i=0;i<=n;i++)a.push(at+i*step);return a}
function one(d,s,w){var L=d.splitTextToSize(t(s),w);return L.length>1?L[0].replace(/\s+$/,"")+"...":L[0]||""}
function warning(q){return[q.cc?"NON-OFFICIAL CONTENT: this squad uses custom cards (not allowed in the Challenger Cup).":"",q.probs&&q.probs.length?"Not valid yet: "+q.probs.join("; "):""].filter(Boolean).join(" ")}
function title(q,o,set){return[set,q.sub,q.name,meta(o)].filter(Boolean).join("   ·   ")}
// pages of a squad: [{c:[{k,n,s,x,y,w,h}],xs,ys,len}] or one xs/ys per card. both = rules and picture side of full-size units;
// tall(k,s) = height of a full-size card side for its 148 mm width
function layout(q,units,both,tall){var P=[],cus=function(k){return!!(window.CW&&window.CW.isK(k))},
  ts=q.t.slice().sort(function(a,b){return tyo(a)-tyo(b)||a.localeCompare(b)}).map(function(n){return{k:tKey(n),n:tName(n),s:"t"}}),us=q.u.map(function(n){return{k:upk(n),n:uName(n),s:"u"}});
 if(units==="full"){var F=[];us.sort(function(a,b){return cus(a.k)-cus(b.k)}).forEach(function(c){if(both&&!cus(c.k))F.push({k:c.k,n:c.n+" (rules side)",s:"rules"});F.push({k:c.k,n:c.n,s:"full"})});
  for(var i=0;i<F.length;i+=2)P.push({c:F.slice(i,i+2).map(function(c,j){c.w=FW;c.h=cus(c.k)?FW*63/88:tall(c.k,c.s);c.x=(W-FW)/2;c.y=(H-2*FH-GAP)/2+j*(FH+GAP);return c}),each:1})}
 else ts=us.concat(ts);
 for(var k=0;k<ts.length;k+=9){var pg=ts.slice(k,k+9);P.push({c:pg.map(function(c,j){c.x=PX+j%3*PW;c.y=PY+Math.floor(j/3)*PH;c.w=PW;c.h=PH;return c}),xs:seq(Math.min(3,pg.length),PX,PW),ys:seq(Math.ceil(pg.length/3),PY,PH)})}
 return P}
function cardSq(d,q,pics,first,o,set){var fresh=first,warn=warning(q);
 function page(){if(!fresh)d.addPage();fresh=false;
  d.setFont("helvetica","normal");d.setFontSize(8);d.setTextColor.apply(d,MUTE);d.text("Print at 100% (actual size)",W-PX,5.5,{align:"right"});
  d.setFont("helvetica","bold");d.setTextColor.apply(d,INK);d.text(one(d,title(q,o,set),CW-45),PX,5.5);
  if(warn){d.setFontSize(6.5);d.setTextColor(196,22,28);d.text(one(d,warn,W-2*PX),PX,8.4)}d.setFont("helvetica","normal")}
 layout(q,o.units,false,function(){return DH}).forEach(function(p){page();p.c.forEach(function(c){box(d,pics[c.k],c.x,c.y,c.w,c.h,c.n,c.k+c.s);if(p.each)cuts(d,[c.x,c.x+c.w],[c.y,c.y+c.h],4)});if(!p.each)cuts(d,p.xs,p.ys,5)})}
function box(d,src,x,y,w,h,n,key){if(src){try{d.addImage(src,"JPEG",x,y,w,h,key);return}catch(e){}}
 d.setDrawColor.apply(d,LINE);d.setLineWidth(.4);d.rect(x,y,w,h);d.setFontSize(8);d.setTextColor.apply(d,MUTE);d.text(d.splitTextToSize(t(n),w-4),x+2,y+6)}

function build(spec,lay,o){return lib().then(function(js){var d=new js.jsPDF({unit:"mm",format:"a4"}),L=spec.list;
 d.setProperties({title:t(spec.title),creator:"GA SQUADS"});
 if(lay==="text"){var y=head(d,spec.title,meta(o));y=probs(d,spec.probs,y);L.forEach(function(q){y=textSq(d,q,y,L.length===1&&!q.sub)});
  if(spec.note){d.setFont("helvetica","italic");para(d,spec.note,M,Math.min(y,H-24),CW,9.5,MUTE)}foot(d);return d}
 var keys={},small=o.units!=="full";L.forEach(function(q){q.u.forEach(function(n){var k=upk(n);if(k)keys[k]="u"});q.t.forEach(function(n){var k=tKey(n);if(k)keys[k]="t"})});
 // one card at a time: each drawn card needs a big canvas, too many at once can run a phone out of memory
 var pics={},ks=Object.keys(keys),pic=function(k){return window.CW&&window.CW.isK(k)?window.CW.jpeg(k,small):NC.has(k)?webp(NC.src(k,keys[k]!=="u"?"":small?"p":"r")).then(function(s){return s||old(k)}):old(k)},
  old=function(k){return keys[k]==="u"&&window.CD&&CD[k]?window.PCARD.jpeg(k,!small):img("img/"+k+".jpg")};
 return ks.reduce(function(p,k,i){return p.then(function(){if(o.step)o.step(i+1,ks.length);return pic(k)}).then(function(s){pics[k]=s})},Promise.resolve()).then(function(){
  if(spec.probs&&spec.probs.length){var y=head(d,spec.title,meta(o));probs(d,spec.probs,y)}
  L.forEach(function(q,i){cardSq(d,q,pics,i===0&&!(spec.probs&&spec.probs.length),o,L.length>1?spec.title:"")});foot(d);return d})})}

// the export box: pick a layout, make the PDF, then share or save it (a fresh tap keeps Android's share sheet allowed)
function open(spec){job=spec;out=null;var nm="";try{nm=localStorage.getItem("ga-pdf-name")||""}catch(e){}
 dlg("Export PDF",'<div class="gh"><strong>Export PDF</strong><button class="sm" data-a="lbx">Close</button></div><p>'+esc(spec.title)+' <span class="mute">('+spec.list.length+(spec.list.length===1?" squad":" squads")+')</span></p>'
  +'<label>Player name on the sheet (optional)<input id="pdfn" autocomplete="name" value="'+esc(nm)+'"></label>'
  +'<p class="acts"><button class="go" data-a="pdfmk" data-v="text">Text list</button></p><p class="mute">Names, codes, traits and card types, about two squads to a page.</p>'
  +'<h3>Card images</h3><p class="mute">Real-size cards to print and cut out, with cut lines. Tactics cards are always playing card size.</p>'
  +'<div class="segc" role="group" aria-label="Unit card size"><button data-a="pdfus" data-v="card">Playing card units</button><button data-a="pdfus" data-v="full">Full size units</button></div><p class="mute" id="pdfud"></p>'
  +'<p class="pdfnet" role="note"><b>Uses internet data.</b> '+(NC.on()?'High-resolution card images are downloaded, about 1 MB for a squad. Cards you have already loaded are kept on this device. <b>Offline PDF</b> uses those too, and the older card pictures for any that aren’t saved yet.':'High-resolution card images are downloaded from Bandai’s site, about 1 MB for a squad. Cards you have already loaded are kept on this device. <b>Offline PDF</b> needs no internet, but its pictures are softer.')+'</p>'
  +'<p class="acts"><button class="go" data-a="pdfhd">Get high-res cards</button> <button class="sm" data-a="pdfmk" data-v="cards">Offline PDF</button></p>'
  +'<p class="mute" style="font-size:.75rem">Export version 6</p><p id="pdfst" role="status"></p><p class="acts" id="pdfgo"></p>');units(units())}
// unit size for Card images, remembered on this phone
function units(v){if(v){try{localStorage.setItem("ga-pdf-units",v)}catch(e){}
  document.querySelectorAll('[data-a="pdfus"]').forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===v)});
  var p=$("#pdfud");if(p)p.textContent=v==="full"?"Units are 148 mm wide, one to a page: rules side and picture side. The offline PDF has one side, with all the weapons and abilities, two to a page.":"Units are 63 × 88 mm with all their weapons and abilities, nine cards to a page.";return v}
 try{v=localStorage.getItem("ga-pdf-units")}catch(e){}return v==="full"?v:"card"}
function make(lay){if(!job)return;var n=($("#pdfn")||{}).value||"",st=$("#pdfst"),go=$("#pdfgo");try{localStorage.setItem("ga-pdf-name",n.trim())}catch(e){}
 run++;st.textContent="Making the PDF…";go.innerHTML="";
 build(job,lay,{player:n.trim(),date:today(),units:units(),step:function(i,c){st.textContent="Making the PDF… card "+i+" of "+c}}).then(function(d){var b=d.output("blob"),f=fname(job.title+(lay==="cards"?" cards":""));out={b:b,f:f};
  return stash(out).then(function(){var can=!!navigator.share;
   st.textContent="Ready: "+f;go.innerHTML=(can?'<button class="go" data-a="pdfsh">Share or print</button> ':'')+'<button class="go" data-a="pdfop">Open PDF</button> <button class="sm" data-a="pdfdl">Save to phone</button>'})})
 .catch(function(e){st.textContent=(e&&e.message)||"The PDF couldn’t be made."})}
// high-res cards: download the images, then a fresh tap opens the print screen (cardprint.js)
var run=0;
function sharp(any){if(!job)return;var n=($("#pdfn")||{}).value||"",st=$("#pdfst"),go=$("#pdfgo"),me=++run;try{localStorage.setItem("ga-pdf-name",n.trim())}catch(e){}
 st.textContent="Downloading card images…";go.innerHTML="";
 PRT.make(job,{player:n.trim(),date:today(),units:units(),low:any,step:function(i,c){if(me===run)st.textContent="Downloading card images… "+i+" of "+c},live:function(){return me===run&&document.body.contains(st)}}).then(function(r){if(!r||me!==run)return;
  if(r.bad.length&&!any){st.textContent=r.bad.length+(r.bad.length===1?" image":" images")+" didn’t download: "+r.bad.slice(0,4).join(", ")+(r.bad.length>4?" and more":"")+". Check your internet connection and try again.";
   go.innerHTML='<button class="go" data-a="pdfhd">Try again</button> <button class="sm" data-a="pdfhd" data-v="any">Use low-res for those</button>';go.scrollIntoView({block:"nearest"});return}
  st.textContent="Ready: "+r.pages+(r.pages===1?" page":" pages")+". Print at 100% (actual size), or choose Save as PDF. If nothing opens on your phone, open the app in Chrome.";
  go.innerHTML='<button class="go" data-a="pdfpr">Print or save as PDF</button>';go.scrollIntoView({block:"nearest"})}).catch(function(e){if(me===run)st.textContent=(e&&e.message)||"The cards couldn’t be prepared."})}
// keep the finished PDF in the app's own cache, so sw.js can hand it out at export/<name>.pdf:
// a blob: link opens as a blank page from the installed app on Android, a real address works
function sw(){return!!(window.caches&&navigator.serviceWorker&&navigator.serviceWorker.controller)}
function stash(o,ty){o.url="";if(!sw())return Promise.resolve();var url="export/"+encodeURIComponent(o.f);
 return caches.open("ga-export").then(function(c){return c.keys().then(function(k){return Promise.all(k.map(function(x){return c.delete(x)}))}).then(function(){
  return c.put(new Request(url),new Response(o.b,{headers:{"Content-Type":ty||"application/pdf","Content-Length":String(o.b.size)}}))})}).then(function(){o.url=url}).catch(function(){})}
function msg(t){var st=$("#pdfst");if(st)st.textContent=t}
function share(){if(!out)return;var f=new File([out.b],out.f,{type:"application/pdf"});
 if(navigator.canShare&&!navigator.canShare({files:[f]}))return msg("This phone can’t share the file from here. Use Open PDF instead.");
 navigator.share({files:[f],title:out.f}).catch(function(e){if(e&&e.name!=="AbortError")msg("Sharing didn’t work here. Use Open PDF instead.")})}
function blobGo(dl){var a=document.createElement("a");a.href=URL.createObjectURL(out.b);if(dl)a.download=out.f;else a.target="_blank";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},60000)}
// open in the phone's PDF viewer, which has its own Download and Share buttons
function view(){if(!out)return;if(!out.url)return blobGo(false);var w=window.open(out.url+"?view=1","_blank");if(!w)location.href=out.url+"?view=1";msg("Opened "+out.f+". Use the viewer’s Download or Share button to keep it.")}
function save(){if(!out)return;if(!out.url){blobGo(true);return msg("Saved to Downloads: "+out.f)}
 var f=document.createElement("iframe");f.hidden=true;f.src=out.url;document.body.appendChild(f);setTimeout(function(){f.remove()},60000);msg("Saving "+out.f+" to Downloads. If nothing appears, use Open PDF.")}

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a,i=b.dataset.i;
 if(a==="pdfsq"){var q=sqBy(i);if(q)open({title:q.name,list:[fromSquad(q)]})}
 if(a==="pdfall"&&S.squads.length)open({title:"My squads",list:S.squads.map(fromSquad)});
 if(a==="pdfts"){var r=tsBy(i);if(r)open(fromReg(r))}
 if(a==="pdfus"){units(b.dataset.v);run++;PRT.clear();msg("");$("#pdfgo").innerHTML=""}
 if(a==="pdfmk")make(b.dataset.v);
 if(a==="pdfhd")sharp(b.dataset.v==="any");
 if(a==="pdfpr")PRT.print(fname(job.title+" cards").replace(/\.pdf$/,""));
 if(a==="pdfsh")share();
 if(a==="pdfdl")save();
 if(a==="pdfop")view()});
return{lib:lib,txt:t,stash:stash,build:build,layout:layout,title:title,warning:warning,FW:FW,FH:FH,fromSquad:fromSquad,fromReg:fromReg}})();
