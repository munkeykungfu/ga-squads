// The outline of a drawing as straight pieces, so that a runner can stop exactly at its edge.
// Reads the svg used in this folder: g (translate, scale), path, rect and circle.
const flat=d=>{const out=[],t=d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)/g)||[];let i=0,c='',x=0,y=0,sx=0,sy=0,px=0,py=0;const n=()=>+t[i++],to=(a,b)=>{out.push([x,y,a,b]);x=a;y=b};
 const curve=(a,b,c1,d1,e,f)=>{const X=x,Y=y;for(let k=1;k<=12;k++){const s=k/12,r=1-s;to(r*r*r*X+3*r*r*s*a+3*r*s*s*c1+s*s*s*e,r*r*r*Y+3*r*r*s*b+3*r*s*s*d1+s*s*s*f)}};
 while(i<t.length){if(/[a-zA-Z]/.test(t[i]))c=t[i++];const l=c.toLowerCase(),r=c===l,ox=r?x:0,oy=r?y:0;
  if(l==='z'){to(sx,sy);continue}
  if(l==='m'){x=ox+n();y=oy+n();sx=x;sy=y;c=r?'l':'L'}
  else if(l==='l'){const a=ox+n();to(a,oy+n())}
  else if(l==='h')to(ox+n(),y);else if(l==='v')to(x,oy+n());
  else if(l==='q'){const a=ox+n(),b=oy+n(),e=ox+n(),f=oy+n();curve(x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,f+(b-f)*2/3,e,f);px=a;py=b}
  else if(l==='t'){const a=2*x-px,b=2*y-py,e=ox+n(),f=oy+n();curve(x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,f+(b-f)*2/3,e,f);px=a;py=b}
  else if(l==='c'||l==='s'){const s=l==='s',a=s?2*x-px:ox+n(),b=s?2*y-py:oy+n(),e=ox+n(),f=oy+n(),g=ox+n(),h=oy+n();curve(a,b,e,f,g,h);px=e;py=f}
  else if(l==='a'){// only round arcs, turned into points
   const R=n();n();n();const big=n(),sw=n(),a=ox+n(),b=oy+n(),X=x,Y=y,q=Math.hypot(a-X,b-Y)/2||1e-9,m=Math.sqrt(Math.max(0,R*R-q*q))*(big===sw?-1:1),ux=(a-X)/2/q,uy=(b-Y)/2/q,cx=(X+a)/2-uy*m,cy=(Y+b)/2+ux*m,rr=Math.max(R,q);
   let A=Math.atan2(Y-cy,X-cx),B=Math.atan2(b-cy,a-cx);if(sw&&B<=A)B+=2*Math.PI;if(!sw&&B>=A)B-=2*Math.PI;for(let k=1;k<=16;k++){const w=A+(B-A)*k/16;to(cx+rr*Math.cos(w),cy+rr*Math.sin(w))}}
  else throw Error('outline: path command '+c)}
 return out};
// pieces of an svg, moved to x, y and scaled by s
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const lines=(svg,x=0,y=0,s=1)=>{const st=[[s,0,0,s,x,y]],out=[],at=(e,a)=>+((e.match(new RegExp('[ ]'+a+'="([^"]*)"'))||[])[1]||0);
 for(const [e] of svg.replace(/<linearGradient[\s\S]*?<\/linearGradient>/g,'').matchAll(/<\/?(?:g|path|rect|circle|ellipse|polygon|line)\b[^>]*>/g)){
  if(e==='</g>'){st.pop();continue}
  if(e.startsWith('</'))continue;
  let L=st[st.length-1];const tr=(e.match(/transform="([^"]*)"/)||[])[1];
  if(tr)for(const [,f,v] of tr.matchAll(/(\w+)\(([^)]*)\)/g)){const q=v.trim().split(/[ ,]+/).map(Number),r=q[0]*Math.PI/180;
   if(f==='translate')L=mul(L,[1,0,0,1,q[0],q[1]||0]);else if(f==='scale')L=mul(L,[q[0],0,0,q.length>1?q[1]:q[0],0,0]);else if(f==='rotate'&&q.length===1)L=mul(L,[Math.cos(r),Math.sin(r),-Math.sin(r),Math.cos(r),0,0]);else throw Error('outline: '+f)}
  if(e.startsWith('<g')){if(!e.endsWith('/>'))st.push(L);continue}
  const w=at(e,'width'),h=at(e,'height'),r=at(e,'r'),d=e.startsWith('<path')?(e.match(/ d="([^"]*)"/)||[])[1]:e.startsWith('<polygon')?'M'+e.match(/ points="([^"]*)"/)[1]+'z':e.startsWith('<rect')?`M${at(e,'x')} ${at(e,'y')}h${w}v${h}h${-w}z`:e.startsWith('<circle')?`M${at(e,'cx')-r} ${at(e,'cy')}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`:null;
  if(d==null)throw Error('outline: '+e);
  const X=(a,b)=>L[0]*a+L[2]*b+L[4],Y=(a,b)=>L[1]*a+L[3]*b+L[5];for(const p of flat(d))out.push([X(p[0],p[1]),Y(p[0],p[1]),X(p[2],p[3]),Y(p[2],p[3]),e])}
 return out};
// how far from ax, ay to the drawing, going straight up, down, left or right (dx, dy); Infinity for a miss
const reach=(ls,ax,ay,dx,dy)=>{let m=Infinity;for(const [a,b,c,d] of ls){const p=dx?b:a,q=dx?d:c,v=dx?ay:ax;if((p-v)*(q-v)>0||p===q)continue;const s=(v-p)/(q-p),h=dx?(a+(c-a)*s-ax)*dx:(b+(d-b)*s-ay)*dy;if(h>=0&&h<m)m=h}return m};
// does a drawing come within gap of any of these boxes [x0,y0,x1,y1]?
const hits=(ls,boxes,gap)=>ls.some(([a,b,c,d])=>{const n=Math.ceil(Math.hypot(c-a,d-b)/4)||1;for(let i=0;i<=n;i++){const x=a+(c-a)*i/n,y=b+(d-b)*i/n;if(boxes.some(q=>x>q[0]-gap&&x<q[2]+gap&&y>q[1]-gap&&y<q[3]+gap))return true}return false});
const ext=ls=>ls.reduce((b,l)=>[Math.min(b[0],l[0],l[2]),Math.min(b[1],l[1],l[3]),Math.max(b[2],l[0],l[2]),Math.max(b[3],l[1],l[3])],[1e9,1e9,-1e9,-1e9]);
// the separate parts of a picture: shapes that touch or sit inside each other are one part. A flash (yellow) belongs to the part it comes from.
// Returns [{ls, box, flash: 1 when it is only the flash of another part, so no runner may join it}]
const parts=(ls,G=8)=>{const S=[];let q=null;for(const l of ls){if(!q||l[4]!==q.e||Math.hypot(l[0]-q.x,l[1]-q.y)>.6)S.push(q={e:l[4],ls:[],f:/#ffd84a/.test(l[4])});q.ls.push(l);q.x=l[2];q.y=l[3]}
 const pt=s=>s.pt||(s.pt=s.ls.flatMap(([a,b,c,d])=>{const n=Math.ceil(Math.hypot(c-a,d-b)/5)||1;return Array.from({length:n},(_,i)=>[a+(c-a)*i/n,b+(d-b)*i/n])})),bx=s=>s.box||(s.box=ext(s.ls)),
  far=(a,b,g)=>{const p=bx(a),r=bx(b);return p[0]>r[2]+g||r[0]>p[2]+g||p[1]>r[3]+g||r[1]>p[3]+g},near=(a,b,g=G)=>!far(a,b,g)&&pt(a).some(u=>pt(b).some(v=>Math.hypot(u[0]-v[0],u[1]-v[1])<g)),
  inside=(a,b)=>{const p=bx(a),r=bx(b);return p[0]>=r[0]&&p[1]>=r[1]&&p[2]<=r[2]&&p[3]<=r[3]},join=(l,t)=>{const o=[];for(const s of l){const m=o.filter(x=>t(x,s)),n={ls:[...m.flatMap(x=>x.ls),...s.ls]};for(const x of m)o.splice(o.indexOf(x),1);o.push(n)}return o};
 const fl=join(S.filter(s=>s.f),(a,b)=>near(a,b)||inside(b,a)||inside(a,b)),out=join(S.filter(s=>!s.f&&!(fl.some(f=>inside(s,f))&&/#fff"/.test(s.e))),(a,b)=>near(a,b)||inside(b,a)||inside(a,b));
 for(const f of fl){const i=out.filter(s=>inside(s,f));if(i.length)i.forEach((s,n)=>{if(n)out.splice(out.indexOf(s),1);else s.ls=s.ls.concat(f.ls),s.box=s.pt=null});else out.push({ls:f.ls,flash:out.some(s=>near(s,f,G*1.5)||inside(f,s))?1:0})}
 out.forEach(bx);const at=new Map(ls.map((l,i)=>[l,i])),first=p=>Math.min(...p.ls.map(l=>at.get(l)));return out.sort((a,b)=>first(a)-first(b))};
module.exports={lines,reach,hits,ext,parts};
