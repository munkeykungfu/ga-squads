// Squad share codes: turn a squad into a code, link and QR code that another GA SQUADS user can import.
// Code: GA1-<size>_<unit numbers>[+<Carrier>]_<tactics numbers>_<name>, card numbers joined with dots,
// e.g. GA1-3_ST01-U01.ST01-U02.ST01-U04_ST01-T01.….ST01-T09_Federation+Aces
// The name is URL-encoded (spaces as +, dots too), so the code has no spaces and can be found inside a pasted message.
// Card workshop custom cards (HB-…) and cards this phone doesn't know yet come in as empty slots.
// Link: the app's address + #sq=<code>. Loaded after pdf.js and before app.js; lib/qrcode.min.js loads on first use.
var SH=(function(){
var RX=/GA1-([35])_([A-Z0-9.+-]*)_([A-Z0-9.-]*)_([A-Za-z0-9%+_-]*)/i,UK=/\[([A-Z0-9]+-U\d+A?)\]$/,TK=/\(([A-Z0-9]+-T\d+)\)$/;
var job=null,got=null;

function uKey(n){var m=UK.exec(n||"");return m?m[1]:""}
function tKey(n){var m=TK.exec(n||"");return m?m[1]:""}
function custom(n){return!!(window.CW&&CW.isN(n))}
function nmEnc(s){return encodeURIComponent(String(s||"").trim()).replace(/%20/g,"+").replace(/[.!'()*~]/g,function(c){return"%"+c.charCodeAt(0).toString(16).toUpperCase()})}
function nmDec(s){try{return decodeURIComponent(String(s||"").replace(/\+/g," ")).trim()}catch(e){return""}}

// ---------- code <-> squad ----------
function encode(q){var sz=qsz(q),bad=0;
 function k(n,f){if(custom(n)){bad++;return"HB"}var x=f(n);if(!x)bad++;return x||"X"}
 var u=q.u.filter(Boolean).map(function(n){return k(n,uKey)}).join(".");
 if(sz===5&&q.cr)u+="+"+k(q.cr,uKey);
 var t=q.t.filter(Boolean).map(function(n){return k(n,tKey)}).join(".");
 return{code:"GA1-"+sz+"_"+u+"_"+t+"_"+nmEnc(q.name),bad:bad}}
function link(code){return location.origin+location.pathname.replace(/index\.html$/,"")+"#sq="+code}

// every card this phone knows, by card number
function maps(){var u={},t={};
 (window.SEED||[]).concat(S.lib.u||[]).forEach(function(n){var k=uKey(n);if(k&&!u[k])u[k]=n});
 (window.SEEDT||[]).concat(S.lib.t||[]).forEach(function(n){var k=tKey(n);if(k&&!t[k])t[k]=n});
 return{u:u,t:t}}
function find(txt){return RX.exec(String(txt||""))}
// returns null when there's no code in the text, else {sz,name,u,cr,t,miss}; unknown cards are left out and listed in miss
function decode(txt){var m=find(txt);if(!m)return null;var M=maps(),miss=[];
 function one(k,map,what){k=String(k||"").toUpperCase();if(!k)return"";
  if(k==="HB"||/^HB-/.test(k)){miss.push({k:"",w:"A custom "+what+" from the sender’s Card workshop (it only exists on their phone)."});return""}
  if(k==="X"){miss.push({k:"",w:"A "+what+" the sender typed in by hand, with no card number."});return""}
  if(map[k])return map[k];
  miss.push({k:k,w:k+" isn’t in your app yet. Close and reopen the app with a connection to update it, then try again."});return""}
 var sz=+m[1],uf=m[2].split("+"),us=uf[0]?uf[0].split("."):[],ts=m[3]?m[3].split("."):[];
 var u=us.slice(0,sz).map(function(k){return one(k,M.u,"unit")}),cr=sz===5&&uf[1]?one(uf[1],M.u,"Carrier"):"";
 var t=ts.slice(0,9).map(function(k){return one(k,M.t,"tactics card")});
 if(!us.length&&!ts.length)return null;
 return{sz:sz,name:nmDec(m[4])||"Imported squad",u:u,cr:cr,t:t,miss:miss,short:us.length<sz||ts.length<9}}

// ---------- share box ----------
function count(q){var sz=qsz(q);return sz+"v"+sz+" · "+q.u.filter(Boolean).length+(q.u.length===1?" unit":" units")+(q.cr&&sz===5?" + Carrier":"")+" · "+q.t.filter(Boolean).length+" tactics"}
function open(q){var e=encode(q),url=link(e.code);job={q:q,code:e.code,url:url};
 dlg("Share squad",'<div class="gh"><strong>Share squad</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<p><b>'+esc(q.name)+'</b> <span class="mute">'+count(q)+'</span></p>'
  +(e.bad?'<p class="shwarn">'+(e.bad===1?"1 card":e.bad+" cards")+' can’t go in the code (Card workshop custom cards or cards with no card number). The other player gets an empty slot to fill.</p>':'')
  +'<label>Squad code<textarea id="shc" class="shcode" readonly rows="4">'+esc(e.code)+'</textarea></label>'
  +'<p class="acts"><button class="go" data-a="shcp">Copy code</button> '+(navigator.share?'<button class="go" data-a="shsh">Share link</button> ':'')+'<button class="sm" data-a="shcl">Copy link</button></p>'
  +'<p id="shst" role="status" class="mute"></p>'
  +'<div class="shqr" id="shqr" aria-label="QR code of the squad link"><span class="mute">Making QR code…</span></div>'
  +'<p class="mute shcap">Scan with a phone camera to open this squad in GA SQUADS.</p>'
  +'<p class="mute">The other player opens the link or scans the QR code, or taps <b>Import squad</b> on their Squads page and pastes the code.</p>');
 qr(url)}
function qrLib(){if(window.qrcode)return Promise.resolve(window.qrcode);
 return new Promise(function(ok,no){var s=document.createElement("script");s.src="lib/qrcode.min.js";s.onload=function(){window.qrcode?ok(window.qrcode):no()};s.onerror=no;document.head.appendChild(s)})}
function qr(url){var box=$("#shqr");qrLib().then(function(Q){var c=Q(0,"M");c.addData(url,"Byte");c.make();
  var n=c.getModuleCount(),cell=Math.max(2,Math.floor(232/(n+8)));if(box&&document.body.contains(box))box.innerHTML=c.createSvgTag({cellSize:cell,margin:cell*4,scalable:true,alt:"QR code of the squad link"})})
 .catch(function(){if(box)box.innerHTML='<span class="mute">The QR code tool didn’t load. Open the app once with a connection so it can save it for offline use. The code and link still work.</span>'})}
function status(t){var s=$("#shst");if(s)s.textContent=t}
function copy(txt,what){function old(){var a=document.createElement("textarea");a.value=txt;a.setAttribute("readonly","");a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();status(ok?what+" copied.":"Couldn’t copy here. Press and hold the code to copy it.")}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){status(what+" copied.")},old);else old()}
function share(){if(!job)return;navigator.share({title:job.q.name,text:job.q.name+" ("+count(job.q)+") for GA SQUADS. Open the link, or paste this code in Import squad: "+job.code,url:job.url})
 .catch(function(e){if(e&&e.name!=="AbortError")status("Sharing didn’t work here. Use Copy link instead.")})}

// ---------- import ----------
function box(){got=null;
 dlg("Import squad",'<div class="gh"><strong>Import squad</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<label>Paste a squad code or link<textarea id="shin" class="shcode" rows="4" placeholder="GA1-3_…"></textarea></label>'
  +'<p class="acts"><button class="go" data-a="shck">Check code</button></p><p id="shst" role="status"></p>'
  +'<p class="mute">You can paste a whole message. The app finds the code in it. Ask the other player to tap <b>Share code</b> on their squad.</p>');
 var i=$("#shin");if(i)i.focus()}
function slot(n,cls,what){return n?UI.thumb(n,cls):'<span class="'+cls+' noimg shmiss">Missing<br>'+esc(what)+'</span>'}
function grid(list,cls,cols,what){return '<div class="vg c'+cols+'">'+list.map(function(n){return '<span class="uc">'+slot(n,cls,what)+'<span>'+esc(n?cname(n):"Empty slot")+'</span></span>'}).join("")+'</div>'}
function preview(d){got=d;var gaps=d.miss.length||d.short,sz=d.sz;
 var dup=S.squads.some(function(q){return q.name===d.name});
 dlg("Import squad",'<div class="gh"><strong>Import squad</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<label>Squad name<input id="shn" value="'+esc(d.name)+'" autocomplete="off"></label>'
  +(dup?'<p class="mute">You already have a squad with this name. It will be saved as a new one alongside it.</p>':'')
  +'<p class="shmeta">'+(sz===5?'<i class="szt s5">5v5'+(d.cr?" + Carrier":"")+'</i>':'<i class="szt">3v3</i>')+' <span class="mute">'+pl(d.u.filter(Boolean).length,"unit")+' · '+d.t.filter(Boolean).length+' tactics'+(gaps?"":" · all cards found")+'</span></p>'
  +(d.miss.length?'<div class="shwarn"><b>'+(d.miss.length===1?"1 card":d.miss.length+" cards")+' can’t be added:</b><ul>'+d.miss.map(function(x){return"<li>"+esc(x.w)+"</li>"}).join("")+'</ul>The squad will be saved with '+(d.miss.length===1?"that slot":"those slots")+' empty so you can fill '+(d.miss.length===1?"it":"them")+' in.</div>':'')
  +(d.short&&!d.miss.length?'<p class="shwarn">This squad isn’t finished (it has fewer than '+sz+' units or 9 tactics). You can fill the rest in after saving.</p>':'')
  +'<h3>Units</h3>'+grid(pad(d.u,sz),"tu",3,"unit")+(sz===5?'<h3>Carrier</h3>'+grid([d.cr],"tu",3,"Carrier"):'')
  +'<h3>Tactics cards</h3>'+grid(pad(d.t,9),"tt",5,"tactics")
  +'<p class="acts"><button class="go" data-a="shsave">'+(gaps?"Save and fill gaps":"Save to my squads")+'</button> <button class="sm" data-a="lbx">Cancel</button></p>')}
function pl(n,w){return n+" "+w+(n===1?"":"s")}
function pad(a,n){a=a.slice();while(a.length<n)a.push("");return a}
function check(){var d=decode(($("#shin")||{}).value);if(!d)return status("This doesn’t look like a full squad code. Copy the whole code or link and try again.");preview(d)}
function keep(){var d=got;if(!d)return;var nm=(($("#shn")||{}).value||"").trim()||d.name;
 var q={id:ago()+"i",name:nm,u:d.u.filter(Boolean),t:d.t.filter(Boolean),note:"",m:now()};
 if(d.sz===5)q.sz=5;if(d.cr)q.cr=d.cr;
 S.squads.push(q);save();got=null;lbx();
 if(d.miss.length||d.short||(d.sz===5&&!d.cr)){sqv="";sqe=q.id;go("sq","Imported "+nm+". Fill the empty slots and save.")}
 else{sqe=null;sqv=q.id;go("sq","Imported "+nm+". It’s in your squads.")}}

// ---------- links: GA SQUADS opened at …#sq=<code> ----------
function fromLink(){var h=location.hash||"";if(!/^#sq=/i.test(h))return;var c=h.slice(4);try{c=decodeURIComponent(c)}catch(e){}
 try{history.replaceState(history.state,"",location.pathname+location.search)}catch(e){}
 var d=decode(c);if(d)preview(d);else{box();var i=$("#shin");if(i)i.value=c;status("This link’s squad code looks cut off. Ask for the link again.")}}
document.addEventListener("DOMContentLoaded",function(){setTimeout(fromLink,0)});
window.addEventListener("hashchange",fromLink);

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a;
 if(a==="shopen"){var q=sqBy(b.dataset.i);if(q)open(q)}
 if(a==="shcp"&&job)copy(job.code,"Code");
 if(a==="shcl"&&job)copy(job.url,"Link");
 if(a==="shsh")share();
 if(a==="shimp")box();
 if(a==="shck")check();
 if(a==="shsave")keep()});

return{encode:encode,decode:decode,link:link,open:open,box:box}})();
