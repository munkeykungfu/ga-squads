// Squad share codes: turn a squad into a code, link and QR code that another GA SQUADS user can import.
// <size> is 3, 5, or 4 for a 3v3 squad of 4 units + 12 tactics (x4 in five.js).
// Code: GA1-<size>_<unit numbers>[+<Carrier>]_<tactics numbers>_<name>, card numbers joined with dots,
// e.g. GA1-3_ST01-U01.ST01-U02.ST01-U04_ST01-T01.….ST01-T09_Federation+Aces
// The name is URL-encoded (spaces as +, dots too), so the code has no spaces and can be found inside a pasted message.
// Card workshop custom cards (HB-…) and cards this phone doesn't know yet come in as empty slots.
// Tournament lists (3 squads of 4 + 12, tour.js): GAT1-cc_<list name>_<squad name>_<units>_<tactics> for each squad.
// To keep the QR code small, cards are sorted by number and a card number drops its set when it's the same as the card before it: DX01-U01.U02.U03.
// Short squad codes (shortcode.js, on the squad card): 7KQ2-M4TD-0XWB-9R3F, in a link as #sq=7KQ2M4TD0XWB9R3F_<name>. find() turns one into the long
// code above, so everything that reads a squad code reads both.
// Link: the app's address + #sq=<code> (squad), #ts=<code> (tournament list) #gm=<code> (a logged game, sharegame.js) or #sn=<code> (a custom scenario, scenmaker.js). Loaded after pdf.js and before app.js; lib/qrcode.min.js loads on first use.
var SH=(function(){
var RX=/GA1-([345])_([A-Z0-9.+-]*)_([A-Z0-9.-]*)_([A-Za-z0-9%+_-]*)/i,UK=/\[([A-Z0-9]+-U\d+A?)\]$/,TK=/\(([A-Z0-9]+-T\d+)\)$/;
var RXT=/GAT1-(cc)_([A-Za-z0-9%+-]*)((?:_[A-Za-z0-9%+-]*_[A-Z0-9.-]*_[A-Z0-9.-]*){1,3})/i;
var job=null,got=null;

function uKey(n){var m=UK.exec(n||"");return m?m[1]:""}
function tKey(n){var m=TK.exec(n||"");return m?m[1]:""}
function custom(n){return!!(window.CW&&CW.isN(n))}
function nmEnc(s){return encodeURIComponent(String(s||"").trim()).replace(/%20/g,"+").replace(/[._!'()*~]/g,function(c){return"%"+c.charCodeAt(0).toString(16).toUpperCase()})}
function nmDec(s){try{return decodeURIComponent(String(s||"").replace(/\+/g," ")).trim()}catch(e){return""}}

// ---------- code <-> squad ----------
function encode(q){var sz=qsz(q),bad=0;
 function k(n,f){if(custom(n)){bad++;return"HB"}var x=f(n);if(!x)bad++;return x||"X"}
 var u=q.u.filter(Boolean).map(function(n){return k(n,uKey)}).join(".");
 if(sz===5&&q.cr)u+="+"+k(q.cr,uKey);
 var t=q.t.filter(Boolean).map(function(n){return k(n,tKey)}).join(".");
 return{code:"GA1-"+(q12(q)?4:sz)+"_"+u+"_"+t+"_"+nmEnc(q.name),bad:bad}}
function link(code,k){return location.origin+location.pathname.replace(/index\.html$/,"")+"#"+(k||"sq")+"="+code}

// ---------- tournament list code <-> list ----------
function tkey(n,f,bad){if(custom(n)){bad.n++;return"HB"}var x=f(n);if(!x)bad.n++;return x||"X"}
// DX01-U01.DX01-U02.EX02-U01 -> DX01-U01.U02.EX02-U01
function pack(keys){var set="";return keys.map(function(k){var m=/^([A-Z0-9]+)-(.+)$/.exec(k);if(!m){set="";return k}var o=m[1]===set?m[2]:k;set=m[1];return o}).join(".")}
function unpack(s){var set="";return(s?s.split("."):[]).map(function(k){k=k.toUpperCase();var m=/^([A-Z0-9]+)-(.+)$/.exec(k);if(m){set=m[1];return k}if(k==="X"||k==="HB"||!set)return k;return set+"-"+k})}
function encodeTs(r){var bad={n:0};
 var body=r.regs.map(function(q){return"_"+nmEnc(q.n||"")+"_"+pack(q.u.filter(Boolean).map(function(n){return tkey(n,uKey,bad)}).sort())+"_"+pack(q.t.filter(Boolean).map(function(n){return tkey(n,tKey,bad)}).sort())}).join("");
 return{code:"GAT1-"+(r.fmt||"cc")+"_"+nmEnc(r.name)+body,bad:bad.n}}
function decodeTs(txt){var m=RXT.exec(String(txt||""));if(!m)return null;var M=maps(),miss=[];
 function one(k,map,what){if(!k)return"";if(k==="HB"||/^HB-/.test(k)){miss.push({k:"",w:"A custom "+what+" from the sender’s Card workshop (it only exists on their phone)."});return""}
  if(k==="X"){miss.push({k:"",w:"A "+what+" the sender typed in by hand, with no card number."});return""}
  if(map[k])return map[k];miss.push({k:k,w:k+" isn’t in your app yet. Close and reopen the app with a connection to update it, then try again."});return""}
 var f=m[3].slice(1).split("_"),regs=[];
 for(var i=0;i+2<f.length&&regs.length<3;i+=3)regs.push({n:nmDec(f[i]),u:unpack(f[i+1]).slice(0,4).map(function(k){return one(k,M.u,"unit")}),t:unpack(f[i+2]).slice(0,12).map(function(k){return one(k,M.t,"tactics card")})});
 while(regs.length<3)regs.push({n:"",u:[],t:[]});
 return{fmt:m[1].toLowerCase(),name:nmDec(m[2])||"Imported tournament list",regs:regs,miss:miss}}

// every card this phone knows, by card number
function maps(){var u={},t={};
 (window.SEED||[]).concat(S.lib.u||[]).forEach(function(n){var k=uKey(n);if(k&&!u[k])u[k]=n});
 (window.SEEDT||[]).concat(S.lib.t||[]).forEach(function(n){var k=tKey(n);if(k&&!t[k])t[k]=n});
 return{u:u,t:t}}
// a short code: in a link, on its own (with or without hyphens), or with its hyphens inside a message
var RXL=/#sq=([0-9A-Z]{20}|[0-9A-Z]{16})(?![0-9A-Z])(?:_([A-Za-z0-9%+_-]*))?/i,RXS=/(?:^|[^0-9A-Z-])((?:[0-9A-Z]{4}-){3,4}[0-9A-Z]{4})(?![0-9A-Z-])/ig;
function long(d,nm){return "GA1-"+d.f+"_"+d.u.join(".")+(d.cr?"+"+d.cr:"")+"_"+d.t.join(".")+"_"+(nm||"")}
function shortIn(s){var m=RXL.exec(s),d;if(m&&(d=SQC.dec(m[1])))return long(d,m[2]);
 m=/^\s*#?([0-9A-Z\s-]{16,40}?)(?:_([A-Za-z0-9%+_-]*))?\s*$/i.exec(s);if(m&&(d=SQC.dec(m[1])))return long(d,m[2]);
 RXS.lastIndex=0;while((m=RXS.exec(s)))if((d=SQC.dec(m[1])))return long(d);return""}
function find(txt){var s=String(txt||""),m=RX.exec(s);return m||RX.exec(shortIn(s))}
// the short code of a finished squad of official cards, without hyphens; "" when it can't have one
function short(q){return SQC.enc({f:q12(q)?4:qsz(q),u:q.u.filter(Boolean).map(function(n){return custom(n)?"":uKey(n)}),t:q.t.filter(Boolean).map(function(n){return custom(n)?"":tKey(n)}),cr:q.cr&&qsz(q)===5?custom(q.cr)?"?":uKey(q.cr)||"?":""})}
// returns null when there's no code in the text, else {sz,name,u,cr,t,miss}; unknown cards are left out and listed in miss
function decode(txt){var m=find(txt);if(!m)return null;var M=maps(),miss=[];
 function one(k,map,what){k=String(k||"").toUpperCase();if(!k)return"";
  if(k==="HB"||/^HB-/.test(k)){miss.push({k:"",w:"A custom "+what+" from the sender’s Card workshop (it only exists on their phone)."});return""}
  if(k==="X"){miss.push({k:"",w:"A "+what+" the sender typed in by hand, with no card number."});return""}
  if(map[k])return map[k];
  if(/^NEW-/.test(k)){miss.push({k:"",w:"A "+what+" that is newer than your app. Close and reopen the app with a connection to update it, then try again."});return""}
  miss.push({k:k,w:k+" isn’t in your app yet. Close and reopen the app with a connection to update it, then try again."});return""}
 var x4=m[1]==="4",sz=x4?3:+m[1],nu=x4?4:sz,nt=x4?12:9,uf=m[2].split("+"),us=uf[0]?uf[0].split("."):[],ts=m[3]?m[3].split("."):[];
 var u=us.slice(0,nu).map(function(k){return one(k,M.u,"unit")}),cr=sz===5&&uf[1]?one(uf[1],M.u,"Carrier"):"";
 var t=ts.slice(0,nt).map(function(k){return one(k,M.t,"tactics card")});
 if(!us.length&&!ts.length)return null;
 return{sz:sz,x4:x4,name:nmDec(m[4])||"Imported squad",u:u,cr:cr,t:t,miss:miss,short:us.length<nu||ts.length<nt}}

// ---------- share box ----------
function count(q){var sz=qsz(q);return sz+"v"+sz+" · "+q.u.filter(Boolean).length+(q.u.length===1?" unit":" units")+(q.cr&&sz===5?" + Carrier":"")+" · "+q.t.filter(Boolean).length+" tactics"}
function open(q){var e=encode(q),url=link(e.code);job={title:q.name,text:q.name+" ("+count(q)+") for GA SQUADS. Open the link, or paste this code in Import squad: "+e.code,code:e.code,url:url};
 dlg("Share squad",'<div class="gh"><strong>Share squad</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<p><b>'+esc(q.name)+'</b> <span class="mute">'+count(q)+'</span></p>'
  +(e.bad?'<p class="shwarn">'+(e.bad===1?"1 card":e.bad+" cards")+' can’t go in the code (Card workshop custom cards or cards with no card number). The other player gets an empty slot to fill.</p>':'')
  +'<label>Squad code<textarea id="shc" class="shcode" readonly rows="4">'+esc(e.code)+'</textarea></label>'
  +'<p class="acts"><button class="go" data-a="shcp">Copy code</button> '+(navigator.share?'<button class="go" data-a="shsh">Share link</button> ':'')+'<button class="sm" data-a="shcl">Copy link</button></p>'
  +'<p id="shst" role="status" class="mute"></p>'
  +qrBox("squad")
  +'<p class="mute">The other player opens the link or scans the QR code, or taps <b>Import squad</b> on their Squads page and pastes the code.</p>');
 qr(url)}
// the same share box for a logged game (sharegame.js): j = {title,text,code,url}
function show(j,head,html,label,what,how){job=j;
 dlg(head,'<div class="gh"><strong>'+head+'</strong><button class="sm" data-a="lbx">Close</button></div>'+html
  +'<label>'+label+'<textarea id="shc" class="shcode" readonly rows="5">'+esc(j.code)+'</textarea></label>'
  +'<p class="acts"><button class="go" data-a="shcp">Copy code</button> '+(navigator.share?'<button class="go" data-a="shsh">Share link</button> ':'')+'<button class="sm" data-a="shcl">Copy link</button></p>'
  +'<p id="shst" role="status" class="mute"></p>'+qrBox(what)+'<p class="mute">'+how+'</p>');
 qr(j.url,true)}
function qrBox(what){return '<button type="button" class="shqr" id="shqr" data-a="shfull" aria-label="QR code of the '+what+' link. Tap to make it full screen"><span class="mute">Making QR code…</span></button>'
  +'<p class="mute shcap">Scan with a phone camera to open this '+what+' in GA SQUADS. Tap the QR code to make it full screen.</p>'}
function openTs(r){var e=encodeTs(r),url=link(e.code,"ts"),ok=tsOk(r);
 job={title:r.name,text:r.name+" (Challenger Cup tournament list) for GA SQUADS. Open the link, or paste this code in Import: "+e.code,code:e.code,url:url};
 dlg("Share tournament list",'<div class="gh"><strong>Share tournament list</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<p><b>'+esc(r.name)+'</b> <span class="mute">'+FMT[r.fmt||"cc"].n+' · 3 squads of 4 units + 12 tactics</span></p>'
  +'<ul class="shl">'+r.regs.map(function(q,i){return '<li><b>'+esc(qn(q,i))+'</b> <span class="mute">'+pl(q.u.filter(Boolean).length,"unit")+' · '+q.t.filter(Boolean).length+' tactics</span></li>'}).join("")+'</ul>'
  +(ok?'':'<p class="shwarn">This tournament list isn’t valid yet. You can still share it; the other player sees the same problems.</p>')
  +(e.bad?'<p class="shwarn">'+(e.bad===1?"1 card":e.bad+" cards")+' can’t go in the code (Card workshop custom cards or cards with no card number). The other player gets an empty slot to fill.</p>':'')
  +'<label>Tournament list code<textarea id="shc" class="shcode" readonly rows="5">'+esc(e.code)+'</textarea></label>'
  +'<p class="acts"><button class="go" data-a="shcp">Copy code</button> '+(navigator.share?'<button class="go" data-a="shsh">Share link</button> ':'')+'<button class="sm" data-a="shcl">Copy link</button></p>'
  +'<p id="shst" role="status" class="mute"></p>'+qrBox("tournament list")
  +'<p class="mute">The other player opens the link or scans the QR code, or taps <b>Import</b> on their Tournament or Squads page and pastes the code.</p>');
 qr(url,true)}
function qrLib(){if(window.qrcode)return Promise.resolve(window.qrcode);
 return new Promise(function(ok,no){var s=document.createElement("script");s.src="lib/qrcode.min.js";s.onload=function(){window.qrcode?ok(window.qrcode):no()};s.onerror=no;document.head.appendChild(s)})}
function qr(url,big){var box=$("#shqr");if(box&&big)box.classList.add("big");qrLib().then(function(Q){var c=Q(0,"M");c.addData(url,"Byte");c.make();
  var n=c.getModuleCount(),cell=Math.max(2,Math.floor((big?320:232)/(n+8)));if(box&&document.body.contains(box))box.innerHTML=c.createSvgTag({cellSize:cell,margin:cell*4,scalable:true,alt:"QR code of the link"})})
 .catch(function(){if(box)box.innerHTML='<span class="mute">The QR code tool didn’t load. Open the app once with a connection so it can save it for offline use. The code and link still work.</span>'})}
function status(t){var s=$("#shst");if(s)s.textContent=t}
function copy(txt,what){function old(){var a=document.createElement("textarea");a.value=txt;a.setAttribute("readonly","");a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();status(ok?what+" copied.":"Couldn’t copy here. Press and hold the code to copy it.")}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){status(what+" copied.")},old);else old()}
function share(){if(!job)return;navigator.share({title:job.title,text:job.text,url:job.url})
 .catch(function(e){if(e&&e.name!=="AbortError")status("Sharing didn’t work here. Use Copy link instead.")})}

// ---------- import ----------
function box(){got=null;
 dlg("Import",'<div class="gh"><strong>Import</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<label>Paste a code or link<textarea id="shin" class="shcode" rows="4" placeholder="GA1-…, or the code on a squad card"></textarea></label>'
  +'<p class="acts"><button class="go" data-a="shck">Check code</button></p><p id="shst" role="status"></p>'
  +'<p class="mute">You can paste a whole message. The app finds the code in it. A squad code (GA1-…, or the short code printed on a squad card) becomes a squad, a tournament list code (GAT1-…) becomes a tournament list, a game code (GAG1-…) goes in your History, and a scenario code (GAS1-…) goes in your Card workshop. Ask the other player to tap <b>Share code</b> on their squad or tournament list, <b>Share</b> on the scenario, or <b>Send to opponent</b> on the game.</p>');
 var i=$("#shin");if(i)i.focus()}
function slot(n,cls,what){return n?UI.thumb(n,cls):'<span class="'+cls+' noimg shmiss">Missing<br>'+esc(what)+'</span>'}
function grid(list,cls,cols,what){return '<div class="vg c'+cols+'">'+list.map(function(n){return '<span class="uc">'+slot(n,cls,what)+'<span>'+esc(n?cname(n):"Empty slot")+'</span></span>'}).join("")+'</div>'}
function preview(d){got=d;var gaps=d.miss.length||d.short,sz=d.sz,nu=d.x4?4:sz,nt=d.x4?12:9;
 var dup=S.squads.some(function(q){return q.name===d.name});
 dlg("Import squad",'<div class="gh"><strong>Import squad</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<label>Squad name<input id="shn" value="'+esc(d.name)+'" autocomplete="off"></label>'
  +(dup?'<p class="mute">You already have a squad with this name. It will be saved as a new one alongside it.</p>':'')
  +'<p class="shmeta">'+(sz===5?'<i class="szt s5">5v5'+(d.cr?" + Carrier":"")+'</i>':'<i class="szt">3v3'+(d.x4?" · 4+12":" · 3+9")+'</i>')+' <span class="mute">'+pl(d.u.filter(Boolean).length,"unit")+' · '+d.t.filter(Boolean).length+' tactics'+(gaps?"":" · all cards found")+'</span></p>'
  +(d.miss.length?'<div class="shwarn"><b>'+(d.miss.length===1?"1 card":d.miss.length+" cards")+' can’t be added:</b><ul>'+d.miss.map(function(x){return"<li>"+esc(x.w)+"</li>"}).join("")+'</ul>The squad will be saved with '+(d.miss.length===1?"that slot":"those slots")+' empty so you can fill '+(d.miss.length===1?"it":"them")+' in.</div>':'')
  +(d.short&&!d.miss.length?'<p class="shwarn">This squad isn’t finished (it has fewer than '+nu+' units or '+nt+' tactics). You can fill the rest in after saving.</p>':'')
  +'<h3>Units</h3>'+grid(pad(d.u,nu),"tu",d.x4?4:3,"unit")+(sz===5?'<h3>Carrier</h3>'+grid([d.cr],"tu",3,"Carrier"):'')
  +'<h3>Tactics cards</h3>'+grid(pad(d.t,nt),"tt",d.x4?4:5,"tactics")
  +'<p class="acts"><button class="go" data-a="shsave">'+(gaps?"Save and fill gaps":"Save to my squads")+'</button> <button class="sm" data-a="lbx">Cancel</button></p>')}
function pl(n,w){return n+" "+w+(n===1?"":"s")}
function pad(a,n){a=a.slice();while(a.length<n)a.push("");return a}
function check(){var v=($("#shin")||{}).value;if(SM.is(v))return SM.take(v,function(){status("This scenario code is cut off or has a mistake in it. Copy the whole code or link and try again.")});if(SG.is(v)){var gm=SG.decode(v);return gm?SG.preview(gm):status("This game code is cut off or has a mistake in it. Copy the whole code or link and try again.")}var dt=decodeTs(v);if(dt)return previewTs(dt);var d=decode(($("#shin")||{}).value);if(!d)return status("This doesn’t look like a full code. Copy the whole code or link and try again.");preview(d)}
function keep(){var d=got;if(!d)return;var nm=(($("#shn")||{}).value||"").trim()||d.name;
 var q={id:ago()+"i",name:nm,u:d.u.filter(Boolean),t:d.t.filter(Boolean),note:"",m:now()};
 if(d.sz===5)q.sz=5;if(d.x4)q.x4=1;if(d.cr)q.cr=d.cr;
 S.squads.push(q);save();got=null;lbx();
 if(d.miss.length||d.short||(d.sz===5&&!d.cr)){sqv="";sqe=q.id;go("sq","Imported "+nm+". Fill the empty slots and save.")}
 else{sqe=null;sqv=q.id;go("sq","Imported "+nm+". It’s in your squads.")}}

// tournament list preview: same checks as the Tournament page, nothing saved until Save
function previewTs(d){got=d;var r={name:d.name,fmt:d.fmt,regs:d.regs},c=regCheck(r),gaps=d.miss.length;
 var dup=(S.tsq||[]).some(function(x){return x.name===d.name});
 dlg("Import tournament list",'<div class="gh"><strong>Import tournament list</strong><button class="sm" data-a="lbx">Close</button></div>'
  +'<label>List name<input id="shn" value="'+esc(d.name)+'" autocomplete="off"></label>'
  +(dup?'<p class="mute">You already have a tournament list with this name. It will be saved as a new one alongside it.</p>':'')
  +'<p class="shmeta"><i class="szt">'+FMT[d.fmt].n+'</i> <span class="'+(c.ok?"rec":"bad")+'">'+(c.ok?"Valid":"Not valid yet")+'</span> <span class="mute">· 3 squads'+(gaps?"":" · all cards found")+'</span></p>'
  +(gaps?'<div class="shwarn"><b>'+(gaps===1?"1 card":gaps+" cards")+' can’t be added:</b><ul>'+d.miss.map(function(x){return"<li>"+esc(x.w)+"</li>"}).join("")+'</ul>The list will be saved with '+(gaps===1?"that slot":"those slots")+' empty so you can fill '+(gaps===1?"it":"them")+' in.</div>':'')
  +(c.all.length?'<div class="shwarn"><ul>'+c.all.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+'</ul></div>':'')
  +d.regs.map(function(q,i){return '<section class="card tv"><h3>'+esc(qn(q,i))+'</h3>'+(c.sq[i].length?'<p class="shwarn">'+c.sq[i].map(esc).join("<br>")+'</p>':'')
   +'<p class="vl">Units</p>'+grid(pad(q.u,4),"tu",4,"unit")+'<p class="vl">Tactics cards</p>'+grid(pad(q.t,12),"tt",6,"tactics")+'</section>'}).join("")
  +'<p class="acts"><button class="go" data-a="shsavets">'+(gaps?"Save and fill gaps":"Save to tournament lists")+'</button> <button class="sm" data-a="lbx">Cancel</button></p>')}
function keepTs(){var d=got;if(!d||!d.regs)return;var nm=(($("#shn")||{}).value||"").trim()||d.name;
 var r={id:ago()+"i",m:now(),name:nm,fmt:d.fmt,regs:d.regs.map(function(q){return{n:q.n,u:abc(q.u.filter(Boolean)),t:abc(q.t.filter(Boolean))}})};
 S.tsq=S.tsq||[];S.tsq.push(r);save();got=null;lbx();
 if(d.miss.length){tsv="";tse=r.id;go("tour","Imported "+nm+". Fill the empty slots and save.")}
 else{tse=null;tsv=r.id;go("tour","Imported "+nm+". It’s in your tournament lists.")}}
function full(){var b=$("#shqr");if(b)b.classList.toggle("full")}

// ---------- links: GA SQUADS opened at …#sq=<code> ----------
function fromLink(){var h=location.hash||"";if(!/^#(sq|ts|gm|sn)=/i.test(h))return;var c=h.slice(4);
 // a link some app has encoded again is decoded, but not a good one: a dot or % in the name must stay encoded
 if(!find(c)||/%2B/i.test(c)&&c.indexOf("+")<0)try{c=decodeURIComponent(c)}catch(e){}
 try{history.replaceState(history.state,"",location.pathname+location.search)}catch(e){}
 if(/^[0-9A-Z]{16,20}(_|$)/i.test(c))c="#sq="+c;
 if(SM.is(h)){SM.take(h,function(){SM.take(c,function(){box();var i=$("#shin");if(i)i.value=c;status("This link’s code looks cut off. Ask for the link again.")})});return}
 var gm=SG.decode(c);if(gm)return SG.preview(gm);var dt=decodeTs(c),d=!dt&&decode(c);if(dt)previewTs(dt);else if(d)preview(d);else{box();var i=$("#shin");if(i)i.value=c;status("This link’s code looks cut off. Ask for the link again.")}}
document.addEventListener("DOMContentLoaded",function(){setTimeout(fromLink,0)});
window.addEventListener("hashchange",fromLink);

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a;
 if(a==="shopen"){var q=sqBy(b.dataset.i);if(q)open(q)}
 if(a==="shcp"&&job)copy(job.code,"Code");
 if(a==="shcl"&&job)copy(job.url,"Link");
 if(a==="shsh")share();
 if(a==="shimp")box();
 if(a==="shck")check();
 if(a==="shsave")keep();
 if(a==="shts"){var r=tsBy(b.dataset.i);if(r)openTs(r)}
 if(a==="shsavets")keepTs();
 if(a==="shfull")full()});

return{encode:encode,short:short,decode:decode,encodeTs:encodeTs,decodeTs:decodeTs,link:link,open:open,openTs:openTs,box:box,show:show,x:{qrLib:qrLib,nmEnc:nmEnc,nmDec:nmDec,uKey:uKey,tKey:tKey,maps:maps,find:find}}})();
