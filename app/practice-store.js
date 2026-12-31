// Practice v AI: what is kept for Stats (practice-stats.js). Each finished game against the AI becomes one small record, worked out
// from the game's log, in localStorage "ga-prac-stats"; the squad tester's reports are in "ga-prac-lab". Both go in the backup file
// (app.js, pracData) but not in cloud sync: the synced data is one document with a size limit. No page code, so tools/practice-test.mjs can use it.
import*as E from"./practice-engine.js";
const KEY="ga-prac-stats",LAB="ga-prac-lab";
export const MAXG=1000,MAXT=100,SRC=["ob","kill","gar","res","oth"];
const card=k=>typeof k==="string"&&/^[A-Z]+\d+-[TU]\d+A?$/.test(k),num=v=>Number.isFinite(v)?v:0,obj=v=>v&&typeof v==="object"&&!Array.isArray(v),str=v=>String(v??"").slice(0,80),list=v=>Array.isArray(v)?v:[],nums=(v,n)=>Array.from({length:n},(_,i)=>num(list(v)[i]));

// ---------- one game ----------
// {id, at, mk scenario, lv AI level, c my colour, vp [mine, AI's], w 1 = I won, n turns, f 1 = I went first, sq and op squad names, u and t my cards, ou the AI's units,
//  src [mine, AI's] VP by SRC, ph [[mine, AI's] in Phase 1, in Phase 2], un per unit of u [VP on its own turns, times defeated, enemies defeated, attack damage], wp {"unit|weapon": [attacks, damage, defeats]}, p cards I played}
export function record(g){const c=g.me,s=g.s,mine=s.u.map((u,i)=>i).filter(i=>s.u[i].c===c).slice(0,g.sq[c].length),slot=i=>mine.indexOf(i),src=[0,1].map(()=>SRC.map(()=>0)),ph=[[0,0],[0,0]],un=g.sq[c].map(()=>[0,0,0,0]),wp={},played=[];
 // a unit by the name it had in the log: a Reinforcement can add a number to it later, and Zeong can be a Zeong Head
 const bare=n=>n.replace(/^(Red|Blue) (?=.)/,"").replace(/ \d+$/,"").replace("Zeong Head","Zeong"),find=(n,x)=>{const z=s.u.findIndex(u=>u.c===x&&u.nn===n);return z>=0?z:s.u.findIndex(u=>u.c===x&&bare(u.nn)===bare(n))};
 let act=-1,p=0,first=-1,turns=0,A=null;
 for(const l of g.log){const me=l.c===c;
  if(l.hd){A=null;const m=/^(.*), round \d+$/.exec(l.t);act=m&&l.c>=0?l.i??find(m[1],l.c):-1;if(m){turns++;if(first<0)first=l.c}if(/^Phase 2/.test(l.t))p=1;continue}
  // games begun before the log said whose turn it was (l.i) go by the last heading
  const a=l.i??act,own=a>=0&&s.u[a].c===c;
  if(me&&l.k){played.push(l.k);if(A&&A.hit)A=null}
  if(me&&/ uses |^uses /.test(l.t)&&A&&A.hit)A=null;
  const at=/^(?:(.*) )?attacks (.*) with (.*)$/.exec(l.t);
  if(at&&me){const i=at[1]?find(at[1],c):a,K=i>=0?s.u[i].k:"",k=(/^DX01-U09/.test(K)?["DX01-U09","DX01-U09A"]:[K]).find(k=>E.U[k]&&E.U[k].w.some(w=>w.n===at[3])),w=k?wp[k+"|"+at[3]]=wp[k+"|"+at[3]]||[0,0,0]:null;if(w)w[0]++;A={i,w,hit:0}}
  if(me&&A&&!A.hit&&/^(\d+ damage to |hits |misses )|^.* is already gone/.test(l.t)){A.hit=1;const d=[...l.t.matchAll(/(?:^|, )(\d+) damage to /g)].reduce((x,m)=>x+ +m[1],0);if(A.w)A.w[1]+=d;if(slot(A.i)>=0)un[slot(A.i)][3]+=d}
  const v=E.vpOf(l);if(!v)continue;const z=me?0:1;src[z][SRC.indexOf(v.k)]+=v.n;ph[p][z]+=v.n;if(me&&own&&slot(a)>=0)un[slot(a)][0]+=v.n;
  const d=/^defeats (.*)$/.exec(v.t);if(d&&me){if(A&&A.w)A.w[2]++;const i=A?A.i:own?a:-1;if(slot(i)>=0)un[slot(i)][2]++}else if(d){const i=slot(find(d[1],c));if(i>=0)un[i][1]++}}
 return{id:g.id,at:g.at||Date.now(),mk:g.mk,lv:g.lv,c,vp:[s.vp[c],s.vp[1-c]],w:E.winner(s)===c?1:0,n:turns,f:first===c?1:0,sq:g.nm[c],op:g.nm[1-c],u:g.sq[c].slice(),t:[...s.hand[c],...s.deck[c],...s.disc[c]].sort(),ou:g.sq[1-c].slice(),src,ph,un,wp,p:[...new Set(played)]}}

// ---------- reading and saving ----------
// a backup file can come from anywhere, so everything read back is put into shape first
export function cleanGame(r){if(!obj(r)||!r.id||!/^[a-z0-9-]+$/.test(r.mk)||!["easy","normal","hard"].includes(r.lv))return null;const u=list(r.u).filter(card),wp={};if(!u.length)return null;
 if(obj(r.wp))for(const k in r.wp)if(card(k.split("|")[0])&&k.length<80)wp[k]=nums(r.wp[k],3);
 return{id:str(r.id),at:num(r.at),mk:r.mk,lv:r.lv,c:r.c?1:0,vp:nums(r.vp,2),w:r.w?1:0,n:num(r.n),f:r.f?1:0,sq:str(r.sq),op:str(r.op),u,t:list(r.t).filter(card),ou:list(r.ou).filter(card),src:[0,1].map(i=>nums(list(r.src)[i],5)),ph:[0,1].map(i=>nums(list(r.ph)[i],2)),un:u.map((_,i)=>nums(list(r.un)[i],4)),wp,p:list(r.p).filter(card)}}
export function cleanTest(q){if(!obj(q)||!(num(q.n)>0)||!obj(q.un))return null;const pick=(m,ok,f)=>Object.fromEntries(Object.entries(obj(m)?m:{}).filter(([k,v])=>ok(k)&&obj(v)).map(([k,v])=>[k,f(v)])),tally=x=>({n:num(x.n),w:num(x.w),t:str(x.t)}),any=k=>k.length<80;
 return{at:num(q.at),name:str(q.name),sz:q.sz===5?5:3,vs:String(q.vs??"").slice(0,200),mk:String(q.mk??"").slice(0,400),star:!!q.star,of:num(q.of),n:num(q.n),w:num(q.w),vp:nums(q.vp,2),src:[0,1].map(i=>{const x=list(q.src)[i];return obj(x)?Object.fromEntries(SRC.map(k=>[k,num(x[k])])):{}}),
  un:pick(q.un,card,x=>({n:num(x.n)||1,vp:num(x.vp),df:num(x.df)})),cards:Object.fromEntries(Object.entries(obj(q.cards)?q.cards:{}).filter(([k])=>card(k)).map(([k,n])=>[k,num(n)])),by:pick(q.by,any,tally),sc:pick(q.sc,any,tally),col:[0,1].map(i=>nums(list(q.col)[i],2))}}
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
export const games=()=>list(read(KEY)).map(cleanGame).filter(Boolean);
// saved again under the same id after an Undo, so a game is never counted twice. False when the phone has no room left
export function addGame(g){const r=record(g);return write(KEY,games().filter(x=>x.id!==String(r.id)).concat(r).slice(-MAXG))}
export const dropGame=id=>write(KEY,games().filter(x=>x.id!==String(id)));
export function lab(){const z=read(LAB);return{o:obj(z)&&obj(z.o)?z.o:{},r:obj(z)?list(z.r).map(cleanTest).filter(Boolean):[]}}
export const saveLab=(o,r)=>write(LAB,{o,r:r.slice(0,MAXT)});
