// Card workshop: make your own (homebrew) unit and tactics cards, use them in squads and games, and save them
// as pictures or a print-ready PDF. Loaded after ui.js and before app.js.
// Data: S.cc={u:[unit cards],t:[tactics cards],s:[scenarios, see scenmaker.js]} in the same saved data as everything else (synced, ~1-2 KB a card).
// Pictures stay on this phone in IndexedDB (ga-cc/pics): never synced, optionally in a backup file.
// A custom unit is used in squads and games as "Name (Model) [HB-U01]", a custom tactic as "Name (HB-T01)",
// so the existing checks (traits, Mass Produced, duplicates) work unchanged once reg() fills UT, TY and CT.
var CW=(function(){
var UPW=560,UPH=400,TPW=300,TPH=419;
// picture space of each template, in card pixels (the Adjust screen uses the same shape)
var BOX={u1:[347,124],u2:[490,96],u3:[120,72],t1:[284,240],t2:[280,180]};
var TPL={u:[["1","Standard"],["2","Datasheet"],["3","Print"]],t:[["1","Standard"],["2","Frame"],["3","Text card"]]};
var TYN={A:["Attack","atk"],C:["Command","cmd"],R:["Response","rsp"]};
var MAXIN=8*1024*1024,MAXPX=1200,MAXOUT=250*1024,DOC=1048576;

// ---------- icons: drawn for the app, with the same meanings and colours as the official symbols ----------
var P={
 tl:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M12 13.5l3 2M10 3h4M12 3v3M18.5 6.5l1.5-1.5"/>',
 rng:'<path d="M6.5 12L15.5 3.5M10.5 3h5.5v5.5M6.5 12L15.5 20.5M10.5 21h5.5v-5.5M6.5 12h11"/><path class="f" d="M16.5 8.3L22.5 12l-6 3.7z"/><path d="M.5 12h6" style="stroke-width:3.4;stroke-linecap:butt;stroke-dasharray:1.1 .9;opacity:.85"/>',
 str:'<path d="M6 11V8.5a1.5 1.5 0 0 1 3 0V11M9 10V7.5a1.5 1.5 0 0 1 3 0V10M12 10V8a1.5 1.5 0 0 1 3 0v2M15 10.5V9.5a1.5 1.5 0 0 1 3 0V15a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5v-4M6 13h5"/><path d="M2.5 6L4 7.5M3 11H1.5M5 3.5l1 2"/>',
 dmg:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 acc:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" class="f"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',
 en:'<path class="f" d="M13.5 2L5 13.5h6L10 22l9-12.5h-6z"/>',
 shd:'<path d="M12 3l7 2.5V11c0 4.5-3 8-7 10-4-2-7-5.5-7-10V5.5z"/><path d="M12 8v8M9 11l3-3 3 3"/>',
 spd:'<path d="M4 6l6 6-6 6M11 6l6 6-6 6M18 6v12"/>',
 slow:'<path d="M3 8h9M3 12h7M3 16h9"/><circle cx="17" cy="14" r="3.5"/>',
 dis:'<path d="M7 11V8.5a1.5 1.5 0 0 1 3 0V11M10 10V7.5a1.5 1.5 0 0 1 3 0V10M13 10.5V9a1.5 1.5 0 0 1 3 0v5a5 5 0 0 1-5 5h0a5 5 0 0 1-4-2"/><path d="M4 4l16 16"/>',
 frac:'<path d="M7 3h10l2 6-2 12H7L5 9z"/><path d="M12 3l-2 6 4 3-3 4 1 5"/>',
 crit:'<path class="f" d="M12 2l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 16.4 6.1 20l1.7-6.7L2.5 8.9l6.9-.5z"/>',
 bar:'<path d="M13 4l7 8-7 8-7-8z"/><path d="M2 12h5M4.5 9.5L2 12l2.5 2.5"/>',
 aar:'<path d="M9 4l7 8-7 8-7-8z"/><path d="M17 12h5M19.5 9.5L22 12l-2.5 2.5"/>',
 acd:'<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" class="f"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
 atk:'<path d="M4 20l9-9M13 11l2-6 4-2-2 4-6 2M7 14l3 3M5 16l3 3"/>',
 cmd:'<path d="M6 21V4M6 4h11l-2.5 4L17 12H6"/>',
 rsp:'<path d="M5 5l7 7-7 7M12 5l7 7-7 7"/>',
 ong:'<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 hex:'<path d="M12 2l8.66 5v10L12 22l-8.66-5V7z"/>'
};
function I(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+P[n]+'</svg>'}

// ---------- [Keyword] text -> symbols ----------
// [Name], [Name +2], [Name -1], [Name 3]; case and spacing don't matter. A number type with no number shows the symbol only.
var KW={"before attack roll":['k tr bfr','bar'],"after attack roll":['k tr aar','aar'],"after combat damage":['k tr acd','acd'],
 range:['k v','rng',1],damage:['k v','dmg',1],timeline:['k v','tl',1],accuracy:['k v','acc',1],
 strength:['k ch str','str',1],speed:['k ch spd','spd',1],shield:['k ch shd','shd'],
 slow:['k ch st','slow'],disarm:['k ch st','dis'],fracture:['k ch st','frac'],fractures:['k ch st','frac'],
 command:['k ak ak-cmd','cmd'],response:['k ak ak-rsp','rsp'],ongoing:['k ak ak-ong','ong'],energy:['k en','en',1],crit:['k cr','crit'],critical:['k cr','crit']};
var KN={crit:"Critical"};
function tx(s){return s.replace(/\[([^\]]+)\]/g,function(m,w){var p=w.trim().match(/^([A-Za-z][A-Za-z ]*?)\s*([+-]?\s*\d+)?$/);if(!p)return m;
 var key=p[1].toLowerCase().replace(/\s+/g," "),k=KW[key];if(!k)return m;var name=KN[key]||key.replace(/\b\w/g,function(c){return c.toUpperCase()}),n=p[2]?p[2].replace(/\s/g,''):'';
 if(k[2]&&!n)return '<span class="'+k[0]+' io" title="'+name+'">'+I(k[1])+'</span>';
 return '<span class="'+k[0]+'">'+I(k[1])+name+(n?' '+n:'')+'</span>'})}
function T(s){return tx(esc(s||""))}
// the symbol picker's groups: [label, keyword, takes a number]
var SYM=[["Timing",[["Before Attack Roll","Before Attack Roll"],["After Attack Roll","After Attack Roll"],["After Combat Damage","After Combat Damage"]]],
 ["Values",[["Range","Range",1],["Damage","Damage",1],["Timeline","Timeline",1],["Accuracy","Accuracy",1]]],
 ["Boosts",[["Strength","Strength",1],["Speed","Speed",1],["Shield","Shield"]]],
 ["Status",[["Slow","Slow"],["Disarm","Disarm"],["Fracture","Fracture"],["Fractures","Fractures"]]],
 ["Ability types",[["Response","Response"],["Command","Command"],["Ongoing","Ongoing"]]],
 ["Energy and Critical",[["Energy","Energy",1],["Critical","Crit"]]]];

// ---------- card templates ----------
function picHtml(c,k){var key=picKey(c),u=key&&PU[key],tp=k+c.tpl,b=BOX[tp];
 if(!u||!b||!c.pic)return '<div class="pic'+(k==="t"?" t-"+TYN[c.ty||"A"][1]:"")+'"><div class="ph">'+I('cam')+'<span>Insert picture</span></div></div>';
 var f=frame(c.pic,b[0],b[1]);
 return '<div class="pic has"><img alt="" src="'+u+'" style="left:'+f.l+'%;top:'+f.t+'%;width:'+f.w+'%"></div>'}
// where the picture sits in a box W x H: z=1 fills the box, ox/oy move its centre (fractions of the box)
function frame(p,W,H){var a=p.a||1,cw=Math.max(W,H*a),w=cw*(p.z||1),h=w/a,l=(W-w)/2+(p.ox||0)*W,t=(H-h)/2+(p.oy||0)*H;
 return{w:+(w/W*100).toFixed(3),l:+(l/W*100).toFixed(3),t:+(t/H*100).toFixed(3)}}
function fitZ(p,W,H){var a=p.a||1;return Math.min(W,H*a)/Math.max(W,H*a)}
function aoe(hx,R){R=R||5;var h=Math.sqrt(3)/2*R,pts=[[0,0,1]].concat(hx.map(function(p){return[p[0],p[1],0]}));
 var xs=pts.map(function(p){return p[0]*1.5*R}),ys=pts.map(function(p){return p[1]*h}),x0=Math.min.apply(0,xs)-R-1,y0=Math.min.apply(0,ys)-h-1,w=Math.max.apply(0,xs)+R+1-x0,ht=Math.max.apply(0,ys)+h+1-y0;
 function poly(cx,cy){var a=[];for(var i=0;i<6;i++){var g=Math.PI/3*i;a.push((cx+R*Math.cos(g)).toFixed(1)+","+(cy+R*Math.sin(g)).toFixed(1))}return a.join(" ")}
 return '<svg class="aoe" viewBox="'+x0.toFixed(1)+' '+y0.toFixed(1)+' '+w.toFixed(1)+' '+ht.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+ht.toFixed(1)+'">'+pts.map(function(p,i){return '<polygon class="'+(p[2]?'o':'t')+'" points="'+poly(xs[i],ys[i])+'"/>'}).join('')+'</svg>'}
function v(x){return x==null||x===""?"–":esc(x)}
function wsb(w){return '<div class="wsb"><span>'+I('tl')+v(w.tl)+'</span><span>'+I('rng')+(w.rng==='SP'?'<b class="sp">SP</b>':v(w.rng))+'</span><span>'+I('str')+v(w.str)+'</span></div>'}
function txt(w){return (w.e?'<p>'+T(w.e)+'</p>':'')+(w.c?'<p>'+tx('[Crit] ')+T(w.c)+'</p>':'')}
function hxb(w,R){return w.rng==='SP'&&w.hx&&w.hx.length?'<div class="hxb">'+aoe(w.hx,R||6)+'</div>':''}
function wpn(w){return '<div class="wt"><div class="wn">'+esc(w.n||"Weapon")+'</div>'+wsb(w)+'<div class="wbx"><div>'+txt(w)+'</div>'+hxb(w)+'</div></div>'}
function abil(a){var k=a.k||"";if(!a.n&&!a.e&&!k&&!a.en)return '<div class="abx fz"></div>';return '<div class="abx fz">'+(a.n?'<h4>'+esc(a.n)+'</h4>':'')+(k?'<span class="ab '+k+'">'+I(k==='command'?'cmd':k==='response'?'rsp':'ong')+k+'</span>':'')+(a.en?' <span class="k en">'+I('en')+'Energy '+(+a.en)+'</span>':'')+(a.e?'<p>'+T(a.e)+'</p>':'')+'</div>'}
function tags(u){return (u.sig?'<span class="tg sig"><i>'+esc(u.sig)+'</i></span>':'')+(u.tr||[]).map(function(t){return '<span class="tg"><i>'+esc(t)+'</i></span>'}).join('')}
function nm(c,cls){return '<div class="nm"><small>'+esc(c.model||"")+'</small><b>'+esc(c.name||"Untitled")+'</b></div>'}
function foot(c){return 'CUSTOM CARD · '+esc(c.no||"HB-U??")}
function unit(c,x){var w=c.w||[],a=c.a||[],t=c.tpl||"1",cls="cc u"+t+(x?" x":"");
 if(t==="2")return '<div class="'+cls+'"><div class="rail"><div><i>HP</i><b>'+v(c.hp)+'</b></div><div><i>VP</i><b>'+v(c.vp)+'</b></div><div><i>TL</i><b>'+v(c.tl)+'</b></div></div>'+picHtml(c,"u")
  +nm(c)+'<div class="trs">'+tags(c)+'</div><div class="wtab">'+w.map(function(w){return '<div class="wr fz"><div class="wn">'+esc(w.n||"Weapon")+'</div>'+wsb(w)+'<div>'+hxb(w,5)+txt(w)+'</div></div>'}).join('')+'</div>'
  +'<div class="abs">'+a.map(abil).join('')+'</div><div class="ft2">'+foot(c)+'</div></div>';
 if(t==="3")return '<div class="'+cls+'"><div class="hdr"><div class="sb"><div><i>HP</i><b>'+v(c.hp)+'</b></div><div><i>VP</i><b>'+v(c.vp)+'</b></div><div><i>TL</i><b>'+v(c.tl)+'</b></div></div>'
  +nm(c)+picHtml(c,"u")+'</div><div class="trs">'+tags(c)+'</div><div class="ft">'+foot(c)+'</div>'
  +'<div class="ws">'+w.map(function(w){return '<div class="fz">'+wpn(w)+'</div>'}).join('')+'</div><div class="abs">'+a.map(abil).join('')+'</div></div>';
 return '<div class="'+cls+'"><div class="hex"></div><div class="band"></div>'+picHtml(c,"u")
  +'<div class="stat"><b><i>HP</i>'+v(c.hp)+'</b><em></em><b><i>VP</i>'+v(c.vp)+'</b><em></em><b><i>TL</i>'+v(c.tl)+'</b></div><div class="redge"></div>'
  +nm(c)+'<div class="trs">'+tags(c)+'</div><div class="ws">'+w.map(function(w){return '<div class="fz">'+wpn(w)+'</div>'}).join('')+'</div>'
  +'<div class="abs">'+a.map(abil).join('')+'</div><div class="ft">'+foot(c)+'</div></div>'}
function req(t){return t.rq==="sig"&&t.tr?'<span class="tg sig">'+esc(t.tr)+'</span>':t.rq==="shared"&&t.tr?'<span class="tg">'+esc(t.tr)+'</span>':''}
function wline(w){return w?'<div class="wn">'+esc(w.n||"Weapon")+' <span>'+I('tl')+v(w.tl)+'</span><span>'+I('rng')+(w.rng==='SP'?'SP':v(w.rng))+'</span><span>'+I('str')+v(w.str)+'</span></div>':''}
function body(t){var w=t.w;return wline(w)+(w?hxb(w,7):'')+(t.e?'<p>'+T(t.e)+'</p>':'')+(t.c?'<p>'+tx('[Crit] ')+T(t.c)+'</p>':'')}
function tac(c,x){var y=TYN[c.ty||"A"],t=c.tpl||"1",cls="cc t"+t+" "+y[1]+(x?" x":""),no=esc(c.no||"HB-T??");
 if(t==="2")return '<div class="'+cls+'"><div class="top">'+I(y[1])+y[0]+'</div>'+picHtml(c,"t")+'<div class="nmb">'+esc(c.name||"Untitled")+'</div><div class="txt fz">'+body(c)+'</div>'
  +'<div class="bot">'+(req(c)||'<span></span>')+'<span>CUSTOM CARD · '+no+'</span></div></div>';
 if(t==="3")return '<div class="'+cls+'"><div class="hd"><div class="ty">'+I(y[1])+y[0]+'</div><div class="nm">'+esc(c.name||"Untitled")+'</div></div>'
  +'<div class="req">'+req(c)+'</div><div class="txt fz">'+body(c)+'</div><svg class="wm" viewBox="0 0 24 24" fill="currentColor">'+P.hex+'</svg><div class="ft"><span>CUSTOM CARD · '+no+'</span></div></div>';
 return '<div class="'+cls+'">'+picHtml(c,"t")+'<div class="stripe">'+I(y[1])+'<b>'+y[0]+'</b></div>'
  +'<div class="box fz'+(c.rq==="sig"?'':' grey')+'">'+body(c)+'</div><div class="no">'+no+'</div><div class="req">'+req(c)+'</div><div class="nm">'+esc(c.name||"Untitled")+'</div><div class="ft">CUSTOM CARD</div></div>'}
function html(c,k,x){return k==="u"?unit(c,x):tac(c,x)}
// the card as an inline SVG that scales to its box (thumbnails, previews, the viewer)
function svg(c,k,cls){var w=k==="u"?UPW:TPW,h=k==="u"?UPH:TPH;
 return '<svg class="ccv '+(cls||"")+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(c.name||"Custom card")+'"><foreignObject x="0" y="0" width="'+w+'" height="'+h+'">'+html(c,k,1)+'</foreignObject></svg>'}
// long text shrinks until it fits its box
// Unit traits stay on one row: a row too long for the card gets smaller text and tighter tags first, then names end in "…" (.cut).
// Per template: where the row must end, tag padding (px) from and to, both sides? On Standard (u1) the paper grows with the row.
var TRF={u1:[546,13,9.5,0],u2:[466,11,8,1],u3:[532,9,6,1]};
function fitTraits(card){var k=Object.keys(TRF).filter(function(x){return card.classList.contains(x)})[0],t=k&&card.querySelector(".trs"),g=t?[].slice.call(t.children):[];if(!g.length)return;
 t.classList.remove("full","cut");g.forEach(function(x){x.style.fontSize=x.style.paddingLeft=x.style.paddingRight=""});
 var F=TRF[k],l=g[g.length-1],end=function(){return l.offsetLeft+l.offsetWidth},s=9.5,p=F[1];
 while(end()>F[0]&&s>7){s-=.25;p=Math.max(F[2],p-.5);g.forEach(function(x){x.style.fontSize=s+"px";x.style.paddingRight=p+"px";if(F[3])x.style.paddingLeft=p+"px"})}
 var e=end();t.classList.toggle("full",k==="u1"&&e>520);t.classList.toggle("cut",e>F[0])}
// Print: the name sits between the numbers and the picture, so a long one gets smaller before it ends in "…"
function fitName(card){var b=card.classList.contains("u3")&&card.querySelector(".nm b"),s=28;if(!b)return;b.style.fontSize="";while(b.scrollWidth>b.clientWidth&&s>18){s--;b.style.fontSize=s+"px"}}
function fit(card){fitTraits(card);fitName(card);card.querySelectorAll(".fz").forEach(function(r){var ps=r.querySelectorAll("p");if(!ps.length)return;
 var base=[].map.call(ps,function(p){p.style.fontSize="";return parseFloat(getComputedStyle(p).fontSize)}),n=0;
 while(r.scrollHeight>r.clientHeight+1&&n<12){n++;[].forEach.call(ps,function(p,i){p.style.fontSize=(base[i]*(1-n*.05)).toFixed(2)+"px"})}});card.dataset.fit="1"}
function fitIn(root){(root||document).querySelectorAll(".cc").forEach(fit)}
function fontsReady(){if(!document.fonts||!document.fonts.load)return Promise.resolve();
 return Promise.all(['400 12px "CC Barlow"','600 12px "CC Barlow"','700 12px "CC Barlow"','700 12px "CC Barlow Condensed"'].map(function(f){return document.fonts.load(f).catch(function(){})}))}

// ---------- data ----------
function cc(){if(!S.cc||typeof S.cc!=="object")S.cc={u:[],t:[]};if(!Array.isArray(S.cc.u))S.cc.u=[];if(!Array.isArray(S.cc.t))S.cc.t=[];if(!Array.isArray(S.cc.s))S.cc.s=[];return S.cc}
function sOf(c,k){return k==="u"?(c.name||"Untitled")+(c.model?" ("+c.model+")":"")+" ["+c.no+"]":(c.name||"Untitled")+" ("+c.no+")"}
function isK(k){return /^HB-[UT]\d+$/.test(k||"")}
function keyOf(n){var m=/\[(HB-U\d+)\]$/.exec(n||"")||/\((HB-T\d+)\)$/.exec(n||"");return m?m[1]:""}
function isN(n){return!!keyOf(n)}
function byNo(no){var L=/^HB-U/.test(no)?cc().u:cc().t;for(var i=0;i<L.length;i++)if(L[i].no===no)return L[i];return null}
function byId(id){var a=cc().u.concat(cc().t);for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}
function kOf(c){return/^HB-U/.test(c.no)?"u":"t"}
function us(){return cc().u.map(function(c){return sOf(c,"u")}).sort(function(a,b){return a.localeCompare(b)})}
function ts(){return cc().t.map(function(c){return sOf(c,"t")}).sort(function(a,b){return a.localeCompare(b)})}
function has(u,t){return(u||[]).concat(t||[]).some(isN)}
function gHas(g){return!!g.cc||!!g.cs||has(g.red.u,g.red.t)||has(g.blue.u,g.blue.t)}
// register custom cards with the squad rules: UT (unit traits, signature first), TY (tactic type), CT (trait a tactic needs)
var REG={};
function reg(){cc();Object.keys(REG).forEach(function(s){if(REG[s]==="u")delete UT[s];else if(REG[s]==="t")delete TY[s];else delete CT[s]});REG={};
 cc().u.forEach(function(c){var s=sOf(c,"u");UT[s]=[c.sig].concat(c.tr||[]).filter(Boolean);if(!UT[s].length)UT[s]=["Custom card"];REG[s]="u"});
 cc().t.forEach(function(c){var s=sOf(c,"t");TY[s]=c.ty||"A";REG[s]="t";if(c.rq!=="none"&&c.tr){CT[c.no]=c.tr;REG[c.no]="c"}})}
function nextNo(k){var n=0;cc()[k].forEach(function(c){var m=/(\d+)$/.exec(c.no||"");if(m)n=Math.max(n,+m[1])});n++;return "HB-"+(k==="u"?"U":"T")+(n<10?"0":"")+n}
function newId(){return ago()+Math.random().toString(36).slice(2,6)}
function blank(k){return k==="u"?{id:newId(),name:"",model:"",hp:"",vp:"",tl:"",sig:"",tr:[],w:[{n:"",tl:"",rng:"",str:"",e:"",c:""}],a:[{n:"",k:"",en:0,e:""}],tpl:"1",pic:null}
 :{id:newId(),name:"",ty:"A",rq:"none",tr:"",w:null,e:"",c:"",tpl:"1",pic:null}}
// a renamed card keeps working in saved squads and games: their card names are rewritten
function rename(a,b){if(!a||a===b)return;var f=function(x){return x===a?b:x},t=now();
 S.squads.forEach(function(q){if(q.u.indexOf(a)>=0||q.t.indexOf(a)>=0){q.u=q.u.map(f);q.t=q.t.map(f);q.m=t}});
 S.games.forEach(function(g){var ch=0;["red","blue"].forEach(function(c){var s=g[c];["u","t","pl","dw"].forEach(function(k){if(s[k]&&s[k].indexOf(a)>=0){s[k]=s[k].map(f);ch=1}})});if(ch)g.m=t})}
// two phones can both make HB-U03 before they sync: the newer card gets the next free number
function fixNos(r){if(!r.cc)return;["u","t"].forEach(function(k){var seen={},L=r.cc[k]||[];L.slice().sort(function(a,b){return a.id<b.id?-1:1}).forEach(function(c){if(!seen[c.no]){seen[c.no]=1;return}
 var old=sOf(c,k),n=0;L.forEach(function(x){var m=/(\d+)$/.exec(x.no||"");if(m)n=Math.max(n,+m[1])});n++;c.no="HB-"+(k==="u"?"U":"T")+(n<10?"0":"")+n;c.m=now();seen[c.no]=1;
 var S0=window.S;window.S=r;try{rename(old,sOf(c,k))}finally{window.S=S0}})})}
// a backup file or a synced copy can come from anywhere: keep only well-formed cards
function clean(x){var o={u:[],t:[],s:[]};if(!x||typeof x!=="object")return o;o.s=SM.clean(x.s);var s=function(v,n){return typeof v==="string"||typeof v==="number"?String(v).slice(0,n||400):""},num=function(v){v=s(v,3).replace(/[^0-9-]/g,"");return v},
 pic=function(p){if(!p||typeof p!=="object")return null;var f=function(v,d,lo,hi){v=+v;return isFinite(v)?Math.max(lo,Math.min(hi,v)):d};return{a:f(p.a,1,.05,20),z:f(p.z,1,.05,8),ox:f(p.ox,0,-3,3),oy:f(p.oy,0,-3,3)}},
 hx=function(a){return Array.isArray(a)?a.filter(function(p){return Array.isArray(p)&&p.length===2&&p.every(function(n){return typeof n==="number"&&isFinite(n)&&Math.abs(n)<20})}).slice(0,60):[]},
 wp=function(w){if(!w||typeof w!=="object")return null;return{n:s(w.n,60),tl:num(w.tl),rng:w.rng==="SP"?"SP":num(w.rng),str:num(w.str),e:s(w.e),c:s(w.c),hx:hx(w.hx)}},
 base=function(c,k){if(!c||typeof c!=="object"||!s(c.id)||!/^HB-[UT]\d+$/.test(s(c.no)))return null;return{id:s(c.id,40),m:typeof c.m==="number"?c.m:0,no:s(c.no),name:s(c.name,60),tpl:/^[123]$/.test(c.tpl)?String(c.tpl):"1",pic:pic(c.pic)}};
 (Array.isArray(x.u)?x.u:[]).forEach(function(c){var b=base(c);if(!b||!/^HB-U/.test(b.no))return;b.model=s(c.model,40);b.hp=num(c.hp);b.vp=num(c.vp);b.tl=num(c.tl);b.sig=s(c.sig,40);
  b.tr=(Array.isArray(c.tr)?c.tr:[]).map(function(t){return s(t,40)}).filter(Boolean).slice(0,6);b.w=(Array.isArray(c.w)?c.w:[]).map(wp).filter(Boolean).slice(0,2);
  b.a=(Array.isArray(c.a)?c.a:[]).filter(function(a){return a&&typeof a==="object"}).slice(0,3).map(function(a){return{n:s(a.n,60),k:["command","response","ongoing"].indexOf(a.k)>=0?a.k:"",en:Math.max(0,Math.min(3,+a.en||0)),e:s(a.e)}});o.u.push(b)});
 (Array.isArray(x.t)?x.t:[]).forEach(function(c){var b=base(c);if(!b||!/^HB-T/.test(b.no))return;b.ty=/^[ACR]$/.test(c.ty)?c.ty:"A";b.rq=["none","sig","shared"].indexOf(c.rq)>=0?c.rq:"none";b.tr=s(c.tr,40);b.w=wp(c.w);b.e=s(c.e);b.c=s(c.c);o.t.push(b)});
 return o}

// ---------- pictures (IndexedDB, this phone only) ----------
var DBP=null,PU={};
function db(){if(DBP)return DBP;DBP=new Promise(function(ok,no){if(!window.indexedDB)return no(new Error("no IndexedDB"));var r=indexedDB.open("ga-cc",1);r.onupgradeneeded=function(){r.result.createObjectStore("pics")};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}});DBP.catch(function(){});return DBP}
function idb(mode,fn){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction("pics",mode),r=fn(t.objectStore("pics"));t.oncomplete=function(){ok(r&&r.result)};t.onerror=t.onabort=function(){no(t.error)}})})}
function picPut(k,b){return idb("readwrite",function(s){return s.put(b,k)}).then(function(){if(PU[k])URL.revokeObjectURL(PU[k]);PU[k]=URL.createObjectURL(b)})}
function picDel(k){if(PU[k]){URL.revokeObjectURL(PU[k]);delete PU[k]}return idb("readwrite",function(s){return s.delete(k)}).catch(function(){})}
function picGet(k){return idb("readonly",function(s){return s.get(k)})}
function picKey(c){return E&&E.c&&E.c.id===c.id&&E.pk?E.pk:c.id}
function loadPics(){return idb("readonly",function(s){return s.getAllKeys()}).then(function(keys){return Promise.all((keys||[]).map(function(k){return picGet(k).then(function(b){if(b&&!PU[k])PU[k]=URL.createObjectURL(b)})}))}).catch(function(){})}
function b2d(b){return new Promise(function(ok,no){var f=new FileReader();f.onload=function(){ok(f.result)};f.onerror=function(){no(f.error)};f.readAsDataURL(b)})}
function d2b(d){var m=/^data:([^;,]+);base64,(.*)$/.exec(d||"");if(!m)return null;var s=atob(m[2]),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m[1]})}
function loadImg(src){return new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){no(new Error("img"))};im.src=src})}
// shrink to at most 1200 px on the long side and under 250 KB (JPEG)
function shrink(blob){var u=URL.createObjectURL(blob);return loadImg(u).then(function(im){URL.revokeObjectURL(u);var w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)throw new Error("That file isn’t a picture this phone can read.");
 var sc=Math.min(1,MAXPX/Math.max(w,h)),q=[.86,.78,.7,.6,.5];
 function go(sc,i){var cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(w*sc));cv.height=Math.max(1,Math.round(h*sc));var x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);
  return new Promise(function(ok){cv.toBlob(ok,"image/jpeg",q[i])}).then(function(b){if(!b)throw new Error("This phone couldn’t shrink the picture.");if(b.size<=MAXOUT||sc<.15)return{b:b,a:w/h};return i<q.length-1?go(sc,i+1):go(sc*.8,2)})}
 return go(sc,0)},function(e){URL.revokeObjectURL(u);throw new Error("That file isn’t a picture this phone can read.")})}
function intake(blob){if(!blob)return;var st=$("#cwpst");
 if(blob.type&&!/^image\//.test(blob.type))return msg("That file isn’t a picture.");
 if(blob.size>MAXIN)return msg("That picture is "+(blob.size/1048576).toFixed(1)+" MB. The limit is 8 MB: choose a smaller one.");
 msg("Preparing the picture…");
 shrink(blob).then(function(r){E.pk=E.c.id+"~";return picPut(E.pk,r.b).then(function(){E.c.pic={a:r.a,z:1,ox:0,oy:0};E.pich=1;keep();msg("");adjOpen()})}).catch(function(e){msg(e.message||"The picture couldn’t be used.")})}
function fromUrl(u){u=(u||"").trim();if(!/^https?:\/\//i.test(u))return msg("Paste a web address that starts with https://");
 msg("Downloading the picture…");
 fetch(u,{mode:"cors",credentials:"omit"}).then(function(r){if(!r.ok)throw new Error("http");var t=r.headers.get("content-type")||"";if(t&&!/^image\//.test(t))throw new Error("type");return r.blob()})
 .then(function(b){intake(b)},function(e){msg(e&&e.message==="type"?"That address isn’t a picture. Open the picture itself and copy its address.":"That site doesn’t let other apps copy its pictures. Save the picture to your phone, then use Upload.")})}
function msg(t){var e=$("#cwpst");if(e)e.textContent=t;else if(t)say(t)}

// ---------- state ----------
var view="list",seg="u",cur="",E=null,arm2="",SY=null,ADJ=null,stcc=false;
try{stcc=localStorage.getItem("ga-stcc")==="1"}catch(e){}
function keep(){if(!E)return;try{localStorage.setItem("ga-ccdraft",JSON.stringify(E))}catch(e){}}
function drop(){try{localStorage.removeItem("ga-ccdraft")}catch(e){}}
function draft(){try{var d=JSON.parse(localStorage.getItem("ga-ccdraft")||"null");if(d&&d.c&&d.k)return d}catch(e){}return null}
function setP(o,p,val){var a=p.split("."),x=o;for(var i=0;i<a.length-1;i++){x=x[/^\d+$/.test(a[i])?+a[i]:a[i]];if(x==null)return}x[a[a.length-1]]=val}
function getP(o,p){return p.split(".").reduce(function(x,k){return x==null?x:x[k]},o)}

// ---------- the Card workshop page ----------
function seg2(list,cur,a,f){return '<div class="segc" role="group">'+list.map(function(x){return '<button type="button" data-a="'+a+'"'+(f?' data-f="'+f+'"':'')+' data-v="'+x[0]+'" aria-pressed="'+(String(x[0])===String(cur))+'"'+(x[2]?' class="'+x[2]+'"':'')+'>'+x[1]+'</button>'}).join("")+'</div>'}
function page(){var sn=seg==="s"&&SM.page();if(sn)return sn;if(E)return editor();if(view==="card"){var c=byId(cur);if(c)return cardPage(c);view="list"}return list()}
function list(){var L=seg==="s"?[]:cc()[seg].slice().sort(function(a,b){return a.no.localeCompare(b.no)}),d=draft();
 return '<h2>Card workshop</h2><p class="mute">'+(seg==="s"?'Make your own scenarios and maps. They are saved on this phone (and synced if you sign in) and can be played in Friendly games from <b>Log game</b>. Games on them are marked <b>Non-official content</b>.':'Make your own unit and tactics cards. They are saved on this phone (and synced if you sign in) and can be used in squads when you turn on <b>Allow custom cards</b>. Squads and games with them are marked <b>Non-official content</b> and can’t be used in the Challenger Cup.')+'</p>'
 +(d?'<div class="cw-draft"><span><b>Unsaved card:</b> '+esc(d.c.name||"Untitled")+'</span><span><button class="go" data-a="cwdraft">Continue</button> <button class="sm" data-a="cwdraftx">'+(arm2==="dx"?"Sure? Discard it":"Discard")+'</button></span></div>':'')
 +seg2([["u","Units ("+cc().u.length+")"],["t","Tactics ("+cc().t.length+")"],["s","Scenarios ("+cc().s.length+")"]],seg,"cwseg")
 +(seg==="s"?SM.section()+meter():cards(L))}
// the Units or Tactics part of the page
function cards(L){return '<p class="acts"><button class="go" data-a="cwnew" data-v="'+seg+'">'+UI.ic("plus")+(seg==="u"?" New unit card":" New tactics card")+'</button></p>'
 +(L.length?'<div class="cw-grid '+seg+'">'+L.map(function(c){return '<button class="cw-tile" data-a="cwopen" data-i="'+esc(c.id)+'">'+svg(c,seg)+'<span><b>'+esc(c.name||"Untitled")+'</b><span class="pill">'+esc(c.no)+'</span></span></button>'}).join("")+'</div>'
  +'<p class="acts"><button class="sm" data-a="cwzip">Export all as PNG (.zip)</button> <button class="sm" data-a="cwpdfall">Print all (PDF)</button></p>'
  :'<p class="empty">No custom '+(seg==="u"?"unit":"tactics")+' cards yet.</p>')
 +meter()}
function cardPage(c){var k=kOf(c),n=use(c,k);
 return '<p class="bk"><button class="sm" data-a="cwback">'+UI.ic("back")+' '+esc(fromLbl("cw","Card workshop"))+'</button></p><div class="vh"><h2>'+esc(c.name||"Untitled")+' <span class="pill">'+esc(c.no)+'</span></h2><button class="go" data-a="cwedit" data-i="'+esc(c.id)+'">'+UI.ic("edit")+' Edit</button></div>'
 +'<div class="cw-big '+k+'">'+svg(c,k)+'</div>'
 +'<p class="mute">'+(k==="u"?"Unit card":TYN[c.ty][0]+" tactics card")+' · '+esc(TPL[k][+c.tpl-1][1])+' template'+(n.q?' · in '+n.q+(n.q===1?" squad":" squads"):"")+(n.g?' · in '+n.g+(n.g===1?" game":" games"):"")+'</p>'
 +'<div class="acts"><button class="go" data-a="cwpng" data-i="'+esc(c.id)+'">Save as image</button><button class="sm" data-a="cwpdf" data-i="'+esc(c.id)+'">Print PDF</button><button class="sm" data-a="cwcopy" data-i="'+esc(c.id)+'">Copy</button>'
 +(c.pic&&PU[c.id]&&c.tpl!=="3"||c.pic&&PU[c.id]&&k==="u"?'<button class="sm" data-a="cwrefr" data-i="'+esc(c.id)+'">Re-frame picture</button>':'')
 +'<button class="sm" data-a="cwdel" data-i="'+esc(c.id)+'">'+(arm2==="d"+c.id?"Sure? Delete it":"Delete")+'</button></div>'
 +(arm2==="d"+c.id&&(n.q||n.g)?'<p class="cw-warn">'+WARN+'<span>This card is in '+[n.q?n.q+(n.q===1?" squad":" squads"):"",n.g?n.g+(n.g===1?" game":" games"):""].filter(Boolean).join(" and ")+'. They keep its name but show it as a deleted card.</span></p>':'')}
function use(c,k){var s=sOf(c,k),q=0,g=0;S.squads.forEach(function(x){if(x.u.indexOf(s)>=0||x.t.indexOf(s)>=0)q++});S.games.forEach(function(x){if(["red","blue"].some(function(cl){return x[cl].u.indexOf(s)>=0||x[cl].t.indexOf(s)>=0}))g++});return{q:q,g:g}}
// cloud copy size: everything is one document, and Firestore's limit for one document is 1 MiB
function size(){try{return new Blob([JSON.stringify(S)]).size}catch(e){return 0}}
function meter(){var n=size(),cs=0;try{cs=new Blob([JSON.stringify(cc())]).size}catch(e){}var p=Math.min(100,Math.round(n/DOC*100)),hi=p>=80;
 return '<h3>Storage</h3><div class="cw-meter'+(hi?" hi":"")+'"><div class="bt"><i style="width:'+Math.max(2,p)+'%"></i></div><p>Your data is <b>'+kb(n)+'</b> of the 1,024 KB cloud limit ('+p+'%). Your custom cards and scenarios use '+kb(cs)+'. Pictures stay on this phone and don’t count.</p>'
 +(hi?'<p class="cw-warn">'+WARN+'<span>Your data is close to the cloud sync limit. Download a backup file, then delete old games, cards or scenarios you no longer need.</span></p>':'')+'</div>'}
function kb(n){return(n<10240?(n/1024).toFixed(1):Math.round(n/1024))+" KB"}

// ---------- editor ----------
var USTEPS=["Basics","Stats & traits","Weapons","Abilities","Look"];
function start(k,c,isNew){E={k:k,c:JSON.parse(JSON.stringify(c)),step:0,isNew:!!isNew,pk:"",was:isNew?"":sOf(c,k)};keep();R();window.scrollTo(0,0)}
function inp(f,l,val,o){o=o||{};return '<label'+(o.cls?' class="'+o.cls+'"':'')+'>'+l+(o.ta?'<span class="cw-ta"><textarea data-f="'+f+'" rows="'+(o.rows||3)+'" placeholder="'+esc(o.ph||"")+'">'+esc(val)+'</textarea><button type="button" class="sm" data-a="cwsym" data-f="'+f+'">+ Symbol</button></span>':'<input data-f="'+f+'"'+(o.num?' inputmode="numeric" data-n="1" maxlength="3"':' maxlength="'+(o.max||60)+'"')+' value="'+esc(val)+'" placeholder="'+esc(o.ph||"")+'" autocomplete="off"'+(o.list?' list="'+o.list+'"':'')+'>')+'</label>'}
function editor(){var c=E.c,k=E.k,h='<div class="cw-ed"><div class="cw-pvw"><div class="cw-pv '+k+'" id="cwpv">'+svg(pvc(),k)+'</div></div>';
 h+='<div class="vh"><h2>'+(E.isNew?"New ":"Edit ")+(k==="u"?"unit card":"tactics card")+'</h2><span class="pill">'+esc(c.no||nextNo(k))+'</span></div>';
 if(k==="u"){h+='<ol class="cw-steps">'+USTEPS.map(function(s,i){return '<li><button type="button" data-a="cwstep" data-v="'+i+'" aria-current="'+(E.step===i)+'"><i>'+(i+1)+'</i>'+s+'</button></li>'}).join("")+'</ol><form id="cwf" class="cw-form" autocomplete="off">'+uStep()+'</form>'}
 else h+='<form id="cwf" class="cw-form" autocomplete="off">'+tForm()+'</form>';
 h+='<p class="cw-err" id="cwerr" role="alert"></p><div class="cw-foot">'+(k==="u"&&E.step>0?'<button type="button" class="sm" data-a="cwstep" data-v="'+(E.step-1)+'">Back</button>':'<button type="button" class="sm" data-a="cwcancel">'+(arm2==="cx"?"Sure? Lose changes":"Cancel")+'</button>')
  +(k==="u"&&E.step<4?'<button type="button" class="sm" data-a="cwstep" data-v="'+(E.step+1)+'">Next: '+USTEPS[E.step+1]+'</button>':'')+'<button type="button" class="go" data-a="cwsave">Save card</button></div></div>';
 return h+traitLists()}
function traitLists(){var sig={},sh={};Object.keys(UT).forEach(function(n){(UT[n]||[]).forEach(function(t,i){if(t==="Custom card")return;(i?sh:sig)[t]=1})});cc().u.forEach(function(c){if(c.sig)sig[c.sig]=1;(c.tr||[]).forEach(function(t){sh[t]=1})});
 return opts("cw-sig",Object.keys(sig).sort())+opts("cw-sh",Object.keys(sh).sort())}
function knownTraits(kind){var o={};Object.keys(UT).forEach(function(n){(UT[n]||[]).forEach(function(t,i){if(t==="Custom card")return;if(kind==="sig"?i===0:i>0)o[t]=1})});cc().u.forEach(function(c){if(kind==="sig"&&c.sig)o[c.sig]=1;if(kind==="shared")(c.tr||[]).forEach(function(t){o[t]=1})});return Object.keys(o).sort(function(a,b){return a.localeCompare(b)})}
function uStep(){var c=E.c,s=E.step;
 if(s===0)return '<fieldset><legend>Basics</legend>'+inp("name","Unit name",c.name,{ph:"For example: Zaku Vanguard"})+inp("model","Model number (optional)",c.model,{ph:"For example: MS-06V",max:40})+'</fieldset>';
 if(s===1)return '<fieldset><legend>Stats</legend><div class="cw-3">'+inp("hp","HP",c.hp,{num:1})+inp("vp","VP",c.vp,{num:1})+inp("tl","TL",c.tl,{num:1})+'</div></fieldset>'
  +'<fieldset><legend>Traits</legend>'+inp("sig","Signature trait (black box)",c.sig,{list:"cw-sig",max:40,ph:"For example: Vanguard Strike"})
  +'<p class="cw-lab">Shared traits (white boxes)</p><div class="cw-chips">'+(c.tr||[]).map(function(t,i){return '<span class="cw-chip">'+esc(t)+'<button type="button" data-a="cwtrx" data-v="'+i+'" aria-label="Remove '+esc(t)+'">×</button></span>'}).join("")+((c.tr||[]).length?"":'<span class="mute">None yet</span>')+'</div>'
  +((c.tr||[]).length<6?'<div class="cw-add"><input id="cwtr" list="cw-sh" maxlength="40" placeholder="Add a trait, for example Zeon or Mass Produced" autocomplete="off"><button type="button" class="sm" data-a="cwtra">Add</button></div>':'')
  +'<p class="mute">Mass Produced lets a squad hold more than one copy. Tactics cards that need a trait can only go in squads with a unit that has it.</p></fieldset>';
 if(s===2)return (c.w||[]).map(function(w,i){return wForm(w,"w."+i,"Weapon "+(i+1),true)}).join("")+((c.w||[]).length<2?'<p><button type="button" class="sm" data-a="cwadd" data-f="w">'+UI.ic("plus")+' Add a weapon</button></p>':'');
 if(s===3)return (c.a||[]).map(function(a,i){var f="a."+i;return '<fieldset><legend>Ability '+(i+1)+'</legend><button type="button" class="sm cw-rm" data-a="cwrm" data-f="'+f+'">Remove</button>'+inp(f+".n","Name",a.n,{ph:"For example: Shoulder Charge"})
  +'<p class="cw-lab">Type</p>'+seg2([["command","Command","ty-C"],["response","Response","ty-R"],["ongoing","Ongoing","ty-O"]],a.k,"cwset",f+".k")
  +'<p class="cw-lab">Energy cost</p>'+seg2([[0,"None"],[1,"1"],[2,"2"],[3,"3"]],a.en||0,"cwsetn",f+".en")
  +inp(f+".e","Ability text",a.e,{ta:1,rows:3,ph:"Use + Symbol for keywords like [Strength +1]"})+'</fieldset>'}).join("")+((c.a||[]).length<3?'<p><button type="button" class="sm" data-a="cwadd" data-f="a">'+UI.ic("plus")+' Add an ability</button></p>':'');
 return look()}
function wForm(w,f,leg,rm){var sp=w.rng==="SP";
 return '<fieldset><legend>'+leg+'</legend>'+(rm?'<button type="button" class="sm cw-rm" data-a="cwrm" data-f="'+f+'">Remove</button>':'')+inp(f+".n","Weapon name",w.n,{ph:"For example: Heat Saber"})
 +'<div class="cw-3">'+inp(f+".tl","Timeline",w.tl,{num:1})+(sp?'<label>Range<span class="cw-spv">SP</span></label>':inp(f+".rng","Range",w.rng,{num:1}))+inp(f+".str","Strength",w.str,{num:1})+'</div>'
 +'<label class="cw-chk"><input type="checkbox" data-a="cwsp" data-f="'+f+'"'+(sp?" checked":"")+'> Special range (SP): attack area shown in a box beside the text</label>'
 +(sp?hexPick(w,f):'')
 +(f.indexOf("w.")===0||E.k==="u"?inp(f+".e","Effect",w.e,{ta:1,rows:3,ph:"For example: [After Attack Roll] Push 1 the target."})+inp(f+".c","Critical (optional)",w.c,{ta:1,rows:2,ph:"For example: [Damage +2]."}):'')+'</fieldset>'}
// SP area picker: flat-top hexes around this unit (grey); tap hexes to mark targets (red)
function hexPick(w,f){var R=15,h=Math.sqrt(3)/2*R,on={},cells=[];(w.hx||[]).forEach(function(p){on[p[0]+","+p[1]]=1});
 for(var q=-4;q<=4;q++)for(var r=-8;r<=8;r++){if((q+r)%2)continue;var d=Math.abs(q)+Math.max(0,(Math.abs(r)-Math.abs(q))/2);if(d>4||d===0&&q===0&&r!==0)continue;cells.push([q,r])}
 var poly=function(cx,cy){var a=[];for(var i=0;i<6;i++){var g=Math.PI/3*i;a.push((cx+R*.94*Math.cos(g)).toFixed(1)+","+(cy+R*.94*Math.sin(g)).toFixed(1))}return a.join(" ")};
 var W=4*1.5*R+R+2,H=8*h+h+2;
 return '<div class="cw-hex"><p class="cw-lab">Attack area: tap hexes to mark targets <span class="mute">('+(w.hx||[]).length+' marked)</span></p><svg viewBox="'+(-W)+' '+(-H)+' '+(2*W)+' '+(2*H)+'" role="group" aria-label="Attack area picker">'
 +cells.map(function(p){var o=p[0]===0&&p[1]===0,k=p[0]+","+p[1];return '<polygon class="'+(o?"o":on[k]?"t":"")+'" points="'+poly(p[0]*1.5*R,p[1]*h)+'"'+(o?'':' data-hx="'+k+'" data-f="'+f+'" tabindex="0" role="button" aria-pressed="'+!!on[k]+'" aria-label="Hex '+k+'"')+'/>'}).join("")+'</svg>'
 +'<p class="cw-leg"><i class="o"></i>This unit <i class="t"></i>Target <button type="button" class="sm" data-a="cwhxc" data-f="'+f+'">Clear</button></p></div>'}
function tForm(){var c=E.c,rq=c.rq||"none",tl=rq==="none"?[]:knownTraits(rq),other=c.tr&&tl.indexOf(c.tr)<0;
 return '<fieldset><legend>Card</legend><p class="cw-lab">Type</p>'+seg2([["A","Attack","ty-A"],["C","Command","ty-C"],["R","Response","ty-R"]],c.ty,"cwset","ty")+inp("name","Card name",c.name,{ph:"For example: Breaching Charge"})
 +'<label>Trait required<select data-f="rq"><option value="none"'+(rq==="none"?" selected":"")+'>No trait required (no box)</option><option value="sig"'+(rq==="sig"?" selected":"")+'>Signature trait required (black box)</option><option value="shared"'+(rq==="shared"?" selected":"")+'>Shared trait required (white box)</option></select></label>'
 +(rq!=="none"?'<label>'+(rq==="sig"?"Signature trait":"Shared trait")+'<select data-f="trs"><option value="">Choose a trait</option>'+tl.map(function(t){return '<option'+(t===c.tr?" selected":"")+'>'+esc(t)+'</option>'}).join("")+'<option value="__o"'+(other||E.tro?" selected":"")+'>Other: type it</option></select></label>'
  +(other||E.tro?inp("tr","Trait name",c.tr,{max:40}):'')+'<p class="mute">Only squads with a unit that has this trait can use the card.</p>':'')+'</fieldset>'
 +'<fieldset><legend>Text</legend>'+(c.w?wForm(c.w,"w","Weapon line",false).replace('<fieldset><legend>Weapon line</legend>','<div class="cw-sub"><p class="cw-lab">Weapon line <button type="button" class="sm" data-a="cwtw">Remove</button></p>').replace(/<\/fieldset>$/,'</div>'):'<p><button type="button" class="sm" data-a="cwtw">'+UI.ic("plus")+' Add a weapon line</button> <span class="mute">For Attack cards that attack with their own stats.</span></p>')
 +inp("e","Card text",c.e,{ta:1,rows:4,ph:"Use + Symbol for keywords like [After Attack Roll]"})+inp("c","Critical (optional)",c.c,{ta:1,rows:2})+'</fieldset>'+look()}
function look(){var c=E.c,k=E.k,noPic=k==="t"&&c.tpl==="3";
 return '<fieldset><legend>Template</legend><div class="cw-tpls '+k+'">'+TPL[k].map(function(x){var c2=JSON.parse(JSON.stringify(c));c2.tpl=x[0];return '<button type="button" class="cw-tp" data-a="cwset" data-f="tpl" data-v="'+x[0]+'" aria-pressed="'+(c.tpl===x[0])+'">'+svg(c2,k)+'<span>'+x[1]+'</span></button>'}).join("")+'</div></fieldset>'
 +'<fieldset><legend>Picture</legend>'+(noPic?'<p class="mute">The Text card template has no picture. Pick another template to add one.</p>':
  '<p class="mute">Any picture up to 8 MB. It is shrunk to a small copy kept on this phone, and isn’t uploaded when you sync.</p>'
  +'<div class="cw-pics"><label class="filebtn sec">Upload<input type="file" accept="image/*" data-a="cwfile"></label><label class="filebtn sec">Camera<input type="file" accept="image/*" capture="environment" data-a="cwfile"></label><button type="button" class="sec" data-a="cwurl">Image URL</button></div>'
  +(E.url?'<div class="cw-add"><input id="cwurlv" type="url" inputmode="url" placeholder="https://…" autocomplete="off"><button type="button" class="sm" data-a="cwurlgo">Get picture</button></div><p class="mute">The picture is downloaded once and kept on this phone. Some sites don’t allow this: then save the picture and use Upload.</p>':'')
  +(c.pic&&PU[picKey(c)]?'<p class="acts"><button type="button" class="sm" data-a="cwadj">Adjust picture</button> <button type="button" class="sm" data-a="cwpicx">Remove picture</button></p>':'')
  +'<p class="mute" id="cwpst" role="status"></p>')+'</fieldset>'}
function pvc(){return E.c.no?E.c:Object.assign({},E.c,{no:nextNo(E.k)})}
function paintPv(){var p=$("#cwpv");if(!p||!E)return;p.innerHTML=svg(pvc(),E.k);fitIn(p)}
function check(){var c=E.c,p=[];if(!String(c.name||"").trim())p.push("Give the card a name.");
 if(E.k==="t"&&c.rq!=="none"&&!String(c.tr||"").trim())p.push("Choose the trait this card needs, or set Trait required to No trait required.");
 var dup=cc()[E.k].filter(function(x){return x.id!==c.id&&sOf(x,E.k).replace(/ [\[(]HB-[UT]\d+[\])]$/,"")===sOf(c,E.k).replace(/ [\[(]HB-[UT]\d+[\])]$/,"")});if(dup.length)p.push("You already have a custom card called "+cname(sOf(dup[0],E.k))+". Use a different name.");
 return p}
function saveE(){var p=check(),er=$("#cwerr");if(p.length){if(er)er.textContent=p.join(" ");if(E.k==="u"&&!String(E.c.name||"").trim()){E.step=0;R();var e2=$("#cwerr");if(e2)e2.textContent=p.join(" ")}return}
 var c=E.c,k=E.k,L=cc()[k],t=now();c.name=String(c.name).trim();if(k==="u"){c.model=String(c.model||"").trim();c.sig=String(c.sig||"").trim();c.w=(c.w||[]).filter(function(w){return w.n||w.e||w.tl||w.str||w.rng});c.a=(c.a||[]).filter(function(a){return a.n||a.e||a.k||a.en})}
 if(k==="t"&&c.rq==="none")c.tr="";if(!c.no)c.no=nextNo(k);c.m=t;
 var fin=function(){var nw=sOf(c,k);if(E.was)rename(E.was,nw);var i=L.map(function(x){return x.id}).indexOf(c.id);if(i>=0)L[i]=c;else L.push(c);
  reg();save();E=null;drop();view="card";cur=c.id;seg=k;go("cw","Card saved.")};
 if(E.pk&&E.pk!==c.id){var pk=E.pk;picGet(pk).then(function(b){return b?picPut(c.id,b).then(function(){return picDel(pk)}):null}).then(fin,fin)}
 else if(!c.pic){picDel(c.id);fin()}else fin()}
function cancelE(){if(E&&E.pk&&E.pk!==E.c.id)picDel(E.pk);var was=E&&!E.isNew&&E.c.id;E=null;drop();arm2="";if(was){view="card";cur=was}else view="list";go("cw")}

// ---------- symbol picker sheet ----------
function symOpen(f){var ta=document.querySelector('#cwf [data-f="'+f+'"]');SY={f:f,s:ta?ta.selectionStart:null,e:ta?ta.selectionEnd:null,pick:null,n:1,only:false};symPaint()}
function symFmt(){var x=SY.pick;if(!x)return"";if(!x[2])return "["+x[1]+"]";if(SY.only)return "["+x[1]+"]";return "["+x[1]+" "+(SY.n>0?"+":"")+SY.n+"]"}
function symPaint(){var d=$("#cwsy");if(!SY){if(d)d.remove();return}if(!d){d=document.createElement("div");d.id="cwsy";d.className="cw-sheet";d.setAttribute("role","dialog");d.setAttribute("aria-label","Add a symbol");document.body.appendChild(d)}
 var x=SY.pick;
 d.innerHTML='<div class="cw-shb"><div class="cw-shh"><b>Add a symbol</b><button class="sm" data-a="cwsyx">Close</button></div>'
 +SYM.map(function(g){return '<p class="cw-lab">'+g[0]+'</p><div class="cw-syg">'+g[1].map(function(s){return '<button type="button" class="cw-sy'+(x&&x[0]===s[0]?" on":"")+'" data-a="cwsyp" data-v="'+s[0]+'"><span class="cc cw-in">'+T("["+s[1]+(s[2]?" +1":"")+"]").replace(/ \+1<\/span>$/,"</span>")+'</span></button>'}).join("")+'</div>'}).join("")
 +(x&&x[2]?'<div class="cw-syn"><p class="cw-lab">'+esc(x[0])+' value</p><div class="cw-step"><button type="button" class="sm" data-a="cwsyn" data-v="-1" aria-label="Minus 1"'+(SY.only?" disabled":"")+'>'+UI.ic("minus")+'</button><b>'+(SY.only?"–":(SY.n>0?"+":"")+SY.n)+'</b><button type="button" class="sm" data-a="cwsyn" data-v="1" aria-label="Plus 1"'+(SY.only?" disabled":"")+'>'+UI.ic("plus")+'</button></div>'
  +'<label class="cw-chk"><input type="checkbox" data-a="cwsyo"'+(SY.only?" checked":"")+'> Symbol only (no number)</label></div>':'')
 +(x?'<div class="cw-syf"><span class="cc cw-syv">'+T(symFmt())+'</span><code>'+esc(symFmt())+'</code><button class="go" data-a="cwsyi">Insert</button></div>':'<p class="mute">Tap a symbol. Values and boosts take a number: any plus or minus amount.</p>')+'</div>'}
function symInsert(){var t=symFmt(),f=SY.f,cur=String(getP(E.c,f)||""),s=SY.s==null?cur.length:SY.s,e=SY.e==null?s:SY.e;
 var pre=cur.slice(0,s),post=cur.slice(e),sp1=pre&&!/\s$/.test(pre)?" ":"",sp2=post&&!/^[\s.,;:]/.test(post)?" ":"",nv=pre+sp1+t+sp2+post;setP(E.c,f,nv);keep();SY=null;symPaint();
 var ta=document.querySelector('#cwf [data-f="'+f+'"]');if(ta){ta.value=nv;var p=(pre+sp1+t).length;ta.focus();try{ta.setSelectionRange(p,p)}catch(er){}}paintPv()}

// ---------- adjust picture ----------
function adjOpen(c){c=c||E.c;var k=E?E.k:kOf(c),b=BOX[k+c.tpl]||BOX[k+"1"],key=picKey(c);if(!PU[key]||!c.pic)return;
 ADJ={c:c,W:b[0],H:b[1],p:JSON.parse(JSON.stringify(c.pic)),key:key,live:!E,pts:{}};adjPaint()}
function adjPaint(){var d=$("#cwadj");if(!ADJ){if(d)d.remove();document.body.classList.remove("pko");return}
 if(!d){d=document.createElement("div");d.id="cwadj";d.className="cw-adj";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Adjust picture");document.body.appendChild(d);document.body.classList.add("pko")}
 var p=ADJ.p,fz=fitZ(p,ADJ.W,ADJ.H),lo=Math.min(fz,1)*.6,z=p.z||1;
 d.innerHTML='<div class="pkh"><button class="ib" data-a="cwadjx" aria-label="Cancel">'+UI.ic("back")+'</button><div><b>Adjust picture</b><span>Drag to move. Pinch or use the slider to zoom.</span></div></div>'
 +'<div class="cw-adjc"><div class="cw-fr" id="cwfr" style="aspect-ratio:'+ADJ.W+'/'+ADJ.H+'"><img alt="" src="'+PU[ADJ.key]+'" draggable="false"></div><p class="mute cw-fl">The frame is the card’s picture space.</p>'
 +'<label class="cw-zoom">Zoom<input type="range" id="cwz" min="'+Math.log(lo).toFixed(3)+'" max="'+Math.log(4).toFixed(3)+'" step="0.001" value="'+Math.log(z).toFixed(3)+'"></label>'
 +'<div class="acts"><button class="sm" data-a="cwafit">Fit</button><button class="sm" data-a="cwafill">Fill</button><button class="sm" data-a="cwareset">Reset</button>'+(ADJ.live?'':'<label class="filebtn sm">Replace<input type="file" accept="image/*" data-a="cwfile"></label>')+'</div>'
 +'<div class="cw-adjpv '+(E?E.k:kOf(ADJ.c))+'" id="cwadjpv"></div></div>'
 +'<div class="pkf"><button class="sm" data-a="cwadjx">Cancel</button><button class="go" data-a="cwadjok">Use picture</button></div>';
 adjMove();bindFr()}
function adjMove(){var fr=$("#cwfr");if(!fr||!ADJ)return;var f=frame(ADJ.p,ADJ.W,ADJ.H),im=fr.querySelector("img");im.style.left=f.l+"%";im.style.top=f.t+"%";im.style.width=f.w+"%";
 var z=$("#cwz");if(z&&document.activeElement!==z)z.value=Math.log(ADJ.p.z||1).toFixed(3);
 var pv=$("#cwadjpv");if(pv){var c2=JSON.parse(JSON.stringify(ADJ.c));c2.pic=ADJ.p;pv.innerHTML=svg(c2,E?E.k:kOf(ADJ.c));fitIn(pv)}}
function bindFr(){var fr=$("#cwfr");if(!fr)return;var P2=ADJ.pts,st=null;
 var snap=function(){var ids=Object.keys(P2);if(!ids.length){st=null;return}var a=P2[ids[0]],b=ids[1]&&P2[ids[1]];st={x:b?(a.x+b.x)/2:a.x,y:b?(a.y+b.y)/2:a.y,d:b?Math.hypot(a.x-b.x,a.y-b.y):0,ox:ADJ.p.ox||0,oy:ADJ.p.oy||0,z:ADJ.p.z||1}};
 fr.addEventListener("pointerdown",function(e){fr.setPointerCapture(e.pointerId);P2[e.pointerId]={x:e.clientX,y:e.clientY};snap();e.preventDefault()});
 fr.addEventListener("pointermove",function(e){if(!P2[e.pointerId]||!st)return;P2[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(P2),a=P2[ids[0]],b=ids[1]&&P2[ids[1]],r=fr.getBoundingClientRect();
  var cx=b?(a.x+b.x)/2:a.x,cy=b?(a.y+b.y)/2:a.y;ADJ.p.ox=clamp(st.ox+(cx-st.x)/r.width,-3,3);ADJ.p.oy=clamp(st.oy+(cy-st.y)/r.height,-3,3);
  if(b&&st.d>10){var fz=fitZ(ADJ.p,ADJ.W,ADJ.H);ADJ.p.z=clamp(st.z*Math.hypot(a.x-b.x,a.y-b.y)/st.d,Math.min(fz,1)*.6,4)}adjMove()});
 var up=function(e){delete P2[e.pointerId];snap()};fr.addEventListener("pointerup",up);fr.addEventListener("pointercancel",up);
 fr.addEventListener("wheel",function(e){e.preventDefault();var fz=fitZ(ADJ.p,ADJ.W,ADJ.H);ADJ.p.z=clamp((ADJ.p.z||1)*Math.exp(-e.deltaY/400),Math.min(fz,1)*.6,4);adjMove()},{passive:false})}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function adjDone(ok){if(!ADJ)return;var A=ADJ;ADJ=null;adjPaint();if(!ok){if(E&&E.pich&&!A.live){}return}
 if(A.live){var c=byId(A.c.id);if(c){c.pic=A.p;c.m=now();save();R();say("Picture re-framed.")}return}
 E.c.pic=A.p;E.pich=0;keep();R()}

// ---------- export: PNG (300 dpi), all as .zip, PDF at real size ----------
var RES=null;
function res(){if(RES)return RES;var F=["barlow-400","barlow-600","barlow-700","barlow-condensed-700"],get=function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r})};
 RES=Promise.all([get("cards.css").then(function(r){return r.text()})].concat(F.map(function(f){return get("fonts/"+f+".woff2").then(function(r){return r.blob()}).then(b2d)}))).then(function(a){var css=a[0];F.forEach(function(f,i){css=css.split("url(fonts/"+f+".woff2)").join("url("+a[i+1]+")")});return css});
 RES.catch(function(){RES=null});return RES}
// the card drawn onto a canvas: card HTML (text already fitted) inside an SVG foreignObject
function raster(c,k,W,H,white){return Promise.all([res(),fontsReady(),picData(c)]).then(function(a){var css=a[0],pd=a[2],w=k==="u"?UPW:TPW,h=k==="u"?UPH:TPH;
 var host=document.createElement("div");host.style.cssText="position:fixed;left:-10000px;top:0;width:"+w+"px;height:"+h+"px;pointer-events:none";document.body.appendChild(host);
 var save0=PU[picKey(c)];if(pd)PU[picKey(c)]=pd;host.innerHTML=html(c,k,1);if(pd)PU[picKey(c)]=save0;fit(host.firstChild);
 var n=host.firstChild;host.remove();return paint(n,css,w,h,W,H,white)})}
// a card element drawn onto a canvas; css = cards.css with the fonts inside (res)
function paint(n,css,w,h,W,H,white){var x=new XMLSerializer().serializeToString(n);
 var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><foreignObject x="0" y="0" width="'+w+'" height="'+h+'"><div xmlns="http://www.w3.org/1999/xhtml" style="width:'+w+'px;height:'+h+'px"><style>'+css+'</style>'+x+'</div></foreignObject></svg>';
 return loadImg("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)).then(function(im){var cv=document.createElement("canvas");cv.width=W;cv.height=H;var g=cv.getContext("2d");if(white){g.fillStyle="#fff";g.fillRect(0,0,W,H)}
  // draw twice: some browsers paint web fonts inside an SVG image only on the second draw
  g.drawImage(im,0,0,W,H);if(white){g.fillRect(0,0,W,H)}else g.clearRect(0,0,W,H);g.drawImage(im,0,0,W,H);return cv})}
function picData(c){var k=picKey(c);if(!c.pic||!PU[k])return Promise.resolve(null);return picGet(k).then(function(b){return b?b2d(b):null}).catch(function(){return null})}
function pngSize(k){return k==="u"?[1039,744]:[744,1039]}
function fname(c){return(String(c.no+" "+(c.name||"card")).replace(/[^A-Za-z0-9 _-]+/g,"").trim().replace(/\s+/g,"-")||"card")}
function png(c){var k=kOf(c),z=pngSize(k);return raster(c,k,z[0],z[1],false).then(function(cv){return new Promise(function(ok,no){cv.toBlob(function(b){b?ok(b):no(new Error("This phone couldn’t make the picture."))},"image/png")})})}
// the card as a 300 dpi JPEG for the squad PDF; up = turn a (sideways) unit card upright to fit a playing card space
function jpeg(key,up){var c=byNo(key);if(!c)return Promise.resolve(null);var k=kOf(c),z=pngSize(k);return raster(c,k,z[0],z[1],true).then(function(cv){
 if(up&&k==="u"){var r=document.createElement("canvas");r.width=z[1];r.height=z[0];var g=r.getContext("2d");g.translate(0,z[0]);g.rotate(-Math.PI/2);g.drawImage(cv,0,0);cv=r}
 return cv.toDataURL("image/jpeg",.9)}).catch(function(){return null})}
// a plain zip (stored, not compressed: PNGs are already compressed)
var CRC=null;function crc(u){if(!CRC){CRC=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC[n]=c>>>0}}var x=0xFFFFFFFF;for(var i=0;i<u.length;i++)x=CRC[(x^u[i])&255]^(x>>>8);return(x^0xFFFFFFFF)>>>0}
function zip(files){var parts=[],cd=[],off=0,enc=new TextEncoder(),d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
 files.forEach(function(f){var nm=enc.encode(f.n),u=f.d,c=crc(u),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,u.length,true);h.setUint32(22,u.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
  parts.push(h.buffer,nm,u);var e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,tm,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,u.length,true);e.setUint32(24,u.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
  cd.push(e.buffer,nm);off+=30+nm.length+u.length});
 var cs=cd.reduce(function(s,x){return s+(x.byteLength)},0),end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
 return new Blob(parts.concat(cd,[end.buffer]),{type:"application/zip"})}
function zipAll(){var L=cc().u.concat(cc().t);if(!L.length)return;deliver(null,"","Making "+L.length+" pictures…");var files=[],i=0,names={};
 var next=function(){if(i>=L.length)return Promise.resolve();var c=L[i++];stat("Making picture "+i+" of "+L.length+"…");return png(c).then(function(b){return b.arrayBuffer()}).then(function(ab){var n=fname(c);while(names[n])n+="-2";names[n]=1;files.push({n:n+".png",d:new Uint8Array(ab)});return next()})};
 next().then(function(){deliver(zip(files),"custom-cards-"+today()+".zip")}).catch(function(e){stat((e&&e.message)||"The pictures couldn’t be made.")})}
function onePng(c){deliver(null,"","Making the picture…");png(c).then(function(b){deliver(b,fname(c)+".png")}).catch(function(e){stat((e&&e.message)||"The picture couldn’t be made. Try again.")})}
function jsp(){if(window.jspdf)return Promise.resolve(window.jspdf);return new Promise(function(ok,no){var s=document.createElement("script");s.src="lib/jspdf.umd.min.js";s.onload=function(){ok(window.jspdf)};s.onerror=function(){no(new Error("The PDF tool didn’t load. Open the app once with a connection so it can save it for offline use."))};document.head.appendChild(s)})}
// real size: units 88 x 63 mm (2 x 4 on A4), tactics 63 x 88 mm (3 x 3), with thin cut lines
function pdf(L,title){deliver(null,"","Making the PDF…");jsp().then(function(js){var d=new js.jsPDF({unit:"mm",format:"a4"}),first=true,i=0,all=L.slice().sort(function(a,b){return kOf(a)<kOf(b)?1:kOf(a)>kOf(b)?-1:a.no.localeCompare(b.no)}),slot=0,lastK="";
 d.setProperties({title:title,creator:"GA SQUADS"});
 var next=function(){if(i>=all.length)return Promise.resolve();var c=all[i++],k=kOf(c),z=pngSize(k);stat("Adding card "+i+" of "+all.length+"…");
  return raster(c,k,z[0],z[1],true).then(function(cv){var w=k==="u"?88:63,h=k==="u"?63:88,cols=k==="u"?2:3,rows=k==="u"?4:3,per=cols*rows;
   if(k!==lastK){slot=0;lastK=k;if(!first)d.addPage()}else if(slot>=per){slot=0;d.addPage()}first=false;
   var x0=(210-cols*w)/2,y0=(297-rows*h)/2,x=x0+(slot%cols)*w,y=y0+Math.floor(slot/cols)*h;d.addImage(cv.toDataURL("image/jpeg",.92),"JPEG",x,y,w,h);d.setDrawColor(190);d.setLineWidth(.15);d.rect(x,y,w,h);slot++;return next()})};
 return next().then(function(){d.setFontSize(7);d.setTextColor(120);var n=d.getNumberOfPages();for(var p=1;p<=n;p++){d.setPage(p);d.text("Custom cards (non-official) · print at 100% (actual size) · Gundam Assemble squads",105,292,{align:"center"})}
  deliver(d.output("blob"),String(title).replace(/[^A-Za-z0-9 _-]+/g,"").trim().replace(/\s+/g,"-")+".pdf")})}).catch(function(e){stat((e&&e.message)||"The PDF couldn’t be made.")})}
// hand a file over: share sheet, or save to the phone (through the app's export cache, see sw.js)
var OUT=null;
function deliver(b,f,wait){if(!b){OUT=null;dlg("Export",'<div class="gh"><strong>Export</strong><button class="sm" data-a="lbx">Close</button></div><p id="cwxs" role="status">'+esc(wait||"")+'</p><p class="acts" id="cwxg"></p>');return}
 OUT={b:b,f:f};var can=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([b],f,{type:b.type})]}));
 stash(OUT).then(function(){stat("Ready: "+f+" ("+kb(b.size)+")");var g=$("#cwxg");if(g)g.innerHTML=(can?'<button class="go" data-a="cwxsh">Share</button> ':'')+'<button class="'+(can?"sm":"go")+'" data-a="cwxsv">Save to phone</button>'+(b.type==="application/pdf"?' <button class="sm" data-a="cwxop">Open PDF</button>':"")})}
function stat(t){var e=$("#cwxs");if(e)e.textContent=t}
function stash(o){o.url="";if(!(window.caches&&navigator.serviceWorker&&navigator.serviceWorker.controller))return Promise.resolve();var url="export/"+encodeURIComponent(o.f);
 return caches.open("ga-export").then(function(c){return c.keys().then(function(k){return Promise.all(k.map(function(x){return c.delete(x)}))}).then(function(){return c.put(new Request(url),new Response(o.b,{headers:{"Content-Type":o.b.type,"Content-Length":String(o.b.size)}}))})}).then(function(){o.url=url}).catch(function(){})}
function shareOut(){if(!OUT)return;navigator.share({files:[new File([OUT.b],OUT.f,{type:OUT.b.type})],title:OUT.f}).catch(function(e){if(e&&e.name!=="AbortError")stat("Sharing didn’t work here. Use Save to phone.")})}
// open in the phone's PDF viewer, which has its own Download and Share buttons (see pdf.js)
function openOut(){if(!OUT)return;var u=OUT.url?OUT.url+"?view=1":URL.createObjectURL(OUT.b);if(!window.open(u,"_blank")&&OUT.url)location.href=u;stat("Opened "+OUT.f+".")}
function saveOut(){if(!OUT)return;if(OUT.url){var fr=document.createElement("iframe");fr.hidden=true;fr.src=OUT.url;document.body.appendChild(fr);setTimeout(function(){fr.remove()},60000);return stat("Saving "+OUT.f+" to Downloads.")}
 var a=document.createElement("a");a.href=URL.createObjectURL(OUT.b);a.download=OUT.f;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},60000);stat("Saved to Downloads: "+OUT.f)}

// ---------- used by the rest of the app ----------
// thumbnails in squads, pickers and History
function thumb(n,cls){var k=keyOf(n),c=k&&byNo(k);if(!c)return '<span class="'+cls+' noimg">'+esc(cname(n))+' (deleted custom card)</span>';return svg(c,kOf(c),cls)}
function viewer(k){var c=byNo(k);if(!c)return say("That custom card was deleted.");var kk=kOf(c);
 dlg(c.name||"Custom card",'<div class="gh"><strong>'+esc(c.name||"Untitled")+' <span class="pill">'+esc(c.no)+'</span></strong><button class="sm" data-a="lbx">Close</button></div><div class="cw-big '+kk+'">'+svg(c,kk)+'</div><p class="mute">Custom card · non-official content</p><p class="acts"><button class="sm" data-a="cwgo" data-i="'+esc(c.id)+'">Open in Card workshop</button></p>');fitIn($("#lb"))}
function badge(u,t){return has(u,t)?' <i class="ccb">Non-official content</i>':""}
function note(u,t){return has(u,t)?'<p class="ccnote">'+WARN+'<span><b>Non-official content:</b> this squad uses custom cards. Fine for Friendly games, never allowed in the Challenger Cup.</span></p>':""}
// a custom card in a squad or game dropdown: why it can't be picked here ("" = allowed)
function block(c,v){if(!isN(v))return"";var f=$(c==="sq"?"#sf":"#gf");if(!f)return"";
 if(c==="sq")return f.elements.sqcc&&f.elements.sqcc.value==="1"?"":"custom cards off";
 return f.elements.fmt&&f.elements.fmt.value==="cc"?"custom cards not allowed in the Challenger Cup":""}
function uniq(L){return L.filter(function(x,i){return L.indexOf(x)===i})}
function probs(c,us,ts){var L=uniq(us.concat(ts).filter(isN));if(!L.length)return[];var f=$(c==="sq"?"#sf":"#gf");
 if(c==="sq")return f&&f.elements.sqcc&&f.elements.sqcc.value==="1"?[]:["This squad has custom cards: turn on Allow custom cards, or swap "+L.map(cname).join(", ")+"."];
 return f&&f.elements.fmt&&f.elements.fmt.value==="cc"?["Custom cards can’t be used in Challenger Cup games: swap "+L.map(cname).join(", ")+"."]:[]}
function logWarn(c,us,ts){var e=$("#ccw-"+c);if(!e)return;var L=uniq(us.concat(ts).filter(isN));e.hidden=!L.length;
 e.innerHTML=L.length?WARN+'<span><b>This squad contains non-official content:</b> '+L.map(function(n){return esc(cname(n))}).join(", ")+(L.length>1?" are custom cards.":" is a custom card.")+' The game is marked Non-official, and left out of Stats unless you include those games.</span>':""}
function sqToggle(q){var on=!!(q&&(q.cc||has(q.u,q.t)));if(!cc().u.length&&!cc().t.length&&!on)return '<input type="hidden" name="sqcc" value="0">';
 return '<div class="cw-tog"><div><b>Allow custom cards</b><span>Cards from your Card workshop. A squad with them is marked Non-official content and can’t be used in the Challenger Cup.</span></div>'+swBtn(on,"sqcc","Allow custom cards")+'<input type="hidden" name="sqcc" value="'+(on?1:0)+'"></div>'}
function stOk(g){return stcc||!gHas(g)}
function stToggle(){if(!S.games.some(gHas))return"";return '<div class="cw-tog"><div><b>Include games with custom cards or scenarios</b><span>'+S.games.filter(gHas).length+' non-official games</span></div>'+swBtn(stcc,"stcc","Include games with custom cards or scenarios")+'</div>'}
function picsOut(){var o={};return Promise.all(cc().u.concat(cc().t).map(function(c){return picGet(c.id).then(function(b){return b?b2d(b).then(function(d){o[c.id]=d}):null}).catch(function(){})})).then(function(){return Object.keys(o).length?o:null})}
function picsIn(o){if(!o||typeof o!=="object")return Promise.resolve();return Promise.all(Object.keys(o).map(function(id){var d=o[id];if(typeof d!=="string"||!/^data:image\/(jpeg|png|webp);base64,/.test(d)||d.length>MAXOUT*3)return null;var b=d2b(d);return b?picPut(String(id).slice(0,40),b).catch(function(){}):null})).then(function(){if(tab==="cw")R()})}
function hasPics(){return Object.keys(PU).some(function(k){return byId(k)})}

// ---------- events ----------
document.addEventListener("click",function(e){var hx=e.target.closest&&e.target.closest("[data-hx]");
 if(hx&&E){var f=hx.dataset.f,w=getP(E.c,f),k=hx.dataset.hx.split(",").map(Number),L=w.hx||(w.hx=[]),j=-1;L.forEach(function(p,i){if(p[0]===k[0]&&p[1]===k[1])j=i});if(j>=0)L.splice(j,1);else L.push(k);keep();R();return}
 var b=e.target.closest("button");if(!b)return;var a=b.dataset.a,i=b.dataset.i;if(!a||a.indexOf("cw")&&a!=="sqcc"&&a!=="stcc")return;
 if(a==="sqcc"){var f0=$("#sf"),h=f0&&f0.elements.sqcc;if(!h)return;var on=h.value!=="1";h.value=on?"1":"0";b.classList.toggle("on",on);b.setAttribute("aria-checked",on);deck("sq");UI.paint();return}
 if(a==="stcc"){stcc=!stcc;try{localStorage.setItem("ga-stcc",stcc?"1":"0")}catch(er){}return R()}
 if(a==="cwseg"){seg=b.dataset.v;SM.home();return R()}
 if(a==="cwnew"){arm2="";return start(b.dataset.v,blank(b.dataset.v),true)}
 if(a==="cwdraft"){E=draft();arm2="";if(E&&E.pk)picGet(E.pk).then(function(x){if(x&&!PU[E.pk])PU[E.pk]=URL.createObjectURL(x);R()});return R()}
 if(a==="cwdraftx"){if(arm2!=="dx"){arm2="dx";return R()}var d=draft();if(d&&d.pk&&d.pk!==d.c.id)picDel(d.pk);else if(d&&d.isNew)picDel(d.c.id);drop();arm2="";return R()}
 if(a==="cwopen"||a==="cwgo"){if(a==="cwgo"&&tab!=="cw")FROM.cw=fromSnap();else delete FROM.cw;lbx();view="card";cur=i;arm2="";var c0=byId(i);if(c0)seg=kOf(c0);return go("cw")}
 if(a==="cwback"){view="list";arm2="";SM.home();if(fromBack("cw"))return;arm2="";return go("cw")}
 if(a==="cwedit"){var c1=byId(i);if(c1){arm2="";start(kOf(c1),c1,false)}return}
 if(a==="cwcopy"){var c2=byId(i);if(!c2)return;var k2=kOf(c2),n=JSON.parse(JSON.stringify(c2));n.id=newId();n.no=nextNo(k2);n.name=(c2.name+" (copy)").slice(0,60);n.m=now();cc()[k2].push(n);reg();save();
  picGet(c2.id).then(function(x){return x?picPut(n.id,x):null}).catch(function(){}).then(function(){cur=n.id;go("cw","Copied as "+n.no+".")});return}
 if(a==="cwdel"){var c3=byId(i);if(!c3)return;if(arm2!=="d"+i){arm2="d"+i;return R()}var k3=kOf(c3);cc()[k3]=cc()[k3].filter(function(x){return x.id!==i});S.del[i]=now();picDel(i);reg();save();arm2="";view="list";return go("cw","Card deleted.")}
 if(a==="cwrefr"){var c4=byId(i);if(c4)adjOpen(c4);return}
 if(a==="cwpng"){var c5=byId(i);if(c5)onePng(c5);return}
 if(a==="cwpdf"){var c6=byId(i);if(c6)pdf([c6],c6.no+" "+(c6.name||"card"));return}
 if(a==="cwzip")return zipAll();
 if(a==="cwpdfall"){var all=cc().u.concat(cc().t);if(all.length)pdf(all,"Custom cards");return}
 if(a==="cwxsh")return shareOut();
 if(a==="cwxsv")return saveOut();
 if(a==="cwxop")return openOut();
 if(a==="cwadjx")return adjDone(false);
 if(a==="cwadjok")return adjDone(true);
 if(ADJ){var fz=fitZ(ADJ.p,ADJ.W,ADJ.H);if(a==="cwafit"){ADJ.p.z=fz;ADJ.p.ox=0;ADJ.p.oy=0;return adjMove()}if(a==="cwafill"){ADJ.p.z=1;ADJ.p.ox=0;ADJ.p.oy=0;return adjMove()}if(a==="cwareset"){ADJ.p={a:ADJ.p.a,z:1,ox:0,oy:0};return adjMove()}}
 if(a==="cwsyx"){SY=null;return symPaint()}
 if(SY){if(a==="cwsyp"){SY.pick=null;SYM.forEach(function(g){g[1].forEach(function(s){if(s[0]===b.dataset.v)SY.pick=s})});if(SY.pick&&!SY.pick[2])return symInsert();return symPaint()}
  if(a==="cwsyn"){SY.n+= +b.dataset.v;if(SY.n===0)SY.n+= +b.dataset.v;return symPaint()}if(a==="cwsyi")return symInsert()}
 if(!E)return;var c=E.c;
 if(a==="cwsym")return symOpen(b.dataset.f);
 if(a==="cwstep"){E.step=+b.dataset.v;arm2="";keep();R();var ed=document.querySelector(".cw-steps");if(ed)ed.scrollIntoView({block:"nearest"});return}
 if(a==="cwset"){setP(c,b.dataset.f,b.dataset.v);keep();return R()}
 if(a==="cwsetn"){setP(c,b.dataset.f,+b.dataset.v);keep();return R()}
 if(a==="cwadd"){if(b.dataset.f==="w")c.w.push({n:"",tl:"",rng:"",str:"",e:"",c:""});else c.a.push({n:"",k:"",en:0,e:""});keep();return R()}
 if(a==="cwrm"){var pr=b.dataset.f.split(".");c[pr[0]].splice(+pr[1],1);keep();return R()}
 if(a==="cwtra"){var ti=$("#cwtr"),tv=ti&&ti.value.trim();if(tv&&c.tr.indexOf(tv)<0&&tv!==c.sig){c.tr.push(tv.slice(0,40));keep();R();var t2=$("#cwtr");if(t2)t2.focus()}return}
 if(a==="cwtrx"){c.tr.splice(+b.dataset.v,1);keep();return R()}
 if(a==="cwhxc"){var w=getP(c,b.dataset.f);if(w)w.hx=[];keep();return R()}
 if(a==="cwtw"){c.w=c.w?null:{n:"",tl:"",rng:"",str:""};keep();return R()}
 if(a==="cwurl"){E.url=!E.url;R();var u=$("#cwurlv");if(u)u.focus();return}
 if(a==="cwurlgo"){var uv=$("#cwurlv");return fromUrl(uv&&uv.value)}
 if(a==="cwadj")return adjOpen();
 if(a==="cwpicx"){if(E.pk&&E.pk!==c.id)picDel(E.pk);E.pk="";c.pic=null;keep();return R()}
 if(a==="cwsave")return saveE();
 if(a==="cwcancel"){if(arm2!=="cx"){arm2="cx";return R()}return cancelE()}
});
document.addEventListener("input",function(e){var t=e.target;if(t.id==="cwz"&&ADJ){ADJ.p.z=Math.exp(+t.value);return adjMove()}
 if(!E||!t.dataset||!t.dataset.f||!t.closest("#cwf")||t.type==="checkbox"||t.type==="file")return;var v0=t.value;if(t.dataset.n){var cl=v0.replace(/[^0-9]/g,"").slice(0,3);if(cl!==v0)t.value=cl;v0=cl}
 if(t.tagName==="SELECT")return;setP(E.c,t.dataset.f,v0);keep();paintPv()});
document.addEventListener("change",function(e){var t=e.target;
 if(t.dataset&&t.dataset.a==="cwfile"){var fl=t.files&&t.files[0];t.value="";if(ADJ&&fl){ADJ=null;adjPaint()}return intake(fl)}
 if(t.dataset&&t.dataset.a==="cwsp"&&E){var w=getP(E.c,t.dataset.f);if(w){w.rng=t.checked?"SP":"";if(!t.checked)w.hx=[]}keep();return R()}
 if(t.dataset&&t.dataset.a==="cwsyo"&&SY){SY.only=t.checked;return symPaint()}
 if(!E||!t.closest||!t.closest("#cwf")||t.tagName!=="SELECT")return;
 if(t.dataset.f==="rq"){E.c.rq=t.value;E.c.tr="";E.tro=false;keep();return R()}
 if(t.dataset.f==="trs"){if(t.value==="__o"){E.tro=true;E.c.tr=""}else{E.tro=false;E.c.tr=t.value}keep();return R()}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if(SY){SY=null;symPaint()}else if(ADJ)adjDone(false)}
 if(e.key==="Enter"&&e.target.id==="cwtr"){e.preventDefault();var b=document.querySelector('[data-a="cwtra"]');if(b)b.click()}
 if(e.key==="Enter"&&e.target.id==="cwurlv"){e.preventDefault();fromUrl(e.target.value)}
 if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.hx){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}
 if(e.key==="Enter"&&E&&e.target.tagName==="INPUT"&&e.target.closest("#cwf"))e.preventDefault()});
document.addEventListener("submit",function(e){if(e.target.id==="cwf")e.preventDefault()},true);
// the official card viewer can't show custom cards: open them in this viewer instead
if(window.CV&&CV.open){var cvo=CV.open;CV.open=function(k,L){if(isK(k))return viewer(k);return cvo(k,(L||[]).filter(function(x){return!isK(x)}))}}
loadPics().then(function(){if(Object.keys(PU).length&&["cw","sq","hist","log"].indexOf(window.tab)>=0)R()});
fontsReady().then(function(){fitIn(document)});

return{deliver:deliver,stat:stat,seg:function(k){seg=k},page:page,after:function(){SM.after();if(tab==="cw")fitIn($("#app"));else if(document.querySelector("#app .cc:not([data-fit])"))fitIn($("#app"));if(E&&tab==="cw"&&!$("#cwf"))E=null},
 fitIn:fitIn,reg:reg,us:us,ts:ts,isN:isN,isK:isK,has:has,gHas:gHas,thumb:thumb,viewer:viewer,badge:badge,note:note,block:block,probs:probs,logWarn:logWarn,sqToggle:sqToggle,
 stOk:stOk,stToggle:stToggle,clean:clean,fixNos:fixNos,jpeg:jpeg,icon:I,css:res,fontsReady:fontsReady,paint:paint,pic:picData,picsOut:picsOut,picsIn:picsIn,hasPics:hasPics,meter:meter,html:html,svg:svg,byNo:byNo,tx:T,
 leave:function(){if(SY){SY=null;symPaint()}if(ADJ){ADJ=null;adjPaint()}}};
})();
