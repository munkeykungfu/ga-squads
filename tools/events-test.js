// Checks for Events (app/events.js): pairing, standings, tables, squad check numbers and backup cleaning, with no browser.
// Run: node tools/events-test.js [events per size]
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict"),path=require("path");
let seed=7;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*n)};
const c=vm.createContext({console,document:{addEventListener(){}},window:{addEventListener(){}},UI:{rnd},Date,Math,Object,String,Array,SH:{x:{find:s=>/GA1-3_\S+/.exec(s)}}});
vm.runInContext(["eventlive","events"].map(f=>fs.readFileSync(path.join(__dirname,"../app/"+f+".js"),"utf8")).join("\n")+";this.EVX=EVX;this.EV=EV;this.EL=EL",c);const {EVX,EV,EL}=c,J=x=>JSON.parse(JSON.stringify(x));
const evt=n=>({p:Array.from({length:n},(_,i)=>({id:"p"+i,n:"P"+i})),r:[],tb:[],dt:{}}),m=(a,b,w)=>({a:"p"+a,b:b==null?"":"p"+b,w:b==null?"bye":w});
let ok=0;const t=(name,f)=>{f();ok++;console.log("ok  "+name)};

t("points, byes and match records",()=>{const e=evt(3);e.r=[[m(0,1,"a"),m(2)],[m(0,2,"d"),m(1)]];const s=EVX.stats(e);
 assert.deepEqual([s.p0.mp,s.p1.mp,s.p2.mp],[4,3,4]);assert.deepEqual([s.p0.w,s.p0.d,s.p0.l],[1,1,0]);
 // a bye isn't in a player's own match win %: P2 drew its only game, P1 lost its only game
 assert.equal(s.p2.mw,1/3);assert.equal(s.p1.mw,0);assert.equal(s.p0.omw,(0+1/3)/2)});
t("OMW and OOMW worked out by hand",()=>{const e=evt(4);e.r=[[m(0,1,"a"),m(2,3,"a")],[m(0,2,"a"),m(1,3,"a")]];const s=EVX.stats(e);
 // win %: P0 1, P1 .5, P2 .5, P3 0
 assert.equal(s.p0.omw,.5);assert.equal(s.p1.omw,.5);assert.equal(s.p2.omw,.5);assert.equal(s.p3.omw,.5);assert.equal(s.p0.oomw,.5);
 assert.deepEqual(J(EVX.table(e).map(x=>x.pos)),[1,2,2,4])});
t("a pairing with no result yet gives no points",()=>{const e=evt(2);e.r=[[m(0,1,"")]];const s=EVX.stats(e);assert.equal(s.p0.mp+s.p1.mp,0);assert.equal(s.p0.pl,0);assert.equal(s.p0.op.length,1)});
t("late players: missed rounds are losses and don't change anyone's tiebreaks",()=>{const e=evt(3);e.r=[[m(0,1,"a")],[m(0,2,"b"),m(1)]];e.p[2].j=1;const s=EVX.stats(e);
 assert.deepEqual([s.p2.w,s.p2.l,s.p2.mp,s.p2.mw],[1,1,3,1])});
t("a full tie is marked, then a draw places it",()=>{const e=evt(2);e.r=[[m(0,1,"d")]];let T=EVX.table(e);assert.deepEqual(J(T.map(x=>[x.pos,x.tie])),[[1,1],[1,1]]);
 e.dt={p1:2,p0:1};T=EVX.table(e);assert.deepEqual(J(T.map(x=>[x.id,x.pos,x.dr])),[["p1",1,1],["p0",2,1]])});
t("three players: everyone sits out once and everyone meets once",()=>{for(let k=0;k<200;k++){const e=evt(3);for(let r=0;r<3;r++){const R=EVX.pair(e);assert(!R.re);R.ms.forEach(x=>{if(x.b)x.w="abd"[rnd(3)]});e.r.push(R.ms)}const s=EVX.stats(e);Object.values(s).forEach(x=>{assert.equal(x.bye,1);assert.equal(new Set(x.op).size,2)})}});
t("two players: repeats are allowed when there's no other way",()=>{const e=evt(2);e.r=[[m(0,1,"a")]];const R=EVX.pair(e);assert(R.re);assert.equal(R.ms.length,1);assert.equal(EVX.pair(evt(1)),null)});
t("dropped players aren't paired",()=>{const e=evt(5);e.p[3].dr=1;const R=EVX.pair(e);assert.equal(R.ms.length,2);assert(!R.ms.some(x=>x.a==="p3"||x.b==="p3"))});
t("tables: even spread, kept tables stay, new ones use the least-used scenario",()=>{for(let n=1;n<17;n++)for(let k=1;k<4;k++){const S="ABC".slice(0,k).split(""),L=EVX.tables(n,S),q=S.map(s=>L.filter(x=>x===s).length);assert.equal(L.length,n);assert(Math.max(...q)-Math.min(...q)<=1)}
 const L=EVX.tables(4,["A","B","C"],null,["A","A","B"]);assert.deepEqual(J(L),["A","A","B","C"]);assert.deepEqual(J(EVX.tables(3,[])),[])});
t("squad check numbers",()=>assert.deepEqual([3,4,8,40,41].map(EVX.checkN),[3,4,4,4,5]));
t("backup cleaning keeps a good event and drops bad parts",()=>{const e={id:"e1",m:5,n:"Cup",d:"2027-01-09",ty:"fc",rn:3,x4:0,lk:1,lt:0,sm:"rand",sc:["A"],p:[{id:"p0",n:"Al",sq:"GA1-3_X_Y_Z"},{id:"p1",n:"Bo",dr:1}],tb:["A"],r:[[{a:"p0",b:"p1",w:"a",va:10,vb:2}]],dt:{},ck:["p0"]};
 assert.deepEqual(J(EV.clean([J(e)])),[e]);const old=J(e);delete old.x4;assert.deepEqual(J(EV.clean([old])),[e]);assert.equal(EV.clean([{...J(e),ty:"own",x4:1}])[0].x4,1);assert.deepEqual(J(EV.clean("x")),[]);
 const b=J(EV.clean([{id:"x",ty:"constructor",sm:"rand",sc:3,p:[{id:"p0"},{id:"p0"},null],r:[[{a:"p0",b:"nope",w:"a"},{a:"p0",b:"",w:"<b>"}]],rn:"zz"},{n:"no id"}]));
 assert.equal(b.length,1);assert.deepEqual([b[0].ty,b[0].sm,b[0].rn,b[0].p.length],["own","none",3,1]);assert.deepEqual(b[0].r,[[{a:"p0",b:"",w:"bye"}]])});
t("round timer: start, pause, add time, reset",()=>{const M=60000,e=evt(2);e.r=[[m(0,1,"")]];let x=EL.tm(e);assert(EL.fresh(x));assert.equal(EL.clock(EL.left(x,0)),"60:00");
 x=EL.change(x,"go",1000);assert.equal(EL.left(x,1000+20*M),40*M);assert.equal(EL.clock(EL.left(x,1000+20*M+500)),"40:00");x=EL.change(x,"pause",1000+20*M);assert.equal(EL.left(x,99*M),40*M);
 x=EL.change(x,"add",99*M);assert.deepEqual([x.left,x.len,x.at],[45*M,65*M,0]);x=EL.change(x,"go",100*M);assert.equal(EL.left(x,500*M),0);assert.equal(EL.clock(0),"0:00");
 x=EL.change(x,"add",500*M);assert.equal(EL.left(x,501*M),4*M);x=EL.change(x,"reset",501*M);assert(EL.fresh(x));
 // a clock slightly behind the one that started the timer never shows more time than there was
 assert.equal(EL.left(EL.change(x,"go",1000),0),x.len);e.tm=x;e.r.push([m(0,1,"")]);assert.equal(EL.tm(e).left,60*M)});
t("round timer: warnings at 30, 15 and 5 minutes, but not at the very start",()=>{const M=60000,x={r:0,len:60*M,left:60*M,at:1,m:1},at=k=>EL.warn(x,1+(60-k)*M);assert.deepEqual([31,30,29.5,29,15,5,4.5,3].map(at),[0,30,30,0,15,5,5,0]);assert.equal(EL.warn({...x,len:30*M,left:30*M},1),0);assert.equal(EL.next(x,1+40*M),15)});
t("round timer: the newest timer and the newest event are kept separately",()=>{const A={id:"e",m:9,n:"new result",tm:{r:0,m:3}},B={id:"e",m:5,n:"old",tm:{r:0,m:8}},o=J(EL.merge([A],[A],[B]))[0];assert.deepEqual([o.n,o.tm.m],["new result",8]);assert.equal(A.tm.m,3);
 const none={id:"e",m:9};assert.equal(EL.merge([none],[none],[B])[0].tm.m,8);assert.equal(EL.merge([none],[none],[{id:"e",m:1}])[0],none)});
t("round timer: backups",()=>{const b={id:"e",mn:45,tm:{r:0,len:9,left:5,at:0,m:2}};assert.deepEqual(J(EV.clean([b]))[0].tm,b.tm);assert.equal(EV.clean([b])[0].mn,45);const c=EV.clean([{id:"e",mn:"x",tm:{r:0,len:"<b>"}}])[0];assert(!("tm" in c)&&!("mn" in c))});
t("whole random events: everyone paired once a round, no repeats or second byes in 3 rounds",()=>{const N=+process.argv[2]||60;let slow=0,ev=0;
 for(let n=4;n<=64;n+=n<33?1:7)for(let k=0;k<N;k++){const e=evt(n);ev++;for(let r=0;r<3;r++){const t0=Date.now(),R=EVX.pair(e);slow=Math.max(slow,Date.now()-t0);const seen=R.ms.flatMap(x=>x.b?[x.a,x.b]:[x.a]);assert.equal(new Set(seen).size,n);assert.equal(seen.length,n);assert(!R.re,"repeat with "+n);
   if(r===0)assert(!R.ms.some(x=>x.w&&x.b));R.ms.forEach(x=>{if(x.b)x.w=rnd(9)?"ab"[rnd(2)]:"d"});e.r.push(R.ms)}
  Object.values(EVX.stats(e)).forEach(x=>assert(x.bye<2))}console.log("    "+ev+" events, slowest pairing "+slow+" ms")});
t("long events with drops and late players still pair",()=>{for(let k=0;k<400;k++){const e=evt(4+rnd(12));for(let r=0;r<6;r++){if(rnd(3)===0)e.p[rnd(e.p.length)].dr=1;if(rnd(3)===0)e.p.push({id:"n"+r,n:"N",j:r});const A=e.p.filter(x=>!x.dr).length,R=EVX.pair(e);if(A<2){assert.equal(R,null);break}assert.equal(R.ms.reduce((s,x)=>s+(x.b?2:1),0),A);R.ms.forEach(x=>{if(x.b)x.w="abd"[rnd(3)]});e.r.push(R.ms)}EVX.table(e)}});
console.log(ok+" checks passed");
