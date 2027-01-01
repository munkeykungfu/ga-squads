// The model kit runner that holds a unit and its weapons. Every unit has its own layout in LAY.
// Everything is drawn from scratch: rounded frame, cross bars, a ring, stubs with a thin gate at the part, number tags and spare parts.
const {lines,reach,hits,ext}=require('./outline.js');
const INK='#16202e',SHINE='rgba(255,255,255,.55)';
// spare parts, about 40 x 40 round 0,0, moulded in one colour (c), the same as the runner
const PART={
 cap:c=>`<circle r="17" fill="${c}"/><circle r="10" fill="${c}"/><circle r="4" fill="${c}"/>`,
 joint:c=>`<path d="M-5 4H5V20H-5z" fill="${c}"/><circle cy="-5" r="13" fill="${c}"/><circle cy="-5" r="5" fill="#fff"/>`,
 fist:c=>`<path d="M-12-12H9l5 6V9l-6 6H-12z" fill="${c}"/><path d="M-12-5H4M-12 2H4M-12 9H4" fill="none"/><path d="M4-6h10v9H4z" fill="${c}"/>`,
 block:c=>`<path d="M-15-9l5-6h20l5 6V15h-30z" fill="${c}"/><path d="M-8-3H8V8H-8z" fill="${c}"/>`,
 vern:c=>`<path d="M-7-15H7l9 28h-32z" fill="${c}"/><path d="M-12 5h24l3 8h-30z" fill="${c}"/>`,
 fin:c=>`<path d="M0 14L-5 2-20-15-2-6 0-8 2-6 20-15 5 2z" fill="${c}"/>`,
 plate:c=>`<path d="M-16-14H8l8 9V14h-22l-10-9z" fill="${c}"/><path d="M-9-7H7M-9 0H7" fill="none"/>`,
 bracket:c=>`<path d="M-15-15h30V-3H5V4h10V15h-30V4h9V-3h-9z" fill="${c}"/>`,
 ball:c=>`<path d="M-4 2h8v17h-8z" fill="${c}"/><circle cy="-6" r="10" fill="${c}"/>`,
 vent:c=>`<path d="M-17-12H17V12H-17z" fill="${c}"/><path d="M-17-4H17M-17 4H17" fill="none"/>`,
 toe:c=>`<path d="M-17 13V3L-8-12H8L17 3V13z" fill="${c}"/><path d="M-17 6H17V13H-17z" fill="${c}"/>`,
 star:c=>`<path d="M0-19L4-4 15 0 4 4 0 19-4 4-15 0-4-4z" fill="${c}"/>`};
// left: how the weapons sit. two weapons: a = rows; b/c = spare part left/right of the lower one; d/e = right/left of the upper one; f/g = column of spares left/right
//       one weapon: p = spares below; q/r = column of spares right/left; s = spares above and below the right end
// top: spare parts beside a carrier's HP, snook: its corner cells on the small picture
// split: where the bar between the rows goes, 0 to 1. guns: gates per weapon, h = ends, v = from above and below, m = one end and below, w = end and above
// head: gates to the head, T B L R = middle of a side, t b l r = two on that side. nook: small corner cells tl tr bl br (put them where the head leaves room)
// ring: m = on the middle bar, b/t = half ring in the bottom/top of the frame + where, - = none.  run: runner colour. bits: spare parts
const LAY={
'DX01-U01':{left:'c',split:.52,guns:'hm',head:'BlR',nook:[],ring:'m',run:'#b9c0ca',bits:'fist cap block joint vern'},
'DX01-U02':{left:'a',split:.47,guns:'vh',head:'TLR',nook:[],ring:'b.30',run:'#cf8a7c',bits:'cap toe ball plate fist'},
'DX01-U03':{left:'e',split:.55,guns:'hv',head:'tB',nook:[],ring:'-',run:'#8c9fc4',bits:'vern cap bracket block joint'},
'DX01-U04':{left:'g',split:.5,guns:'hh',head:'LbT',nook:['tl'],ring:'b.72',run:'#a3c7bb',bits:'joint fist plate vent ball'},
'DX01-U05':{left:'q',split:.5,guns:'v',head:'lR',nook:['br','tl'],ring:'m',run:'#b4b9c2',bits:'cap ball joint bracket vern'},
'DX01-U06':{left:'ship',head:'LtRb',nook:['tr'],ring:'b.62',run:'#b7bdd3',bits:'cap fin vern block plate'},
'DX01-U07':{left:'b',split:.46,guns:'mh',head:'lrT',nook:[],ring:'-',run:'#a4b58c',bits:'ball toe joint cap fist'},
'DX01-U08':{left:'d',split:.52,guns:'hh',head:'LRb',nook:['tr'],ring:'m',run:'#b3a6cb',bits:'vern joint cap plate toe'},
'DX01-U09':{left:'f',split:.5,guns:'hm',head:'TB',nook:[],ring:'t.68',run:'#b2aec6',bits:'cap vern bracket fist cap'},
'DX01-U09A':{left:'r',split:.5,guns:'h',head:'TlR',nook:['br'],ring:'b.30',run:'#c5b3cf',bits:'vern cap ball joint vern'},
'DX01-U10':{left:'c',split:.5,guns:'hw',head:'Tlr',nook:[],ring:'b.55',run:'#a9b09a',bits:'cap block toe ball joint'},
'DX01-U11':{left:'s',split:.5,guns:'h',head:'TBR',nook:['bl'],ring:'m',run:'#c0b48a',bits:'joint cap fist vent bracket'},
'DX01-U12':{left:'ship',head:'tLRb',nook:['tl2','tr','bl','br'],snook:['tr2','bl2','br'],top:2,ring:'b.60',run:'#a0b195',bits:'vern toe cap ball plate'},
'EX01-U01':{left:'e',split:.5,guns:'vm',head:'LRB',nook:['bl','br'],ring:'m',run:'#cfd2da',bits:'fin fist plate joint star'},
'EX01-U02':{left:'q',split:.5,guns:'h',head:'tLb',nook:['tl'],ring:'b.40',run:'#d8b77c',bits:'toe cap joint fist ball'},
'EX01-U03':{left:'g',split:.45,guns:'mh',head:'lRB',nook:[],ring:'-',run:'#a3aec4',bits:'plate vern cap fin joint'},
'EX02-U01':{left:'b',split:.54,guns:'hv',head:'TrL',nook:[],ring:'m',run:'#aebfd9',bits:'fist joint plate star cap'},
'EX02-U02':{left:'a',split:.5,guns:'wm',head:'LRB',nook:[],ring:'t.80',run:'#9196ac',bits:'ball fin cap bracket vern'},
'EX02-U03':{left:'d',split:.48,guns:'hv',head:'TBR',nook:[],ring:'-',run:'#c4888d',bits:'fin joint fist block cap'},
'PA01-U01':{left:'f',split:.5,guns:'hh',head:'lrB',nook:[],ring:'m',run:'#c99089',bits:'star block vent fist cap'},
'PA01-U02':{left:'e',split:.52,guns:'mh',head:'TlR',nook:[],ring:'b.76',run:'#b8bec7',bits:'cap plate vern toe joint'},
'PA01-U03':{left:'d',split:.46,guns:'vh',head:'LRT',nook:[],ring:'t.60',run:'#a1a9b6',bits:'bracket cap toe vern block'},
'ST01-U01':{left:'a',split:.5,guns:'hh',head:'tbL',nook:['br'],ring:'m',run:'#a9b7d6',bits:'star vent fist block joint'},
'ST01-U02':{left:'g',split:.52,guns:'hv',head:'TLRb',nook:['br'],ring:'b.20',run:'#d6c48a',bits:'plate fin joint cap star'},
'ST01-U03':{left:'c',split:.5,guns:'vh',head:'LrB',nook:['bl'],ring:'-',run:'#bcb7ab',bits:'fist bracket cap ball fin'},
'ST01-U04':{left:'b',split:.52,guns:'hh',head:'lRB',nook:['tr'],ring:'t.58',run:'#d6a0a0',bits:'cap ball vern toe plate'},
'ST01-U05':{left:'f',split:.48,guns:'mh',head:'TBlr',nook:[],ring:'b.66',run:'#a98a9c',bits:'joint fin plate cap bracket'},
'EX03-U01':{left:'b',split:.5,guns:'hh',head:'TlR',nook:[],ring:'b.64',run:'#8fb3d1',bits:'joint vern cap plate toe'},
'EX03-U02':{left:'e',split:.5,guns:'hv',head:'TBR',nook:['tl'],ring:'m',run:'#9dbb92',bits:'cap bracket toe block vent'},
'EX03-U03':{left:'p',split:.5,guns:'h',head:'RBT',nook:['br'],ring:'t.66',run:'#b3bd86',bits:'vern fin cap ball joint'},
'EX04-U01':{left:'d',split:.5,guns:'hm',head:'BLR',nook:[],ring:'m',run:'#a8b6e2',bits:'fin star joint plate cap'},
'EX04-U02':{left:'a',split:.5,guns:'mh',head:'LRB',nook:[],ring:'b.34',run:'#8fa9b3',bits:'fin bracket fist joint vern'},
'EX04-U03':{left:'g',split:.48,guns:'hw',head:'TLrB',nook:[],ring:'-',run:'#d99c86',bits:'vent cap block fist plate'},
'ST01-U06':{left:'g',split:.5,guns:'vw',head:'LRT',nook:['br'],ring:'m',run:'#9fadd6',bits:'plate cap fist joint vern'}};
const PLAINLAY={left:'a',split:.5,guns:'hh',head:'TBLR',nook:[],ring:'m',run:'#b4bdc7',bits:'cap joint block fist vern'};

// g: {x0,y0,x1,y1 frame, top: where the weapons may start, mx: middle bar, small: 1 for the small picture, guns: how many,
//     headLines(x,y,w,h), gunLines(i,x,y,w): the outlines, for the gates to stop at
//     box(x,y,w,h): where the head's outline ends up, [x0,y0,x1,y1]}
// the pieces every runner is made of. L: {run, bits, ...}, g: {x0,y0,x1,y1,small,plate}
const kit=(L,g)=>{const {x0,y0,x1,y1,small}=g,P=[],tags=[],bits=[],names=L.bits.split(' ');let bn=0,tn=1;
 const bar=(d,w=9)=>P.push([d,w]),f=n=>+n.toFixed(1);
 // a stub from the runner to the edge of a part: thick, then a thin gate that only just touches the part's outline
 const stub=(ax,ay,bx,by,into=2)=>{const l=Math.hypot(bx-ax,by-ay)||1,u=(bx-ax)/l,v=(by-ay)/l,n=Math.min(9,l*.4);P.push([`M${f(ax)} ${f(ay)}L${f(bx-u*n)} ${f(by-v*n)}`,7]);P.push([`M${f(bx-u*n)} ${f(by-v*n)}L${f(bx+u*into)} ${f(by+v*into)}`,3.4,1])};
 // a gate from a bar to a drawing: d = the side the bar is on (t b l r), at = where along that bar. It may slide along the bar (up to far) to find a near, even edge, and never goes through the drawing.
 const cells=[],rings=[],shapes=[],gate=(ls,d,edge,at,far=0)=>{const V=d==='t'||d==='b',u=d==='t'||d==='l'?1:-1,from=o=>{let e=edge;for(const [a,b,c,q] of cells){const [p0,p1,s0,s1]=V?[a,c,b,q]:[b,q,a,c];if(o>p0-9&&o<p1+9&&(u>0?s0<=e+9&&s1>e:s1>=e-9&&s0<e))e=u>0?s1:s0}return e};let best=null;
  const Q=[at,...cells.flatMap(c=>V?[c[0],c[2]]:[c[1],c[3]]).filter(q=>Math.abs(q-at)<=far)];for(let o=2;o<=far;o+=2)Q.push(at-o,at+o);
  for(const q of Q){const o=Math.abs(q-at);const e=from(q),h=k=>V?reach(ls,q+k,e,0,u):reach(ls,e,q+k,u,0),m=h(0);if(m===Infinity)continue;
   const un=Math.min(40,Math.abs(h(-3)-m))+Math.min(40,Math.abs(h(3)-m)),edge0=cells.some(([a,b,c,q0])=>{const [p0,p1,s0,s1]=V?[a,c,b,q0]:[b,q0,a,c];return e!==edge&&Math.abs(e-(u>0?s1:s0))<1&&[p0,p1].some(p=>p!==x0&&p!==x1&&p!==y0&&p!==y1&&Math.abs(q-p)>.6&&Math.abs(q-p)<11)||e===edge&&(q>p0-9&&q<p1+9)&&(u>0?s0<=e+9&&s1>e:s1>=e-9&&s0<e)})?500:0,ring=edge0+(V&&rings.some(r=>Math.abs(r[0]-q)<34&&Math.abs(r[1]-e)<20)?500:0),c=m+o*.7+un*1.5+ring+(m<7?30:0);if(!best||c<best[0])best=[c,q,e,m]}
  if(!best||best[3]<2)return;const [,q,e,m]=best;V?stub(q,e,q,e+u*m):stub(e,q,e+u*m,q)};
 const tag=(x,y)=>tags.push([x,y,tn++]);
 // a spare part in a cell, held by stubs from the sides named in how
 const bit=(a,b,c,d,how='tb')=>{const cx=(a+c)/2,cy=(b+d)/2,s=Math.min((c-a-26)/40,(d-b-26)/40,1.25),r=17*s;if(s<.42)return;const n=names[bn++%names.length];
  const ls=lines(PART[n](L.run),cx,cy,s);shapes.push(ls);if(how.includes('t'))gate(ls,'t',b,cx,r*.5);if(how.includes('b'))gate(ls,'b',d,cx,r*.5);if(how.includes('l'))gate(ls,'l',a,cy,r*.5);if(how.includes('r'))gate(ls,'r',c,cy,r*.5);
  bits.push(`<g transform="translate(${f(cx)} ${f(cy)}) scale(${s.toFixed(2)})" stroke="${INK}" stroke-width="${(2.8/s).toFixed(2)}" stroke-linejoin="round">${PART[n](L.run)}</g>`)};
 const strip=(a,b,c,d,n)=>{for(let i=0;i<n;i++){const p=a+(c-a)*i/n,q=a+(c-a)*(i+1)/n;if(i)bar(`M${f(p)} ${b}V${d}`);bit(p,b,q,d,i%2?'tb':'lt')}};
 const R=26,frame=()=>bar(`M${x0+R} ${y0}H${x1-R}Q${x1} ${y0} ${x1} ${y0+R}V${y1-R}Q${x1} ${y1} ${x1-R} ${y1}H${x0+R}Q${x0} ${y1} ${x0} ${y1-R}V${y0+R}Q${x0} ${y0} ${x0+R} ${y0}z`,11);
 const draw=()=>{
 // draw: all outlines, then all fills, then all shines, so that the runners join up
 const pa=(d,w,c,cap='round')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="${cap}"/>`;
 let o=P.map(([d,w])=>pa(d,w+6,INK)).join('')+P.map(([d,w])=>pa(d,w,L.run)).join('')+P.filter(p=>p[1]>6).map(([d,w])=>pa(d,w*.24,SHINE)).join('');
 for(const [x,y,e] of rings){const r=small?17:15,d=e?`M${f(x-r)} ${f(y)}A${r} ${r} 0 0 ${e==='b'?1:0} ${f(x+r)} ${f(y)}`:`M${f(x-r)} ${f(y)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
  o+=e?`<path d="M${f(x-r)} ${f(y-9)}h${2*r}v18h${-2*r}z" fill="#fff"/>`:`<path d="${d}" fill="#fff"/>`;o+=pa(d,15,INK)+pa(d,9,L.run)+pa(d,2.2,SHINE)}
 const hit=(x,y)=>rings.some(r=>Math.hypot(r[0]-x,r[1]-y)<34);
 o+=tags.filter(t=>!hit(t[0],t[1])&&!shapes.some(l=>hits(l,[[t[0]-10,t[1]-9,t[0]+10,t[1]+9]],2))).map(([x,y,n])=>`<rect x="${f(x-9)}" y="${f(y-8)}" width="18" height="16" rx="3" fill="${L.run}" stroke="${INK}" stroke-width="2.2"/><text x="${f(x)}" y="${f(y+4.6)}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="13" fill="${INK}">${n}</text>`).join('');
 // the plate that hangs off the runner's bottom left, with the set number and designation stamped on it
 let plate='';if(g.plate){const {x,y,w,h,z,n,m}=g.plate,tx=(a,b,c,t)=>[[1.6,SHINE.replace('.55','.8')],[0,INK]].map(([o,q])=>`<text x="${f(a+o)}" y="${f(b+o)}" font-family="Barlow Condensed" font-weight="700" font-size="${c}" fill="${q}">${t}</text>`).join(''),by=y+h/2+z*.36+1.5;
  plate=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${L.run}" stroke="${INK}" stroke-width="3.4"/><path d="M${x+6} ${y+h-5}H${x+w-5}V${y+9}" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="3"/>`+tx(x+z*.3,by,z,n)+(m?tx(x+z*.3+n.length*z*.43+z*.28,by,f(z*.7),m):'')}
 return{plate,o:o+bits.join('')}};
 // an edge ring slides along the frame until it is clear of every bar, join and drawing (and of the plate, if it can)
 const settle=()=>{for(const q of rings)if(q[2]){const [x,y,e]=q,V=P.flatMap(([d])=>{let a=0,b=0;const o=[];for(const [,c,v] of d.matchAll(/([MLHV])([^A-Z]*)/gi)){const n=v.trim().split(/[ ,]+/).map(Number),p=a,t=b;if(c==='M'||c==='L')[a,b]=n;else if(c==='H')a=n[0];else if(c==='V')b=n[0];else continue;if(c!=='M'&&p===a&&t!==b)o.push([a,Math.min(b,t),Math.max(b,t)])}return o}),
   ok=X=>!V.some(([v,b,c])=>Math.abs(v-X)<34&&b<y+30&&c>y-30&&!(v===x0||v===x1))&&!shapes.some(l=>hits(l,[[X-23,y-24,X+23,y+24]],7)),pl=g.plate&&e==='b'?g.plate.x+g.plate.w+24:0;
   let best=null;for(let X=x0+60;X<=x1-60;X+=2)if(ok(X)){const c=Math.abs(X-x)+(X<pl?400:0);if(!best||c<best[0])best=[c,X]}
   if(best)q[0]=best[1];else{q.gone=1;if(process.env.TRY)console.log('no room for the ring',e,small?'small':'front',g.plate.n)}}for(let i=rings.length;i--;)if(rings[i].gone)rings.splice(i,1)};
 return{shapes,settle,bar,piece:(...a)=>P.push(a),stub,cells,rings,gate,tag,bit,strip,frame,draw,f,R}};
module.exports=(k,g)=>{const L=LAY[k]||PLAINLAY,ship=g.ship,{x0,y0,x1,y1,small}=g,guns=[],K=kit(L,g),{bar,stub,cells,rings,shapes,settle,gate,tag,bit,strip,f,R}=K;
 // a weapon in a cell
 const gun=(i,a,b,c,d,how)=>{const w=Math.min(c-a-40,(d-b-22)/80*240,small?300:240),cx=(a+c)/2,cy=(b+d)/2,h=w/3;guns[i]=[cx-w/2,cy-h/2,w];
  let ls=g.gunLines(i,...guns[i]);const E=ext(ls);if(Math.min(E[1]-b,d-E[3])<14){guns[i][1]+=(b+d)/2-(E[1]+E[3])/2;ls=g.gunLines(i,...guns[i])}
  shapes.push(ls);
  if(how!=='v'){gate(ls,'l',a,cy,h*.45);if(how==='h'||how==='w')gate(ls,'r',c,cy,h*.45)}
  if(how==='v'||how==='m')gate(ls,'b',d,cx+w*.18,w*.2);if(how==='v'||how==='w')gate(ls,'t',small&&b===g.top?y0:b,cx-w*.12,w*.2);tag(a+17,b+16)};
 let mx=g.mx;
 K.frame();
 // the red HP panel fills a cell of the runner in its top left corner
 let hp='';if(g.hp!=null){const t=String(g.hp),z=88,y=(y0+g.top)/2,w=t.length*z*.47+97,tx=(a,s,v)=>[[2,'rgba(0,0,0,.4)'],[0,'#fff']].map(([o,q])=>`<text x="${f(a+o)}" y="${f(y+s*.35+o)}" font-family="Barlow Condensed" font-weight="700" font-size="${s}" fill="${q}">${v}</text>`).join('');
  bar(`M${x0+w} ${y0}V${g.top}H${x0}`,11);cells.push([x0,y0,x0+w,g.top]);
  // a carrier has room for spare parts beside the HP
  if(ship&&L.top){const a=x0+w,c=a+76*L.top;bar(`M${a} ${g.top}H${c}V${y0}`);strip(a,y0,c,g.top,L.top);cells.push([a,y0,c,g.top])}hp=`<path d="M${x0} ${g.top}V${y0+R}Q${x0} ${y0} ${x0+R} ${y0}H${x0+w}V${g.top}z" fill="#c4161c"/>`+tx(x0+25,54,'HP')+tx(x0+81,z,t)}
 let hx0=mx,hy0=y0,hy1=y1,my=(y0+y1)/2;
 if(ship){hx0=x0;if(!small){const up=/B/.test(L.head)?1:0,H=96;if(up){hy0=y0+H;bar(`M${x0} ${hy0}H${x1}`,11);strip(x0,y0,x1,hy0,4)}else{hy1=y1-H;bar(`M${x0} ${hy1}H${x1}`,11);strip(x0,hy1,x1,y1,5)}}}
 else{bar(`M${mx} ${y0}V${y1}`,11);let a=x0,c=mx,b=g.top,d=y1;
  if(!small){const H=78;bar(`M${x0} ${y0+H}H${mx}`,9);strip(x0,y0,mx,y0+H,k.charCodeAt(6)%2?2:3);b=y0+H;
   // the tall picture has room above or below the head as well
   const S=92,n=2+k.charCodeAt(k.length-1)%3;if(/B|b/.test(L.head)){hy0=y0+S;bar(`M${mx} ${hy0}H${x1}`,9);strip(mx,y0,x1,hy0,n)}else{hy1=y1-S;bar(`M${mx} ${hy1}H${x1}`,9);strip(mx,hy1,x1,y1,n)}}
  const N=small?66:58,m=b+(d-b)*L.split;my=m;
  if(g.guns>1){const G=L.guns;
   if(L.left==='f'){bar(`M${x0+N} ${b}V${d}`);if(small)bar(`M${x0} ${b}H${x0+N}`);a=x0+N;bit(x0,b,a,m,'tr');bit(x0,m,a,d,'br')}
   if(L.left==='g'){bar(`M${mx-N} ${small?y0:b}V${d}`);c=mx-N;bit(c,small?y0:b,mx,m,'rt');bit(c,m,mx,d,'lb')}
   bar(`M${x0} ${m}H${mx}`,11);let a1=a,c1=c,a2=a,c2=c;
   if(L.left==='b'){a2=x0+N+8;bar(`M${a2} ${m}V${d}`);bit(x0,m,a2,d,'tb')}
   if(L.left==='c'){c2=mx-N-8;bar(`M${c2} ${m}V${d}`);bit(c2,m,mx,d,'tr')}
   if(L.left==='d'){c1=mx-N-8;bar(`M${c1} ${small?y0:b}V${m}`);bit(c1,small?y0:b,mx,m,'br')}
   if(L.left==='e'){a1=x0+N+8;bar(`M${a1} ${b}V${m}`);if(small)bar(`M${x0} ${b}H${a1}`);bit(x0,b,a1,m,'bl')}
   gun(0,a1,b,c1,m,G[0]);gun(1,a2,m,c2,d,G[1])}
  else{const Z=small?84:92;
   if(L.left==='p'||L.left==='s'){my=d-Z;bar(`M${x0} ${my}H${mx}`,11);strip(x0,my,mx,d,4);d=my}
   if(L.left==='q'){c=mx-N-14;my=b+(d-b)*.45;bar(`M${c} ${small?y0:b}V${d}`);bar(`M${c} ${my}H${mx}`);bit(c,small?y0:b,mx,my,'tl');bit(c,my,mx,d,'rb')}
   if(L.left==='r'){a=x0+N+14;my=b+(d-b)*.55;bar(`M${a} ${b}V${d}`);if(small)bar(`M${x0} ${b}H${a}`);bar(`M${x0} ${my}H${a}`);bit(x0,b,a,my,'tr');bit(x0,my,a,d,'lb')}
   gun(0,a,b,c,d,L.guns)}}
 // the head or ship, its gates, and small corner cells where it leaves room
 const hw=x1-hx0,hh=hy1-hy0;let bw,bh,cx,cy;
 const nook=small&&L.snook||L.nook;
 for(const n of nook){const q=small?62:56,w=n[2]?q*2.1:q+4,t=n[0]==='t',l=n[1]==='l',a=l?hx0:x1-w,c=l?hx0+w:x1,p=t?hy0:hy1-q,r=t?hy0+q:hy1;bar(l?`M${c} ${t?p:r}V${t?r:p}H${a}`:`M${a} ${t?p:r}V${t?r:p}H${c}`);if(n[2])strip(a,p,c,r,2);else bit(a,p,c,r,(t?'t':'b')+(l?'l':'r'));cells.push([a,p,c,r])}
 // smaller or to one side if it would touch a corner cell
 let at,ls;const GAP=13,clear=L.ring==='m'&&!ship?[...cells,[mx-23,my-23,mx+23,my+23]]:cells;
 fit:for(let q=1;q>.6;q-=.02){const w=(hw-(ship?44:30))*q,e=(hh-26)*q,sx=(hw-22-w)/2,sy=(hh-22-e)/2,T=[];for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)T.push([sx*i/4,sy*j/4]);T.sort((p,q)=>Math.hypot(...p)-Math.hypot(...q));
  for(const [u,v] of T){at=[(hx0+x1)/2+u,(hy0+hy1)/2+v,w,e];ls=g.headLines(...at);if(!hits(ls,clear,GAP))break fit}}
 if(hits(ls,clear,7))throw Error(k+': the drawing touches a corner cell or the ring of the runner');
 shapes.push(ls);
 [cx,cy,bw,bh]=(b=>[(b[0]+b[2])/2,(b[1]+b[3])/2,b[2]-b[0],b[3]-b[1]])(g.box(...at));
 for(const s of L.head){const two=s!==s.toUpperCase(),d=s.toLowerCase(),V=d==='t'||d==='b';for(const o of two?[-.24,.24]:[0])gate(ls,d,{t:hy0,b:hy1,l:hx0,r:x1}[d],V?cx+bw*o:cy+bh*o,(V?bw:bh)*(two?.18:ship?.4:.25))}
 // the head's number, in a corner of its cell that the drawing and its joins leave free
 {const c=[[x1-17,hy1-16,'br'],[x1-17,hy0+16,'tr'],[hx0+17,hy1-16,'bl'],[hx0+17,hy0+16,'tl']].find(([x,y,n])=>!nook.some(m=>m.startsWith(n))&&!cells.some(q=>x>q[0]-12&&x<q[2]+12&&y>q[1]-12&&y<q[3]+12)&&!hits(ls,[[x-10,y-9,x+10,y+9]],6));if(c)tag(c[0],c[1])}
 // rings
 if(L.ring==='m'&&!ship)rings.push([mx,my]);
 if(/^[bt]/.test(L.ring))rings.push([x0+(x1-x0)*L.ring.slice(1),L.ring[0]==='b'?y1:y0,L.ring[0]]);
 settle();
 const {plate,o}=K.draw();
 return{under:plate+hp+o,guns,head:at,run:L.run}};
module.exports.kit=kit;
// the unit's head in one cell of a frame, for the playing card and the squad card: joined on the sides its own runner uses
// g: {x0,y0,x1,y1, plate, ship, mx: where the head's cell starts, top and n: a row of n cells this high over a name cell, left of the head,
//     headLines(x,y,w,h), headBox(x,y,w,h)}
module.exports.one=(k,g)=>{const L=LAY[k]||PLAINLAY,K=kit(L,{small:1,...g}),{x0,y0,x1,y1,mx=x0}=g;K.frame();
 if(g.n){K.bar(`M${mx} ${y0}V${y1}`,11);K.bar(`M${x0} ${g.top}H${mx}`,11);for(let i=1;i<g.n;i++)K.bar(`M${x0+(mx-x0)*i/g.n} ${y0}V${g.top}`)}
 const at=[(mx+x1)/2,(y0+y1)/2,x1-mx-50,y1-y0-40],ls=g.headLines(...at),[a,b,c,d]=g.headBox(...at),w=c-a,h=d-b;K.shapes.push(ls);
 for(const s of g.ship?'tLRb':L.head){const two=s!==s.toUpperCase(),e=s.toLowerCase(),V=e==='t'||e==='b';for(const o of two?[-.24,.24]:[0])K.gate(ls,e,{t:y0,b:y1,l:mx,r:x1}[e],V?at[0]+w*o:at[1]+h*o,(V?w:h)*(two?.18:g.ship?.4:.25))}
 const {plate,o}=K.draw();return{under:plate,o,head:at}};
