// Report a bug / Suggest a feature, My reports and the owner's Inbox.
// Tabs: fb (the form, then "Thanks, report sent"), fbm (My reports), fbi (Inbox, owner only).
// Anyone can send a report, signed in or not. Reports go to Firestore through window.GArep
// (src/sync-src.js): reports/{id} holds the text, reports/{id}/pics/{0..2} one shrunk picture each.
// The report id is random and long; this phone keeps the ids it sent (localStorage "ga-reps") and
// reads their status and reply back with them. No signal, or the send fails: the report waits in
// localStorage "ga-rq" and goes when the phone is back online.
// The Inbox shows only for a Google account listed in Firestore admins/{uid} (see firestore.rules).
// The owner can archive a report (field arc:true) to take it out of the Inbox lists; Archived shows them.
// A footer link on every page except Home opens the form with that page filled in.
// Loaded after ui.js and before app.js; app.js calls FB.page/FB.mine/FB.inbox and FB.after().
var FB=(function(){
var RQ="ga-rq",RS="ga-reps",DAY=10,MAXP=3;
var mode="bug",from={t:"",l:""},d={},pics=[],sent=null,busy=false,admin=false,tester=false,box=null,boxF="all",open="",opics={},nnew=0,arcV=false,OWN="ga-own",own=ls(OWN,"");
var I={bug:'<path d="M8 8a4 4 0 0 1 8 0v1H8zM6 9h12v5a6 6 0 0 1-12 0zM12 9v11M3 13h3M18 13h3M4 7l3 2M20 7l-3 2M4 19l3-2M20 19l-3-2"/>',
 idea:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
 msg:'<path d="M4 5h16v11H9l-5 4z"/><path d="M12 8v3.5M12 13.5v.01"/>',pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12l5 5 9-10"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 inbox:'<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 2h6l1-2h5"/>'};
function sv(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
var PAGES=[["home","Home"],["log","Log game"],["hist","History"],["sq","Squads"],["tour","Tournament"],["db","Cards"],["col","Collection"],["cw","Card workshop"],["sw","Scenario workshop"],["scn","Scenarios"],["rules","Rules"],["stats","Stats"],["lib","Sync and backup"],["other","Somewhere else"]];
var AREAS=["Log game","Squads","Stats","Cards","Rules","Scenarios","Tournament","Collection","Card workshop","Scenario workshop","Something new"];
var OFTEN=[["now","Now and then"],["most","Most games"],["day","Every day"]];
var ST={new:"New",seen:"Seen",planned:"Planned",fixed:"Fixed",no:"Not planned"};
function ls(k,def){try{var v=JSON.parse(localStorage.getItem(k));return v==null?def:v}catch(e){return def}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function rid(){var a="23456789ABCDEFGHJKLMNPQRSTUVWXYZ",b=new Uint8Array(20),s="";crypto.getRandomValues(b);for(var i=0;i<20;i++)s+=a[b[i]%32];return s}
function ref(k,id){return (k==="idea"?"IDEA-":"BUG-")+String(id).slice(0,5)}
function dt(t){if(!t)return"";var x=new Date(t);return isNaN(x)?"":x.toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
function ver(){return (document.querySelector("#drawer .ver")||{}).textContent||""}
function dev(ua){ua=ua||"";var a=/Android [\d.]+/.exec(ua),i=/(iPhone|iPad)[^;)]*OS [\d_]+/.exec(ua),c=/(Chrome|CriOS|Firefox|FxiOS|Edg|Version)\/(\d+)/.exec(ua);
 var os=a?a[0]:i?i[0].replace(/_/g,".").replace(/ CPU.*OS/," iOS"):/Windows/.test(ua)?"Windows":/Mac OS X/.test(ua)?"Mac":"";
 var br=c?({CriOS:"Chrome",FxiOS:"Firefox",Edg:"Edge",Version:"Safari"}[c[1]]||c[1])+" "+c[2]:"";return [os,br].filter(Boolean).join(" · ")}
function info(){var inst=false;try{inst=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(e){}
 return{v:ver().replace("App version ",""),ua:String(navigator.userAgent||"").slice(0,300),inst:inst,th:document.documentElement.dataset.theme||"auto",scr:innerWidth+"x"+innerHeight}}

// ---------- pictures: shrink on the phone before sending ----------
function shrink(file){return new Promise(function(ok,no){var u=URL.createObjectURL(file),im=new Image();
 im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,m=1400/Math.max(w,h);if(m<1){w=Math.round(w*m);h=Math.round(h*m)}
  var c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(u);
  var q=.75,s=c.toDataURL("image/jpeg",q);while(s.length>330000&&q>.35){q-=.1;s=c.toDataURL("image/jpeg",q)}
  if(s.length>330000){c.width=Math.round(w*.7);c.height=Math.round(h*.7);c.getContext("2d").drawImage(im,0,0,c.width,c.height);s=c.toDataURL("image/jpeg",.6)}
  ok(s)};
 im.onerror=function(){URL.revokeObjectURL(u);no()};im.src=u})}
function kb(s){return Math.round(s.length*.75/1024)}
function addFiles(list){var f=[].slice.call(list||[]).filter(function(x){return/^image\//.test(x.type)}).slice(0,MAXP-pics.length);
 if(!f.length)return;say("Adding "+(f.length>1?f.length+" pictures":"picture")+"…");
 Promise.all(f.map(function(x){return shrink(x).catch(function(){return null})})).then(function(a){a.forEach(function(s){if(s&&pics.length<MAXP)pics.push(s)});
  say(a.some(function(s){return!s})?"One picture couldn’t be read. Try a screenshot or photo (JPEG or PNG).":"");if(tab==="fb")R()})}

// ---------- sending and the offline queue ----------
function today(){var n=new Date().toISOString().slice(0,10);return ls(RS,[]).filter(function(x){return x.day===n}).length}
function build(){var t=d,base={k:mode,page:mode==="bug"?(t.page||from.l||""):"",title:mode==="idea"?String(t.title||"").trim().slice(0,120):"",
 what:String(t.what||"").trim().slice(0,3000),expect:mode==="bug"?String(t.expect||"").trim().slice(0,1500):"",area:mode==="idea"?(t.area||""):"",
 often:mode==="idea"?(t.often||""):"",contact:String(t.contact||"").trim().slice(0,120),info:t.noinfo?{}:info(),n:pics.length};return base}
function check(r){if(mode==="bug"&&!r.what)return"Say what happened first.";if(mode==="idea"&&!r.title)return"Give your idea a few words first.";
 if(today()>=DAY)return"You’ve sent "+DAY+" reports today. Please try again tomorrow.";return""}
function remember(id,r){var a=ls(RS,[]);a.unshift({id:id,k:r.k,ttl:r.k==="idea"?r.title:r.what.slice(0,80),t:Date.now(),day:new Date().toISOString().slice(0,10),n:r.n,st:"sent",reply:""});lsSet(RS,a.slice(0,60))}
function queue(id,r,p){var q=ls(RQ,[]);q.push({id:id,r:r,p:p});if(!lsSet(RQ,q)){q[q.length-1].p=[];q[q.length-1].r.n=0;lsSet(RQ,q);return"nopics"}return"ok"}
function flush(){if(!window.GArep||!navigator.onLine||busy)return;var q=ls(RQ,[]);if(!q.length)return;busy=true;var x=q[0];
 GArep.send(x.id,x.r,x.p).then(function(){var r=ls(RQ,[]).filter(function(y){return y.id!==x.id});lsSet(RQ,r);
  var a=ls(RS,[]);a.forEach(function(y){if(y.id===x.id&&y.st==="waiting")y.st="sent"});lsSet(RS,a);busy=false;if(tab==="fbm")R();flush()})
 .catch(function(){busy=false})}
function send(){var r=build(),e=check(r);if(e){say(e);return}
 var id=rid(),p=pics.slice();remember(id,r);sent={id:id,k:mode,wait:true,back:from};
 var done=function(ok){if(!ok){var w=queue(id,r,p);var a=ls(RS,[]);if(a[0]&&a[0].id===id){a[0].st="waiting";lsSet(RS,a)}sent.wait=true;sent.nopics=w==="nopics"}else sent.wait=false;
  d={};pics=[];busy=false;go("fb")};
 if(!window.GArep||!navigator.onLine)return done(false);
 busy=true;say("Sending…");GArep.send(id,r,p).then(function(){say("");done(true)}).catch(function(){say("");done(false)})}

// ---------- form ----------
function seg(list,cur,a){return '<div class="segc" role="group">'+list.map(function(x){return '<button type="button" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(x[0]===cur)+'">'+esc(x[1])+'</button>'}).join("")+'</div>'}
function opt(l){return ' <span class="fbo2">(optional)</span>'+(l||"")}
function picsHTML(lbl){return '<div><span class="lbl">'+lbl+'</span><div class="fbup">'+pics.map(function(s,i){return '<div class="fbt"><img alt="Picture '+(i+1)+'" src="'+s+'"><button type="button" class="x" data-a="fbpx" data-i="'+i+'" aria-label="Remove picture '+(i+1)+'">'+sv("x")+'</button><span class="sz">'+kb(s)+' KB</span></div>'}).join("")
 +(pics.length<MAXP?'<label class="fbadd">'+sv("plus")+'<span>Add picture</span><input type="file" accept="image/*" multiple data-fb="file"></label>':'')+'</div></div>'}
function page(){
 if(sent){var s=sent,b=s.back&&s.back.t&&s.back.t!=="fb"?s.back:null;
  return '<div class="fbok"><div class="big">'+sv("check")+'</div><h2>'+(s.wait?"Saved, it’ll send soon":"Thanks, "+(s.k==="idea"?"idea":"report")+" sent")+'</h2>'
  +(s.wait?'<p class="mute">You’re offline or the app couldn’t reach the server. It sends by itself next time you open the app online.'+(s.nopics?' The phone was too full to keep the pictures, so it will send without them.':'')+'</p>':'')
  +'<p class="mute">Your reference</p><span class="fbref">'+ref(s.k,s.id)+'</span><p class="mute">Liam reads every report. Check My reports to see when it’s looked at or fixed.</p>'
  +'<div class="fbacts">'+(b?'<button class="go" data-a="fbret">Back to '+esc(b.l)+'</button>':'<button class="go" data-t="home">Back to Home</button>')+'<button class="sm" data-t="fbm">My reports</button></div></div>'}
 var bug=mode==="bug",pg=d.page||from.l||"";
 var h='<h2>'+(bug?"Report a bug":"Suggest a feature")+'</h2>'+seg([["bug","Report a bug"],["idea","Suggest a feature"]],mode,"fbk")
  +'<p class="mute fbintro">'+(bug?"Tell us what went wrong. A screenshot helps a lot.":"What would make the app better for you?")+'</p><div class="fbf">';
 if(bug){h+='<div><label for="fbpage">Where in the app?</label><div class="fbwhere">'+sv("pin")+'<select id="fbpage" data-fb="page">'+PAGES.map(function(p){return '<option'+(p[1]===pg?' selected':'')+'>'+esc(p[1])+'</option>'}).join("")
  +(pg&&!PAGES.some(function(p){return p[1]===pg})?'<option selected>'+esc(pg)+'</option>':'')+'</select></div>'+(from.l?'<p class="fbh">Filled in from the page you came from.</p>':'')+'</div>'
  +'<div><label for="fbwhat">What happened?</label><textarea id="fbwhat" data-fb="what" maxlength="3000" placeholder="e.g. I picked my saved squad but the tactics didn’t change">'+esc(d.what||"")+'</textarea></div>'
  +'<div><label for="fbexp">What did you expect?'+opt()+'</label><textarea id="fbexp" class="short" data-fb="expect" maxlength="1500">'+esc(d.expect||"")+'</textarea></div>'
  +picsHTML('Screenshots <span class="fbo2">(up to 3)</span>')+'<p class="fbh fbh2">Take a screenshot on your phone (usually Power + Volume down), then add it here. Pictures are made smaller before sending.</p>'}
 else h+='<div><label for="fbttl">Your idea in a few words</label><input id="fbttl" type="text" data-fb="title" maxlength="120" value="'+esc(d.title||"")+'" placeholder="e.g. Win rate for each unit"></div>'
  +'<div><label for="fbwhat">Tell us more'+opt()+'</label><textarea id="fbwhat" data-fb="what" maxlength="3000">'+esc(d.what||"")+'</textarea></div>'
  +'<div><span class="lbl">Which part of the app?</span><div class="fbchips">'+AREAS.map(function(a){return '<button type="button" data-a="fbarea" data-v="'+esc(a)+'" aria-pressed="'+(d.area===a)+'">'+esc(a)+'</button>'}).join("")+'</div></div>'
  +'<div><span class="lbl">How often would you use it?</span>'+seg(OFTEN,d.often||"","fboft")+'</div>'
  +picsHTML('Pictures or sketches'+opt());
 var inf=info();
 h+='<div class="fbinfo"><button type="button" class="row" data-a="fbinf" aria-pressed="'+!d.noinfo+'"><b>Include app details</b><span class="tg'+(d.noinfo?" off":"")+'" aria-hidden="true"></span></button>'
  +(d.noinfo?'':'<dl><dt>App version</dt><dd>'+esc(inf.v||"unknown")+'</dd><dt>Phone</dt><dd>'+esc(dev(inf.ua)||"unknown")+'</dd><dt>Installed</dt><dd>'+(inf.inst?"Yes":"No")+' · '+esc({light:"Light",dark:"Dark",auto:"Auto"}[inf.th]||"")+' mode</dd></dl>')
  +'<p class="fbh">Helps track bugs down. No squads, games or names are sent.</p></div>'
  +'<div><label for="fbcon">Can Liam reply to you?'+opt()+'</label><input id="fbcon" type="text" data-fb="contact" maxlength="120" autocomplete="email" value="'+esc(d.contact||"")+'" placeholder="Email or Discord name"><p class="fbh">Replies also show under My reports on this phone.</p></div>'
  +'<button class="go fbsend" data-a="fbsend"'+(busy?" disabled":"")+'>'+(bug?"Send report":"Send idea")+'</button>'
  +'<p class="fbh fbc">'+(navigator.onLine?"Anyone can send a report, no sign-in needed.":"You’re offline. The report will send when you’re back online.")+'</p></div>';
 return h}

// ---------- My reports ----------
function mine(){var a=ls(RS,[]);
 var h='<h2>My reports</h2><p class="mute fbintro">Everything you’ve sent from this phone.</p>';
 if(!a.length)return h+'<p class="empty">Nothing sent yet.</p><div class="fbacts"><button class="go" data-t="fb" data-fbk="bug">Report a bug</button><button class="sm" data-t="fb" data-fbk="idea">Suggest a feature</button></div>';
 return h+a.map(function(x){var st=x.st==="waiting"?["wait","Waiting to send"]:x.st==="sent"||!ST[x.st]||x.st==="new"?["sent","Sent"]:[x.st,ST[x.st]];
  return '<div class="fbl'+(x.k==="idea"?" ft":"")+'"><div class="fbl1"><div class="t"><span class="fbtype">'+(x.k==="idea"?"Idea":"Bug")+' · '+ref(x.k,x.id)+'</span><b>'+esc(x.ttl||"(no text)")+'</b><span>Sent '+esc(dt(x.t))+(x.n?' · '+x.n+(x.n>1?" pictures":" picture"):"")+'</span></div><span class="st '+st[0]+'">'+st[1]+'</span></div>'
  +(x.reply?'<div class="fbrep"><b>Reply from Liam</b>'+esc(x.reply)+'</div>':'')+'</div>'}).join("")}
function refresh(){if(!window.GArep||!navigator.onLine)return;var a=ls(RS,[]),ids=a.filter(function(x){return x.st!=="waiting"}).slice(0,30).map(function(x){return x.id});if(!ids.length)return;
 Promise.all(ids.map(function(id){return GArep.get(id).catch(function(){return null})})).then(function(r){var b=ls(RS,[]),ch=false;
  r.forEach(function(y,i){if(!y)return;b.forEach(function(x){if(x.id===ids[i]){var st=y.st||"new",rp=y.reply||"";if(x.st!==st||x.reply!==rp){x.st=st;x.reply=rp;ch=true}}})});
  if(ch){lsSet(RS,b);if(tab==="fbm")R()}})}

// ---------- Inbox (owner only) ----------
function isArc(x){return x.arc===true}
function done(x){return x.st==="fixed"||x.st==="no"}
function inbox(){var h='<h2>'+(arcV?'Archived reports':'Inbox'+(nnew?' <span class="nb">'+nnew+' new</span>':''))+'</h2>';
 if(!admin)return h+'<p class="mute">The Inbox is only for the app’s owner. Sign in on Sync and backup with the owner’s Google account.</p>';
 if(!box)return h+'<p class="mute">Loading reports…</p>';
 if(box.err)return h+'<p class="chk">Couldn’t load reports: '+esc(box.err)+'</p><p><button class="sm" data-a="fbload">Try again</button></p>';
 var arc=box.list.filter(isArc),live=box.list.filter(function(x){return !isArc(x)}),res=live.filter(done).length;
 var foot='<p class="ibarc">'+(arcV?'<button class="lnk" data-a="fbarcv">Back to Inbox</button>'
  :(res?'<button class="sm" data-a="fbarcall">Archive resolved ('+res+')</button>':'')+'<button class="lnk" data-a="fbarcv">Archived ('+arc.length+')</button>')+'</p>';
 var L;
 if(arcV){h+='<p class="mute fbintro">Reports you’ve archived. Open one to move it back to the Inbox.</p>';L=arc}
 else{var nb=live.filter(function(x){return x.k!=="idea"}).length,ni=live.length-nb;
  h+=seg([["all","All ("+live.length+")"],["new","New ("+nnew+")"],["bug","Bugs ("+nb+")"],["idea","Ideas ("+ni+")"]],boxF,"fbif");
  L=live.filter(function(x){return boxF==="all"||(boxF==="new"?(x.st||"new")==="new":boxF==="idea"?x.k==="idea":x.k!=="idea")})}
 if(!L.length)return h+'<p class="empty">'+(arcV?'Nothing archived yet.':'Nothing here.')+'</p>'+foot;
 return h+L.map(function(x){var o=open===x.id,st=x.st||"new",i=x.info||{};
  var meta=[x.k==="idea"?x.area:x.page,i.v?"v"+i.v:"",dev(i.ua),dt(x.t)].filter(Boolean).join(" · ");
  var s='<div class="ibx'+(x.k==="idea"?" ft":"")+(st==="new"?" nw":"")+'"><button type="button" class="ibh" data-a="fbopen" data-i="'+esc(x.id)+'" aria-expanded="'+o+'"><span class="fbtype">'+(x.k==="idea"?"Idea":"Bug")+' · '+ref(x.k,x.id)+'</span><span class="st '+st+'">'+esc(ST[st]||st)+'</span>'
   +'<b>'+esc(x.k==="idea"?x.title:String(x.what||"").slice(0,90))+'</b><span class="m">'+esc(meta)+(x.n?' · '+x.n+(x.n>1?" pictures":" picture"):"")+'</span></button>';
  if(o){s+='<div class="ibd">'+(x.what?'<p class="ibt">'+esc(x.what)+'</p>':'')+(x.expect?'<p class="ibt"><b>Expected:</b> '+esc(x.expect)+'</p>':'')+(x.often?'<p class="mute">Would use it: '+esc((OFTEN.filter(function(y){return y[0]===x.often})[0]||[0,x.often])[1])+'</p>':'')
   +(x.contact?'<p><b>Reply to:</b> '+esc(x.contact)+'</p>':'')
   +(x.n?'<div class="ibp">'+(opics[x.id]?opics[x.id].map(function(p,k){return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p)?'<button type="button" data-a="fbpic" data-i="'+esc(x.id)+'" data-v="'+k+'"><img alt="Picture '+(k+1)+'" src="'+p+'"></button>':''}).join(""):'<span class="mute">Loading pictures…</span>')+'</div>':'')
   +(i.ua?'<p class="fbh">'+esc([i.inst?"Installed":"In browser",i.th,i.scr,i.ua].filter(Boolean).join(" · "))+'</p>':'')
   +'<span class="lbl">Status</span>'+seg([["seen","Seen"],["planned","Planned"],["fixed","Fixed"],["no","Not planned"]],st,"fbst")
   +'<label for="fbrp">Reply (shows under the player’s My reports)</label><textarea id="fbrp" class="short" maxlength="1000">'+esc(x.reply||"")+'</textarea><p><button class="go" data-a="fbrsave">Save reply</button></p>'
   +(isArc(x)?'<p class="ibab"><button class="sm" data-a="fbarc" data-v="0">Move back to Inbox</button></p>'
    :'<p class="ibab"><button class="sm" data-a="fbarc" data-v="1">Archive</button><span class="fbh">'+(done(x)?'Hides it from the Inbox. The player still sees its status and reply.':'Tip: mark it Fixed or Not planned first.')+'</span></p>')+'</div>'}
  return s+'</div>'}).join("")+foot+(box.list.length>=100?'<p class="mute">Showing the latest 100.</p>':'')}
function load(){if(!admin||!window.GArep)return;box=null;GArep.inbox().then(function(l){box={list:l};count();if(tab==="fbi")R()}).catch(function(e){box={err:(e&&(e.code||e.message))||"error",list:[]};if(tab==="fbi")R()})}
function count(){nnew=box?box.list.filter(function(x){return !isArc(x)&&(x.st||"new")==="new"}).length:0;menu()}
function err(e){var c=(e&&(e.code||e.message))||"error";return /permission/i.test(c)?c+". If this is Archive, publish the latest firestore.rules in the Firebase console.":c}
function setSt(id,patch){if(!window.GArep)return;var x=box&&box.list.filter(function(y){return y.id===id})[0];if(!x)return;
 GArep.set(id,patch).then(function(){for(var k in patch)x[k]=patch[k];if(patch.arc!=null&&open===id)open="";count();
  say(patch.arc!=null?(patch.arc?"Archived.":"Moved back to the Inbox."):patch.reply!=null?"Reply saved.":"Marked "+ST[patch.st]+".");if(tab==="fbi")R()}).catch(function(e){say("Couldn’t save: "+err(e))})}
function arcAll(){if(!window.GArep||!box)return;var L=box.list.filter(function(x){return !isArc(x)&&done(x)});if(!L.length)return;
 Promise.all(L.map(function(x){return GArep.set(x.id,{arc:true}).then(function(){x.arc=true;return 1},function(e){return e})})).then(function(r){
  var ok=r.filter(function(v){return v===1}).length,bad=r.filter(function(v){return v!==1})[0];count();
  say(bad?"Archived "+ok+" of "+r.length+". Couldn’t save: "+err(bad):"Archived "+ok+(ok>1?" reports.":" report."));if(tab==="fbi")R()})}
function menu(){var pv=document.getElementById("pracnav");if(pv)pv.hidden=!(admin||tester);var en=document.getElementById("evnav");if(en)en.hidden=!own;var b=document.getElementById("fbinbox");if(!b)return;b.hidden=!admin;var n=b.querySelector(".nb");if(n){n.textContent=nnew;n.hidden=!nnew}}

// ---------- events ----------
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 // opening the form or My reports from the menu, Home or a footer link: note the page we came from
 if(b.dataset.t==="fb"){var from0=typeof fromSnap==="function"?fromSnap():{t:tab,l:""};if(tab!=="fb"&&tab!=="fbm"&&tab!=="fbi"){from={t:from0.t,l:from0.t==="home"?"":from0.l,s:from0};d.page=""}
  if(b.dataset.fbk&&b.dataset.fbk!==mode)mode=b.dataset.fbk;sent=null;return}
 if(b.dataset.t==="fbi"){arcV=false;load();return}
 if(b.dataset.t==="fbm"){refresh();return}
 var a=b.dataset.a;if(!a||!/^fb/.test(a))return;
 if(a==="fbk"){mode=b.dataset.v;return R()}
 if(a==="fbarea"){d.area=d.area===b.dataset.v?"":b.dataset.v;return R()}
 if(a==="fboft"){d.often=d.often===b.dataset.v?"":b.dataset.v;return R()}
 if(a==="fbinf"){d.noinfo=!d.noinfo;return R()}
 if(a==="fbpx"){pics.splice(+b.dataset.i,1);return R()}
 if(a==="fbsend")return send();
 if(a==="fbret"){var s=sent&&sent.back&&sent.back.s;sent=null;if(s&&typeof fromBack==="function"){FROM.fb=s;if(fromBack("fb"))return}return go(s?s.t:"home")}
 if(a==="fbif"){boxF=b.dataset.v;return R()}
 if(a==="fbarcv"){arcV=!arcV;open="";scrollTo(0,0);return R()}
 if(a==="fbarcall")return arcAll();
 if(a==="fbarc")return setSt(open,{arc:b.dataset.v==="1"});
 if(a==="fbload")return load();
 if(a==="fbopen"){open=open===b.dataset.i?"":b.dataset.i;var x=box&&box.list.filter(function(y){return y.id===open})[0];
  if(x&&(x.st||"new")==="new")setSt(x.id,{st:"seen"});
  if(x&&x.n&&!opics[x.id]&&window.GArep)GArep.pics(x.id).then(function(p){opics[x.id]=p;if(tab==="fbi")R()}).catch(function(){opics[x.id]=[];if(tab==="fbi")R()});return R()}
 if(a==="fbst")return setSt(open,{st:b.dataset.v});
 if(a==="fbrsave"){var t=document.getElementById("fbrp");return setSt(open,{reply:t?t.value.trim().slice(0,1000):""})}
 if(a==="fbpic"){var p=opics[b.dataset.i]&&opics[b.dataset.i][+b.dataset.v];if(p&&typeof lbImg==="function")lbImg(p,"Picture");return}
},true);
document.addEventListener("input",function(e){var k=e.target.dataset&&e.target.dataset.fb;if(k&&k!=="file")d[k]=e.target.value});
document.addEventListener("change",function(e){var t=e.target;if(t.dataset&&t.dataset.fb==="file"){addFiles(t.files);t.value=""}else if(t.dataset&&t.dataset.fb==="page")d.page=t.value});
window.addEventListener("online",flush);

function after(){
 document.querySelectorAll('#nav [data-t="fb"]').forEach(function(b){b.setAttribute("aria-current",tab==="fb"&&b.dataset.fbk===mode)});
 menu();
 if(["home","fb","fbm","fbi"].indexOf(tab)<0&&!document.querySelector("#app .fbfoot"))
  document.getElementById("app").insertAdjacentHTML("beforeend",'<p class="fbfoot">'+sv("msg")+'<span>Something not right on this page? <button class="lnk" data-t="fb" data-fbk="bug">Report a bug</button> · <button class="lnk" data-t="fb" data-fbk="idea">Suggest a feature</button></span></p>')}

return{page:page,mine:mine,inbox:inbox,after:after,flush:flush,
 // sync.js tells us who is signed in, so the Inbox shows only for the owner
 // may this person see Practice v AI while it is being tested? The owner, and anyone listed in Firestore testers/{uid} (menu, and prac() in app.js)
 prac:function(){return admin||tester},
 // may this person use Events while it is being tested? The owner and testers too, but remembered on this phone (ga-own) so the page still opens with no signal. It is forgotten on
 // signing out, with another account, or when Firestore says this account is neither; not when either check just failed
 evt:function(){return!!own},
 auth:function(isAdmin,isTester,uid){NC.auth(isAdmin,uid);var o=own;if(isAdmin||isTester)own=uid||"1";else if((isAdmin!==null&&isTester!==null)||own!==uid)own="";if(o!==own){if(own)lsSet(OWN,own);else try{localStorage.removeItem(OWN)}catch(e){}if(tab==="ev"&&!!o!==!!own)R()}var was=admin||tester;admin=!!isAdmin;tester=!!isTester;menu();if(was!==(admin||tester)&&(tab==="prac"||tab==="stats"))R();if(admin&&!box)load();if(!admin){box=null;nnew=0}if(tab==="fbi")R();flush();refresh()}}})();
