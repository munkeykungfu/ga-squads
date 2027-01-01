// Practice v AI: the rules of the game and the computer player. No page code in here (that is practice.js).
// Loaded as a module the first time Practice is opened, by a worker for the AI's thinking, and by tools/practice-test.mjs.
// Rules: Core Rulebook v1.3 and Bandai's Q&A (Rules tab). Covers every unit, Carrier, tactics card and scenario.
// Card effects are written by hand below (WX, CN, attack, cmd, card): a new card must be added here before it can be used, and FULL lists the ones that are.
// How choices work: the engine calls ask() whenever a player has a choice in the middle of something (a Response card,
// where to Push). For the AI, ask() returns the AI's own pick. For the person it throws an Ask; the page shows the
// question, then runs the same step again from the same position and the same dice with the answers so far (run()).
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
// m: a map from map3d-data.js. sc: the scenario's sc from scenarios.js (o Objective VP, cr supply crates, flip, nb node bonus, pl pulses)
// car: scenarios with Carriers have no Bases; it holds where each side's Carrier starts, as {m middle hex, d the way its front points}. kp: Kycilia's Command Post, tw: Command Towers
// wet / fog: hexes in Water and Minovsky Particles, it: Interaction Points, cr: where the supply crates start (Azure Fang, which has no other Objectives), bs: every Base hex
export function board(m,sc){sc=sc||{};const H=m.hex.map(h=>({c:h[0],r:h[1],e:h[2],w:h[5],q:h[0],s:h[1]-((h[0]-(h[0]&1))>>1)})),id={},ax={},n=H.length,D=new Uint8Array(n*n);
 H.forEach((h,i)=>{id[h.c+","+h.r]=i;ax[h.q+","+h.s]=i});
 const P=s=>s?s.split(" ").map(k=>id[k]):[];
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){const q=H[a].q-H[b].q,s=H[a].s-H[b].s;D[a*n+b]=(Math.abs(q)+Math.abs(s)+Math.abs(q+s))/2}
 const nb=H.map(h=>DIRS.map(d=>ax[(h.q+d[0])+","+(h.s+d[1])]).filter(x=>x!==undefined));
 const tk=[P(m.tok.Br),P(m.tok.Bb)],base=sc.car?[[],[]]:tk,car=sc.car?tk.map(helm):null,O=P(m.tok.O),on=w=>new Set(H.map((h,i)=>h.w===w?i:-1).filter(i=>i>=0));
 function helm(L){const mid=h=>Math.hypot(H[h].c-m.nc/2,H[h].r-m.nr/2);const at=L.find(h=>L.every(x=>x===h||D[x*n+h]===1)),o=L.filter(h=>h!==at),d=h=>DIRS.findIndex(d=>d[0]===H[h].q-H[at].q&&d[1]===H[h].s-H[at].s),A=o.map(d);return{m:at,d:o.length>2?A.find(x=>[2,3,4].every(k=>A.includes((x+k)%6))):A[mid(o[0])<mid(o[1])?0:1]}}
 return B={H,n,D,nb,ax,id,ls:new Map,ft:new Map,sl:new Map,sc,base,car,kp:m.tok.K?id[m.tok.K]:-1,tw:sc.tw?P(m.tok.I):[],bs:new Set(base.flat()),wet:on("w"),fog:on("m"),it:sc.tw?[]:P(m.tok.I),cr:sc.cr?O:[],gar:[P(m.tok.Gr),P(m.tok.Gb)],up:P(m.tok.U),en:P(m.tok.E),obj:sc.cr?[]:O,imp:new Set(P(m.tok.X)),ov:sc.o||[]}}
export const dist=(a,b)=>B.D[a*B.n+b];
export const el=h=>B.H[h].e;
// hexes between two centres, as pairs: where the line runs exactly between two hexes the actor picks either (Q3)
function line(a,b){const k=a*B.n+b;let v=B.ls.get(k);if(v)return v;const A=B.H[a],C=B.H[b],N=dist(a,b)*8,seen=new Set;v=[];
 const at=(t,e)=>{const q=A.q+(C.q-A.q)*t+e,s=A.s+(C.s-A.s)*t+e*2,z=-q-s;let rq=Math.round(q),r2=Math.round(s),rz=Math.round(z);const x=Math.abs(rq-q),y=Math.abs(r2-s),w=Math.abs(rz-z);if(x>y&&x>w)rq=-r2-rz;else if(y>w)r2=-rq-rz;const h=B.ax[rq+","+r2];return h===undefined?-1:h};
 for(let i=1;i<N;i++){const p=[at(i/N,1e-4),at(i/N,-1e-4)];if(p.some(h=>h===a||h===b))continue;const id=p.join();if(!seen.has(id)){seen.add(id);v.push(p)}}
 B.ls.set(k,v);return v}

// ---------- Carriers ----------
// Each Carrier covers several hexes: the front, the middle, and the rest. u.p is always the FRONT hex and u.d the way it points (0-5, as DIRS).
// SHP: where its other hexes are, seen from the middle, in turns from the front (3 = the back, 2 and 4 = the White Base's wings)
const SHP={"DX01-U06":[3,2,4],"DX01-U12":[3]};
export const isC=u=>!!SHP[u.k];
const hop=(h,d,n)=>{const x=B.H[h],z=DIRS[((d%6)+6)%6];return B.ax[(x.q+z[0]*(n||1))+","+(x.s+z[1]*(n||1))]};
// every hex of a Carrier with its front on p, front first, then the middle. null when part of it would be off the board
export function foot(k,p,d){const id=k+(p*6+d);let v=B.ft.get(id);if(v!==undefined)return v;const M=hop(p,d+3);v=M===undefined?null:[p,M,...SHP[k].map(r=>hop(M,d+r))];if(v&&v.includes(undefined))v=null;B.ft.set(id,v);return v}
// the hexes a unit is on. A disabled Carrier has left the game (p -1) but its hull stays on the board at wk
export const hexes=u=>isC(u)?foot(u.k,u.p>=0?u.p:u.wk,u.d):u.p>=0?[u.p]:[];
export const du=(u,h)=>isC(u)?Math.min(...hexes(u).map(x=>dist(x,h))):dist(u.p,h);
// Moving Carriers (Rulebook p45): each step the leading hex moves 1 hex, not into the Carrier itself, and the trailing hex takes the hex it just left; the rest
// of the body turns with them. With 3 hexes in a line only an end of that line may lead: L 0 the front, 1 the back. The middle always trails, never a wing, and
// the leading end may change on every step (both are Liam's rulings, 2026-12-24: the rulebook isn't clear on the second)
// one step from front hex p pointing d. Returns every {p, d, h: where the leading hex went}
export function sail(k,p,d,L){const id=k+L+"|"+(p*6+d);let o=B.sl.get(id);if(o)return o;o=[];const own=foot(k,p,d),M=own[1],from=L?hop(M,d+3):p;
 for(let j=0;j<6;j++){const h=hop(from,j);if(h===undefined||own.includes(h))continue;const e=L?(j+3)%6:j,q=L?hop(from,e):h;
  if(q!==undefined&&foot(k,q,e))o.push({p:q,d:e,h})}
 B.sl.set(id,o);return o}
// may a Carrier pass over / stop on these hexes? It ignores units, Garrisons and terrain penalties on the way. Impassable Terrain and enemy structures still stop it
export const overOk=(s,c,F)=>!F.some(h=>B.imp.has(h)||(h===B.kp&&s.kp>0&&c!==0));
export const stopOk=(s,u,F,m)=>overOk(s,u.c,F)&&F.every(h=>el(h)===el(F[0]))&&F.every(h=>{const o=m.get(h);return!o||(o.v&&s.u[o.i]===u)});
const sameF=(a,b)=>a.length===b.length&&a.every(h=>b.includes(h));
// every place a Carrier can end a move of up to n steps. Returns Map(p*6+d, {path: the placements on the way})
export function reachC(s,u,n,m){m=m||occ(s);const out=new Map,F0=hexes(u),z0=u.p*6+u.d,seen=new Map([[z0,[]]]);let fr=[z0];
 for(let i=0;i<n&&fr.length;i++){const nx=[];for(const z of fr)for(const L of[0,1])for(const q of sail(u.k,Math.floor(z/6),z%6,L)){const y=q.p*6+q.d;if(seen.has(y)||!overOk(s,u.c,foot(u.k,q.p,q.d)))continue;seen.set(y,[...seen.get(z),y]);nx.push(y)}fr=nx}
 for(const[z,path]of seen){const F=foot(u.k,Math.floor(z/6),z%6);if(path.length&&!sameF(F,F0)&&stopOk(s,u,F,m))out.set(z,{path})}
 return out}
// next to the middle hex, where units deploy
const docks=(s,c)=>{const u=s.u.find(u=>u.c===c&&isC(u)),F=hexes(u);return B.nb[F[1]].filter(h=>!F.includes(h)&&!B.imp.has(h))};
// one hex for each Carrier in a list of hexes, so nothing hits it twice
const once=(L,m)=>{const z=new Set;return L.filter(h=>{const o=m.get(h);if(!o||!o.v)return true;if(z.has(o.i))return false;z.add(o.i);return true})};
const sameT=(m,a,b)=>{if(a===b)return true;const x=m.get(a),y=m.get(b);return!!(x&&y&&x.v&&y.v&&x.i===y.i)};

// ---------- cards ----------
const ids=(p,n)=>[...Array(n)].map((_,i)=>p+String(i+1).padStart(2,"0"));
// every card the rules below know
export const FULL=[...ids("ST01-U",6),...ids("DX01-U",12),"DX01-U09A",...ids("EX01-U",3),...ids("EX02-U",3),"EX02-U01A","EX02-U02A","EX02-U03A",...ids("PA01-U",3),
 ...ids("ST01-T",18),...ids("DX01-T",36),...ids("EX01-T",9),...ids("EX02-T",9),...ids("PA01-T",9),
 ...ids("EX03-U",3),...ids("EX04-U",3),...ids("EX03-T",9),...ids("EX04-T",9)];
export const NM={"ST01-U01":"Gundam","ST01-U02":"Wing Zero","ST01-U03":"Barbatos","ST01-U04":"Char’s Zaku II","ST01-U05":"Epyon","ST01-U06":"Vidar","DX01-U01":"Gundam","DX01-U02":"Guncannon","DX01-U03":"Guntank","DX01-U04":"GM","DX01-U05":"Ball","DX01-U07":"Zaku I","DX01-U08":"Rick Dom","DX01-U09":"Zeong","DX01-U09A":"Zeong Head","DX01-U10":"Zaku Minelayer","DX01-U11":"Oggo","DX01-U06":"White Base","DX01-U12":"Musai",
 "EX01-U01":"Unicorn","EX01-U02":"Torohachi","EX01-U03":"Delta Plus","EX02-U01":"Aerial","EX02-U02":"Pharact","EX02-U03":"Darilbalde","EX02-U01A":"BIT Stave","EX02-U02A":"Corax","EX02-U03A":"Iśvara B Type","PA01-U01":"Gundam","PA01-U02":"Guncannon","PA01-U03":"Guntank",
 "EX03-U01":"Gouf","EX03-U02":"Magella Attack","EX03-U03":"Magella Top","EX04-U01":"Wing Gundam","EX04-U02":"Deathscythe","EX04-U03":"Heavyarms"};
export let CD=null;export const U={},CARDS={},RW={};
// weapon effects. Crit: cb = [Damage +N], per = +1 per crit (max 4), perSh / perUp = +1 per Shield / Upgrade on the attacker (max 4), x2 = 2 more dice,
// slow / dis / frac = status on the target, push = Push N, ripc = destroys an Upgrade, en / spd / str = attacker gains Energy or an Upgrade, drones = 2 damage round the Iśvara,
// mv = Move 2 ignoring Engagement, rep = repeats the attack. Always: noSh = deactivates Shields, rip = destroys an Upgrade, pushA = Push N after the roll, near = Move 1 towards the target,
// pull = Pull 1 before the roll, dash = Dash at TL 0 after, cap = captures an Objective, spend = may spend 1 Energy for Strength +2, team = the others follow up,
// car = Strength against Carriers, ally / rws / bysp / big = Strength for allies near, allied RWS by the target, Speed Upgrades, targets worth 9+ VP, acc = Accuracy, nolos = ignores Line of Sight, splash = also hits enemies next to the target
const WX={"Vulcan Guns":{x2:1},"Beam Saber/ST01-U01":{noSh:1,cb:2},"Beam Saber/ST01-U02":{mv:1},"Twin Buster Rifle":{per:1},"Rex Claws":{slow:1},"Tail Blade":{pull:1,cb:1},
 "Heat Hawk/ST01-U04":{frac:1},"Zaku Bazooka/ST01-U04":{dash:1,cb:2},"Heat Rod":{pull:1,dis:1},"Beam Sword":{cb:1},"Handguns":{rep:1},"Burst Saber":{cb:2},
 "Beam Rifle/ST01-T01":{ally:2,cb:2},"110mm Rifle/ST01-T12":{dis:1,cap:1},
 "Beam Rifle/DX01-U01":{frac:1},"Hyper Bazooka":{big:3,per:1},"240mm Low-Recoil Cannon/DX01-U02":{dis:1},"Beam Rifle/DX01-U02":{pushA:2,en:1},"Quadruple Bop Missile":{cb:1},"120mm Low-Recoil Cannons/DX01-U03":{dis:1},
 "Beam Spray Gun":{acc:1,push:1},"Beam Saber/DX01-U04":{ripc:1},"180mm Cannon":{en:1},"Knuckle Shield":{push:2},"Zaku Bazooka/DX01-U07":{cb:1},"Heat Saber":{slow:1},"Giant Bazooka":{rip:1,cb:1},
 "Waist Mega Particle Cannon":{slow:1},"Arm Mega Particle Cannon":{spend:1,cb:1},"Head Mega Particle Cannon":{acc:1,cb:2},"Heat Hawk/DX01-U10":{dis:1},"Machine Gun":{push:2},"120mm Machine Gun":{dis:1},
 "Beam Saber/EX01-U01":{str:1},"Beam Magnum":{perUp:1},"Armored Frame":{perSh:1},"Twin-Barreled Grenade Launcher":{slow:1},"Beam Rifle/EX01-U03":{bysp:1,spd:1},
 "Beam Sabers":{rep:1},"Beam Rifle/EX02-U01":{rws:1,cb:2},"Beak Foot":{x2:1},"Beam Arquebus":{noSh:1,mv:1},"Shackle Claw":{near:1,dis:1},"Beam Saber/EX02-U03":{drones:1},
 "Beam Saber/PA01-U01":{frac:1},"Beam Rifle/PA01-U01":{dis:1},"240mm Low-Recoil Cannon/PA01-U02":{frac:1},"Beam Rifle/PA01-U02":{splash:1,cb:1},"120mm Low-Recoil Cannons/PA01-U03":{nolos:1,dis:1},
 "Beam Rifle/DX01-T01":{cb:5},"Bazooka/DX01-T17":{team:1,cb:2},"Heat Saber/EX03-U01":{svs:2,cb:1},"Heat Rod/EX03-U01":{pull:1,en:1},"3-Barrel Machine Gun":{slow:1},"175mm Cannon/EX03-U02":{far:1,cb:1},"175mm Cannon/EX03-U03":{nolos:1,cb:1},
 "Machine Cannons":{frac:1},"Buster Rifle":{cb:1},"Buster Shield":{gtl:1,en:1},"Beam Scythe":{nr:1,cn:2,cb:3},"Micro Missiles":{dis:1},"Beam Gatling":{am:1,cb:1},"Army Knife":{dry:3,load:1,cb:1},
 "2-Barrel Main Guns":{per:1},"Twin Mega Particle Gun":{car:3,per:1}};
// svs = Strength against a Slowed target, far = 1 less Strength for each hex in between, gtl = Timeline -1 against a Garrison, nr = the enemy can't use Response abilities, cn = how many crits it takes (1 if not given),
// am = spends 1 Ammo for each target, dry = Strength with no Ammo left, load = takes back up to 3 Ammo
// Command abilities: id by printed name. hex 1 = the move hex is picked first
const CN={"Frenzied Charge":["fc",1],"Full Power":["fp"],"Alaya-Vijnana Exertion":["ex",1],"Annihilate":["an"],"Checkmate":["cm"],"No Escape":["ne"],"Hunter's Edge":["he"],"Alaya-Vijnana Type E System":["av",1],
 "Federation Icon":["fi"],"Long Range Assault":["lra"],"Emergency Repairs":["er"],"Push Through":["pt"],"Mine Cluster":["mc"],"Mine Pack Thrusters":["mp"],"Saturated Fire":["sat"],"Rescue Maneuver":["rm"],"Material Transfer":["mt"],
 "Sundering Strike":["ss"],"Iśvara B Type Direct":["rw"],"Corax Direct":["rw"],"BIT Stave Direct":["rw"],"Call to Arms":["ca"],"Battlefield Assistance":["ba"],
 "Shock":["shk"],"Rolling In":["ri"],"Jet Wing":["jw"],"Reaper's Harvest":["rh"],"Tactical Reload":["tr"]};
// cards tied to one unit
export const OWN={"ST01-T01":"ST01-U01","ST01-T02":"ST01-U02","ST01-T03":"ST01-U03","ST01-T10":"ST01-U04","ST01-T11":"ST01-U05","ST01-T12":"ST01-U06","DX01-T01":"DX01-U01","DX01-T02":"DX01-U02","DX01-T03":"DX01-U03","DX01-T04":"DX01-U04","DX01-T05":"DX01-U05",
 "DX01-T16":"DX01-U07","DX01-T17":"DX01-U08","DX01-T18":"DX01-U09","DX01-T19":"DX01-U10","DX01-T20":"DX01-U11","DX01-T31":"DX01-U01","DX01-T34":"DX01-U09","EX01-T01":"EX01-U01","EX01-T02":"EX01-U02","EX01-T03":"EX01-U03","EX02-T01":"EX02-U01","EX02-T02":"EX02-U02","EX02-T03":"EX02-U03","PA01-T01":"PA01-U01","PA01-T02":"PA01-U02","PA01-T03":"PA01-U03",
 "EX03-T01":"EX03-U01","EX03-T02":"EX03-U02","EX03-T03":"EX03-U03","EX04-T01":"EX04-U01","EX04-T02":"EX04-U02","EX04-T03":"EX04-U03"};
export const ATK=["ST01-T01","ST01-T11","ST01-T12","DX01-T17","EX04-T03"],owner=k=>OWN[k]||"";
const owns=(k,u)=>!OWN[k]||OWN[k]===u.k||((k==="DX01-T18"||k==="DX01-T34")&&u.k==="DX01-U09A");
export function load(cd){CD=cd;const W=(k,w)=>({n:w.n,tl:w.s[0],rg:w.s[1]==="SP"?0:w.s[1],st:w.s[2],hx:w.hx?w.hx.map(([q,h])=>[q,(h-q)/2]):null,fx:WX[w.n+"/"+k]||WX[w.n]||{}});
 FULL.forEach(k=>{const c=cd[k];if(!c)return;if(/A$/.test(k)&&k!=="DX01-U09A")RW[k]={k,n:NM[k],vp:c.vp,of:c.of};
  else if(c.hp)U[k]={k,n:NM[k],hp:c.hp,vp:c.vp,tl:c.tl,w:c.w.map(w=>W(k,w)),hover:(c.a||[]).some(a=>a.n==="Hover"),tr:c.tr||[],ab:new Set((c.a||[]).map(a=>a.n)),cm:(c.a||[]).filter(a=>a.k==="command").map(a=>({id:CN[a.n][0],hex:CN[a.n][1]||0,n:a.n,e:a.cost?1:0}))};
  else if(c.w&&c.w.length)CARDS[k]=W(k,c.w[0])})}
const rot=([q,s],n)=>{for(let i=0;i<n;i++)[q,s]=[-s,q+s];return[q,s]};
const aoe=(from,w,d)=>{const h=B.H[from];return w.hx.map(p=>{const[q,s]=rot(p,d);return B.ax[(h.q+q)+","+(h.s+s)]}).filter(x=>x!==undefined)};
export const area=aoe;
const has=(u,n)=>U[u.k].ab.has(n),tr=(u,t)=>U[u.k].tr.includes(t);

// ---------- state (plain JSON) ----------
// u: units {k card, nn name, c side (0 red, 1 blue), hp, p hex or -1 in Reserve, t round 1-20, q stack order, e Energy, sh/sd active and used Shields,
// sp Speed, st Strength, slow, dis, fr, mn Space Mines left, am Ammo left (3 at the start, and at most), rf Reinforcement, out removed from the game}. w Remote Weapon Systems {k,c,o owner,p}, m Space Mines on the board {c,o,p}
// g Garrisons, o Objective owners, up face-down Upgrades, en Energy on the board, cu cards played this activation, x what the active unit has done, mvd units that moved this activation, nd sides that can't respond
// Scenario rules: cr where each supply crate lies (-1 = carried, u.cr is the crate a unit carries), it Interaction Points left, u.fc Fusion Charges on a unit's card (on the board they are in m, with f:1),
// pu Singularity pulses so far, pf the pulse in force {k which, a effect, im sides it skips}, im sides that skip the next one, nb sides that had the four-node bonus, dc data cores
// 5v5: kp HP of Kycilia's Command Post, ev Evacuation Launches on the board. On a unit: d the way a Carrier points, wk where a disabled one lies, df defeated before
export const extra=()=>({kp:B.kp>=0?10:0,ev:[],cr:B.cr.slice(),it:B.it.slice(),pu:0,pf:null,im:[0,0],nb:[0,0],dc:[0,0]});
export function start(sq,decks){const s={u:[],w:[],m:[],g:[B.gar[0].slice(),B.gar[1].slice()],o:B.obj.map(()=>-1),up:{},en:{},lo:[],vp:[0,0],res:[0,0],gd:[0,0],kd:[0,0],hand:[[],[]],deck:[[],[]],disc:[[],[]],last:-1,ph:1,seq:0,over:false,ovp:[0,0],n:0,act:-1,cu:[0,0],x:{},mvd:[],nd:[0,0],t0:0,...extra()};
 sq.forEach((l,c)=>l.forEach(k=>{const u=add(s,k,c,U[k].tl);if(isC(u)){u.d=B.car[c].d;u.p=hop(B.car[c].m,u.d)}}));
 // Upgrades: 5 Shield, 5 Strength and 5 Speed shuffled together, one face down on each Upgrade spot. Nobody sees the ones left over (s.lo)
 s.lo=shuffle(["sh","st","sp"].flatMap(k=>Array(5).fill(k)));B.up.forEach(h=>s.up[h]=s.lo.pop());B.en.forEach(h=>s.en[h]=1);
 decks.forEach((d,c)=>{s.deck[c]=shuffle(d.slice());s.hand[c]=s.deck[c].splice(0,3)});return s}
function add(s,k,c,t,rf){const u={k,c,hp:U[k].hp,p:-1,t,q:s.seq++,e:0,sh:0,sd:0,sp:0,st:0,slow:0,dis:0,fr:0};if(k==="DX01-U10")u.mn=6;if(k==="EX04-U03")u.am=3;if(rf)u.rf=1;s.u.push(u);
 for(const r in RW)if(RW[r].of===k)s.w.push({k:r,c,o:s.u.length-1,p:-1});
 // names: numbered when a side has two alike, with the side in front when both sides have one
 const both=x=>s.u.some(y=>y.c!==x.c&&NM[y.k]===NM[x.k]);s.u.forEach((x,i)=>{const same=s.u.filter(y=>y.c===x.c&&NM[y.k]===NM[x.k]);x.nn=(both(x)?["Red ","Blue "][x.c]:"")+NM[x.k]+(same.length>1?" "+(same.indexOf(x)+1):"")});return u}
const two=a=>[a[0].slice(),a[1].slice()],each=a=>a.map(x=>({...x}));
export const clone=s=>({...s,u:each(s.u),w:each(s.w),m:each(s.m),g:two(s.g),o:s.o.slice(),up:{...s.up},en:{...s.en},lo:s.lo.slice(),vp:s.vp.slice(),res:s.res.slice(),gd:s.gd.slice(),kd:s.kd.slice(),hand:two(s.hand),deck:two(s.deck),disc:two(s.disc),ovp:s.ovp.slice(),cu:s.cu.slice(),x:{...s.x},mvd:s.mvd.slice(),nd:s.nd.slice(),cr:s.cr.slice(),ev:s.ev.slice(),it:s.it.slice(),im:s.im.slice(),nb:s.nb.slice(),dc:s.dc.slice()});

// ---------- log and choices ----------
let LOG=null;export const log=f=>{LOG=f};
const say=(c,t,x)=>{if(LOG)LOG({t,c,...x})};
let HUM=-1,ANS=[],AP=0;
export class Ask extends Error{constructor(q,s){super("ask");this.q=q;this.s=s}}
// q: {k:"hex"|"card"|"upg"|"opt", t: question, o: options, l: labels for "opt", d: details for "card", skip: may say no, i: detail}
function ask(s,c,q,def){if(!q.o.length)return null;if(c!==HUM)return def();if(!q.skip&&q.o.length===1)return q.o[0];if(AP<ANS.length)return ANS[AP++];q.c=c;throw new Ask(q,s)}
// Runs f(state) for the person playing side c. Returns {s} when done, or {q, s, log} when a choice is needed:
// call again with the same s0, seed and the answers so far.
export function run(s0,seed,c,ans,f){const s=clone(s0),L=[],o=LOG;setSeed(seed);HUM=c;ANS=ans;AP=0;LOG=x=>{/* whose turn it is, for the stats */x.i=s.act;L.push(x)};
 try{const r=f(s);return{s,log:L,r}}catch(e){if(e instanceof Ask)return{q:e.q,s,log:L};throw e}finally{HUM=-1;ANS=[];LOG=o}}
// A moment when side c may respond. opts() lists what can be used now: {id, k card or u unit, n name, val() how much the AI wants it, go()}. Each once.
function respond(s,c,t,i,opts){const used=new Set;for(let n=0;n<12;n++){const O=opts().filter(o=>!used.has(o.id)&&(o.k||!s.nd[c]));if(!O.length)return;
  const id=ask(s,c,{k:"card",o:O.map(o=>o.id),d:Object.fromEntries(O.filter(o=>!o.k).map(o=>[o.id,{u:s.u.indexOf(o.u),n:o.n}])),skip:1,t:t(),i:i?i():""},()=>{let b=null,v=0;for(const o of O){const x=o.val();if(x>v){v=x;b=o.id}}return b});
  if(id==null)return;const o=O.find(x=>x.id===id);used.add(id);if(o.k)use(s,c,o.k);else{if(o.e)o.u.e--;say(c,o.u.nn+" uses "+o.n)}o.go()}}
// an ability of a unit as a response option
const abil=(s,u,n,e,val,go)=>({id:s.u.indexOf(u)+":"+n,u,n,e,val,go}),crd=(k,val,go)=>({id:k,k,val,go});

// ---------- who is where ----------
// Map(hex, {c side, and one of: i unit, g Garrison, w Remote Weapon System, b Base or disabled Carrier, kp Command Post}). v: part of a Carrier
export function occ(s){const m=new Map;B.base.forEach((l,c)=>l.forEach(h=>m.set(h,{c,b:1})));s.g.forEach((g,c)=>g.forEach(h=>m.set(h,{c,g:1})));s.w.forEach((r,w)=>{if(r.p>=0)m.set(r.p,{c:r.c,w})});if(s.kp>0)m.set(B.kp,{c:0,kp:1});
 s.u.forEach((u,i)=>{if(isC(u))hexes(u).forEach(h=>m.set(h,u.p>=0?{c:u.c,i,v:1}:{c:u.c,b:1,v:1,i}));else if(u.p>=0&&!B.bs.has(u.p)&&!(i===s.act&&s.x.blk))m.set(u.p,{c:u.c,i})});return m}
const solid=(o,c)=>o&&o.c!==c&&o.w===undefined;
export const engaged=(s,u,p,m)=>isC(u)?[]:B.nb[p].filter(h=>{const o=m.get(h);return solid(o,u.c)&&!o.b&&!o.v&&!o.kp&&el(h)===el(p)});
const hov=(s,u)=>!!u.k&&(U[u.k].hover||(has(u,"Jet Through")&&u.sp>0)||!!(xOf(s,u).hov));
// a move is 1 hex shorter when it starts Engaged, and 1 shorter when it starts in water
const cut=(s,u,p,bud,m,noEng,O)=>bud-(!noEng&&engaged(s,u,p,m).length?1:0)-(B.wet.has(p)&&!O.ter&&!hov(s,u)?1:0);
// is water holding this unit back right now?
export const wading=(s,u)=>u.p>=0&&!isC(u)&&B.wet.has(u.p)&&!hov(s,u);
// a Base or the Command Post: a structure, which can't be jumped or shot over
const wall=o=>o.kp||(o.b&&!o.v);
// hexes a move could pass through, with the cost to get there
function flood(s,u,p,bud,m,O){const hv=hov(s,u),free=hv||O.ter,se=el(p);return(a,ca)=>{const r=[];for(const h of B.nb[a]){let c=ca+1;if(!free)c+=Math.max(0,el(h)-Math.max(el(a),se));if(c>bud||(B.imp.has(h)&&!hv)||(O.ok&&!O.ok(a,h)))continue;if(solid(m.get(h),u.c)&&!(se>0&&el(h)<se&&!wall(m.get(h))))continue;r.push([h,c])}return r}}
// legal end hexes for a move of "bud" hexes. Engaged: 1 less. Going up costs 1 more per level, going down nothing.
// Jumping: from raised ground, enemies on lower hexes don't block and only hexes above the starting level cost more.
// O: ter = ignores terrain, ok(from, to) = which steps are allowed
export function reach(s,u,p,bud,m,noEng,O){O=O||{};bud=cut(s,u,p,bud,m,noEng,O);if(bud<=0)return[];const f=flood(s,u,p,bud,m,O),best=new Map([[p,0]]);let fr=[p];
 while(fr.length){const nx=[];for(const a of fr)for(const[h,c]of f(a,best.get(a))){if(best.has(h)&&best.get(h)<=c)continue;best.set(h,c);nx.push(h)}fr=nx}
 return[...best.keys()].filter(h=>h!==p&&!m.has(h)&&!B.imp.has(h))}
// for "each one it moved adjacent to": the most of the hexes in L that a move to each end hex can pass. Returns Map(hex, list)
export function routes(s,u,p,bud,m,noEng,L){bud=cut(s,u,p,bud,m,noEng,{});const out=new Map;if(bud<=0)return out;const f=flood(s,u,p,bud,m,{}),bit=h=>L.reduce((a,x,i)=>a|(dist(x,h)<=1?1<<i:0),0),seen=new Map([[p+"|0",0]]);let fr=[[p,0,0]];const cnt=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 while(fr.length){const nx=[];for(const[a,k,ca]of fr)for(const[h,c]of f(a,ca)){const z=k|bit(h),key=h+"|"+z;if(seen.has(key)&&seen.get(key)<=c)continue;seen.set(key,c);nx.push([h,z,c]);if(!out.has(h)||cnt(out.get(h))<cnt(z))out.set(h,z)}fr=nx}
 return new Map([...out].map(([h,z])=>[h,L.filter((_,i)=>z>>i&1)]))}
export function los(c,a,b,m,ign){if(dist(a,b)<=1)return true;const ea=el(a),eb=el(b),mx=Math.max(ea,eb),df=ea!==eb;
 /* a Carrier's own hull blocks its view */const A=m.get(a),own=A&&A.v&&!A.b?A.i:-1;
 const open=h=>{if(h<0)return false;const e=el(h);if(e>mx||(df&&e>=mx))return false;const o=m.get(h);if(own>=0&&o&&o.i===own&&o.v)return false;return!(solid(o,c)&&e===mx&&!(ign&&!wall(o)))};
 return line(a,b).every(p=>open(p[0])||open(p[1]))}
// the first Singularity pulse: Speed +1 or -1 for every unit
const warp=(s,u)=>s&&s.pf&&s.pf.k===0&&!s.pf.im[u.c]?(s.pf.a?-1:1):0;
export const advN=(u,s)=>u.slow?0:Math.max(0,3+u.sp+warp(s,u)+(s?xOf(s,u).spd||0:0)),/* the Vantage Point: Dash +1 */dashN=(u,s)=>2+(has(u,"Three-Times Faster")?1:0)+(s&&B.sc.vt&&s.o[B.sc.vt]===u.c?1:0);
const near=(s,c,a,b,n,m)=>a>=0&&b>=0&&dist(a,b)<=n&&los(c,a,b,m||occ(s));
// the same, to any hex of a unit
const nearU=(s,c,a,u,n,m)=>{if(!isC(u))return near(s,c,a,u.p,n,m);m=m||occ(s);return hexes(u).some(h=>near(s,c,a,h,n,m))};
const live=(s,c)=>s.u.filter(u=>u.c===c&&u.p>=0),at=(s,h)=>s.u.find(u=>u.p===h||(u.p>=0&&isC(u)&&hexes(u).includes(h)));
// allies, with a disabled Carrier, which still counts as one (Q147)
const pals=(s,c)=>s.u.filter(u=>u.c===c&&(u.p>=0||u.wk!==undefined));
const empty=(s,h,m)=>!m.has(h)&&!B.imp.has(h)&&!s.up[h]&&!s.en[h]&&!B.obj.includes(h)&&!s.cr.includes(h)&&!s.it.includes(h)&&!B.tw.includes(h)&&!s.ev.includes(h)&&!s.m.some(x=>x.p===h);
// on or next to an Objective token (a supply crate on the board is one)
const byOb=(s,h)=>B.obj.some(o=>dist(o,h)<=1)||s.cr.some(o=>o>=0&&dist(o,h)<=1);
const holds=(s,c)=>s.o.filter(x=>x===c).length+s.u.filter(u=>u.c===c&&u.cr!=null).length;
const rwsBy=(s,h,c,k,u)=>h<0?0:s.w.filter(r=>r.c===c&&r.p>=0&&(u&&isC(u)&&u.p>=0?du(u,r.p):dist(r.p,h))===1&&(!k||r.k===k)).length;

// ---------- effects ----------
const vp=(s,c,n,why)=>{s.vp[c]+=n;say(c,why+" (+"+n+" VP)")};
export const can=(s,c,k)=>!s.cu[c]&&s.hand[c].includes(k);
function use(s,c,k){s.hand[c].splice(s.hand[c].indexOf(k),1);s.disc[c].push(k);s.cu[c]=1;say(c,"plays "+CD[k].name,{k})}
function draw(s,c){if(s.deck[c].length){s.hand[c].push(s.deck[c].shift());say(c,"draws 1 card")}}
const gain=(s,u,t)=>{u[t]++;say(u.c,u.nn+" gains a "+UPN[t]+" Upgrade")},juice=(s,u,n)=>{u.e+=n;say(u.c,u.nn+" gains "+n+" Energy")};
const stat=(s,c,u,f)=>{if(u.p<0||u[f])return;u[f]=1;say(c,{slow:"Slows ",dis:"Disarms ",fr:"Fractures "}[f]+u.nn)};
const later=(s,c,u,n)=>{u.t+=n;u.q=s.seq++;say(c,u.nn+" moves up "+n+" Timeline")};
const bestUp=u=>U[u.k].w.length&&u.st<=u.sh+u.sd?"st":"sh";
const pickUp=(s,c,u,o)=>ask(s,c,{k:"upg",o:o||["st","sh","sp"],t:u.nn+" gains which Upgrade?"},()=>{const b=bestUp(u);return!o||o.includes(b)?b:o[0]});
// src: {c side, u unit dealing it, n what it is called in the log}. Non-combat damage is written in the log here, where the amount is final. combat = damage from the attack itself (hits, crit, Fracture). Everything else is non-combat
function hurt(s,u,n,src,combat){src=src||{c:1-u.c};if(n<=0||u.p<0||u.dy)return;let joz=0;
 if(!combat&&src.u&&src.c!==u.c&&tr(src.u,"Zeon")&&src.u.p>=0&&live(s,src.c).some(z=>has(z,"Judgement of Zeon")&&du(src.u,z.p)<=4)){n++;joz=1}
 if(!combat&&src.n)say(src.c,src.n+": "+n+" damage to "+u.nn+(joz?" (+1 Judgement of Zeon)":""));
 const b=Math.min(n,u.sh);u.sh-=b;u.sd+=b;n-=b;if(b)say(u.c,u.nn+"’s Shields stop "+b);if(n<=0)return;u.hp=Math.max(0,u.hp-n);
 const was=u.df;if(u.hp<=0)fall(s,u,src,combat);
 if(n>=3&&src.u&&src.c!==u.c&&src.u.p>=0&&can(s,src.c,"EX03-T05"))respond(s,src.c,()=>src.u.nn+" dealt "+n+" damage to "+u.nn,null,()=>can(s,src.c,"EX03-T05")&&src.u.p>=0?[crd("EX03-T05",()=>1,()=>juice(s,src.u,2))]:[]);
 if(u.p<0||u.df!==was)return;
 if(can(s,u.c,"PA01-T05"))respond(s,u.c,()=>u.nn+" was dealt damage",()=>"It has "+u.hp+" HP left.",()=>can(s,u.c,"PA01-T05")?[crd("PA01-T05",()=>1,()=>juice(s,u,2))]:[]);
 if(!combat&&src.c!==u.c&&can(s,src.c,"DX01-T25"))respond(s,src.c,()=>u.nn+" was dealt non-combat damage",null,()=>can(s,src.c,"DX01-T25")&&u.p>=0?[crd("DX01-T25",()=>u.fr&&u.slow?0:1,()=>{stat(s,src.c,u,"fr");stat(s,src.c,u,"slow")})]:[])}
// a unit is defeated, unless something saves it. Then its side may answer
function fall(s,u,src,combat){const p0=u.p,c=u.c,n=u.df||0;fall1(s,u,src,combat);if((u.df||0)===n)return;const T09="EX03-T09",T04="EX03-T04";if(!can(s,c,T09)&&!can(s,c,T04))return;
 respond(s,c,()=>u.nn+" was defeated",null,()=>{const o=[],L=live(s,c);if(can(s,c,T04)&&L.length)o.push(crd(T04,()=>1,()=>{const q=at(s,ask(s,c,{k:"hex",o:L.map(q=>q.p),t:"Garma’s Funeral: who gains 1 Energy and 1 Strength?"},()=>L.slice().sort((a,b)=>a.t-b.t||U[b.k].vp-U[a.k].vp)[0].p));juice(s,q,1);gain(s,q,"st")}));
  /* not a Reinforcement (Q47). With Basic Model there is no penalty left (Q48) */if(can(s,c,T09)&&!u.out&&!isC(u)&&u.p<0&&tr(u,"Mass Produced")&&!occ(s).has(p0)&&!B.bs.has(p0))o.push(crd(T09,()=>1,()=>{u.t=Math.max(s.t0,u.t-1);u.q=s.seq++;u.p=p0;say(c,u.nn+" redeploys where it was defeated",{a:[p0]});if(has(u,"Fueled"))juice(s,u,1);land(s,u)}));return o})}
function fall1(s,u,src,combat){const c=u.c;u.dy=1;let saved=false;
 respond(s,c,()=>u.nn+" would be defeated",null,()=>{const o=[];if(saved)return o;if(u.k==="ST01-U03"&&can(s,c,"ST01-T03"))o.push(crd("ST01-T03",()=>9,()=>{saved=true;delete u.dy;u.hp=1;say(c,"Barbatos stays up on 1 HP");roam(s,u,2,"Iron-Blooded Tenacity: Move up to 2");if(u.p>=0)offer(s,u,[U[u.k].w[0]],{tl:0,t:"Rex Claws at Timeline 0"})}));
  if(has(u,"Emergency Escape")&&u.e>0)o.push(abil(s,u,"Emergency Escape",1,()=>9,()=>{saved=true;delete u.dy;u.k="DX01-U09A";u.hp=U[u.k].hp;name(s,u);say(c,"Zeong Transforms into Zeong Head")}));
  if(u.k==="DX01-U01"&&combat&&src.u&&!u.ls&&can(s,c,"DX01-T01"))o.push(crd("DX01-T01",()=>1,()=>{u.ls=1;offer(s,u,[CARDS["DX01-T01"]],{tl:0,t:"Last Shooting"})}));
  if(!saved&&can(s,c,"EX04-T07")){const Z=()=>foesIn(s,c,u.p,4);if(Z().length)o.push(crd("EX04-T07",()=>Z().reduce((a,h)=>{const q=at(s,h);return a+(q?q.hp+q.sh<=3?6:1:2)},0)>=2?2:0,()=>Z().forEach(h=>zap(s,h,3,{c,n:CD["EX04-T07"].name}))))}return o});
 delete u.ls;if(saved)return;delete u.dy;const e=1-c,K=U[u.k],p0=u.p;s.kd[e]++;drop(s,u);u.p=-1;u.slow=u.dis=u.fr=0;vp(s,e,K.vp,"defeats "+u.nn);const i=s.u.indexOf(u);s.w.forEach(r=>{if(r.o===i)r.p=-1});u.df=(u.df||0)+1;
 if(B.kp>=0&&src.u&&src.c===e&&[[src.u,u],[u,src.u]].some(([a,b])=>a.k==="DX01-U01"&&a.c===1&&/^DX01-U09/.test(b.k)&&b.c===0))vp(s,e,5,"wins the Newtype Duel");
 if(isC(u)){u.p=p0;hulk(s,u);return}
 if(u.rf){u.out=1;u.t=99;u.hp=K.hp;say(c,u.nn+" leaves the game");return}
 u.t+=has(u,"Basic Model")&&!s.nd[c]?1:2;u.q=s.seq++;if(u.k==="DX01-U09A"){/* Vengeful Echo is a Response, so Newtype Destroyer stops it: it redeploys as the Zeong Head */if(s.nd[c])say(c,"can’t use Vengeful Echo because of Newtype Destroyer, so Zeong Head doesn’t Transform back into Zeong");else{u.k="DX01-U09";name(s,u)}}u.hp=U[u.k].hp}
// a Carrier is disabled: it stays where it is, never acts again, and in Operation Star One the White Base's crew takes to the launches
function hulk(s,u){u.wk=u.p;u.p=-1;u.out=1;u.t=99;u.hp=0;say(u.c,u.nn+" is disabled. It stays on the board, and units can still deploy from it");
 if(B.kp>=0&&u.k==="DX01-U06"&&u.c===1){s.ev.push(...B.obj.slice(0,4));say(u.c,"An Evacuation Launch is placed on Objectives 1, 2, 3 and 4",{a:B.obj.slice(0,4),f:u.wk})}}
const name=(s,u)=>{u.nn=u.nn.replace(/Zeong( Head)?/,NM[u.k])};
function boom(s,h,c){for(const e of[0,1]){const i=s.g[e].indexOf(h);if(i>=0){s.g[e].splice(i,1);s.gd[1-e]++;vp(s,1-e,2,e===c?"scores for a lost Garrison":"destroys a Garrison");return}}}
const crash=(s,r)=>{if(r.p<0)return;r.p=-1;vp(s,1-r.c,2,"destroys the "+NM[r.k])};
// something on the board: {u} unit, {g:1,h} Garrison, {r} Remote Weapon System
// and {kp:1,h} the Command Post. h with a Carrier is the hex being aimed at
const thing=(s,h,o)=>o.g?{g:1,h}:o.kp?{kp:1,h}:o.w!==undefined?{r:s.w[o.w]}:{u:s.u[o.i],h},pos=t=>t.g?t.h:t.gone?-1:t.kp?t.h:t.u&&isC(t.u)&&t.u.p>=0&&t.h!==undefined?t.h:(t.u||t.r).p,tname=t=>t.g?"a Garrison":t.kp?"Kycilia’s Command Post":t.r?"the "+NM[t.r.k]:t.u.nn;
const hit=(s,t,n,src,combat)=>{if(n<=0)return;if(!combat&&src.n&&!t.u&&pos(t)>=0&&(!t.kp||s.kp>0)&&(!t.g||s.g[0].includes(t.h)||s.g[1].includes(t.h)))say(src.c,src.n+(t.kp?": "+n+" damage to ":" hits ")+tname(t).replace(/^a /,"the "));if(t.g){if(s.g[0].includes(t.h)||s.g[1].includes(t.h))boom(s,t.h,src.c)}else if(t.kp){if(!t.gone&&post(s,n,src.c))t.gone=1}else if(t.r)crash(s,t.r);else hurt(s,t.u,n,src,combat)};
// damage to the Command Post. True when it is gone
function post(s,n,c){if(s.kp<=0)return true;s.kp=Math.max(0,s.kp-n);if(s.kp){say(c,"The Command Post has "+s.kp+" HP left");return false}vp(s,c,s.ph===1?10:5,"destroys Kycilia’s Command Post");return true}
const foesIn=(s,c,p,n,unitOnly)=>{const m=occ(s),o=[];for(const[h,x]of m)if(x.c!==c&&!x.b&&(!unitOnly||x.i!==undefined)&&h!==p&&near(s,c,p,h,n,m)&&!jam(s,c,x,dist(p,h)))o.push(h);return once(o,m)};
const zap=(s,h,n,src)=>{const o=occ(s).get(h);if(o&&!o.b)hit(s,thing(s,h,o),n,src)};
const worth=(s,h)=>{const o=occ(s).get(h);if(!o)return 0;if(o.kp)return kpV(s)*.2;if(o.i===undefined)return 2;const u=s.u[o.i],K=U[u.k];return K.vp*(1.5-u.hp/K.hp)+(u.hp+u.sh<=1?20:0)};
const byVp=(s,L)=>L.slice().sort((a,b)=>worth(s,b)-worth(s,a))[0];
const pickFoe=(s,c,L,t,skip)=>ask(s,c,{k:"hex",o:L,skip,t},()=>byVp(s,L));
// Azure Fang. A unit that ends an action on a crate picks it up (it may be dropped again at any time, so nobody is asked first)
function drop(s,u){if(u.cr==null)return;s.cr[u.cr]=u.p;say(u.c,u.nn+" drops supply crate "+(u.cr+1),{a:[u.p]});delete u.cr}
function grab(s,u){if(u.p<0||u.cr!=null)return;const i=s.cr.findIndex((h,i)=>h===u.p&&s.x.dr!==i);if(i<0)return;s.cr[i]=-1;u.cr=i;say(u.c,u.nn+" picks up supply crate "+(i+1))}
function land(s,u){if(isC(u))hexes(u).forEach(h=>land1(s,u,h));else land1(s,u,u.p)}
function land1(s,u,h){const t=s.up[h];if(t){delete s.up[h];u[t]++;say(u.c,u.nn+" picks up a "+UPN[t]+" Upgrade")}if(s.en[h]){delete s.en[h];u.e++;say(u.c,u.nn+" picks up Energy")}
 const i=s.it.indexOf(h);if(i>=0){s.it.splice(i,1);u.fc=(u.fc||0)+2;say(u.c,u.nn+" collects 2 Fusion Charges")}}
// everything that happens when a unit ends a movement. touch = enemies it passed (Blitzing Slash)
function ended(s,u,touch){if(u.p<0)return;const c=u.c,e=1-c,i=s.u.indexOf(u);if(!s.mvd.includes(i))s.mvd.push(i);land(s,u);
 if(touch&&touch.length&&u.e>0)respond(s,c,()=>u.nn+" ended its movement",()=>"It moved next to "+touch.length+(touch.length>1?" enemies.":" enemy."),()=>u.p>=0&&u.e>0?[abil(s,u,"Blitzing Slash",1,()=>touch.length>1||touch.some(h=>worth(s,h)>=20||(occ(s).get(h)||{}).g)?1:0,()=>once(touch,occ(s)).forEach(h=>zap(s,h,1,{c,u,n:"Blitzing Slash"})))]:[]);
 if(s.m.some(x=>x.c===e&&du(u,x.p)<=1))detonate(s,s.m.filter(x=>x.c===e&&du(u,x.p)<=1));if(u.p<0)return;
 const R=()=>{const o=[];if(u.p<0)return o;const m=occ(s);for(const q of live(s,e)){if(has(q,"Reactive Fire")&&du(u,q.p)===1)o.push(abil(s,q,"Reactive Fire",0,()=>5,()=>hurt(s,u,2,{c:e,u:q,n:"Reactive Fire"})));
   if(q.k==="DX01-U02"&&can(s,e,"DX01-T02")&&nearU(s,e,q.p,u,3,m))o.push(crd("DX01-T02",()=>q.hp<=6?1:0,()=>roam(s,q,3,"Cowardly Reflex: Move up to 3")));
   if(q.k==="PA01-U01"&&can(s,e,"PA01-T01")&&nearU(s,e,q.p,u,3,m)&&atks(s,q,[U[q.k].w[1]],u.p).length)o.push(crd("PA01-T01",()=>2,()=>offer(s,q,[U[q.k].w[1]],{tl:1,at:u.p,t:"Protective Shot",must:1})))}
  if(can(s,e,"DX01-T26")){const z=live(s,e).filter(q=>tr(q,"Zeon")&&nearU(s,e,q.p,u,3,m)&&atks(s,q,U[q.k].w,u.p).length);if(z.length)o.push(crd("DX01-T26",()=>2,()=>{const v=q=>Math.max(...atks(s,q,U[q.k].w,u.p).map(x=>x.v)),h=ask(s,e,{k:"hex",o:z.map(q=>q.p),t:"Zaku Ambush Tactics: who attacks "+u.nn+"?"},()=>z.slice().sort((a,b)=>v(b)-v(a))[0].p),q=at(s,h);offer(s,q,U[q.k].w,{at:u.p,t:"Zaku Ambush Tactics",must:1})}))}
  return o};
 if(s.hand[e].length||live(s,e).some(q=>has(q,"Reactive Fire")))respond(s,e,()=>u.nn+" ended its movement",null,R)}
function detonate(s,L){s.m=s.m.filter(x=>!L.includes(x));L.forEach(x=>{const q=s.u[x.o];if(!x.f&&q.mn!==undefined)q.mn++;say(x.c,"detonates a "+(x.f?"Fusion Charge":"Space Mine"),{a:[x.p],f:x.p})});
 L.forEach(x=>{const q=s.u[x.o],m=occ(s);once([x.p,...B.nb[x.p]],m).forEach(h=>{const o=m.get(h);if(o&&o.c!==x.c&&!o.b){const z=thing(s,h,o);hit(s,z,x.f?1:2,{c:x.c,u:q,n:x.f?"Fusion Charge":"Space Mine"});if(x.f&&z.u)stat(s,x.c,z.u,"fr")}})})}
const slashers=(s,u)=>has(u,"Blitzing Slash")&&u.e>0;
function go(s,u,h,w,bud,noEng){const f=u.p;let t=null;if(slashers(s,u)){const m=occ(s),L=[...m].filter(([x,o])=>o.c!==u.c&&!o.b).map(x=>x[0]);t=(routes(s,u,f,bud||9,m,noEng,L).get(h))||L.filter(x=>dist(x,h)===1)}
 u.p=h;delete s.x.blk;say(u.c,w,{f,h});ended(s,u,t)}
// a Carrier's Advance or Dash. z: where it ends, p*6+d. The White Base may crash-land beside an Objective in the fortress (Operation Star One)
function steer(s,u,z,w,n){const R=reachC(s,u,n).get(z);if(!R)return false;const f=u.p;u.p=Math.floor(z/6);u.d=z%6;say(u.c,w,{f,h:u.p,path:R.path});ended(s,u);
 if(u.p>=0&&crashy(s,u)&&ask(s,u.c,{k:"opt",o:[1],l:["Disable the White Base"],skip:1,t:"Crash-land the White Base here?",i:"It can’t act again and Zeon scores nothing for it. An Evacuation Launch goes on Objectives 1 to 4, worth 5 VP each when your units Rescue them. Your turn ends."},()=>crashV(s,u)>0?1:null)===1){s.x.pr=1;hulk(s,u)}return true}
const crashy=(s,u)=>B.kp>=0&&u.k==="DX01-U06"&&u.c===1&&B.obj.slice(0,4).some(o=>du(u,o)<=1);
// a Dash: a supply crate stays behind
function rush(s,u,h,w,n){drop(s,u);go(s,u,h,w,n);kick(s,u)}
// a Move of up to n hexes that the unit's player may take. O: ter, ok as in reach, noEng, def = the AI's pick
function roam(s,u,n,t,O){O=O||{};/* Carriers can't be moved by cards or abilities */if(u.p<0||isC(u))return;const r=reach(s,u,u.p,n,occ(s),O.noEng,O),h=ask(s,u.c,{k:"hex",o:r,skip:1,t},()=>O.def?O.def(r):bestHex(s,u,r));if(h!=null&&h>=0)go(s,u,h,u===s.u[s.act]?"moves":u.nn+" moves",n,O.noEng)}
const towards=h=>(a,b)=>dist(b,h)<dist(a,h);
const ups=x=>["st","sh","sp"].filter(k=>k==="sh"?x.sh+x.sd:x[k]);
const takeUp=(x,t)=>{if(t==="sh"){x.sh?x.sh--:x.sd--}else x[t]--};
// destroy 1 Upgrade: whoever uses the effect picks which (Q136)
function rip(s,x,by){const o=ups(x);const t=ask(s,by,{k:"upg",o,t:"Destroy which Upgrade on "+x.nn+"?"},()=>o[0]);if(!t)return;takeUp(x,t);say(by,"destroys a "+UPN[t]+" Upgrade on "+x.nn)}
// Push / Pull, one hex at a time. The player using it picks each hex; a hex that is higher or occupied means a collision (2 damage to everyone in it)
// t: {u} or {r}; O: u = the unit doing it, more = extra collision damage
function shove(s,t,src,n,pull,by,O){O=O||{};const u=t.u||t.r;if(!u||u.p<0)return;if(t.u&&isC(u)){say(u.c,u.nn+" is a Carrier and can’t be moved");return}if(t.u&&by!==u.c&&has(u,"Entrenched")&&byOb(s,u.p)){say(u.c,u.nn+" is Entrenched and can’t be moved");return}
 const S={c:by,u:O.u,n:"Collision"},nm=tname(t);let any=0;const sl=t.u&&slashers(s,u)?new Set:null,end=()=>{if(any&&t.u)ended(s,t.u,sl&&[...sl])};for(let i=0;i<n&&u.p>=0;i++){const d=dist(u.p,src);if(pull&&d<=1&&el(u.p)>=el(src))return end();const m=occ(s),o=B.nb[u.p].filter(h=>pull?dist(h,src)<d:dist(h,src)>d);if(!o.length)return end();
  const bad=h=>m.has(h)||B.imp.has(h)||el(h)>el(u.p),mine=h=>{const x=m.get(h);return x&&x.c===by&&!x.b&&!x.kp};
  const def=()=>{let h=o.find(h=>bad(h)&&!mine(h));if(h===undefined)h=o.find(h=>!bad(h));return h===undefined?null:h};
  const h=ask(s,by,{k:"hex",o,skip:1,t:(pull?"Pull ":"Push ")+nm+" "+(n>1?"("+(i+1)+" of "+n+")":"1 hex"),hit:o.filter(bad)},def);if(h==null)return end();if(t.u)drop(s,u);
  if(bad(h)){const x=m.get(h),dm=2+(O.more||0);say(by,nm+" collides");const z=x&&!x.b&&!x.kp?thing(s,h,x):null;hit(s,t,dm,S);if(z)hit(s,z,dm,S);return end()}
  if(!any){any=1;say(by,(pull?"Pulls ":"Pushes ")+nm)}u.p=h;if(sl)adj(s,u).forEach(x=>sl.add(x))}end()}
function rescue(s,u,h){const c=u.c;s.g[c].splice(s.g[c].indexOf(h),1);s.res[c]++;vp(s,c,2,"Rescues a Garrison");if(has(u,"Escape from Side 7"))juice(s,u,1);if(has(u,"Supply"))gain(s,u,"sh");if(has(u,"Attitude Control Vernier"))roam(s,u,2,"Attitude Control Vernier: Move up to 2")}
// what happens to Objective i when side c contests it: a units of c and e of the other side on or next to it. r: 1 captured, 0 turned neutral, -1 not enough units, 2 already c's.
// A disabled Carrier has left the game (p -1), so it doesn't count
export function claim(s,c,i){const h=B.obj[i];let a=0,e=0;s.u.forEach(o=>{if(o.p>=0&&du(o,h)<=1)o.c===c?a++:e++});return{i,a,e,r:s.o[i]===c?2:a<=e?-1:s.o[i]<0||B.sc.flip?1:0}}
export const beside=(s,u)=>u.p<0?[]:B.obj.map((h,i)=>du(u,h)<=1?i:-1).filter(i=>i>=0);
function contest(s,u,i){const c=u.c,z=claim(s,c,i);if(z.r===2)return;if(z.r<0)return say(c,"can’t take Objective "+(i+1)+": "+z.a+" of its units there against "+z.e);s.o[i]=z.r?c:-1;say(c,(z.r?"captures":"neutralises")+" Objective "+(i+1));nodes(s,c)}
// Shattered Vortex: the first time a side holds all four Nodes it scores at once and the next pulse skips its units
function nodes(s,c){const N=B.sc.nb;if(!N||s.nb[c]||!N.o.every(i=>s.o[i]===c))return;s.nb[c]=1;s.im[c]=1;vp(s,c,N.v,"controls all four Nodes. The next Singularity pulse won’t affect its units")}
const take=(s,c,i)=>{if(s.o[i]!==c){s.o[i]=c;say(c,"captures Objective "+(i+1));nodes(s,c)}};
// put a Remote Weapon System on a hex; the Iśvara then hits something next to it
function place(s,r,h){const was=r.p;r.p=h;say(r.c,(was<0?"deploys the ":"repositions the ")+NM[r.k],{a:[h],f:was<0?s.u[r.o].p:was});
 if(r.k==="EX02-U03A"&&!s.nd[r.c]){const L=B.nb[h].filter(x=>{const q=at(s,x);return q&&q.c!==r.c}),x=pickFoe(s,r.c,L,"Beam Saber Drones: deal 1 damage to which enemy?");if(x!=null)zap(s,x,1,{c:r.c,u:s.u[r.o],n:"Beam Saber Drones"})}}
function rwsHex(s,r,L){const c=r.c,sc=h=>{let v=0;for(const q of s.u)if(q.p>=0){const d=du(q,h);if(r.k==="EX02-U01A")v+=d===1?(q.c===c?1:.9):0;else if(q.c!==c)v+=d===1?2+(q.hp<=1?5:0):d===2?.3:0;else if(d===1)v-=.1}return v};let b=L[0],v=-9;for(const h of L){const x=sc(h);if(x>v){v=x;b=h}}return{h:b,v}}

// Bit Assault, for the AI. Every Remote Weapon System hits at once, so together they can defeat a unit with no more HP and Shields than there are of them: bitAim is the one worth most.
const bitAim=(s,c,L)=>{const n=L.filter(r=>r.p>=0).length;return s.u.filter(q=>q.c!==c&&q.p>=0&&q.hp+q.sh<=n).sort((a,b)=>U[b.k].vp-U[a.k].vp)[0]};
// Where one of them goes: next to that unit while it needs more hits, else to a good place that still hits an enemy. A rival's goes far from everyone when it isn't needed
function bitHex(s,c,r,o,L){const f=bitAim(s,c,L),O=[r.p,...o],by=h=>du(f,h)===1;if(f&&L.filter(x=>x!==r&&x.p>=0&&du(f,x.p)===1&&L.indexOf(x)<L.indexOf(r)).length<f.hp+f.sh){const z=O.filter(by);if(z.length)return r.c===c?rwsHex(s,r,z).h:z[0]}
 const hit=h=>Math.max(0,...B.nb[h].map(x=>at(s,x)).filter(q=>q&&q.c!==c).map(q=>U[q.k].vp/U[q.k].hp));return r.c===c?best(O,h=>rwsHex(s,r,[h]).v*.5+hit(h)):best(O,h=>Math.min(9,...s.u.filter(q=>q.p>=0).map(q=>dist(q.p,h))))}

// ---------- attacks ----------
const xOf=(s,u)=>s.act>=0&&s.u[s.act]===u?s.x:{};
// the weapon as it is right now, after Command abilities and cards
export const eff=(s,u,w)=>{const x=xOf(s,u);let r=w;if(x.lra&&w.n==="120mm Low-Recoil Cannons")r={...r,rg:w.rg+3,fx:{...w.fx,nolos:1}};if((x.nlos||x.nla)&&!r.fx.nolos)r={...r,fx:{...r.fx,nolos:1}};if(x.hy&&w.n==="Hyper Bazooka")r={...r,tl:Math.max(1,r.tl-3)};if(x.mb&&r.tl>1)r={...r,tl:r.tl-1};return r};
// Hyper Jammer: nothing an enemy does from 3 or more hexes away reaches this unit. o: what is on the hex (j when it is only imagined there), d: how far
const jam=(s,c,o,d)=>d>=3&&o.i!==undefined&&o.c!==c&&(o.j!==undefined?o.j:has(s.u[o.i],"Hyper Jammer"));
// what an attack costs against these targets
export const tlOf=(w,T)=>w.fx.gtl&&w.tl>1&&T.some(t=>t.g)?w.tl-1:w.tl;
// Strength, crit floor and Accuracy for an attack made from a hex. ta: the targets, as units or things
export function prof(s,u,w,from,ta){const x=xOf(s,u),f=w.fx,c=u.c;let st=w.st+u.st+(x.str||0)+(x.nx||0),cr=has(u,"Zero System")?7:9,ac=f.acc||0;const T=(ta||[]).map(t=>t.k&&t.p!==undefined&&t.o===undefined?{u:t}:t.o!==undefined?{r:t}:t),P=T.map(pos).filter(h=>h>=0);
 if(has(u,"Fight to the End")){const d=U[u.k].hp-u.hp;st+=(d>=6)+(d>=12)}if(w.n==="Beam Saber"&&x.fc)st+=s.res[c];
 if(f.ally){const m=occ(s);st+=f.ally*pals(s,c).filter(o=>o!==u&&nearU(s,c,from,o,3,m)).length}
 if(f.car&&T.some(t=>t.u&&isC(t.u)))st+=f.car;for(const h of B.tw)if(from===h||s.u.some(o=>o.c===c&&o.p>=0&&(o!==u||isC(u))&&hexes(o).includes(h)))st++;if(s.kp>0&&c===0&&(isC(u)?du(u,B.kp):dist(from,B.kp))<=3)ac++;
 if(f.bysp)st+=u.sp;if(f.big&&T.some(t=>t.u&&U[t.u.k].vp>=9))st+=f.big;if(f.rws&&P.length)st+=Math.max(...T.map(t=>rwsBy(s,pos(t),c,"",t.u)));
 if(f.svs&&T.some(t=>t.u&&t.u.slow))st+=f.svs;if(f.far&&P.length)st-=Math.max(0,dist(from,P[0])-1);if(f.dry&&!u.am)st+=f.dry;if(x.rh&&w.n==="Beam Scythe")st+=x.rh;
 if(has(u,"Opportunist")&&T.some(t=>t.u&&t.u.hp<U[t.u.k].hp))st+=2;if(T.length>1&&s.u.some(q=>q.c===c&&q.p>=0&&has(q,"Execute the Mission")&&(q===u||du(q,from)<=4)))st+=2;
 for(const q of s.u)if(q!==u&&q.c===c&&q.p>=0&&has(q,"Eyes in the Sky")&&near(s,c,q.p,from,3))ac++;
 if(has(u,"Exploit Weakness")&&T.some(t=>t.u&&(t.u.slow||t.u.dis||t.u.fr)))st+=2;if(has(u,"Entrenched")&&byOb(s,from))st+=2;
 if(has(u,"Firing Line")&&from===u.p&&!s.mvd.includes(s.u.indexOf(u))){st++;ac++}if(T.some(t=>rwsBy(s,pos(t),c,"EX02-U02A",t.u)))ac++;return{st,cr,ac}}
// height, Water (-1 for each side standing in it) and Minovsky Particles (-2 once, when not adjacent)
export const accOf=(s,u,from,h)=>h<0||from<0?0:(xOf(s,u).acc||0)+Math.sign(el(from)-el(h))-(B.wet.has(from)?1:0)-(B.wet.has(h)?1:0)-(dist(from,h)>1&&(B.fog.has(from)||B.fog.has(h))?2:0);
export const isHit=(v,acc,cr)=>v!==1&&(v>=cr||v+acc>=4);
// enemy hexes an attack would hit, or null if it isn't allowed
export function tgts(s,u,w0,from,h,dir,m){let L;const w=eff(s,u,w0),nl=w.fx.nolos;if(w.fx.am&&!u.am)return null;
 if(w.hx)L=aoe(from,w,dir).filter(x=>{const o=m.get(x);return o&&o.c!==u.c&&!o.b&&(nl||los(u.c,from,x,m,true))});
 else{const d=dist(from,h),o=m.get(h);if(d>w.rg||d<1||!o||o.c===u.c||o.b||!(nl||los(u.c,from,h,m)))return null;L=[h];if(w.fx.splash)B.nb[h].forEach(x=>{const q=m.get(x);if(q&&q.c!==u.c&&!q.b)L.push(x)})}
 L=L.filter(x=>!jam(s,u.c,m.get(x),dist(from,x)));if(!w.hx&&!L.includes(h))return null;if(!L.length)return null;/* a Carrier is hit once, on the hex that is easiest to hit */if(L.length>1&&L.some(x=>m.get(x).v)){const b=new Map;for(const x of L){const o=m.get(x);if(o.v&&(!b.has(o.i)||accOf(s,u,from,x)>accOf(s,u,from,b.get(o.i)))&&!(b.get(o.i)===h))b.set(o.i,x)}L=L.filter(x=>!m.get(x).v||b.get(m.get(x).i)===x)}
 const E=engaged(s,u,from,m);return E.length&&!L.some(x=>E.includes(x))?null:L}
const pay=(s,u,n)=>{u.t+=n;u.q=s.seq++};
// every attack a unit could make with these weapons, best first. at = must hit this hex
function atks(s,u,ws,at){const m=occ(s),o=[];if(u.p<0)return o;for(const w of ws){const a=(h,d)=>{const L=tgts(s,u,w,u.p,h,d,m);if(!L||(at!==undefined&&!L.some(x=>sameT(m,x,at))))return;o.push({w,h,d,L,v:atkVal(s,u,w,u.p,h,d,m)})};if(w.hx)for(let d=0;d<6;d++)a(-1,d);else for(const[h,x]of m)if(x.c!==u.c&&!x.b)a(h,0)}return o.sort((a,b)=>b.v-a.v)}
// an extra attack given by a card or ability. O: tl fixed cost, dtl change to the cost, at the hex it must hit, must = can't be turned down
function offer(s,u,ws,O){let A=atks(s,u,ws,O.at);if(!A.length)return false;const c=u.c;const cost=w=>O.tl!==undefined?O.tl:Math.max(0,w.tl+(O.dtl||0));
 if(c===HUM){const W=ws.filter(w=>A.some(a=>a.w===w));if(W.length>1||(!O.must&&O.at!==undefined)){const i=ask(s,c,{k:"opt",o:W.map((_,i)=>i),l:W.map(w=>w.n+" (Timeline "+cost(w)+", "+prof(s,u,w,u.p,[]).st+" dice)"),skip:O.must?0:1,t:O.t+": which weapon for "+u.nn+"?"});if(i==null)return false;A=A.filter(a=>a.w===W[i])}else A=A.filter(a=>a.w===W[0]);
  let a=A[0];if(O.at===undefined){const hs=[...new Set(A.flatMap(x=>x.w.hx?x.L:[x.h]))],h=ask(s,c,{k:"hex",o:hs,skip:O.must?0:1,t:O.t+": choose a target for "+a.w.n});if(h==null)return false;a=A.filter(x=>x.w.hx?x.L.includes(h):x.h===h).sort((x,y)=>y.L.length-x.L.length)[0]}
  attack(s,u,a.w,a.h,a.d,{tl:cost(a.w)});return true}
 const a=A.slice().sort((a,b)=>b.v-cost(b.w)*W0.tl-a.v+cost(a.w)*W0.tl)[0];if(!O.must&&a.v-cost(a.w)*W0.tl<0)return false;attack(s,u,a.w,a.h,a.d,{tl:cost(a.w)});return true}
// cards that add to the attack before the roll: [Strength, Accuracy] or null when they can't be used
export const PRE={"ST01-T16":()=>[3,0],"ST01-T08":()=>[2,0],"DX01-T10":(s,u)=>tr(u,"Earth Federation")?[4,0]:null,"DX01-T30":(s,u,T)=>T.some(t=>t.u&&U[t.u.k].vp>U[u.k].vp)?[4,0]:null,"PA01-T04":(s,u)=>pals(s,u.c).some(q=>q!==u&&nearU(s,u.c,u.p,q,3))?[2,2]:null,"EX02-T08":(s,u,T)=>[3+Math.max(0,...T.map(t=>rwsBy(s,pos(t),u.c,"",t.u))),0],"EX03-T08":(s,u)=>tr(u,"Mass Produced")?[4,0]:null,"EX04-T08":(s,u)=>foesIn(s,u.c,u.p,3).length>1?[4,0]:null,"PA01-T07":(s,u)=>s.gd[u.c]>=3&&s.act>=0&&s.u[s.act].c===u.c?[4,0]:null};
// an attack, then whatever may follow once it is resolved. 0 when it isn't allowed or has no crit
export function attack(s,u,w0,h,dir,o){const r=attack1(s,u,w0,h,dir,o);if(r===null)return 0;const c=u.c,k="EX03-T02";if(!(o&&o.rep)&&can(s,c,k)){const L=()=>live(s,c).filter(q=>q!==u&&q.k==="EX03-U02"&&atks(s,q,U[q.k].w).length),V=q=>Math.max(...atks(s,q,U[q.k].w).map(x=>x.v-Math.max(0,x.w.tl-2)*W0.tl));
  respond(s,c,()=>u.nn+"’s attack is done",null,()=>can(s,c,k)&&L().length?[crd(k,()=>Math.max(...L().map(V))>1.2?1:0,()=>{const Z=L(),x=ask(s,c,{k:"hex",o:Z.map(q=>q.p),t:"Follow Through: who attacks?"},()=>best(Z.map(q=>q.p),h=>V(at(s,h))));offer(s,at(s,x),U["EX03-U02"].w,{dtl:-2,t:"Follow Through"})})]:[])}return r}
function attack1(s,u,w0,h,dir,o){o=o||{};const m=occ(s),c=u.c,e=1-c,w=eff(s,u,w0),f=w.fx,X=xOf(s,u),L=tgts(s,u,w0,u.p,h,dir,m);if(!L)return null;
 const T=L.map(x=>thing(s,x,m.get(x))),cost=o.tl!==undefined?o.tl:tlOf(w,T);if(cost)pay(s,u,cost);const un=()=>T.filter(t=>t.u),src={c,u};
 if(X.sat&&w.n==="120mm Machine Gun"){const q=foesIn(s,c,u.p,3).filter(x=>!L.includes(x)),x=pickFoe(s,c,q,"Saturated Fire: choose a second target",1);if(x!=null)T.push(thing(s,x,m.get(x)))}
 /* 1 Ammo for each target (Q51) */if(f.am){u.am--;let k=1;while(u.am>0){const q=foesIn(s,c,u.p,w.rg).filter(x=>!T.some(t=>sameT(m,pos(t),x))),x=pickFoe(s,c,q,"Beam Gatling: spend 1 more Ammo on another target? ("+u.am+" left)",1);if(x==null)break;u.am--;k++;T.push(thing(s,x,m.get(x)))}say(c,u.nn+" spends "+k+" Ammo, "+u.am+" left")}
 say(c,(X===s.x&&s.act>=0?"":u.nn+" ")+"attacks "+T.map(tname).join(" and ")+" with "+w.n,{f:u.p,a:T.map(pos)});
 const nd0=s.nd.slice();if(has(u,"Newtype Destroyer")||f.nr)s.nd[e]=1;if(T.some(t=>t.u&&has(t.u,"Newtype Destroyer")))s.nd[c]=1;
 let bonus=0,accB=0;const red=new Map,key=t=>t.g?"g"+t.h:t.kp?"kp":t.u||t.r,less=(t,n)=>red.set(key(t),(red.get(key(t))||0)+n),TN=()=>T.map(tname).join(" and ");const chs=new Set;let swing=0,R=[];const netS=t=>R.length?net(t):0,alive=t=>t.g?s.g[e].includes(t.h):pos(t)>=0;
 const nextA=X.nx||0,strength=()=>prof(s,u,w,u.p,T).st+bonus;
 // Before Attack Roll: attacker, then defender
 if(f.pull)T.filter(t=>!t.g).forEach(t=>shove(s,t,u.p,1,true,c,{u}));
 respond(s,c,()=>"Before you roll: use a card or ability?",()=>u.nn+" attacks "+TN()+" with "+strength()+" dice.",()=>{const O=[],want=k=>o.boost===k?1:0;if(u.p<0)return O;for(const k in PRE)if(can(s,c,k)){const b=PRE[k](s,u,T);if(b)O.push(crd(k,()=>want(k),()=>{bonus+=b[0];accB+=b[1];if(k==="ST01-T08")un().forEach(t=>rip(s,t.u,c))}))}
  if(f.spend&&u.e>0)O.push(abil(s,u,"Energy for Strength +2",1,()=>un().length?1:0,()=>{bonus+=2}));
  if(has(u,"Coordinated Payload")&&u.e>0){const n=pals(s,c).filter(q=>q!==u&&nearU(s,c,u.p,q,3)).length;if(n)O.push(abil(s,u,"Coordinated Payload",1,()=>un().length?1:0,()=>{bonus+=2*n}))}
  for(const q of live(s,c))if(q!==u&&has(q,"Psycho-Frame Synchrony")&&q.e>0&&q.st>0&&near(s,c,q.p,u.p,3))O.push(abil(s,q,"Psycho-Frame Synchrony",1,()=>q.st>1&&un().length?1:0,()=>{bonus+=q.st}));
  for(const q of live(s,c))if(q!==u&&has(q,"Combined Arms")&&q.e>0&&near(s,c,q.p,u.p,3))O.push(abil(s,q,"Combined Arms",1,()=>un().length?1:0,()=>{bonus+=3}));return O});
 const swapT=(t,q)=>{const a=q.p,b=pos(t),was=tname(t);if(t.g)s.g[e][s.g[e].indexOf(t.h)]=a;else(t.u||t.r).p=a;q.p=b;const old=t.u;delete t.g;delete t.h;delete t.r;t.u=q;chs.add(q);say(e,q.nn+" swaps with "+was+" and becomes the target");if(old)ended(s,old);ended(s,q)};
 const fits=(t,q,n)=>pos(t)>=0&&!t.kp&&!(t.u&&isC(t.u))&&!isC(q)&&q.p>=0&&!T.some(z=>z.u===q)&&near(s,e,q.p,pos(t),n)&&!B.bs.has(q.p),who=(q,n)=>T.filter(t=>fits(t,q,n));
 const est=()=>strength()*.75,cover=(q,n,f)=>{const t=(f||who)(q,n).slice().sort((a,b)=>(b.u?U[b.u.k].vp:2)-(a.u?U[a.u.k].vp:2))[0];if(!t)return 0;const d=est(),hp=t.u?t.u.hp+t.u.sh:1,v=t.u?U[t.u.k].vp:2;return d>=hp*.8&&d<(q.hp+q.sh)*.8?v:t.u&&U[q.k].vp<v-2&&d>=hp*.8?1:0};
 const chal=(q,n)=>{const L=who(q,n),x=ask(s,e,{k:"hex",o:L.map(pos),t:q.nn+" swaps with whom?"},()=>pos(L.slice().sort((a,b)=>(b.u?U[b.u.k].vp:2)-(a.u?U[a.u.k].vp:2))[0]));const t=L.find(t=>pos(t)===x);if(t)swapT(t,q)};
 // Bold Stand: GM may use Challenge within Range 4, so with Line of Sight, on units only (a Garrison is an ally but not a unit). A GM that is already defending can't use Challenge (Q21) and only takes 2 less (Q146)
 const BS="DX01-T04",whoU=(q,n)=>who(q,n).filter(t=>t.u),def=q=>T.some(t=>t.u===q),gms=()=>live(s,e).filter(q=>q.k==="DX01-U04"&&(def(q)||(!s.nd[e]&&whoU(q,4).length))),
  bsV=q=>def(q)?(est()>=(q.hp+q.sh)*.7||strength()>=8?1:0):cover({...q,hp:q.hp+2},4,whoU),
  bsI=()=>{if(!can(s,e,BS))return"";const G=gms();return G.length&&G.every(def)?G[0].nn+" is already the target, so Bold Stand only takes 2 off the damage it is dealt. Challenge is for other allied units.":""};
 if(HUM===e&&can(s,e,BS)&&!s.nd[e]&&!gms().length)for(const q of live(s,e))if(q.k==="DX01-U04"){const t=T.find(t=>t.u&&!isC(t.u)&&t.u.p>=0&&dist(q.p,t.u.p)<=4&&!near(s,e,q.p,t.u.p,4));if(t){say(e,"can’t play Bold Stand: "+q.nn+" has no Line of Sight to "+t.u.nn);break}}
 respond(s,e,()=>u.nn+" is about to roll "+Math.max(0,strength())+" dice against "+TN(),bsI,()=>{const O=[],q0=un().slice().sort((a,b)=>U[b.u.k].vp-U[a.u.k].vp)[0],hot=()=>q0&&(est()>=(q0.u.hp+q0.u.sh)*.7||strength()>=8);
  if(can(s,e,"ST01-T17")&&T.length)O.push(crd("ST01-T17",()=>hot()?1:0,()=>{const t=whom("Neutralize: who takes 2 less damage?");less(t,2);rip(s,u,e)}));
  if(can(s,e,"PA01-T09"))O.push(crd("PA01-T09",()=>hot()?1:0,()=>{accB-=2}));
  for(const q of live(s,e))if(has(q,"Challenge")&&who(q,2).length)O.push(abil(s,q,"Challenge",0,()=>cover(q,2),()=>chal(q,2)));
  if(can(s,e,BS)&&gms().length)O.push(crd(BS,()=>Math.max(...gms().map(bsV)),()=>{const G=gms(),g=G.length>1?at(s,ask(s,e,{k:"hex",o:G.map(q=>q.p),t:"Bold Stand: which GM?"},()=>best(G.map(q=>q.p),h=>bsV(at(s,h))))):G[0];
   if(!def(g)){const L=whoU(g,4),x=ask(s,e,{k:"hex",o:L.map(pos),skip:1,t:"Bold Stand: "+g.nn+" swaps with whom?"},()=>pos(best(L,t=>U[t.u.k].vp))),t=L.find(t=>pos(t)===x);if(t)swapT(t,g)}red.set(g,(red.get(g)||0)+2)}));
  if(can(s,e,"EX02-T09")&&!s.nd[e]){const L=live(s,e).filter(q=>who(q,2).length);if(L.length)O.push(crd("EX02-T09",()=>Math.max(...L.map(q=>cover(q,2)))-.5,()=>{const h=ask(s,e,{k:"hex",o:L.map(q=>q.p),t:"Interception: who gains Challenge?"},()=>L.slice().sort((a,b)=>cover(b,2)-cover(a,2))[0].p);chal(at(s,h),2)}))}
  return O});
 // choose a defender for a card that names one
 function whom(t){const L=T.filter(x=>pos(x)>=0);if(!L.length)return T[0];const b=()=>L.slice().sort((a,b)=>(b.u?1:0)-(a.u?1:0)||(b.u&&a.u?(netS(b)>=b.u.hp)-(netS(a)>=a.u.hp)||U[b.u.k].vp-U[a.u.k].vp:0))[0],x=ask(s,e,{k:"hex",o:L.map(pos),t},()=>pos(b()));return L.find(z=>pos(z)===x)||b()}
 const P=prof(s,u,w,u.p,T);if(X.nx){delete s.x.nx}if(X.nlos)delete s.x.nlos;const acc=t=>accB+P.ac+accOf(s,u,u.p,pos(t)),top=()=>Math.max(...T.map(acc));for(let i=0;i<Math.max(0,P.st+bonus);i++)R.push(d10());say(c,"rolls "+R.length+" dice"+(top()?" (Accuracy "+(top()>0?"+":"")+top()+")":""),{d:R.slice(),cr:P.cr,ac:top()});
 let plus=X.dm||0,noc=false,ra=0;
 const allUp=()=>u.st+u.sp+u.sh+u.sd,cb=()=>{const k=noc?0:R.filter(v=>v>=P.cr).length;return k>=(f.cn||1)?(f.cb||0)+(f.per?Math.min(4,k):0)+(f.perSh?Math.min(4,u.sh+u.sd):0)+(f.perUp?Math.min(4,allUp()):0):0};
 const raw=t=>Math.max(0,R.filter(v=>isHit(v,acc(t),P.cr)).length+cb()+plus-ra-(red.get(key(t))||0)-rwsBy(s,pos(t),e,"EX02-U01A",t.u));
 const net=t=>{if(!t.u)return raw(t);let d=raw(t);if(t.u.fr&&d>=3)d+=3;return Math.max(0,d-t.u.sh)};
 const showR=()=>say(c,"dice are now",{d:R.slice(),cr:P.cr,ac:top()}),crits=n=>{for(let i=0;i<n;i++){let j=-1;R.forEach((v,x)=>{if(v<P.cr&&(j<0||v<R[j]))j=x});if(j>=0)R[j]=10}showR()},miss=()=>R.map((v,i)=>isHit(v,top(),P.cr)?-1:i).filter(i=>i>=0),again=n=>{const M=miss().slice(0,n);M.forEach(i=>R[i]=d10());showR();return M.length};
 const kills=()=>un().filter(t=>net(t)>=t.u.hp).length,view=()=>T.filter(t=>pos(t)>=0).map(t=>t.u?tname(t)+" takes "+net(t)+" of "+t.u.hp+" HP":t.kp?tname(t)+" takes "+raw(t)+" of "+s.kp+" HP":tname(t)+(raw(t)?" is destroyed":" survives")).join(". ")+".";
 // After Attack Roll: attacker (then Disarm), then defender
 if(f.noSh)un().forEach(t=>{if(t.u.sh)say(c,t.u.nn+"’s Shields are deactivated");t.u.sd+=t.u.sh;t.u.sh=0});
 if(X.rip)un().forEach(t=>rip(s,t.u,c));if(f.rip)un().forEach(t=>rip(s,t.u,c));
 if(f.pushA)T.filter(t=>!t.g).forEach(t=>shove(s,t,u.p,f.pushA,false,c,{u}));
 if(f.near&&T.length&&pos(T[0])>=0)roam(s,u,1,"Shackle Claw: Move 1 towards the target",{ter:1,ok:towards(pos(T[0])),def:r=>r.length?r[0]:null});
 if(f.cap){const ob=B.obj.filter((q,i)=>s.o[i]!==c&&T.some(t=>pos(t)>=0&&dist(q,pos(t))<=1)),q=ask(s,c,{k:"hex",o:ob,t:"Claiming Vengeance: capture which Objective?"},()=>ob.slice().sort((a,b)=>B.ov[B.obj.indexOf(b)]-B.ov[B.obj.indexOf(a)])[0]);if(q!=null)take(s,c,B.obj.indexOf(q))}
 const DX=u.dis; // Disarm re-rolls hits afterwards, so changing dice first is a waste
 respond(s,c,()=>"You rolled "+R.join(", "),view,()=>{const O=[],need=un().length>0,gainK=n=>{const a=kills(),S=R.slice();plus+=n;const b=kills();plus-=n;R=S;return b>a?1:0};
  if(can(s,c,"ST01-T18")&&need)O.push(crd("ST01-T18",()=>gainK(1),()=>{plus++}));
  if(u.k==="DX01-U07"&&can(s,c,"DX01-T16"))O.push(crd("DX01-T16",()=>!DX&&!R.some(v=>v>=P.cr)&&need?1:0,()=>{crits(1);swing=1}));
  if(can(s,c,"EX01-T08")&&miss().length)O.push(crd("EX01-T08",()=>miss().length>=3&&!DX?1:0,()=>{if(again(99)>=3)draw(s,c)}));
  if(u.p>=0&&has(u,"Newtype Reflexes")&&u.e>0)O.push(abil(s,u,"Newtype Reflexes",1,()=>need&&!DX?2:0,()=>crits(2)));
  if(u.p>=0&&has(u,"Toss Away")&&u.e>0&&T.some(t=>!t.g&&pos(t)>=0))O.push(abil(s,u,"Toss Away",1,()=>.5,()=>T.filter(t=>!t.g).forEach(t=>shove(s,t,u.p,2,false,c,{u}))));
  for(const q of live(s,c)){if(has(q,"Permet Burst")&&q.e>0&&(q===u||near(s,c,q.p,u.p,3)))O.push(abil(s,q,"Permet Burst",1,()=>need&&!DX?1:0,()=>crits(1)));if(q!==u&&has(q,"Inspiring Presence")&&near(s,c,q.p,u.p,2)&&miss().length)O.push(abil(s,q,"Inspiring Presence",0,()=>DX?0:3,()=>again(3)))}
  return O});
 if(u.dis){const a=top();R=R.map(v=>isHit(v,a,P.cr)?d10():v);noc=true;u.dis=0;say(c,"is Disarmed: re-rolls the hits, no crit effect",{d:R.slice(),cr:P.cr,ac:top()})}
 let fort=null;const dv=n=>{let b=0;for(const t of un()){const d=net(t);b=Math.max(b,d>=t.u.hp?(d-n<t.u.hp?3:0):d>=5?1:0)}return b};
 respond(s,e,()=>u.nn+" rolled "+R.join(", "),view,()=>{const O=[],q=(k,n,t,ok,more)=>{if(!can(s,e,k))return;const L=T.filter(z=>pos(z)>=0&&(!ok||ok(z)));if(L.length)O.push(crd(k,()=>dv(n),()=>{const x=ask(s,e,{k:"hex",o:L.map(pos),t},()=>pos(L.slice().sort((a,b)=>(b.u?1:0)-(a.u?1:0)||(b.u&&a.u?(net(b)>=b.u.hp)-(net(a)>=a.u.hp)||net(b)-net(a):0))[0])),z=L.find(z=>pos(z)===x);less(z,n);if(more)more(z)}))};
  if(!T.some(t=>pos(t)>=0))return O;
  q("ST01-T09",3,"Quick Block: who takes 3 less damage?");q("DX01-T11",2,"Federation Shield: who takes 2 less damage and gains a Shield?",z=>z.u&&tr(z.u,"Earth Federation"),z=>gain(s,z.u,"sh"));
  q("DX01-T27",2,"Zeon Fortification: who takes 2 less damage?",null,z=>{fort=z});q("EX01-T09",4,"Grunt’s Guard: who takes 4 less damage?",z=>(z.u?U[z.u.k].vp:2)<U[u.k].vp);
  if(can(s,e,"EX02-T07")){const n=z=>3+s.w.filter(r=>r.c===e&&r.p>=0&&near(s,e,pos(z),r.p,2)).length;O.push(crd("EX02-T07",()=>dv(3),()=>{const z=whom("BIT Shield: who takes less damage?");less(z,n(z))}))}
  if(can(s,e,"EX04-T06")){const n=z=>3+s.u.filter(q=>q.c===c&&q.p>=0&&nearU(s,e,pos(z),q,3)).length;O.push(crd("EX04-T06",()=>dv(4),()=>{const z=whom("Alone, Not Weak: who takes less damage?");less(z,n(z))}))}
  const gf=un().find(t=>t.u.k==="EX03-U01"&&t.u.p>=0);if(gf&&can(s,e,"EX03-T01"))O.push(crd("EX03-T01",()=>Math.max(net(gf)<gf.u.hp?1:0,dv(1)),()=>{juice(s,gf.u,1);gain(s,gf.u,"sh");gain(s,gf.u,"st")}));
  if(can(s,e,"DX01-T12"))O.push(crd("DX01-T12",()=>dv(3),()=>{ra+=3}));if(cost<=3&&can(s,e,"DX01-T15"))O.push(crd("DX01-T15",()=>dv(4),()=>{ra+=4}));
  for(const ch of chs)if(ch.p>=0&&has(ch,"Guard")&&ch.e>0)O.push(abil(s,ch,"Guard",1,()=>dv(1)>0?1:0,()=>gain(s,ch,"sh")));return O});
 // crit effects, then damage
 const cr0=noc?0:R.filter(v=>v>=P.cr).length,crit=cr0>=(f.cn||1)?cr0:0;if(crit&&f.x2){const x=[d10(),d10()];R.push(...x);say(c,"crit: rolls 2 more dice",{d:x,cr:P.cr,ac:top()})}
 if(crit){un().forEach(t=>{if(f.slow)stat(s,c,t.u,"slow");if(f.dis)stat(s,c,t.u,"dis")});if(f.push)T.filter(t=>!t.g).forEach(t=>shove(s,t,u.p,f.push,false,c,{u,more:swing}));if(f.ripc)un().forEach(t=>rip(s,t.u,c));if(f.en)juice(s,u,1);if(f.spd)gain(s,u,"sp");
  if(f.drones){const r=s.w.find(r=>r.o===s.u.indexOf(u)&&r.p>=0);if(r)once(B.nb[r.p],occ(s)).forEach(x=>{const q=occ(s).get(x);if(q&&q.c===e&&!q.b)hit(s,thing(s,x,q),2,{...src,n:NM[r.k]})})}}
 const dm=T.map(t=>{let d=raw(t);if(t.u&&t.u.fr&&d>=3&&pos(t)>=0){d+=3;t.u.fr=0;say(e,t.u.nn+" is Fractured: 3 more damage")}return d}),on=T.map(t=>pos(t)>=0);
 say(c,T.map((t,i)=>!on[i]?tname(t)+" is already gone":t.u||t.kp?dm[i]+" damage to "+tname(t):(dm[i]?"hits ":"misses ")+tname(t).replace(/^a /,"the ")).join(", ")+(crit?" (crit)":""));
 const dealt=[];T.forEach((t,i)=>{if(!on[i])return;if(dm[i])dealt.push(t);const d0=t.u&&t.u.df;hit(s,t,dm[i],src,true);/* defeated, and back at once: this attack is done with it */if(t.u&&t.u.df!==d0)t.gone=1});
 if(f.load&&u.p>=0&&u.am<3){u.am=3;say(c,u.nn+" has 3 Ammo again")}
 if(X.mb&&!X.mbd){X.mbk=[...new Set([...(X.mbk||[]),...dealt.map(t=>t.u?"u"+s.u.indexOf(t.u):key(t)+"")])];if(X.mbk.length>1){X.mbd=1;draw(s,c)}}
 // After Combat Damage: attacker, then defender
 if(crit&&f.frac)un().filter(t=>pos(t)>=0).forEach(t=>stat(s,c,t.u,"fr"));if(crit&&f.str&&u.p>=0)gain(s,u,"st");
 const aliveT=()=>un().filter(t=>t.u.p>=0&&!t.gone);
 respond(s,c,()=>"Your attack is done",()=>aliveT().map(t=>tname(t)+" has "+t.u.hp+" HP").join(". "),()=>{const O=[],A=aliveT();
  if(u.p>=0&&u.k==="ST01-U02"&&A.length&&can(s,c,"ST01-T02"))O.push(crd("ST01-T02",()=>u.hp>4&&A.some(t=>t.u.hp+t.u.sh<=2)?1:0,()=>{const x={...src,n:CD["ST01-T02"].name};A.forEach(t=>hurt(s,t.u,2,x));hurt(s,u,2,x)}));
  if(u.p>=0&&u.e>0&&has(u,"Cowardly Shot")&&A.some(t=>!t.u.slow))O.push(abil(s,u,"Cowardly Shot",1,()=>0,()=>A.forEach(t=>stat(s,c,t.u,"slow"))));
  if(u.p>=0&&u.e>0&&has(u,"Lockdown")){const Z=A.filter(t=>!t.u.slow&&rwsBy(s,t.u.p,c,"EX02-U02A",t.u));if(Z.length)O.push(abil(s,u,"Lockdown",1,()=>.2,()=>stat(s,c,Z[0].u,"slow")))}
  if(u.p>=0&&u.e>0&&has(u,"Stunning Shot")&&A.length)O.push(abil(s,u,"Stunning Shot",1,()=>1,()=>A.forEach(t=>later(s,c,t.u,1))));
  for(const q of live(s,c))if(q!==u&&has(q,"Artillery Support")){const Z=T.filter(t=>pos(t)>=0&&near(s,c,q.p,pos(t),3)&&!(t.u&&has(t.u,"Hyper Jammer")&&dist(q.p,pos(t))>=3)&&(!t.g||s.g[e].includes(t.h)));if(Z.length)O.push(abil(s,q,"Artillery Support",0,()=>3,()=>Z.forEach(t=>hit(s,t,1,{c,u:q,n:"Artillery Support"}))))}
  return O});
 if(u.p>=0&&has(u,"Crowd Control")&&dealt.length>1&&!s.nd[c])draw(s,c);
 if(fort&&fort.u&&fort.u.p>=0){hurt(s,u,2,{c:e,u:fort.u,n:"Zeon Fortification"})}
 respond(s,e,()=>u.nn+"’s attack is done",null,()=>{const O=[];if(u.p<0)return O;for(const q of live(s,e))if(has(q,"Tri-Star Assault")&&q.e>0&&T.some(t=>t.u!==q)&&nearU(s,e,q.p,u,4))O.push(abil(s,q,"Tri-Star Assault",1,()=>2,()=>hurt(s,u,3,{c:e,u:q,n:"Tri-Star Assault"})));
  if(can(s,e,"PA01-T08")){const Z=aliveT().filter(t=>atks(s,t.u,U[t.u.k].w,u.p).length);if(Z.length)O.push(crd("PA01-T08",()=>2,()=>{const x=ask(s,e,{k:"hex",o:Z.map(pos),t:"Counter Attack: who attacks?"},()=>pos(Z[0])),t=Z.find(t=>pos(t)===x);offer(s,t.u,U[t.u.k].w,{dtl:-1,at:u.p,t:"Counter Attack",must:1})}))}return O});
 s.nd=nd0;
 if(f.team)for(const q of live(s,c).filter(q=>q!==u&&u.p>=0&&nearU(s,c,u.p,q,3))){const t=T[0];if(!alive(t))break;if(q.p<0)continue;const tp=pos(t);roam(s,q,2,q.nn+": Move up to 2 towards "+tname(t),{ok:towards(tp),def:r=>atks(s,q,U[q.k].w,tp).length?null:r.slice().sort((a,b)=>dist(a,tp)-dist(b,tp))[0]});if(q.p>=0&&alive(t))offer(s,q,U[q.k].w,{at:pos(t),t:"Three-Pronged Assault"})}
 if(u.p<0)return crit;
 if(f.dash){const r=reach(s,u,u.p,dashN(u,s),occ(s)),x=ask(s,c,{k:"hex",o:r,skip:1,t:"Zaku Bazooka: Dash at Timeline 0"},()=>bestHex(s,u,r,1));if(x!=null&&x>=0){rush(s,u,x,"Dashes at Timeline 0",dashN(u,s))}}
 if(f.mv&&crit&&u.p>=0)roam(s,u,2,"Crit: Move up to 2",{noEng:1});
 if(f.rep&&crit&&o.rep)say(c,"crit on the repeat attack: it can’t repeat again");
 if(f.rep&&crit&&!o.rep&&u.p>=0){const t=T[0];if(t.g?s.g[e].includes(t.h):pos(t)>=0){say(c,"crit: repeats the attack once, at Timeline 0");attack(s,u,w0,pos(t),dir,{tl:0,rep:1})}}
 return crit}
export const adj=(s,u)=>{const m=occ(s);return u.p<0?[]:(isC(u)?[...new Set(hexes(u).flatMap(h=>B.nb[h]))]:B.nb[u.p]).filter(h=>{const o=m.get(h);return o&&o.c!==u.c&&!o.b})};
const adjU=(s,u)=>adj(s,u).filter(h=>at(s,h));
function kick(s,u){if(!has(u,"Char Kick")||u.p<0)return;const L=adj(s,u),h=pickFoe(s,u.c,L,"Char Kick: deal 1 damage to an adjacent enemy",1);if(h!=null){zap(s,h,1,{c:u.c,u,n:"Char Kick"})}}

// ---------- the Timeline ----------
// Exemplar Commander: at the start of rounds 5 and 10 of each Phase. s.rc: how many of those have begun
const RCM=[5,10,15,20];
function rally(s){for(const c of[0,1])for(const g of live(s,c))if(has(g,"Exemplar Commander"))respond(s,c,()=>"Round "+((RCM[s.rc-1]-1)%10+1)+" begins",null,()=>{const L=live(s,c).filter(q=>tr(q,"Mass Produced")&&du(q,g.p)<=4);return L.length&&g.p>=0?[abil(s,g,"Exemplar Commander",0,()=>1,()=>{const h=ask(s,c,{k:"hex",o:L.map(q=>q.p),t:"Exemplar Commander: who gains 1 Energy?"},()=>L.slice().sort((a,b)=>a.e-b.e||a.t-b.t)[0].p);juice(s,at(s,h),1)})]:[]})}
export function next(s){for(;;){const lo=Math.min(...s.u.map(u=>u.t)),PL=B.sc.pl,rc=s.rc||0;
  if(rc<4&&lo>=RCM[rc]&&(rc<2||s.ph===2)){s.rc=rc+1;rally(s);continue}
  if(PL&&s.pu<4&&lo>PL.at[s.pu%2]+(s.pu>1?10:0)){pulse(s);continue}
  if(s.ph===1&&lo>10){score(s);s.ph=2;for(const c of[0,1])s.hand[c].push(...s.deck[c].splice(0,3));say(-1,"Phase 2: both players draw 3 cards",{hd:1});continue}
  if(lo>END){if(!s.over){score(s);s.over=true}return-1}
  const top=[0,1].map(c=>{let b=-1;s.u.forEach((u,i)=>{if(u.c===c&&u.t===lo&&(b<0||u.q<s.u[b].q))b=i});return b});
  if(top[0]<0)return top[1];if(top[1]<0)return top[0];if(s.last>=0)return top[1-s.last];
  let a,b;do{a=d10();b=d10()}while(a===b);say(-1,"Roll to act first: Red "+a+", Blue "+b);return top[a>b?0:1]}}
function score(s){if(s.kp>0){s.ovp[0]+=5;vp(s,0,5,"holds Kycilia’s Command Post")}B.obj.forEach((_,i)=>{const c=s.o[i];if(c>=0){s.ovp[c]+=B.ov[i];vp(s,c,B.ov[i],"scores Objective "+(i+1))}});s.u.forEach(u=>{if(u.cr!=null){const v=B.sc.cr.v;s.ovp[u.c]+=v;vp(s,u.c,v,"scores supply crate "+(u.cr+1))}})}
// Shattered Vortex: the Singularity pulses at the end of rounds 5 and 10 of each Phase. Whoever controls it picks the effect and takes a data core; if nobody does it is random
function pulse(s){const k=s.pu++,P=B.sc.pl,X=P.fx[k],own=s.o[0],im=s.im,T=x=>x.replace(/[[\]]/g,"");let a;say(-1,"Singularity pulse "+(k+1)+": "+X.n,{hd:1});
 if(own>=0){a=ask(s,own,{k:"opt",o:[0,1],l:X.a.map(T),t:"You control the Singularity. Which effect?"},()=>pulseV(s,k,0,own)>=pulseV(s,k,1,own)?0:1);say(own,"chooses: "+T(X.a[a]));const n=++s.dc[own],g=P.core[n]-P.core[n-1];if(g)vp(s,own,g,"collects data core "+n);else say(own,"collects data core "+n)}
 else{a=d10()<=5?0:1;say(-1,"Random effect: "+T(X.a[a]))}
 s.pf={k,a,im};s.im=[0,0];const L=s.u.filter(u=>u.p>=0&&!im[u.c]).sort((x,y)=>x.t-y.t||x.q-y.q);
 if(k===2){if(a===0)for(const by of[0,1])L.forEach(u=>{if(u.c!==by&&cnt(u))rip(s,u,by)});else L.forEach(u=>{if(u.e>0){u.e--;say(u.c,u.nn+" loses 1 Energy")}})}
 if(k===3)L.filter(u=>dist(u.p,B.obj[0])<=2===(a===0)).forEach(u=>{say(u.c,u.nn+" takes 6 damage");hurt(s,u,6)})}
// how good a pulse effect is for side c
function pulseV(s,k,a,c){let v=0;for(const u of s.u)if(u.p>=0&&!s.im[u.c]){const K=U[u.k],g=u.c===c?1:-1;let x=0;if(k===0)x=(a?-.2:.2)*Math.min(9,...B.obj.filter((_,i)=>s.o[i]!==u.c).map(h=>dist(h,u.p)));if(k===1&&byOb(s,u.p))x=a?-1.2:-2/K.hp*K.vp*W0.dmg-(u.hp+u.sh<=2?K.vp:0);if(k===2)x=a?(u.e?-W0.en:0):(cnt(u)?-1.3:0);if(k===3&&dist(u.p,B.obj[0])<=2===(a===0)&&u.hp+u.sh<=6)x=-K.vp;v+=g*x}return v}
export const winner=s=>s.vp[0]>s.vp[1]?0:s.vp[1]>s.vp[0]?1:s.last;
export function begin(s,i){const u=s.u[i];s.cu=[0,0];s.x={};s.mvd=[];s.act=i;s.t0=u.t;say(u.c,u.nn+", round "+((u.t-1)%10+1),{hd:1});if(u.sd){u.sh+=u.sd;u.sd=0}if(u.p<0&&B.car)return launch(s,u);if(u.p<0){u.p=B.base[u.c][0];if(B.base[u.c].length>1)s.x.dep=1;say(u.c,"deploys");if(has(u,"Fueled"))juice(s,u,1)}}
// deploy next to the middle hex of the Carrier (its level doesn't matter). If those hexes are all taken: treat one as empty and Advance at once, or Energize and wait
function launch(s,u){const c=u.c;let m=occ(s),L=docks(s,c),t="Deploy "+u.nn+": which hex?",vt=B.sc.vt&&B.obj[B.sc.vt];
 if(vt&&u.df&&can(s,c,"DX01-T36")){const Z=[vt,...B.nb[vt]].filter(h=>!m.has(h)&&!B.imp.has(h));if(Z.length)respond(s,c,()=>u.nn+" is about to redeploy",()=>"It can go on or next to the Vantage Point.",()=>can(s,c,"DX01-T36")?[crd("DX01-T36",()=>depV(s,u,Z)>depV(s,u,L.filter(h=>!m.has(h)))+1?1:0,()=>{L=Z})]:[])}
 let F=L.filter(h=>!m.has(h));if(!F.length){s.x.blk=1;F=L.filter(h=>reach(s,u,h,advN(u,s),m).length);t=u.nn+" has no free hex to deploy on. Treat which one as empty? It must Advance at once"}
 if(!F.length){delete s.x.blk;pay(s,u,2);u.e++;s.x.pr=1;say(c,"has nowhere to deploy: Energizes and stays in Reserve");return}
 u.p=ask(s,c,{k:"hex",o:F,t},()=>best(F,h=>depV(s,u,[h])));say(c,"deploys",{a:[u.p],f:hexes(s.u.find(q=>q.c===c&&isC(q)))[1]});if(has(u,"Fueled"))juice(s,u,1);if(!s.x.blk)land(s,u)}
// how good a place to deploy is: the best hex it could Advance to from there
const depV=(s,u,L)=>{const m=occ(s);let v=-99;for(const h of L){const t=(s.up[h]?W0.up:0)+(s.en[h]?W0.en:0);if(!s.x.blk)v=Math.max(v,posVal(s,u,h)+t*.2);for(const x of reach(s,u,h,advN(u,s),m))v=Math.max(v,posVal(s,u,x)+t)}return v};
// may the person end the turn now? A Primary Action is needed, and a unit can't stay on its Base
export function canEnd(s){const u=s.u[s.act];if(u.p<0)return true;if(!s.x.pr||s.x.blk)return false;return !B.bs.has(u.p)||!!s.x.adv||!reach(s,u,u.p,advN(u,s),occ(s)).length}
export function finish(s){const u=s.u[s.act];if(s.x.blk&&u.p>=0)go(s,u,bestOf(s,u,reach(s,u,u.p,advN(u,s),occ(s))),"Advances",advN(u,s));
 if(u.p>=0&&!s.x.pr){pay(s,u,2);u.e++;s.x.pr=1;say(u.c,"Energizes");grab(s,u)}
 if(B.bs.has(u.p)){const r=reach(s,u,u.p,3,occ(s),true);if(r.length)go(s,u,bestOf(s,u,r),"moves off its Base",3,true);else{drop(s,u);u.p=-1}}
 beside(s,u).forEach(i=>contest(s,u,i));
 /* second Singularity pulse */if(u.p>=0&&s.pf&&s.pf.k===1&&!s.pf.im[u.c]&&byOb(s,u.p)){if(s.pf.a)stat(s,u.c,u,"dis");else{say(u.c,u.nn+" takes 2 damage beside an Objective");hurt(s,u,2)}}
 s.last=u.c;s.n++;s.act=-1}

// ---------- one action. Returns false when it isn't allowed ----------
// ["base",hex] deploy from the other Base ["drop"] put down a supply crate ["adv",hex] ["dash",hex] ["nrg"] ["res",hex] ["atk",weapon,hex,dir,card,boost] ["cmd",id,hex] ["card",key,hex]
export function step(s,a){const u=s.u[s.act];if(!u||u.p<0)return false;if(a[0]==="base"){if(!s.x.dep||u.p===a[1]||!B.base[u.c].includes(a[1]))return false;u.p=a[1];say(u.c,"deploys from the other Base");return true}
 if(a[0]==="drop"){if(u.cr==null)return false;s.x.dr=u.cr;drop(s,u);return true}
 /* deployed on a taken hex */if(s.x.blk&&a[0]!=="adv")return false;if(!todo(s,a))return false;delete s.x.dep;grab(s,u);return true}
function todo(s,a){const u=s.u[s.act],c=u.c,m=occ(s);switch(a[0]){
 case"adv":{if(s.x.adv)return false;if(u.slow){s.x.adv=1;u.slow=0;say(c,"is Slowed: Advances 0 hexes");return true}if(isC(u)){if(!reachC(s,u,advN(u,s),m).has(a[1]))return false;s.x.adv=1;return steer(s,u,a[1],"Advances",advN(u,s))}if(!reach(s,u,u.p,advN(u,s),m).includes(a[1]))return false;s.x.adv=1;go(s,u,a[1],"Advances",advN(u,s));return true}
 case"dash":{const n=dashN(u,s);if(s.x.pr)return false;if(isC(u)){if(!reachC(s,u,n,m).has(a[1]))return false;s.x.pr=1;pay(s,u,2);return steer(s,u,a[1],"Dashes",n)}if(!reach(s,u,u.p,n,m).includes(a[1]))return false;s.x.pr=1;pay(s,u,2);rush(s,u,a[1],"Dashes",n);return true}
 case"nrg":if(s.x.pr)return false;s.x.pr=1;pay(s,u,2);u.e++;say(c,"Energizes");return true;
 case"res":{if(s.x.pr)return false;if(evOk(s,u).includes(a[1])){s.x.pr=1;pay(s,u,2);s.ev.splice(s.ev.indexOf(a[1]),1);s.ovp[c]+=5;vp(s,c,5,"Rescues an Evacuation Launch");return true}if(du(u,a[1])!==1||!s.g[c].includes(a[1]))return false;s.x.pr=1;pay(s,u,2);rescue(s,u,a[1]);return true}
 case"atk":{if(s.x.pr)return false;const w=a[4]?CARDS[a[4]]:U[u.k].w[a[1]];if(!w||(a[4]&&(!can(s,c,a[4])||!owns(a[4],u))))return false;if(!tgts(s,u,w,u.p,a[2],a[3],m))return false;s.x.pr=1;if(a[4])use(s,c,a[4]);s.x.did=w.n;attack(s,u,w,a[2],a[3],{boost:a[5]});return true}
 case"cmd":return cmd(s,u,a,m);case"card":return card(s,u,a,m)}return false}
// Evacuation Launches. A launch with a Zeon unit on it can't move or be Rescued. evOk: the ones this unit can Rescue
const evFree=s=>s.ev.filter(h=>!s.u.some(q=>q.c===0&&q.p>=0&&hexes(q).includes(h)));
export const evOk=(s,u)=>u.c===1&&u.p>=0&&s.ev.length?evFree(s).filter(h=>du(u,h)<=1):[];
const evReach=(s,h,n,ter)=>reach(s,{c:1,p:h},h,n,occ(s),true,{ter}).filter(x=>!s.ev.includes(x));
// a good hex for a launch: close to a Federation unit, best one that acts soon, and not beside Zeon
const evV=(s,h)=>{let v=0,r=0;for(const q of s.u)if(q.p>=0){const d=du(q,h);if(q.c===1)v=Math.max(v,(d<=1?3:d<=4?2.5:2.5/(d-2))-(q.t-Math.min(...s.u.filter(x=>x.c===1).map(x=>x.t)))*.1);else if(d<=1)r+=.6}return v-r};
function guide(s,n,ter,t){const L=evFree(s).filter(h=>evReach(s,h,n,ter).length);const gainOf=h=>evV(s,best(evReach(s,h,n,ter),x=>evV(s,x)))-evV(s,h),h=ask(s,1,{k:"hex",o:[...new Set(L)],skip:1,t:t+": move which Evacuation Launch?"},()=>{const b=best(L,gainOf);return b!=null&&gainOf(b)>.05?b:null});if(h==null)return;
 const r=evReach(s,h,n,ter),x=ask(s,1,{k:"hex",o:r,skip:1,t:t+": move it up to "+n},()=>best(r,x=>evV(s,x)));if(x==null)return;s.ev[s.ev.indexOf(h)]=x;say(1,"moves an Evacuation Launch",{f:h,h:x})}
const evMove=(s,n,ter)=>evFree(s).some(h=>evReach(s,h,n,ter).length);
// Fusion Charges (Operation Gravedigger) give the unit that carries them one more Command ability
const FUS={id:"fu",hex:0,n:"Fusion Charges",e:0};
const EVA={id:"el",hex:0,n:"Guide an Evacuation Launch",e:0};
export const cmds=(u,s)=>u.fc?[...U[u.k].cm,FUS]:s&&s.ev.length&&u.k==="DX01-U01"&&u.c===1?[...U[u.k].cm,EVA]:U[u.k].cm;
const repair=(s,u,n)=>{const b=u.hp;u.hp=Math.min(U[u.k].hp,u.hp+n);if(u.hp>b)say(u.c,u.nn+" Repairs to "+u.hp+" HP")};
const mates=(s,u,n,los1)=>live(s,u.c).filter(q=>q!==u&&(los1?nearU(s,u.c,u.p,q,n):du(q,u.p)<=n));
const slowable=(s,u)=>foesIn(s,u.c,u.p,2,1).filter(h=>!at(s,h).slow),fracs=(s,u)=>adjU(s,u).filter(h=>!at(s,h).fr);
const empties=(s,u,n)=>{const m=occ(s);return B.H.map((_,h)=>h).filter(h=>dist(h,u.p)<=n&&empty(s,h,m)&&los(u.c,u.p,h,m))};
const myRws=(s,u)=>s.w.find(r=>r.o===s.u.indexOf(u)),rwRange={"EX02-U01":3,"EX02-U02":4,"EX02-U03":2};
const pickMate=(s,u,L,t,val,skip)=>{const h=ask(s,u.c,{k:"hex",o:L.map(q=>q.p),skip,t},()=>L.slice().sort((a,b)=>val(b)-val(a))[0].p);return h==null?null:at(s,h)};
const mineV=(s,c,h)=>{let v=0;for(const u of s.u)if(u.c!==c&&u.p>=0){const d=du(u,h);v+=d<=1?1.6:d===2?1.2:d===3?.6:0}B.obj.forEach((o,i)=>{if(dist(o,h)<=1)v+=s.o[i]===c?.8:.5});for(const x of s.m)if(x.c===c&&dist(x.p,h)<=1)v-=.3;return v};
const best=(L,f)=>{let b=null,v=-1e9;for(const h of L){const x=f(h);if(x>v){v=x;b=h}}return b};
// Call to Arms: allies within 4 with an enemy unit within Range 2 of them
const callers=(s,u)=>mates(s,u,4).filter(q=>foesIn(s,u.c,q.p,2,1).length);
export function cmdOk(s,u,id){const C=cmds(u,s).find(x=>x.id===id);if(!C||s.x[id]||u.e<C.e||u.p<0)return false;switch(id){
 case"an":return s.x.did==="Tail Blade"&&adj(s,u).length>0;case"av":return holds(s,u.c)>=2;case"ne":return slowable(s,u).length>0;case"he":return adj(s,u).length>0;
 case"fi":return mates(s,u,4).some(q=>tr(q,"Earth Federation")&&!isC(q));case"el":return evMove(s,3,1);case"ba":return mates(s,u,4).some(q=>q.hp<U[q.k].hp);case"ca":return callers(s,u).length>0;case"er":return s.res[u.c]>0&&mates(s,u,3,1).some(q=>q.hp<U[q.k].hp);
 case"pt":return adjU(s,u).length>0||reach(s,u,u.p,1,occ(s)).length>0;case"mc":return u.mn>0&&empties(s,u,3).length>0;
 case"mp":return s.m.some(x=>!x.f&&x.o===s.u.indexOf(u)&&near(s,u.c,u.p,x.p,3));case"rm":return s.g[u.c].some(h=>near(s,u.c,u.p,h,3));
 case"mt":{const L=mates(s,u,3,1);return L.length>0&&(ups(u).length>0||L.some(q=>ups(q).length>0))}case"ss":return fracs(s,u).length>0;
 case"shk":return adj(s,u).length>0;case"ri":return foesIn(s,u.c,u.p,2).length>0||reach(s,u,u.p,1,occ(s)).length>0;case"rh":return s.gd[u.c]>0;case"tr":return u.am<3||reach(s,u,u.p,1,occ(s)).length>0;
 case"fu":return empties(s,u,3).length>0;case"rw":return empties(s,u,rwRange[u.k]).length>0}return true}
function cmd(s,u,a,m){const c=u.c,id=a[1];if(!cmdOk(s,u,id))return false;const C=cmds(u,s).find(x=>x.id===id),src={c,u,n:C.n},E=t=>{if(C.e)u.e--;s.x[id]=1;say(c,"uses "+C.n+(t||""))},step2=n=>a[2]!=null&&u.p>=0&&reach(s,u,u.p,n,occ(s)).includes(a[2])&&go(s,u,a[2],"moves",n);
 if(a[2]!=null&&id!=="ex"&&!reach(s,u,u.p,2,m).includes(a[2]))return false;switch(id){
 case"fp":E(": Strength +3");s.x.str=(s.x.str||0)+3;return true;
 case"el":E();guide(s,3,1,"Guide a launch");return true;
 case"ba":{const L=mates(s,u,4).filter(q=>q.hp<U[q.k].hp),q=pickMate(s,u,L,"Battlefield Assistance: who Repairs 2?",q=>Math.min(2,U[q.k].hp-q.hp)/U[q.k].hp*U[q.k].vp+(q.hp<=4?.5:0));E();repair(s,q,2);return true}
 case"ca":{const L=callers(s,u),top=q=>Math.max(...foesIn(s,c,q.p,2,1).map(h=>worth(s,h))),q=pickMate(s,u,L,"Call to Arms: which ally deals 2 damage?",top),h=pickFoe(s,c,foesIn(s,c,q.p,2,1),"Call to Arms: "+q.nn+" deals 2 damage to which enemy?");E();zap(s,h,2,{c,u:q,n:C.n});return true}
 case"shk":{const h=pickFoe(s,c,adj(s,u),"Shock: deal 1 damage to which enemy?"),q=at(s,h),n=q&&q.df;E();zap(s,h,1,src);if(q&&q.p>=0&&q.df===n)stat(s,c,q,"slow");return true}
 case"ri":{const F=()=>foesIn(s,c,u.p,2);E();roam(s,u,1,"Rolling In: Move up to 1",{def:r=>F().length?null:r.find(h=>[...occ(s)].some(([x,o])=>o.c!==c&&!o.b&&near(s,c,h,x,2)))??bestHex(s,u,r)});if(u.p<0)return true;const h=pickFoe(s,c,F(),"Rolling In: deal 1 damage to which enemy?");if(h!=null)zap(s,h,1,src);return true}
 case"jw":E(": ignores Line of Sight");s.x.nla=1;roam(s,u,1,"Jet Wing: Move up to 1");return true;
 case"rh":E(": Beam Scythe Strength +"+s.gd[c]);s.x.rh=s.gd[c];return true;
 case"tr":E();roam(s,u,1,"Tactical Reload: Move up to 1");if(u.p>=0&&u.am<3){u.am++;say(c,u.nn+" has "+u.am+" Ammo")}return true;
 case"cm":E(": Accuracy +2");s.x.acc=2;s.x.rip=1;return true;
 case"fc":E();step2(2);return true;
 case"ex":E();hurt(s,u,3,src);step2(2);return true;
 case"av":E(": Strength +1");s.x.str=(s.x.str||0)+1;step2(2);return true;
 case"ne":{const h=pickFoe(s,c,slowable(s,u),"No Escape: Slow which enemy?");E();stat(s,c,at(s,h),"slow");return true}
 case"he":{const h=pickFoe(s,c,adj(s,u),"Hunter’s Edge: which enemy?"),t=thing(s,h,m.get(h));E();if(t.g){boom(s,h,c);return true}shove(s,t,u.p,2,false,c,{u});hit(s,t,1,src);return true}
 case"an":{E();offer(s,u,[U[u.k].w[0]],{tl:0,t:"Annihilate",must:1});return true}
 case"fi":{const L=mates(s,u,4).filter(q=>tr(q,"Earth Federation")&&!isC(q)),q=pickMate(s,u,L,"Federation Icon: who Moves 2?",q=>{const h=bestHex(s,q,reach(s,q,q.p,2,occ(s)));return h==null?-9:posVal(s,q,h)-posVal(s,q,q.p)});E();roam(s,q,2,"Federation Icon: "+q.nn+" Moves up to 2");return true}
 case"lra":E(": Range +3, ignores Line of Sight");s.x.lra=1;return true;
 case"sat":E();s.x.sat=1;return true;
 case"er":{const L=mates(s,u,3,1).filter(q=>q.hp<U[q.k].hp),q=pickMate(s,u,L,"Emergency Repairs: who Repairs "+s.res[c]+"?",q=>Math.min(s.res[c],U[q.k].hp-q.hp)/U[q.k].hp*U[q.k].vp);E();repair(s,q,s.res[c]);return true}
 case"pt":{E();roam(s,u,1,"Push Through: Move up to 1",{def:r=>adjU(s,u).length?null:r.find(h=>B.nb[h].some(x=>{const q=at(s,x);return q&&q.c!==c}))??bestHex(s,u,r)});if(u.p<0)return true;const h=pickFoe(s,c,adjU(s,u),"Push Through: Push 2 which enemy?",1);if(h!=null)shove(s,{u:at(s,h)},u.p,2,false,c,{u});return true}
 case"mc":{E();for(let i=0;i<2&&u.mn>0;i++){const L=empties(s,u,3),h=ask(s,c,{k:"hex",o:L,skip:1,t:"Mine Cluster: place Space Mine "+(i+1)+" of 2"},()=>best(L,h=>mineV(s,c,h)));if(h==null)break;u.mn--;s.m.push({c,o:s.u.indexOf(u),p:h});say(c,"deploys a Space Mine",{a:[h],f:u.p})}return true}
 case"fu":{E();for(let i=0;i<2&&u.fc>0;i++){const L=empties(s,u,3),h=ask(s,c,{k:"hex",o:L,skip:1,t:"Place Fusion Charge "+(i+1)+" of "+Math.min(2,u.fc+i)},()=>best(L,h=>mineV(s,c,h)));if(h==null)break;u.fc--;s.m.push({c,o:s.u.indexOf(u),p:h,f:1});say(c,"places a Fusion Charge",{a:[h],f:u.p})}return true}
 case"mp":{E();const o=s.u.indexOf(u),near1=s.m.filter(x=>!x.f&&x.o===o&&near(s,c,u.p,x.p,3)).map(x=>x.p),p0=u.p;roam(s,u,1,"Mine Pack Thrusters: Move up to 1 towards or away from a Space Mine",{ok:(a,b)=>near1.some(x=>dist(x,b)!==dist(x,p0)),def:r=>bestHex(s,u,r)});
  for(;u.p>=0;){const L=[...new Set(s.m.filter(x=>!x.f&&x.o===o&&dist(x.p,u.p)<=1).map(x=>x.p))],h=ask(s,c,{k:"hex",o:L,skip:1,t:"Take back which Space Mines?"},()=>null);if(h==null)break;s.m.splice(s.m.findIndex(x=>!x.f&&x.o===o&&x.p===h),1);u.mn++}return true}
 case"rm":{const L=s.g[c].filter(h=>near(s,c,u.p,h,3)),h=ask(s,c,{k:"hex",o:L,t:"Rescue Maneuver: Rescue which Garrison?"},()=>L[0]);E();rescue(s,u,h);return true}
 case"mt":{const q=pickMate(s,u,mates(s,u,3,1),"Material Transfer: with which ally?",q=>q.st+ups(q).length*.1);E();const n=u.st+u.sp+u.sh+u.sd+q.st+q.sp+q.sh+q.sd;
  for(let i=0;i<n;i++){const O=[];for(const[x,y]of[[u,q],[q,u]])for(const t of ups(x))O.push([x,y,t]);const j=ask(s,c,{k:"opt",o:O.map((_,j)=>j),l:O.map(([x,y,t])=>UPN[t]+": "+x.nn+" to "+y.nn),skip:1,t:"Material Transfer: move an Upgrade?"},()=>null);if(j==null)break;const[x,y,t]=O[j];takeUp(x,t);y[t]++;say(c,y.nn+" takes a "+UPN[t]+" Upgrade")}return true}
 case"ss":{const h=pickFoe(s,c,fracs(s,u),"Sundering Strike: Fracture which enemy?");E();stat(s,c,at(s,h),"fr");return true}
 case"rw":{const r=myRws(s,u),L=empties(s,u,rwRange[u.k]),h=ask(s,c,{k:"hex",o:L,t:NM[r.k]+": place it where?"},()=>rwsHex(s,r,L).h);E();place(s,r,h);return true}}return false}

// ---------- Command cards ----------
// the RX-78-2, RX-77-2 and RX-75 for Three Man Team
const TEAM=["ST01-U01","DX01-U01","PA01-U01","DX01-U02","PA01-U02","DX01-U03","PA01-U03"];
const lb=(s,c)=>live(s,c).filter(q=>tr(q,"Londo Bell")),ef=(s,c)=>live(s,c).filter(q=>tr(q,"Earth Federation"));
const garMove=(s,c,h)=>{const p={c,p:h};return reach(s,p,h,2,occ(s))};
const cnt=u=>u.st+u.sp+u.sh+u.sd;
export function cardOk(s,u,k){const c=u.c;if(!can(s,c,k)||ATK.includes(k)||PRE[k]||!CD[k]||CD[k].type!=="command"||u.p<0||!owns(k,u))return false;switch(k){
 case"ST01-T04":return fracs(s,u).length>0;case"ST01-T05":return u.hp<U[u.k].hp;case"ST01-T06":return s.res[c]>=3;
 case"ST01-T14":return !isC(u);case"DX01-T32":return c===1&&evMove(s,2);case"DX01-T35":return kycs(s,c).length>0||s.kp>0;
 case"DX01-T03":return B.obj.some((h,i)=>dist(h,u.p)<=1&&s.o[i]!==c)||atks(s,u,[wn(u,"Quadruple Bop Missile")]).length>0;
 case"DX01-T05":case"DX01-T20":case"EX03-T03":return s.t0<END;
 case"EX03-T06":return s.u.some(q=>q.c===c&&q.p>=0&&q.t>s.t0&&tr(q,"Mass Produced"));case"EX03-T07":return u.e>0&&foesIn(s,c,u.p,3).length>0;
 case"EX04-T01":return orbit(s,u).length>0;case"EX04-T02":return reap(s,u).length>0;case"EX04-T04":return live(s,c).some(q=>tr(q,"G Team")&&reach(s,q,q.p,2,occ(s)).length);case"EX04-T05":return tr(u,"G Team");
 case"DX01-T06":return true;case"DX01-T07":return foesIn(s,c,u.p,2,1).length>0;
 case"DX01-T08":return live(s,c).some(q=>TEAM.includes(q.k)&&atks(s,q,U[q.k].w.filter(w=>w.tl===2)).length);
 case"DX01-T09":return s.g[c].length>0;case"DX01-T13":return B.obj.some((h,i)=>du(u,h)<=1&&s.o[i]!==c);
 case"DX01-T14":return u.hp<U[u.k].hp||!!(u.slow||u.dis||u.fr);case"DX01-T18":return foesIn(s,c,u.p,3).length>0;
 case"DX01-T19":return s.m.some(x=>!x.f&&x.c===c);case"DX01-T21":return foesIn(s,c,u.p,3,1).length>0;case"DX01-T22":return s.g[c].length>0;
 case"DX01-T23":return tr(u,"Zeon");case"DX01-T24":return live(s,c).some(q=>tr(q,"Zeon")&&foesIn(s,c,q.p,2).length);
 case"DX01-T29":return pushable(s,u).length>0;
 case"EX02-T01":return s.w.some(r=>r.p>=0);case"EX02-T02":return coraxed(s,u).length>0;
 case"EX02-T03":return true;case"EX02-T04":return s.u.some(q=>q.c!==c&&q.p>=0&&cnt(q)&&rwsBy(s,q.p,c,"",q)&&!jam(s,c,{i:s.u.indexOf(q),c:q.c},du(q,u.p)));
 case"EX02-T05":return s.w.some(r=>r.c===c&&r.p>=0&&rwsFoes(s,r).length);case"EX02-T06":return tr(u,"Asticassia")&&foesIn(s,c,u.p,3,1).length>0;
 case"EX01-T01":return cnt(u)>0&&foesIn(s,c,u.p,2).length>0;case"EX01-T03":return s.u.some(q=>q!==u&&q.p>=0&&(q.e||cnt(q))&&nearU(s,c,u.p,q,3)&&!jam(s,c,{i:s.u.indexOf(q),c:q.c},du(q,u.p)));
 case"EX01-T04":return tr(u,"Londo Bell");case"EX01-T07":return lb(s,c).length>0;
 case"PA01-T02":return atks(s,u,[wn(u,"240mm Low-Recoil Cannon")]).length>0;case"PA01-T06":return foesIn(s,c,u.p,2,1).some(h=>cnt(at(s,h)))}return true}
// Orbital Bombardment: who it can hit. Death's Edge: who it can defeat
const orbit=(s,u)=>s.x.nla?s.u.filter(q=>q.c!==u.c&&q.p>=0&&du(q,u.p)<=3&&!jam(s,u.c,{i:s.u.indexOf(q),c:q.c},du(q,u.p))).map(q=>q.p):foesIn(s,u.c,u.p,3,1);
const reap=(s,u)=>{const m=occ(s);return adj(s,u).filter(h=>{const o=m.get(h);return o.kp?s.kp<=4:o.i===undefined||s.u[o.i].hp<=4})};
const wn=(u,n)=>U[u.k].w.find(w=>w.n===n),pushable=(s,u)=>{const m=occ(s);return adj(s,u).filter(h=>{const o=m.get(h);return!o.g&&!o.v&&!o.kp})};
// Kycilia’s Final Stand: enemy units within Range 3 of an Objective this side controls
const kycs=(s,c)=>{const m=occ(s);return once([...new Set(B.obj.flatMap((h,i)=>s.o[i]===c?[...m].filter(([x,o])=>o.c!==c&&o.i!==undefined&&!o.b&&(x===h||near(s,c,h,x,3,m))).map(x=>x[0]):[]))],m)};
const coraxed=(s,u)=>{const r=myRws(s,u);return r&&r.p>=0?[...new Set(B.nb[r.p].map(h=>at(s,h)))].filter(q=>q&&q.c!==u.c):[]};
const rwsFoes=(s,r,c)=>{if(r.p<0)return[];/* destroyed meanwhile, such as by Mission Comes First */c=c===undefined?r.c:c;const m=occ(s);return B.nb[r.p].filter(h=>{const o=m.get(h);return o&&o.c!==c&&!o.b})};
function card(s,u,a,m){const c=u.c,k=a[1];if(!cardOk(s,u,k))return false;if(k==="ST01-T14"&&!reach(s,u,u.p,2,m).includes(a[2]))return false;use(s,c,k);const n=CD[k].name,src={c,u,n};switch(k){
 case"ST01-T04":stat(s,c,at(s,pickFoe(s,c,fracs(s,u),"Armor Shatter: Fracture which enemy?")),"fr");break;
 case"ST01-T05":repair(s,u,4);break;case"ST01-T06":juice(s,u,2);break;case"DX01-T28":juice(s,u,1);break;
 case"ST01-T07":gain(s,u,"sp");break;case"ST01-T13":gain(s,u,"sh");break;case"ST01-T15":gain(s,u,"st");break;
 case"ST01-T14":go(s,u,a[2],"moves",2);break;
 case"ST01-T10":{const n=dashN(u),r=reach(s,u,u.p,n,m),h=ask(s,c,{k:"hex",o:r,skip:1,t:"Crimson Execution: Dash up to "+n},()=>{if(adj(s,u).length)return null;return r.find(h=>B.nb[h].some(q=>s.u.some(x=>x.c!==c&&x.p===q)))??bestHex(s,u,r,1)});
  if(h!=null&&h>=0){rush(s,u,h,"Dashes at Timeline 0",n)}if(u.p>=0)offer(s,u,[U[u.k].w[0]],{tl:0,t:"Heat Hawk at Timeline 0"});break}
 case"DX01-T03":B.obj.forEach((h,i)=>{if(dist(h,u.p)<=1)take(s,c,i)});offer(s,u,[wn(u,"Quadruple Bop Missile")],{tl:1,t:"Dig In"});break;
 case"DX01-T05":add(s,"DX01-U05",c,s.t0+1,1);say(c,"adds a Ball Reinforcement");break;case"DX01-T20":add(s,"DX01-U11",c,s.t0+1,1);say(c,"adds an Oggo Reinforcement");break;
 case"EX03-T03":add(s,"EX03-U03",c,s.t0+1,1);say(c,"adds a Magella Top Reinforcement");break;
 case"EX03-T06":for(const q of live(s,c))if(tr(q,"Mass Produced")&&q.t>s.t0){q.t--;q.q=s.seq++;say(c,q.nn+" moves down 1 Timeline")}break;
 case"EX03-T07":{const h=pickFoe(s,c,foesIn(s,c,u.p,3),"Energy Burst: deal "+u.e+" damage to");zap(s,h,u.e,src);break}
 case"EX04-T01":{const h=pickFoe(s,c,orbit(s,u),"Orbital Bombardment: deal 2 damage to which enemy?"),q=at(s,h),d=q.df;hurt(s,q,2,src);/* whoever plays it picks the hex (Q53) */if(q.p<0||q.df!==d||isC(q)||(has(q,"Entrenched")&&byOb(s,q.p)))break;const r=reach(s,q,q.p,1,occ(s),true,{ter:1}),x=ask(s,c,{k:"hex",o:r,skip:1,t:"Orbital Bombardment: move "+q.nn+" 1 hex?"},()=>{const b=best(r,h=>-posVal(s,q,h));return b!=null&&posVal(s,q,b)<posVal(s,q,q.p)?b:null});if(x!=null)go(s,q,x,"has "+q.nn+" moved",1,true);break}
 case"EX04-T02":{const h=pickFoe(s,c,reap(s,u),"Death’s Edge: defeat which enemy?"),t=thing(s,h,m.get(h));/* not damage, so Shields don't help (Q52) */if(t.u)fall(s,t.u,src);else if(t.kp)post(s,s.kp,c);else hit(s,t,1,{c,u});break}
 case"EX04-T04":for(const q of live(s,c))if(tr(q,"G Team"))roam(s,q,2,"Launch the Operation: "+q.nn+" Moves up to 2");break;
 case"EX04-T05":s.x.mb=1;break;case"EX04-T09":s.x.spd=(s.x.spd||0)+2;u.slow=u.dis=u.fr=0;break;
 case"DX01-T31":s.x.hy=1;break;
 case"DX01-T32":for(let i=0,M=[];i<2;i++){const b=s.ev.slice();/* two different launches */const hold=M.map(h=>s.ev.splice(s.ev.indexOf(h),1)[0]);guide(s,2,0,"Amuro’s Guidance");const x=s.ev.find(h=>!b.includes(h));s.ev.push(...hold);if(x===undefined)break;M.push(x)}draw(s,c);break;
 case"DX01-T33":if(B.sc.vt&&s.o[B.sc.vt]===c)["st","sh","sp"].forEach(t=>gain(s,u,t));else gain(s,u,pickUp(s,c,u));break;
 case"DX01-T34":roam(s,u,2,"Casval’s Vengeance: Move up to 2",{def:r=>{const z=s.ph===2&&s.kp>0&&dist(u.p,B.kp)!==1&&r.find(h=>dist(h,B.kp)===1);return z!=null&&z!==false?z:s.ph===2&&s.kp>0&&dist(u.p,B.kp)===1?null:bestHex(s,u,r)}});if(u.p>=0&&s.kp>0&&s.ph===2&&dist(u.p,B.kp)===1){s.kp=0;s.ovp[c]+=10;vp(s,c,10,"removes Kycilia’s Command Post")}break;
 case"DX01-T35":{const D=[];for(let i=0;i<2;i++){const h=pickFoe(s,c,kycs(s,c).filter(h=>!D.includes(at(s,h))),"Kycilia’s Final Stand: deal 1 damage to which enemy? ("+(i+1)+" of 2)",1);if(h==null)break;D.push(at(s,h));zap(s,h,1,{c,n})}if(s.kp>0)draw(s,c);break}
 case"DX01-T06":for(const q of ef(s,c))roam(s,q,1,"Federation Advance: "+q.nn+" Moves up to 1",{ter:1,noEng:1});s.x.nx=(s.x.nx||0)+2;break;
 case"DX01-T07":{const h=pickFoe(s,c,foesIn(s,c,u.p,2,1),"Pin Down: Slow which enemy?");stat(s,c,at(s,h),"slow");for(const q of live(s,c))if(q===u||near(s,c,q.p,h,2))juice(s,q,1);break}
 case"DX01-T08":for(const q of live(s,c))if(TEAM.includes(q.k)&&q.p>=0)offer(s,q,U[q.k].w.filter(w=>w.tl===2),{tl:1,t:"Three Man Team"});break;
 case"DX01-T09":{const by=h=>B.nb[h].some(x=>{const q=at(s,x);return q&&q.c===c}),g=garAsk(s,c,"White Base Support",h=>by(h)?1:0);const L=B.nb[g].filter(x=>{const q=at(s,x);return q&&q.c===c}),h=ask(s,c,{k:"hex",o:L,t:"Who Rescues the Garrison?"},()=>L.slice().sort((a,b)=>resV(at(s,b))-resV(at(s,a)))[0]);if(h!=null)rescue(s,at(s,h),g);if(s.res[c]>=3)draw(s,c);break}
 case"DX01-T22":{const f=h=>B.nb[h].some(x=>{const q=at(s,x);return q&&q.c!==c})?1:0,g=garAsk(s,c,"Guerrilla Tactics",f),h=pickFoe(s,c,B.nb[g].filter(x=>{const o=occ(s).get(x);return o&&o.c!==c&&!o.b}),"Guerrilla Tactics: deal 2 damage to which enemy?");if(h!=null)zap(s,h,2,{c,n});break}
 case"DX01-T13":{const L=B.obj.filter((h,i)=>du(u,h)<=1&&s.o[i]!==c),h=ask(s,c,{k:"hex",o:L,t:"Contest which Objective?"},()=>best(L,h=>B.ov[B.obj.indexOf(h)]));contest(s,u,B.obj.indexOf(h));break}
 case"DX01-T14":repair(s,u,2);u.slow=u.dis=u.fr=0;break;
 case"DX01-T18":foesIn(s,c,u.p,3).forEach(h=>zap(s,h,1,src));break;
 case"DX01-T19":{for(let i=0,L=s.m.filter(x=>!x.f&&x.c===c);i<2&&L.length;i++){const f=ask(s,c,{k:"hex",o:[...new Set(L.map(x=>x.p))],skip:1,t:"Minefield Cascade: move which Space Mine by 1?"},()=>{const b=L.map(x=>x.p).filter(h=>!hotM(s,c,h)&&B.nb[h].some(n=>hotM(s,c,n)));return b.length?b[0]:null});if(f==null)break;const x=L.find(x=>x.p===f),to=B.nb[f].filter(h=>!B.imp.has(h)),h=ask(s,c,{k:"hex",o:to,skip:1,t:"Move the Space Mine to"},()=>best(to,h=>hotM(s,c,h)));L=L.filter(y=>y!==x);if(h!=null)x.p=h}
  const D=[];for(;;){const L=s.m.filter(x=>!x.f&&x.c===c&&!D.includes(x)),h=ask(s,c,{k:"hex",o:[...new Set(L.map(x=>x.p))],skip:1,t:"Detonate which Space Mines?"+(D.length?" ("+D.length+" chosen)":"")},()=>{const x=L.find(x=>hotM(s,c,x.p));return x?x.p:null});if(h==null)break;D.push(L.find(x=>x.p===h))}if(D.length)detonate(s,D);break}
 case"DX01-T21":{const t=at(s,pickFoe(s,c,foesIn(s,c,u.p,3,1),"Clean Shot: deal 1 damage to which enemy?")),n=s.kd[c];hurt(s,t,1,src);if(s.kd[c]>n)draw(s,c);break}
 case"DX01-T23":s.x.nx=(s.x.nx||0)+2;s.x.nlos=1;break;
 case"DX01-T24":for(const q of live(s,c))if(tr(q,"Zeon")&&q.p>=0){const h=pickFoe(s,c,foesIn(s,c,q.p,2),"Zeonic Devotion: "+q.nn+" deals 1 damage to");if(h!=null)zap(s,h,1,{c,u:q,n})}break;
 case"DX01-T29":{const h=pickFoe(s,c,pushable(s,u),"Shoulder Bash: Push 2 which enemy?");shove(s,thing(s,h,m.get(h)),u.p,2,false,c,{u});break}
 case"EX02-T01":{const L=s.w.filter(r=>r.p>=0),all=r=>{const m=occ(s);return B.H.map((_,h)=>h).filter(h=>empty(s,h,m))};for(const r of L)if(r.p>=0){const o=all(),h=ask(s,c,{k:"hex",o,skip:1,t:"Bit Assault: move the "+(r.c===c?"":"enemy ")+NM[r.k]+" to"},()=>bitHex(s,c,r,o,L));if(h!=null&&h!==r.p)place(s,r,h)}
  const Z=[];for(const r of L)if(r.p>=0){const o=B.nb[r.p].filter(x=>{const q=at(s,x);return q&&q.c!==c}),h=ask(s,c,{k:"hex",o,t:"Bit Assault: "+NM[r.k]+" deals 1 damage to"},()=>{const f=bitAim(s,c,L);return o.find(x=>f&&at(s,x)===f)??byVp(s,o)});if(h!=null)Z.push(at(s,h))}/* all at once (Q46): one total for each unit */new Set(Z).forEach(q=>hurt(s,q,Z.filter(x=>x===q).length,src));break}
 case"EX02-T02":coraxed(s,u).forEach(q=>later(s,c,q,1));break;
 case"EX02-T03":{const r=myRws(s,u);if(r&&r.p>=0){const L=B.nb[r.p].filter(h=>!m.has(h)&&!B.imp.has(h)),h=ask(s,c,{k:"hex",o:L,skip:1,t:"Iśvara Assault: reposition Darilbalde to"},()=>{const f=h=>{const o=clone(s);o.u[s.act].p=h;return posVal(s,u,h)+Math.max(0,...atks(o,o.u[s.act],U[u.k].w).map(x=>x.v-x.w.tl*W0.tl))},b=best(L,f);return b!=null&&f(b)>f(u.p)?b:null});if(h!=null)go(s,u,h,"repositions",1,true)}s.x.dm=(s.x.dm||0)+2;break}
 case"EX02-T04":{const L=s.u.filter(q=>q.c!==c&&q.p>=0&&cnt(q)&&rwsBy(s,q.p,c,"",q)&&!jam(s,c,{i:s.u.indexOf(q),c:q.c},du(q,u.p))),q=at(s,ask(s,c,{k:"hex",o:L.map(q=>q.p),t:"Dismantle: destroy all Upgrades on"},()=>best(L,q=>upV(q)).p));q.st=q.sp=q.sh=q.sd=0;say(c,"destroys every Upgrade on "+q.nn);break}
 case"EX02-T05":for(const r of s.w.filter(r=>r.c===c&&r.p>=0)){const h=pickFoe(s,c,rwsFoes(s,r),"Drone Assault: "+NM[r.k]+" deals 1 damage to");if(h!=null)zap(s,h,1,{c,u:s.u[r.o],n})}break;
 case"EX02-T06":foesIn(s,c,u.p,3,1).forEach(h=>stat(s,c,at(s,h),"dis"));break;
 case"EX01-T01":{const h=pickFoe(s,c,foesIn(s,c,u.p,2),"Psycho-Frame Overload: deal "+cnt(u)+" damage to");zap(s,h,cnt(u),src);break}
 case"EX01-T02":{const R=routes(s,u,u.p,5,m,false,s.g[c]),L=reach(s,u,u.p,5,m),h=ask(s,c,{k:"hex",o:L,skip:1,t:"Critical Rescue: Move up to 5. It Rescues every Garrison it passes"},()=>best(L,h=>(R.get(h)||[]).length*2+posVal(s,u,h)));if(h!=null){go(s,u,h,"moves",5);if(u.p>=0)for(const g of R.get(h)||[])if(s.g[c].includes(g)&&u.p>=0)rescue(s,u,g)}break}
 case"EX01-T03":{const L=s.u.filter(q=>q!==u&&q.p>=0&&(q.e||cnt(q))&&nearU(s,c,u.p,q,3)&&!jam(s,c,{i:s.u.indexOf(q),c:q.c},du(q,u.p))),q=at(s,ask(s,c,{k:"hex",o:L.map(q=>q.p),t:"Swift Appropriation: take from which unit?"},()=>best(L,q=>(q.c===c?-5:0)+(q.e?1:0)+(q.st?2:cnt(q)?1:0)).p));if(q.e){q.e--;juice(s,u,1)}const o=ups(q),t=ask(s,c,{k:"upg",o,t:"Take which Upgrade from "+q.nn+"?"},()=>o[0]);if(t){takeUp(q,t);gain(s,u,t)}break}
 case"EX01-T04":s.x.spd=(s.x.spd||0)+3;s.x.hov=1;break;
 case"EX01-T05":gain(s,u,pickUp(s,c,u));break;
 case"EX01-T06":repair(s,u,3);if(u.hp===U[u.k].hp)juice(s,u,1);break;
 case"EX01-T07":{let o=["st","sh","sp"];for(const q of lb(s,c).slice(0,3)){const t=pickUp(s,c,q,o);gain(s,q,t);o=o.filter(x=>x!==t)}break}
 case"PA01-T02":offer(s,u,[wn(u,"240mm Low-Recoil Cannon")],{tl:0,t:"All In"});break;
 case"PA01-T03":roam(s,u,2,"Bulwark Siege: Move up to 2",{def:r=>{const f=h=>s.u.filter(q=>q.c!==c&&q.p>=0&&!q.fr&&dist(q.p,h)<=2).length*1.2+posVal(s,u,h),b=best(r,f);return b!=null&&f(b)>f(u.p)?b:null}});if(u.p>=0)foesIn(s,c,u.p,2,1).forEach(h=>stat(s,c,at(s,h),"fr"));break;
 case"PA01-T06":{const L=foesIn(s,c,u.p,2,1).filter(h=>cnt(at(s,h))),q=at(s,ask(s,c,{k:"hex",o:L,t:"Breaker Sweep: destroy up to 2 Upgrades on"},()=>best(L,h=>upV(at(s,h)))));rip(s,q,c);if(cnt(q))rip(s,q,c);break}
 }return true}
const upV=q=>q.st*1.6+(q.sh+q.sd)*1.1+q.sp*.8,resV=u=>(has(u,"Escape from Side 7")?.9:0)+(has(u,"Supply")?1.1:0)+(has(u,"Attitude Control Vernier")?.3:0);
const hotM=(s,c,h)=>{const m=occ(s);return[h,...B.nb[h]].filter(x=>{const o=m.get(x);return o&&o.c!==c&&!o.b}).length};
// a Garrison Moves 2, then the card acts from where it stands. Returns its hex
function garAsk(s,c,t,val){const L=s.g[c],V=h=>Math.max(val(h),...garMove(s,c,h).map(val)),f=ask(s,c,{k:"hex",o:L.slice(),t:t+": which Garrison?"},()=>best(L,V)),r=garMove(s,c,f),h=ask(s,c,{k:"hex",o:r,skip:1,t:t+": Move it up to 2"},()=>val(f)?null:r.find(h=>val(h))??null);if(h==null)return f;s.g[c][s.g[c].indexOf(f)]=h;say(c,"moves a Garrison",{f,h});return h}

// ---------- chances ----------
const PM={};function binom(n,p){n=Math.max(0,n);const k=n+"|"+p;if(PM[k])return PM[k];let a=[1];for(let i=0;i<n;i++){const b=new Array(a.length+1).fill(0);a.forEach((x,j)=>{b[j]+=x*(1-p);b[j+1]+=x*p});a=b}return PM[k]=a}
const hitP=(s,u,from,h,cr,ac)=>{const a=accOf(s,u,from,h)+(ac||0);let n=0;for(let d=1;d<=10;d++)if(isHit(d,a,cr))n++;return n/10};
const flat=(u,f)=>(f.cb||0)+(f.perSh?Math.min(4,u.sh+u.sd):0)+(f.perUp?Math.min(4,cnt(u)):0);
// exact chance of each result against one target, before anyone plays a card. x: a unit, or {p, hp:1, sh:0} for anything else
export function odds(s,u,w0,from,x,T){const w=eff(s,u,w0),P=prof(s,u,w,from,T||[x]),ph=hitP(s,u,from,x.p,P.cr,P.ac),pc=(11-P.cr)/10,n=Math.max(0,P.st),sh=w.fx.noSh?0:x.sh,less=rwsBy(s,x.p,1-u.c,"EX02-U01A"),dm=xOf(s,u).dm||0,out={dice:n,hit:ph,avg:0,kill:0};
 const add=(k,q)=>{let d=Math.max(0,k+dm-less);if(x.fr&&d>=3)d+=3;d=Math.max(0,d-sh);out.avg+=q*d;if(d>=x.hp)out.kill+=q};
 if(u.dis){binom(n,Math.round(ph*ph*100)/100).forEach((q,k)=>add(k,q));return out}
 const C=binom(n,pc);for(let k=0;k<=n;k++){const H=binom(n-k,Math.round((ph-pc)/(1-pc)*1e4)/1e4);for(let j=0;j<=n-k;j++){const q=C[k]*H[j],base=k+j+(k>=(w.fx.cn||1)?flat(u,w.fx)+(w.fx.per?Math.min(4,k):0):0);if(k&&w.fx.x2)binom(2,ph).forEach((z,i)=>add(base+i,q*z));else add(base,q)}}
 return out}

// ---------- the AI: every value is in VP ----------
export const W0={tl:.85,dmg:.75,obj:.75,near:.22,gar:.1,up:1.1,en:.9,risk:.1,card:1};
const left=s=>s.ph===1?2:1,far=s=>W0.obj*(left(s)===2?1.5:1),crV=s=>B.sc.cr?B.sc.cr.v*far(s):0;
// what side c gains by holding Objective i. Shattered Vortex: the Singularity gives data cores, the Nodes a bonus once all four are held
const objVal=(s,i,c)=>{let v=B.ov[i]*far(s);const N=B.sc.nb;if(!N)return v;if(!i)return v+(s.pu<4?2:0);if(!s.nb[c])v+=[.3,.8,2,N.v][N.o.filter(j=>j!==i&&s.o[j]===c).length];return v};
const reachOf=q=>q.hx?3:q.rg;
// 5v5. kpV: what destroying the Command Post is worth to the Federation (its VP, and the 5 a Phase Zeon loses)
const kpV=s=>s.ph===1?17:9;
// Evacuation Launches: what being near one is worth
const evNear=(s,c,d,on)=>c===1?(d<=1?2.4:1.5/d):on?1.8:d<=1?.4:.6/d;
// crash-landing the White Base: worth it while there is time to Rescue the crew, and more so when it is about to be defeated
function crashV(s,u){const T=END-Math.max(u.t,s.t0),K=U[u.k];let near2=0;for(const o of B.obj.slice(0,4))near2+=Math.max(0,3-Math.min(9,...live(s,1).filter(q=>q!==u).map(q=>dist(q.p,o))))*.4;return Math.min(4,T/2.6)*2.6+near2+(1-u.hp/K.hp)*K.vp-T*.45}
// a Carrier's place on the board: like posVal, for all of its hexes. It wants to be near the Objectives, where its units deploy, but not in the open when it is damaged
function carV(s,u,p,d){const F=foot(u.k,p,d),c=u.c,K=U[u.k],D=h=>Math.min(...F.map(x=>dist(x,h)));let v=0,nd=0,crash=false;
 F.forEach(h=>{if(s.up[h])v+=W0.up;if(s.en[h])v+=W0.en;if(B.tw.includes(h))v+=1.6});
 B.obj.forEach((ob,i)=>{const e0=D(ob);if(e0<=1){if(B.kp>=0&&c===1&&i<4&&u.k==="DX01-U06")crash=true;let a=1,e=0;for(const o of s.u)if(o!==u&&o.p>=0&&du(o,ob)<=1)o.c===c?a++:e++;v+=a>e?(s.o[i]!==c?objVal(s,i,c)*(s.o[i]<0?1:.9):.8):.4}else nd=Math.max(nd,B.ov[i]*(s.o[i]!==c?.3:.12)/(1+e0*.35))});v+=nd*2;if(crash)v+=Math.max(0,crashV(s,u));
 let free=0;for(const h of B.nb[F[1]])if(!F.includes(h)&&!B.imp.has(h)&&!s.u.some(q=>q!==u&&q.p===h)&&!s.g[0].includes(h)&&!s.g[1].includes(h))free++;if(free<2)v-=free?1:4;
 for(const o of s.u)if(o.c!==c&&o.p>=0){const x=isC(o)?dist(o.p,p):D(o.p);let b=0;for(const q of U[o.k].w)if(x<=reachOf(q)+3)b=Math.max(b,(q.st+o.st+(q.fx.car||0))*.7/Math.max(q.tl,2)*2.5);if(b)v-=W0.risk*K.vp*Math.min(1.3,b/(u.hp+u.sh))}
 for(const x of s.m)if(x.c!==c&&D(x.p)<=1)v-=(x.f?1:2)/K.hp*K.vp*W0.dmg;for(const h of s.ev)v+=.3/Math.max(1,D(h));return v+.15*el(p)}
const crashAt=(s,u,z)=>B.kp>=0&&u.k==="DX01-U06"&&u.c===1&&crashV(s,u)>0&&foot(u.k,Math.floor(z/6),z%6).some(h=>B.obj.slice(0,4).some(o=>dist(o,h)<=1));
const pv=(s,u)=>isC(u)?carV(s,u,u.p,u.d):posVal(s,u,u.p);
// how good is it to end the turn on hex h?
// ds: it would get there by a Dash, which leaves a supply crate behind
function posVal(s,u,h,ds){const c=u.c,K=U[u.k];let v=0,nd=0,g=9,en=99;if(s.up[h])v+=W0.up;if(s.en[h])v+=W0.en;
 B.obj.forEach((ob,i)=>{const d=dist(ob,h);if(d<=1){let a=1,e=0;for(const o of s.u)if(o!==u&&o.p>=0&&du(o,ob)<=1)o.c===c?a++:e++;v+=a>e?(s.o[i]!==c?objVal(s,i,c)*(s.o[i]<0?1:B.sc.flip?1.7:.9):.8):.4}else if(s.o[i]!==c)nd=Math.max(nd,B.ov[i]*W0.near/(1+d*.5))});v+=nd*2;const car=u.cr!=null&&!ds;let pay2=K.vp;
 if(s.cr.length){const V=crV(s);if(u.cr!=null&&ds)v-=V;if(car)pay2+=V;else if(s.cr.includes(h)){v+=V;pay2+=V}else{let n=0;for(const x of s.cr)if(x>=0)n=Math.max(n,1/(1+dist(x,h)*.5));for(const o of s.u)if(o.c!==c&&o.cr!=null&&o.p>=0)n=Math.max(n,.7/(1+dist(o.p,h)*.5));v+=n*V*.6}}
 if(s.it.includes(h))v+=1.4;if(s.pf&&s.pf.k===1&&!s.pf.im[c]&&byOb(s,h))v-=s.pf.a?(u.dis?0:1.2):2/K.hp*K.vp*W0.dmg+(u.hp+u.sh<=2?K.vp:0);
 for(const x of s.g[c])g=Math.min(g,dist(x,h));if(g<9)v+=W0.gar*(5-Math.min(5,g));
 if(B.tw.includes(h))v+=1.6;if(s.ev.length){let b=0;for(const x of s.ev){const d=dist(x,h);b=Math.max(b,evNear(s,c,d,!d))}v+=b}if(s.kp>0){const d=dist(B.kp,h);if(c===0)v+=d<=3?.5:0;else v+=1.2/Math.max(1,d-3)}
 for(const o of s.u)if(o.c!==c&&o.p>=0){const d=du(o,h);en=Math.min(en,d);let best=0;for(const q of U[o.k].w)if(d<=reachOf(q)+3)best=Math.max(best,(q.st+o.st)*.7/Math.max(q.tl,2)*2.5);if(best)v-=W0.risk*pay2*Math.min(1.3,best/(u.hp+u.sh));if(d===1&&h!==u.p&&has(o,"Reactive Fire"))v-=2/K.hp*K.vp*W0.dmg+(u.hp<=2?K.vp:0)}
 if(h!==u.p)for(const x of s.m)if(x.c!==c&&dist(x.p,h)<=1)v-=(x.f?1:2)/K.hp*K.vp*W0.dmg+(x.f&&!u.fr?1:0)+(u.hp<=(x.f?1:2)?K.vp:0);
 if(s.w.length)v+=.4*rwsBy(s,h,c,"EX02-U01A");
 if(en<99)v-=.05*en;return v+.15*el(h)}
const bestOf=(s,u,r)=>{let b=r[0],v=-1e9;for(const h of r){const x=posVal(s,u,h);if(x>v){v=x;b=h}}return b};
const bestHex=(s,u,r,ds)=>{let b=null,v=posVal(s,u,u.p);for(const h of r){const x=posVal(s,u,h,ds);if(x>v){v=x;b=h}}return b};
// what an attack is worth. ex / ea: extra Strength and Accuracy from a card. Counts the abilities the AI would use with it
function atkVal(s,u,w0,from,h,dir,m,ex,ea){let L=tgts(s,u,w0,from,h,dir,m);if(!L)return null;const w=eff(s,u,w0),f=w.fx,c=u.c;if(f.am&&u.am>1)L=[...L,...foesIn(s,c,from,w.rg).filter(x=>!sameT(m,x,h)).sort((a,b)=>worth(s,b)-worth(s,a)).slice(0,u.am-1)];const X=xOf(s,u),T=L.map(x=>{const o=m.get(x);return o.i!==undefined?{u:s.u[o.i],h:x}:o.kp?{kp:1,h:x}:{g:1,h:x}}),P=prof(s,u,w,from,T),pc=(11-P.cr)/10,quiet=T.some(t=>t.u&&has(t.u,"Newtype Destroyer"));let n=P.st+(ex||0),sure=0,rr=0,arty=0;
 if(!quiet){if(f.spend&&u.e>0)n+=2;for(const q of s.u)if(q.c===c&&q.p>=0){const d=q===u?0:dist(q.p,from);if(q!==u&&u.e>0&&d<=3&&has(u,"Coordinated Payload"))n+=2;if(q!==u&&q.e>0&&q.st>1&&d<=3&&has(q,"Psycho-Frame Synchrony"))n+=q.st;if(q.e>0&&d<=3&&has(q,"Permet Burst"))sure++;if(q!==u&&d<=2&&has(q,"Inspiring Presence"))rr+=3;if(q!==u&&has(q,"Artillery Support")&&dist(q.p,T[0].h)<=3)arty++}if(u.e>0&&has(u,"Newtype Reflexes"))sure+=2}
 if(u.dis)sure=0;n=Math.max(0,n);sure=Math.min(sure,n);const any=u.dis?0:f.cn?(sure>=f.cn?1:sure?1-Math.pow(1-pc,n-1):1-Math.pow(1-pc,n)-n*pc*Math.pow(1-pc,Math.max(0,n-1))):sure?1:1-Math.pow(1-pc,n),fl=flat(u,f),two=[];let v=0;
 for(const t of T){let ph=hitP(s,u,from,t.h,P.cr,P.ac+(ea||0));if(u.dis)ph*=ph;if(rr&&n)ph+=(1-ph)*ph*Math.min(1,rr/Math.max(.5,n*(1-ph)));const D=binom(n-sure,Math.round(ph*100)/100),less=rwsBy(s,t.h,1-c,"EX02-U01A",t.u);if(t.kp){let e=0,k0=0;D.forEach((q,k)=>{const d=k+sure-less+(any>.5?fl:0);if(d>=s.kp)k0+=q;else if(d>0)e+=q*d});v+=kpV(s)*(k0+(1-k0)*e/10*.75);continue}if(!t.u){let p0=0;D.forEach((q,k)=>{if(k+sure<=less)p0+=q});v+=2*(1-p0);two.push(1-p0);continue}
  const x=t.u,K=U[x.k],cb=Math.round(any*(fl+(f.per?Math.min(4,Math.max(sure,n*pc)/any):0)))+(X.dm||0)+arty||0,sh=f.noSh?0:x.sh;let pk=0,ed=0,hurts=0;D.forEach((q,k)=>{let d=Math.max(0,k+sure+cb-less);if(x.fr&&d>=3)d+=3;d-=sh;if(d>=x.hp)pk+=q;else if(d>0)ed+=q*d;if(d>0)hurts+=q});two.push(hurts);
  if(has(x,"Emergency Escape")&&x.e>0&&!has(u,"Newtype Destroyer"))pk*=.4;v+=pk*(K.vp+(x.rf?.5:2.2)+(B.obj.some(o=>dist(o,x.p)<=1)?1.5:0)+(isC(x)?-1:0)+(B.kp>=0&&((u.k==="DX01-U01"&&/^DX01-U09/.test(x.k))||(/^DX01-U09/.test(u.k)&&x.k==="DX01-U01"))?5:0)+(x.cr!=null?1.3*crV(s):0))+ed/K.hp*K.vp*W0.dmg+(1-pk)*any*((f.slow?.5:0)+(f.dis?1.2:0)+(f.frac&&!x.fr?1.2:0));if(f.cap)B.obj.forEach((o,i)=>{if(dist(o,x.p)<=1&&s.o[i]!==c)v+=objVal(s,i,c)})}
 /* Meteor Blast: a card for hitting two */if(X.mb&&!X.mbd&&two.length>1){two.sort((a,b)=>b-a);v+=two[0]*two[1]*1.2}
 if(f.am)v-=L.length*.45;if(f.load)v+=(3-u.am)*.45;
 v+=any*((f.str?1.6:0)+(f.spd?.8:0)+(f.en?W0.en:0)+(f.ripc&&T[0].u&&cnt(T[0].u)?1.1:0));if((f.rip||X.rip)&&T[0].u&&cnt(T[0].u))v+=1.2;if(f.team)v+=2*s.u.filter(q=>q!==u&&q.c===c&&q.p>=0&&dist(q.p,from)<=3).length;
 return v}
// what the unit could do as its Primary Action from a hex
function prims(s,u,from,m){const c=u.c,o=[],ws=U[u.k].w.map((q,i)=>[q,i,null]);for(const k of ATK)if(owns(k,u)&&can(s,c,k))ws.push([CARDS[k],0,k]);const B4=s.cu[c]?[]:s.hand[c].filter((k,i,a)=>PRE[k]&&a.indexOf(k)===i);
 for(const[q0,i,cd]of ws){const q=eff(s,u,q0),cost=q.tl*W0.tl+(cd?W0.card*.6:0),add=(h,d)=>{const v=atkVal(s,u,q0,from,h,d,m);if(v==null)return;let b=v-cost+(q.fx.gtl&&q.tl>1&&h>=0&&m.get(h).g?W0.tl:0),bo=null;if(!cd&&v>1.5&&B4.length){const T=tgts(s,u,q0,from,h,d,m).map(x=>thing(s,x,m.get(x)));for(const k of B4){const x=PRE[k](s,u,T);if(!x)continue;const y=atkVal(s,u,q0,from,h,d,m,x[0],x[1])-cost-W0.card*1.3;if(y>b){b=y;bo=k}}}
   const an=q.n==="Tail Blade"&&u.e>0;if(an)b+=1.2;if(q.fx.rep)b+=v*.25;o.push({v:b,a:["atk",i,h,d,cd,bo],an})};
  if(q.hx)for(let d=0;d<6;d++)add(-1,d);else{for(const x of s.u)if(x.c!==c&&x.p>=0){if(!isC(x)){if(dist(from,x.p)<=q.rg)add(x.p,0)}else{/* the hex of a Carrier that is easiest to hit */let b=-1;for(const y of hexes(x))if(dist(from,y)<=q.rg&&(q.fx.nolos||los(c,from,y,m))&&(b<0||accOf(s,u,from,y)>accOf(s,u,from,b)))b=y;if(b>=0)add(b,0)}}for(const r of s.w)if(r.c!==c&&r.p>=0&&dist(from,r.p)<=q.rg)add(r.p,0);if(c===1&&s.kp>0&&dist(from,B.kp)<=q.rg)add(B.kp,0);let g=0;for(const h of s.g[1-c])if(g<2&&dist(from,h)<=q.rg){add(h,0);g++}}}
 if(c===1&&s.ev.length){const e=evFree(s).find(h=>du(u,h)<=1&&(isC(u)||dist(h,from)<=1)||(!isC(u)&&dist(h,from)<=1));if(e!==undefined)o.push({v:5+.8-2*W0.tl,a:["res",e]})}
 for(const h of s.g[c])if((isC(u)?du(u,h):dist(h,from))===1){o.push({v:2+resV(u)-2*W0.tl,a:["res",h]});break}
 o.push({v:W0.en*(u.e?.3:1)-2*W0.tl,a:["nrg"]});return o}
function around(s,u){const m=occ(s);if(!s.x.blk)m.delete(u.p);if(B.bs.has(u.p))m.set(u.p,{c:u.c,b:1});return m}
// the same for a Carrier. A place is p*6+d; the Carrier is put there for a moment to see what it could do
function coreC(s,lite,dash){if(s.x.pr)return spare(s);const u=s.u[s.act],z0=u.p*6+u.d,out=[],mem=new Map,V=z=>{let v=mem.get(z);if(v===undefined){v=carV(s,u,Math.floor(z/6),z%6);mem.set(z,v)}return v},on=(z,f)=>{const p=u.p,d=u.d;u.p=Math.floor(z/6);u.d=z%6;try{return f()}finally{u.p=p;u.d=d}};
 const adv=s.x.adv||u.slow?[]:[...reachC(s,u,advN(u,s)).keys()].sort((a,b)=>V(b)-V(a)),slow=u.slow&&!s.x.adv?[["adv",z0]]:[],bA=adv.length&&V(adv[0])>V(z0)?adv[0]:z0;
 for(const q of prims(s,u,u.p,occ(s)))out.push({v:q.v+V(bA),st:[...slow,q.a,...(bA!==z0?[["adv",bA]]:[])]});
 for(const z of adv.slice(0,lite?6:24)){if(crashAt(s,u,z)){out.push({v:V(z),st:[["adv",z]]});continue}for(const q of on(z,()=>prims(s,u,u.p,occ(s))))out.push({v:V(z)+q.v,st:[["adv",z],q.a]})}
 if(dash)for(const z of[z0,...adv.filter(z=>!crashAt(s,u,z)).slice(0,lite?2:6)])for(const d of on(z,()=>[...reachC(s,u,dashN(u,s)).keys()]))out.push({v:V(d)-2*W0.tl,st:[...(z!==z0?[["adv",z]]:slow),["dash",d]]});
 return out}
// the Primary Action is done: all that is left is to Advance, or not
function spare(s){const u=s.u[s.act],C=isC(u);if(u.p<0)return[{v:0,st:[]}];const at0=C?pv(s,u):B.bs.has(u.p)?-5:posVal(s,u,u.p),o=[{v:at0,st:[]}];if(s.x.adv)return o;if(u.slow)return[...o,{v:at0+.4,st:[["adv",C?u.p*6+u.d:u.p]]}];
 if(C)for(const z of reachC(s,u,advN(u,s)).keys())o.push({v:carV(s,u,Math.floor(z/6),z%6),st:[["adv",z]]});else for(const h of reach(s,u,u.p,advN(u,s),around(s,u)))o.push({v:posVal(s,u,h),st:[["adv",h]]});return o}
// Advance and a Primary Action, in either order, or a Dash
function core(s,lite,dash){if(s.x.pr)return spare(s);const u=s.u[s.act],c=u.c;if(isC(u))return coreC(s,lite,dash);const from=u.p,atB=B.bs.has(from),m=around(s,u),out=[],mem=new Map,PV=h=>{let v=mem.get(h);if(v===undefined){v=B.bs.has(h)?-5:posVal(s,u,h);mem.set(h,v)}return v};
 const adv=s.x.adv||u.slow?[]:reach(s,u,from,advN(u,s),m),slow=u.slow&&!s.x.adv?[["adv",from]]:[],tail=q=>q.an?[q.a,["cmd","an"]]:[q.a];let bA=from;for(const h of adv)if(PV(h)>PV(bA))bA=h;
 if(!s.x.blk)for(const q of prims(s,u,from,m)){out.push({v:q.v+PV(bA),st:[...slow,...tail(q),...(bA!==from?[["adv",bA]]:[])]});if(bA!==from&&!atB)out.push({v:q.v+PV(from),st:tail(q)})}
 const by=adv.map(h=>[PV(h),h]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),ds=lite?by.slice(0,dash?14:10):adv;
 for(const h of ds)for(const q of prims(s,u,h,m))out.push({v:PV(h)+q.v,st:[["adv",h],...tail(q)]});
 if(dash){const gap=h=>Math.min(99,...[...B.obj.filter((_,i)=>s.o[i]!==c),...(c===1?s.ev:[]),...s.cr.filter(x=>x>=0)].map(o=>dist(o,h))),far=ds.slice().sort((a,b)=>gap(a)-gap(b)).slice(0,3);
  for(const h of new Set([...(s.x.blk?[]:[from]),...by.slice(0,lite?3:6),...far]))for(const d of reach(s,u,h,dashN(u,s),m))out.push({v:(s.cr.length?posVal(s,u,d,1):PV(d))+(h!==from&&(s.up[h]||s.en[h])?1:0)-2*W0.tl,st:[...(h!==from?[["adv",h]]:slow),["dash",d]]})}
 return out}
const HEXC=["fc","ex","av"],DICE=["an","DX01-T03","DX01-T08","PA01-T02","ST01-T10","EX02-T01"],LATER={"DX01-T06":1,"DX01-T31":1,"DX01-T23":1,"EX02-T03":1,"EX01-T04":1,"EX04-T05":1,"EX04-T09":1,rh:1,jw:1,fp:1,cm:1,lra:1,sat:1};
// abilities and cards the unit could use now
function preps(s,u,lite){const o=[],c=u.c,near2=h=>reach(s,u,u.p,2,occ(s)).map(h=>[posVal(s,u,h),h]).sort((a,b)=>b[0]-a[0]).slice(0,lite?2:5).map(x=>x[1]);
 if(s.x.blk)return o;for(const C of cmds(u,s))if(!["mt","mp"].includes(C.id)&&cmdOk(s,u,C.id)&&!(C.id==="ex"&&u.hp<=6)){if(HEXC.includes(C.id))near2().forEach(h=>o.push(["cmd",C.id,h]));else o.push(["cmd",C.id])}
 if(!s.cu[c])for(const k of new Set(s.hand[c]))if(cardOk(s,u,k)){if(k==="ST01-T14")near2().forEach(h=>o.push(["card",k,h]));else o.push(["card",k])}
 return o}
// every sensible turn for the active unit, best first. Each ability or card is tried on a copy with fresh dice, and kept if the board is better for it
export function plans(s,lite){const L=LOG,seed=rs;LOG=null;rs=(Math.imul(seed,1664525)+1013904223)|0;const u=s.u[s.act],c=u.c;
 /* two Bases: plan from each */if(s.x.dep&&B.bs.has(u.p)){const a=[];for(const b of B.base[c]){const z=clone(s);delete z.x.dep;z.u[z.act].p=b;for(const p of plans(z,lite))a.push(b===u.p?p:{v:p.v,st:[["base",b],...p.st]})}LOG=L;rs=seed;return a.sort((x,y)=>y.v-x.v)}
 const out=core(s,lite,true);let top=0,from=null,pre=[],gain0=0;for(const p of out)if(p.v>top||!from){top=p.v;from=p}
 for(let r=0,z0=null;r<(lite?1:3);r++){const base=z0||s,b=base.u[base.act];if(b.p<0)break;let P=preps(base,b,lite);if(!P.length)break;if(!z0)z0=guess(s,c);const j0=judge(z0,c);let win=null;if(lite)P=P.slice(0,4);
  for(const a of P){const N=DICE.includes(a[1])?s.x.pr?8:3:1;let j=0,z;for(let i=0;i<N;i++){const y=clone(z0);if(!step(y,a)){z=null;break}j+=judge(y,c)-j0;z=y}if(!z||z.u[z.act].p<0)continue;j=j/N+gain0;if(j-gain0<-3.5)continue;let bv=-99;for(const x of core(z,lite||r>0,!!LATER[a[1]])){const v=x.v+j;if(v>bv)bv=v;out.push({v,st:[...pre,a,...x.st]})}if(bv>top){top=bv;win={a,z,j}}}
  if(!win)break;pre=[...pre,win.a];z0=win.z;gain0=win.j}
 /* some only work from where the unit goes: Advance first, then use them */
 if(!lite&&!s.x.adv&&!u.slow&&!isC(u)){const H=[];for(const p of out.slice().sort((a,b)=>b.v-a.v)){const a=p.st[0];if(a&&a[0]==="adv"&&!H.includes(a[1])){H.push(a[1]);if(H.length>=(s.x.pr?6:3))break}}
  for(const h of H){const z1=guess(s,c);if(!step(z1,["adv",h])||z1.u[z1.act].p<0)continue;const b1=z1.u[z1.act],j1=judge(z1,c),lost=posVal(s,u,h)-posVal(z1,b1,h);
   for(const a of preps(z1,b1,true)){const N=DICE.includes(a[1])?s.x.pr?8:3:1;let j=0,z;for(let i=0;i<N;i++){const y=clone(z1);if(!step(y,a)){z=null;break}j+=judge(y,c)-j1;z=y}if(!z||z.u[z.act].p<0)continue;j/=N;if(j<-3.5)continue;for(const x of core(z,true,!!LATER[a[1]]))out.push({v:x.v+j+lost,st:[["adv",h],a,...x.st]})}}}
 LOG=L;rs=seed;return out.sort((a,b)=>b.v-a.v)}
export const bad={n:0,ok:0};
// carry out one part of an AI turn. If its Advance is no longer possible (the attack changed the board) it picks the best one left
export function act(s,a){if(step(s,a)){bad.ok++;return true}if(a[0]==="adv"&&s.u[s.act].p>=0&&isC(s.u[s.act])){const u=s.u[s.act];if(s.x.adv)return false;let b=null,v=pv(s,u);for(const z of reachC(s,u,advN(u,s)).keys()){const x=carV(s,u,Math.floor(z/6),z%6);if(x>v){v=x;b=z}}return b!=null&&step(s,["adv",b])}if(a[0]==="adv"){const u=s.u[s.act],r=u.p<0||s.x.adv?[]:reach(s,u,u.p,advN(u,s),occ(s)),h=B.bs.has(u.p)?r.length?bestOf(s,u,r):null:r.length?bestHex(s,u,r):null;if(h!=null)return step(s,["adv",h]);return false}if(a[0]!=="cmd")bad.n++;return false}
export function exec(s,st){for(const a of st){if(s.u[s.act].p<0)break;act(s,a)}finish(s)}
// the whole board as VP, for looking ahead
function judge(s,c){const f=c=>{let v=s.vp[c];if(!s.over){B.obj.forEach((_,i)=>{if(s.o[i]===c)v+=B.ov[i]*(left(s)===2?1.35:.9)});for(const u of s.u)if(u.c===c&&!u.out){const K=U[u.k];v+=Math.max(0,END+1-u.t)*W0.tl*(u.rf?.4:1)-(1-u.hp/K.hp)*K.vp*W0.dmg+upV(u)+u.e*W0.en-u.slow*.4-u.dis*1.2-u.fr*1.2+(u.fc||0)*.6+(u.am||0)*.45;if(u.cr!=null)v+=B.sc.cr.v*(left(s)===2?1.35:.9);if(u.p>=0)v+=pv(s,u)*.5}if(B.kp>=0){if(c===0&&s.kp>0)v+=5*left(s)*.9+(s.kp-10)/10*kpV(s)*.5;if(c===1)v+=s.ev.length*Math.min(2.4,(END-Math.min(...s.u.map(u=>u.t)))*.25)}v+=s.hand[c].length*W0.card;if(B.sc.nb){if(s.pu<4)v+=s.dc[c]*1.2+(s.o[0]===c?2:0);if(!s.nb[c])v+=[0,.3,1,2.5,0][B.sc.nb.o.filter(i=>s.o[i]===c).length]}
  for(const x of s.m)if(x.c===c)v+=.35+Math.min(1,mineV(s,c,x.p)*.25);for(const r of s.w)if(r.c===c&&r.p>=0)v+=.2+.5*rwsHex(s,r,[r.p]).v}return v};return f(c)-f(1-c)}
// what the AI may not know is shuffled first: the rival's hand, both decks and the face-down Upgrades
function guess(s,c){const g=clone(s),e=1-c,n=g.hand[e].length,pool=shuffle([...g.hand[e],...g.deck[e]]);g.hand[e]=pool.splice(0,n);g.deck[e]=pool;shuffle(g.deck[c]);const ks=Object.keys(g.up),t=shuffle([...ks.map(k=>g.up[k]),...g.lo]);ks.forEach(k=>g.up[k]=t.pop());g.lo=t;return g}
export function search(s,K,N,D,ms){const c=s.u[s.act].c,L=LOG,t0=Date.now(),seen=new Set,cand=[];LOG=null;
 for(const p of plans(s,false)){const k=JSON.stringify(p.st);if(!seen.has(k)){seen.add(k);cand.push(p)}if(cand.length>=K)break}
 const sc=cand.map(()=>0);let n=0;for(;n<N&&!(n>1&&ms&&Date.now()-t0>ms);n++){const base=guess(s,c);cand.forEach((p,i)=>{const g=clone(base);exec(g,p.st);for(let d=0;d<D;d++){const j=next(g);if(j<0)break;begin(g,j);exec(g,plans(g,true)[0].st)}if(g.over)sc[i]+=g.vp[c]-g.vp[1-c]+(winner(g)===c?15:-15);else sc[i]+=judge(g,c)})}
 LOG=L;let b=0;const val=i=>sc[i]/n+cand[i].v*.15;sc.forEach((_,i)=>{if(val(i)>val(b))b=i});return cand[b].st}
// once the main action is done the dice are known, so everybody plans the rest of the turn again from there. Each ability or card has to be worth a little more than leaving it
export function rest(s){let b=null,v=-1e9;for(const p of plans(s)){const x=p.v-.1*p.st.filter(a=>a[0]!=="adv").length;if(x>v){v=x;b=p}}return b?b.st:[]}
// does a step end with something nobody could know beforehand? Then what comes after it is planned again
export const unsure=(s,a)=>a[0]==="atk"||a[0]==="cmd"&&a[1]==="an"||a[0]==="card"&&DICE.includes(a[1]);
// the cards and Command abilities the active unit could still use: [card key or null, ability name]
export function spares(s){const u=s.u[s.act];return[...cmds(u,s).filter(C=>cmdOk(s,u,C.id)).map(C=>[null,C.n]),...(s.cu[u.c]?[]:[...new Set(s.hand[u.c])].filter(k=>cardOk(s,u,k)).map(k=>[k,CD[k].name]))]}
// one whole AI turn. f(state) is called after every step
export function turn(s,lv,f){let st=think(s,lv);while(st.length&&s.u[s.act].p>=0){const a=st.shift(),pr=s.x.pr;act(s,a);if(f)f(s);if(lv!=="easy"&&s.x.pr&&(!pr||unsure(s,a))&&s.u[s.act].p>=0)st=rest(s)}finish(s)}
// Easy: any reasonable turn. Normal: the best-looking turn. Hard: tries its six best turns against 12 possible futures
export function think(s,lv,ms){if(lv==="hint")return hint(s,ms);if(s.x.pr&&lv!=="easy")return rest(s);if(lv==="hard")return search(s,6,12,6,ms);const p=plans(s,lv==="easy");if(lv!=="easy")return p[0].st;const k=p.filter(x=>x.v>p[0].v-3).slice(0,25);return k[Math.floor(rnd()*k.length)].st}

// ---------- help for the person playing ----------
// Where enemy unit i could attack on its next turn: an Advance, then an attack. g: the unit that is deciding where to stop (its index, or -1).
// Every empty hex is tried as if g stood there, so what g blocks or Engages counts; other pieces are tried where they are.
// a: hexes it can attack. b: more hexes it could only reach with a Command ability it can use now. Cards are not counted: they are hidden
export function threat(s0,i,g,only){const s=clone(s0),e=s.u[i],a=[],b=[];if(e.out||e.t>END||(e.p<0&&isC(e)))return{a,b};s.act=i;s.x={};
 const jm=g>=0&&has(s.u[g],"Hyper Jammer"),q=g>=0&&!isC(s.u[g])&&s.u[g].p>=0?s.u[g]:null,gp=q?q.p:-1,me=1-e.c,car=isC(e);
 let from=[e.p],dk=false;if(e.p<0){if(has(e,"Fueled"))e.e++;from=B.car?docks(s,e.c):B.base[e.c];dk=!!B.car}
 const own=s0.u[i].p<0?[]:hexes(e),n=advN(e,s),W=U[e.k].w,id=s.u.length,m=occ(s);if(car)hexes(e).forEach(h=>m.delete(h));else if(e.p>=0)m.delete(e.p);if(q)m.delete(gp);
 if(e.p<0){e.p=dk?from.find(h=>!m.has(h)):from[0];if(e.p===undefined)return{a,b}}const st=()=>dk?from.filter(h=>!m.has(h)):from;
 const mv=car?0:["fc","ex","av"].some(x=>cmdOk(s,e,x))&&!(e.hp<=3&&!cmdOk(s,e,"fc")&&!cmdOk(s,e,"av"))?2:["pt","mp"].some(x=>cmdOk(s,e,x))?1:0,far=cmdOk(s,e,"lra"),
  go1=()=>{const F=st(),o=new Set(F);for(const p of F)for(const h of reach(s,e,p,n,m))o.add(h);return[...o]},go2=()=>{const o=new Set;for(const p of st()){for(const h of reach(s,e,p,mv,m)){o.add(h);reach(s,e,h,n,m).forEach(x=>o.add(x))}for(const h of reach(s,e,p,n,m))reach(s,e,h,mv,m).forEach(x=>o.add(x))}return[...o]},
  can1=(f,w,h)=>{const r=w.hx?0:w.rg+(w.fx.splash?1:0);if(w.hx){for(let d=0;d<6;d++)if(aoe(f,w,d).includes(h)){const L=tgts(s,e,w,f,-1,d,m);if(L&&L.includes(h))return true}return false}
   if(dist(f,h)>r)return false;if(tgts(s,e,w,f,h,0,m))return true;return!!w.fx.splash&&B.nb[h].some(x=>{const L=tgts(s,e,w,f,x,0,m);return L&&L.includes(h)})},
  hits=(O,ws,h)=>O.some(f=>ws.some(w=>can1(f,w,h)));
 // a Carrier: from every place it could stop, with its hull there
 if(car){const p0=e.p,d0=e.d,Z=[p0*6+d0,...reachC(s,e,n).keys()],hit=new Set;for(const z of Z){e.p=Math.floor(z/6);e.d=z%6;const F=hexes(e);F.forEach(h=>m.set(h,{c:e.c,i,v:1}));B.H.forEach((_,h)=>{if(hit.has(h)||own.includes(h)||(only!==undefined&&h!==only)||F.includes(h)||!W.some(w=>w.hx||dist(e.p,h)<=w.rg))return;const o=m.get(h),add=!o&&!B.imp.has(h);if(o?o.c!==me||o.b:!add)return;if(add)m.set(h,{c:me,i:id,j:jm});if(W.some(w=>can1(e.p,w,h)))hit.add(h);if(add)m.delete(h)});F.forEach(h=>m.delete(h))}return{a:[...hit].sort((x,y)=>x-y),b}}
 if(q)m.set(gp,{c:me,i:g});const O1=go1(),O2=mv?go2():O1;if(q)m.delete(gp);const F1=go1(),F2=mv?go2():F1,ws2=far?W.map(w=>{s.x.lra=1;const r=eff(s,e,w);s.x.lra=0;return r}):W;
 const near1=h=>from.some(p=>dist(p,h)<=n+1);
 B.H.forEach((_,h)=>{if((only!==undefined&&h!==only)||own.includes(h))return;const o=m.get(h);if(o){if(o.c!==me||o.b)return;if(q)m.set(gp,{c:me,i:g})}else{if(B.imp.has(h))return;m.set(h,{c:me,i:id,j:jm})}
  if(hits(o?O1:near1(h)?go1():F1,W,h))a.push(h);else if((mv||far)&&hits(o?O2:F2.filter(x=>x!==h),ws2,h))b.push(h);
  if(!o)m.delete(h);else if(q)m.delete(gp)});return{a,b}}
// the rest of this turn as the Hard AI would play it, before or after the main action. It can't see the rival's hand
export function hint(s,ms){return s.x.pr?rest(s):search(s,6,12,6,ms)}
// the board before each part of a turn, and after the last. Attacks are left out, because nobody knows how they will go. The rival's hand is taken away, so nothing here can give it away.
// o.roll[i]: step i needs a roll, so what it did here is only one way it could go
export function walk(s0,st){const L=LOG,seed=rs;let s=clone(s0);s.hand[1-s.u[s.act].c]=[];const o=[];o.roll=[];try{for(const a of st){let d=a[0]==="atk";LOG=l=>{if(l.d)d=true};o.push(s);s=clone(s);if(a[0]!=="atk"&&s.u[s.act].p>=0)step(s,a);o.roll.push(d)}}finally{LOG=L;rs=seed}o.push(s);return o}

// a log line that scores: {n VP, t what for, k where it came from}, or null
export function vpOf(l){const m=l.c>=0&&/^(.*) \(\+(\d+) VP\)$/.exec(l.t);if(!m)return null;const x=m[1];return{n:+m[2],t:x,k:/^defeats |^wins the Newtype/.test(x)?"kill":/Garrison/.test(x)&&!/Rescue/.test(x)?"gar":/^Rescue/.test(x)?"res":/Command Post$|^(scores|holds|collects|controls)/.test(x)?"ob":"oth"}}

// ---------- the squad tester: one whole game between two AIs ----------
// sq, dk: units and cards of Red and Blue. Returns the winner, the VP, where they came from, and what each unit did and which cards were played.
// src: ob Objectives and scenario scoring at the end of a Phase or by a pulse, kill, gar Garrisons, res Rescues, oth Remote Weapon Systems destroyed. un: per unit [VP scored in its own turns, times defeated]
export function sim(sq,dk,seed,lv){const L0=LOG,S0=rs;setSeed(seed);const s=start(sq,dk),src=[0,1].map(()=>({ob:0,kill:0,gar:0,res:0,oth:0})),un=sq.map(l=>l.map(()=>[0,0])),cards=[[],[]],n0=sq[0].length,own=i=>i<0||i>=n0+sq[1].length?null:un[i<n0?0:1][i<n0?i:i-n0];
 LOG=l=>{if(l.k)cards[l.c].push(l.k);const z=vpOf(l);if(!z)return;const v=z.n;src[l.c][z.k]+=v;const o=s.act>=0&&s.u[s.act].c===l.c?own(s.act):null;if(o)o[0]+=v};
 try{let i,dn=0;while((i=next(s))>=0&&dn++<600){begin(s,i);const was=s.u.map(u=>u.p>=0);turn(s,lv);s.u.forEach((u,j)=>{if(was[j]&&u.p<0&&own(j))own(j)[1]++})}}finally{LOG=L0;rs=S0}
 return{w:winner(s),vp:s.vp.slice(),src,un,cards}}

// ---------- worker: the page sends the position, this sends back the turn ----------
if(typeof WorkerGlobalScope!=="undefined"&&self instanceof WorkerGlobalScope)self.onmessage=e=>{const d=e.data;if(d.cd)return void load(d.cd);if(d.map)return void board(d.map,d.sc);if(d.sim){let r=null;/* null: a fault in this one game */try{r=sim(...d.sim)}catch(e){console.error(e)}return self.postMessage({id:d.id,r})}self.postMessage({id:d.id,st:think(d.s,d.lv,d.ms)})};
