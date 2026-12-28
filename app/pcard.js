// Official unit cards drawn by the app, so their text is always sharp: on a playing card (63 x 88 mm), or full size
// (148 x 105 mm, "wide": weapons left, abilities right) for the offline PDF: picture header, then every weapon and ability
// from carddata.js. Styles: .pcd in cards.css. Icons, fonts and the drawing step come from custom.js (CW).
var PCARD=(function(){
// [Keyword] tags: class, icon, 1 = a value (shown as just the icon when it has no number)
var KW={"before attack roll":["bar","bar"],"after attack roll":["aar","aar"],"after combat damage":["acd","acd"],
 range:["v","rng",1],damage:["v","dmg",1],timeline:["v","tl",1],accuracy:["v","acc",1],strength:["str","str",1],speed:["spd","spd",1],shield:["shd","shd"],
 slow:["st","slow"],disarm:["st","dis"],fracture:["st","frac"],fractures:["st","frac"],energy:["en","en",1],crit:["cr","crit"],critical:["cr","crit"]};
var KIND={command:["cmd","Command"],response:["rsp","Response"],ongoing:["ong","Ongoing"]};
var WMM=63,HMM=88,WW=148,WH=105,MM=96/25.4,DPI=300;
function I(n){return CW.icon(n)}
function tx(s){return esc(s||"").replace(/\[([^\]]+)\]/g,function(m,w){var p=w.trim().match(/^([A-Za-z][A-Za-z ]*?)\s*([+-]?\s*\d+)?$/),key=p&&p[1].toLowerCase().replace(/\s+/g," "),k=p&&KW[key],t=p&&!p[2]&&KIND[key];
 if(t)return '<span class="pkd k-'+t[0]+'">'+I(t[0])+t[1]+'</span>';
 if(!k)return '<span class="pk k-v">'+w+'</span>';var n=p[2]?p[2].replace(/\s/g,""):"";if(k[2]&&!n)return '<span class="pk k-'+k[0]+' k-io">'+I(k[1])+'</span>';
 return '<span class="pk k-'+k[0]+'">'+I(k[1])+(key==="crit"?"Critical":key.replace(/\b\w/g,function(c){return c.toUpperCase()}))+(n?" "+n:"")+'</span>'})}
// "Gundam Barbatos Lupus Rex ASW-G-08": the model number is the last word with a digit or dash
function split(n){var m=n.match(/^(.*\S)\s+(\S*[\d-]\S*)$/);return m?[m[1],m[2]]:[n,""]}
function hexes(hx){var R=5,h=Math.sqrt(3)/2*R,P=[[0,0]].concat(hx),X=P.map(function(p){return p[0]*1.5*R}),Y=P.map(function(p){return p[1]*h}),
  x0=Math.min.apply(0,X)-R-1,y0=Math.min.apply(0,Y)-h-1,w=Math.max.apply(0,X)+R+1-x0,ht=Math.max.apply(0,Y)+h+1-y0;
 return '<div class="phx"><svg viewBox="'+[x0,y0,w,ht].map(function(v){return v.toFixed(1)}).join(" ")+'">'+P.map(function(p,i){var a=[];for(var j=0;j<6;j++){var g=Math.PI/3*j;a.push((X[i]+R*.92*Math.cos(g)).toFixed(2)+","+(Y[i]+R*.92*Math.sin(g)).toFixed(2))}
  return '<polygon class="'+(i?"t":"o")+'" points="'+a.join(" ")+'"/>'}).join("")+'</svg></div>'}
function weapon(w){var s=w.s||[];
 return '<div><div class="pbh"><span class="pbn">'+esc(w.n)+'</span><span class="pst">'+["tl","rng","str"].map(function(i,j){return s[j]==null?"":'<span class="psb">'+I(i)+'<b>'+esc(s[j])+'</b></span>'}).join("")+'</span></div>'
  +'<div class="pbt"><div>'+(w.e?'<p>'+tx(w.e)+'</p>':"")+(w.c?'<p>'+tx("[Critical]")+' '+tx(w.c)+'</p>':"")+'</div>'+(w.hx?hexes(w.hx):"")+'</div></div>'}
function ability(a){var k=KIND[a.k]||["ong",a.k||""];
 return '<div><div class="pbh"><span class="pbn">'+esc(a.n)+'</span><span class="ptags"><span class="pkd k-'+k[0]+'">'+(KIND[a.k]?I(k[0]):"")+esc(k[1])+'</span>'+(a.cost?'<span class="pk k-en">'+I("en")+esc(a.cost)+'</span>':"")+'</span></div>'
  +'<div class="pbt"><div><p>'+tx(a.e)+'</p></div></div></div>'}
// art = picture as a data URL (for the canvas), hd = address of Bandai's sharp card image (for printing), cropped the same way
function html(k,art,hd,wide){var c=CD[k],n=split(c.name),st=[["HP",c.hp],["VP",c.vp],["TL",c.tl]].filter(function(x){return x[1]!=null});
 var W=(c.w||[]).map(weapon).join(""),A=(c.a||[]).map(ability).join("")+(c.tok?'<p class="ptok">Tokens: '+esc(c.tok.n)+' ×'+esc(c.tok.q)+'</p>':"");
 return '<div class="pcd'+(wide?" pwide":"")+'"><div class="phd"><div class="part"'+(art?' style="background-image:url('+art+')"':"")+'>'+(hd?'<img class="phi" alt="" src="'+esc(hd)+'">':"")+'</div><div class="pnums">'+st.map(function(x){return '<span class="phv"><small>'+x[0]+'</small>'+esc(x[1])+'</span>'}).join("")+'</div>'
  +'<div class="pnb"><div class="pmod">'+esc(n[1])+'</div><div class="pnm">'+esc(n[0])+'</div></div><div class="ptrs">'+(c.sig?'<span class="ptg psig"><i>'+esc(c.sig)+'</i></span>':"")+(c.tr||[]).map(function(t){return '<span class="ptg"><i>'+esc(t)+'</i></span>'}).join("")+'</div></div>'
  +'<div class="pbody"><div class="pfit">'+(wide?'<div class="pcol">'+W+'</div><div class="pcol">'+A+'</div>':W+A)+'</div></div><div class="pft"><span class="pno">'+esc(k)+'</span></div></div>'}
function load(src){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
// the picture part of the card image: no pale scan edge, and stops above the printed stats
function art(k){return load("img/"+k+".jpg").then(function(i){var c=document.createElement("canvas");c.width=822;c.height=357;var g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(i,3,3,274,119,0,0,822,357);return c.toDataURL("image/jpeg",.92)}).catch(function(){return ""})}
// text starts at 7.8 pt (11 pt full size) and shrinks until everything fits
function fit(el){var b=el.querySelector(".pbody"),f=el.querySelector(".pfit"),H=b.clientHeight-parseFloat(getComputedStyle(b).paddingTop)-2,s=el.classList.contains("pwide")?11:7.8;f.style.fontSize=s+"pt";
 while(f.scrollHeight>H&&s>4.6){s-=.1;f.style.fontSize=s.toFixed(2)+"pt"}return s}
// the card as a 300 dpi JPEG (data URL), or null: pdf.js then prints a box with the name
function jpeg(k,wide){var w=wide?WW:WMM,h=wide?WH:HMM;if(!window.CD||!CD[k])return Promise.resolve(null);
 return Promise.all([CW.css(),art(k),CW.fontsReady()]).then(function(a){var d=document.createElement("div");d.style.cssText="position:fixed;left:-10000px;top:0;pointer-events:none";d.innerHTML=html(k,a[1],"",wide);document.body.appendChild(d);
  var el=d.firstChild;fit(el);d.remove();return CW.paint(el,a[0],w*MM,h*MM,Math.round(w/25.4*DPI),Math.round(h/25.4*DPI),true)}).then(function(cv){return cv.toDataURL("image/jpeg",.92)}).catch(function(){return null})}
return{jpeg:jpeg,html:html,fit:fit,art:art}})();
