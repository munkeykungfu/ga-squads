// Practice v AI: the page. The rules and the computer player are in practice-engine.js; this file draws the game and
// passes on taps. A module, loaded the first time the page is opened (app.js, R()). Uses esc, dlg, lbx, R, CD, CW, CV and PCARD
// from the other scripts. The game in progress is kept in localStorage "ga-prac"; it never touches History or Stats.
// Every action goes through commit(): the engine works on a copy, and when a player has a choice in the middle (a Response
// card, where to Push) it hands back a question. The answer re-runs the same action with the same dice (see E.run).
import*as E from"./practice-engine.js";
import MAPS from"./map3d-data.js";
const KEY="ga-prac",MK="sleeping-leviathan",SCNR=SCN.find(x=>x.k===MK),OV=[5,5,8,8];
const LV=[["easy","Easy"],["normal","Normal"],["hard","Hard"]],SIDE=["Red","Blue"],NM=E.NM,$i=i=>document.getElementById(i),I=n=>CW.icon(n);
E.load(CD);const B=E.board(MAPS[MK],OV),SZ=69.85,HR=SZ/Math.sqrt(3),X=h=>52+60.2*B.H[h].c,Y=h=>53+SZ*(B.H[h].r+.5*(B.H[h].c&1)),VW=945,VH=1013;
let G=null,set={me:0,lv:"normal",mq:"rec-sl-blue",aq:"rec-sl-red"},mode=null,aim=null,run=0,side="me",think=false,arm=false,view=null,board="",W=null,wid=0;
try{const z=JSON.parse(localStorage.getItem(KEY)||"null");if(z&&z.v===2&&z.s&&z.s.w)G=z;const p=JSON.parse(localStorage.getItem(KEY+"-set")||"null");if(p&&LV.some(l=>l[0]===p.lv))set={...set,...p,me:p.me?1:0}}catch(e){}
const store=()=>{try{G?localStorage.setItem(KEY,JSON.stringify({...G,past:G.past.slice(-12)})):localStorage.removeItem(KEY)}catch(e){}};
// the position on screen: part-way through an action while a question is open
const S=()=>view?view.s:G.s,LG=()=>view?G.log.concat(view.log):G.log;
const mine=()=>G&&!G.s.over&&G.s.act>=0&&G.s.u[G.s.act].c===G.me&&!think;

// ---------- playing ----------
function commit(a,ans){const f=a[0]==="next"?z=>{const i=E.next(z);if(i>=0)E.begin(z,i)}:a[0]==="end"?E.finish:G.s.u[G.s.act].c===G.me?z=>E.step(z,a):z=>E.act(z,a);
 const r=E.run(G.s,G.seed,G.me,ans||[],f);if(r.q){G.q={a,ans:ans||[]};view=r;return false}
 G.s=r.s;G.seed=E.getSeed();G.log.push(...r.log);G.q=null;view=null;return true}
const snap=()=>{G.past.push({s:G.s,seed:G.seed,n:G.log.length});if(G.past.length>60)G.past.shift()};
function undo(){if(!G||!G.past.length)return;run++;think=false;const z=G.past.pop();G.s=z.s;G.seed=z.seed;G.log.length=z.n;G.q=null;G.plan=null;view=null;aim=null;auto();store();paint()}
const auto=()=>{mode=mine()&&!G.s.x.adv&&!G.s.u[G.s.act].slow&&G.s.u[G.s.act].p>=0?["adv"]:null};
function act(a){if(!mine()||G.q)return;snap();aim=null;mode=null;if(commit(a))after();else{store();paint()}}
// my action is complete: carry on, unless my unit was defeated in its own turn
function after(){store();if(G.s.act>=0&&G.s.u[G.s.act].p<0){commit(["end"]);return loop()}if(G.s.act<0)return loop();auto();paint()}
function answer(v){const q=G.q;if(!q)return;if(commit(q.a,q.ans.concat([v]))){if(G.s.act>=0&&G.s.u[G.s.act].c!==G.me){if(G.plan)G.plan.shift();store();return loop()}return after()}store();paint()}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function loop(){const id=++run;for(;;){if(id!==run||tab!=="prac"||!G)return;if(G.q||G.s.over){store();return paint()}
  if(G.s.act<0){commit(["next"]);if(G.s.over){store();return paint()}auto();store()}
  const u=G.s.u[G.s.act];if(u.c===G.me)return paint();
  if(!G.plan){think=true;paint();const t0=Date.now(),st=await brain(G.s,G.lv);if(id!==run)return;await wait(Math.max(0,500-(Date.now()-t0)));if(id!==run)return;G.plan=st;think=false}
  if(!G.plan.length||u.p<0){G.plan=null;commit(["end"]);store();paint();await wait(500);continue}
  const n0=G.log.length;if(!commit(G.plan[0])){store();return paint()}
  G.plan.shift();store();paint();/* time to see a card the AI plays */await wait(G.log.slice(n0).some(l=>l.k)?2600:900)}}
// the AI thinks in a worker so the page stays smooth; if the phone can't start one it thinks here instead
function brain(s,lv){const here=()=>{const r=E.getSeed();E.setSeed((Math.random()*4294967296)|0);const p=E.think(s,lv,900);E.setSeed(r);return p};
 return new Promise(ok=>{if(W===false)return ok(here());const id=++wid,fail=()=>{if(W)W.terminate();W=false;ok(here())};
  try{if(!W){W=new Worker("practice-engine.js",{type:"module"});W.postMessage({cd:Object.fromEntries(E.FULL.map(k=>[k,CD[k]])),map:MAPS[MK],ov:OV})}W.onerror=fail;W.onmessage=e=>{if(e.data.id===id){clearTimeout(t);ok(e.data.st)}};W.postMessage({id,s,lv,ms:2200});var t=setTimeout(fail,12000)}catch(e){fail()}})}
// ---------- squads: any saved or built-in 3v3 squad whose cards the engine knows ----------
const TN=k=>CD[k]&&CD[k].name||"a card";
// why a squad can't be used here, or ""
function why(q){if(q.u.length!==3||q.t.length!==9)return "not finished";const no=q.u.concat(q.t).find(k=>!E.FULL.includes(k));if(no!==undefined)return no?TN(no)+" is for 5v5":"has a Card workshop card";
 if(new Set(q.t).size<9)return "has the same tactics card twice";const tw=q.u.find((k,i)=>q.u.indexOf(k)!==i&&!CD[k].tr.includes("Mass Produced"));if(tw)return "has "+NM[tw]+" twice";
 const tr=new Set(q.u.flatMap(k=>CD[k].tr)),b=q.t.find(k=>E.owner(k)?!q.u.includes(E.owner(k)):CD[k].tr&&!CD[k].tr.some(t=>tr.has(t)));return b?TN(b)+" needs a unit you don’t have":""}
const squads=()=>pracSq().map(q=>({...q,no:why(q)})),ready=()=>squads().filter(q=>!q.no);
const pickSq=(id,L)=>L.find(q=>q.id===id)||(id==="rand"?null:L[0]);
function fresh(){const L=ready(),any=()=>L[Math.floor(Math.random()*L.length)],mq=pickSq(set.mq,L)||any(),aq=pickSq(set.aq,L)||any(),by=set.me?[aq,mq]:[mq,aq],SQ=by.map(q=>q.u),DK=by.map(q=>q.t);E.setSeed((Math.random()*4294967296)|0);const s=E.start(SQ,DK);G={v:2,sq:SQ,nm:by.map(q=>q.name),me:set.me,lv:set.lv,s,seed:E.getSeed(),log:[],past:[],q:null,plan:null};view=null;aim=null;side="me";try{localStorage.setItem(KEY+"-set",JSON.stringify(set))}catch(e){}R();loop()}

// ---------- the board picture: the printed hexes from the 3D map, laid out flat ----------
function makeBoard(){if(board)return;const im=new Image;im.onload=()=>{const c=document.createElement("canvas");c.width=VW;c.height=VH;const g=c.getContext("2d");g.drawImage(im,0,0);
  MAPS[MK].hex.forEach((h,i)=>{const x=X(i),y=Y(i);if(Math.abs(x-h[3])+Math.abs(y-h[4])<=3)return;g.save();g.beginPath();for(let k=0;k<6;k++)g.lineTo(x+(HR+.6)*Math.cos(k*Math.PI/3),y+(HR+.6)*Math.sin(k*Math.PI/3));g.clip();g.drawImage(im,h[3]-42,h[4]-42,84,84,x-42,y-42,84,84);g.restore()});
  board=c.toDataURL("image/jpeg",.85);if(tab==="prac"&&G)bd()};im.src="img/scn3d/"+MK+".jpg"}
const pts=(h,k=1)=>[0,1,2,3,4,5].map(j=>(X(h)+HR*k*Math.cos(j*Math.PI/3)).toFixed(1)+","+(Y(h)+HR*k*Math.sin(j*Math.PI/3)).toFixed(1)).join(" ");
// round pictures: where each head is on the card image (left, top, size)
const HD={"ST01-U01":"44 0 68","ST01-U02":"105 10 68","ST01-U03":"147 24 76","ST01-U04":"40 16 70","ST01-U05":"46 32 74","ST01-U06":"30 20 70","DX01-U01":"116 0 68","DX01-U02":"88 18 68","DX01-U03":"95 14 72","DX01-U04":"112 32 70","DX01-U05":"56 52 80","DX01-U07":"116 6 68","DX01-U08":"120 20 76","DX01-U09":"124 12 72","DX01-U09A":"80 28 84","DX01-U10":"72 26 76","DX01-U11":"80 30 84","EX01-U01":"98 14 68","EX01-U02":"90 4 80","EX01-U03":"84 4 70","EX02-U01":"100 12 70","EX02-U02":"112 8 74","EX02-U03":"120 28 66","PA01-U01":"94 14 76","PA01-U02":"160 10 68","PA01-U03":"80 26 78"};
const face=(k,x,y,s,cl)=>'<svg class="'+(cl||"")+'" x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" viewBox="'+HD[k]+' '+HD[k].split(" ")[2]+'" aria-hidden="true"><image href="img/'+k+'.jpg" width="281" height="207"/></svg>';
const ST=[["slow","Slow","slow"],["dis","Disarm","dis"],["fr","Fracture","frac"]];

// ---------- what can be tapped ----------
const weap=m=>{const u=G.s.u[G.s.act];return E.eff(G.s,u,m[2]?E.CARDS[m[2]]:E.U[u.k].w[m[1]])};
function dirs(w){const s=G.s,u=s.u[s.act],m=E.occ(s),o=[];for(let d=0;d<6;d++){const t=E.tgts(s,u,w,u.p,-1,d,m);if(t)o.push([d,t])}return o}
function marks(){if(view)return view.q.k==="hex"?view.q.o:[];if(!mine()||!mode)return[];const s=G.s,u=s.u[s.act],m=E.occ(s);if(u.p<0)return[];
 if(mode[0]==="adv")return E.reach(s,u,u.p,E.advN(u,s),m);if(mode[0]==="dash")return E.reach(s,u,u.p,E.dashN(u),m);if(mode[0]==="cmd"||mode[0]==="card")return E.reach(s,u,u.p,2,m);if(mode[0]==="res")return s.g[G.me].filter(h=>E.dist(h,u.p)===1);
 const w=weap(mode);return w.hx?[...new Set(dirs(w).flatMap(d=>d[1]))]:targets(w)}
const targets=w=>{const s=G.s,u=s.u[s.act],m=E.occ(s);return u.p<0?[]:[...m.keys()].filter(h=>h!==u.p&&E.tgts(s,u,w,u.p,h,0,m))};
function tap(h){if(view)return view.q.o.includes(h)&&answer(h);if(!mode||!marks().includes(h))return;if(mode[0]!=="atk")return act(mode[0]==="cmd"||mode[0]==="card"?[mode[0],mode[1],h]:[mode[0],h]);
 const w=weap(mode);if(w.hx){const o=dirs(w).filter(d=>d[1].includes(h)).sort((a,b)=>b[1].length-a[1].length);aim={h:-1,d:o[0][0]}}else aim={h,d:0};paint();const a=$i("prAct");if(a&&a.getBoundingClientRect().top>innerHeight-120)a.scrollIntoView({block:"end"})}

// ---------- drawing ----------
function bd(){const e=$i("prBd");if(!e)return;const s=S(),mk=marks(),atk=mode&&mode[0]==="atk"&&!view,q=view&&view.q,ai=aim&&atk?E.tgts(G.s,G.s.u[G.s.act],weap(mode),G.s.u[G.s.act].p,aim.h,aim.d,E.occ(G.s))||[]:[];
 let o=board?'<image href="'+board+'" width="'+VW+'" height="'+VH+'"/>':B.H.map((h,i)=>'<polygon points="'+pts(i)+'" fill="'+["#39424e","#66717f","#97a2b0"][Math.min(2,h.e)]+'" stroke="#1b222b" stroke-width="2"/>').join("");
 const tx=(h,y,z,t,f)=>'<text x="'+X(h)+'" y="'+(Y(h)+y)+'" font-size="'+z+'"'+(f?' fill="'+f+'"':"")+'>'+t+'</text>';
 B.base.forEach((h,c)=>o+='<polygon points="'+pts(h)+'" fill="'+["#c4161c","#0a58ad"][c]+'" stroke="#fff" stroke-width="3"/>'+tx(h,7,20,"BASE"));
 B.obj.forEach((h,i)=>o+='<polygon points="'+pts(h)+'" fill="'+(["#c4161c","#0a58ad"][s.o[i]]||"#6b5310")+'" fill-opacity=".88" stroke="#ffd54a" stroke-width="4"/>'+tx(h,-2,26,i+1)+tx(h,20,17,OV[i]+" VP"));
 for(const h in s.up)o+='<path d="M'+(X(h)-19)+' '+(Y(h)+14)+'h38l-19 -32z" fill="#dfe5ec" stroke="#16202e" stroke-width="2"/>'+tx(h,11,19,"?","#16202e");
 for(const h in s.en)o+='<circle cx="'+X(h)+'" cy="'+Y(h)+'" r="18" fill="#f2c230" stroke="#16202e" stroke-width="2"/><path d="M'+(X(h)+3)+' '+(Y(h)-13)+'l-11 15h7l-3 11 12-15h-8z" fill="#c4161c"/>';
 s.g.forEach((g,c)=>g.forEach(h=>o+='<rect x="'+(X(h)-19)+'" y="'+(Y(h)-19)+'" width="38" height="38" rx="6" fill="'+["#c4161c","#0a58ad"][c]+'" stroke="#fff" stroke-width="2.5"/><path d="M'+(X(h)-12)+' '+(Y(h)+11)+'v-14h7v-7h10v7h7v14z" fill="#fff"/>'));
 const by={};s.m.forEach(x=>(by[x.p]=by[x.p]||[]).push(x));for(const h in by){const x=X(h),y=Y(h),n=by[h].length;o+='<g data-prt="'+(by[h][0].c?"b":"r")+'mine"><circle cx="'+x+'" cy="'+y+'" r="17" fill="#23272d" stroke="'+["#ff3b41","#3f9bff"][by[h][0].c]+'" stroke-width="5"/>'+[0,1,2,3].map(j=>'<path d="M'+x+' '+y+'l'+[0,24,0,-24][j]+' '+[-24,0,24,0][j]+'" stroke="#f2c230" stroke-width="4"/>').join("")+'<circle cx="'+x+'" cy="'+y+'" r="9" fill="#f2c230"/>'+(n>1?tx(h,7,18,n,"#16202e"):"")+'</g>'}
 s.w.forEach(r=>{if(r.p<0)return;const x=X(r.p),y=Y(r.p);o+='<g data-prt="'+r.k+'"><path d="M'+x+' '+(y-29)+'l27 29 -27 29 -27 -29z" fill="#1c222b" stroke="'+["#ff3b41","#3f9bff"][r.c]+'" stroke-width="5"/>'+tx(r.p,6,17,{"EX02-U01A":"BIT","EX02-U02A":"CRX","EX02-U03A":"ISV"}[r.k])+'</g>'});
 const L=LG();let mv=null;for(let i=L.length-1;i>=0&&i>L.length-14&&!L[i].hd;i--)if(L[i].f!=null){mv=L[i];break}
 if(mv)(mv.a||[mv.h]).forEach(h=>o+='<path d="M'+X(mv.f)+' '+Y(mv.f)+'L'+X(h)+' '+Y(h)+'" stroke="#fff" stroke-width="9" stroke-opacity=".8"/><path d="M'+X(mv.f)+' '+Y(mv.f)+'L'+X(h)+' '+Y(h)+'" stroke="'+(mv.a?"#ff2b2b":["#c4161c","#0a58ad"][mv.c])+'" stroke-width="5"'+(mv.a?"":' stroke-dasharray="12 8"')+'/>');
 s.u.forEach((u,i)=>{if(u.p<0)return;const x=X(u.p),y=Y(u.p),f=u.hp/E.U[u.k].hp,on=ST.filter(z=>u[z[0]]);
  o+='<g data-pru="'+i+'"><circle cx="'+x+'" cy="'+(y-3)+'" r="32" fill="#111"/><g clip-path="url(#prc'+i+')">'+face(u.k,x-32,y-35,64)+'</g><clipPath id="prc'+i+'"><circle cx="'+x+'" cy="'+(y-3)+'" r="29"/></clipPath><circle cx="'+x+'" cy="'+(y-3)+'" r="29" fill="none" stroke="'+["#ff3b41","#3f9bff"][u.c]+'" stroke-width="5"/>'+(i===s.act?'<circle cx="'+x+'" cy="'+(y-3)+'" r="35" fill="none" stroke="#ffd54a" stroke-width="5"/>':"")
   +'<rect x="'+(x-29)+'" y="'+(y+21)+'" width="58" height="19" rx="4" fill="#111"/><rect x="'+(x-28)+'" y="'+(y+22)+'" width="'+(56*f).toFixed(1)+'" height="17" rx="3" fill="'+(f>.5?"#277c3a":f>.25?"#a86200":"#c4161c")+'"/>'+tx(u.p,37,17,u.hp+(u.sh?" +"+u.sh:""))
   +(/ \d$/.test(u.nn)?'<circle cx="'+(x+24)+'" cy="'+(y+6)+'" r="12" fill="#fff" stroke="#16202e" stroke-width="2"/><text x="'+(x+24)+'" y="'+(y+12)+'" font-size="17" style="fill:#16202e">'+u.nn.slice(-1)+'</text>':"")
   +on.map((z,j)=>'<g transform="translate('+(x-13*on.length+26*j)+' '+(y-51)+')"><rect width="25" height="25" rx="5" fill="#8e2fb5" stroke="#fff" stroke-width="1.5"/><g class="prsi" transform="translate(2.5 2.5) scale(.83)">'+I(z[2]).replace(/<\/?svg[^>]*>/g,"")+'</g></g>').join("")+'</g>'});
 mk.forEach(h=>{const hit=q&&q.hit&&q.hit.includes(h);o+='<polygon class="'+(atk||hit?"t":"m")+(ai.includes(h)?" on":"")+'" data-prh="'+h+'" points="'+pts(h)+'"/>'+(hit?'<text class="prhit" x="'+X(h)+'" y="'+(Y(h)+8)+'" font-size="24">HIT</text>':"")});
 if(ai.length&&aim.h<0){const w=weap(mode),u=G.s.u[G.s.act];/* the whole area, so its shape is clear */const A=E.area(u.p,w,aim.d);A.forEach(h=>{if(!ai.includes(h))o+='<polygon class="ar" points="'+pts(h)+'"/>'})}
 e.innerHTML=o}

const dieH=(l)=>'<span class="prds">'+l.d.map(v=>'<i class="'+(v>=l.cr?"c":v===1?"m":v+(l.ac||0)>=4?"h":"")+'">'+v+'</i>').join("")+'</span>';
const line=l=>'<p class="'+(l.hd?"hd ":"")+(l.c===0?"lr":l.c===1?"lb":"")+'">'+(l.hd||l.c<0?"":'<b>'+(l.c===G.me?"You":"AI")+':</b> ')+(l.k?'plays <button class="prlc" data-prc="'+l.k+'" aria-label="See '+esc(CD[l.k].name)+'"><img src="img/'+l.k+'.jpg" alt=""><span>'+esc(CD[l.k].name)+'</span></button>':esc(l.t))+(l.d?dieH(l):"")+'</p>';
// cards the AI has played since my last turn, shown at the start of the next one
const recent=()=>{const L=LG(),o=[];let i=L.length-1;while(i>=0&&!L[i].hd)i--;for(i--;i>=0&&!(L[i].hd&&L[i].c===G.me);i--)if(L[i].k&&L[i].c!==G.me)o.unshift(L[i]);return o.length?'<div class="prlg prnew"><b>Played by the AI since your last turn</b>'+o.map(line).join("")+'</div>':""};
function top(){const s=S(),own=c=>s.o.map((x,i)=>x===c?i+1:0).filter(Boolean).join(", ");
 $i("prTop").innerHTML='<div class="prsc">'+[0,1].map(c=>'<div class="'+(c?"b":"r")+'"><b class="n">'+s.vp[c]+'</b><span><b>'+SIDE[c]+(c===G.me?" (you)":" (AI)")+'</b><small>'+(own(c)?"Objective "+own(c):"No Objectives")+' · '+s.hand[c].length+(s.hand[c].length===1?" card":" cards")+'</small></span></div>').join('<div class="ph"><b>Phase '+s.ph+'</b><small>of 2</small></div>')+'</div>'
  +'<div class="prtl" role="list" aria-label="Timeline, Phase '+s.ph+'">'+[...Array(10)].map((_,r)=>{const R=(s.ph-1)*10+r+1,l=s.u.map((u,i)=>[u,i]).filter(z=>z[0].t===R).sort((a,b)=>a[0].q-b[0].q);return '<div role="listitem" class="'+(s.act>=0&&s.t0===R?"on":"")+'"><small>'+(r+1)+'</small>'+l.map(([u,i])=>'<button class="'+(u.c?"b":"r")+(i===s.act?" now":"")+'" data-pru="'+i+'" aria-label="'+esc(u.nn)+', round '+(r+1)+'">'+face(u.k,0,0,"100%")+'</button>').join("")+'</div>'}).join("")+'</div>'
  +(s.ph===1&&s.u.some(u=>u.t>10&&!u.out)?'<p class="prn">In Phase 2: '+s.u.filter(u=>u.t>10&&!u.out).map(u=>u.nn+" (round "+(u.t-10)+")").join(", ")+'</p>':"")}

const stat=(a,b)=>'<span class="prst"><i>'+I(a)+b+'</i></span>',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const btn=(m,t,sub,off)=>'<button class="prb" data-prm=\''+esc(JSON.stringify(m)).replace(/'/g,"&#39;")+'\' aria-pressed="'+!!(mode&&same(m,mode))+'"'+(off?" disabled":"")+'><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':"")+'</button>';
// an ability of one of my units, offered as a response
const abQ=(id,d)=>{const u=S().u[d.u],w=/^Energy for/.test(d.n),a=w?CD[u.k].w.find(x=>/spend/.test(x.e||"")):ab(u.k,d.n)||{};return '<div><button class="prfb" data-pru="'+d.u+'" aria-label="See '+esc(u.nn)+'">'+face(u.k,0,0,76,"prf")+'</button><div><p class="dksy"><b>'+esc(u.nn)+'</b>: '+CW.tx(a.e||"")+(a.cost?' <small>Costs '+esc(a.cost.replace(/^(\w+) (\d)$/,"$2 $1"))+'</small>':"")+'</p><button class="go" data-prv="'+esc(id)+'">'+(w?"Spend 1 Energy":"Use "+esc(d.n))+'</button></div></div>'};
const ab=(k,n)=>CD[k].a.find(a=>a.n===n),pc=v=>v>=.995?"99%+":v<.005&&v>0?"under 1%":Math.round(v*100)+"%";
function actP(){const e=$i("prAct"),s=G.s,L=LG(),und='<button class="sec" data-pr="undo"'+(G.past.length?"":" disabled")+'>Undo</button>';let h="";
 const last=()=>{const o=[];for(let i=L.length-1,n=0;i>=0;i--,n++){if(n<4||L[i].k||L[i].hd)o.unshift(L[i]);if(L[i].hd)break}return '<div class="prlg">'+o.map(line).join("")+'</div>'};
 if(s.over){const w=E.winner(s),d=c=>'<tr><th class="'+(c?"b":"r")+'">'+SIDE[c]+(c===G.me?" (you)":" (AI)")+'</th><td>'+s.ovp[c]+'</td><td>'+s.kd[c]+'</td><td>'+s.res[c]+'</td><td>'+s.gd[c]+'</td><td><b>'+s.vp[c]+'</b></td></tr>';
  e.innerHTML='<h3>'+(w===G.me?"You win ":"The AI wins ")+Math.max(...s.vp)+' to '+Math.min(...s.vp)+'</h3>'+(s.vp[0]===s.vp[1]?'<p>Tied on VP. '+SIDE[w]+' activated last, so '+SIDE[w]+' wins.</p>':"")+'<div class="prtw"><table class="prt"><thead><tr><th></th><th>Objective VP</th><th>Units defeated</th><th>Rescued</th><th>Garrisons destroyed</th><th>VP</th></tr></thead><tbody>'+d(G.me)+d(1-G.me)+'</tbody></table></div><div class="acts"><button class="go" data-pr="again">Play again</button><button class="sec" data-pr="setup">Change squads or level</button>'+und+'</div>';return}
 if(view){const q=view.q;h='<h3>'+esc(q.t)+'</h3>'+(q.i?'<p>'+esc(q.i)+'</p>':"");
  if(q.k==="card")h+='<div class="prqc">'+q.o.map(k=>q.d&&q.d[k]?abQ(k,q.d[k]):'<div><button class="prth" data-prc="'+k+'" aria-label="Read '+esc(CD[k].name)+'"><img src="img/'+k+'.jpg" alt=""></button><div><p class="dksy">'+CW.tx(CD[k].e||"")+'</p><button class="go" data-prv="'+k+'">Play '+esc(CD[k].name)+'</button></div></div>').join("")+'</div>';
  if(q.k==="opt")h+='<div class="acts">'+q.o.map((k,i)=>'<button class="go" data-prv="'+k+'">'+esc(q.l[i])+'</button>').join("")+'</div>';
  if(q.k==="upg")h+='<div class="acts">'+q.o.map(k=>'<button class="go" data-prv="'+k+'">'+({sh:"Shield",sp:"Speed",st:"Strength"})[k]+'</button>').join("")+'</div>';
  if(q.k==="hex")h+='<p class="mute">Tap a highlighted hex on the board.'+(q.hit&&q.hit.length?" Hexes marked HIT cause a collision: 2 damage each.":"")+'</p>';
  h+='<div class="acts">'+(q.skip?'<button class="sec" data-pr="skip">'+(q.k==="card"?(q.d&&Object.keys(q.d).length?"Don’t use anything":"Don’t play a card"):/^(Push|Pull)/.test(q.t)?"Stop here":"Skip")+'</button>':"")+und+'</div>';e.innerHTML=last()+'<div class="prq">'+h+'</div>';show(e.querySelector(".prq"));return}
 if(!mine()){const u=s.act>=0&&s.u[s.act];e.innerHTML=last()+'<p class="mute" role="status">'+(u?esc(u.nn)+(think?" is thinking…":" is acting…"):"")+'</p><div class="acts">'+und+'</div>';return}
 const u=s.u[s.act],k=u.k,M=E.occ(s),en=E.engaged(s,u,u.p,M),mv=n=>Math.max(0,n-(en.length?1:0)),P=!!s.x.pr,me=G.me,none=w=>w.hx?!dirs(w).length:!targets(w).length;
 h='<div class="prh">'+face(k,0,0,44,"prf")+'<h3>'+esc(u.nn)+'</h3><button class="sec" data-pru="'+s.act+'">Card</button></div>';
 if(en.length)h+='<p class="prw"><b>Engaged</b> with '+en.map(x=>{const o=M.get(x);return o.g?"a Garrison":esc(s.u[o.i].nn)}).join(", ").replace(/, ([^,]*)$/," and $1")+'. Moves are 1 hex shorter, and attacks must include '+(en.length>1?"one of them":"it")+'.</p>';
 if(u.dis)h+='<p class="prw"><b>Disarmed.</b> Your next attack re-rolls its hits and has no crit effect.</p>';
 if(aim&&mode&&mode[0]==="atk"){const w=weap(mode),tg=E.tgts(s,u,w,u.p,aim.h,aim.d,M)||[],un=tg.map(x=>{const o=M.get(x);return o.i!==undefined?s.u[o.i]:{o:1,g:o.g,p:x,h:x}}),n=E.prof(s,u,w,u.p,un);
  h+='<div class="prq"><h3>'+esc(w.n)+(mode[2]?" ("+esc(CD[mode[2]].name)+")":"")+'</h3><p>'+n.st+' dice, Timeline '+w.tl+'</p>'+tg.map(x=>{const o=M.get(x),it=o.i===undefined,t=it?{p:x,hp:1,sh:0,fr:0}:s.u[o.i],d=E.odds(s,u,w,u.p,t,un);return '<p class="prod"><b>'+(o.g?"Garrison":it?NM[s.w[o.w].k]:esc(t.nn))+'</b> <span>'+pc(d.hit)+' of dice hit</span>'+(it?'<span>'+pc(d.kill)+' to destroy</span>':'<span>'+d.avg.toFixed(1)+' damage on average ('+t.hp+' HP left)</span><span>'+pc(d.kill)+' to defeat</span>')+'</p>'}).join("")+'<p class="mute">Before any Push, Pull, Response cards or abilities.</p><div class="acts"><button class="go" data-pr="fire">Attack</button>'+(w.hx&&dirs(w).length>1?'<button class="sec" data-pr="turn">Turn the area</button>':"")+'<button class="sec" data-pr="noaim">Cancel</button></div></div>';e.innerHTML=h;return}
 const hint=mode?{adv:"Tap a hex to Advance, or pick something else.",dash:"Tap a hex to Dash.",res:"Tap the Garrison to Rescue.",atk:"Tap a target on the board.",cmd:"Tap a hex to move up to 2.",card:"Tap a hex to move up to 2."}[mode[0]]:"";
 if(!P&&!s.x.adv)h+=recent();h+='<p class="prhint" role="status">'+(hint||(P?"Your Primary Action is done.":"Choose an action."))+'</p><div class="prbs">';
 h+=u.slow&&!s.x.adv?btn(["adv0"],"Clear Slow","Uses your Advance: 0 hexes"):btn(["adv"],"Advance "+mv(E.advN(u,s)),s.x.adv?"Done":"Free, once a turn",s.x.adv);
 const wb=(w0,m,t)=>{const w=E.eff(s,u,w0),n=E.prof(s,u,w,u.p,[]).st,no=P?"Primary Action done":none(w)?"No target from here":"";return btn(m,t,'<span class="prss">'+stat("tl",w.tl)+stat("rng",w.hx?"SP":w.rg)+stat("str",n)+'</span>'+(no?" "+no:""),!!no)};
 E.U[k].w.forEach((w,i)=>h+=wb(w,["atk",i],esc(w.n)));E.ATK.forEach(c=>{if(E.owner(c)===k&&E.can(s,me,c)&&S().hand[me].includes(c))h+=wb(E.CARDS[c],["atk",0,c],"Card: "+esc(CD[c].name))});
 const tl2='<span class="prss">'+stat("tl",2)+'</span>';h+=btn(["dash"],"Dash "+mv(E.dashN(u)),tl2+(P?" Primary Action done":""),P)+btn(["res"],"Rescue",tl2+(P?" Primary Action done":s.g[me].some(x=>E.dist(x,u.p)===1)?" 2 VP":" No Garrison next to you"),P||!s.g[me].some(x=>E.dist(x,u.p)===1))+btn(["nrg"],"Energize",tl2+(P?" Primary Action done":" Gain 1 Energy"),P);
 const NO={av:"Needs 2 Objectives",an:"After a Tail Blade attack",er:"No Rescues yet, or no damaged ally near",fi:"No Earth Federation ally within 4",mc:"No room, or no mines left",mp:"No Space Mine within 3",rm:"No Garrison within 3",mt:"No Upgrades to share within 3",ss:"No adjacent enemy to Fracture"},EX={ex:"3 damage to itself"};
 E.cmds(u).forEach(C=>{const ok=E.cmdOk(s,u,C.id);h+=btn(C.hex?["cmd",C.id,1]:["cmd",C.id],esc(C.n),ok?(C.e?"1 Energy":EX[C.id]||"Free"):s.x[C.id]?"Used this turn":C.e&&u.e<1?"Needs 1 Energy":NO[C.id]||"No target in range",!ok)});
 const ce=E.canEnd(s);h+='</div>'+(mode&&mode[0]==="cmd"?'<div class="acts"><button class="sec" data-pr="stay">Use it without moving</button></div>':"")+'<div class="acts prend"><button class="go" data-pr="end"'+(ce?"":" disabled")+'>End turn</button>'+und+(ce?"":'<small>'+(P?"Advance off your Base first.":"Attack, Dash, Rescue or Energize first.")+'</small>')+'</div>'+last();e.innerHTML=h}

// bring a new question into view when the page is scrolled somewhere else
let asked="";function show(e){const k=G.log.length+"|"+G.q.ans.length+"|"+view.q.t;if(k===asked)return;asked=k;const r=e.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight)e.scrollIntoView({block:view.q.k==="hex"&&r.top>60?"end":"center"})}
const TY={attack:"A",command:"C",response:"R"};
function handP(){const s=G.s,me=G.me,u=mine()&&!view?s.u[s.act]:null,hd=S().hand[me];
 $i("prHand").innerHTML='<h3>Your hand</h3>'+(hd.length?'<div class="prcs">'+hd.map(k=>{const t=CD[k].type,a=E.ATK.includes(k),ok=u&&(a?!s.x.pr&&E.owner(k)===u.k&&E.can(s,me,k)&&(E.CARDS[k].hx?dirs(E.CARDS[k]).length:targets(E.CARDS[k]).length):E.cardOk(s,u,k)&&u.p>=0),m=a?["atk",0,k]:k==="ST01-T14"?["card",k,1]:["card",k];
   return '<div class="ty-'+TY[t]+'"><button class="prth" data-prc="'+k+'" aria-label="Read '+esc(CD[k].name)+'"><img src="img/'+k+'.jpg" alt=""></button>'+(t==="response"||E.PRE[k]?'<small>You’ll be asked when it can be played</small>':'<button class="sec" data-prm=\''+JSON.stringify(m)+'\' aria-pressed="'+!!(mode&&same(m,mode))+'"'+(ok?"":" disabled")+'>'+(a?"Attack":"Play")+'</button>')+'</div>'}).join("")+'</div><p class="mute">One tactics card a turn. Tap a card to read it.</p>':'<p class="mute">No cards left in hand.</p>')}

// a unit card at playing-card size with everything on it right now beside it
function chips(u){const s=S(),K=E.U[u.k],c=(cl,ic,n,t,x)=>'<li class="'+cl+(n?"":" z")+'"><i>'+I(ic)+'</i><span>'+t+(x?'<small>'+x+'</small>':"")+'</span><b>'+n+'</b></li>',rd=u.t>20?"Done":"Round "+((u.t-1)%10+1)+(u.t>10&&s.ph===1?", Phase 2":"");
 return (/ \d$/.test(u.nn)?'<p class="prnm"><b>'+esc(u.nn)+'</b></p>':"")+'<div class="prhp"><b>'+u.hp+'</b><small>of '+K.hp+' HP</small><span class="bar"><i style="width:'+u.hp/K.hp*100+'%"></i></span></div><p>'+(u.rf?"Reinforcement<br>":"")+(u.p<0?"In Reserve":"Level "+B.H[u.p].e)+'<br>'+(s.act>=0&&s.u[s.act]===u?"<b>Acting now</b>":rd)+'</p><ul>'+c("str","str",u.st,"Strength")+c("spd","spd",u.sp,"Speed")+c("shd","shd",u.sh+u.sd,"Shield",u.sd?u.sd+" used":"")+c("en","en",u.e,"Energy")+(u.mn!==undefined?'<li'+(u.mn?"":' class="z"')+'><span>Space Mines left</span><b>'+u.mn+'</b></li>':"")+s.w.filter(r=>s.u[r.o]===u).map(r=>'<li><span>'+NM[r.k]+'</span><b>'+(r.p<0?"Off":"On")+'</b></li>').join("")+ST.filter(z=>u[z[0]]).map(z=>'<li class="st"><i>'+I(z[2])+'</i><span>'+({slow:"Slowed",dis:"Disarmed",fr:"Fractured"})[z[0]]+'</span></li>').join("")+'</ul>'+(ST.some(z=>u[z[0]])?"":'<small class="mute">No status effects</small>')}
const ART={};let artQ="";function arts(){const ks=[...new Set(S().u.map(u=>u.k))].filter(k=>!ART[k]),z=ks.join();if(!z||z===artQ)return;artQ=z;Promise.all(ks.map(k=>PCARD.art(k).then(a=>ART[k]=a))).then(()=>{if(tab==="prac"&&G&&$i("prUn"))unitsP(true)})}
function card(k){return '<div class="prpc">'+PCARD.html(k,ART[k]||"")+'</div>'}
let shown="";function unitsP(full){const e=$i("prUn"),c=side==="me"?G.me:1-G.me,L=S().u.map((u,i)=>[u,i]).filter(z=>z[0].c===c&&!z[0].out),sg=c+L.map(z=>z[0].k+z[1]).join();arts();
 if(full||sg!==shown){shown=sg;e.innerHTML='<h3>Units</h3><div class="segc" role="group" aria-label="Whose units">'+[["me","Your units"],["ai","AI’s units"]].map(x=>'<button data-prs="'+x[0]+'" aria-pressed="'+(side===x[0])+'">'+x[1]+'</button>').join("")+'</div><p class="mute">'+esc(G.nm[c])+'</p><div class="prus">'+L.map(([u,i])=>'<div class="pru" data-i="'+i+'"><button class="prcb" data-pru="'+i+'" aria-label="Enlarge '+esc(u.nn)+'">'+card(u.k)+'</button><div class="prsd"></div></div>').join("")+'</div><div id="prPl"></div>';e.querySelectorAll(".pcd").forEach(PCARD.fit)}
 L.forEach(([u,i])=>{const d=e.querySelector('.pru[data-i="'+i+'"] .prsd');if(d)d.innerHTML=chips(u)});
 const s=S(),pl=s.disc[c];$i("prPl").innerHTML='<h3>'+(side==="me"?"Cards you’ve played":"Cards the AI has played")+'</h3>'+(side==="ai"?'<p class="mute">The AI has '+s.hand[c].length+' hidden in hand.</p>':"")+(pl.length?'<div class="prcs">'+pl.map(k=>'<div class="ty-'+TY[CD[k].type]+'"><button class="prth" data-prc="'+k+'" aria-label="Read '+esc(CD[k].name)+'"><img src="img/'+k+'.jpg" alt=""></button></div>').join("")+'</div>':'<p class="mute">None yet.</p>')}
function zoom(i){const u=S().u[i],k=u.k;dlg(u.nn,'<div class="gh"><strong>'+esc(CD[k].name)+'</strong><button class="sm" data-a="lbx">Close</button></div><div class="prz">'+card(k)+'<div class="prsd">'+chips(u)+'</div></div><p class="acts"><button class="sec" data-prf="'+k+'">Printed card and rulings</button></p>');
 const p=document.querySelector("#lb .pcd");PCARD.fit(p);const w=document.querySelector("#lb .prz").clientWidth;p.parentNode.style.zoom=Math.max(.8,Math.min(1.7,(w>520?w-150:w)/p.offsetWidth)).toFixed(3)}
// a Remote Weapon System or Space Mine
function token(k){const m=/mine$/.test(k),c=CD[m?"DX01-U10A":k];dlg(c.name,'<div class="gh"><strong>'+esc(c.name)+'</strong><button class="sm" data-a="lbx">Close</button></div>'+(m?'<p class="dksy">'+CW.tx(c.e)+'</p>':'<p>1 HP, worth 2 VP. It doesn’t block movement or Line of Sight, but no unit can stop on it.</p>'+c.a.map(a=>'<p class="dksy"><b>'+esc(a.n)+'</b>: '+CW.tx(a.e)+'</p>').join("")))}
function logP(){const e=$i("prLog"),b=e.querySelector(".prll");const L=LG();b.innerHTML=L.map(line).join("");b.scrollTop=1e9}
function paint(){if(tab!=="prac"||!G||!$i("prBd"))return;arm=false;top();bd();actP();handP();unitsP();logP();$i("prQuit").textContent="End this game"}

// ---------- the page ----------
const seg=(l,cur,a)=>'<div class="segc" role="group">'+l.map(x=>'<button data-pro="'+a+'" data-v="'+x[0]+'"'+(x[2]?' class="'+x[2]+'"':"")+' aria-pressed="'+(x[0]===cur)+'">'+x[1]+'</button>').join("")+'</div>';
const sqRow=q=>'<p class="prsq">'+q.u.map(k=>'<button data-prc="'+k+'" aria-label="Read '+esc(NM[k])+'">'+face(k,0,0,52,"prf")+'<small>'+NM[k]+'</small></button>').join("")+'</p>';
function sqPick(key,t,L){const id=set[key],q=pickSq(id,L),o=l=>l.map(x=>'<option value="'+esc(x.id)+'"'+(q&&x.id===q.id?" selected":"")+'>'+esc(x.name)+'</option>').join(""),a=L.filter(x=>!x.rec),b=L.filter(x=>x.rec);
 return '<label class="prsl">'+t+'<select data-prq="'+key+'">'+(a.length?'<optgroup label="Your squads">'+o(a)+'</optgroup>':"")+'<optgroup label="Recommended squads">'+o(b)+'</optgroup><option value="rand"'+(q?"":" selected")+'>Random</option></select></label>'+(q?sqRow(q):'<p class="mute">Picks one of the squads in this list when the game starts.</p>')}
function setup(){const all=squads(),L=all.filter(q=>!q.no),no=all.filter(q=>q.no);return '<h2>Practice v AI</h2><p>Play a full 3v3 game of '+esc(SCNR.n)+' against the computer. It works offline, and nothing here is saved to your History or Stats.</p><div class="card"><h3>Squads</h3>'+sqPick("mq","Your squad",L)+sqPick("aq","AI’s squad",L)+(no.length?'<details class="prno"><summary>'+no.length+(no.length===1?" saved squad":" saved squads")+' can’t be used here</summary><ul>'+no.map(q=>'<li><b>'+esc(q.name)+'</b>: '+esc(q.no)+'</li>').join("")+'</ul></details>':"")+'</div><div class="card"><h3>Your colour</h3>'+seg([[0,"Red","red"],[1,"Blue","blue"]],set.me,"me")+'<p class="mute">Red starts at the top of the map, Blue at the bottom.</p></div><div class="card"><h3>AI level</h3>'+seg(LV,set.lv,"lv")+'<p class="mute">'+{easy:"Makes sensible moves, but not always good ones. Best for learning the rules.",normal:"Picks the best turn it can see right now.",hard:"Plays out its best turns several moves ahead before it chooses. It can’t see your hand."}[set.lv]+'</p></div><div class="acts"><button class="go" data-pr="start">Start game</button></div><p class="mute">Practice has every 3v3 unit and tactics card. More scenarios and 5v5 are on the way.</p>'}
function page(){if(!G)return setup();
 return '<h2>Practice v AI</h2><div class="prg"><div class="prl"><div id="prTop"></div><svg id="prBd" viewBox="0 0 '+VW+' '+VH+'" role="group" aria-label="Game board"></svg></div><div class="prr"><div class="card" id="prAct"></div><div class="card" id="prHand"></div></div></div><div class="card" id="prUn"></div><div class="card" id="prLog"><h3>Game log</h3><div class="prll" tabindex="0" role="log" aria-label="Everything that has happened"></div></div><p class="mute">'+esc(SCNR.n)+', AI level '+LV.find(l=>l[0]===G.lv)[1]+'. Your game is kept on this phone until you end it.</p><div class="acts"><button class="sec" data-pr="quit" id="prQuit">End this game</button></div>'}
function after2(){if(!G)return;makeBoard();if(G.q&&!view)commit(G.q.a,G.q.ans);
 unitsP(true);if(!mode)auto();paint();if(!G.q&&!G.s.over&&!mine())loop()}
document.addEventListener("click",e=>{if(tab!=="prac")return;const q=s=>e.target.closest(s);let b;
 if(b=q("[data-prh]"))return tap(+b.dataset.prh);if(b=q("[data-pru]"))return zoom(+b.dataset.pru);if(b=q("[data-prt]"))return token(b.dataset.prt);if(b=q("[data-prf]")){const k=b.dataset.prf;lbx();return CV.open(k)}
 if(b=q("[data-prc]")){const k=b.dataset.prc,l=G&&!/-U/.test(k)?[b.classList.contains("prlc")?LG().filter(x=>x.k).map(x=>x.k):[],S().hand[G.me],...S().disc].find(x=>x.includes(k)):0;return CV.open(k,l||[k])}
 if(b=q("[data-prs]")){side=b.dataset.prs;return unitsP(true)}if(b=q("[data-pro]")){set[b.dataset.pro]=b.dataset.pro==="me"?+b.dataset.v:b.dataset.v;return R()}
 if(b=q("[data-prv]"))return answer(view&&view.q.k==="opt"?+b.dataset.prv:b.dataset.prv);
 if(b=q("[data-prm]")){if(!mine()||view)return;const m=JSON.parse(b.dataset.prm);aim=null;if(m[0]==="nrg")return act(m);if(m[0]==="adv0")return act(["adv",G.s.u[G.s.act].p]);if((m[0]==="cmd"||m[0]==="card")&&!m[2])return act(m);
  mode=mode&&same(m,mode)?null:m;paint();if(mode){const t=$i("prBd").getBoundingClientRect();if(t.bottom<innerHeight*.45)$i("prBd").scrollIntoView({block:"start"})}return}
 b=q("[data-pr]");if(!b)return;const a=b.dataset.pr;
 if(a==="undo")return undo();if(a==="skip")return answer(null);if(a==="start"||a==="again")return fresh();if(a==="setup"){G=null;view=null;store();return R()}
 if(a==="quit"){if(!arm&&!G.s.over){arm=true;b.textContent="Tap again to end this game";return}run++;G=null;view=null;mode=null;think=false;store();R();return scrollTo(0,0)}
 if(a==="noaim"){aim=null;return paint()}if(a==="turn"){const d=dirs(weap(mode)).map(x=>x[0]);aim.d=d[(d.indexOf(aim.d)+1)%d.length];return paint()}
 if(a==="fire"){const m=mode,x=aim;return act(["atk",m[1],x.h,x.d,m[2]||null,null])}if(a==="stay")return act([mode[0],mode[1]]);
 if(a==="end"&&mine()&&!view&&E.canEnd(G.s)){snap();commit(["end"]);mode=null;aim=null;store();paint();return loop()}});
document.addEventListener("change",e=>{const t=e.target;if(tab==="prac"&&t.dataset&&t.dataset.prq){set[t.dataset.prq]=t.value;R();const f=document.querySelector('[data-prq="'+t.dataset.prq+'"]');if(f)f.focus()}});
window.PRAC={page,after:after2};
