const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../..'),F='file://'+R+'/app/fonts/',SH=R+'/tools/readme-shots/out/';
const OUT=process.argv[2]||__dirname+'/boards';fs.mkdirSync(OUT,{recursive:true});
const theme=process.argv[3]||'light',D=theme==='dark';
const J=require(process.env.JF||'./journeys.js');
const V=D?{bg:'#10161f',panel:'#19222e',ink:'#e8edf3',mute:'#98a6b7',line:'#2c3947',gold:'#f2c230'}:{bg:'#eceff3',panel:'#ffffff',ink:'#16202e',mute:'#5d6b7c',line:'#cfd6df',gold:'#e8a900'};
const css=`@font-face{font-family:Barlow;src:url(${F}barlow-400.woff2)}@font-face{font-family:Barlow;font-weight:600;src:url(${F}barlow-600.woff2)}@font-face{font-family:Barlow;font-weight:700;src:url(${F}barlow-700.woff2)}@font-face{font-family:BC;font-weight:700;src:url(${F}barlow-condensed-700.woff2)}
:root{${Object.entries(V).map(([k,v])=>'--'+k+':'+v).join(';')}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 Barlow,sans-serif;width:1240px}
.bd{padding:36px 40px 44px}
.ov{font:600 .8rem Barlow;letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}
h1{font:700 2.4rem/1.05 BC,Impact,sans-serif;margin:4px 0 6px;display:flex;align-items:center;gap:12px}
h1::before{content:"";width:7px;height:1em;border-radius:2px;background:linear-gradient(#c4161c 0 33%,#e8a900 33% 66%,#0a58ad 66%)}
.lead{color:var(--mute);max-width:980px;margin:0 0 30px;font-size:1.05rem}
.jr{display:grid;gap:34px 30px;justify-content:center}
.step{position:relative}
.n{position:absolute;left:-8px;top:-10px;width:40px;height:40px;border-radius:20px;background:var(--gold);color:#16202e;font:700 1.4rem BC;display:flex;align-items:center;justify-content:center;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.ph{border-radius:26px;border:7px solid ${D?'#2c3947':'#16202e'};overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.18);background:#000;margin:0 auto}
.ph img{width:100%;display:block}
h3{font:700 1.3rem/1.1 BC;margin:12px 0 3px;text-align:center}p.c{margin:0;text-align:center;color:var(--mute);font-size:.92rem;padding:0 8px}
.who{display:block;width:max-content;margin:10px auto 0;font-weight:700;font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;border-radius:999px;padding:2px 9px;background:${D?'#16253a':'#e6f0fb'};color:${D?'#6aaef5':'#0a58ad'}}.who.y{background:${D?'#2b2716':'#fdf3d4'};color:var(--ink)}.note{color:var(--mute);font-size:.85rem;margin:30px 0 0;text-align:center}
.ft{margin-top:26px;color:var(--mute);font-size:.8rem;text-align:center}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1240,height:800},deviceScaleFactor:2});
for(const j of J){if(process.argv[4]&&!j.id.startsWith(process.argv[4]))continue;
 const n=j.steps.length,cols=n<=3?n:n===10?5:(n===4||n>=7&&n!==9)?4:3,cw=cols===5?210:cols===4?260:330,pw=cols===5?195:cols===4?230:270;
 const miss=j.steps.filter(s=>!fs.existsSync(SH+s[0]+'.png'));if(miss.length)console.log('MISSING',j.id,miss.map(s=>s[0]));
 const h=`<div class="ov">GA SQUADS · User guide · ${j.area}</div><h1>${j.title}</h1><p class="lead">${j.lead}</p><div class="jr" style="grid-template-columns:repeat(${cols},${cw}px)">`
 +j.steps.map((s,i)=>`<div class="step"><div class="n">${i+1}</div><div class="ph" style="width:${pw}px"><img src="file://${SH}${s[0]}.png"></div>${s[3]?`<span class="who${(s[3]==="You"||/recommended/.test(s[3]))?" y":""}">${s[3]}</span>`:''}<h3>${s[1]}</h3><p class="c">${s[2]}</p></div>`).join('')+'</div>'
 +(j.note?`<p class="note">${j.note}</p>`:'')+'<p class="ft">'+(j.foot||"Made-up players and games. Screens from the real app.")+'</p>';
 fs.writeFileSync(__dirname+'/.b.html','<!doctype html><html><head><meta charset="utf-8"><style>'+css+'</style></head><body><div class="bd">'+h+'</div></body></html>');
 await p.goto('file://'+__dirname+'/.b.html',{waitUntil:'load'});await p.waitForTimeout(300);
 await p.screenshot({path:OUT+'/'+j.id+'-'+theme+'.png',fullPage:true});console.log(j.id)}
await b.close()})();
