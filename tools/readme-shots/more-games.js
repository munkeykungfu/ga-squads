// 40 made-up games between the five demo squads, for the Stats screens (repeatable: fixed seed)
module.exports=S=>{let x=7;const rnd=()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=a=>a[Math.floor(rnd()*a.length)];
const by=id=>S.squads.find(q=>q.id===id),ids=['sqfv','sqzl','sqwm','sqww','sqlb'],own={Alex:['sqfv','sqfv','sqlb'],Sam:['sqzl','sqzl','sqww'],Jordan:['sqwm','sqwm','sqfv'],Casey:['sqww','sqlb','sqzl']};
const edge={sqfvsqzl:.3,sqfvsqwm:-.28,sqfvsqww:.02,sqwmsqzl:.1,sqwmsqww:-.2,sqlbsqzl:-.1,sqfvsqlb:.12};
return Array.from({length:40},(_,i)=>{let r='Alex',b=pick(['Sam','Jordan','Casey']);if(i%4===3){r='Casey';b=pick(['Sam','Jordan'])}if(rnd()<.5)[r,b]=[b,r];
 let rs=pick(own[r]),bs=pick(own[b]);while(bs===rs)bs=pick(ids);const f=rnd()<.5?'red':'blue',e=(edge[rs+bs]||0)-(edge[bs+rs]||0),w=rnd()<.5+e+(f==='red'?.04:-.04)?'red':'blue',hi=14+Math.floor(rnd()*10),lo=hi-1-Math.floor(rnd()*8);
 const side=(p,id,v)=>{const u=by(id).u.slice(),o={p,v,u,t:by(id).t.slice(),sq:id};if(rnd()<.22){const n=pick(S.squads.filter(q=>!q.sz&&q.id!==id)).u;u[Math.floor(rnd()*3)]=pick(n);delete o.sq}return o};
 const g={id:'m'+i,m:1765e9+i,d:new Date(Date.UTC(2026,8,1+i*2.4)).toISOString().slice(0,10),s:pick(["Sleeping Leviathan","Azure Fang","Operation Lockdown","Operation Gravedigger"]),fmt:'fr',mode:'std',red:side(r,rs,w==='red'?hi:lo),blue:side(b,bs,w==='blue'?hi:lo)};if(i>=8)g.fst=f;
 // most were scored with the Score tracker, and some have their played cards ticked
 for(const c of['red','blue']){const x=g[c],k=(i*7+(c==='red'?3:0))%5;if(i%4){const o=Math.min(x.v,(x.v>14?8:5)+k%3),r=2*Math.min(2,(x.v-o)>>2);x.sc={u:x.v-o-r,g:r,o:[o>>1,o-(o>>1)],x:0,k:[]}}if(i%3)x.pl=x.t.filter((_,j)=>(i+j*3+k)%4<2)}
 return g})};
