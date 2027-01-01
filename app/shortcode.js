// Short squad codes for the squad card: a finished squad of official cards in 16 characters (3 + 9) or 20 (4 + 12, 5v5),
// e.g. 7KQ2-M4TD-0XWB-9R3F. Nothing is looked up online: the code is a number that says which cards are in the squad.
// NEVER reorder or remove a card in UL or TL: a card's place in the list IS the code, so every printed card would change.
// New cards go at the END: start a new line for them, also when their set is already in the list.
// tools/squad-code-test.js fails if an old code stops working or a card in the app is missing here.
// How: tactics as one combination number, units as another (they may repeat), the Carrier's place, a check number, then
// multiplied by an odd number so that similar squads don't get similar codes.
var SQC=(function(){
var UL=[
 "DX01 U01 U02 U03 U04 U05 U06 U07 U08 U09 U09A U10 U11 U12",
 "EX01 U01 U02 U03",
 "EX02 U01 U02 U03",
 "PA01 U01 U02 U03",
 "ST01 U01 U02 U03 U04 U05 U06",
 "EX03 U01 U02 U03",
 "EX04 U01 U02 U03"],
TL=[
 "DX01 T01 T02 T03 T04 T05 T06 T07 T08 T09 T10 T11 T12 T13 T14 T15 T16 T17 T18 T19 T20 T21 T22 T23 T24 T25 T26 T27 T28 T29 T30 T31 T32 T33 T34 T35 T36",
 "EX01 T01 T02 T03 T04 T05 T06 T07 T08 T09",
 "EX02 T01 T02 T03 T04 T05 T06 T07 T08 T09",
 "PA01 T01 T02 T03 T04 T05 T06 T07 T08 T09",
 "ST01 T01 T02 T03 T04 T05 T06 T07 T08 T09 T10 T11 T12 T13 T14 T15 T16 T17 T18",
 "EX03 T01 T02 T03 T04 T05 T06 T07 T08 T09",
 "EX04 T01 T02 T03 T04 T05 T06 T07 T08 T09"];
function list(a){var o=[];a.forEach(function(s){var p=s.split(" ");p.slice(1).forEach(function(n){o.push(p[0]+"-"+n)})});return o}
UL=list(UL);TL=list(TL);
// room for 127 units and 256 tactics cards. 127 in the Carrier's place = no Carrier. CK = check number: a mistyped code gets through about 1 time in 250
var NU=127,NT=256,CK=251,A="0123456789ABCDEFGHJKMNPQRSTVWXYZ",MUL="982451653577215664901923",F={3:{u:3,t:9,n:16,x:0,m:1},4:{u:4,t:12,n:20,x:0,m:2},5:{u:5,t:9,n:20,x:1,m:2,c:1}};
// x of m tells the two 20 character kinds apart
var B=typeof BigInt==="function"?BigInt:null;
function choose(n,k){var r=B(1),i;if(n<k)return B(0);for(i=0;i<k;i++)r=r*B(n-i)/B(i+1);return r}
// a rising list of places <-> its number among all lists of that length
function rank(a){return a.reduce(function(s,v,i){return s+choose(v,i+1)},B(0))}
function unrank(r,k){var o=[],v;for(;k>0;k--){v=k-1;while(choose(v+1,k)<=r)v++;o.unshift(v);r-=choose(v,k)}return o}
function up(a,b){return a-b}
// inverse of MUL modulo 2^bits (Newton: each step doubles the number of right bits)
function inv(m,M){var x=B(1),i;for(i=0;i<8;i++)x=((x*(B(2)-m*x))%M+M)%M;return x}
// s = {f: 3, 4 (4 + 12) or 5, u, t, cr: card numbers} -> code without hyphens, or "" when it can't be a short code
function enc(s){var f=F[s.f];if(!B||!f||s.u.length!==f.u||s.t.length!==f.t)return"";
 var u=s.u.map(function(k){return UL.indexOf(k)}).sort(up),t=s.t.map(function(k){return TL.indexOf(k)}).sort(up),c=s.cr?UL.indexOf(s.cr):NU;
 if(u[0]<0||t[0]<0||c<0||t.some(function(v,i){return i&&v===t[i-1]}))return"";
 var r=rank(t)*choose(NU+f.u-1,f.u)+rank(u.map(function(v,i){return v+i}));if(f.c)r=r*B(NU+1)+B(c);
 var M=B(1)<<B(5*f.n),v=(r*B(CK)+r%B(CK))*B(f.m)+B(f.x),o="",i;v=v*B(MUL)%M;
 for(i=0;i<f.n;i++){o=A[Number(v%B(32))]+o;v/=B(32)}return o}
// code (hyphens, spaces and lower case are fine; O, I and L are read as 0, 1 and 1) -> {f,u,t,cr} or null.
// A card this app doesn't know yet comes back as "NEW-U140"
function dec(txt){var s=String(txt||"").toUpperCase().replace(/[\s-]/g,"").replace(/O/g,"0").replace(/[IL]/g,"1"),n=s.length,i,v;
 if(!B||n!==16&&n!==20||/[^0-9A-HJKMNP-TV-Z]/.test(s))return null;
 var M=B(1)<<B(5*n);v=B(0);for(i=0;i<n;i++)v=v*B(32)+B(A.indexOf(s[i]));v=v*inv(B(MUL),M)%M;
 var k=n===16?3:v%B(2)?5:4,f=F[k];v/=B(f.m);
 var ck=v%B(CK),r=v/B(CK),c=NU;if(r%B(CK)!==ck)return null;
 if(f.c){c=Number(r%B(NU+1));r/=B(NU+1)}var b=choose(NU+f.u-1,f.u);if(r/b>=choose(NT,f.t))return null;
 var get=function(L,w,j){return L[j]||"NEW-"+w+(j+1)};
 return{f:k,u:unrank(r%b,f.u).map(function(p,j){return get(UL,"U",p-j)}),t:unrank(r/b,f.t).map(function(p){return get(TL,"T",p)}),cr:c===NU?"":get(UL,"U",c)}}
function show(c){return c.replace(/(.{4})(?=.)/g,"$1-")}
return{enc:enc,dec:dec,show:show,UL:UL,TL:TL,NU:NU,NT:NT}})();
