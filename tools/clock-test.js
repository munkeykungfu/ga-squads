// Checks for the chess clock (app/clock.js), with no browser. Run: node tools/clock-test.js
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict"),path=require("path");
const c=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){}},localStorage:{getItem(){return null}}});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../app/clock.js"),"utf8")+";this.CK=CK",c);const CK=c.CK,M=60000,J=x=>JSON.parse(JSON.stringify(x));
let ok=0;const t=(n,f)=>{f();ok++;console.log("ok  "+n)};
t("starts at 30 minutes each; the first tap picks who goes first",()=>{const s=CK.fresh();assert.equal(CK.fmt(s.left[0]),"30:00");assert(!CK.begun(s));assert(CK.tap(s,1,1000));assert.equal(CK.left(s,1,1000+M),29*M);assert.equal(CK.left(s,0,1000+M),30*M)});
t("tapping the lit side passes the turn, the faded side does nothing",()=>{const s=CK.fresh();CK.tap(s,0,0+1);assert(!CK.tap(s,1,1+M));assert(CK.tap(s,0,1+2*M));assert.equal(s.on,1);assert.deepEqual([CK.left(s,0,1+5*M),CK.left(s,1,1+5*M)],[28*M,27*M])});
t("pause holds both times and taps wait for Resume",()=>{const s=CK.fresh();CK.tap(s,0,1);CK.pause(s,1+M);assert.equal(CK.left(s,0,99*M),29*M);assert(!CK.tap(s,0,2*M));CK.pause(s,100*M);assert.equal(CK.left(s,0,101*M),28*M)});
t("out of time: stops at 0:00, the other player can carry on, and nothing passes back",()=>{const s=CK.fresh(1);CK.tap(s,0,1);assert.equal(CK.left(s,0,1+5*M),0);assert(!CK.tap(s,0,1+5*M));assert(CK.tap(s,1,1+5*M));assert.deepEqual(J(s.left),[0,M]);assert.equal(s.on,1);assert(!CK.tap(s,1,1+5*M+10));assert.equal(CK.left(s,1,1+5*M+30000),30000)});
t("changing the time: both before the start, one player after it, kept in range",()=>{let s=CK.add(CK.fresh(),0,1);assert.deepEqual(J(s.left),[31*M,31*M]);assert.equal(CK.fresh(500).len,90*M);assert.equal(CK.add(CK.fresh(1),0,-1).len,M);
 s=CK.fresh();CK.tap(s,0,1);CK.pause(s,1+M);CK.add(s,0,1);CK.add(s,1,-1);assert.deepEqual(J(s.left),[30*M,29*M]);CK.add(s,1,-99);assert.equal(s.left[1],0)});
t("a device clock that goes back never adds time",()=>{const s=CK.fresh();CK.tap(s,0,50*M);assert.equal(CK.left(s,0,1),30*M)});
t("reading a clock back: good ones kept, No thanks kept, bad ones dropped",()=>{const s=CK.fresh();CK.tap(s,1,5);assert.deepEqual(J(CK.clean(J(s))),J(s));assert.equal(CK.clean(0),0);
 for(const b of [null,"x",{},{len:"1"},{len:M,left:[1],at:0},{len:M,left:[1,-2],at:0},{len:M,left:[1,NaN],at:0}])assert.equal(CK.clean(b),undefined);assert.equal(CK.clean({len:M,left:[1,1],on:7,at:9}).at,0)});
console.log(ok+" checks passed");
