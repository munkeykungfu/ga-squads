// The outline of a drawing as straight pieces, so that a runner can stop exactly at its edge.
// Reads the svg used in this folder: g (translate, scale), path, rect and circle.
const flat=d=>{const out=[],t=d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)/g)||[];let i=0,c='',x=0,y=0,sx=0,sy=0,px=0,py=0;const n=()=>+t[i++],to=(a,b)=>{out.push([x,y,a,b]);x=a;y=b};
 const curve=(a,b,c1,d1,e,f)=>{const X=x,Y=y;for(let k=1;k<=12;k++){const s=k/12,r=1-s;to(r*r*r*X+3*r*r*s*a+3*r*s*s*c1+s*s*s*e,r*r*r*Y+3*r*r*s*b+3*r*s*s*d1+s*s*s*f)}};
 while(i<t.length){if(/[a-zA-Z]/.test(t[i]))c=t[i++];const l=c.toLowerCase(),r=c===l,ox=r?x:0,oy=r?y:0;
  if(l==='z'){to(sx,sy);continue}
  if(l==='m'){x=ox+n();y=oy+n();sx=x;sy=y;c=r?'l':'L'}
  else if(l==='l'){const a=ox+n();to(a,oy+n())}
  else if(l==='h')to(ox+n(),y);else if(l==='v')to(x,oy+n());
  else if(l==='q'){const a=ox+n(),b=oy+n(),e=ox+n(),f=oy+n();curve(x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,f+(b-f)*2/3,e,f)}
  else if(l==='c'||l==='s'){const s=l==='s',a=s?2*x-px:ox+n(),b=s?2*y-py:oy+n(),e=ox+n(),f=oy+n(),g=ox+n(),h=oy+n();curve(a,b,e,f,g,h);px=e;py=f}
  else if(l==='a'){// only round arcs, turned into points
   const R=n();n();n();const big=n(),sw=n(),a=ox+n(),b=oy+n(),X=x,Y=y,q=Math.hypot(a-X,b-Y)/2||1e-9,m=Math.sqrt(Math.max(0,R*R-q*q))*(big===sw?-1:1),ux=(a-X)/2/q,uy=(b-Y)/2/q,cx=(X+a)/2-uy*m,cy=(Y+b)/2+ux*m,rr=Math.max(R,q);
   let A=Math.atan2(Y-cy,X-cx),B=Math.atan2(b-cy,a-cx);if(sw&&B<=A)B+=2*Math.PI;if(!sw&&B>=A)B-=2*Math.PI;for(let k=1;k<=16;k++){const w=A+(B-A)*k/16;to(cx+rr*Math.cos(w),cy+rr*Math.sin(w))}}
  else throw Error('outline: path command '+c)}
 return out};
// pieces of an svg, moved to x, y and scaled by s
const lines=(svg,x=0,y=0,s=1)=>{const st=[[x,y,s]],out=[],at=(e,a)=>+((e.match(new RegExp('[ ]'+a+'="([^"]*)"'))||[])[1]||0);
 for(const [e] of svg.matchAll(/<\/?(?:g|path|rect|circle|ellipse|polygon|line)\b[^>]*>/g)){const [X,Y,S]=st[st.length-1];
  if(e==='</g>'){st.pop();continue}
  if(e.startsWith('</'))continue;
  let L=[X,Y,S];const tr=(e.match(/transform="([^"]*)"/)||[])[1];if(tr){for(const [,f,v] of tr.matchAll(/(\w+)\(([^)]*)\)/g)){const q=v.trim().split(/[ ,]+/).map(Number);if(f==='translate')L=[L[0]+q[0]*L[2],L[1]+(q[1]||0)*L[2],L[2]];else if(f==='scale'&&q.length===1)L=[L[0],L[1],L[2]*q[0]];else throw Error('outline: '+f)}}
  if(e.startsWith('<g')){if(!e.endsWith('/>'))st.push(L);continue}
  const w=at(e,'width'),h=at(e,'height'),r=at(e,'r'),d=e.startsWith('<path')?(e.match(/ d="([^"]*)"/)||[])[1]:e.startsWith('<rect')?`M${at(e,'x')} ${at(e,'y')}h${w}v${h}h${-w}z`:e.startsWith('<circle')?`M${at(e,'cx')-r} ${at(e,'cy')}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`:null;
  if(d==null)throw Error('outline: '+e);
  for(const p of flat(d))out.push([L[0]+p[0]*L[2],L[1]+p[1]*L[2],L[0]+p[2]*L[2],L[1]+p[3]*L[2]])}
 return out};
// how far from ax, ay to the drawing, going straight up, down, left or right (dx, dy); Infinity for a miss
const reach=(ls,ax,ay,dx,dy)=>{let m=Infinity;for(const [a,b,c,d] of ls){const p=dx?b:a,q=dx?d:c,v=dx?ay:ax;if((p-v)*(q-v)>0||p===q)continue;const s=(v-p)/(q-p),h=dx?(a+(c-a)*s-ax)*dx:(b+(d-b)*s-ay)*dy;if(h>=0&&h<m)m=h}return m};
module.exports={lines,reach};
