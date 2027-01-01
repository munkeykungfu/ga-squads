// The model kit runner on a tactics card: a panel with the card type, the card's picture as kit parts, a stamped plate, and
// the head of the unit on a signature card (spare parts on the others). The layout varies from card to card by its number.
const {kit}=require('./runner.js'),{lines,reach,ext,parts}=require('./outline.js');
// runner colours, and sets of spare parts from PART in runner.js
const RUN={command:'#a3add8',response:'#e6bb8a',attack:'#dc9a9a',token:'#b7c0ca'},SETS=['cap joint vern fist plate','block ball toe cap vent','bracket plate cap joint vern','fist vent joint toe cap','vern cap block ball bracket'];
// g: {small: 1 for the small picture, type, tone: [colour, ink], art: the picture round 0,0, unit: the unit's head or null, headz: makes the head smaller, headtb: 1 to join the head at top and bottom only (its horns are in the way at the side), join: from JOIN in design.js (z there makes the picture smaller, y says how far down the side joins go, 0 to 1),
//     icon(x,y,w,h): what goes on the type panel, x0,y0,x1,y1: frame, plate}
module.exports=(k,g)=>{g.bad=m=>{if(process.env.TRY)console.log(k,small?'small':'',m);else throw Error(k+(small?' small: ':': ')+m)};const h=[...k].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7),L={run:RUN[g.type],bits:SETS[h%5]},{x0,y0,x1,y1,small,unit}=g,K=kit(L,g),{bar,cells,gate,bit,strip,R,f}=K;let main='';K.frame();
 // a drawing in the middle of a cell, as large as it can be
 const put=(svg,a,b,c,d,pad,max,z=1)=>{const base=lines(svg),e=ext(base),s=Math.min((c-a-pad)/(e[2]-e[0]),(d-b-pad)/(e[3]-e[1]),max)*z,x=(a+c)/2-s*(e[0]+e[2])/2,y=(b+d)/2-s*(e[1]+e[3])/2;main+=`<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})">${svg}</g>`;g.s=s;return base.map(l=>[x+l[0]*s,y+l[1]*s,x+l[2]*s,y+l[3]*s,l[4]])};
 const head=(a,b,c,d,sides)=>{const ls=put(unit,a,b,c,d,small?30:26,2,g.headz),e=ext(ls);for(const t of sides){const V=t==='t'||t==='b';gate(ls,t,{t:b,b:d,l:a,r:c}[t],V?(a+c)/2:(b+d)/2,(V?e[2]-e[0]:e[3]-e[1])*.36)}};
 // the card's picture: every part of it is joined to the runner at its outer edge. A stub goes straight from a side of the cell to the
 // part, away from the cell's corners, and never past or through another part or a flash
 const pic=(a,b,c,d)=>{const ls=put(g.art,a,b,c,d,small?48:40,1.5,g.join&&g.join.z),P=parts(ls,9*g.s),all=P.flatMap(p=>p.ls),C=[],used=[];
  P.forEach((p,n)=>{if(p.flash)return;const other=all.filter(l=>!p.ls.includes(l)),[X0,Y0,X1,Y1]=p.box;
   ['l','r','t','b'].forEach((t,ti)=>{const V=t==='t'||t==='b',u=t==='t'||t==='l'?1:-1,e={t:b,b:d,l:a,r:c}[t],lo=Math.max(V?X0:Y0,(V?a:b)+30),hi=Math.min(V?X1:Y1,(V?c:d)-30),at=(q,l)=>V?reach(l,q,e,0,u):reach(l,e,q,u,0);
    for(let q=lo+3;q<=hi-3;q+=2){const m=at(q,p.ls);if(m===Infinity||m<8)continue;if([-9,-4,0,4,9].some(k=>at(q+k,other)<m+4)||[-8,8].some(k=>at(q+k,p.ls)<m-16))continue;
     const un=Math.min(30,Math.abs(at(q-3,p.ls)-m))+Math.min(30,Math.abs(at(q+3,p.ls)-m)),mid=V?(X0+X1)/2:Y0+(Y1-Y0)*(g.join&&g.join.y||.5);C.push({n,t,q,m,e,V,u,s:V?[q,Math.min(e,e+u*m),q,Math.max(e,e+u*m)]:[Math.min(e,e+u*m),q,Math.max(e,e+u*m),q],c:m*.7+un*1.6+Math.abs(q-mid)*.35+(m<14?12:0)+(h>>ti*3&7)*3})}})});
  const ok=x=>!used.some(y=>x.s[0]<y.s[2]+24&&y.s[0]<x.s[2]+24&&x.s[1]<y.s[3]+24&&y.s[1]<x.s[3]+24),add=(l,w)=>{const x=l.filter(ok).sort((p,q)=>p.c+w(p)-q.c-w(q))[0];if(x)used.push(x);return x};
  const J=g.join&&(g.join.parts||g.join);
  if(J){if(J.length!==P.length)g.bad(`JOIN has ${J.length} parts, its picture ${P.length}`);
   J.forEach((w,n)=>{if(typeof w==='string')for(const t of w)add(C.filter(x=>x.n===n&&x.t===t&&!used.some(y=>y.n===n&&y.t===t&&Math.abs(y.q-x.q)<(x.V?P[n].box[2]-P[n].box[0]:P[n].box[3]-P[n].box[1])*.4)),()=>0)||g.bad(`part ${n} can't be joined from ${t}`)});
   J.forEach((w,n)=>{if(w>0)for(let i=0;i<w;i++)add(C.filter(x=>x.n===n&&!used.some(y=>y.n===n&&y.t===x.t)),x=>used.some(y=>y.n!==n&&y.t===x.t)?10:0)||g.bad(`part ${n} has only ${i} joins`)});
   for(const pair of g.join.link||[]){const [A,B]=pair.map(n=>P[n]),V=!g.join.flat&&Math.abs(A.box[1]-B.box[1])>Math.abs(A.box[0]-B.box[0]),[lo,hi]=V?[Math.max(A.box[0],B.box[0]),Math.min(A.box[2],B.box[2])]:[Math.max(A.box[1],B.box[1]),Math.min(A.box[3],B.box[3])],mid=(lo+hi)/2;let L=null;
    // from the edge of one part straight across the gap to the other, near the middle
    const cut=(p,q)=>p.ls.filter(l=>V?(l[0]-q)*(l[2]-q)<=0&&l[0]!==l[2]:(l[1]-q)*(l[3]-q)<=0&&l[1]!==l[3]).map(l=>V?l[1]+(l[3]-l[1])*(q-l[0])/(l[2]-l[0]):l[0]+(l[2]-l[0])*(q-l[1])/(l[3]-l[1]));
    const edge=Math.min(10,(hi-lo)*.3);for(let q=lo+edge;q<hi-edge;q+=2){const a=Math.max(...cut(A,q)),b=Math.min(...cut(B,q)),d=b-a;if(d<14)continue;const c=Math.abs(q-mid)*.3+Math.abs(d-30);if(!L||c<L[0])L=[c,q,a,b]}
    if(!L)g.bad('no gap for the link');else{
     // thick in the middle, with a thin gate at both ends like every other join
     const [,q,a,b]=L,n=Math.min(17,(b-a)*.36),line=(p,r,...o)=>K.piece(V?`M${f(q)} ${f(p)}V${f(r)}`:`M${f(p)} ${f(q)}H${f(r)}`,...o);line(a+n,b-n,9);line(a-2,a+n,3.4,1);line(b-n,b+2,3.4,1)}}}
  else{const N=P.map((p,n)=>n).filter(n=>!P[n].flash).sort((p,q)=>C.filter(x=>x.n===p).length-C.filter(x=>x.n===q).length);
  for(const n of N)if(!add(C.filter(x=>x.n===n),x=>used.some(y=>y.t===x.t)?15:0))g.bad('part '+n+' has no way to the runner');
  // two or three joins at least, from different sides
  for(let i=N.length;i<(N.length>1?N.length+1:2+h%2);i++)add(C.filter(x=>!used.some(y=>y.t===x.t&&(N.length<3||y.n===x.n))),x=>used.some(y=>y.t===x.t)?40:used.some(y=>y.V!==x.V)?0:N.length>1?0:-25)}
  for(const {q,m,e,V,u} of used)V?K.stub(q,e,q,e+u*m):K.stub(e,q,e+u*m,q)};
 const col=(a,b,c,d,n)=>{for(let i=0;i<n;i++){const p=b+(d-b)*i/n,q=b+(d-b)*(i+1)/n;if(i)bar(`M${a} ${f(p)}H${c}`);bit(a,p,c,q,['lb','lr','rt'][i%3])}};
 // the small picture's layouts: [panel width, panel height, the picture's cell]. The card gets one that shows its picture large
 const E=ext(lines(g.art)),B=y1-(unit?132:92),W=unit?['row','col','base']:['row','col','base','side'],box=(t=>{const w=t==='col'&&unit?140:118,v=t==='row'&&unit?126:104;return[w,v,{row:[x0,y0+v,x1,y1],col:[x0+w,y0,x1,y1],base:[x0+w,y0,x1,B],side:[x0+w,y0,x1-88,y1]}[t]]}),
  size=t=>{const [a,b,c,d]=box(t)[2];return Math.min((c-a-48)/(E[2]-E[0]),(d-b-48)/(E[3]-E[1]),1.5)},most=Math.max(...W.map(size)),good=W.filter(t=>size(t)>=most*.8),lay=small?good[h%good.length]:'';
 const tw=small?box(lay)[0]:g.type==='attack'?196:232,th=small?box(lay)[1]:70,tx=x0+tw,ty=y0+th;
 bar(`M${tx} ${y0}V${ty}H${x0}`,11);
 const top=`<path d="M${x0} ${ty}V${y0+R}Q${x0} ${y0} ${x0+R} ${y0}H${tx}V${ty}z" fill="${g.tone[0]}"/>`+g.icon(x0,y0,tw,th);
 if(small)pic(...box(lay)[2]);
 if(lay==='row'){bar(`M${tx} ${ty}H${x1}`,11);let a=tx;if(unit){a=tx+142;bar(`M${a} ${y0}V${ty}`);head(tx,y0,a,ty,'tb')}strip(a,y0,x1,ty,unit?2:3)}
 if(lay==='col'){bar(`M${tx} ${ty}V${y1}`,11);if(unit)head(x0,ty,tx,y1,'tb');else col(x0,ty,tx,y1,2)}
 if(lay==='side'){const c=x1-88;bar(`M${tx} ${ty}V${y1}M${c} ${y0}V${y1}`,11);col(x0,ty,tx,y1,2);col(c,y0,x1,y1,3)}
 if(lay==='base'){bar(`M${tx} ${ty}V${B}M${x0} ${B}H${x1}`,11);bit(x0,ty,tx,B,'rb');
  if(unit){const l=h%2,a=l?x0:x1-150,c=a+150;bar(`M${l?c:a} ${B}V${y1}`,11);head(a,B,c,y1,l?'tr':'tl');strip(l?c:x0,B,l?x1:a,y1,3)}else strip(x0,B,x1,y1,4)}
 if(!small){const N=96,right=unit?h%2:h%3,c=right?x1-(unit?170:N):x1;bar(`M${tx} ${ty}V${y1}`,11);
  if(unit&&!right)head(x0,ty,tx,y1,'lb');else strip(x0,ty,tx,y1,right?3:4);
  if(right){bar(`M${c} ${y0}V${y1}`,11);if(unit)head(c,y0,x1,y1,g.headtb?'tb':'tr');else col(c,y0,x1,y1,2)}pic(tx,y0,c,y1)}
 const {plate,o}=K.draw();return plate+top+o+main};
module.exports.RUN=RUN;
