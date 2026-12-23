// Practice v AI: the rules of the game and the computer player. No page code in here (that is practice.js).
// Loaded as a module the first time Practice is opened, by a worker for the AI's thinking, and by tools/practice-test.mjs.
// Rules: Core Rulebook v1.3 and Bandai's Q&A (Rules tab). Stage 1 covers the six ST01 units, the eighteen ST01
// tactics cards and Sleeping Leviathan. Card effects are written by hand below (WX, step, card, attack): a new card
// must be added here before it can be used, and FULL lists the ones that are.
// How choices work: the engine calls ask() whenever a player has a choice in the middle of something (a Response card,
// where to Push). For the AI, ask() returns the AI's own pick. For the person it throws an Ask; the page shows the
// question, then runs the same step again from the same position and the same dice with the answers so far (run()).
export const FULL=["ST01-U01","ST01-U02","ST01-U03","ST01-U04","ST01-U05","ST01-U06"].concat([...Array(18)].map((_,i)=>"ST01-T"+String(i+1).padStart(2,"0")));
export const NM={"ST01-U01":"Gundam","ST01-U02":"Wing Zero","ST01-U03":"Barbatos","ST01-U04":"Char’s Zaku II","ST01-U05":"Epyon","ST01-U06":"Vidar"};
const UPN={sh:"Shield",sp:"Speed",st:"Strength"},END=20;

// ---------- dice: a seeded generator, so a step can be run again with the same rolls ----------
let rs=(Math.random()*4294967296)|0;
export const setSeed=n=>{rs=n|0},getSeed=()=>rs;
const rnd=()=>{rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const d10=()=>1+Math.floor(rnd()*10);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// ---------- board ----------
const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
export let B=null;
export function board(m,ov){const H=m.hex.map(h=>({c:h[0],r:h[1],e:h[2],q:h[0],s:h[1]-((h[0]-(h[0]&1))>>1)})),id={},ax={},n=H.length,D=new Uint8Array(n*n);
 H.forEach((h,i)=>{id[h.c+","+h.r]=i;ax[h.q+","+h.s]=i});
 const P=s=>s?s.split(" ").map(k=>id[k]):[];
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){const q=H[a].q-H[b].q,s=H[a].s-H[b].s;D[a*n+b]=(Math.abs(q)+Math.abs(s)+Math.abs(q+s))/2}
 const nb=H.map(h=>DIRS.map(d=>ax[(h.q+d[0])+","+(h.s+d[1])]).filter(x=>x!==undefined));
 return B={H,n,D,nb,ax,id,ls:new Map,base:[P(m.tok.Br)[0],P(m.tok.Bb)[0]],gar:[P(m.tok.Gr),P(m.tok.Gb)],up:P(m.tok.U),en:P(m.tok.E),obj:P(m.tok.O),imp:new Set(P(m.tok.X)),ov}}
export const dist=(a,b)=>B.D[a*B.n+b];
export const el=h=>B.H[h].e;
// hexes between two centres, as pairs: where the line runs exactly between two hexes the actor picks either (Q3)
function line(a,b){const k=a*B.n+b;let v=B.ls.get(k);if(v)return v;const A=B.H[a],C=B.H[b],N=dist(a,b)*8,seen=new Set;v=[];
 const at=(t,e)=>{const q=A.q+(C.q-A.q)*t+e,s=A.s+(C.s-A.s)*t+e*2,z=-q-s;let rq=Math.round(q),r2=Math.round(s),rz=Math.round(z);const x=Math.abs(rq-q),y=Math.abs(r2-s),w=Math.abs(rz-z);if(x>y&&x>w)rq=-r2-rz;else if(y>w)r2=-rq-rz;const h=B.ax[rq+","+r2];return h===undefined?-1:h};
 for(let i=1;i<N;i++){const p=[at(i/N,1e-4),at(i/N,-1e-4)];if(p.some(h=>h===a||h===b))continue;const id=p.join();if(!seen.has(id)){seen.add(id);v.push(p)}}
 B.ls.set(k,v);return v}

// ---------- cards ----------
export let CD=null;export const U={},CARDS={};
// weapon effects: cb = crit [Damage +N], per = +1 per crit (max 4), x2 = crit rolls 2 more dice, noSh = deactivates Shields,
// pull = Pull 1 before the roll, dash = Dash at TL 0 after, mv = crit Move 2 ignoring Engagement, rep = crit repeats the attack,
// ally = Strength per ally within 3, cap = captures an Objective, slow / dis / frac = crit puts that status on the target
const WX={"Vulcan Guns":{x2:1},"Beam Saber/ST01-U01":{noSh:1,cb:2},"Beam Saber/ST01-U02":{mv:1},"Twin Buster Rifle":{per:1},"Rex Claws":{slow:1},"Tail Blade":{pull:1,cb:1},
 "Heat Hawk":{frac:1},"Zaku Bazooka":{dash:1,cb:2},"Heat Rod":{pull:1,dis:1},"Beam Sword":{cb:1},"Handguns":{rep:1},"Burst Saber":{cb:2},
 "Beam Rifle/ST01-T01":{ally:2,cb:2},"Beam Sword/ST01-T11":{cb:1},"110mm Rifle/ST01-T12":{dis:1,cap:1}};
const OWN={"ST01-T01":"ST01-U01","ST01-T02":"ST01-U02","ST01-T03":"ST01-U03","ST01-T10":"ST01-U04","ST01-T11":"ST01-U05","ST01-T12":"ST01-U06"};
export const ATK=["ST01-T01","ST01-T11","ST01-T12"],owner=k=>OWN[k]||"";
export function load(cd){CD=cd;const W=(k,w)=>({n:w.n,tl:w.s[0],rg:w.s[1]==="SP"?0:w.s[1],st:w.s[2],hx:w.hx?w.hx.map(([q,h])=>[q,(h-q)/2]):null,fx:WX[w.n+"/"+k]||WX[w.n]||{}});
 FULL.forEach(k=>{const c=cd[k];if(c.hp)U[k]={k,n:NM[k],hp:c.hp,vp:c.vp,tl:c.tl,w:c.w.map(w=>W(k,w)),hover:(c.a||[]).some(a=>a.n==="Hover")};else if(c.w&&c.w.length)CARDS[k]=W(k,c.w[0])})}
const rot=([q,s],n)=>{for(let i=0;i<n;i++)[q,s]=[-s,q+s];return[q,s]};
export const area=(...a)=>aoe(...a);
const aoe=(from,w,d)=>{const h=B.H[from];return w.hx.map(p=>{const[q,s]=rot(p,d);return B.ax[(h.q+q)+","+(h.s+s)]}).filter(x=>x!==undefined)};

// ---------- state (plain JSON) ----------
// u: units {k card, c side (0 red, 1 blue), hp, p hex or -1 in Reserve, t round 1-20, q stack order, e Energy, sh/sd active and used Shields,
// sp Speed, st Strength, slow, dis, fr}. g Garrisons, o Objective owners, up face-down Upgrades, en Energy on the board, cu cards played this activation
export function start(sq,decks){const s={u:[],g:[B.gar[0].slice(),B.gar[1].slice()],o:B.obj.map(()=>-1),up:{},en:{},vp:[0,0],res:[0,0],lo:[],gd:[0,0],kd:[0,0],hand:[[],[]],deck:[[],[]],disc:[[],[]],last:-1,ph:1,seq:0,over:false,ovp:[0,0],n:0,act:-1,cu:[0,0],x:{},t0:0};
 sq.forEach((l,c)=>l.forEach(k=>s.u.push({k,c,hp:U[k].hp,p:-1,t:U[k].tl,q:s.seq++,e:0,sh:0,sd:0,sp:0,st:0,slow:0,dis:0,fr:0})));
 // Upgrades: 5 Shield, 5 Strength and 5 Speed shuffled together, one face down on each Upgrade spot. Nobody sees the ones left over (s.lo)
 s.lo=shuffle(["sh","st","sp"].flatMap(k=>Array(5).fill(k)));B.up.forEach(h=>s.up[h]=s.lo.pop());B.en.forEach(h=>s.en[h]=1);
 decks.forEach((d,c)=>{s.deck[c]=shuffle(d.slice());s.hand[c]=s.deck[c].splice(0,3)});return s}
const two=a=>[a[0].slice(),a[1].slice()];
export const clone=s=>({...s,u:s.u.map(u=>({...u})),g:two(s.g),o:s.o.slice(),up:{...s.up},en:{...s.en},lo:s.lo.slice(),vp:s.vp.slice(),res:s.res.slice(),gd:s.gd.slice(),kd:s.kd.slice(),hand:two(s.hand),deck:two(s.deck),disc:two(s.disc),ovp:s.ovp.slice(),cu:s.cu.slice(),x:{...s.x}});

// ---------- log and choices ----------
let LOG=null;export const log=f=>{LOG=f};
const say=(c,t,x)=>{if(LOG)LOG({t,c,...x})};
let HUM=-1,ANS=[],AP=0;
export class Ask extends Error{constructor(q,s){super("ask");this.q=q;this.s=s}}
// q: {k:"hex"|"card"|"upg", t: question, o: options, skip: may say no, i: detail}
function ask(s,c,q,def){if(!q.o.length)return null;if(c!==HUM)return def();if(!q.skip&&q.o.length===1)return q.o[0];if(AP<ANS.length)return ANS[AP++];q.c=c;throw new Ask(q,s)}
// Runs f(state) for the person playing side c. Returns {s} when done, or {q, s, log} when a choice is needed:
// call again with the same s0, seed and the answers so far.
export function run(s0,seed,c,ans,f){const s=clone(s0),L=[],o=LOG;setSeed(seed);HUM=c;ANS=ans;AP=0;LOG=x=>L.push(x);
 try{const r=f(s);return{s,log:L,r}}catch(e){if(e instanceof Ask)return{q:e.q,s,log:L};throw e}finally{HUM=-1;ANS=[];LOG=o}}

// ---------- who is where ----------
export function occ(s){const m=new Map;m.set(B.base[0],{c:0,b:1});m.set(B.base[1],{c:1,b:1});s.g.forEach((g,c)=>g.forEach(h=>m.set(h,{c,g:1})));s.u.forEach((u,i)=>{if(u.p>=0&&!B.base.includes(u.p))m.set(u.p,{c:u.c,i})});return m}
export const engaged=(s,u,p,m)=>B.nb[p].filter(h=>{const o=m.get(h);return o&&o.c!==u.c&&!o.b&&el(h)===el(p)});
// legal end hexes for a move of "bud" hexes. Engaged: 1 less. Going up costs 1 more per level, going down nothing.
// Jumping: from raised ground, enemies on lower hexes don't block and only hexes above the starting level cost more.
export function reach(s,u,p,bud,m,noEng){const K=U[u.k];if(!noEng&&engaged(s,u,p,m).length)bud--;if(bud<=0)return[];const se=el(p),best=new Map([[p,0]]);let fr=[p];
 while(fr.length){const nx=[];for(const a of fr){const ca=best.get(a);for(const h of B.nb[a]){let c=ca+1;if(!K.hover)c+=Math.max(0,el(h)-Math.max(el(a),se));if(c>bud||(best.has(h)&&best.get(h)<=c))continue;if(B.imp.has(h)&&!K.hover)continue;const o=m.get(h);if(o&&o.c!==u.c&&!(se>0&&el(h)<se&&!o.b))continue;best.set(h,c);nx.push(h)}}fr=nx}
 return[...best.keys()].filter(h=>h!==p&&!m.has(h)&&!B.imp.has(h))}
export function los(c,a,b,m,ign){if(dist(a,b)<=1)return true;const ea=el(a),eb=el(b),mx=Math.max(ea,eb),df=ea!==eb;
 const open=h=>{if(h<0)return false;const e=el(h);if(e>mx||(df&&e>=mx))return false;const o=m.get(h);return!(o&&o.c!==c&&e===mx&&!(ign&&!o.b))};
 return line(a,b).every(p=>open(p[0])||open(p[1]))}
export const advN=u=>u.slow?0:3+u.sp,dashN=u=>2+(u.k==="ST01-U04"?1:0);

// ---------- effects ----------
const vp=(s,c,n,why)=>{s.vp[c]+=n;say(c,why+" (+"+n+" VP)")};
export const can=(s,c,k)=>!s.cu[c]&&s.hand[c].includes(k);
function use(s,c,k){s.hand[c].splice(s.hand[c].indexOf(k),1);s.disc[c].push(k);s.cu[c]=1;say(c,"plays "+CD[k].name,{k})}
function hurt(s,u,n){if(n<=0||u.p<0)return;const b=Math.min(n,u.sh);u.sh-=b;u.sd+=b;n-=b;if(b)say(u.c,NM[u.k]+"’s Shields stop "+b);u.hp=Math.max(0,u.hp-n);if(u.hp>0)return;
 if(u.k==="ST01-U03"&&can(s,u.c,"ST01-T03")&&ask(s,u.c,{k:"card",o:["ST01-T03"],skip:1,t:"Barbatos would be defeated"},()=>"ST01-T03")){use(s,u.c,"ST01-T03");u.hp=1;say(u.c,"Barbatos stays up on 1 HP");
  const r=reach(s,u,u.p,2,occ(s)),h=ask(s,u.c,{k:"hex",o:r,skip:1,t:"Iron-Blooded Tenacity: Move up to 2"},()=>bestHex(s,u,r));if(h!=null&&h>=0)go(s,u,h,"moves");
  const t=adj(s,u),x=ask(s,u.c,{k:"hex",o:t,skip:1,t:"Rex Claws at Timeline 0: choose a target"},()=>adjBest(s,u));if(x!=null&&x>=0&&u.p>=0)attack(s,u,U[u.k].w[0],x,0,{free:1});return}
 s.kd[1-u.c]++;u.p=-1;u.hp=U[u.k].hp;u.slow=u.dis=u.fr=0;u.t+=2;u.q=s.seq++;vp(s,1-u.c,U[u.k].vp,"defeats "+NM[u.k])}
function boom(s,h,c){for(const e of[0,1]){const i=s.g[e].indexOf(h);if(i>=0){s.g[e].splice(i,1);s.gd[1-e]++;vp(s,1-e,2,e===c?"scores for a lost Garrison":"destroys a Garrison");return}}}
const hurtHex=(s,h,n,c)=>{if(s.g[1-c].includes(h))return boom(s,h,c);const u=s.u.find(x=>x.p===h&&x.c!==c);if(u)hurt(s,u,n)};
function land(s,u){const h=u.p,t=s.up[h];if(t){delete s.up[h];u[t]++;say(u.c,NM[u.k]+" picks up a "+UPN[t]+" Upgrade")}if(s.en[h]){delete s.en[h];u.e++;say(u.c,NM[u.k]+" picks up Energy")}}
function go(s,u,h,w){const f=u.p;u.p=h;say(u.c,w,{f,h});land(s,u)}
const ups=x=>["st","sh","sp"].filter(k=>k==="sh"?x.sh+x.sd:x[k]);
// destroy 1 Upgrade: whoever uses the effect picks which (Q136)
function rip(s,x,by){const o=ups(x);const t=ask(s,by,{k:"upg",o,t:"Destroy which Upgrade on "+NM[x.k]+"?"},()=>o[0]);if(!t)return;if(t==="sh"){x.sh?x.sh--:x.sd--}else x[t]--;say(by,"destroys a "+UPN[t]+" Upgrade on "+NM[x.k])}
// Push / Pull, one hex at a time. The player using it picks each hex; a hex that is higher or occupied means a collision (2 damage to everyone in it)
function shove(s,u,src,n,pull,by){let any=0;for(let i=0;i<n&&u.p>=0;i++){const d=dist(u.p,src);if(pull&&d<=1&&el(u.p)>=el(src))return;const m=occ(s),o=B.nb[u.p].filter(h=>pull?dist(h,src)<d:dist(h,src)>d);if(!o.length)return;
  const hit=h=>m.has(h)||el(h)>el(u.p),mine=h=>{const x=m.get(h);return x&&x.c===by&&!x.b};
  const def=()=>{let h=o.find(h=>hit(h)&&!mine(h));if(h===undefined)h=o.find(h=>!hit(h));return h===undefined?null:h};
  const h=ask(s,by,{k:"hex",o,skip:1,t:(pull?"Pull ":"Push ")+NM[u.k]+" "+(n>1?"("+(i+1)+" of "+n+")":"1 hex"),hit:o.filter(hit)},def);if(h==null)return;
  if(hit(h)){const x=m.get(h);say(by,NM[u.k]+" collides: 2 damage");if(x&&x.g)boom(s,h,by);hurt(s,u,2);if(x&&x.i!==undefined)hurt(s,s.u[x.i],2);return}
  if(!any){any=1;say(by,(pull?"Pulls ":"Pushes ")+NM[u.k])}u.p=h;land(s,u)}}

// ---------- attacks ----------
const xOf=(s,u)=>s.act>=0&&s.u[s.act]===u?s.x:{};
// Strength and crit floor for an attack made from a hex
export function prof(s,u,w,from,ta){const x=xOf(s,u),f=w.fx;let st=w.st+u.st+(x.str||0),cr=u.k==="ST01-U02"?7:9;
 if(u.k==="ST01-U03"){const d=U[u.k].hp-u.hp;st+=(d>=6)+(d>=12)}if(w.n==="Beam Saber"&&x.fc)st+=s.res[u.c];
 if(f.ally)st+=f.ally*s.u.filter(o=>o.c===u.c&&o!==u&&o.p>=0&&dist(o.p,from)<=3&&los(u.c,from,o.p,occ(s))).length;
 if(u.k==="ST01-U05"&&ta.some(t=>t.slow||t.dis||t.fr))st+=2;return{st,cr}}
export const accOf=(s,u,from,h)=>h<0||from<0?0:(xOf(s,u).acc||0)+Math.sign(el(from)-el(h));
export const isHit=(v,acc,cr)=>v!==1&&(v>=cr||v+acc>=4);
// enemy hexes an attack would hit, or null if it isn't allowed
export function tgts(s,u,w,from,h,dir,m){let L;
 if(w.hx)L=aoe(from,w,dir).filter(x=>{const o=m.get(x);return o&&o.c!==u.c&&!o.b&&los(u.c,from,x,m,true)});
 else{const d=dist(from,h),o=m.get(h);if(d>w.rg||d<1||!o||o.c===u.c||o.b||!los(u.c,from,h,m))return null;L=[h]}
 if(!L.length)return null;const E=engaged(s,u,from,m);return E.length&&!L.some(x=>E.includes(x))?null:L}
const pay=(s,u,n)=>{u.t+=n;u.q=s.seq++};
const tname=t=>t.g?"a Garrison":NM[t.u.k];
export function attack(s,u,w,h,dir,o){o=o||{};const m=occ(s),c=u.c,e=1-c,f=w.fx,X=xOf(s,u),L=tgts(s,u,w,u.p,h,dir,m);if(!L)return 0;
 if(!o.free)pay(s,u,w.tl);const T=L.map(x=>{const i=m.get(x);return i.g?{g:1,h:x}:{u:s.u[i.i]}}),un=T.filter(t=>t.u);
 say(c,(o.free?"":"")+"attacks "+T.map(tname).join(" and ")+" with "+w.n,{f:u.p,a:L});
 // Before Attack Roll: attacker, then defender
 let bonus=0;if(f.pull)un.forEach(t=>shove(s,t.u,u.p,1,true,c));
 const pre=["ST01-T16","ST01-T08"].filter(k=>can(s,c,k));if(pre.length){const k=ask(s,c,{k:"card",o:pre,skip:1,t:"Before you roll: play a card?"},()=>pre.includes(o.boost)?o.boost:null);
  if(k){use(s,c,k);if(k==="ST01-T16")bonus=3;else{bonus=2;un.forEach(t=>rip(s,t.u,c))}}}
 let red=null,redN=0;const strength=()=>prof(s,u,w,u.p,un.map(t=>t.u)).st+bonus;
 if(un.length&&can(s,e,"ST01-T17")){const big=un.slice().sort((a,b)=>U[b.u.k].vp-U[a.u.k].vp)[0],n=strength();
  if(ask(s,e,{k:"card",o:["ST01-T17"],skip:1,t:NM[u.k]+" is about to roll "+n+" dice against "+T.map(tname).join(" and ")},()=>n*.75>=big.u.hp*.7||n>=8?"ST01-T17":null)){use(s,e,"ST01-T17");redN=2;
   const hs=un.map(t=>t.u.p),x=ask(s,e,{k:"hex",o:hs,t:"Neutralize: who takes 2 less damage?"},()=>big.u.p);red=(un.find(t=>t.u.p===x)||big).u;rip(s,u,e)}}
 const P=prof(s,u,w,u.p,un.map(t=>t.u));let R=[];for(let i=0;i<Math.max(0,P.st+bonus);i++)R.push(d10());say(c,"rolls "+R.length+" dice",{d:R.slice(),cr:P.cr});
 const acc=t=>accOf(s,u,u.p,t.g?t.h:t.u.p);let plus=0,noc=false;const qb={};
 const cb=()=>{const k=noc?0:R.filter(v=>v>=P.cr).length;return k?(f.cb||0)+(f.per?Math.min(4,k):0):0};
 const raw=t=>Math.max(0,R.filter(v=>isHit(v,acc(t),P.cr)).length+cb()+plus-(t.u&&t.u===red?redN:0)-(t.u&&qb.u===t.u?3:0));
 const net=t=>{let d=raw(t);if(t.u.fr&&d>=3)d+=3;return Math.max(0,d-t.u.sh)};
 // After Attack Roll: attacker (then Disarm), then defender
 if(f.noSh)un.forEach(t=>{if(t.u.sh)say(c,NM[t.u.k]+"’s Shields are deactivated");t.u.sd+=t.u.sh;t.u.sh=0});
 if(X.rip)un.forEach(t=>rip(s,t.u,c));
 if(f.cap){const ob=B.obj.filter((q,i)=>s.o[i]!==c&&T.some(t=>dist(q,t.g?t.h:t.u.p)<=1)),q=ask(s,c,{k:"hex",o:ob,t:"Claiming Vengeance: capture which Objective?"},()=>ob.slice().sort((a,b)=>B.ov[B.obj.indexOf(b)]-B.ov[B.obj.indexOf(a)])[0]);if(q!=null){const i=B.obj.indexOf(q);s.o[i]=c;say(c,"captures Objective "+(i+1))}}
 if(un.length&&can(s,c,"ST01-T18")&&ask(s,c,{k:"card",o:["ST01-T18"],skip:1,t:"You rolled "+R.join(", "),i:un.map(t=>tname(t)+" takes "+net(t)+" of "+t.u.hp+" HP").join(". ")+"."},()=>{const w0=un.filter(t=>net(t)>=t.u.hp).length;plus=1;const w1=un.filter(t=>net(t)>=t.u.hp).length;plus=0;return w1>w0?"ST01-T18":null})){use(s,c,"ST01-T18");plus=1}
 if(u.dis){const a=Math.max(...T.map(acc));R=R.map(v=>isHit(v,a,P.cr)?d10():v);noc=true;u.dis=0;say(c,"is Disarmed: re-rolls the hits, no crit effect",{d:R.slice(),cr:P.cr})}
 if(un.length&&can(s,e,"ST01-T09")){const best=un.slice().sort((a,b)=>(net(b)>=b.u.hp)-(net(a)>=a.u.hp)||net(b)-net(a))[0];
  if(ask(s,e,{k:"card",o:["ST01-T09"],skip:1,t:NM[u.k]+" rolled "+R.join(", "),i:un.map(t=>tname(t)+" will take "+net(t)+" of "+t.u.hp+" HP").join(". ")+"."},()=>{const d=net(best);return d>=best.u.hp?(d-3<best.u.hp?"ST01-T09":null):d>=5?"ST01-T09":null})){use(s,e,"ST01-T09");
   const x=ask(s,e,{k:"hex",o:un.map(t=>t.u.p),t:"Quick Block: who takes 3 less damage?"},()=>best.u.p);qb.u=(un.find(t=>t.u.p===x)||best).u}}
 // crit effects, then damage
 const crit=noc?0:R.filter(v=>v>=P.cr).length;if(crit&&f.x2){const x=[d10(),d10()];R.push(...x);say(c,"crit: rolls 2 more dice",{d:x,cr:P.cr})}
 const dm=T.map(t=>{let d=raw(t);if(t.u&&t.u.fr&&d>=3){d+=3;t.u.fr=0;say(e,NM[t.u.k]+" is Fractured: 3 more damage")}return d});
 say(c,T.map((t,i)=>t.g?(dm[i]?"hits the Garrison":"misses the Garrison"):dm[i]+" damage to "+tname(t)).join(", ")+(crit?" (crit)":""));
 if(crit)un.forEach(t=>{if(f.slow)t.u.slow=1;if(f.dis)t.u.dis=1;if(f.slow||f.dis)say(c,(f.slow?"Slows ":"Disarms ")+tname(t))});
 T.forEach((t,i)=>{if(t.g){if(dm[i]&&s.g[e].includes(t.h))boom(s,t.h,c)}else hurt(s,t.u,dm[i])});
 // After Combat Damage
 if(crit&&f.frac)un.forEach(t=>{if(t.u.p>=0){t.u.fr=1;say(c,"Fractures "+tname(t))}});
 if(u.k==="ST01-U02"&&u.p>=0&&un.some(t=>t.u.p>=0)&&can(s,c,"ST01-T02")&&ask(s,c,{k:"card",o:["ST01-T02"],skip:1,t:"Deal 2 more damage to each target, and 2 to Wing Zero?",i:un.filter(t=>t.u.p>=0).map(t=>tname(t)+" has "+t.u.hp+" HP").join(". ")+". Wing Zero has "+u.hp+" HP."},()=>u.hp>4&&un.some(t=>t.u.p>=0&&t.u.hp+t.u.sh<=2)?"ST01-T02":null)){use(s,c,"ST01-T02");un.forEach(t=>hurt(s,t.u,2));hurt(s,u,2)}
 if(u.p<0)return crit;
 if(f.dash){const r=reach(s,u,u.p,dashN(u),occ(s)),x=ask(s,c,{k:"hex",o:r,skip:1,t:"Zaku Bazooka: Dash at Timeline 0"},()=>bestHex(s,u,r));if(x!=null&&x>=0){go(s,u,x,"Dashes at Timeline 0");kick(s,u)}}
 if(f.mv&&crit&&u.p>=0){const r=reach(s,u,u.p,2,occ(s),true),x=ask(s,c,{k:"hex",o:r,skip:1,t:"Crit: Move up to 2"},()=>bestHex(s,u,r));if(x!=null&&x>=0)go(s,u,x,"moves 2 (crit)")}
 if(f.rep&&crit&&!o.rep){const t=T[0];if(t.g?s.g[e].includes(t.h):t.u.p>=0){say(c,"crit: repeats the attack at Timeline 0");attack(s,u,w,t.g?t.h:t.u.p,dir,{free:1,rep:1})}}
 return crit}
export const adj=(s,u)=>{const m=occ(s);return B.nb[u.p].filter(h=>{const o=m.get(h);return o&&o.c!==u.c&&!o.b})};
const adjBest=(s,u)=>{const m=occ(s);let b=null,v=-1;for(const h of adj(s,u)){const o=m.get(h),x=o.g?2:U[s.u[o.i].k].vp*(1.4-s.u[o.i].hp/U[s.u[o.i].k].hp);if(x>v){v=x;b=h}}return b};
function kick(s,u){if(u.k!=="ST01-U04"||u.p<0)return;const h=ask(s,u.c,{k:"hex",o:adj(s,u),skip:1,t:"Char Kick: deal 1 damage to an adjacent enemy"},()=>adjBest(s,u));if(h!=null){say(u.c,"Char Kick: 1 damage");hurtHex(s,h,1,u.c)}}

// ---------- the Timeline ----------
export function next(s){for(;;){const lo=Math.min(...s.u.map(u=>u.t));
  if(s.ph===1&&lo>10){score(s);s.ph=2;for(const c of[0,1])s.hand[c].push(...s.deck[c].splice(0,3));say(-1,"Phase 2: both players draw 3 cards",{hd:1});continue}
  if(lo>END){if(!s.over){score(s);s.over=true}return-1}
  const top=[0,1].map(c=>{let b=-1;s.u.forEach((u,i)=>{if(u.c===c&&u.t===lo&&(b<0||u.q<s.u[b].q))b=i});return b});
  if(top[0]<0)return top[1];if(top[1]<0)return top[0];if(s.last>=0)return top[1-s.last];
  let a,b;do{a=d10();b=d10()}while(a===b);say(-1,"Roll to act first: Red "+a+", Blue "+b);return top[a>b?0:1]}}
function score(s){B.obj.forEach((_,i)=>{const c=s.o[i];if(c>=0){s.ovp[c]+=B.ov[i];vp(s,c,B.ov[i],"scores Objective "+(i+1))}})}
export const winner=s=>s.vp[0]>s.vp[1]?0:s.vp[1]>s.vp[0]?1:s.last;
export function begin(s,i){const u=s.u[i];s.cu=[0,0];s.x={};s.act=i;s.t0=u.t;say(u.c,NM[u.k]+", round "+((u.t-1)%10+1),{hd:1});if(u.sd){u.sh+=u.sd;u.sd=0}if(u.p<0){u.p=B.base[u.c];say(u.c,"deploys")}}
// may the person end the turn now? A Primary Action is needed, and a unit can't stay on its Base
export function canEnd(s){const u=s.u[s.act];if(u.p<0)return true;if(!s.x.pr)return false;return u.p!==B.base[u.c]||!!s.x.adv||!reach(s,u,u.p,advN(u),occ(s)).length}
export function finish(s){const u=s.u[s.act];
 if(u.p>=0&&!s.x.pr){pay(s,u,2);u.e++;s.x.pr=1;say(u.c,"Energizes")}
 if(u.p===B.base[u.c]){const r=reach(s,u,u.p,3,occ(s),true);if(r.length)go(s,u,bestOf(s,u,r),"moves off its Base");else u.p=-1}
 if(u.p>=0)B.obj.forEach((h,i)=>{if(dist(h,u.p)>1||s.o[i]===u.c)return;let a=0,e=0;s.u.forEach(o=>{if(o.p>=0&&dist(o.p,h)<=1)o.c===u.c?a++:e++});if(a>e){const n=s.o[i]<0;s.o[i]=n?u.c:-1;say(u.c,(n?"captures":"neutralises")+" Objective "+(i+1))}});
 s.last=u.c;s.n++;s.act=-1}

// ---------- one action. Returns false when it isn't allowed ----------
// ["adv",hex] ["dash",hex] ["nrg"] ["res",hex] ["atk",weapon,hex,dir,card,boost] ["cmd",id,hex] ["card",key,hex]
export const CMD={"ST01-U01":{id:"fc",n:"Frenzied Charge",hex:1,e:1},"ST01-U02":{id:"fp",n:"Full Power",e:1},"ST01-U03":{id:"ex",n:"Alaya-Vijnana Exertion",hex:1},"ST01-U04":{id:"cm",n:"Checkmate",e:1},"ST01-U05":{id:"ne",n:"No Escape",e:1},"ST01-U06":{id:"he",n:"Hunter's Edge",e:1}};
export function step(s,a){const u=s.u[s.act];if(!u||u.p<0)return false;const c=u.c,m=occ(s);switch(a[0]){
 case"adv":{if(s.x.adv)return false;if(u.slow){s.x.adv=1;u.slow=0;say(c,"is Slowed: Advances 0 hexes");return true}if(!reach(s,u,u.p,advN(u),m).includes(a[1]))return false;s.x.adv=1;go(s,u,a[1],"Advances");return true}
 case"dash":{if(s.x.pr||!reach(s,u,u.p,dashN(u),m).includes(a[1]))return false;s.x.pr=1;pay(s,u,2);go(s,u,a[1],"Dashes");kick(s,u);return true}
 case"nrg":if(s.x.pr)return false;s.x.pr=1;pay(s,u,2);u.e++;say(c,"Energizes");return true;
 case"res":{if(s.x.pr||dist(u.p,a[1])!==1||!s.g[c].includes(a[1]))return false;s.x.pr=1;pay(s,u,2);s.g[c].splice(s.g[c].indexOf(a[1]),1);s.res[c]++;vp(s,c,2,"Rescues a Garrison");if(u.k==="ST01-U01"){u.e++;say(c,"Escape from Side 7: gains 1 Energy")}return true}
 case"atk":{if(s.x.pr)return false;const w=a[4]?CARDS[a[4]]:U[u.k].w[a[1]];if(a[4]&&(!can(s,c,a[4])||OWN[a[4]]!==u.k))return false;if(!tgts(s,u,w,u.p,a[2],a[3],m))return false;s.x.pr=1;if(a[4])use(s,c,a[4]);s.x.did=w.n;attack(s,u,w,a[2],a[3],{boost:a[5]});return true}
 case"cmd":return cmd(s,u,a,m);case"card":return card(s,u,a,m)}return false}
export function cmdOk(s,u,id){if(s.x[id])return false;const E=["fc","fp","cm","ne","he","an"].includes(id);if(E&&u.e<1)return false;
 if(id==="an")return u.k==="ST01-U03"&&s.x.did==="Tail Blade"&&adj(s,u).length>0;if(id==="av")return u.k==="ST01-U06"&&s.o.filter(x=>x===u.c).length>=2;if(id==="ne")return foes(s,u).length>0;if(id==="he")return adj(s,u).some(h=>s.u.some(x=>x.p===h))||adj(s,u).length>0;return CMD[u.k].id===id}
const foes=(s,u)=>{const m=occ(s);return s.u.filter(x=>x.c!==u.c&&x.p>=0&&!x.slow&&dist(x.p,u.p)<=2&&los(u.c,u.p,x.p,m)).map(x=>x.p)};
const byVp=(s,L)=>L.slice().sort((a,b)=>{const v=h=>{const x=s.u.find(o=>o.p===h);return x?U[x.k].vp:1};return v(b)-v(a)})[0];
function cmd(s,u,a,m){const c=u.c,id=a[1];if(!cmdOk(s,u,id))return false;const E=()=>{u.e--;s.x[id]=1};switch(id){
 case"fp":E();s.x.str=(s.x.str||0)+3;say(c,"uses Full Power: Strength +3");return true;
 case"cm":E();s.x.acc=2;s.x.rip=1;say(c,"uses Checkmate: Accuracy +2");return true;
 case"fc":{if(a[2]!=null&&!reach(s,u,u.p,2,m).includes(a[2]))return false;E();if(a[2]!=null)go(s,u,a[2],"uses Frenzied Charge and moves");return true}
 case"ex":{s.x.ex=1;say(c,"uses Alaya-Vijnana Exertion: 3 damage to itself");hurt(s,u,3);if(u.p>=0&&a[2]!=null&&reach(s,u,u.p,2,occ(s)).includes(a[2]))go(s,u,a[2],"moves");return true}
 case"av":{s.x.av=1;s.x.str=(s.x.str||0)+1;say(c,"uses Alaya-Vijnana Type E: Strength +1");if(a[2]!=null&&reach(s,u,u.p,2,m).includes(a[2]))go(s,u,a[2],"moves");return true}
 case"ne":{const L=foes(s,u),h=ask(s,c,{k:"hex",o:L,t:"No Escape: Slow which enemy?"},()=>byVp(s,L)),t=s.u.find(x=>x.p===h);E();t.slow=1;say(c,"No Escape: Slows "+NM[t.k]);return true}
 case"he":{const L=adj(s,u),h=ask(s,c,{k:"hex",o:L,t:"Hunter’s Edge: which enemy?"},()=>byVp(s,L)),t=s.u.find(x=>x.p===h);E();say(c,"uses Hunter’s Edge");if(!t){boom(s,h,c);return true}shove(s,t,u.p,2,false,c);hurt(s,t,1);return true}
 case"an":{const L=adj(s,u),h=ask(s,c,{k:"hex",o:L,t:"Annihilate: choose a target for Rex Claws"},()=>adjBest(s,u));E();say(c,"uses Annihilate");attack(s,u,U[u.k].w[0],h,0,{free:1});return true}}return false}
const fracs=(s,u)=>s.u.filter(x=>x.c!==u.c&&x.p>=0&&!x.fr&&dist(x.p,u.p)===1).map(x=>x.p);
export function cardOk(s,u,k){const c=u.c;if(!can(s,c,k)||ATK.includes(k)||CD[k].type!=="command")return false;if(k==="ST01-T10")return u.k==="ST01-U04";if(k==="ST01-T04")return fracs(s,u).length>0;if(k==="ST01-T05")return u.hp<U[u.k].hp;if(k==="ST01-T06")return s.res[c]>=3;return true}
function card(s,u,a,m){const c=u.c,k=a[1];if(!cardOk(s,u,k))return false;switch(k){
 case"ST01-T04":{const L=fracs(s,u),h=ask(s,c,{k:"hex",o:L,t:"Armor Shatter: Fracture which enemy?"},()=>byVp(s,L));use(s,c,k);const t=s.u.find(x=>x.p===h);t.fr=1;say(c,"Fractures "+NM[t.k]);return true}
 case"ST01-T05":use(s,c,k);u.hp=Math.min(U[u.k].hp,u.hp+4);say(c,NM[u.k]+" Repairs to "+u.hp+" HP");return true;
 case"ST01-T06":use(s,c,k);u.e+=2;return true;case"ST01-T07":use(s,c,k);u.sp++;return true;case"ST01-T13":use(s,c,k);u.sh++;return true;case"ST01-T15":use(s,c,k);u.st++;return true;
 case"ST01-T14":if(!reach(s,u,u.p,2,m).includes(a[2]))return false;use(s,c,k);go(s,u,a[2],"moves");return true;
 case"ST01-T10":{use(s,c,k);const r=reach(s,u,u.p,dashN(u),m),h=ask(s,c,{k:"hex",o:r,skip:1,t:"Crimson Execution: Dash up to "+dashN(u)},()=>{if(adj(s,u).length)return null;const n=r.filter(h=>B.nb[h].some(q=>s.u.some(x=>x.c!==c&&x.p===q)));return n.length?n[0]:bestHex(s,u,r)});
  if(h!=null&&h>=0){go(s,u,h,"Dashes at Timeline 0");kick(s,u)}if(u.p<0)return true;const L=adj(s,u),x=ask(s,c,{k:"hex",o:L,skip:1,t:"Heat Hawk at Timeline 0: choose a target"},()=>adjBest(s,u));if(x!=null)attack(s,u,U[u.k].w[0],x,0,{free:1});return true}}return false}

// ---------- chances ----------
const PM={};function binom(n,p){const k=n+"|"+p;if(PM[k])return PM[k];let a=[1];for(let i=0;i<n;i++){const b=new Array(a.length+1).fill(0);a.forEach((x,j)=>{b[j]+=x*(1-p);b[j+1]+=x*p});a=b}return PM[k]=a}
const hitP=(s,u,from,h,cr)=>{const a=accOf(s,u,from,h);let n=0;for(let d=1;d<=10;d++)if(isHit(d,a,cr))n++;return n/10};
// exact chance of each result against one target, before anyone plays a card
export function odds(s,u,w,from,x,T){const P=prof(s,u,w,from,T||[x]),ph=hitP(s,u,from,x.p,P.cr),pc=(11-P.cr)/10,n=P.st,sh=w.fx.noSh?0:x.sh,out={dice:n,hit:ph,avg:0,kill:0};
 const add=(k,q)=>{let d=k;if(x.fr&&d>=3)d+=3;d=Math.max(0,d-sh);out.avg+=q*d;if(d>=x.hp)out.kill+=q};
 if(u.dis){binom(n,Math.round(ph*ph*100)/100).forEach((q,k)=>add(k,q));return out}
 const C=binom(n,pc);for(let k=0;k<=n;k++){const H=binom(n-k,Math.round((ph-pc)/(1-pc)*1e4)/1e4);for(let j=0;j<=n-k;j++){const q=C[k]*H[j],base=k+j+(k?(w.fx.cb||0)+(w.fx.per?Math.min(4,k):0):0);if(k&&w.fx.x2)binom(2,ph).forEach((z,i)=>add(base+i,q*z));else add(base,q)}}
 return out}

// ---------- the AI: every value is in VP ----------
const W0={tl:.85,dmg:.75,obj:.75,near:.22,gar:.1,up:1.1,en:.9,risk:.1,card:1};
const left=s=>s.ph===1?2:1,objVal=(s,i)=>B.ov[i]*W0.obj*(left(s)===2?1.5:1);
// how good is it to end the turn on hex h?
function posVal(s,u,h,m){const c=u.c;let v=0,nd=0,g=9,en=99;if(s.up[h])v+=W0.up;if(s.en[h])v+=W0.en;
 B.obj.forEach((ob,i)=>{const d=dist(ob,h);if(d<=1){let a=1,e=0;for(const o of s.u)if(o!==u&&o.p>=0&&dist(o.p,ob)<=1)o.c===c?a++:e++;v+=a>e?(s.o[i]!==c?objVal(s,i)*(s.o[i]<0?1:.9):.8):.4}else if(s.o[i]!==c)nd=Math.max(nd,B.ov[i]*W0.near/(1+d*.5))});v+=nd*2;
 for(const x of s.g[c])g=Math.min(g,dist(x,h));if(g<9)v+=W0.gar*(5-Math.min(5,g));
 for(const o of s.u)if(o.c!==c&&o.p>=0){const d=dist(o.p,h);en=Math.min(en,d);let best=0;for(const q of U[o.k].w)if(d<=(q.hx?3:q.rg)+3)best=Math.max(best,(q.st+o.st)*.7/Math.max(q.tl,2)*2.5);if(best)v-=W0.risk*U[u.k].vp*Math.min(1.3,best/(u.hp+u.sh))}
 if(en<99)v-=.05*en;return v+.15*el(h)}
const bestOf=(s,u,r)=>{let b=r[0],v=-1e9;for(const h of r){const x=posVal(s,u,h);if(x>v){v=x;b=h}}return b};
const bestHex=(s,u,r)=>{let b=null,v=posVal(s,u,u.p);for(const h of r){const x=posVal(s,u,h);if(x>v){v=x;b=h}}return b};
function atkVal(s,u,w,from,h,dir,m,ex){const L=tgts(s,u,w,from,h,dir,m);if(!L)return null;const c=u.c,T=L.map(x=>{const o=m.get(x);return o.g?{g:1,h:x}:{u:s.u[o.i],h:x}}),P=prof(s,u,w,from,T.filter(t=>t.u).map(t=>t.u)),n=P.st+(ex||0),pc=(11-P.cr)/10,any=u.dis?0:1-Math.pow(1-pc,n);let v=0;
 for(const t of T){let ph=hitP(s,u,from,t.h,P.cr);if(u.dis)ph*=ph;const D=binom(n,Math.round(ph*100)/100);if(t.g){v+=2*(1-D[0]);continue}
  const x=t.u,K=U[x.k],cb=Math.round(any*((w.fx.cb||0)+(w.fx.per?Math.min(4,n*pc/any):0)))||0,sh=w.fx.noSh?0:x.sh;let pk=0,ed=0;D.forEach((q,k)=>{let d=k+cb;if(x.fr&&d>=3)d+=3;d-=sh;if(d>=x.hp)pk+=q;else if(d>0)ed+=q*d});
  v+=pk*(K.vp+2.2+(B.obj.some(o=>dist(o,x.p)<=1)?1.5:0))+ed/K.hp*K.vp*W0.dmg+(1-pk)*any*((w.fx.slow?.5:0)+(w.fx.dis?1.2:0)+(w.fx.frac&&!x.fr?1.2:0));if(w.fx.cap)B.obj.forEach((o,i)=>{if(dist(o,x.p)<=1&&s.o[i]!==c)v+=objVal(s,i)})}
 return v}
// what the unit could do as its Primary Action from a hex
function prims(s,u,from,m){const c=u.c,o=[],ws=U[u.k].w.map((q,i)=>[q,i,null]);for(const k of ATK)if(OWN[k]===u.k&&can(s,c,k))ws.push([CARDS[k],0,k]);
 for(const[q,i,cd]of ws){const cost=q.tl*W0.tl+(cd?W0.card*.6:0),add=(h,d)=>{const v=atkVal(s,u,q,from,h,d,m);if(v==null)return;let b=v-cost,bo=null;if(!cd&&!s.cu[c]&&v>1.5)for(const[k,x]of[["ST01-T16",3],["ST01-T08",2]])if(s.hand[c].includes(k)){const y=atkVal(s,u,q,from,h,d,m,x)-cost-W0.card*1.3;if(y>b){b=y;bo=k}}
   const an=q.n==="Tail Blade"&&u.e>0;if(an)b+=1.2;if(q.fx.rep)b+=v*.25;o.push({v:b,a:["atk",i,h,d,cd,bo],an})};
  if(q.hx)for(let d=0;d<6;d++)add(-1,d);else{for(const x of s.u)if(x.c!==c&&x.p>=0&&dist(from,x.p)<=q.rg)add(x.p,0);let g=0;for(const h of s.g[1-c])if(g<2&&dist(from,h)<=q.rg){add(h,0);g++}}}
 for(const h of s.g[c])if(dist(h,from)===1){o.push({v:2+(u.k==="ST01-U01"?.8:0)-2*W0.tl,a:["res",h]});break}
 o.push({v:W0.en*(u.e?.3:1)-2*W0.tl,a:["nrg"]});return o}
function around(s,u){const m=occ(s);m.delete(u.p);const b=B.base[u.c];if(u.p===b)m.set(b,{c:u.c,b:1});return m}
// Advance and a Primary Action, in either order, or a Dash
function core(s,lite,dash){const u=s.u[s.act],c=u.c,from=u.p,base=B.base[c],m=around(s,u),out=[],mem=new Map,PV=h=>{let v=mem.get(h);if(v===undefined){v=h===base?-5:posVal(s,u,h);mem.set(h,v)}return v};
 const adv=s.x.adv||u.slow?[]:reach(s,u,from,advN(u),m),slow=u.slow&&!s.x.adv?[["adv",from]]:[],tail=q=>q.an?[q.a,["cmd","an"]]:[q.a];let bA=from;for(const h of adv)if(PV(h)>PV(bA))bA=h;
 for(const q of prims(s,u,from,m)){out.push({v:q.v+PV(bA),st:[...slow,...tail(q),...(bA!==from?[["adv",bA]]:[])]});if(bA!==from&&from!==base)out.push({v:q.v+PV(from),st:tail(q)})}
 const by=adv.map(h=>[PV(h),h]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),ds=lite?by.slice(0,dash?14:10):adv;
 for(const h of ds)for(const q of prims(s,u,h,m))out.push({v:PV(h)+q.v,st:[["adv",h],...tail(q)]});
 if(dash){const gap=h=>Math.min(99,...B.obj.filter((_,i)=>s.o[i]!==c).map(o=>dist(o,h))),far=ds.slice().sort((a,b)=>gap(a)-gap(b)).slice(0,3);
  for(const h of new Set([from,...by.slice(0,lite?3:6),...far]))for(const d of reach(s,u,h,dashN(u),m))out.push({v:PV(d)+(h!==from&&(s.up[h]||s.en[h])?1:0)-2*W0.tl,st:[...(h!==from?[["adv",h]]:slow),["dash",d]]})}
 return out}
// every sensible turn for the active unit, best first
export function plans(s,lite){const u=s.u[s.act],c=u.c,out=core(s,lite,true),pre=[],C=k=>can(s,c,k),L=LOG;
 if(u.e>0){if(u.k==="ST01-U02")pre.push([["cmd","fp"],-W0.en]);if(u.k==="ST01-U04")pre.push([["cmd","cm"],-W0.en]);if(u.k==="ST01-U05"&&foes(s,u).length)pre.push([["cmd","ne"],.5-W0.en]);if(u.k==="ST01-U06"&&adj(s,u).length)pre.push([["cmd","he"],1.6-W0.en])}
 for(const[k,v]of[["ST01-T15",2.2],["ST01-T13",1.5],["ST01-T07",1.2]])if(C(k))pre.push([["card",k],v-W0.card]);
 if(C("ST01-T05")&&U[u.k].hp-u.hp>=4)pre.push([["card","ST01-T05"],4/U[u.k].hp*U[u.k].vp*W0.dmg+.4-W0.card]);if(cardOk(s,u,"ST01-T06"))pre.push([["card","ST01-T06"],2*W0.en-W0.card]);
 if(cardOk(s,u,"ST01-T10")&&s.u.some(x=>x.c!==c&&x.p>=0&&dist(x.p,u.p)<=4))pre.push([["card","ST01-T10"],3.2-W0.card]);if(cardOk(s,u,"ST01-T04"))pre.push([["card","ST01-T04"],1.9-W0.card]);
 const mv=[];if(u.k==="ST01-U01"&&u.e>0)mv.push(["cmd","fc",-W0.en]);if(u.k==="ST01-U03"&&u.hp>6)mv.push(["cmd","ex",-1.5]);if(cmdOk(s,u,"av"))mv.push(["cmd","av",.3]);if(C("ST01-T14"))mv.push(["card","ST01-T14",-W0.card]);
 for(const q of mv)reach(s,u,u.p,2,occ(s)).map(h=>[posVal(s,u,h),h]).sort((a,b)=>b[0]-a[0]).slice(0,lite?2:5).forEach(x=>pre.push([[q[0],q[1],x[1]],q[2]]));
 LOG=null;const seed=rs;for(const[a,v]of lite?pre.slice(0,3):pre){const z=clone(s);if(step(z,a)&&z.u[z.act].p>=0)for(const x of core(z,lite,false))out.push({v:x.v+v,st:[a,...x.st]})}LOG=L;rs=seed;
 return out.sort((a,b)=>b.v-a.v)}
export const bad={n:0,ok:0};
// carry out one part of an AI turn. If its Advance is no longer possible (the attack changed the board) it picks the best one left
export function act(s,a){if(step(s,a)){bad.ok++;return true}if(a[0]==="adv"){const u=s.u[s.act],r=u.p<0||s.x.adv?[]:reach(s,u,u.p,advN(u),occ(s)),h=u.p===B.base[u.c]?r.length?bestOf(s,u,r):null:r.length?bestHex(s,u,r):null;if(h!=null)return step(s,["adv",h]);return false}if(a[0]!=="cmd")bad.n++;return false}
export function exec(s,st){for(const a of st){if(s.u[s.act].p<0)break;act(s,a)}finish(s)}
// the whole board as VP, for looking ahead
function judge(s,c){const f=c=>{let v=s.vp[c];if(!s.over){B.obj.forEach((_,i)=>{if(s.o[i]===c)v+=B.ov[i]*(left(s)===2?1.35:.9)});for(const u of s.u)if(u.c===c){const K=U[u.k];v+=Math.max(0,END+1-u.t)*W0.tl-(1-u.hp/K.hp)*K.vp*W0.dmg+u.st*1.6+(u.sh+u.sd)*1.1+u.sp*.8+u.e*W0.en-u.slow*.4-u.dis*1.2-u.fr*1.2;if(u.p>=0)v+=posVal(s,u,u.p)*.5}v+=s.hand[c].length*W0.card}return v};return f(c)-f(1-c)}
// what the AI may not know is shuffled first: the rival's hand, both decks and the face-down Upgrades
function guess(s,c){const g=clone(s),e=1-c,n=g.hand[e].length,pool=shuffle([...g.hand[e],...g.deck[e]]);g.hand[e]=pool.splice(0,n);g.deck[e]=pool;shuffle(g.deck[c]);const ks=Object.keys(g.up),t=shuffle([...ks.map(k=>g.up[k]),...g.lo]);ks.forEach(k=>g.up[k]=t.pop());g.lo=t;return g}
export function search(s,K,N,D,ms){const c=s.u[s.act].c,L=LOG,t0=Date.now(),seen=new Set,cand=[];LOG=null;
 for(const p of plans(s,false)){const k=JSON.stringify(p.st);if(!seen.has(k)){seen.add(k);cand.push(p)}if(cand.length>=K)break}
 const sc=cand.map(()=>0);let n=0;for(;n<N&&!(n>1&&ms&&Date.now()-t0>ms);n++){const base=guess(s,c);cand.forEach((p,i)=>{const g=clone(base);exec(g,p.st);for(let d=0;d<D;d++){const j=next(g);if(j<0)break;begin(g,j);exec(g,plans(g,true)[0].st)}if(g.over)sc[i]+=g.vp[c]-g.vp[1-c]+(winner(g)===c?15:-15);else sc[i]+=judge(g,c)})}
 LOG=L;let b=0;const val=i=>sc[i]/n+cand[i].v*.15;sc.forEach((_,i)=>{if(val(i)>val(b))b=i});return cand[b].st}
// Easy: any reasonable turn. Normal: the best-looking turn. Hard: tries its six best turns against 12 possible futures
export function think(s,lv,ms){if(lv==="hard")return search(s,6,12,6,ms);const p=plans(s,lv==="easy");if(lv!=="easy")return p[0].st;const k=p.filter(x=>x.v>p[0].v-3).slice(0,25);return k[Math.floor(rnd()*k.length)].st}

// ---------- worker: the page sends the position, this sends back the turn ----------
if(typeof WorkerGlobalScope!=="undefined"&&self instanceof WorkerGlobalScope)self.onmessage=e=>{const d=e.data;if(d.cd){load(d.cd);board(d.map,d.ov);return}self.postMessage({id:d.id,st:think(d.s,d.lv,d.ms)})};
