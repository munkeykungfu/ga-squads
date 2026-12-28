// Custom scenario boards (Card workshop > Scenarios): one map object draws the flat map, the PDF map and the 3D board.
// map = {nc,nr,look,lv:{"c,r":1|2},ter:{"c,r":"w"|"m"},tok:{"c,r":"Br"...}}: flat-top hexes, odd columns have one row fewer,
// row 0 (Red's side) at the top. Tokens: B Base/Carrier and G Garrison + r/b, O Objective, U Upgrade, E Energy, X Impassable Terrain,
// I Interaction Point. Objectives are numbered in the order they were placed.
// Saved and shared as pack(map) = {z:3|5,l:map type,g:ground,t:tokens}: one character a hex, column by column.
// Draws only: the editor, pages and storage are in scenmaker.js. Needs img/scn3d/tokens.jpg (CB.face) for the token pictures.
var CB=(function(){
var S3=Math.sqrt(3),LOOKS={
 sand:{n:"Desert",a:[168,118,58],b:[206,158,92],line:"rgba(255,226,160,.42)",l1:"#5b3a1c",l2:"#2c1c10",edge:"#e2b552"},
 grass:{n:"Grassland",a:[70,104,44],b:[118,146,72],line:"rgba(225,240,180,.34)",l1:"#245227",l2:"#123016",edge:"#b9d873"},
 space:{n:"Space",a:[10,14,32],b:[38,42,84],line:"rgba(130,170,220,.32)",l1:"#1d4a86",l2:"#1b2f9c",edge:"#6fb6f2"},
 city:{n:"Urban",a:[84,92,99],b:[120,128,134],line:"rgba(225,232,238,.36)",l1:"#3b434b",l2:"#1d2328",edge:"#d9a441"},
 rock:{n:"Badlands",a:[96,58,52],b:[142,92,82],line:"rgba(214,150,96,.42)",l1:"#4a2417",l2:"#23130f",edge:"#d9a441"},
 jungle:{n:"Jungle",a:[20,44,30],b:[46,82,48],line:"rgba(160,210,150,.28)",l1:"#5a4526",l2:"#302412",edge:"#d3b061"},
 snow:{n:"Snow",a:[186,200,212],b:[228,236,243],line:"rgba(80,110,140,.36)",l1:"#6d8296",l2:"#3c4d5e",edge:"#c98f1e"},
 moon:{n:"Lunar",a:[98,98,104],b:[158,157,160],line:"rgba(240,240,250,.32)",l1:"#4b4b55",l2:"#26262e",edge:"#e0c46a"},
 ink:{n:"Low ink",line:"#9aa3ad",l1:"#dfe3e7",l2:"#b4bbc3",edge:"#4c596a"}};
var FACE={Bb:0,Br:1,Gb:2,Gr:3,U:4,E:5,X:6,K:7,I:8};
var rows=function(m,c){return m.nr-(c&1)};
function cells(m){var o=[];for(var c=0;c<m.nc;c++)for(var r=0;r<rows(m,c);r++)o.push([c,r]);return o}
function geo(m,s){var R=s/S3,p=s*.42;return{s:s,R:R,p:p,w:p*2+R*2+(m.nc-1)*1.5*R,h:p*2+m.nr*s,at:function(c,r){return[p+R+c*1.5*R,p+s/2+r*s+(c&1?s/2:0)]}}}
function hex(x,cx,cy,R){x.beginPath();for(var i=0;i<6;i++)x.lineTo(cx+Math.cos(i*Math.PI/3)*R,cy+Math.sin(i*Math.PI/3)*R);x.closePath()}
function hit(m,s,X,Y){var g=geo(m,s),b=null,d=s*s*.36;cells(m).forEach(function(q){var a=g.at(q[0],q[1]),e=(a[0]-X)*(a[0]-X)+(a[1]-Y)*(a[1]-Y);if(e<d){d=e;b=q}});return b}
// 180 degree turn: the fair opposite of a hex
function flip(m,k){var q=k.split(",").map(Number);return q[0]+","+(rows(m,q[0])-1-q[1])}
function opp(m,k){var q=k.split(",").map(Number);return(m.nc-1-q[0])+","+(rows(m,q[0])-1-q[1])}
function rng(n){return function(){n=(n*1664525+1013904223)>>>0;return n/4294967296}}
var TEX={};
function tex(look){if(TEX[look])return TEX[look];var L=LOOKS[look],N=256,e=document.createElement("canvas");e.width=e.height=N;var x=e.getContext("2d"),im=x.createImageData(N,N),rd=rng(look.length*977+look.charCodeAt(0)),f=new Float32Array(N*N);
 [[4,.5],[8,.27],[20,.15],[64,.08]].forEach(function(o){var n=o[0],g=[];for(var i=0;i<n*n;i++)g.push(rd());for(var y=0;y<N;y++)for(var z=0;z<N;z++){var u=z/N*n,v=y/N*n,a=u|0,b=v|0,s=u-a,t=v-b;s=s*s*(3-2*s);t=t*t*(3-2*t);var G=function(i,j){return g[(j%n)*n+(i%n)]};f[y*N+z]+=o[1]*((G(a,b)*(1-s)+G(a+1,b)*s)*(1-t)+(G(a,b+1)*(1-s)+G(a+1,b+1)*s)*t)}});
 for(var i=0;i<N*N;i++){var k=Math.max(0,Math.min(1,(f[i]-.28)/.44)),q=(rd()-.5)*9;for(var j=0;j<3;j++)im.data[i*4+j]=L.a[j]+(L.b[j]-L.a[j])*k+q;im.data[i*4+3]=255}
 x.putImageData(im,0,0);return TEX[look]=e}
function ground(x,m,g){var L=LOOKS[m.look],rd=rng(7);if(m.look==="ink"){x.fillStyle="#fff";x.fillRect(0,0,g.w,g.h);return}
 x.imageSmoothingQuality="high";x.drawImage(tex(m.look),0,0,g.w,g.h);
 if(m.look==="space")for(var i=0;i<420;i++){x.fillStyle="rgba(255,255,255,"+(.25+rd()*.7)+")";var z=g.s*(.012+rd()*rd()*.04);x.beginPath();x.arc(rd()*g.w,rd()*g.h,z,0,7);x.fill()}
 if(m.look==="moon")for(i=0;i<34;i++){var cx=rd()*g.w,cy=rd()*g.h,cr=g.s*(.2+rd()*rd()*1.5);x.beginPath();x.arc(cx,cy,cr,0,7);x.fillStyle="rgba(50,50,58,.22)";x.fill();x.lineWidth=cr*.14;x.strokeStyle="rgba(235,235,240,.28)";x.beginPath();x.arc(cx,cy,cr,.4,3.4);x.stroke()}
 if(m.look==="jungle")for(i=0;i<260;i++){x.beginPath();x.arc(rd()*g.w,rd()*g.h,g.s*(.12+rd()*.3),0,7);x.fillStyle=rd()<.5?"rgba(12,30,18,.3)":"rgba(96,140,70,.16)";x.fill()}
 if(m.look==="grass")for(i=0;i<46;i++){x.beginPath();x.ellipse(rd()*g.w,rd()*g.h,g.s*(.4+rd()),g.s*(.25+rd()*.5),rd()*3,0,7);x.fillStyle=rd()<.6?"rgba(48,86,34,.22)":"rgba(170,150,90,.2)";x.fill()}
 if(m.look==="city"){x.strokeStyle="rgba(38,44,50,.5)";for(i=1;i<6;i++){x.lineWidth=g.s*(i%2?.5:.26);x.beginPath();x.moveTo(g.w*i/6,0);x.lineTo(g.w*i/6,g.h);x.moveTo(0,g.h*i/6);x.lineTo(g.w,g.h*i/6);x.stroke()}
  x.strokeStyle="rgba(240,240,220,.45)";x.lineWidth=g.s*.03;x.setLineDash([g.s*.25,g.s*.25]);for(i=1;i<6;i+=2){x.beginPath();x.moveTo(g.w*i/6,0);x.lineTo(g.w*i/6,g.h);x.moveTo(0,g.h*i/6);x.lineTo(g.w,g.h*i/6);x.stroke()}x.setLineDash([])}}
function numbered(m){var n=0,o={};Object.keys(m.tok).forEach(function(k){if(m.tok[k]==="O")o[k]=++n});return o}
function token(x,t,cx,cy,s,face,n,ink,turn){face=face||CB.face;var R=s/S3*.94;x.save();x.translate(cx,cy);
 if(ink)return inkTok(x,t,s,n);
 if(turn)x.rotate(Math.PI);
 if(t==="O"){hex(x,0,0,R);x.fillStyle="#c99a16";x.fill();hex(x,0,0,R*.86);x.fillStyle="#e9ebee";x.fill();x.fillStyle="#c17a12";x.beginPath();x.moveTo(-R*.4,-R*.4);x.quadraticCurveTo(0,-R*.56,R*.48,-R*.42);x.lineTo(R*.48,R*.3);x.quadraticCurveTo(0,R*.12,-R*.4,R*.34);x.fill();x.fillStyle="#6b4a12";x.fillRect(-R*.48,-R*.5,R*.08,R);
  if(turn)x.rotate(Math.PI);x.fillStyle="#fff";x.font="700 "+R*.8+'px "CC Barlow Condensed","Barlow Condensed",Impact,sans-serif';x.textAlign="center";x.textBaseline="middle";x.lineWidth=R*.2;x.lineJoin="round";x.strokeStyle="#6b4a12";x.strokeText(n,turn?-R*.04:R*.04,turn?R*.06:0);x.fillText(n,turn?-R*.04:R*.04,turn?R*.06:0);x.restore();return}
 var tri=t==="U"||t==="E";x.beginPath();if(tri){var q=R*.98;[-90,30,150].forEach(function(a){x.lineTo(Math.cos(a*Math.PI/180)*q,Math.sin(a*Math.PI/180)*q)});x.closePath()}else hex(x,0,0,R);
 x.save();x.clip();x.fillStyle="#8b95a1";x.fill();var W=tri?R*2*.98/.86:R*2/.82;if(face&&face.naturalWidth)x.drawImage(face,FACE[t]*190,0,190,190,-W/2,(tri?-W*.57:-W/2),W,W);x.restore();if(t[1]){hex(x,0,0,R*.95);x.strokeStyle=t[1]==='r'?'#d3202b':'#1467c0';x.lineWidth=s*.09;x.stroke()}x.restore()}
// low ink: shape and letter, so red and blue still differ on a black and white printer (red filled, blue outlined)
function inkTok(x,t,s,n){var R=s/S3*.8,k=t[0],red=t[1]==="r",lab=k==="O"?n:k==="X"?"":k==="U"?"?":k,f=red||k==="X";x.lineWidth=s*.05;x.strokeStyle="#16202e";
 x.beginPath();if(k==="U"||k==="E"){[-90,30,150].forEach(function(a){x.lineTo(Math.cos(a*Math.PI/180)*R*1.1,Math.sin(a*Math.PI/180)*R*1.1)});x.closePath()}else if(k==="O")x.arc(0,0,R*.86,0,7);else hex(x,0,0,R);
 x.fillStyle=f?"#16202e":"#fff";x.fill();x.stroke();if(k==="X"){x.strokeStyle="#fff";x.lineWidth=s*.09;x.beginPath();x.moveTo(-R*.4,-R*.4);x.lineTo(R*.4,R*.4);x.moveTo(R*.4,-R*.4);x.lineTo(-R*.4,R*.4);x.stroke()}
 x.fillStyle=f?"#fff":"#16202e";x.font="700 "+s*(k==="U"||k==="E"?.36:.44)+'px "CC Barlow Condensed","Barlow Condensed",Impact,sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(lab,0,(k==="U"||k==="E")?s*.09:s*.02);x.restore()}
// o: s hex height in px, face tokens picture, bare no tokens or triangles (3D art), sel [c,r], ghost
function draw(cv,m,o){o.face=o.face||face;var g=geo(m,o.s),L=LOOKS[m.look],ink=m.look==="ink",x=cv.getContext("2d"),C=cells(m),num=numbered(m);cv.width=Math.round(g.w);cv.height=Math.round(g.h);ground(x,m,g);
 C.forEach(function(q){var k=q+"",a=g.at(q[0],q[1]),l=m.lv[k]||0,t=m.ter[k];
  if(t==="w"){hex(x,a[0],a[1],g.R);x.fillStyle=ink?"#fff":"rgba(38,120,190,.72)";x.fill();x.strokeStyle=ink?"#6b7785":"rgba(200,235,255,.55)";x.lineWidth=g.s*.04;for(var i=-1;i<2;i++){x.beginPath();x.moveTo(a[0]-g.s*.24,a[1]+i*g.s*.2);x.quadraticCurveTo(a[0]-g.s*.12,a[1]+i*g.s*.2-g.s*.09,a[0],a[1]+i*g.s*.2);x.quadraticCurveTo(a[0]+g.s*.12,a[1]+i*g.s*.2+g.s*.09,a[0]+g.s*.24,a[1]+i*g.s*.2);x.stroke()}}
  if(t==="m"){hex(x,a[0],a[1],g.R);x.fillStyle=ink?"#fff":"rgba(26,130,130,.62)";x.fill();if(!ink){hex(x,a[0],a[1],g.R*.9);x.strokeStyle="rgba(90,230,200,.7)";x.lineWidth=g.s*.03;x.stroke()}x.fillStyle=ink?"#6b7785":"rgba(190,255,215,.75)";for(i=0;i<7;i++){var z=i*2.4;x.beginPath();x.arc(a[0]+Math.cos(z)*g.s*.07*(i*.7+.4),a[1]+Math.sin(z)*g.s*.07*(i*.7+.4),g.s*.035,0,7);x.fill()}}
  hex(x,a[0],a[1],g.R*.94);x.strokeStyle=L.line;x.lineWidth=g.s*(ink?.025:.035);x.stroke()});
 C.forEach(function(q){var l=m.lv[q+""]||0,a=g.at(q[0],q[1]);if(!l)return;hex(x,a[0],a[1],g.R*.985);x.fillStyle=l>1?L.l2:L.l1;x.globalAlpha=ink?1:.93;x.fill();x.globalAlpha=1;hex(x,a[0],a[1],g.R*.9);x.strokeStyle=L.edge;x.lineWidth=g.s*(l>1?.055:.035);x.stroke()});
 if(o.bare)return g;
 x.strokeStyle=ink?"#16202e":"#fff";x.lineWidth=g.s*.05;edge(x,m,g);
 C.forEach(function(q){var k=q+"",a=g.at(q[0],q[1]),l=m.lv[k]||0,t=m.tok[k],up=t?-g.s*.36:-g.s*.02;
  if(t)token(x,t,a[0],a[1],g.s,o.face,num[k],ink,!ink&&(t[1]==="r"||!t[1]&&q[1]<m.nr/2));
  if(l&&!o.nolv)for(var i=0;i<l;i++){var X=a[0]+(i-(l-1)/2)*g.s*.24,Y=a[1]+up,z=g.s*.1;x.beginPath();x.moveTo(X,Y-z);x.lineTo(X+z,Y+z*.8);x.lineTo(X-z,Y+z*.8);x.closePath();x.fillStyle=ink?"#16202e":"#fff";x.strokeStyle=ink?"#fff":"rgba(0,0,0,.6)";x.lineWidth=g.s*.025;x.fill();x.stroke()}});
 (o.sel||[]).forEach(function(q){var a=g.at(q[0],q[1]);hex(x,a[0],a[1],g.R*.95);x.strokeStyle="#ffd23f";x.lineWidth=g.s*.12;x.stroke();x.strokeStyle="#16202e";x.lineWidth=g.s*.03;x.stroke()});
 return g}
// white line round the outside of the board
function edge(x,m,g){var has={};cells(m).forEach(function(q){has[q]=1});x.beginPath();cells(m).forEach(function(q){var c=q[0],r=q[1],o=c&1,a=g.at(c,r),n=[[c+1,r+(o?1:0)],[c,r+1],[c-1,r+(o?1:0)],[c-1,r-(o?0:1)],[c,r-1],[c+1,r-(o?0:1)]];
 n.forEach(function(z,i){if(has[z])return;var A=i*Math.PI/3,B=A+Math.PI/3;x.moveTo(a[0]+Math.cos(A)*g.R,a[1]+Math.sin(A)*g.R);x.lineTo(a[0]+Math.cos(B)*g.R,a[1]+Math.sin(B)*g.R)})});x.stroke()}
// the same map in the shape the app's 3D board already reads
function to3d(m,cv){var s=72,g=draw(cv,m,{s:s,bare:1}),tok={};Object.keys(m.tok).forEach(function(k){(tok[m.tok[k]]=tok[m.tok[k]]||[]).push(k)});for(var t in tok)tok[t]=tok[t].join(" ");
 return{w:cv.width,h:cv.height,s:s,nc:m.nc,nr:m.nr,tok:tok,hex:cells(m).map(function(q){var a=g.at(q[0],q[1]);return[q[0],q[1],m.lv[q+""]||0,+a[0].toFixed(1),+a[1].toFixed(1),m.ter[q+""]||"",0]})}}
function count(m){var n={};for(var k in m.tok)n[m.tok[k]]=(n[m.tok[k]]||0)+1;return n}
// ---------- saved form ----------
var TC={r:"Br",b:"Bb",R:"Gr",B:"Gb",U:"U",E:"E",X:"X",I:"I"},CT2={};Object.keys(TC).forEach(function(k){CT2[TC[k]]=k});
function blank(z,look){var f=z===5;return{nc:f?19:15,nr:f?18:14,look:look||"rock",lv:{},ter:{},tok:{}}}
function pack(m){var n=numbered(m),g="",t="";cells(m).forEach(function(q){var k=q+"",v=m.tok[k];g+=m.ter[k]||m.lv[k]||0;t+=v==="O"?n[k]:CT2[v]||"."});return{z:m.nc>15?5:3,l:m.look,g:g,t:t}}
// anything that isn't a known character is an empty hex, so a damaged or hand-made map can't break the page
function unpack(p){p=p&&typeof p==="object"?p:{};var m=blank(p.z===5?5:3,LOOKS[p.l]&&p.l!=="ink"?p.l:"rock"),g=String(p.g||""),t=String(p.t||""),o=[];
 cells(m).forEach(function(q,i){var k=q+"",a=g.charAt(i),b=t.charAt(i);if(a==="1"||a==="2")m.lv[k]=+a;else if(a==="w"||a==="m")m.ter[k]=a;if(/[1-9]/.test(b))o.push([+b,k]);else if(Object.prototype.hasOwnProperty.call(TC,b))m.tok[k]=TC[b]});
 o.sort(function(x,y){return x[0]-y[0]}).forEach(function(x){m.tok[x[1]]="O"});return m}
// the token pictures: one strip of 190 px faces, loaded once
var face=new Image(),ready=new Promise(function(ok){face.onload=function(){ok(true)};face.onerror=function(){ok(false)}});face.src="img/scn3d/tokens.jpg";
return{face:face,ready:ready,blank:blank,pack:pack,unpack:unpack,LOOKS:LOOKS,draw:draw,hit:hit,opp:opp,flip:flip,cells:cells,geo:geo,to3d:to3d,count:count,token:token,numbered:numbered}})();
