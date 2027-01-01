// Checks for short squad codes (app/shortcode.js), with no browser. Run: node tools/squad-code-test.js
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict"),path=require("path"),app=f=>fs.readFileSync(path.join(__dirname,"../app",f),"utf8");
const c=vm.createContext({window:{}});vm.runInContext(app("shortcode.js")+";this.SQC=SQC;"+app("carddata.js")+app("preview.js")+";Object.assign(CD,PX.C);this.CD=CD",c);const {SQC,CD}=c,J=x=>JSON.parse(JSON.stringify(x));
let seed=11;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*n)};
let ok=0;const t=(name,f)=>{f();ok++;console.log("ok  "+name)},N={3:[3,9],4:[4,12],5:[5,9]};
const some=(L,n,rep)=>{const o=[];while(o.length<n){const k=L[rnd(L.length)];if(rep||!o.includes(k))o.push(k)}return o};
const squad=(f,UL=SQC.UL,TL=SQC.TL)=>({f,u:some(UL,N[f][0],true),t:some(TL,N[f][1]),cr:f===5&&rnd(4)?UL[rnd(UL.length)]:""}),norm=s=>({f:s.f,u:s.u.slice().sort(),t:s.t.slice().sort(),cr:s.cr});

// codes that are already printed on cards: these must work for ever, so never change a line here
const PRINTED=[
 ["9WFY-0WNV-7FZE-5GXK",{"f":3,"u":["DX01-U05","ST01-U01","EX01-U01"],"t":["DX01-T05","DX01-T11","DX01-T12","ST01-T06","EX01-T01","ST01-T09","PA01-T05","EX01-T08","DX01-T09"],"cr":""}],
 ["SKGX-H7SF-KBFA-Y5DT-JNS6",{"f":4,"u":["EX01-U01","ST01-U02","ST01-U03","ST01-U05"],"t":["ST01-T11","EX01-T01","EX01-T04","PA01-T07","ST01-T04","ST01-T05","ST01-T07","EX01-T08","DX01-T15","ST01-T02","ST01-T03","ST01-T08"],"cr":""}],
 ["JMJ9-5F8N-FXFP-YNKH-HXED",{"f":5,"u":["DX01-U01","DX01-U02","DX01-U03","DX01-U04","DX01-U05"],"cr":"DX01-U06","t":["DX01-T03","DX01-T05","DX01-T31","DX01-T32","DX01-T33","DX01-T01","DX01-T02","DX01-T04","DX01-T11"]}]];
t("printed codes still give the same squads",()=>{assert(PRINTED.length>=3);PRINTED.forEach(([code,s])=>{assert.deepEqual(J(norm(SQC.dec(code))),norm(s));assert.equal(SQC.show(SQC.enc(s)),code)})});
t("every official card has a place, once",()=>{const app_=app("app.js"),U=new Set(app_.match(/[A-Z0-9]+-U\d+A?(?=\])/g).concat(Object.keys(CD).filter(k=>/-U\d+$/.test(k)))),T=Object.keys(CD).filter(k=>/-T\d+$/.test(k));
 [[U,SQC.UL],[T,SQC.TL]].forEach(([want,L])=>{for(const k of want)assert(L.includes(k),k+" is missing: add it at the END of the list in app/shortcode.js");assert.equal(new Set(L).size,L.length)});assert(SQC.UL.length<=SQC.NU&&SQC.TL.length<=SQC.NT)});
t("6,000 random squads survive the trip, in any card order",()=>{for(let i=0;i<6000;i++){const s=squad(3+i%3),k=SQC.enc(s);assert.equal(k.length,s.f===3?16:20);assert.deepEqual(J(norm(SQC.dec(k))),norm(s));assert.equal(SQC.enc({...s,u:s.u.slice().reverse(),t:s.t.slice().reverse()}),k)}});
t("the biggest numbers fit, and cards newer than the app are named as new",()=>{const L=SQC.UL.length,M=SQC.TL.length;while(SQC.UL.length<SQC.NU)SQC.UL.push("ZZ99-U"+SQC.UL.length);while(SQC.TL.length<SQC.NT)SQC.TL.push("ZZ99-T"+SQC.TL.length);
 const ks=[3,4,5].map(f=>{const s={f,u:Array(N[f][0]).fill(SQC.UL.at(-1)),t:SQC.TL.slice(-N[f][1]),cr:f===5?SQC.UL.at(-1):""},k=SQC.enc(s);assert.deepEqual(J(norm(SQC.dec(k))),J(norm(s)));return k});SQC.UL.length=L;SQC.TL.length=M;
 ks.forEach(k=>{const d=SQC.dec(k);assert.equal(d.u[0],"NEW-U127");assert(d.t.every(x=>/^NEW-T\d+$/.test(x)))})});
t("lower case, spaces, hyphens and O, I, L are read",()=>{for(let i=0;i<300;i++){const s=squad(3+i%3),k=SQC.show(SQC.enc(s));assert.deepEqual(J(norm(SQC.dec(" "+k.toLowerCase().replace(/-/g," ").replace(/0/g,"o").replace(/1/g,i%2?"l":"I")+" "))),norm(s))}});
t("typing mistakes are caught (at least 98 in 100)",()=>{let bad=0,n=0;for(let i=0;i<3000;i++){const k=SQC.enc(squad(3+i%3)),p=rnd(k.length);let x;if(i%2&&p){if(k[p]===k[p-1])continue;x=k.slice(0,p-1)+k[p]+k[p-1]+k.slice(p+1)}else{const ch="0123456789ABCDEFGHJKMNPQRSTVWXYZ"[rnd(32)];if(ch===k[p])continue;x=k.slice(0,p)+ch+k.slice(p+1)}n++;if(SQC.dec(x))bad++}console.log("    "+bad+" of "+n+" got through");assert(bad/n<.02)});
t("no short code for unfinished squads, custom cards or the same tactics card twice",()=>{const s=squad(3);assert.equal(SQC.enc({...s,u:s.u.slice(1)}),"");assert.equal(SQC.enc({...s,u:["HB-U1",s.u[0],s.u[1]]}),"");assert.equal(SQC.enc({...s,t:s.t.slice(1).concat(s.t[1])}),"")});
t("other text isn't taken for a code",()=>{["","GA1-3_ST01-U01","hello there friends","0000000000000001","1234-5678-9012-3456-7890-1234"].forEach(x=>assert.equal(SQC.dec(x),null,x))});
console.log(ok+" checks passed");
