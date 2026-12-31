// The new card design (Decal sheet): Steel unit cards and Official match tactics cards, as HTML + SVG drawn from app/carddata.js.
// No Bandai artwork is used: units are our own sprue frame drawings (sprue.js) and tactics cards have a drawn picture.
// Sizes are 800 x 566 (unit cards and their rules side) and 500 x 700 (tactics cards, and units as playing cards).
// build.js turns these into the pictures in app/img/cards. To add a card, see README.md in this folder.
// CD = card data, P = the symbols in app/custom.js
module.exports=function(CD,P){
var esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
var I=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
var KW={'before attack roll':['bar','bar'],'after attack roll':['aar','aar'],'after combat damage':['acd','acd'],range:['v','rng',1],damage:['v','dmg',1],timeline:['v','tl',1],accuracy:['v','acc',1],strength:['str','str',1],speed:['spd','spd',1],shield:['shd','shd'],slow:['st','slow'],disarm:['st','dis'],fracture:['st','frac'],fractures:['st','frac'],energy:['en','en',1],crit:['cr','crit'],critical:['cr','crit']};
var KIND={command:['cmd','Command'],response:['rsp','Response'],ongoing:['ong','Ongoing'],attack:['atk','Attack']};
var tx=s=>esc(s).replace(/\[([^\]]+)\]/g,(m,w)=>{var p=w.trim().match(/^([A-Za-z][A-Za-z ]*?)\s*([+-]?\s*\d+)?$/),key=p&&p[1].toLowerCase(),k=p&&KW[key];if(!k)return m;var n=p[2]?' '+p[2].replace(/\s/g,''):'';return `<span class="k ${k[0]}">${I(k[1])}${key==='crit'?'Critical':key.replace(/\b\w/g,c=>c.toUpperCase())}${n}</span>`});
var split=n=>{var m=n.match(/^(.*\S)\s+(\S*[\d-]\S*)$/);return m?[m[1],m[2]]:[n,'']};
var pts=(cx,cy,R)=>[0,1,2,3,4,5].map(i=>(cx+R*Math.cos(Math.PI/3*i)).toFixed(1)+','+(cy+R*Math.sin(Math.PI/3*i)).toFixed(1)).join(' ');
function hexes(hx,R=7){var h=Math.sqrt(3)/2*R,L=[[0,0],...hx],X=L.map(p=>p[0]*1.5*R),Y=L.map(p=>p[1]*h),x0=Math.min(...X)-R-1,y0=Math.min(...Y)-h-1,w=Math.max(...X)+R+1-x0,ht=Math.max(...Y)+h+1-y0;
 return `<svg class="hx" width="${w.toFixed(0)}" height="${ht.toFixed(0)}" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${ht.toFixed(1)}" role="img" aria-label="Attack area: ${hx.length} hexes">${L.map((p,i)=>`<polygon points="${pts(X[i],Y[i],R*.93)}" fill="${i?'#d42032':'#8a9199'}"/>`).join('')}</svg>`};
var stat=(w)=>`<div class="sb"><span>${I('tl')}<b>${w.s[0]}</b></span><span>${I('rng')}<b>${w.s[1]}</b></span><span>${I('str')}<b>${w.s[2]}</b></span></div>`;
var scn=c=>c.scn?`<p class="scn"><b>Scenario</b> ${esc(c.scn)} only</p>`:'';
var uid=0;
var rnd=s=>{var a=s*7919+13;return()=>{a=(a*16807+11)%2147483647;return a/2147483647}};
var isT=k=>/-T/.test(k);
var isTok=k=>CD[k].kind==='token';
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
var wsvg=(n,x,y,w,o={})=>`<g transform="translate(${x} ${y}) rotate(${o.rot||0}) scale(${w/240})" fill="${o.fill||'#fff'}" ${o.st?`stroke="${o.st}" stroke-width="${o.sw||3}" stroke-linejoin="round"`:''}>${WP[wk(n)].replace('class="b"',`fill="${o.hot||o.fill||'#fff'}"`)}</g>`;
var svg=(W,H,s,l)=>`<svg class="art" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${l}">${s}</svg>`;
var burst=(x,y,r,n,f,R)=>{var p='';for(var i=0;i<n*2;i++){var a=Math.PI*i/n,q=i%2?r*(.42+R()*.14):r*(.78+R()*.3);p+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return `<path d="${p}Z" fill="${f}"/>`};
var rock=(x,y,r,f,R,lit)=>{var p=[];for(var i=0;i<9;i++){var a=i/9*6.283,q=r*(.72+R()*.36);p.push((x+q*Math.cos(a)).toFixed(0)+','+(y+q*.78*Math.sin(a)).toFixed(0))}return `<polygon points="${p.join(' ')}" fill="${f}"/>${lit?`<polygon points="${p.slice(4,8).join(' ')} ${x},${y}" fill="${lit}"/>`:''}`};
var COL=k=>{const ty=TY(k);return ty==='unit'?{zeon:{l:'#8fc487',m:'#5f8f5a',d:'#2f5230',bg:'#1d5637',b2:'#2f7a4d',ink:'#1f5f33'},fed:{l:'#f1f4f7',m:'#c3ccd5',d:'#7f8b98',bg:'#1c478c',b2:'#2f6cc4',ink:'#1c4d9c'},ast:{l:'#f29d93',m:'#d96a62',d:'#8a3630',bg:'#8f2f3c',b2:'#c24c55',ink:'#a52f3c'},oth:{l:'#f8ce66',m:'#e0a62c',d:'#8d6410',bg:'#33363f',b2:'#596072',ink:'#8a5a00'}}[side(k)]
 :{attack:{l:'#ff857c',m:'#d8343a',d:'#7d1218',bg:'#8f1019',b2:'#c8202b',ink:'#b0141e'},command:{l:'#9aa6ff',m:'#4a58c8',d:'#252d82',bg:'#1c2368',b2:'#3a47b4',ink:'#252d82'},response:{l:'#ffb765',m:'#f08a2c',d:'#94490a',bg:'#8f4300',b2:'#cf6b0c',ink:'#a34d00'},token:{l:'#cdd5dd',m:'#a7b0ba',d:'#5b6672',bg:'#39424d',b2:'#5d6976',ink:'#434d59'}}[ty]};
var stripes=(x,y,w,h,a,b)=>{const i='s'+(++uid);return `<pattern id="${i}" width="${h}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="${h}" height="${h}" fill="${a}"/><rect width="${h/2}" height="${h}" fill="${b}"/></pattern><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${i})"/>`};
var stl=w=>`<div class="stl"><span>${I('tl')}${w.s[0]}</span><span>${I('rng')}${w.s[1]}</span><span>${I('str')}${w.s[2]}</span></div>`;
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
var wk0=wk;
wk=n=>/main guns/i.test(n)?'turret':/mega particle gun/i.test(n)?'gren':/low-recoil/i.test(n)?'recoil':/spray/i.test(n)?'pistol':/magnum/i.test(n)?'magnum':/buster/i.test(n)?'twinb':/heat rod/i.test(n)?'whip':/knuckle/i.test(n)?'knuckle':/tail/i.test(n)?'tail':/arquebus/i.test(n)?'arq':/grenade/i.test(n)?'gren':/armored|beak/i.test(n)?(/beak/i.test(n)?'claw':'fist'):/head mega/i.test(n)?'head':/180mm/i.test(n)?'one80':/sword|burst/i.test(n)?'sword':/handguns/i.test(n)?'twing':/vulcan|120mm machine/i.test(n)?'chain':wk0(n);
var FAC={Zeon:['#1d5637','#2f7a4d'],'Londo Bell':['#0c4d59','#17798a'],'Earth Federation':['#1c478c','#2f6cc4'],Asticassia:['#8f2f3c','#c24c55'],Tekkadan:['#5c3b10','#93631d'],OZ:['#47206a','#7140a0'],Gjallarhorn:['#2a3650','#4a628e'],'G Team':['#33363f','#626b7e']};
var COL0=COL;
COL=k=>{const F={...COL0(k)};if(TY(k)==='unit'){const f=Object.keys(FAC).find(x=>(CD[k].tr||[]).includes(x));if(f)[F.bg,F.b2]=FAC[f]}return F};
var cel=(a,b)=>{const i='q'+(++uid);return [`<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/></linearGradient>`,`url(#${i})`]};
var gun=(n,x,y,w,r=0,o={})=>{const [d,f]=cel(o.a||'#f4f6f8',o.b||'#aeb8c3'),z=w/240,body=WP[wk(n)],t=`rotate(${r}) scale(${o.flip?-z:z} ${z}) translate(-120 -40)`;
 return d+`<g transform="translate(${x+w*.02} ${y+w*.026}) ${t}" fill="#0a0d14" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round">${body.replace('class="b"','')}</g><g transform="translate(${x} ${y}) ${t}" fill="${f}" stroke="#11151d" stroke-width="4.4" stroke-linejoin="round">${body.replace('class="b"',`fill="${o.hot||'#ff8fc4'}"`)}</g>`};
var blade=n=>/^(blade|axe|sword|whip|claw|tail|knuckle|fist)$/.test(wk(n));
var T0=(F)=>{const w=cel('#f4f6f8','#aeb8c3'),c=cel(F.l,F.m),d=cel('#566273','#333d4a'),defs=w[0]+c[0]+d[0];
 const x=(p,f='w',r=0)=>`<g transform="translate(5 6)" fill="#0a0d14" stroke="#0a0d14" stroke-width="5" stroke-linejoin="round">${p}</g><g fill="${{w:w[1],c:c[1],d:d[1]}[f]}" stroke="#11151d" stroke-width="5" stroke-linejoin="round">${p}</g>`;
 const at=(X,Y,S,s,R=0)=>`<g transform="translate(${X} ${Y}) rotate(${R}) scale(${S})">${s}</g>`,P1=d=>`<path d="${d}"/>`,hx=(X,Y,R)=>`<polygon points="${pts(X,Y,R)}"/>`;
 const boom=(X,Y,r,sd=5)=>{const R=rnd(sd);return burst(X+4,Y+5,r*1.06,11,'#0a0d14',R)+burst(X,Y,r,11,'#ffd84a',rnd(sd+1))+burst(X,Y,r*.6,9,'#fff',rnd(sd+2))};
 const shield=x(P1('M0-100L82-70V10Q78 70 0 106Q-78 70-82 10V-70z'))+x(P1('M0-62L46-44V6Q42 44 0 66Q-42 44-46 6V-44z'),'c');
 const bolt=f=>x(P1('M22-104L-58 14H-8L-24 104L60-22H8z'),f||'c'),up=x(P1('M0-70L62-4H28V64H-28V-4H-62z'),'c');
 const mine=x(P1('M-9-62h18v124h-18zM-62-9h124v18h-124zM-50-37l13-13 87 87-13 13zM37-50l13 13-87 87-13-13z'),'d')+x('<circle r="44"/>')+x('<circle r="17"/>','c');
 const dart=x(P1('M-60-22L70 0L-60 22L-40 0z'))+x(P1('M-74-10h26v20h-26z'),'c');
 const pod=x(P1('M-62-58h124l18 20v76l-18 20h-124l-18-20v-76z'))+x(P1('M-58-22h116v44h-116z'),'c')+x(P1('M-40-74h80v16h-80z'),'d');
 const rocks=(L)=>{const R=rnd(41);return L.map(([X,Y,r])=>rock(X+4,Y+5,r,'#0a0d14',rnd(r))+rock(X,Y,r,'#7c8794',rnd(r),'#b9c2cc')).join('')};
 return {defs,x,at,P1,hx,boom,shield,bolt,up,mine,dart,pod,rocks}};
var PIC={
gun:(t,F,a)=>t.boom(84,-26,54)+gun(a,-14,8,224,-16),
gun2:(t,F,a)=>gun(a,-10,-42,190,-10,{a:'#d3dae2',b:'#929daa'})+gun(a,6,40,220,-10),
three:(t,F,a)=>[[-14,-64,-2],[4,2,-8],[-10,68,-14]].map(([x,y,r])=>gun(a,x,y,196,-8)).join(''),
blade:(t,F,a)=>t.boom(56,-46,50,9)+gun(a,0,6,250,-34),
aim:(t,F,a)=>t.x('<path fill-rule="evenodd" d="M0-98a98 98 0 1 0 .1 0zM0-74a74 74 0 1 1-.1 0z"/>')+t.x(t.P1('M-7-116h14v62h-14zM-7 54h14v62h-14zM-116-7h62v14h-62zM54-7h62v14h-62z'),'c')+t.x('<circle r="17"/>','c'),
aimgun:(t,F,a)=>t.at(48,-34,.62,PIC.aim(t,F))+gun(a,-14,48,206,-14),
bolt:t=>t.bolt(),bolts:t=>t.at(-46,12,.78,t.bolt('w'))+t.at(46,-8,.92,t.bolt()),
wrench:t=>t.at(0,0,1,t.x(t.P1('M-34-108v40l34 18 34-18v-40q44 22 34 68-8 28-38 40V72q0 30-30 30T-30 72V0q-30-12-38-40-10-46 34-68z')),38)+t.at(56,58,.5,t.x(t.P1('M-18-60h36v42h42v36h-42v42h-36v-42h-42v-36h42z'),'c')),
wrench2:t=>{const w=t.x(t.P1('M-34-108v40l34 18 34-18v-40q44 22 34 68-8 28-38 40V72q0 30-30 30T-30 72V0q-30-12-38-40-10-46 34-68z'));return t.at(0,0,.95,w,45)+t.at(0,0,.95,w,-45)},
march:t=>[-66,0,66].map((x,i)=>t.x(t.P1(`M${x-44}-76h38l48 76-48 76h-38l46-76z`),i===2?'c':'w')).join(''),
step:t=>t.x(t.P1('M-104-58h70v18h-70zM-116-10h62v18h-62zM-104 38h70v18h-70z'),'d')+t.x(t.P1('M-34-84h50l66 84-66 84h-50l58-84z'),'c'),
jet:t=>t.at(-4,0,1,`${t.x(t.P1('M-62 40Q-70 92 0 128Q70 92 62 40z'),'c')}<path d="M-30 44Q-32 78 0 98Q32 78 30 44z" fill="#fff4c9"/>`+t.x(t.P1('M-36-104h72v44h-72z'),'d')+t.x(t.P1('M-42-62h84l28 104h-140z')),52),
crack:t=>t.x(t.P1('M-16-96L-88-72V6Q-84 60-20 92L-34 40-2 12-30-22 0-54z'))+t.x(t.P1('M22-100L92-72V6Q88 66 16 100L2 46 34 16 6-20 38-52z'),'w')+t.at(4,-4,.34,t.bolt()),
pin:t=>t.x(t.hx(0,62,66),'d')+t.x(t.P1('M-26-108h52v88h32L0 62-58-20h32z'),'c'),
mines:t=>t.at(-60,-34,.72,t.mine)+t.at(66,-46,.6,t.mine)+t.at(14,48,.9,t.mine),
ring:t=>[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i+Math.PI/6;return t.x(t.hx(70*Math.cos(a),70*Math.sin(a),37),'c')}).join('')+t.x(t.hx(0,0,37)),
ringboom:t=>PIC.ring(t)+t.boom(0,0,46),
flag:t=>t.x(t.hx(0,78,58),'d')+t.x(t.P1('M-42-108h14v190h-14z'))+t.x(t.P1('M-28-104H84L56-66l28 38H-28z'),'c'),
flaghex:t=>[[-62,46],[62,46],[0,82]].map(p=>t.x(t.hx(p[0],p[1],38),'d')).join('')+t.at(4,-20,.86,t.x(t.P1('M-42-108h14v170h-14z'))+t.x(t.P1('M-28-104H84L56-66l28 38H-28z'),'c')),
clash:t=>t.boom(0,-30,56,3)+gun('Beam Saber',0,4,236,-45)+gun('Beam Saber',0,4,236,45,{flip:1}),
cross:(t,F,a)=>gun(a,0,4,230,-40)+gun(a,0,4,230,40,{flip:1}),
pod:t=>t.at(0,30,.92,t.pod)+t.at(0,-66,.5,t.up),
podpush:t=>t.at(24,14,.86,t.pod)+t.at(-88,14,.5,t.up,90),
pods:t=>t.at(-46,28,.62,t.pod)+t.at(50,28,.62,t.pod)+t.at(0,-54,.62,t.pod),
drop:t=>t.x(t.P1('M0-108Q64-92 64-10V44H-64V-10Q-64-92 0-108z'))+t.x(t.P1('M-64 6h128v22H-64z'),'c')+t.x(t.P1('M-52 50h30l-10 50h-30zM22 50h30l10 50H32z'),'d'),
drop2:t=>t.at(-44,-6,.8,PIC.drop(t))+t.at(50,10,.8,PIC.drop(t)),
darts:t=>t.at(-26,-60,.92,t.dart,-14)+t.at(34,2,.92,t.dart,-14)+t.at(-26,64,.92,t.dart,-14),
dartboom:t=>t.boom(62,-10,58)+t.at(-46,-52,.74,t.dart,24)+t.at(-54,46,.74,t.dart,-26),
dartshield:t=>t.at(0,0,.82,t.shield)+t.at(-76,64,.6,t.dart,-40)+t.at(76,64,.6,t.dart,-140),
shield:t=>t.shield,shieldhit:t=>t.shield+t.boom(58,-50,58),
shields:t=>t.at(-66,14,.66,t.shield)+t.at(66,14,.66,t.shield)+t.at(0,2,.86,t.shield),
shieldup:t=>t.at(-28,0,.9,t.shield)+t.at(70,10,.66,t.up),
shieldgun:(t,F,a)=>t.at(-26,-8,.86,t.shield)+gun(a||'Beam Rifle',20,54,196,-12),
up:t=>t.x('<rect x="-86" y="-86" width="172" height="172" rx="22"/>')+t.up,
ups:t=>t.at(-60,30,.8,t.up)+t.at(60,30,.8,t.up)+t.at(0,-20,1,t.up),
upx:t=>t.at(0,0,1,t.x('<rect x="-86" y="-86" width="172" height="172" rx="22"/>'))+t.at(0,0,.9,t.x(t.P1('M-74-50L-50-74 0-24 50-74 74-50 24 0 74 50 50 74 0 24-50 74-74 50-24 0z'),'c')),
dice:t=>t.at(0,0,1,t.x(t.P1('M0-108L92-24V34L0 108-92 34V-24z'))+t.x(t.P1('M0-108L52 30 0 60-52 30z'),'c')+`<path d="M52 30L92 34M-52 30L-92 34M0 60V108M52 30L92-24M-52 30L-92-24" stroke="#11151d" stroke-width="5"/>`),
waves:(t,F)=>[96,64].map(r=>`<path d="M${-r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 0 ${-r*.95} ${r*.75}M${r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 1 ${r*.95} ${r*.75}" fill="none" stroke="#11151d" stroke-width="25" stroke-linecap="round"/><path d="M${-r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 0 ${-r*.95} ${r*.75}M${r*.95} ${-r*.75}A${r*1.2} ${r*1.2} 0 0 1 ${r*.95} ${r*.75}" fill="none" stroke="${r>70?'#f4f6f8':F.l}" stroke-width="15" stroke-linecap="round"/>`).join('')+t.x('<circle r="25"/>','c'),
talk:(t,F)=>t.x(t.P1('M-96-76H96V38H4L-40 88V38h-56z'))+[-46,0,46].map(x=>t.x(`<circle cx="${x}" cy="-18" r="14"/>`,'c')).join(''),
push:t=>t.x(t.P1('M34-82h72V82H34z'),'d')+t.x(t.P1('M-108-32h70v-46L36 0-38 78V32h-70z'),'c')+t.boom(36,0,34,7),
debris:(t,F,a)=>t.rocks([[-70,-54,42],[66,-62,34],[74,52,46]])+gun(a||'Beam Rifle',-8,16,216,-14),
ambush:(t,F,a)=>gun(a||'Zaku Machine Gun',4,-20,206,-12)+t.rocks([[-62,58,60],[40,72,52]]),
clock:t=>t.x('<circle r="100"/>')+t.x('<circle r="72"/>','d')+t.x(t.P1('M-8-62h16v62l40 26-9 13L-8 8z'),'c')+t.x(t.P1('M-18-122h36v22h-36z')),
star:t=>t.x(t.P1('M0-108l31 66 72 9-53 50 14 71L0 53l-64 35 14-71-53-50 72-9z'),'c')+t.x('<circle r="22"/>'),
stars:t=>t.at(-62,34,.62,PIC.star(t))+t.at(62,34,.62,PIC.star(t))+t.at(0,-26,.82,PIC.star(t)),
fist:t=>t.at(0,0,1.05,gun('Armored Frame',0,0,216,-20)),
fistboom:t=>t.boom(70,-28,64)+gun('Armored Frame',-14,10,216,-20),
rubble:t=>t.boom(-4,-14,96,12)+t.rocks([[-66,60,38],[10,76,44],[78,54,32]]),
over:t=>t.boom(0,0,112,21)+t.at(0,0,.72,t.bolt())};
var ART4={'DX01-T01':['gun','Beam Rifle'],'DX01-T02':'step','DX01-T03':['flaghex'],'DX01-T04':['shieldgun','Beam Spray Gun'],'DX01-T05':'drop','DX01-T06':'march','DX01-T07':'pin','DX01-T08':['three','Low-Recoil Cannon'],'DX01-T09':'pod','DX01-T10':['gun2','Beam Rifle'],'DX01-T11':'shieldup','DX01-T12':'shields','DX01-T13':'flag','DX01-T14':'wrench','DX01-T15':'shield','DX01-T16':'dice','DX01-T17':['three','Bazooka'],'DX01-T18':'ringboom','DX01-T19':'mines','DX01-T20':'drop2','DX01-T21':'aim','DX01-T22':'podpush','DX01-T23':['debris','Bazooka'],'DX01-T24':'ring','DX01-T25':'rubble','DX01-T26':['ambush','120mm Machine Gun'],'DX01-T27':'shieldhit','DX01-T28':'bolt','DX01-T29':'push','DX01-T30':'fist','DX01-T31':['gun','Hyper Bazooka'],'DX01-T32':'pods','DX01-T33':'stars','DX01-T34':['gun','Arm Mega Particle Cannon'],'DX01-T35':['gun','Main Guns'],'DX01-T36':'flaghex',
'EX02-T01':'darts','EX02-T02':'clock','EX02-T03':'dartboom','EX02-T04':'upx','EX02-T05':'dartboom','EX02-T06':'waves','EX02-T07':'dartshield','EX02-T08':'darts','EX02-T09':['shieldgun','Beam Saber'],'EX01-T01':'over','EX01-T02':'pod','EX01-T03':'ups','EX01-T04':'jet','EX01-T05':'up','EX01-T06':'wrench2','EX01-T07':'ups','EX01-T08':'dice','EX01-T09':'shield',
'PA01-T01':['aimgun','Beam Rifle'],'PA01-T02':['gun','Low-Recoil Cannon'],'PA01-T03':['gun','Quadruple Bop Missile'],'PA01-T04':['aimgun','Beam Rifle'],'PA01-T05':'talk','PA01-T06':'upx','PA01-T07':'star','PA01-T08':'clash','PA01-T09':'waves',
'ST01-T01':['gun','Beam Rifle'],'ST01-T02':'over','ST01-T03':['blade','Rex Claws'],'ST01-T04':'crack','ST01-T05':'wrench2','ST01-T06':'star','ST01-T07':'jet','ST01-T08':'crack','ST01-T09':'shieldhit','ST01-T10':['cross','Heat Hawk'],'ST01-T11':['blade','Beam Sword'],'ST01-T12':['gun','110mm Rifle'],'ST01-T13':'shieldup','ST01-T14':'step','ST01-T15':'up','ST01-T16':'fistboom','ST01-T17':'upx','ST01-T18':['gun2','Beam Rifle']};
var fit=(n,w,max,min)=>Math.max(min,Math.min(max,w/(n.length*.43)));
var tidy=s=>String(s).replace(/([,.])(?=[A-Za-z(])/g,'$1 ').replace(/\[Crit\]/g,'[Critical]');
var tx0=tx;
tx=s=>tx0(tidy(s)).replace(/(<span class="k[^>]*>(?:(?!<\/span>).)*<\/span>)([.,)]+)/g,'<span style="white-space:nowrap">$1$2</span>');
var PLA={'Londo Bell':['#86d3dc','#3f9dab','#1b5660','#0c5c6a'],Tekkadan:['#f3bd72','#cf8b34','#754a12','#7d4d0c'],OZ:['#cfa8f0','#9766c6','#51307a','#5b2b8c'],Gjallarhorn:['#b3c6ea','#7590c4','#384d7b','#30497c'],'G Team':['#f8e07c','#dcbb3a','#7f6812','#6b5600']};
var COLb=COL;
COL=k=>{const F={...COLb(k)};if(TY(k)==='unit'){const f=Object.keys(FAC).find(x=>(CD[k].tr||[]).includes(x));if(PLA[f])[F.l,F.m,F.d,F.ink]=PLA[f]}return F};
var mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
var recol=(s,m)=>s.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/g,x=>m[x]||x);
var pic=(k,F,map)=>{const a=[].concat(ART4[k]||['star']),G={l:'#000001',m:'#000002'},t=T0(G);return recol(t.defs+PIC[a[0]](t,G,a[1]),map)};
var inkPic=(k,F)=>pic(k,F,{'#11151d':F.bg,'#0a0d14':F.bg,'#f4f6f8':'#ffffff','#aeb8c3':'#ffffff','#d3dae2':'#ffffff','#929daa':'#ffffff','#000001':F.l,'#000002':F.l,'#566273':mixc(F.l,F.bg,.5),'#333d4a':mixc(F.l,F.bg,.5),'#7c8794':F.l,'#b9c2cc':'#ffffff','#ff8fc4':F.l,'#ffd84a':'#f2c624'});
var txt5=(c,w,fs)=>`<div class="tx" style="font-size:${fs}px;display:flex;gap:14px"><div style="flex:1">${c.e?`<p>${tx(c.e)}</p>`:''}${w&&w.e?`<p>${tx(w.e)}</p>`:''}${w&&w.c?`<p style="margin-top:6px">${tx('[Critical]')} ${tx(w.c)}</p>`:''}${scn(c)}</div>${w&&w.hx?hexes(w.hx,11):''}</div>`;
var roundel=(k,F,cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${F.ink}"/><circle cx="${cx}" cy="${cy}" r="${r*.93}" fill="none" stroke="#fff" stroke-width="${r*.026}"/><g transform="translate(${cx} ${cy}) scale(${r/152})">${inkPic(k,F)}</g>`;
var word=k=>{const c=CD[k],w=(c.w||[])[0];return `${w?`<p class="rs"><b>${esc(w.n)}</b><span>${I('tl')}${w.s[0]}</span><span>${I('rng')}${w.s[1]}</span><span>${I('str')}${w.s[2]}</span></p>`:''}${c.e?`<p>${tx(c.e)}</p>`:''}${w&&w.e?`<p>${tx(w.e)}</p>`:''}${w&&w.c?`<p>${tx('[Critical]')} ${tx(w.c)}</p>`:''}${c.scn?`<p>${esc(c.scn)} only</p>`:''}`.replace(/class="k(?= |")/g,'class="wk').replace(/class="wk ([a-z]+)"/g,'class="wk wk-$1"')};
var CD7="'Barlow Condensed',Impact,sans-serif";
var CW=.455;
var P7={
P1:{n:'Steel',bg:'#eceff3',hex:'#d8dfe7',pan:'#ffffff',ln:'#cfd6df',ink:'#16202e',np:'#ffffff',ni:()=>'#16202e',st:['#ffffff','#16202e'],hp:['#c4161c','#fff'],strip:['#e8a900','#16202e'],tstrip:F=>[F.ink,'#ffffff'],box:'#5d6b7c',edge:'#16202e'},
P3:{n:'Official match',bg:'#eef0f2',hex:'#dadee3',pan:'#ffffff',ln:'#c9ced3',ink:'#15171c',np:'#14161b',ni:()=>'#ffffff',st:['#14161b','#ffffff'],hp:['#c11722','#fff'],strip:['#c11722','#14161b'],tstrip:F=>[F.ink,'#ffffff'],box:'#7a7f84',edge:'#14161b',band:'#14161b',boxes:1,chev:1,tp:k=>CD[k].type==='attack'||/^A/i.test(CD[k].type)?'#c11722':'#3b404b'}};
var OFF={command:['#252d82','#fff'],response:['#ed881c','#15171c']};
var off=c=>OFF[c.type]||(KIND[c.type]&&KIND[c.type][1]==='Command'?OFF.command:KIND[c.type]&&KIND[c.type][1]==='Response'?OFF.response:['#c11722','#fff']);
var COL7=COL;
COL=k=>{const F={...COL7(k)};if(!/-U/.test(k))F.ink=off(CD[k])[0];return F};
var hexbg=(W,H,c,R=34)=>{const h=Math.sqrt(3)/2*R;let s='';for(let q=-1;q*1.5*R<W+R;q++)for(let r=-1;r*2*h<H+2*h;r++){const x=q*1.5*R,y=r*2*h+(q&1?h:0);s+=`M${(x-R).toFixed(1)} ${y.toFixed(1)}L${(x-R/2).toFixed(1)} ${(y-h).toFixed(1)}H${(x+R/2).toFixed(1)}L${(x+R).toFixed(1)} ${y.toFixed(1)}`}return `<path d="${s}" fill="none" stroke="${c}" stroke-width="1.6"/>`};
var bar7=(T,x,y,w,h)=>T.strip?decal(x,y,w,h,...T.strip):(()=>{const g=w/3,k=h*.7;return ['#c4161c','#e8a900','#0a58ad'].map((c,i)=>{const a=x+i*g+(i?3:0),b=x+(i+1)*g-(i<2?3:0);return `<path d="M${a+(i?k:0)} ${y}H${b+(i<2?k:0)}L${b} ${y+h}H${a}z" fill="${c}"/>`}).join('')})();
var box7=(T,x,y,w,h,html='',s='',bg)=>`<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg||T.pan};border:1.6px solid ${bg&&bg!==T.pan?bg:T.ln};border-radius:10px;${s}">${html}</div>`;
var lay=(n,w,h,max)=>{const W=n.split(' '),one=Math.min(max,w/(n.length*CW),h);let best=[one,[n]],bl=1e9;for(let i=1;i<W.length;i++){const a=W.slice(0,i).join(' '),b=W.slice(i).join(' '),m=Math.max(a.length,b.length),z=Math.min(max,w/(m*CW),h/1.86);if(z>best[0]*1.12||(best[1][1]&&z>=best[0]*.99&&m<bl)){best=[z,[a,b]];bl=m}}return best};
var tr7=c=>`<div class="tr7">${c.sig?`<span class="sig">${esc(c.sig)}</span>`:''}${(c.tr||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
var st7=(T,w)=>T.boxes?`<div class="bx7">${['tl','rng','str'].map((i,j)=>`<span>${I(i)}<b>${w.s[j]}</b></span>`).join('')}</div>`:stl(w);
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
var K7={command:'cmd',response:'rsp',ongoing:'ong'};
var tk=s=>tx(s).replace(/\[(Command|Response|Ongoing)\]/g,(_,w)=>`<span class="kd ${K7[w.toLowerCase()]}">${I(K7[w.toLowerCase()])}${w}</span>`);
var B7=(T,id)=>k=>{const c=CD[k],F=COL(k),[n,m]=split(c.name),L=n.length+m.length*.5,z=Math.min(58,(c.tl==null?560:430)/((n.length+m.length*.52+1.5)*CW));
 const wp=w=>`<section><h3>${esc(w.n)}</h3>${st7(T,w)}${w.e||w.c||w.hx?`<div class="we7"><div>${w.e?`<p>${tx(w.e)}</p>`:''}${w.c?`<p>${tx('[Critical]')} ${tx(w.c)}</p>`:''}</div>${w.hx?hexes(w.hx,8):''}</div>`:''}</section>`;
 const ab=a=>`<section><div class="kt"><h3>${esc(a.n)}</h3><span class="kg"><span class="kd ${K7[a.k]||'ong'}">${I(K7[a.k]||'ong')}${(a.k||'')[0].toUpperCase()+(a.k||'').slice(1)}</span>${a.cost?tx('['+a.cost+']'):''}</span></div><p>${tk(a.e.replace(/:(?=\S)/g,': ').replace(/\.(?=\d)/g,'. '))}</p></section>`;
 return wrap(T,id,800,566,(T.band?`<rect width="800" height="118" fill="${T.band}"/>`:'')+bar7(T,T.band?0:22,T.band?104:108,T.band?800:756,14),`
 ${box7(T,22,18,488,80,`<h2 style="font:700 ${Math.floor(z)}px/1 ${CD7};color:${T.ni(F)};white-space:nowrap">${esc(n)}${m?` <small style="font-size:.52em;opacity:.85">${esc(m)}</small>`:''}</h2>`,`display:flex;align-items:center;padding:0 ${T.band?4:16}px`,T.np)}
 ${nums(T,c,18,80,[520,608,696],[82,82,82],50)}
 <div class="ab cols" style="left:22px;top:132px;width:756px;height:392px;grid-template-columns:${(c.a||[]).length>2?'.86fr 1.14fr':'1fr 1fr'}"><div>${c.w.map(wp).join('')}</div><div>${(c.a||[]).map(ab).join('')}${c.tok?`<section class="tk"><p>Tokens: ${esc(c.tok.n)} ×${esc(c.tok.q)}</p></section>`:''}</div></div>
 <span class="ab" style="right:24px;bottom:12px;font-weight:600;font-size:15px;">${k}</span>`)};
var C7=(T,id)=>k=>{const c=CD[k],F=COL(k),[n,m]=split(c.name),[z,L]=lay(n,T.band?276:256,66,58),fx=w=>`${w.e?`<p>${tx(w.e)}</p>`:''}${w.c?`<p>${tx('[Critical]')} ${tx(w.c)}</p>`:''}`;
 const wp=w=>`<section><div class="wt"><h3>${esc(w.n)}</h3>${st7(T,w)}</div>${w.e||w.c||w.hx?`<div class="we7"><div>${fx(w)}</div>${w.hx?hexes(w.hx,8):''}</div>`:''}</section>`;
 const ab=a=>`<section><div class="kt"><h3>${esc(a.n)}</h3><span class="kg"><span class="kd ${K7[a.k]||'ong'}">${I(K7[a.k]||'ong')}${(a.k||'')[0].toUpperCase()+(a.k||'').slice(1)}</span>${a.cost?tx('['+a.cost+']'):''}</span></div><p>${tk(a.e.replace(/:(?=\S)/g,': ').replace(/\.(?=\d)/g,'. '))}</p></section>`;
 return wrap(T,id,500,700,(T.band?`<rect width="500" height="104" fill="${T.band}"/>`:'')+bar7(T,T.band?0:18,T.band?92:98,T.band?500:464,12),`
 ${box7(T,18,14,276,74,`<h2 style="font:700 ${Math.floor(z)}px/.95 ${CD7};color:${T.ni(F)};white-space:nowrap">${L.map(esc).join('<br>')}</h2>`,`display:flex;align-items:center;padding:0 ${T.band?0:10}px`,T.np)}
 ${nums(T,c,14,74,[302,364,426],[56,56,56],44)}
 <div class="ab up7" style="left:18px;top:118px;width:464px;height:552px"><div class="ut">${m?`<b>${esc(m)}</b>`:''}${tr7(c)}</div><div class="cols one"><div>${c.w.map(wp).join('')}${(c.a||[]).map(ab).join('')}${c.tok?`<section class="tk"><p>Tokens: ${esc(c.tok.n)} ×${esc(c.tok.q)}</p></section>`:''}</div></div></div>
 <span class="ab" style="right:20px;bottom:8px;font-weight:600;font-size:14px;line-height:1.2;">${k}</span>`)};
var ring=(T,k,F,cx,cy,r)=>`${T.dark?`<circle cx="${cx}" cy="${cy}" r="${r+3}" fill="#e8edf3"/>`:''}${roundel(k,F,cx,cy,r)}`;
var TABW={Attack:128,Command:152,Response:152};
var notch=(T,x,y,w,h,r,tw,th,tr,g,sw)=>`<path d="M${tw+g+r} ${y}H${x+w-r}a${r} ${r} 0 0 1 ${r} ${r}V${y+h-r}a${r} ${r} 0 0 1 ${-r} ${r}H${x+r}a${r} ${r} 0 0 1 ${-r} ${-r}V${th+g+r}a${r} ${r} 0 0 1 ${r} ${-r}H${tw-tr}a${tr+g} ${tr+g} 0 0 0 ${tr+g} ${-tr-g}V${y+r}a${r} ${r} 0 0 1 ${r} ${-r}z" fill="${T.pan}" stroke="${T.ln}" stroke-width="${sw}"/>`;
var T7=(T,id)=>k=>{const c=CD[k],w=(c.w||[])[0],F=COL(k),ah=w?204:252,bg=T.tp?T.tp(k):T.pan,lt=T.tp||T.dark,[a,b]=T.tstrip(F);
 return wrap(T,id,500,700,notch(T,20,18,460,ah-66,10,TABW[KIND[c.type][1]],52,14,9,1.6)+stripes(20,ah-38,460,24,a,b)+ring(T,k,F,250,18+(ah-66)/2,(ah-66)/2-9),`<div class="ab" style="left:0;top:0;background:${off(c)[0]};color:${off(c)[1]};width:${TABW[KIND[c.type][1]]}px;height:52px;display:flex;align-items:center;justify-content:center;border-radius:0 0 14px 0"><span class="tyl">${I(KIND[c.type][0])}${KIND[c.type][1]}</span></div>
 <div class="ab bx5 ${T.tp?'on':''}" style="left:20px;right:20px;top:${ah}px;bottom:18px;background:${bg};border:1.6px solid ${T.tp?bg:T.ln};border-radius:10px;padding:14px 18px 30px;display:flex;flex-direction:column;gap:10px;${lt?`color:${T.tp?'#fff':T.ink};--ink:${T.tp?'#fff':T.ink};--bg:${bg}`:''}"><h2 style="font-size:${fit(c.name,410,52,36)}px">${esc(c.name)}</h2>${(c.tr||c.sig)?tr7(c):''}${w?`<h3 style="font-size:23px">${esc(w.n)}</h3>${stat(w)}`:''}${txt5(c,w,24)}</div><span class="ab" style="right:36px;bottom:26px;font-weight:600;font-size:15px;color:${lt?'#fff':T.ink}">${k}</span>`)};
var u7=(T,id)=>k=>{const c=CD[k],F=COL(k),[n,m]=split(c.name),two=n.length>16,H=two?170:124,b=566-H,nw=plw(k,m,56);
 return wrap(T,id,800,566,`<rect x="20" y="20" width="760" height="${b-100}" rx="10" fill="${T.pan}" stroke="${T.ln}" stroke-width="1.6"/>${SPRUE.draw(k,20,20,760,b-100,108,.56,{x:31,y:b-100,w:nw,h:90,z:56,n:k,m},c.hp)}`+decal(31+nw+12,b-79,726-nw,67,...T.strip),`
 <div class="ab bx5" style="left:20px;right:20px;bottom:16px;height:${H-16}px;background:${T.np};border-radius:12px;padding:0 26px 4px;display:flex;align-items:center"><h2 style="font-size:${two?76:fit(n,690,104,82)}px;line-height:.98;color:${T.ni(F)}">${esc(n)}</h2></div>`,'border-radius:34px')};
var t7=(T,id)=>k=>{const c=CD[k],F=COL(k),L=c.name.length,fs=L>22?56:L>16?62:L>12?68:76,tr=c.sig||(c.tr||[])[0]||'',bg=T.tp?T.tp(k):T.pan,fg=T.tp?'#fff':T.ink,[a,b]=T.tstrip(F);
 return wrap(T,id,500,700,notch(T,16,16,468,406,20,120,112,24,14,3)+stripes(16,432,468,28,a,b)+ring(T,k,F,250,244,166),`<div class="ab" style="left:0;top:0;background:${off(c)[0]};width:120px;height:112px;display:grid;place-items:center;border-radius:0 0 24px 0;font-size:70px;line-height:0;color:${off(c)[1]}">${I(KIND[c.type][0])}</div><div class="ab bx5" style="left:16px;right:16px;top:470px;bottom:16px;background:${bg};color:${fg};border-radius:14px;padding:0 20px;display:flex;flex-direction:column;justify-content:center;gap:6px"><h2 style="font-size:${fs}px;line-height:.96">${esc(c.name)}</h2>${tr?`<span style="font-weight:600;font-size:36px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85">${esc(tr)}</span>`:''}</div>`,'border-radius:34px')};
var txt5=(f=>(c,w,fs)=>f(c,w,fs).replace(/<svg class="hx"[\s\S]*?<\/svg>/,()=>`<div class="aoe">${hexes(w.hx,23)}<span><i></i>This unit</span><span><i class="t"></i>Target</span></div>`))(txt5);

// every picture of a card: {card, rules, print, small} for a unit, {card, small} for a tactics card, null for tokens
const S=[P7.P1,'P1'],O=[P7.P3,'P3'];
const faces=k=>isTok(k)||!isT(k)&&!CD[k].w?null:isT(k)?{card:T7(...O)(k),small:t7(...O)(k)}:{card:U7(...S)(k),rules:B7(...S)(k),print:C7(...S)(k),small:u7(...S)(k)};
return{faces,hasPicture:k=>isT(k)?!!ART4[k]:SPRUE.has(k)}};
