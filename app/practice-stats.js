// Stats > v AI and Stats > Squad tests. A module, loaded the first time either is opened (app.js, vStatsAI). The records come from
// practice-store.js. Win rates show their likely range (95%, Wilson), and anything with fewer than MIN games is listed apart.
// Uses esc, R, tab, psv, SCN and CD from the other scripts.
import{NM}from"./practice-engine.js";
import{games,lab,SRC}from"./practice-store.js";
const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',MIN=10,FEW=5,LV=[["","All"],["easy","Easy"],["normal","Normal"],["hard","Hard"]],TABS=[["o","Overview"],["u","Units"],["s","Squads"],["t","Tactics"],["w","Weapons"],["h","How you win"]],WHEN=[["","Any time"],["7","Last 7 days"],["30","Last 30 days"],["90","Last 90 days"]];
const SN={ob:"Objectives and scenario",kill:"Units defeated",gar:"Garrisons destroyed",res:"Rescues",oth:"Remote weapons destroyed"};
const SORT={u:[["wr","Win rate"],["n","Games"],["vp","VP a game"],["dmg","Damage a game"],["ko","Enemies defeated"],["df","Times lost"]],s:[["wr","Win rate"],["n","Games"]],t:[["wr","Win rate"],["n","Games played in"]],w:[["per","Damage an attack"],["at","Attacks"],["ko","Defeats"]]};
let view="o",f={lv:"",mk:"",when:"",sz:""},sort={u:"wr",s:"wr",t:"wr",w:"per"},all={},few={},pick="",tf={sz:"",op:""};
const wide=matchMedia("(min-width:800px)");wide.addEventListener("change",()=>{if(tab==="stats"&&psv==="ai")R()});

// ---------- small pieces ----------
const sum=(a,g)=>a.reduce((x,y)=>x+g(y),0),pc=(w,n)=>(n?Math.round(w/n*100):0)+"%",f1=v=>(Math.round(v*10)/10).toFixed(1),s1=n=>n===1?"":"s",won=L=>sum(L,g=>g.w),mid=a=>{a=a.slice().sort((x,y)=>x-y);const h=a.length>>1;return a.length%2?a[h]:(a[h-1]+a[h])/2};
const range=(w,n)=>{const z=1.96,p=w/n,d=1+z*z/n,m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return[Math.max(0,m-h),Math.min(1,m+h)]};
const bar=(w,n)=>{const[a,b]=range(w,n);return '<span class="fsb" aria-hidden="true"><i style="width:'+w/n*100+'%"></i><b style="left:'+a*100+'%;width:'+(b-a)*100+'%"></b><u></u></span>'},mbar=(v,m,c)=>'<span class="fsb '+(c||"")+'" aria-hidden="true"><i style="width:'+(m?v/m*100:0)+'%"></i></span>';
const seg=(L,on,a,l,c)=>'<div class="'+(c||"segc")+'" role="group" aria-label="'+l+'">'+L.map(([v,t])=>'<button type="button" data-ps="'+a+'" data-v="'+v+'" aria-pressed="'+(v===on)+'">'+t+'</button>').join("")+'</div>';
const sel=(t,k,L,on)=>'<label>'+t+'<select data-psf="'+k+'">'+L.map(([v,n])=>'<option value="'+esc(v)+'"'+(v===on?" selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label>';
const tile=(v,l)=>'<div class="tile"><b>'+v+'</b><span>'+l+'</span></div>',card=(t,h,i)=>h?'<section class="card">'+(t?'<h3'+(i?' class="muh"><i class="'+i[0]+'" aria-hidden="true">'+i[1]+'</i>':">")+t+'</h3>':"")+h+'</section>':"";
const nm=k=>NM[k]||(CD[k]?CD[k].name:k),img=(k,c)=>'<img class="axp '+(c||"")+'" src="img/'+k+'.jpg" alt="" loading="lazy" decoding="async">',pic=(k,c)=>'<button type="button" class="axo" data-a="cvo" data-k="'+k+'" data-l="'+k+'" aria-label="Open '+esc(nm(k))+'">'+img(k,c)+'</button>',trio=u=>'<span class="axt" aria-hidden="true">'+u.slice(0,3).map(k=>img(k)).join("")+'</span>';
const scn=k=>SCN.find(z=>z.k===k),mapN=k=>scn(k)?scn(k).n.replace("Operation ",""):k,mapP=k=>scn(k)?'<img class="axp" src="'+scnMap(scn(k))+'" alt="" loading="lazy" decoding="async">':"";
const row=(p,t,sub,mid,v,vs,c)=>'<div class="axr '+(c||"")+'">'+p+'<div class="axm"><b>'+t+'</b><span>'+sub+'</span>'+mid+'</div><div class="axv"><b>'+v+'</b><span>'+vs+'</span></div></div>',wrow=(p,t,sub,o,c)=>row(p,t,sub,bar(o.w,o.n),pc(o.w,o.n),o.w+" of "+o.n,c);
const line=(t,o)=>o.n?'<div class="axl"><span>'+t+'</span><b>'+pc(o.w,o.n)+'</b><small>'+o.w+' of '+o.n+'</small>'+bar(o.w,o.n)+'</div>':"",tot=L=>({n:L.length,w:won(L)});
const KEYT='<p class="mute axk">The shaded part is the likely range. The line is 50%.</p>';
// games grouped by one or more keys each
const grp=(L,key)=>{const m=new Map;for(const g of L)for(const k of new Set([].concat(key(g)))){let o=m.get(k);if(!o)m.set(k,o={k,n:0,w:0,G:[]});o.n++;o.w+=g.w;o.G.push(g)}return[...m.values()]};
const best=(a,b)=>b.w/b.n-a.w/a.n||b.n-a.n||String(a.k).localeCompare(b.k),by=k=>k==="wr"?best:(a,b)=>b[k]-a[k]||b.n-a.n||String(a.k).localeCompare(b.k);
// the first few rows with a button for the rest, then the ones with too few games
function rows(id,L,draw,ok,what){const A=L.filter(ok),B=L.filter(o=>!ok(o)),n=all[id]?A.length:12;
 return(A.length?A.slice(0,n).map(draw).join("")+(A.length>n?'<div class="acts"><button type="button" class="sec axw" data-ps="all" data-v="'+id+'">Show all '+A.length+'</button></div>':""):'<p class="empty">Nothing has '+what+' yet.</p>')+(B.length?'<details class="more axf" data-psd="'+id+'"'+(few[id]??!A.length?" open":"")+'><summary>'+CHEV+'Fewer than '+what+' ('+B.length+')</summary>'+B.sort((a,b)=>(b.n||b.at)-(a.n||a.at)).map(draw).join("")+'</details>':"")}
const listCard=(id,t,h,k)=>'<section class="card"><div class="axh"><h3>'+t+'</h3>'+sel("Sort by","sort-"+id,SORT[id],sort[id])+'</div>'+h+(k||"")+'</section>';

// ---------- the numbers ----------
function units(G){return grp(G,g=>g.u).map(o=>{const at=i=>sum(o.G,g=>{const I=g.u.map((k,j)=>k===o.k?j:-1).filter(j=>j>=0);return sum(I,j=>g.un[j][i])/I.length})/o.n;return{...o,vp:at(0),df:at(1),ko:at(2),dmg:at(3)}})}
function weapons(G){const m={};for(const g of G)for(const k in g.wp){const o=m[k]=m[k]||{k,at:0,dmg:0,ko:0};g.wp[k].forEach((v,i)=>o[["at","dmg","ko"][i]]+=v)}return Object.values(m).map(o=>({...o,per:o.at?o.dmg/o.at:0,u:o.k.split("|")[0],name:o.k.split("|")[1]}))}
const av=(L,k,s)=>sum(L,g=>g.src[s||0][SRC.indexOf(k)])/L.length;

// ---------- v AI ----------
function filters(A){const M=[...new Set(A.map(g=>g.mk))].sort((a,b)=>mapN(a).localeCompare(mapN(b))),Z=new Set(A.map(sz));if(!M.includes(f.mk))f.mk="";if(Z.size<2)f.sz="";
 return '<div class="axlv"><span>AI level</span>'+seg(LV,f.lv,"lv","AI level")+'</div><div class="filt axfl">'+sel("Scenario","mk",[["","All scenarios"],...M.map(k=>[k,mapN(k)])],f.mk)+sel("When","when",WHEN,f.when)+(Z.size>1?sel("Squad size","sz",[["","3v3 and 5v5"],["3","3v3"],["5","5v5"]],f.sz):"")+'</div>'}
const sz=g=>g.u.length>3?"5":"3";
const FOOT='<p class="mute axk">Only your side of each game is counted, never the AI’s, and only games played to the end. Kept on this phone and in your backup file, not in cloud sync.</p>';
function ai(){const A=games();
 if(!A.length)return card("No finished games yet",'<p>Play a game against the AI to the end and it counts here: which units, squads, tactics cards and weapons do well for you, and what your wins have in common.</p><p class="mute">Games you finished before this page was added weren’t recorded.</p><div class="acts"><button type="button" class="go" data-t="prac">Practice v AI</button></div>');
 const from=f.when?Date.now()-f.when*864e5:0,top=filters(A),G=A.filter(g=>(!f.lv||g.lv===f.lv)&&(!f.mk||g.mk===f.mk)&&(!f.sz||sz(g)===f.sz)&&g.at>=from),tb=seg(TABS,view,"view","Stats page","axtb");
 if(!G.length)return top+'<p class="empty">No games match these filters.</p>';
 const m=mid(G.map(g=>g.vp[0]-g.vp[1])),ld=G.filter(g=>g.ph[0][0]>g.ph[0][1]);
 return top+'<div class="tiles t3 axti">'+tile(G.length,"Game"+s1(G.length))+tile(pc(won(G),G.length),"Won")+tile((m>0?"+":m<0?"−":"")+Math.abs(m),"Usual VP margin")+(wide.matches?tile(mid(G.map(g=>g.vp[0])),"Usual VP")+tile(mid(G.map(g=>g.n)),"Usual turns")+(ld.length?tile(pc(won(ld),ld.length),"Won if ahead after Phase 1"):""):"")+'</div>'+tb+({o:over,u:unitP,s:squadP,t:cardP,w:weapP,h:howP})[view](G)+FOOT}

function unitP(G){const U=units(G).sort(by(sort.u)),x={wr:"vp",n:"vp"}[sort.u]||sort.u,sub=u=>f1(u[x])+({vp:" VP a game",dmg:" damage a game",ko:" defeated a game",df:u.df===1?" loss a game":" losses a game"})[x];
 if(!wide.matches)return listCard("u","Units",rows("u",U,u=>wrow(pic(u.k),esc(nm(u.k)),u.k+" · "+sub(u),u),u=>u.n>=MIN,MIN+" games"),KEYT);
 const tb=L=>'<table class="axg"><thead><tr><th scope="col">Unit</th><th scope="col">Games</th><th scope="col">VP a game</th><th scope="col">Damage a game</th><th scope="col">Enemies defeated a game</th><th scope="col">Times lost a game</th><th scope="col" colspan="2">Win rate</th></tr></thead><tbody>'+L.map(u=>'<tr><th scope="row"><div>'+pic(u.k)+'<span><b>'+esc(nm(u.k))+'</b><small>'+u.k+'</small></span></div></th><td>'+u.n+'</td><td>'+f1(u.vp)+'</td><td>'+f1(u.dmg)+'</td><td>'+f1(u.ko)+'</td><td>'+f1(u.df)+'</td><td class="axgb">'+bar(u.w,u.n)+'</td><td><b>'+pc(u.w,u.n)+'</b></td></tr>').join("")+'</tbody></table>';
 const A=U.filter(u=>u.n>=MIN),B=U.filter(u=>u.n<MIN);return listCard("u","Units",(A.length?tb(A):'<p class="empty">Nothing has '+MIN+' games yet.</p>')+(B.length?'<details class="more axf" data-psd="u"'+(few.u??!A.length?" open":"")+'><summary>'+CHEV+'Fewer than '+MIN+' games ('+B.length+')</summary>'+tb(B)+'</details>':""),KEYT)}
const NOTE='<p class="mute axk">Damage is what each attack rolled, before Shields. VP for a unit is what was scored on its own turns, so Objectives scored at the end of a Phase aren’t in it.</p>';
function squadP(G){const S=grp(G,g=>g.sq).sort(by(sort.s)),O=grp(G,g=>g.op).sort(best),r=(t)=>o=>wrow(trio(t==="s"?o.G[o.G.length-1].u:o.G[o.G.length-1].ou),esc(o.k),o.n+" game"+s1(o.n)+" on "+new Set(o.G.map(g=>g.mk)).size+" scenario"+s1(new Set(o.G.map(g=>g.mk)).size),o,"axq");
 return listCard("s","Your squads",rows("s",S,r("s"),o=>o.n>=MIN,MIN+" games"),KEYT)+card("Squads you faced",rows("op",O,r("o"),o=>o.n>=MIN,MIN+" games")+'<p class="mute axk">How often you beat each one.</p>')}
const TY={attack:"Attack",command:"Command",response:"Response"};
function cardP(G){const T=grp(G,g=>g.p).map(o=>({...o,had:sum(G,g=>g.t.includes(o.k)?1:0)})).sort(by(sort.t));
 return listCard("t","Tactics cards",rows("t",T,o=>wrow(pic(o.k,"tc"),esc(nm(o.k)),[TY[(CD[o.k]||{}).type],"played in "+pc(o.n,Math.max(o.had,o.n))+" of games"].filter(Boolean).join(" · "),o),o=>o.n>=MIN,MIN+" games"),'<p class="mute axk">Win rate in the games where you played each card. The share of games is out of those where it was in your squad.</p>')}
function weapP(G){const W=weapons(G).sort(by(sort.w)),x=sort.w,mx=Math.max(...W.map(w=>w[x])),v=w=>x==="per"?f1(w.per):w[x];
 return listCard("w","Weapons",rows("w",W,w=>row(pic(w.u),esc(w.name),esc(nm(w.u))+" · "+(x==="per"?w.at+" attack"+s1(w.at)+" · "+w.ko+" defeat"+s1(w.ko):f1(w.per)+" damage an attack"),mbar(w[x],mx),v(w),{per:"damage",at:"attack"+s1(w.at),ko:"defeat"+s1(w.ko)}[x]),w=>w.at>=MIN,MIN+" attacks"))+NOTE}
// average VP by where it came from, in wins and in losses
function pairs(W,L){const K=SRC.filter(k=>k!=="oth"||W.concat(L).some(g=>g.src[0][4])),mx=Math.max(1,...K.flatMap(k=>[W,L].filter(x=>x.length).map(x=>av(x,k))));
 return '<p class="axlg"><i></i>Games you won <i class="m"></i>Games you lost</p>'+K.map(k=>'<div class="axpr"><b>'+SN[k]+'</b>'+[[W,"pl"],[L,"pl gy"]].filter(x=>x[0].length).map(([x,c])=>'<div>'+mbar(av(x,k),mx,c)+'<em>'+f1(av(x,k))+'</em></div>').join("")+'</div>').join("")}
function howP(G){const W=G.filter(g=>g.w),L=G.filter(g=>!g.w),q=f=>tot(G.filter(f));
 return card("VP a game, by where it came from",pairs(W,L))+card("What the score says early",line("Ahead after Phase 1",q(g=>g.ph[0][0]>g.ph[0][1]))+line("Level after Phase 1",q(g=>g.ph[0][0]===g.ph[0][1]))+line("Behind after Phase 1",q(g=>g.ph[0][0]<g.ph[0][1])))+card("Who went first",line("You went first",q(g=>g.f))+line("The AI went first",q(g=>!g.f)))+card("By scenario",grp(G,g=>g.mk).sort(best).map(o=>line(esc(mapN(o.k)),o)).join(""))+KEYT}

// ---------- the Overview: the same numbers as sentences ----------
const find=(p,b,t)=>'<div class="axd">'+p+'<p><b>'+b+'</b><span>'+t+'</span></p></div>',and=a=>a.join(", ").replace(/, ([^,]*)$/," and $1");
function over(G){const D=LV.slice(1).map(([k,t])=>({t,...tot(G.filter(g=>g.lv===k))})).filter(o=>o.n),R0=D.map(o=>({...o,r:range(o.w,o.n)})),B=t=>"<b>"+t+"</b>",up=R0.filter(o=>o.r[0]>.5).map(o=>B(o.t)),dn=R0.filter(o=>o.r[1]<.5).map(o=>B(o.t)),ev=R0.filter(o=>o.r[0]<=.5&&o.r[1]>=.5).map(o=>B(o.t));
 const say=[up.length?"You usually beat "+and(up)+".":"",dn.length?and(dn)+" usually beat"+(dn.length>1?"":"s")+" you.":"",ev.length?and(ev)+(ev.length>1?" are":" is")+" too close to call so far.":""].filter(Boolean).join(" ");
 const W=G.filter(g=>g.w),L=G.filter(g=>!g.w),U=units(G).filter(u=>u.n>=FEW),wp=weapons(G).filter(w=>w.at>=MIN).sort(by("per"))[0],M=grp(G,g=>g.mk).filter(o=>o.n>=FEW).sort(best),O=grp(G,g=>g.op).filter(o=>o.n>=FEW).sort(best),bU=U.slice().sort(by("vp"))[0],lU=U.slice().sort(by("df"))[0],mB=M[0],mW=M[M.length-1],oW=O[O.length-1],two=M.length>1&&mB.w/mB.n>mW.w/mW.n;
 const good=(bU?find(pic(bU.k),esc(nm(bU.k))+" scores the most",f1(bU.vp)+" VP a game on its own turns"):"")+(wp&&wp.dmg?find(pic(wp.u),esc(wp.name)+" hits hardest",f1(wp.per)+" damage an attack, "+wp.ko+" defeat"+s1(wp.ko)):"")+(two?find(mapP(mB.k),esc(mapN(mB.k))+" is your best scenario","Won "+mB.w+" of "+mB.n):"");
 const bad=(two?find(mapP(mW.k),esc(mapN(mW.k))+" is your hardest scenario","Won "+mW.w+" of "+mW.n):"")+(oW&&oW.w/oW.n<.5?find(trio(oW.G[oW.G.length-1].ou),esc(oW.k)+" beats you most","Won "+oW.w+" of "+oW.n+" against it"):"")+(lU&&lU.df>0?find(pic(lU.k),esc(nm(lU.k))+" is defeated most","Lost "+f1(lU.df)+" times a game"):"");
 let com="";if(W.length>=3&&L.length>=3){const K=["ob","kill","gar","res"].map(k=>[k,av(W,k)-av(L,k)]).sort((a,b)=>b[1]-a[1])[0],n=Math.round(K[1]);com=(n>0?'<p class="axs">You score <b>'+n+' more VP</b> from '+{ob:"Objectives and the scenario",kill:"defeating units",gar:"destroying Garrisons",res:"Rescues"}[K[0]]+' when you win.</p>':"")+pairs(W,L)}
 return card("How are you doing?",'<p class="axs">'+say+'</p>'+D.map(o=>'<div class="axe"><span>'+o.t+'</span>'+bar(o.w,o.n)+'<b>'+pc(o.w,o.n)+'</b><small>'+o.w+' of '+o.n+'</small></div>').join("")+KEYT)
  +'<div class="axc">'+(good||bad?card("What’s working",good,["g","✓"])+card("What’s costing you games",bad,["b","!"]):card("What’s working",'<p>Finish a few more games to see this. A unit, scenario or squad needs '+FEW+' games.</p>'))+'</div>'+card("What do your wins have in common?",com||'<p>This needs at least 3 wins and 3 losses.</p>')
  +card("See all the numbers",'<div class="acts axmo">'+TABS.slice(1,5).map(([v,t])=>'<button type="button" class="sec" data-ps="view" data-v="'+v+'">'+t+' ›</button>').join("")+'</div>')}

// ---------- squad tests ----------
// Tests are added together only when the units and cards are the same, so changing a squad starts a new count. un[k].n is games times copies
const ver=q=>q.sz+"|"+Object.keys(q.un).sort().map(k=>k+"x"+Math.round(q.un[k].n/q.n)).join()+"|"+Object.keys(q.cards).sort().join();
function squads(T){const m=new Map,add=(o,k,x)=>{const z=o[k]=o[k]||{k,n:0,w:0,t:x.t};z.n+=x.n;z.w+=x.w};
 for(const q of T){const v=ver(q);let o=m.get(v);/* newest first, so this is its latest name */if(!o)m.set(v,o={k:v,name:q.name,sz:q.sz,n:0,w:0,T:0,vp:[0,0],src:[{},{}],un:{},cards:{},by:{},sc:{},col:[[0,0],[0,0]],u:Object.keys(q.un),at:q.at});
  o.n+=q.n;o.w+=q.w;o.T++;o.star=o.star||q.star;for(const i of[0,1]){o.vp[i]+=q.vp[i];o.col[i][0]+=q.col[i][0];o.col[i][1]+=q.col[i][1];for(const k in q.src[i])o.src[i][k]=(o.src[i][k]||0)+q.src[i][k]}
  for(const k in q.un){const u=o.un[k]=o.un[k]||{n:0,vp:0,df:0};for(const i in u)u[i]+=q.un[k][i]}for(const k in q.cards)o.cards[k]=(o.cards[k]||0)+q.cards[k];for(const k in q.by)add(o.by,k,q.by[k]);for(const k in q.sc)add(o.sc,k,q.sc[k])}
 const L=[...m.values()],N={};/* two versions with one name: the older ones get their date */for(const o of L){if(N[o.name])o.name+=" ("+new Date(o.at).toLocaleDateString("en-GB",{day:"numeric",month:"short"})+")";else N[o.name]=1}return L}
const TFOOT='<p class="mute axk">The Normal AI played both sides, so this shows how a squad does in its hands, not in yours. Kept on this phone and in your backup file, not in cloud sync.</p>',goLab='<div class="acts"><button type="button" class="go" data-t="prac">Practice v AI</button></div>';
function tests(){const T=lab().r;
 if(!T.length)return card("No squad tests yet",'<p>The squad tester plays many quick games with one of your squads and shows how it did. Open Practice v AI, then tap <b>Test a squad</b>. Your tests are added up here, so you can compare squads.</p>'+goLab);
 const Z=[...new Set(T.map(q=>q.sz))].sort();if(!Z.includes(+tf.sz))tf.sz=String(Z.includes(3)?3:Z[0]);const A=squads(T).filter(o=>o.sz===+tf.sz),one=pick&&squads(T).find(o=>o.k===pick);if(one)return oneP(one);pick="";
 const ops=new Map;A.forEach(o=>Object.values(o.by).forEach(x=>{const z=ops.get(x.k)||{k:x.k,t:x.t,n:0};z.n+=x.n;ops.set(x.k,z)}));if(!ops.has(tf.op))tf.op="";const OL=[...ops.values()].sort((a,b)=>b.n-a.n),L=A.map(o=>tf.op?{...o,...(o.by[tf.op]||{n:0,w:0}),k:o.k}:o).filter(o=>o.n).sort(best);
 const cell=(o,x)=>{const z=o.by[x.k];return z?'<td style="background:color-mix(in srgb,var(--gold) '+Math.round(z.w/z.n*70)+'%,var(--panel))"><b>'+pc(z.w,z.n)+'</b><small>'+z.n+'</small></td>':'<td class="no">–</td>'};
 return '<div class="filt axfl">'+(Z.length>1?sel("Squad size","tsz",Z.map(z=>[String(z),z+"v"+z]),tf.sz):"")+sel("Opponents","top",[["","All tested"],...OL.map(x=>[x.k,x.t])],tf.op)+'</div><div class="tiles t3">'+tile(sum(L,o=>o.n),"Test games")+tile(L.length,"Squad"+s1(L.length)+" tested")+tile(pc(L[0].w,L[0].n),L.length>1?"Best squad":"Won")+'</div>'
  +card("Squads tested",L.map(o=>'<button type="button" class="axr axq axbt" data-ps="pick" data-v="'+esc(o.k)+'">'+trio(o.u)+'<span class="axm"><b>'+esc(o.name)+'</b><span>'+o.w+' of '+o.n+' games</span>'+bar(o.w,o.n)+'</span><span class="axv"><b>'+pc(o.w,o.n)+'</b><span>won ›</span></span></button>').join("")+'<p class="mute axk">The shaded part is the likely range. Where two ranges overlap, the squads may be just as good.'+(L.length>1&&!tf.op&&OL.length>1?" Squads may have faced different opponents, so choose one opponent for a fair comparison.":"")+'</p>')
  +(L.length>1&&OL.length>1&&!tf.op?card("Who beats what",'<div class="prtw" tabindex="0" role="region" aria-label="Win rate against each opponent"><table class="axx"><thead><tr><td></td>'+OL.map(x=>'<th scope="col">'+esc(x.t.replace(/ ?Recommended ?/," ").trim())+'</th>').join("")+'</tr></thead><tbody>'+L.map(o=>'<tr><th scope="row">'+esc(o.name)+'</th>'+OL.map(x=>cell(o,x)).join("")+'</tr>').join("")+'</tbody></table></div><p class="mute axk">Squads tested down the side, opponents along the top. Darker means it won more. The small number is games.</p>'):"")+goLab+TFOOT}
function oneP(o){const mine=games().filter(g=>g.sq===o.name&&g.lv==="normal"),a=v=>f1(v/o.n),K=SRC.filter(k=>o.src[0][k]||o.src[1][k]),lines=m=>Object.values(m).sort(best).map(x=>line(esc(x.t),x)).join(""),C=Object.entries(o.cards).sort((x,y)=>y[1]-x[1]);
 return '<p class="axbk"><button type="button" class="sm" data-ps="pick" data-v="">‹ Squad tests</button></p><h2>'+esc(o.name)+'</h2>'
  +card("In the AI’s hands and in yours",line("Squad tests",o)+(mine.length?line("Your games v Normal AI",tot(mine)):'<p class="mute">Your own games against the Normal AI with this squad will show here too.</p>')+KEYT+(o.star?'<p class="mute axk">Some of these were on Operation Star One, where Zeon wins about 1 game in 3 with the recommended squads.</p>':""))
  +'<div class="axc">'+card("By opponent",lines(o.by))+card("By scenario",lines(o.sc))+'</div>'+(o.col[0][0]&&o.col[1][0]?card("By colour",["Red","Blue"].map((t,i)=>line(t,{n:o.col[i][0],w:o.col[i][1]})).join("")):"")
  +card("Where the points come from",'<table class="fst"><thead><tr><th scope="col">VP a game</th><th scope="col">This squad</th><th scope="col">Opponents</th></tr></thead><tbody>'+K.map(k=>'<tr><th scope="row">'+SN[k]+'</th><td>'+a(o.src[0][k]||0)+'</td><td>'+a(o.src[1][k]||0)+'</td></tr>').join("")+'<tr><th scope="row"><b>Total</b></th><td><b>'+a(o.vp[0])+'</b></td><td><b>'+a(o.vp[1])+'</b></td></tr></tbody></table>')
  +card("Units, average a game",'<table class="fst"><thead><tr><th scope="col">Unit</th><th scope="col">VP on its turns</th><th scope="col">Times lost</th></tr></thead><tbody>'+Object.entries(o.un).sort((x,y)=>y[1].vp/y[1].n-x[1].vp/x[1].n).map(([k,u])=>'<tr><th scope="row">'+esc(nm(k))+'</th><td>'+f1(u.vp/u.n)+'</td><td>'+f1(u.df/u.n)+'</td></tr>').join("")+'</tbody></table>')
  +card("Tactics cards",C.map(([k,n])=>row(pic(k,"tc"),esc(nm(k)),TY[(CD[k]||{}).type]||"",mbar(n,o.n),pc(n,o.n),"of games")).join("")+'<p class="mute axk">How often each card was played. A rarely played card may not suit the squad, or the AI may not see how to use it.</p>')
  +'<p class="mute axk">From '+o.T+' test'+s1(o.T)+'. If you change the squad, its tests start again.</p>'+TFOOT}

// ---------- taps ----------
const again=q=>{R();const n=document.querySelector(q);if(n)n.focus({preventScroll:true})};
document.addEventListener("click",e=>{if(tab!=="stats")return;const b=e.target.closest("[data-ps]");if(!b)return;const a=b.dataset.ps,v=b.dataset.v;
 if(a==="view"){const far=!b.closest(".axtb");view=v;again('.axtb [data-v="'+v+'"]');if(far)document.querySelector(".axtb").scrollIntoView({block:"start"});return}
 if(a==="lv")f.lv=v;else if(a==="all")all[v]=1;else if(a==="pick"){pick=v;R();return scrollTo(0,0)}again('[data-ps="'+a+'"][data-v="'+v+'"]')});
document.addEventListener("change",e=>{const k=tab==="stats"&&e.target.dataset&&e.target.dataset.psf;if(!k)return;const v=e.target.value;if(/^sort-/.test(k))sort[k.slice(5)]=v;else if(k==="tsz")tf.sz=v;else if(k==="top")tf.op=v;else f[k]=v;again('[data-psf="'+k+'"]')});
document.addEventListener("toggle",e=>{const k=e.target.dataset&&e.target.dataset.psd;if(k)few[k]=e.target.open},true);
window.PST={page:k=>k==="test"?tests():ai()};
