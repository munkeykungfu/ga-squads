// Squad card: a whole squad on one standard playing card (88 x 63 mm), with its short code (shortcode.js) and a QR code that
// opens it. Three looks: "a" = full colour, sideways, with unit pictures; "v" = the same, upright; "d" = low ink, upright, no pictures.
// Drawn as HTML (.sqk in cards.css, 10 px = 1 mm) onto a 600 dpi canvas with CW.paint, so the preview, the saved picture
// and the print are the same image. Printing uses the #prt pages of cardprint.js.
var SQK=(function(){
var DPI=600,job=null,run=0,tm=0,TN={A:"Attack",C:"Command",R:"Response"},SZ={a:[880,630],v:[630,880],d:[630,880]},LK=[["a","Colour, sideways"],["v","Colour, upright"],["d","Low ink"]],SO=[["trait","Traits"],["type","Type"],["az","A to Z"]];
var STAR='<svg class="kst" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>',PIPS='<span class="kpi"><i></i><i></i><i></i></span>';
function get(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function tidy(s){return esc(String(s||"").replace(/'/g,"’"))}
// what the card says about a unit or tactics card: official (carddata.js), custom (Card workshop) or typed in by hand
function info(n){var k=UI.key(n),c=k&&window.CD&&CD[k],h=!c&&window.CW&&CW.isN(n),no=h?(/(HB-[UT]\d+)[\])]$/.exec(n)||[])[1]||"":k;
 if(h){c=CW.byNo(no);return{no:no,n:c&&c.name||n.replace(/\s*[\[(]HB-[UT]\d+[\])]$/,""),hp:c&&c.hp,vp:c&&c.vp,tl:c&&c.tl,sig:c&&c.rq==="sig",tr:c&&c.rq!=="none"&&c.tr||"",ty:ty(n),h:c}}
 // the model number is left off: there's no room, and the card number says which unit it is
 return{no:no,n:cname(n).replace(/^GUNDAM/,"Gundam").replace(/\s*\([^()]*[\d-][^()]*\)$/,function(m){return k?"":m}),hp:c&&c.hp,vp:c&&c.vp,tl:c&&c.tl,sig:c&&c.sig,tr:c&&c.tr&&c.tr[0]||"",ty:ty(n)}}
// order of the tactics cards: "type" = Attack, Command, Response; "trait" = signature cards, then cards that need a trait, then the rest; "az" = by name. Each group is A to Z
function group(by,x){return by==="type"?"ACR".indexOf(x.ty)<0?"9":String("ACR".indexOf(x.ty)):by==="trait"?x.sig?"0":x.tr?"1":"2":""}
function sorter(by){return function(a,b){return group(by,a).localeCompare(group(by,b))||a.n.localeCompare(b.n)}}
function size(q){return qsz(q)===5?"5v5"+(q.cr?" + Carrier":""):"3v3"+(q12(q)?" · 4 + 12":"")}
// a finished squad of official cards has a short code. Any other squad gets the long link, and no code on the card
function link(q){var s=SH.short(q);return{code:s?SQC.show(s):"",url:SH.link(s?s+"_"+SH.x.nmEnc(q.name):SH.encode(q).code)}}
function qrSvg(Q,url){var c=Q(0,"M"),d="",x,y,w,n;c.addData(url,"Byte");c.make();n=c.getModuleCount();
 for(y=0;y<n;y++)for(x=0;x<n;x+=w){w=1;if(!c.isDark(y,x))continue;while(x+w<n&&c.isDark(y,x+w))w++;d+="M"+(x+3)+" "+(y+3)+"h"+w+"v1h-"+w+"z"}
 return '<svg class="kqs" viewBox="0 0 '+(n+6)+" "+(n+6)+'" shape-rendering="crispEdges"><path d="'+d+'"/></svg>'}
// o: look "a"/"v"/"d", sort "type"/"trait"/"az", by = player, code, qr = svg, art = {name in the squad: picture}, head = app icon
function html(q,o){var U=q.u.filter(Boolean),all=U.concat(q.cr&&qsz(q)===5?[q.cr]:[]).map(function(n){var x=info(n);x.art=o.art&&o.art[n];return x}),T=q.t.filter(Boolean).map(info),cnt=function(k){return T.filter(function(x){return x.ty===k}).length};
 var so=o.sort||"trait";T.sort(sorter(so));
 var bd=function(k){return '<b class="kty'+(k?" k"+k:"")+'">'+(k||"?")+'</b>'},st=function(x){return '<span class="ksv">'+[["HP",x.hp],["VP",x.vp],["TL",x.tl]].map(function(v){return v[1]==null||v[1]===""?"":'<i>'+v[0]+'</i><b>'+esc(v[1])+'</b>'}).join("")+'</span>'};
 var tac='<div class="kts">'+T.map(function(x,i){return '<div class="ktc'+(i&&group(so,x)!==group(so,T[i-1])?" kdv":"")+'">'+bd(x.ty)+(x.no?'<span class="kno">'+esc(x.no)+'</span>':"")+'<span class="ktn">'+tidy(x.n)+'</span>'+(x.sig?STAR:"")+'</div>'}).join("")+'</div>';
 var lg='<div class="klg">'+["A","C","R"].filter(cnt).map(function(k){return '<span>'+bd(k)+cnt(k)+" "+TN[k]+'</span>'}).join("")+(T.some(function(x){return x.sig})?'<span>'+STAR+'Signature</span>':"")+'</div>';
 var code=o.code?'<div class="kcd">'+esc(o.code)+'</div>':"",by=tidy(o.by),f=qsz(q)===5?5:q12(q)?4:3,cls="sqk k"+(o.look==="v"?"a kv":o.look)+" kf"+f;
 if(o.look==="d")return '<div class="'+cls+'"><div class="khd"><div class="khl"><div class="kti">'+tidy(q.name)+'</div><div class="ksu">'+size(q)+(by?" · "+by:"")+'</div><div class="kbl">'+PIPS+'<span class="kbr">GA SQUADS</span></div>'+code+'</div><div class="kqr">'+o.qr+'</div></div>'
  +'<div class="kh">'+U.length+(U.length===1?" unit":" units")+(all.length>U.length?" + Carrier":"")+'</div><div>'+all.map(function(x){return '<div class="kur"><span class="kno">'+esc(x.no)+'</span><span class="knm">'+tidy(x.n)+'</span>'+st(x)+'</div>'}).join("")+'</div>'
  +'<div class="kh">'+T.length+(T.length===1?" tactics card":" tactics cards")+'</div>'+tac+'<div class="kft">'+lg+'</div></div>';
 if(f===3&&all.some(function(x){return x.n.length>20}))cls+=" klong";
 // sideways the app's name is at the bottom, next to the key; upright it's under the code
 var br='<div class="kbr">'+(o.head?'<img alt="" src="'+o.head+'">':"")+'GA SQUADS</div>',v=o.look==="v";
 return '<div class="'+cls+'"><div class="kfr"></div><div class="kpl"><span class="kti">'+tidy(q.name)+'</span></div><div class="kmt">'+PIPS+'<span>'+size(q)+'</span><span class="kby">'+by+'</span>'+code+'</div>'+(v?br:"")+'<div class="kqr">'+o.qr+'</div>'
  +'<div class="kus">'+all.map(function(x){return '<div class="kun"><div class="kar'+(NC.has(x.no)?" kar2":"")+'"'+(x.art?' style="background-image:url('+x.art+')"':"")+'></div>'+(x.no?'<div class="kmo">'+esc(x.no)+'</div>':"")+'<div class="kut"><div class="knm">'+tidy(x.n)+'</div>'+st(x)+'</div></div>'}).join("")+'</div>'
  +tac+'<div class="kft">'+lg+(v?"":br)+'</div></div>'}
// text that doesn't fit gets smaller, down to 5.4 pt (19 px). In full colour a name that is still too long gets two lines
// (.k2 in cards.css). After that it ends in …
function fit(el){var wide=function(e){return e.scrollWidth>e.clientWidth},tall=function(e){return e.scrollHeight>e.clientHeight+3},cut=function(e){return wide(e)||tall(e)},all=function(s){return[].slice.call(el.querySelectorAll(s))},A=el.classList.contains("ka");
 // one step more than needed: widths are rounded, and the canvas can measure a hair wider
 var shrink=function(e,test,min){var s=parseFloat(getComputedStyle(e).fontSize),was=s;while(s>min&&test()){s-=.5;e.style.fontSize=s+"px"}if(s<was&&s>min)e.style.fontSize=s-.5+"px";return!test()};
 all(".kti,.knm,.kby").forEach(function(e){var t=e.classList.contains("kti"),test=function(){return cut(e)};if(shrink(e,test,A&&t?27:19)||!A||e.classList.contains("kby"))return;
  (t?e:e.closest(".kun")).classList.add("k2");e.style.fontSize="";shrink(e,test,19)});
 var N=all(".ktn");shrink(el.querySelector(".kts"),function(){return N.some(wide)},19)}
function pic(src,w,h){return new Promise(function(ok){var i=new Image();i.onload=function(){var c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(i,0,0,w,h);ok(c.toDataURL("image/png"))};i.onerror=function(){ok("")};i.src=src})}
function art(n){var k=UI.key(n);if(NC.has(k))return pic(NC.src(k,"h"),500,300).then(function(p){return p||PCARD.art(k)});if(k&&window.CD&&CD[k])return PCARD.art(k);var x=info(n);return x.h&&CW.pic?CW.pic(x.h).catch(function(){return""}):Promise.resolve("")}
// the card as a canvas
function draw(q,look,by,sort){var L=link(q),names=look!=="d"?q.u.concat(q.cr||[]).filter(function(n,i,a){return n&&a.indexOf(n)===i}):[];
 return Promise.all([CW.css(),SH.x.qrLib(),look!=="d"?pic("icons/head.png",96,96):"",Promise.all(names.map(art)),CW.fontsReady()]).then(function(a){var A={};names.forEach(function(n,i){A[n]=a[3][i]});
  var d=document.createElement("div"),z=SZ[look];d.style.cssText="position:fixed;left:-10000px;top:0;pointer-events:none";d.innerHTML=html(q,{look:look,by:by,sort:sort,code:L.code,qr:qrSvg(a[1],L.url),art:A,head:a[2]});document.body.appendChild(d);
  var el=d.firstChild;fit(el);d.remove();return CW.paint(el,a[0],z[0],z[1],Math.round(z[0]/254*DPI),Math.round(z[1]/254*DPI),true)})}

// ---------- the box ----------
function pick(L,v){return L.some(function(x){return x[0]===v})?v:L[0][0]}
function open(q){job={q:q,look:pick(LK,get("ga-card-look","a")),sort:pick(SO,get("ga-card-sort","")),img:""};var L=link(q),e=SH.encode(q);
 dlg("Squad card",'<div class="gh"><strong>Squad card</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<div class="segc" role="group" aria-label="Card look">'+LK.map(function(x){return '<button data-a="skl" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'
  +'<div class="sko"><span id="sksl">Sort tactics cards by</span><div class="segc" role="group" aria-labelledby="sksl">'+SO.map(function(x){return '<button data-a="sks" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div></div>'
  +'<div class="skp" id="skp"></div><p id="skst" class="mute" role="status"></p>'
  +'<p class="acts" id="ska"><button class="go" data-a="sksv" disabled>Save picture</button> <button class="go" data-a="sksh" hidden disabled>Share</button> <button class="sm" data-a="skpr" disabled>Print</button></p>'
  +'<label>Player name on the card (optional)<input id="skn" autocomplete="name" maxlength="40" value="'+esc(get("ga-pdf-name",""))+'"></label>'
  +(L.code?'<p class="mute">Scan the QR code to open this squad in GA SQUADS, or type <b class="skc">'+L.code+'</b> into <b>Import squad</b>.</p>'
   :'<p class="shwarn">'+(e.bad?"This squad has custom cards or cards with no card number":"This squad isn’t finished")+', so the card has no short code. The QR code still opens it'+(e.bad?", with empty slots for those cards":"")+'.</p>')
  +'<p class="mute">Print makes one A4 page with the card at playing card size (88 × 63 mm) and cut lines. Print at 100% (actual size).</p>');
 $("#skn").addEventListener("input",function(){clearTimeout(tm);tm=setTimeout(make,400)});make()}
function say(t){var s=$("#skst");if(s)s.textContent=t}
function btns(on){var c=$("#ska");if(c)[].forEach.call(c.querySelectorAll("button"),function(b){b.disabled=!on;if(b.dataset.a==="sksh"&&on)b.hidden=!canShare()})}
function make(){if(!job||!$("#skp"))return;var me=++run,J=job,by=$("#skn").value.trim();clearTimeout(tm);put("ga-pdf-name",by);PRT.clear();J.img="";btns(false);say("Making the card…");
 document.querySelectorAll('[data-a="skl"],[data-a="sks"]').forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.v===(b.dataset.a==="skl"?J.look:J.sort)))});
 draw(J.q,J.look,by,J.sort).then(function(c){var b=$("#skp");if(me!==run||!b)return;J.img=c.toDataURL("image/png");
  b.innerHTML='<img class="sk'+J.look+'" src="'+J.img+'" alt="'+esc(J.q.name)+' squad card, '+LK.filter(function(x){return x[0]===J.look})[0][1].toLowerCase()+'">';say("");btns(true)})
 .catch(function(){if(me===run)say("The card couldn’t be made. Open the app once with a connection so it can save what it needs, then try again.")})}
function name(){return(job.q.name.replace(/[^A-Za-z0-9 _-]+/g,"").trim().replace(/\s+/g,"-")||"squad")+"-squad-card"+({v:"-upright",d:"-low-ink"}[job.look]||"")}
function blob(){var d=atob(job.img.split(",")[1]),u=new Uint8Array(d.length),k;for(k=0;k<u.length;k++)u[k]=d.charCodeAt(k);return new Blob([u],{type:"image/png"})}
function file(){return new File([blob()],name()+".png",{type:"image/png"})}
function canShare(){try{return!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[file()]}))}catch(e){return false}}
function share(){if(!job||!job.img)return;navigator.share({files:[file()],title:job.q.name}).catch(function(e){if(e&&e.name!=="AbortError")say("Sharing didn’t work here. Use Save picture instead.")})}
// sw.js hands the file out from the ga-export cache, as in pdf.js: a blob: link opens as a blank page in the installed app
function keep(){if(!job||!job.img)return;var b=blob(),f=name()+".png",old=function(){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=f;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},60000)};
 if(!(window.caches&&navigator.serviceWorker&&navigator.serviceWorker.controller)){old();return say("Saved to Downloads: "+f)}
 var url="export/"+f;caches.open("ga-export").then(function(c){return c.keys().then(function(k){return Promise.all(k.map(function(x){return c.delete(x)}))}).then(function(){return c.put(new Request(url),new Response(b,{headers:{"Content-Type":"image/png","Content-Length":String(b.size)}}))})})
 .then(function(){var i=document.createElement("iframe");i.hidden=true;i.src=url;document.body.appendChild(i);setTimeout(function(){i.remove()},60000)},old).then(function(){say("Saving "+f+" to Downloads.")})}
function print(){if(!job||!job.img)return;var z=SZ[job.look];PRT.one(job.img,job.q.name,z[0]/10,z[1]/10).then(function(){PRT.print(name())})}

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a;
 if(a==="skopen"){var q=sqBy(b.dataset.i);if(q)open(q)}
 if(a==="skl"&&job&&job.look!==b.dataset.v){job.look=b.dataset.v;put("ga-card-look",job.look);make()}
 if(a==="sks"&&job&&job.sort!==b.dataset.v){job.sort=b.dataset.v;put("ga-card-sort",job.sort);make()}
 if(a==="sksv")keep();
 if(a==="sksh")share();
 if(a==="skpr")print()});
return{open:open,draw:draw,link:link,info:info,group:group,sorter:sorter,SO:SO}})();
