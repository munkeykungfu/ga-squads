// The new card design (Decal sheet): Steel unit cards and Official match tactics cards, as HTML + SVG drawn from app/carddata.js.
// No Bandai artwork is used: units are our own drawings on model kit runners (sprue.js, runner.js, tactic.js).
// Sizes are 800 x 566 (unit cards and their rules side) and 500 x 700 (tactics cards, and units as playing cards).
// build.js turns these into the pictures in app/img/cards. To add a card, see README.md in this folder.
// CD = card data, G = the game's symbols (app/symbols.js)
module.exports=function(CD,G){
var esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
var I=G.icon;
// card type: [symbol, word]
var KIND={command:['cmd','Command'],response:['rsp','Response'],attack:['atk','Attack'],token:['tok','Token']};
var tx=s=>G.tx(esc(s));
var split=n=>{var m=n.match(/^(.*\S)\s+(\S*[\d-]\S*)$/);return m?[m[1],m[2]]:[n,'']};
var pts=(cx,cy,R)=>[0,1,2,3,4,5].map(i=>(cx+R*Math.cos(Math.PI/3*i)).toFixed(1)+','+(cy+R*Math.sin(Math.PI/3*i)).toFixed(1)).join(' ');
function hexes(hx,R=7){var h=Math.sqrt(3)/2*R,L=[[0,0],...hx],X=L.map(p=>p[0]*1.5*R),Y=L.map(p=>p[1]*h),x0=Math.min(...X)-R-1,y0=Math.min(...Y)-h-1,w=Math.max(...X)+R+1-x0,ht=Math.max(...Y)+h+1-y0;
 return `<svg class="hx" width="${w.toFixed(0)}" height="${ht.toFixed(0)}" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${ht.toFixed(1)}" role="img" aria-label="Attack area: ${hx.length} hexes">${L.map((p,i)=>`<polygon points="${pts(X[i],Y[i],R*.93)}" fill="${i?'#d42032':'#8a9199'}"/>`).join('')}</svg>`};
var stat=(w)=>`<div class="sb"><span>${I('tl')}<b>${w.s[0]}</b></span><span>${I('rng')}<b>${w.s[1]}</b></span><span>${I('fistb')}<b>${w.s[2]}</b></span></div>`;
var scn=c=>c.scn?`<p class="scn"><b>Scenario</b> ${esc(c.scn)} only</p>`:'';
var uid=0;
var rnd=s=>{var a=s*7919+13;return()=>{a=(a*16807+11)%2147483647;return a/2147483647}};
var isT=k=>/-T/.test(k);
var isTok=k=>CD[k].kind==='token';
// tokens (mines, remote weapons) are drawn like tactics cards, as a card type of their own in grey
for(const k in CD)if(isTok(k))CD[k].type='token';
var TOKEN=[24,'<path d="M12 2.4l8.3 4.8v9.6L12 21.6l-8.3-4.8V7.2z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="4.2" fill="currentColor"/>'];
var TY=k=>isTok(k)?'token':isT(k)?CD[k].type:'unit';
var side=k=>{var t=CD[k].tr||[];return t.includes('Zeon')?'zeon':t.includes('Earth Federation')?'fed':t.includes('Asticassia')?'ast':'oth'};
var wk=n=>/arm mega/i.test(n)?'arm':/saber|sword|blade|rod/i.test(n)?'blade':/hawk/i.test(n)?'axe':/claw|beak|knuckle|frame/i.test(n)?'claw':/bazooka|launcher/i.test(n)?'baz':/missile/i.test(n)?'mis':/machine|vulcan|handgun|spray/i.test(n)?'mg':/cannon|gun/i.test(n)?'can':'rifle';
var WP={
arm:'<path d="M4 16h78l22 8v36l-22 8H4z"/><path d="M100 20l24-10 88-4v12l-84 8-28 6zM102 32l34-6h92v12h-92l-34 2zM102 44l34-2 88 4v12l-90-4-32-2zM100 54l26 4 78 12-3 11-84-10-19-9z"/><path d="M206 3h18v18h-18zM222 23h16v18h-16zM218 43h16v18h-16z"/>',
rifle:'<path d="M6 30l34-5h20v-9h42v9h50v5h80v9h-80v6h-38l-7 25H88l5-25H60L40 53H6z"/><path d="M66 6h40v7H66z"/><path d="M204 26h12v17h-12z"/>',
baz:'<path d="M20 20h180v28H20z"/><path d="M198 14l38-6v52l-38-6zM22 14L4 8v52l18-6z"/><path d="M96 48h22l-6 26H92zM140 48h16v16h-16zM120 6h30v14h-30z"/>',
can:'<path d="M8 12h64l18 10v36L72 70H8z"/><path d="M88 18h112v14H88zM88 46h112v14H88z"/><path d="M196 13h34v24h-34zM196 41h34v24h-34z"/>',
mg:'<path d="M6 28h32l8-6h96v7h92v7h-92v8h-34l-6 24H86l5-24H46L34 56H6z"/><circle cx="124" cy="52" r="19"/><path d="M150 25h8v16h-8zM168 25h8v16h-8zM186 25h8v16h-8z"/>',
blade:'<path d="M6 34h48v13H6zM52 27h11v27H52z"/><path class="b" d="M65 33h142l28 8-28 7H65z"/>',
axe:'<path d="M6 44h166v10H6z"/><path d="M150 38l8-34c26 0 52 10 70 32-18 26-44 38-70 38z"/>',
claw:'<path d="M6 26h62l16 10v12L68 58H6z"/><path d="M80 32C120 2 180 2 232 22 180 18 136 26 90 42zM84 40c46-10 100-8 146 4-50 0-96 4-140 6zM82 50c40 0 80 10 120 24-50 0-90-6-122-16z"/>',
mis:'<path d="M20 8h140l36 10-36 10H20zM20 32h150l36 10-36 10H20zM20 56h140l36 10-36 10H20z"/><path d="M6 4h12v76H6z"/>'};
var svg=(W,H,s,l)=>`<svg class="art" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${l}">${s}</svg>`;
var burst=(x,y,r,n,f,R)=>{var p='';for(var i=0;i<n*2;i++){var a=Math.PI*i/n,q=i%2?r*(.42+R()*.14):r*(.78+R()*.3);p+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return `<path d="${p}Z" fill="${f}"/>`};
var rock=(x,y,r,f,R,lit)=>{var p=[];for(var i=0;i<9;i++){var a=i/9*6.283,q=r*(.72+R()*.36);p.push((x+q*Math.cos(a)).toFixed(0)+','+(y+q*.78*Math.sin(a)).toFixed(0))}return `<polygon points="${p.join(' ')}" fill="${f}"/>${lit?`<polygon points="${p.slice(4,8).join(' ')} ${x},${y}" fill="${lit}"/>`:''}`};
var COL=k=>{const ty=TY(k);return ty==='unit'?{zeon:{l:'#8fc487',m:'#5f8f5a',d:'#2f5230',bg:'#1d5637',b2:'#2f7a4d',ink:'#1f5f33'},fed:{l:'#f1f4f7',m:'#c3ccd5',d:'#7f8b98',bg:'#1c478c',b2:'#2f6cc4',ink:'#1c4d9c'},ast:{l:'#f29d93',m:'#d96a62',d:'#8a3630',bg:'#8f2f3c',b2:'#c24c55',ink:'#a52f3c'},oth:{l:'#f8ce66',m:'#e0a62c',d:'#8d6410',bg:'#33363f',b2:'#596072',ink:'#8a5a00'}}[side(k)]
 :{attack:{l:'#ff857c',m:'#d8343a',d:'#7d1218',bg:'#8f1019',b2:'#c8202b',ink:'#b0141e'},command:{l:'#9aa6ff',m:'#4a58c8',d:'#252d82',bg:'#1c2368',b2:'#3a47b4',ink:'#252d82'},response:{l:'#ffb765',m:'#f08a2c',d:'#94490a',bg:'#8f4300',b2:'#cf6b0c',ink:'#a34d00'},token:{l:'#cdd5dd',m:'#a7b0ba',d:'#5b6672',bg:'#39424d',b2:'#5d6976',ink:'#434d59'}}[ty]};
var stripes=(x,y,w,h,a,b)=>{const i='s'+(++uid);return `<pattern id="${i}" width="${h}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="${h}" height="${h}" fill="${a}"/><rect width="${h/2}" height="${h}" fill="${b}"/></pattern><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${i})"/>`};
var stl=w=>`<div class="stl"><span>${I('tl')}${w.s[0]}</span><span>${I('rng')}${w.s[1]}</span><span>${I('fistb')}${w.s[2]}</span></div>`;
// a hazard strip as a decal: rounded, outlined like the plate, and always a whole number of stripes, so both ends match
var decal=(x,y,w,h,a,b)=>{const i='s'+(++uid),n=Math.round(w/(h*.94)),p=w/n,k=h*.7,q=p/2;return `<clipPath id="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/></clipPath><g clip-path="url(#${i})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}"/>${Array.from({length:n+1},(_,j)=>{const m=x+j*p+(p-q-k)/2;return `<path d="M${(m+k).toFixed(1)} ${y}h${q.toFixed(1)}l${(-k).toFixed(1)} ${h}h${(-q).toFixed(1)}z" fill="${b}"/>`}).join('')}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="${b}" stroke-width="${Math.min(3.4,h*.12).toFixed(1)}"/>`};
var hv=c=>[['HP',c.hp],['VP',c.vp],['TL',c.tl]].filter(x=>x[1]!=null);
Object.assign(WP,{
turret:'<path d="M14 42h64l22-24h52l24 24v32H14z"/><path d="M150 20h72v14h-72zM150 44h72v14h-72z"/><path d="M216 16h20v22h-20zM216 40h20v22h-20z"/><path d="M30 52h26v12H30z"/>',
recoil:'<path d="M6 20h58l14 10v22l-14 10H6z"/><path d="M76 34h122v14H76z"/><path d="M108 27h32v28h-32z"/><path d="M192 27h42v28h-42z"/>',
pistol:'<path d="M62 42h36l-9 36H56zM104 42h30v12h-30z"/><path d="M40 16h136v28H40z"/><path d="M174 22h38v16h-38z"/><path d="M60 6h40v11H60z"/>',
magnum:'<path d="M110 50h28l-7 27h-27z"/><path d="M6 28l40-6h34l10-10h62v14h66v22h-66v8H46L36 70H6z"/><path d="M150 0h48v12h-48z"/><path d="M212 18h22v38h-22z"/>',
twinb:'<path d="M6 28h72v24H6z"/><path d="M68 6h134v26H68zM68 48h134v26H68z"/><path d="M198 1h36v36h-36zM198 43h36v36h-36z"/><path d="M92 32h14v16H92zM150 32h14v16h-14z"/>',
whip:'<path d="M4 32h46v16H4z"/>'+[0,1,2,3,4,5,6,7,8].map(i=>{const x=56+i*19,y=40+Math.sin(i*.85)*20;return `<path d="M${x} ${(y-9).toFixed(1)}l15-4 6 13-6 13-15-4z"/>`}).join('')+'<path d="M226 34l14 12-16 6z"/>',
knuckle:'<path d="M160 14l34 9-34 9zM168 31l46 9-46 9zM160 48l34 9-34 9z"/><path d="M18 8h122l34 32-34 32H18l14-32z"/><path d="M54 28h66l14 12-14 12H54z"/>',
tail:'<path d="M4 35h26v10H4zM34 31h26v18H34zM64 35h24v10H64zM92 31h26v18H92z"/><path d="M118 22l72-18 46 36-46 36-72-18 12-18z"/><path d="M150 40l40-14v28z"/>',
arq:'<path d="M4 34l44-8h60v-6h42v6h88v11h-88v9H82l-8 24H54l6-24-24-2L6 58z"/><path d="M70 5h52v13H70z"/><path d="M176 37h10v20h-10z"/>',
gren:'<path d="M12 12h98v56H12z"/><path d="M108 14h100v22H108zM108 44h100v22H108z"/><path d="M204 9h18v32h-18zM204 39h18v32h-18z"/><path d="M30 28h40v24H30z"/>',
fist:'<path d="M8 22h76l14 8v22l-14 8H8z"/><path d="M94 14h72v54H94z"/><path d="M162 10h36v15h-36zM162 27h44v14h-44zM162 43h36v14h-36zM120 60h40v14h-40z"/>',
head:'<path d="M96 28h98v24H96z"/><circle cx="66" cy="40" r="37"/><path d="M190 20h38v40h-38z"/><path d="M34 32h52v14H34z"/>',
one80:'<path d="M88 27h114v26H88z"/><path d="M8 12h64l22 12v32L72 68H8z"/><path d="M194 17h40v46h-40z"/>',
sword:'<path class="b" d="M62 26l128-12 46 26-46 26-128-12z"/><path d="M4 32h46v16H4zM46 12h16v56H46z"/>',
twing:'<path d="M20 34h140l-8 42h-26l4-22H94l-8 22H60l4-22H20z"/><path d="M30 8h140v18H30zM30 30h140v18H30z"/><path d="M166 4h20v24h-20zM166 28h20v24h-20z"/>',
chain:'<circle cx="112" cy="54" r="22"/><path d="M6 26h40l8-8h84v30H88l-8 26H60l6-26H6z"/><path d="M136 22h76v9h-76zM136 36h76v9h-76z"/><path d="M206 18h16v30h-16z"/>'});
Object.assign(WP,{
// EX03 and EX04
hsaber:'<path d="M4 33h46v14H4zM46 16h15v48H46z"/><path class="b" d="M61 25h136l37 15-37 15H61z"/><path d="M72 36h114v8H72z"/>',
tri:'<path d="M6 14h72l14 10v32l-14 10H6z"/><path d="M92 8h130v13H92zM92 33h130v14H92zM92 59h130v13H92z"/><path d="M106 4h14v72h-14zM166 4h12v72h-12z"/><path d="M218 5h16v19h-16zM218 30h16v20h-16zM218 56h16v19h-16z"/><path d="M22 30h34v20H22z"/>',
c175:'<path d="M6 14h46l12 9v34l-12 9H6z"/><path d="M64 23h50v34H64z"/><path d="M78 18h11v44H78z"/><path d="M114 28h98v24h-98z"/><path d="M152 24h10v32h-10z"/><path d="M208 22h26v36h-26z"/>',
mcann:'<path d="M34 32h40v16H34z"/><path d="M8 4h78l10 7v14l-10 7H8zM8 48h78l10 7v14l-10 7H8z"/><path d="M96 10h116v16H96zM96 54h116v16H96z"/><path d="M206 6h26v24h-26zM206 50h26v24h-26z"/><path d="M22 11h12v14H22zM42 11h12v14H42zM62 11h12v14H62zM22 55h12v14H22zM42 55h12v14H42zM62 55h12v14H62z"/>',
brifle:'<path d="M50 50h26l-8 28H44z"/><path d="M6 24h62v28H6z"/><path d="M62 15h72l14 9h62v28h-62l-14 9H62z"/><path d="M200 12h34v52h-34z"/><path d="M78 3h46v12H78z"/><path d="M78 30h52v16H78z"/>',
mmis:'<path d="M110 10h70l34 8-34 8h-70zM110 32h70l34 8-34 8h-70zM110 54h70l34 8-34 8h-70z"/><path d="M10 6h92l18 10v48l-18 10H10z"/><circle cx="36" cy="26" r="10"/><circle cx="68" cy="26" r="10"/><circle cx="36" cy="54" r="10"/><circle cx="68" cy="54" r="10"/><path d="M160 8h9v20h-9zM160 30h9v20h-9zM160 52h9v20h-9z"/>',
gat:'<path d="M6 18h84l10 8v28l-10 8H6z"/><circle cx="48" cy="54" r="21"/><path d="M100 14h14v52h-14z"/><path d="M114 19h102v10H114zM114 30h102v10H114zM114 41h102v10H114zM114 52h102v10H114z"/><path d="M152 14h12v52h-12z"/><path d="M212 12h22v56h-22z"/>',
bshield:'<path d="M140 14l92-10-46 30zM140 66l92 10-46-30z"/><path d="M6 40L44 8h102l48 32-48 32H44z"/><path d="M50 22h86l26 18-26 18H50L30 40z"/><path d="M84 31h36v18H84z"/>',
scythe:'<path d="M6 60h196v10H6z"/><path d="M34 56h14v18H34zM92 56h14v18H92z"/><path class="b" d="M214 54C206 20 150 2 70 6C128 16 168 32 184 56z"/><path d="M180 48h44v28h-44z"/>',
aknife:'<path d="M8 26h96v28H8z"/><path d="M24 33h60v14H24z"/><path d="M104 14h14v52h-14z"/><path class="b" d="M118 26h86l30 14-22 14h-10l-6-7-8 7-8-7-8 7h-54z"/>',
});
var wk0=wk;
wk=n=>/gouf heat saber/i.test(n)?'hsaber':/3-barrel/i.test(n)?'tri':/175mm/i.test(n)?'c175':/machine cannons/i.test(n)?'mcann':/^buster rifle/i.test(n)?'brifle':/micro missile/i.test(n)?'mmis':/gatling/i.test(n)?'gat':/buster shield/i.test(n)?'bshield':/scythe/i.test(n)?'scythe':/army knife/i.test(n)?'aknife':/main guns/i.test(n)?'turret':/mega particle gun/i.test(n)?'gren':/low-recoil/i.test(n)?'recoil':/spray/i.test(n)?'pistol':/magnum/i.test(n)?'magnum':/buster/i.test(n)?'twinb':/heat rod/i.test(n)?'whip':/knuckle/i.test(n)?'knuckle':/tail/i.test(n)?'tail':/arquebus/i.test(n)?'arq':/grenade/i.test(n)?'gren':/armored|beak/i.test(n)?(/beak/i.test(n)?'claw':'fist'):/head mega/i.test(n)?'head':/180mm/i.test(n)?'one80':/sword|burst/i.test(n)?'sword':/handguns/i.test(n)?'twing':/vulcan|120mm machine/i.test(n)?'chain':wk0(n);
var FAC={Zeon:['#1d5637','#2f7a4d'],'Londo Bell':['#0c4d59','#17798a'],'Earth Federation':['#1c478c','#2f6cc4'],Asticassia:['#8f2f3c','#c24c55'],Tekkadan:['#5c3b10','#93631d'],OZ:['#47206a','#7140a0'],Gjallarhorn:['#2a3650','#4a628e'],'G Team':['#33363f','#626b7e']};
var COL0=COL;
COL=k=>{const F={...COL0(k)};if(TY(k)==='unit'){const f=Object.keys(FAC).find(x=>(CD[k].tr||[]).includes(x));if(f)[F.bg,F.b2]=FAC[f]}return F};
var cel=(a,b)=>{const i='q'+(++uid);return [`<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/></linearGradient>`,`url(#${i})`]};
var KIT=0,gun=(n,x,y,w,r=0,o={})=>{if(KIT)o={...o,a:'#000003',b:'#000003',hot:'#000003'};const [d,f]=cel(o.a||'#f4f6f8',o.b||'#aeb8c3'),z=w/240,body=WP[wk(n)],t=`rotate(${r}) scale(${o.flip?-z:z} ${z}) translate(-120 -40)`;
 return d+`<g transform="translate(${x+w*.02} ${y+w*.026}) ${t}" fill="#0a0d14" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round">${body.replace('class="b"','')}</g><g transform="translate(${x} ${y}) ${t}" fill="${f}" stroke="#11151d" stroke-width="4.4" stroke-linejoin="round">${body.replace('class="b"',`fill="${o.hot||'#ff8fc4'}"`)}</g>`};
var blade=n=>/^(blade|axe|sword|whip|claw|tail|knuckle|fist)$/.test(wk(n));
var T0=(F)=>{const w=cel('#f4f6f8','#aeb8c3'),c=cel(F.l,F.m),d=cel('#566273','#333d4a'),defs=w[0]+c[0]+d[0];
 const x=(p,f='w',r=0)=>`<g transform="translate(5 6)" fill="#0a0d14" stroke="#0a0d14" stroke-width="5" stroke-linejoin="round">${p}</g><g fill="${{w:w[1],c:c[1],d:d[1]}[f]}" stroke="#11151d" stroke-width="5" stroke-linejoin="round">${p}</g>`;
 const at=(X,Y,S,s,R=0)=>`<g transform="translate(${X} ${Y}) rotate(${R}) scale(${S})">${s}</g>`,P1=d=>`<path d="${d}"/>`,hx=(X,Y,R)=>`<polygon points="${pts(X,Y,R)}"/>`;
 const boom=(X,Y,r,sd=5)=>{const R=rnd(sd);return burst(X+4,Y+5,r*1.06,11,'#0a0d14',R)+burst(X,Y,r,11,'#ffd84a',rnd(sd+1))+burst(X,Y,r*.6,9,'#fff',rnd(sd+2))};
 // an explosion with an outline: a part of its own, joined to the runner like any other
 const blast=(X,Y,r,sd=5)=>burst(X,Y,r,11,'#ffd84b" stroke="#11151d" stroke-width="5" stroke-linejoin="round',rnd(sd+1))+burst(X,Y,r*.55,9,'#fff',rnd(sd+2));
 const shield=x(P1('M0-100L82-70V10Q78 70 0 106Q-78 70-82 10V-70z'))+x(P1('M0-62L46-44V6Q42 44 0 66Q-42 44-46 6V-44z'),'c');
 const bolt=f=>x(P1('M22-104L-58 14H-8L-24 104L60-22H8z'),f||'c'),up=x(P1('M0-70L62-4H28V64H-28V-4H-62z'),'c');
 const mine=x(P1('M-9-62h18v124h-18zM-62-9h124v18h-124zM-50-37l13-13 87 87-13 13zM37-50l13 13-87 87-13-13z'),'d')+x('<circle r="44"/>')+x('<circle r="17"/>','c');
 // the engine sits behind the head and fills its notch
 const dart=x(P1('M-78-14h40v28h-40z'),'c')+x(P1('M-60-24L68-3Q73 0 68 3L-60 24L-46 0z'));
 const pod=x(P1('M-62-58h124l18 20v76l-18 20h-124l-18-20v-76z'))+x(P1('M-58-22h116v44h-116z'),'c')+x(P1('M-40-74h80v16h-80z'),'d');
 const rocks=(L)=>{const R=rnd(41);return L.map(([X,Y,r])=>rock(X+4,Y+5,r,'#0a0d14',rnd(r))+rock(X,Y,r,'#7c8794',rnd(r),'#b9c2cc')+rock(X,Y,r,'none" stroke="#11151d" stroke-width="5" stroke-linejoin="round',rnd(r))).join('')};
 return {defs,x,at,P1,hx,boom,blast,shield,bolt,up,mine,dart,pod,rocks}};
var PIC={
// a weapon and the explosion in front of it, two parts with a gap between them: angle, more or less gap, 1 to point left
gun:(t,F,a,r=-30,g=0,flip=0)=>{const q=r*Math.PI/180,d=(flip?-1:1)*(166+g);return t.blast(d*Math.cos(q),d*Math.sin(q),54)+gun(a,0,0,210,r,{flip})},
gun2:(t,F,a)=>gun(a,-10,-42,190,-10,{a:'#d3dae2',b:'#929daa'})+gun(a,6,40,220,-10),
three:(t,F,a)=>[[-14,-84,-2],[4,2,-8],[-10,88,-14]].map(([x,y,r])=>gun(a,x,y,196,-8)).join(''),
blade:(t,F,a)=>gun(a,0,0,250,-34),
aim:(t,F,a)=>t.x('<path fill-rule="evenodd" d="M0-98a98 98 0 1 0 .1 0zM0-74a74 74 0 1 1-.1 0z"/>')+t.x(t.P1('M-7-116h14v62h-14zM-7 54h14v62h-14zM-116-7h62v14h-62zM54-7h62v14h-62z'),'c')+t.x('<circle r="17"/>','c'),
aimgun:(t,F,a)=>t.at(48,-46,.6,PIC.aim(t,F))+gun(a,-6,74,214),
scopegun:(t,F,a)=>t.at(-30,-42,.6,t.x('<path fill-rule="evenodd" d="M-96-96H96V96H-96zM-68-68V68H68V-68z"/>')+t.x(t.P1('M-8-116H8v50H-8zM-8 66H8v50H-8zM-116-8h50V8h-50zM66-8h50V8H66z'),'c')+t.x(t.P1('M0-26L26 0 0 26-26 0z'),'c'))+gun(a,8,76,214),
bolt:t=>t.bolt(),bolts:t=>t.at(-46,12,.78,t.bolt('w'))+t.at(46,-8,.92,t.bolt()),
wrench:t=>t.at(0,0,1,t.x(t.P1('M-34-108v40l34 18 34-18v-40q44 22 34 68-8 28-38 40V72q0 30-30 30T-30 72V0q-30-12-38-40-10-46 34-68z')),38)+t.at(84,72,.5,t.x(t.P1('M-18-60h36v42h42v36h-42v42h-36v-42h-42v-36h42z'),'c')),
spanners:t=>{const w=t.x(t.P1('M-34-108v40l34 18 34-18v-40q44 22 34 68-8 28-38 40V72q0 30-30 30T-30 72V0q-30-12-38-40-10-46 34-68z'));return t.at(-56,0,.82,w)+t.at(56,0,.82,w,180)},
hook:t=>t.x(t.P1('M-10-124H10V-92H-10z'),'d')+t.x(t.P1('M-46-98H46L54-34 28-14H-28L-54-34z'),'c')+t.x('<circle cy="-56" r="15"/>')+t.x(t.P1('M-13-18H13V14Q58 26 58 68Q54 118 0 118Q-54 116-58 62L-70 58-46 30-22 60-34 62Q-30 90 0 92Q28 90 30 66Q28 42-13 38z')),
spikes:t=>[[0,0],[-68,-46],[68,46]].map(([x,r])=>t.at(x*.86,x?6:-22,1,t.x(t.P1('M-24-34L0-98 24-34z')),r)).join('')+t.x(t.P1('M-92 62V20Q-88-62 0-62Q88-62 92 20V62z'),'c')+t.x(t.P1('M-104 56H104V88H-104z')),
crystals:t=>{const c=(f)=>t.x(t.P1('M0-112L26-74V84H-26V-74z'),f)+t.x(t.P1('M0-112L26-74V84H4V-62z'),f==='c'?'d':'w');return t.at(-50,20,.74,c('w'),-34)+t.at(50,20,.74,c('w'),34)+t.at(0,-4,1,c('c'))+t.x(t.P1('M-66 70L-34 50H34L66 70 46 104H-46z'),'d')},
magnet:t=>t.at(-22,0,1,t.x(t.P1('M34-88H-8A88 88 0 0 0-8 88H34V42H-8A42 42 0 0 1-8-42H34z'),'c')+t.x(t.P1('M34-88H70V-42H34zM34 42H70V88H34z')))+t.x(t.P1('M72-24h12v-10h28v10h12v58h-52z'))+t.x(t.P1('M72 2h52v16h-52z'),'c'),
tower:t=>t.x(t.P1('M-38-8H-16L-34 98H-60zM38-8H16L34 98H60z'),'d')+t.x(t.P1('M-40 34H40V50H-40z'),'d')+t.x(t.P1('M-62-62H62L46-6H-46z'))+t.x(t.P1('M-34-48H34L28-24H-28z'),'d')+t.x(t.P1('M-74-60L0-114 74-60z'),'c')+t.x(t.P1('M-78 90H78V110H-78z')),
rex:t=>{const m=d=>`<g fill="#000003" stroke="#11151d" stroke-width="5" stroke-linejoin="round">${d}</g>`;return m(t.P1('M-48 4Q-104-30-84-104Q-64-50-16-22z')+t.P1('M-20-18Q-38-72-2-122Q14-66 22-18z')+t.P1('M20-20Q66-50 74-108Q104-36 50 6z')+t.P1('M40 40Q96 40 108-14Q124 66 36 68z')+t.P1('M-24 62H24V96H-24z')+t.P1('M-40 90H40V118H-40z')+t.P1('M-52-2L-26-26H28L54 0 44 50 26 68H-26L-46 48z')+t.P1('M-26 6H28L22 40H-20z'))},
colony:t=>[[-1,'w'],[1,'w']].map(([q])=>t.x(t.P1(`M44 ${q*40}L-104 ${q*104}-122 ${q*74} 22 ${q*30}z`))).join('')+t.x(t.P1('M-96-38H70V38H-96z'))+t.x(t.P1('M-96-13H70V13H-96z'),'c')+t.x(t.P1('M-46-38h12v76h-12zM10-38h12v76h-12z'),'d')+t.x(t.P1('M66-46Q104-40 104 0Q104 40 66 46z'),'d')+t.x(t.P1('M100-13H126V13H100z'))+t.x(t.P1('M-110-46H-92V46H-110z'),'d'),
// tokens: a charge canister, a mine with horns, a shield stave, a crow-like drone and a drone with a saber
charge:t=>t.x(t.P1('M-34-118H34V-84H22V-100H-22V-84H-34z'),'d')+t.x(t.P1('M-58-84H58V96H-58z'))+t.x(t.P1('M-70-90H70V-62H-70zM-70 78H70V106H-70z'),'d')+t.x(t.P1('M-58-44H58V60H-58z'),'c')+t.x('<circle cy="8" r="42"/>')+[0,120,240].map(r=>t.at(0,8,1,`<path d="M-15-34A37 37 0 0 1 15-34L5-10H-5z" fill="#16202e"/>`,r)).join('')+t.at(0,8,1,'<circle r="7" fill="#16202e"/>'),
seamine:t=>[0,60,120,180,240,300].map(r=>t.at(0,0,1,t.x(t.P1('M-13-112H13V-60H-13z'),'d')+t.x(t.P1('M-20-122H20V-104H-20z'),'c'),r)).join('')+t.x('<circle r="76"/>')+t.x(t.P1('M-75-15H75V15H-75z'),'d')+t.x('<circle r="32"/>','c')+t.x('<circle r="13"/>'),
stave:t=>{const s=t.x(t.P1('M-8-116L22-92 28 34 12 112-12 112-28 34-26-70z'))+t.x(t.P1('M-10-66L11-58 14 24 0 44-14 24z'),'c')+t.x(t.P1('M-20 66H20L12 96H-12z'),'d');return t.at(-78,8,.92,s)+t.at(78,8,.92,s)+t.at(0,-4,1.04,s)},
corax:t=>[1,-1].map(q=>t.x(t.P1(`M${q*14}-34L${q*62}-72 ${q*122}-58V-30L${q*100}-16 ${q*104} 16 ${q*74} 4 ${q*70} 42 ${q*40} 24 ${q*16} 34z`),'c')).join('')+t.x(t.P1('M-20 20L-36 90-15 76-7 104H7L15 76 36 90 20 20z'),'d')+t.x(t.P1('M-5-120H5L20-66 28-20 18 40H-18L-28-20-20-66z'))+t.x(t.P1('M-14-52L0-62 14-52 10-24H-10z'),'d'),
isvara:t=>gun('Beam Saber',0,-58,226,0)+t.x(t.P1('M-24-52H24V-10H-24z'),'d')+[1,-1].map(q=>t.x(t.P1(`M${q*22}-6L${q*92}-18 ${q*112} 20 ${q*74} 74 ${q*66} 34 ${q*24} 36z`),'c')).join('')+t.x(t.P1('M-40-20H40L48 30 22 88H-22L-48 30z'))+t.x('<circle cy="22" r="19"/>','c')+t.x(t.P1('M-14 84H14L8 116H-8z'),'d'),
chain:t=>{const l=(x,y,r)=>t.at(x,y,1,t.x('<path fill-rule="evenodd" d="M-26-9Q-26-18-17-18H17Q26-18 26-9V9Q26 18 17 18H-17Q-26 18-26 9zM-14-6V6H14V-6z"/>'),r);return l(-10,-18,48)+l(16,-52,56)+t.x('<circle cx="-40" cy="44" r="60"/>','d')+t.x('<circle cx="-58" cy="24" r="13"/>')+t.at(56,-78,1,t.x('<path fill-rule="evenodd" d="M-40 0a40 40 0 1 0 80 0a40 40 0 1 0-80 0zM-20 0a20 20 0 1 1 40 0a20 20 0 1 1-40 0z"/>','c'))},
hull:t=>t.at(0,-24,1,t.x(t.hx(0,0,84))+t.x(t.P1('M8-73L-12-30 14-14-16 22 6 34-4 73 34 24 10 14 36-20 12-34 26-73z'),'d'))+[74,104].map(y=>t.x(t.P1(`M-52 ${y-10}L0 ${y+10} 52 ${y-10}V${y+6}L0 ${y+26}-52 ${y+6}z`),'c')).join(''),
march:t=>[-66,0,66].map((x,i)=>t.x(t.P1(`M${x-44}-76h38l48 76-48 76h-38l46-76z`),i===2?'c':'w')).join(''),
step:t=>t.x(t.P1('M-122-58h66v18h-66zM-122-10h66v18h-66zM-122 38h66v18h-66z'),'d')+t.x(t.P1('M-34-84h50l66 84-66 84h-50l58-84z'),'c'),
jet:t=>t.at(-4,0,1,`${t.x(t.P1('M-62 40Q-70 92 0 128Q70 92 62 40z'),'c')}<path d="M-30 44Q-32 78 0 98Q32 78 30 44z" fill="#fff4c9"/>`+t.x(t.P1('M-36-104h72v44h-72z'),'d')+t.x(t.P1('M-42-62h84l28 104h-140z')),52),
crack:t=>t.at(-12,0,1,t.x(t.P1('M-16-96L-88-72V6Q-84 60-20 92L-34 40-2 12-30-22 0-54z')))+t.at(12,0,1,t.x(t.P1('M22-100L92-72V6Q88 66 16 100L2 46 34 16 6-20 38-52z'))),
crack2:t=>t.at(0,-10,1,t.x(t.P1('M0-100L82-70V-44L42-14 18-32-8 8-36-6-82 14V-70z')))+t.at(0,12,1,t.x(t.P1('M82-22V10Q78 70 0 106Q-78 70-81 30L-36 12-6 28 20-10 42 6z'),'c')),
pin:t=>t.x(t.hx(0,62,66),'d')+t.x(t.P1('M-26-108h52v88h32L0 62-58-20h32z'),'c'),
mines:t=>t.at(-60,-34,.72,t.mine)+t.at(66,-46,.6,t.mine)+t.at(14,48,.9,t.mine),
ring:t=>[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i+Math.PI/6;return t.x(t.hx(70*Math.cos(a),70*Math.sin(a),37),'c')}).join('')+t.x(t.hx(0,0,37)),
ringboom:t=>PIC.ring(t)+t.at(0,0,.56,t.blast(0,0,60)),
flag:t=>t.x(t.hx(0,78,58),'d')+t.x(t.P1('M-42-108h14v190h-14z'))+t.x(t.P1('M-28-104H84L56-66l28 38H-28z'),'c'),
flaghex:t=>[[-62,46],[62,46],[0,82]].map(p=>t.x(t.hx(p[0],p[1],38),'d')).join('')+t.at(4,-20,.86,t.x(t.P1('M-42-108h14v170h-14z'))+t.x(t.P1('M-28-104H84L56-66l28 38H-28z'),'c')),
clash:t=>gun('Beam Saber',0,4,236,-45)+gun('Beam Saber',0,4,236,45,{flip:1})+t.blast(0,4,58,3),
cross:(t,F,a)=>gun(a,0,4,230,-40)+gun(a,0,4,230,40,{flip:1}),
pod:t=>t.at(0,30,.92,t.pod)+t.at(0,-66,.5,t.up),
podpush:t=>t.at(24,14,.86,t.pod)+t.at(-112,14,.5,t.up,90),
pods:t=>[[0,-58],[-62,50],[62,50]].map(([x,y])=>t.at(x,y,.56,t.pod)).join(''),
drop:t=>t.x(t.P1('M0-108Q64-92 64-10V44H-64V-10Q-64-92 0-108z'))+t.x(t.P1('M-64 6h128v22H-64z'),'c')+t.x(t.P1('M-52 50h30l-10 50h-30zM22 50h30l10 50H32z'),'d'),
drop2:t=>t.at(-64,-6,.8,PIC.drop(t))+t.at(64,10,.8,PIC.drop(t)),
darts:t=>t.at(-34,-62,.92,t.dart,-10)+t.at(42,0,.92,t.dart,-10)+t.at(-34,62,.92,t.dart,-10),
dartsup:t=>[[-72,22],[0,-14],[72,22]].map(([x,y])=>t.at(x,y,1.1,t.dart,-90)).join(''),
// two darts at a hex, two darts at a target between them, and the same two with an explosion
darthex:t=>t.x(t.hx(66,0,62),'d')+t.x(t.hx(66,0,38),'c')+t.x(t.hx(66,0,14))+t.at(-62,-52,.8,t.dart,20)+t.at(-62,52,.8,t.dart,-20),
dartaim:t=>t.x('<circle r="58"/>')+t.x('<circle r="37"/>','c')+t.x('<circle r="15"/>')+t.at(-124,0,.72,t.dart)+t.at(124,0,.72,t.dart,180),
dartblast:t=>t.blast(66,0,70)+t.at(-62,-52,.8,t.dart,20)+t.at(-62,52,.8,t.dart,-20),
dartblast2:t=>t.blast(0,0,72,9)+t.at(-132,0,.72,t.dart)+t.at(132,0,.72,t.dart,180),
dartshield:t=>t.at(0,0,.8,t.shield)+[-1,1].map(i=>t.at(i*100,4,.84,t.dart,-90)).join(''),
shield:t=>t.shield,shieldhit:t=>t.shield+t.boom(58,-50,58),
shields:t=>[[-92,10],[0,-10],[92,10]].map(([x,y])=>t.at(x,y,.48,t.shield)).join(''),
// a shield with an arrow in its middle; a shield between two arrows; a shield with the response arrows on it
shieldarrow:t=>t.shield+t.at(0,-2,.52,t.x(t.P1('M0-70L62-4H28V64H-28V-4H-62z'))),
shieldarrows:t=>t.at(0,0,.84,t.shield)+[-1,1].map(i=>t.at(i*122,4,.64,t.up)).join(''),
shieldquick:t=>t.shield+[-20,14].map(X=>t.at(X,-2,.5,t.x(t.P1('M-24-44H4L34 0 4 44H-24L6 0z')))).join(''),
fort:t=>t.x(t.P1('M-88-98h36v24h34v-24h36v24h34v-24h36V8Q84 72 0 110Q-84 72-88 8z'))+t.x(t.P1('M-88-44H88V-22H-88z'),'c')+t.x(t.P1('M-28 62V22Q-28-4 0-4Q28-4 28 22V62L0 78z'),'d'),
shieldgun:(t,F,a)=>t.at(0,-42,.66,t.shield)+gun(a,0,74,210),
shieldsword:t=>t.at(-46,0,.86,t.shield)+gun('Beam Saber',76,0,216,-90),
up:t=>t.x('<rect x="-86" y="-86" width="172" height="172" rx="22"/>')+t.up,
ups:t=>[[-88,22],[0,-16],[88,22]].map(([x,y])=>t.at(x,y,.58,t.up)).join(''),
upx:t=>t.at(0,0,1,t.x('<rect x="-86" y="-86" width="172" height="172" rx="22"/>'))+t.at(0,0,.9,t.x(t.P1('M-74-50L-50-74 0-24 50-74 74-50 24 0 74 50 50 74 0 24-50 74-74 50-24 0z'),'c')),
dice:t=>t.at(0,0,1,t.x(t.P1('M0-108L92-24V34L0 108-92 34V-24z'))+t.x(t.P1('M0-108L52 30 0 60-52 30z'),'c')+`<path d="M52 30L92 34M-52 30L-92 34M0 60V108M52 30L92-24M-52 30L-92-24" stroke="#11151d" stroke-width="5"/>`),
waves:(t,F)=>[112,62].map(r=>`<path d="M${-r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 0 ${-r*.95} ${r*.75}M${r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 1 ${r*.95} ${r*.75}" fill="none" stroke="#11151d" stroke-width="25" stroke-linecap="round"/><path d="M${-r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 0 ${-r*.95} ${r*.75}M${r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 1 ${r*.95} ${r*.75}" fill="none" stroke="${r>70?'#f4f6f8':F.l}" stroke-width="15" stroke-linecap="round"/>`).join('')+t.x('<circle r="25"/>','c'),
talk:(t,F)=>t.x(t.P1('M-96-76H96V38H4L-40 88V38h-56z'))+[-46,0,46].map(x=>t.x(`<circle cx="${x}" cy="-18" r="14"/>`,'c')).join(''),
push:t=>t.x(t.P1('M34-82h72V82H34z'),'d')+t.x(t.P1('M-108-32h70v-46L36 0-38 78V32h-70z'),'c')+t.boom(36,0,34,7),
debris:(t,F,a)=>t.rocks([[-66,-66,44],[70,74,46]])+gun(a,0,2,216,-14),
ambush:(t,F,a)=>gun(a,0,-44,214,-8)+t.rocks([[-66,62,56],[66,66,50]]),
clock:t=>t.x('<circle r="100"/>')+t.x('<circle r="72"/>','d')+t.x(t.P1('M-8-62h16v62l40 26-9 13L-8 8z'),'c')+t.x(t.P1('M-18-122h36v22h-36z')),
star:t=>t.x(t.P1('M0-108l31 66 72 9-53 50 14 71L0 53l-64 35 14-71-53-50 72-9z'),'c')+t.x('<circle r="22"/>'),
stars:t=>[[0,-56],[-68,50],[68,50]].map(([x,y])=>t.at(x,y,.52,PIC.star(t))).join(''),
fist:t=>t.at(0,0,1.05,gun('Armored Frame',0,0,216,-20)),
fistboom:t=>t.blast(146,-58,58)+gun('Armored Frame',-14,10,190,-20),
rubble:t=>t.boom(-4,-14,96,12)+t.rocks([[-66,60,38],[10,76,44],[78,54,32]]),
// EX03: a pilot's helmet, a cannon over two shells, a picture with a ribbon between two candles, two gears, a battery, a sword over a crown
helmet:t=>t.x(t.P1('M-70 66H70L84 108H-84z'),'d')+t.x(t.P1('M-96 10Q-96-108 0-108Q96-108 96 10Q96 62 66 80H-66Q-96 62-96 10z'))+t.x(t.P1('M-20-120H20L26-44H-26z'),'c')+t.x(t.P1('M-72-34Q0-60 72-34L66 30Q0 50-66 30z'),'d')+t.x(t.P1('M-30 48H30L22 88H-22z'),'c')+'<path d="M-52-18L-22-26-34 22-54 18z" fill="#eef1f4"/><path d="M-12 60V78M0 60V78M12 60V78" stroke="#16202e" stroke-width="4"/>',
cannonshells:(t,F,a)=>gun(a,0,-52,262,0)+[-66,66].map(x=>t.at(x,56,1,t.x(t.P1('M-46-20H14Q44-16 58 0Q44 16 14 20H-46z'))+t.x(t.P1('M-52-24H-34V24H-52z'),'d')+t.x(t.P1('M-8-20H8V20H-8z'),'c'))).join(''),
memorial:t=>t.x(t.P1('M-66-106H66V96H-66z'),'d')+t.x(t.P1('M-50-90H50V80H-50z'))+t.x(t.P1('M-42 80Q-42 24 0 24Q42 24 42 80z'),'c')+t.x('<circle cy="-14" r="30"/>','c')+t.x(t.P1('M18-116H44L76-74V-44z'),'d')+[-1,1].map(q=>t.at(q*122,0,1,t.x(t.P1('M0-84Q22-52 0-34Q-22-52 0-84z'),'c')+t.x(t.P1('M-15-34H15V70H-15z'))+t.x(t.P1('M-30 66H30V94H-30z'),'d'))).join(''),
gears:t=>{const g=(r,n,f)=>{let p='';for(let i=0;i<n;i++)for(const [o,q] of [[-.3,.8],[-.19,1],[.19,1],[.3,.8]]){const a=Math.PI*2*(i+o)/n;p+=(p?'L':'M')+(r*q*Math.cos(a)).toFixed(1)+' '+(r*q*Math.sin(a)).toFixed(1)}return t.x(t.P1(p+'z'),f)+t.x(`<circle r="${r*.5}"/>`,f==='c'?'w':'c')+t.x(`<circle r="${r*.2}"/>`,'d')};return t.at(-58,20,1,g(88,10,'w'))+t.at(90,-54,1,g(56,8,'c'))},
battery:t=>t.x(t.P1('M98-26H124V26H98z'),'d')+t.x(t.P1('M-118-62H100V62H-118z'))+t.x(t.P1('M-102-46H-66V46H-102zM48-46H84V46H48z'),'c')+t.x(t.P1('M-52-46H34V46H-52z'),'d')+t.x(t.P1('M4-40L-36 8H-12L-22 40 18-10H-6z'))+t.x(t.P1('M-124-70H-106V70H-124z'),'d'),
crown:t=>t.at(0,-64,1,gun('Gouf Heat Saber',0,0,216,0))+t.at(0,52,1,t.x(t.P1('M-92 40L-104-38-54 0 0-58 54 0 104-38 92 40z'),'c')+t.x('<circle cx="-104" cy="-40" r="11"/><circle cx="104" cy="-40" r="11"/>')+t.x(t.P1('M-94 34H94V62H-94z'))+t.x(t.P1('M0 36L13 48 0 60-13 48z'),'c')),
parachute:t=>[-1,1].map(q=>t.x(t.P1(`M${q*112}-22L${q*36} 42 ${q*28} 42 ${q*102}-26z`),'d')+t.x(t.P1(`M${q*57}-24L${q*18} 42 ${q*10} 42 ${q*49}-24z`),'d')).join('')+t.x(t.P1('M-116-16Q-116-118 0-118Q116-118 116-16Q86-36 56-16Q28-36 0-16Q-28-36-56-16Q-86-36-116-16z'))+t.x(t.P1('M-56-16Q-54-90 0-118Q54-90 56-16Q28-36 0-16Q-28-36-56-16z'),'c')+t.x(t.P1('M-48 36H48V112H-48z'),'d')+[0,24].map(y=>t.x(t.P1(`M-26 ${y+46}L0 ${y+62} 26 ${y+46}V${y+60}L0 ${y+76}-26 ${y+60}z`))).join(''),
boot:t=>t.x(t.P1('M-58-20H22L30 26H-62z'),'d')+t.x(t.P1('M-70 16H26Q92 26 128 66V86H-82V34z'),'c')+t.x(t.P1('M74 33Q108 46 128 66V86H92z'))+t.x(t.P1('M-90 82H134V108H-90z'),'d')+t.x(t.P1('M-50-120H14L34-60 42 2H-72L-66-60z'))+t.x(t.P1('M-4-120H14L34-60 42 2H8L6-60z'),'c')+t.x(t.P1('M-52-52H-14V-38H-52zM-54-26H-14V-12H-54z'),'d')+t.x('<circle cx="-40" cy="48" r="17"/>')+t.x('<circle cx="-40" cy="48" r="6"/>','d')+t.x(t.P1('M0 44H56V54H0zM0 64H62V74H0z'),'d'),
throne:t=>t.x(t.P1('M-58 20V-70L-40-92-20-88 0-122 20-88 40-92 58-70V20z'),'c')+t.x(t.P1('M-40 20V-62L-24-76 0-84 24-76 40-62V20z'),'d')+t.x(t.P1('M0-66L13-46 0-26-13-46z'),'c')+[-1,1].map(q=>t.x('<circle cx="'+q*58+'" cy="-76" r="10"/>')).join('')+t.x(t.P1('M-52 8H52V34H-52z'))+t.x(t.P1('M-46 34H46V84H-46z'),'d')+[-1,1].map(q=>t.x(t.P1(`M${q*44}-8H${q*80}V8H${q*72}V84H${q*48}V8H${q*44}z`),'c')).join('')+t.x(t.P1('M-92 82H92V98H-92z'))+t.x(t.P1('M-112 98H112V116H-112z'),'d'),
// EX04: a satellite over a hex, a knife in two turning arrows, a rocket, a meteor, a round shield, a detonator, binoculars, a jet
satellite:t=>t.at(0,-52,1,t.x(t.P1('M-58-9H58V9H-58z'),'d')+[-1,1].map(q=>t.x(t.P1(`M${q*50}-30H${q*126}V30H${q*50}z`),'c')+t.x(t.P1(`M${q*72}-30h6v60h-6zM${q*98}-30h6v60h-6z`),'d')).join('')+t.x(t.P1('M-30-40H30V36H-30z'))+t.x(t.P1('M-20 36H20L32 62H-32z'),'d')+t.x('<circle cy="-4" r="15"/>','c'))+t.at(0,84,1,t.x(t.P1('M-62 0L-32-30H32L62 0 32 30H-32z'),'c')+t.x(t.P1('M-28 0L-14-14H14L28 0 14 14H-14z'))),
spiral:(t,F,a)=>{const p=(x,y,d)=>(x*Math.cos(d*Math.PI/180)).toFixed(1)+' '+(y*Math.sin(d*Math.PI/180)).toFixed(1),o=[],i=[];for(let d=196;d<=296;d+=5){o.push(p(150,104,d));i.unshift(p(122,76,d))}const arc=t.x(t.P1('M'+o.join('L')+'L'+p(166,122,296)+'L'+p(136,92,322)+'L'+p(106,58,296)+'L'+i.join('L')+'z'),'c');return arc+t.at(0,0,1,arc,180)+gun(a,0,0,212,0)},
rocket:t=>t.x(t.P1('M-28 78H28L16 120 0 104-16 120z'),'c')+t.x(t.P1('M-34 20L-80 62V96L-34 78zM34 20L80 62V96L34 78z'),'c')+t.x(t.P1('M0-126Q44-84 44-20V78H-44V-20Q-44-84 0-126z'))+t.x(t.P1('M0-126Q28-99 38-62H-38Q-28-99 0-126z'),'c')+t.x('<circle cy="-22" r="21"/>','d')+t.x('<circle cy="-22" r="12"/>')+t.x(t.P1('M-44 36H44V50H-44z'),'d'),
meteor:t=>t.x(t.P1('M112-118L62-16 118-44 52 38-14 82-78 8-18-52 46-92 22-40z'),'c')+t.x(t.P1('M78-70L40 0 20 40-50 0-16-26 32-60 14-20z'))+t.x(t.P1('M-96 20L-62-22-10-20 26 16 22 72-18 104-72 98-102 62z'),'d')+t.x('<circle cx="-52" cy="28" r="15"/><circle cx="-12" cy="62" r="18"/><circle cx="-60" cy="70" r="9"/>'),
buckler:t=>t.x('<circle r="108"/>')+t.x('<circle r="82"/>','d')+[0,60,120,180,240,300].map(r=>t.at(0,0,1,t.x('<circle cy="-95" r="6"/>','d'),r)).join('')+t.x(t.P1('M0-70L17-24 66-22 28 9 41 57 0 30-41 57-28 9-66-22-17-24z'),'c')+t.x('<circle r="15"/>'),
detonator:t=>t.x(t.P1('M-10-64H10V10H-10z'),'d')+t.x(t.P1('M-72-94H72V-62H-72z'),'c')+t.x(t.P1('M-26-6H26V16H-26z'),'d')+t.x(t.P1('M-82 12H82V96H-82z'))+t.x(t.P1('M-92 84H92V108H-92z'),'d')+t.x(t.P1('M-62 28H-20V68H-62z'),'c')+t.x('<circle cx="34" cy="48" r="22"/>','c')+t.x('<circle cx="34" cy="48" r="8"/>'),
binoculars:t=>t.x(t.P1('M-24-50H24V30H-24z'),'d')+[-1,1].map(q=>t.x(t.P1(`M${q*20}-94H${q*72}V-64H${q*20}z`),'d')+t.x(t.P1(`M${q*18}-66H${q*74}L${q*112} 48H${q*18}z`))+t.x(t.P1(`M${q*14} 44H${q*116}V94H${q*14}z`),'c')+t.x(t.P1(`M${q*26}-36H${q*76}L${q*82}-18H${q*26}z`),'d')).join('')+t.x('<circle cy="-10" r="15"/>'),
fighter:t=>t.x(t.P1('M-16 66H-44L-58 104H-16zM16 66H44L58 104H16z'),'d')+t.x(t.P1('M-18-18L-124 52V78L-18 56zM18-18L124 52V78L18 56z'),'c')+t.x(t.P1('M-62 14h10v56h-10zM52 14h10v56h-10z'),'d')+t.x(t.P1('M0-126L16-78 26-10V84H-26V-10L-16-78z'))+t.x(t.P1('M0-62Q15-40 11-10H-11Q-15-40 0-62z'),'d')+t.x(t.P1('M-18 84H18L12 116H-12z'),'c'),
over:t=>t.blast(0,0,116,21)+t.at(0,0,.72,t.bolt())};
var ART4={'EX03-T01':'helmet','EX03-T02':['cannonshells','175mm Cannon'],'EX03-T03':'parachute','EX03-T04':'memorial','EX03-T05':'throne','EX03-T06':'gears','EX03-T07':'battery','EX03-T08':'crown','EX03-T09':'boot','EX04-T01':'satellite','EX04-T02':['blade','Beam Scythe'],'EX04-T03':['spiral','Army Knife'],'EX04-T04':'rocket','EX04-T05':'meteor','EX04-T06':'buckler','EX04-T07':'detonator','EX04-T08':'binoculars','EX04-T09':'fighter',
'DX01-A01':'charge','DX01-U10A':'seamine','EX02-U01A':'stave','EX02-U02A':'corax','EX02-U03A':'isvara','DX01-T01':['gun','Beam Rifle',-40],'DX01-T02':'step','DX01-T03':['flaghex'],'DX01-T04':['shieldgun','Beam Spray Gun'],'DX01-T05':'drop','DX01-T06':'march','DX01-T07':'pin','DX01-T08':['three','Low-Recoil Cannon'],'DX01-T09':'pod','DX01-T10':['gun2','Beam Rifle'],'DX01-T11':'shieldarrow','DX01-T12':'shields','DX01-T13':'flag','DX01-T14':'wrench','DX01-T15':'shield','DX01-T16':'dice','DX01-T17':['three','Bazooka'],'DX01-T18':'ringboom','DX01-T19':'mines','DX01-T20':'drop2','DX01-T21':'aim','DX01-T22':'podpush','DX01-T23':['debris','Bazooka'],'DX01-T24':'ring','DX01-T25':'colony','DX01-T26':['ambush','120mm Machine Gun'],'DX01-T27':'fort','DX01-T28':'bolt','DX01-T29':'spikes','DX01-T30':'fist','DX01-T31':['gun','Hyper Bazooka',-24,18],'DX01-T32':'pods','DX01-T33':'stars','DX01-T34':['gun','Arm Mega Particle Cannon',-46,6],'DX01-T35':['gun','Main Guns',20,16],'DX01-T36':'tower',
'EX02-T01':'darts','EX02-T02':'clock','EX02-T03':'dartblast','EX02-T04':'upx','EX02-T05':'dartblast2','EX02-T06':'waves','EX02-T07':'dartshield','EX02-T08':'dartsup','EX02-T09':'shieldsword','EX01-T01':'crystals','EX01-T02':'pod','EX01-T03':'magnet','EX01-T04':'jet','EX01-T05':'up','EX01-T06':'hook','EX01-T07':'ups','EX01-T08':'dice','EX01-T09':'shield',
'PA01-T01':['scopegun','Beam Rifle'],'PA01-T02':['gun','Low-Recoil Cannon',-14],'PA01-T03':['gun','Quadruple Bop Missile',-52,-22],'PA01-T04':['aimgun','Beam Rifle'],'PA01-T05':'talk','PA01-T06':'upx','PA01-T07':'star','PA01-T08':'clash','PA01-T09':'waves',
'ST01-T01':['gun','Beam Rifle',34],'ST01-T02':'over','ST01-T03':'rex','ST01-T04':'crack','ST01-T05':'spanners','ST01-T06':'star','ST01-T07':'jet','ST01-T08':'crack2','ST01-T09':'shieldquick','ST01-T10':['cross','Heat Hawk'],'ST01-T11':['blade','Beam Sword'],'ST01-T12':['gun','110mm Rifle',16,0,1],'ST01-T13':'shieldarrows','ST01-T14':'step','ST01-T15':'up','ST01-T16':'fistboom','ST01-T17':'upx','ST01-T18':['gun2','Beam Rifle']};
// where the parts of a card's picture join the runner: one entry a part, in the order they are drawn. Letters = one join
// from each of those sides (t b l r); a number = that many joins, wherever they fit best. link: pairs of parts joined to each other by a short piece of runner (flat: 1 = straight across)
var two=n=>Array(n).fill(2),WAVE={parts:[2,2,0,0,2],link:[[0,2],[2,4],[4,3],[3,1]],flat:1},STEP={parts:['l','l','l',2],link:[[0,3],[1,3],[2,3]],flat:1},JOIN={'DX01-T01':two(2),'DX01-T31':two(2),'DX01-T34':two(2),'DX01-T35':two(2),'PA01-T02':two(2),'PA01-T03':two(2),'ST01-T01':two(2),'ST01-T12':two(2),'ST01-T16':two(2),'DX01-T08':two(3),'DX01-T10':two(2),'DX01-T14':two(2),'DX01-T17':two(3),'DX01-T19':two(3),'DX01-T20':two(2),'DX01-T22':two(2),'EX01-T03':two(2),'EX02-T06':WAVE,'PA01-T09':WAVE,'EX02-T03':two(3),'EX02-T05':['tb',2,2],'DX01-T02':STEP,'ST01-T14':STEP,'ST01-T06':['tlr'],'ST01-T18':two(2),'EX02-U02A':['tblr'],'EX02-U01A':['tb','tb','tb'],'DX01-T32':['lr','lb','rb'],'DX01-T06':['tb','tb','tb'],'DX01-T12':two(3),'DX01-T04':two(2),'DX01-T23':two(3),'DX01-T26':['tl','bl','rb'],'DX01-T33':['lr','lb','rb'],
'EX02-T01':['lt','lr','lb'],'EX02-T08':['tb','tb','tb'],'EX02-T07':two(3),'EX02-T09':two(2),'EX01-T07':['lb','tb','rb'],'PA01-T01':two(2),'PA01-T04':two(2),'ST01-T05':two(2),'ST01-T13':['tb','lb','rb'],
'EX03-T02':{parts:two(3),z:.86},'EX03-T01':{parts:['lr'],z:.88},'EX03-T04':{parts:['tb','lb','rb'],z:.78},'EX03-T05':{parts:['lr'],z:.84,y:.72},'EX03-T07':{parts:['lr'],z:.86},'EX03-T06':{parts:two(2),z:.86},'EX03-T08':{parts:two(2),z:.86},'EX04-T01':{parts:two(2),z:.84},'EX04-T02':{parts:['tbr'],z:.85},'EX04-T03':{parts:['tt','bb','lr'],z:.88},'EX03-T03':{parts:['lr'],z:.88,y:.3},'EX03-T09':{parts:['lr'],z:.86,y:.8},'EX04-T04':{parts:['lr'],z:.88,y:.88},'EX04-T05':{parts:['lb'],z:.86},'EX04-T06':{parts:['lr'],z:.8},'EX04-T07':{parts:['lr'],z:.86,y:.72},'EX04-T08':{parts:['lr'],z:.84,y:.86},'EX04-T09':{parts:['lrb'],z:.88},
'ST01-T04':{parts:two(2),link:[[0,1]]},'ST01-T08':{parts:two(2),link:[[0,1]]}};
var fit=(n,w,max,min)=>Math.max(min,Math.min(max,w/(n.length*.43)));
var tidy=s=>String(s).replace(/([,.])(?=[A-Za-z(])/g,'$1 ').replace(/\[Crit\]/g,'[Critical]');
var tx0=tx;
tx=s=>tx0(tidy(s));
var PLA={'Londo Bell':['#86d3dc','#3f9dab','#1b5660','#0c5c6a'],Tekkadan:['#f3bd72','#cf8b34','#754a12','#7d4d0c'],OZ:['#cfa8f0','#9766c6','#51307a','#5b2b8c'],Gjallarhorn:['#b3c6ea','#7590c4','#384d7b','#30497c'],'G Team':['#f8e07c','#dcbb3a','#7f6812','#6b5600']};
var COLb=COL;
COL=k=>{const F={...COLb(k)};if(TY(k)==='unit'){const f=Object.keys(FAC).find(x=>(CD[k].tr||[]).includes(x));if(PLA[f])[F.l,F.m,F.d,F.ink]=PLA[f]}return F};
var recol=(s,m)=>s.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/g,x=>m[x]||x);
var pic=(k,F,map)=>{const a=[].concat(ART4[k]||['star']),G={l:'#000001',m:'#000002'},t=T0(G);return recol(t.defs+PIC[a[0]](t,G,...a.slice(1)),map)};
var txt5=(c,w,fs)=>`<div class="tx" style="font-size:${fs}px;display:flex;gap:14px"><div style="flex:1">${c.e?`<p>${tx(c.e)}</p>`:''}${w&&w.e?`<p>${tx(w.e)}</p>`:''}${w&&w.c?`<p style="margin-top:6px">${tx('[Critical]')} ${tx(w.c)}</p>`:''}${scn(c)}</div>${w&&w.hx?hexes(w.hx,11):''}</div>`;
var CD7="'Barlow Condensed',Impact,sans-serif";
var CW=.455;
// the colour on each token's picture
var TOKC={'DX01-A01':'#e0a100','DX01-U10A':'#4c8a4f','EX02-U01A':'#2f62b8','EX02-U02A':'#4d5190','EX02-U03A':'#c23a48'};
var P7={
P1:{n:'Steel',bg:'#eceff3',hex:'#d8dfe7',pan:'#ffffff',ln:'#cfd6df',ink:'#16202e',np:'#ffffff',ni:()=>'#16202e',st:['#ffffff','#16202e'],hp:['#c4161c','#fff'],strip:['#e8a900','#16202e'],box:'#5d6b7c',edge:'#16202e'},
P3:{n:'Official match',bg:'#eef0f2',hex:'#dadee3',pan:'#ffffff',ln:'#c9ced3',ink:'#15171c',np:'#14161b',ni:()=>'#ffffff',st:['#14161b','#ffffff'],hp:['#c11722','#fff'],strip:['#c11722','#14161b'],box:'#7a7f84',edge:'#14161b',band:'#14161b',boxes:1,chev:1,tp:k=>CD[k].type==='attack'||/^A/i.test(CD[k].type)?'#c11722':'#3b404b'}};
var OFF={token:['#39424d','#ffffff'],command:['#252d82','#fff'],response:['#ed881c','#fff']};
var off=c=>OFF[c.type]||(KIND[c.type]&&KIND[c.type][1]==='Command'?OFF.command:KIND[c.type]&&KIND[c.type][1]==='Response'?OFF.response:['#c11722','#fff']);
var COL7=COL;
COL=k=>{const F={...COL7(k)};if(!/-U/.test(k))F.ink=off(CD[k])[0];return F};
var hexbg=(W,H,c,R=34)=>{const h=Math.sqrt(3)/2*R;let s='';for(let q=-1;q*1.5*R<W+R;q++)for(let r=-1;r*2*h<H+2*h;r++){const x=q*1.5*R,y=r*2*h+(q&1?h:0);s+=`M${(x-R).toFixed(1)} ${y.toFixed(1)}L${(x-R/2).toFixed(1)} ${(y-h).toFixed(1)}H${(x+R/2).toFixed(1)}L${(x+R).toFixed(1)} ${y.toFixed(1)}`}return `<path d="${s}" fill="none" stroke="${c}" stroke-width="1.6"/>`};
var bar7=(T,x,y,w,h)=>T.strip?decal(x,y,w,h,...T.strip):(()=>{const g=w/3,k=h*.7;return ['#c4161c','#e8a900','#0a58ad'].map((c,i)=>{const a=x+i*g+(i?3:0),b=x+(i+1)*g-(i<2?3:0);return `<path d="M${a+(i?k:0)} ${y}H${b+(i<2?k:0)}L${b} ${y+h}H${a}z" fill="${c}"/>`}).join('')})();
var box7=(T,x,y,w,h,html='',s='',bg)=>`<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg||T.pan};border:1.6px solid ${bg&&bg!==T.pan?bg:T.ln};border-radius:10px;${s}">${html}</div>`;
var lay=(n,w,h,max)=>{const W=n.split(' '),one=Math.min(max,w/(n.length*CW),h);let best=[one,[n]],bl=1e9;for(let i=1;i<W.length;i++){const a=W.slice(0,i).join(' '),b=W.slice(i).join(' '),m=Math.max(a.length,b.length),z=Math.min(max,w/(m*CW),h/1.86);if(z>best[0]*1.12||(best[1][1]&&z>=best[0]*.99&&m<bl)){best=[z,[a,b]];bl=m}}return best};
var tr7=c=>`<div class="tr7">${c.sig?`<span class="sig">${esc(c.sig)}</span>`:''}${(c.tr||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
var st7=(T,w)=>T.boxes?`<div class="bx7">${['tl','rng','fistb'].map((i,j)=>`<span>${I(i)}<b>${w.s[j]}</b></span>`).join('')}</div>`:stl(w);
var wrap=(T,id,W,H,svgIn,html,x='')=>`<div class="fc ${H>W?'up ':''}p7 ${id}" style="background:${T.bg};--ink:${T.ink};--bg:${T.pan};--line:${T.ln};--box:${T.box};--edge:${T.edge};color:${T.ink};${x}">${svg(W,H,hexbg(W,H,T.hex)+svgIn,'Decal sheet card')}${html}</div>`;
var nums=(T,c,y,h,xs,ws,z)=>hv(c).map(([a,b],i)=>{const [bg,fg]=i?T.st:T.hp;return box7(T,xs[i],y,ws[i],h,`<span style="font-weight:700;font-size:${z>60?20:15}px">${a}</span><b style="font:700 ${z}px/.9 ${CD7}">${b}</b>`,`color:${fg};text-align:center;display:grid;align-content:center;gap:${z>60?4:1}px`,bg)}).join('');
// width of a runner's plate: set number, then the designation smaller
var plw=(k,m,z)=>Math.round(z*(k.length*.43+(m?m.length*.31+.28:0)+.6));
var SPRUE=require('./sprue.js')(CD,WP,wk);
var U7=(T,id)=>k=>{const c=CD[k],F=COL(k),[n,m]=split(c.name),two=c.w.length>1,[z,L]=lay(n,410,158,138);
 return wrap(T,id,800,566,(T.band?`<rect width="800" height="262" fill="${T.band}"/>`:'')+bar7(T,T.band?0:26,T.band?236:232,T.band?800:748,T.band?22:26),`
 ${box7(T,26,24,456,194,`<h2 style="font:700 ${Math.floor(z)}px/.93 ${CD7};color:${T.ni(F)};white-space:nowrap;padding-bottom:${/[gjpqy(]/.test(L[L.length-1])?Math.round(z*.1):0}px">${L.map(esc).join('<br>')}</h2>`,`display:flex;flex-direction:column;justify-content:center;padding:0 ${T.band?6:20}px`,T.np)}
 ${nums(T,c,24,194,[498,598,698],[92,92,76],76)}
 ${box7(T,26,276,222,264,`${m?`<div style="font:700 ${Math.floor(Math.min(52,186/(m.length*.47)))}px/1 ${CD7};white-space:nowrap">${esc(m)}</div>`:''}${tr7(c)}`,'padding:16px 16px 12px;display:flex;flex-direction:column;gap:12px')}
 ${box7(T,258,276,306,264,`<svg width="303" height="261" viewBox="0 0 526 453" role="img" aria-label="Model kit frame with the unit">${SPRUE.draw(k,0,0,526,408,14,.42,{x:12,y:388,w:plw(k,m,36),h:54,z:36,n:k,m})}</svg>`,'overflow:hidden')}
 ${c.w.map((w,i)=>box7(T,574,276+i*137,200,two?127:264,`<div style="font-weight:600;font-size:${two?19:22}px;line-height:1.15">${esc(w.n)}</div>${stl(w).replace('class="stl"','class="stl" style="gap:'+(w.s[1]==='SP'?'6px;font-size:27px':'8px;font-size:30px')+'"')}`,'padding:8px 14px;display:flex;flex-direction:column;justify-content:center;gap:10px')).join('')}`)};
var B7=(T,id)=>k=>{const c=CD[k],F=COL(k),[n,m]=split(c.name),L=n.length+m.length*.5,z=Math.min(58,(c.tl==null?560:430)/((n.length+m.length*.52+1.5)*CW));
 const wp=w=>`<section><h3>${esc(w.n)}</h3>${st7(T,w)}${w.e||w.c||w.hx?`<div class="we7"><div>${w.e?`<p>${tx(w.e)}</p>`:''}${w.c?`<p>${tx('[Critical]')} ${tx(w.c)}</p>`:''}</div>${w.hx?hexes(w.hx,8):''}</div>`:''}</section>`;
 const ab=a=>`<section><div class="kt"><h3>${esc(a.n)}</h3><span class="kg">${G.tag(a.k)}${a.cost?tx('['+a.cost+']'):''}</span></div><p>${tx(a.e.replace(/:(?=\S)/g,': ').replace(/\.(?=\d)/g,'. '))}</p></section>`;
 return wrap(T,id,800,566,(T.band?`<rect width="800" height="118" fill="${T.band}"/>`:'')+bar7(T,T.band?0:22,T.band?104:108,T.band?800:756,14),`
 ${box7(T,22,18,488,80,`<h2 style="font:700 ${Math.floor(z)}px/1 ${CD7};color:${T.ni(F)};white-space:nowrap">${esc(n)}${m?` <small style="font-size:.52em;opacity:.85">${esc(m)}</small>`:''}</h2>`,`display:flex;align-items:center;padding:0 ${T.band?4:16}px`,T.np)}
 ${nums(T,c,18,80,[520,608,696],[82,82,82],50)}
 <div class="ab cols" style="left:22px;top:132px;width:756px;height:392px;grid-template-columns:${(c.a||[]).length>2?'.86fr 1.14fr':'1fr 1fr'}"><div>${c.w.map(wp).join('')}</div><div>${(c.a||[]).map(ab).join('')}${c.tok?`<section class="tk"><p>Tokens: ${esc(c.tok.n)} ×${esc(c.tok.q)}</p></section>`:''}</div></div>
 <span class="ab" style="right:24px;bottom:12px;font-weight:600;font-size:15px;">${k}</span>`)};
// the 63 x 88 mm playing card (Practice v AI, printed cards): HP, VP, TL, the name and the head are cells of one runner, the rules are below it
var C7=(T,id)=>k=>{const c=CD[k],F=COL(k),[n,m]=split(c.name),ns=hv(c),cell=SPRUE.ship(k)?266:288,[z,L]=lay(n,cell-26,66,62),fx=w=>`${w.e?`<p>${tx(w.e)}</p>`:''}${w.c?`<p>${tx('[Critical]')} ${tx(w.c)}</p>`:''}`;
 const q=.6,W=464/q,H=140/q,top=58/q,mx=cell/q,cw=mx/ns.length,pw=plw(k,m,38),r=SPRUE.one(k,{x0:0,y0:0,x1:W,y1:H,mx,top,n:ns.length,plate:{x:-6,y:H+3,w:pw,h:54,z:38,n:k,m}}),t=(x,y,s,v,f)=>`<text x="${x}" y="${y}" font-family="Barlow Condensed" font-weight="700" font-size="${s}" fill="${f}">${v}</text>`,px=18+pw*q+4;
 const num=ns.map(([a,b],i)=>{const x=cw*i+cw/2-(33+String(b).length*31)/2+(i?0:2),f=i?T.ink:'#fff';return t(x,top/2+23,28,a,f)+t(x+33,top/2+27,68,b,f)}).join('');
 const wp=w=>`<section><div class="wt"><h3>${esc(w.n)}</h3>${st7(T,w)}</div>${w.e||w.c||w.hx?`<div class="we7"><div>${fx(w)}</div>${w.hx?hexes(w.hx,w.hx.some(h=>h[1]<-8)?5.5:8):''}</div>`:''}</section>`;
 const ab=a=>`<section><div class="kt"><h3>${esc(a.n)}</h3><span class="kg">${G.tag(a.k)}${a.cost?tx('['+a.cost+']'):''}</span></div><p>${tx(a.e.replace(/:(?=\S)/g,': ').replace(/\.(?=\d)/g,'. '))}</p></section>`;
 return wrap(T,id,500,700,`<rect x="10" y="10" width="480" height="156" rx="10" fill="${T.pan}" stroke="${T.ln}" stroke-width="1.6"/><g transform="translate(18 18) scale(${q})">${r.under}<path d="M0 ${top}V26Q0 0 26 0H${cw}V${top}z" fill="${T.hp[0]}"/>${r.over}${num}</g>`+decal(px,168,480-px,23,...T.strip),`
 <div class="ab" style="left:32px;top:79px;width:${cell-26}px;height:70px;display:flex;align-items:center"><h2 style="font:700 ${Math.floor(z)}px/.95 ${CD7};color:${T.ni(F)};white-space:nowrap">${L.map(esc).join('<br>')}</h2></div>
 <div class="ab up7" style="left:18px;top:199px;width:464px;height:485px">${tr7(c)}<div class="cols one"><div>${c.w.map(wp).join('')}${(c.a||[]).map(ab).join('')}${c.tok?`<section class="tk"><p>Tokens: ${esc(c.tok.n)} ×${esc(c.tok.q)}</p></section>`:''}</div></div></div>`)};
// the head in a frame of its own, for the coloured squad card
var H7=k=>{const w=SPRUE.ship(k)?500:370,q=.8,r=SPRUE.one(k,{x0:0,y0:0,x1:(w-16)/q,y1:284/q});return `<div class="fc hd7" style="width:${w}px">${svg(w,300,`<g transform="translate(8 8) scale(${q})"><rect width="${(w-16)/q}" height="${284/q}" rx="26" fill="#fff"/>${r.over}</g>`,'Unit')}</div>`};
var u7=(T,id)=>k=>{const c=CD[k],F=COL(k),[n,m]=split(c.name),two=n.length>15,H=two?170:124,b=566-H,nw=plw(k,m,56);
 return wrap(T,id,800,566,`<rect x="20" y="20" width="760" height="${b-100}" rx="10" fill="${T.pan}" stroke="${T.ln}" stroke-width="1.6"/>${SPRUE.draw(k,20,20,760,b-100,108,.56,{x:31,y:b-100,w:nw,h:90,z:56,n:k,m},c.hp)}`+decal(31+nw+12,b-79,726-nw,67,...T.strip),`
 <div class="ab bx5" style="left:20px;right:20px;bottom:16px;height:${H-16}px;background:${T.np};border-radius:12px;padding:0 26px 4px;display:flex;align-items:center"><h2 style="font-size:${two?76:fit(n,690,104,82)}px;line-height:.98;color:${T.ni(F)}">${esc(n)}</h2></div>`,'border-radius:34px')};
var txt5=(f=>(c,w,fs)=>f(c,w,fs).replace(/<svg class="hx"[\s\S]*?<\/svg>/,()=>`<div class="aoe">${hexes(w.hx,23)}<span><i></i>This unit</span><span><i class="t"></i>Target</span></div>`))(txt5);


// tactics cards: the runner is drawn by tactic.js. kitArt = the card's picture from ART4 as kit parts, with weapons in the runner's colour and no shadows
var TACTIC=require('./tactic.js');
var kitArt=(k,F,run)=>{KIT=1;const s=pic(k,F,{'#0a0d14':'#0a0d14','#000001':F.ink,'#000002':F.ink,'#000003':run,'#11151d':'#16202e','#f4f6f8':'#eef1f4','#aeb8c3':'#d3dae1'});KIT=0;
 return s.replace(/<g [^>]*fill="#0a0d14"[^>]*>[\s\S]*?<\/g>/g,'').replace(/<(path|polygon) [^>]*fill="#0a0d14"[^>]*\/>/g,'')};
var tacDraw=(k,F,o)=>{const c=CD[k],type=KIND[c.type]?KIND[c.type][1].toLowerCase():'attack',tone=off(c),us=c.of?[c.of]:c.sig?Object.keys(CD).filter(x=>/-U/.test(x)&&(CD[x].sig===c.sig||(CD[x].tr||[]).includes(c.sig))):[],u=us.find(x=>!/head/i.test(CD[x].name))||us[0];
 return TACTIC(k,{type,tone,art:kitArt(k,TOKC[k]?{...F,ink:TOKC[k]}:F,TACTIC.RUN[type]),join:JOIN[k],headtb:u==='EX02-U02'||u==='EX03-U03',headz:{'EX03-U01':.88,'EX03-U02':.8,'EX03-U03':.86,'EX04-U01':.86,'EX04-U02':.86,'EX04-U03':.86}[u],unit:u&&SPRUE.head(u,0,0,300,300),
  icon:(x,y,w,h)=>{const [W,m]=G.pic(KIND[c.type][0])||TOKEN,g=(X,Y,ww,hh)=>{const z=Math.min(hh/24,ww/W);return `<g transform="translate(${X-W*z/2} ${Y-12*z}) scale(${z})" color="${tone[1]}">${m}</g>`};return o.small?g(x+w/2,y+h/2,w-16,64):g(x+37,y+h/2+1,50,38)+`<text x="${x+68}" y="${y+h/2+15}" font-family="Barlow Condensed" font-weight="700" font-size="40" fill="${tone[1]}">${KIND[c.type][1]}</text>`},...o})};
var T7=(T,id)=>k=>{const c=CD[k],w=(c.w||[])[0],F=COL(k),ah=w?214:252,bg=T.tp(k),q=.62,vh=(ah-52-31)/q,pw=plw(k,'',42);
 return wrap(T,id,500,700,`<rect x="20" y="18" width="460" height="${ah-57}" rx="10" fill="${T.pan}" stroke="${T.ln}" stroke-width="1.6"/><g transform="translate(33 31) scale(${q})">${tacDraw(k,F,{small:0,x0:0,y0:0,x1:434/q,y1:vh,plate:{x:-7,y:vh-2,w:pw,h:60,z:42,n:k,m:''}})}</g>`+decal(33+(pw-7)*q+8,ah-38.5,467-(33+(pw-7)*q+8)+5,26.5,'#ffffff',F.ink),`
 <div class="ab bx5 on" style="left:20px;right:20px;top:${ah}px;bottom:18px;background:${bg};border:1.6px solid ${bg};border-radius:10px;padding:14px 18px 14px;display:flex;flex-direction:column;gap:10px;color:#fff;--ink:#fff;--bg:${bg}"><h2 style="font-size:${fit(c.name,c.hp?280:410,52,36)}px">${esc(c.name)}</h2>${(c.tr||c.sig)?tr7(c):''}${w?`<h3 style="font-size:23px">${esc(w.n)}</h3>${stat(w)}`:''}${c.a?`<div class="tx toka"><div>${c.a.map(a=>`<p><b class="tn">${esc(a.n)}</b> ${G.tag(a.k)}</p><p>${tx(a.e.replace(/:(?=\S)/g,': '))}</p>`).join('')}</div></div>`:txt5(c,w,24)}</div>${hv(c).length?nums(T,c,ah+12,58,[350,410],[54,54],36):''}`)};
var t7=(T,id)=>k=>{const c=CD[k],F=COL(k),L=c.name.length,fs=L>22?56:L>16?62:L>12?68:76,tr=c.sig||(c.tr||[])[0]||'',bg=T.tp(k),pw=plw(k,'',52);
 return wrap(T,id,500,700,`<rect x="16" y="16" width="468" height="374" rx="14" fill="${T.pan}" stroke="${T.ln}" stroke-width="1.6"/>${tacDraw(k,F,{small:1,x0:33,y0:33,x1:467,y1:372,plate:{x:26,y:370,w:pw,h:86,z:52,n:k,m:''}})}`+decal(26+pw+12,391,474-(26+pw+12),63,'#ffffff',F.ink),`<div class="ab bx5 on" style="left:16px;right:16px;top:470px;bottom:16px;background:${bg};color:#fff;border-radius:14px;padding:0 20px;display:flex;flex-direction:column;justify-content:center;gap:12px"><h2 style="font-size:${fs}px;line-height:.96">${esc(c.name)}</h2>${tr?`<div class="tr7 big"><span${c.sig?' class="sig"':''}>${esc(tr)}</span></div>`:''}</div>${isTok(k)&&c.hp?nums(T,c,586,84,[328,398],[62,62],50):''}`,'border-radius:34px')};
// every picture of a card: {card, rules, print, head, small} for a unit, {card, small} for a tactics card or a token
const S=[P7.P1,'P1'],O=[P7.P3,'P3'];
const small=k=>isT(k)||isTok(k),faces=k=>!small(k)&&!CD[k].w?null:small(k)?{card:T7(...O)(k),small:t7(...O)(k)}:{card:U7(...S)(k),rules:B7(...S)(k),print:C7(...S)(k),head:H7(k),small:u7(...S)(k)};
return{faces,isU:k=>!small(k),hasPicture:k=>small(k)?!!ART4[k]:SPRUE.has(k)}};
