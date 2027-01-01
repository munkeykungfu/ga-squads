// Makes the new card pictures: node tools/new-cards/build.js [CARD-KEY ...]
// With no keys it makes every card in app/carddata.js and app/preview.js; with keys, only those. It writes app/img/cards/<KEY>.webp (card),
// <KEY>-r (rules side), <KEY>-p (a unit as a playing card, for printing and Practice v AI), <KEY>-h (its head, for the
// coloured squad card), <KEY>-s (small picture) and <KEY>-b (a tactics card's small picture made large, for the card viewer), and updates the
// list of cards at the top of app/newcards.js. It stops with an error if any wording doesn't fit.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const APP=path.join(__dirname,'../../app'),OUT=path.join(APP,'img/cards'),LIST=path.join(APP,'newcards.js'),read=f=>fs.readFileSync(f,'utf8');
const box={};box.window=box;vm.runInNewContext(read(APP+'/carddata.js')+read(APP+'/preview.js')+';Object.assign(CD,PX.C)',box);
const D=require('./design.js')(box.CD,require(APP+'/symbols.js')),only=process.argv.slice(2),css=read(APP+'/cards.css').replace(/^[\s\S]*?(?=\/\* the game's symbols)/,'')+read(__dirname+'/design.css'); // the symbols' styles are the app's own
// pictures are square cornered (the printed cards are cut out); the app rounds them
const SQ='body{margin:0}.fc{border-radius:0!important}.fc.p7::after{border-radius:26px}.fc.sm::after{border-radius:34px}';
const FF=[['Barlow',400,'barlow-400'],['Barlow',600,'barlow-600'],['Barlow',700,'barlow-700'],['Barlow Condensed',700,'barlow-condensed-700']]
 .map(a=>`@font-face{font-family:"${a[0]}";font-weight:${a[1]};src:url(data:font/woff2;base64,${fs.readFileSync(APP+'/fonts/'+a[2]+'.woff2').toString('base64')})}`).join('');
// face: [file name ending, picture width in pixels, WebP quality]
const FACE={card:['',0,.7],rules:['-r',1600,.7],print:['-p',1000,.7],head:['-h',500,.8],small:['-s',0,.76],big:['-b',1000,.7]},width=(f,u)=>f==='card'?(u?1600:1000):f==='small'?(u?560:400):FACE[f][1];

// in the page: make the wording as large as it can go, then say what doesn't fit
function size(face){const el=document.querySelector('.fc'),R=x=>x.getBoundingClientRect(),bad=[],t=face==='card'&&el.querySelector('.tx'),c=el.querySelector('.cols');
 el.querySelectorAll('.tr7 span').forEach(x=>{const b=x.previousElementSibling;if(b&&Math.abs(R(b).top-R(x).top)<2)x.classList.add('j')});
 if(t){const o=t.closest('.ab'),B=R(o).bottom-parseFloat(getComputedStyle(o).paddingBottom);let ok=0;
  for(let z=38;z>=18;z-=.5){t.style.fontSize=z+'px';if(R(t.firstElementChild).bottom<=B&&t.scrollWidth<=t.clientWidth+1&&[...t.querySelectorAll('.gsy')].every(x=>R(x).right<=R(o).right)){ok=z;break}}if(!ok)bad.push('wording too long')}
 if(c){const H=[...c.querySelectorAll('.hx')],W=H.map(h=>+h.getAttribute('width')),hex=r=>H.forEach((h,i)=>{h.style.width=Math.round(W[i]*r/8)+'px';h.style.height='auto'}),
   text=()=>{for(let z=23;z>=12;z-=.25){c.style.fontSize=z+'px';if([...c.children].every(d=>d.scrollHeight<=c.clientHeight&&d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('.gsy,p,h3')].every(x=>R(x).right<=R(d).right-6)))return z}return 0};
  const base=text();if(!base)bad.push('wording too long');
  // attack areas are drawn as large as they can be without making the wording more than 5% smaller
  if(H.length){let done=0;for(let r=16;r>8&&!done;r--){hex(r);if(text()>=base*.95)done=1}if(!done){hex(8);text()}}}
 const T=face==='small'?14:5;el.querySelectorAll('.ab').forEach(x=>{if(x.scrollHeight>x.clientHeight+T||x.scrollWidth>x.clientWidth+3)bad.push('too big: '+x.textContent.trim().slice(0,30))});
 el.querySelectorAll('h2,h3,p,.tr7,.stl,.bx7').forEach(x=>{const q=R(x),o=R(x.closest('.ab'));if(q.right>o.right+1||q.bottom>o.bottom+1||q.top<o.top-1)bad.push('sticks out: '+x.textContent.trim().slice(0,30))});
 return{bad,html:el.outerHTML}}

(async()=>{const all=Object.keys(box.CD).filter(k=>D.faces(k)),keys=only.length?all.filter(k=>only.includes(k)):all,b=await chromium.launch(),V={},bad=[];
 if(only.length!==keys.length&&only.length)throw new Error('No such card: '+only.filter(k=>!all.includes(k)));
 fs.mkdirSync(OUT,{recursive:true});const src=read(LIST),old=JSON.parse(src.match(/var K=(\{.*?\});/)[1]);
 const faces=k=>{const f=D.faces(k);return D.isU(k)||box.CD[k].kind==='token'?f:{...f,big:f.small}};
 const jobs=keys.flatMap(k=>Object.entries(faces(k)).map(([f,h])=>({k,f,h})));keys.forEach(k=>{V[k]=crypto.createHash('sha1');if(!D.hasPicture(k))console.log(k+(D.isU(k)?': no drawing in UNIT (sprue.js), so it has a plain head':': no picture chosen in ART4 (design.js), so it has the star'))});
 const html={};await Promise.all([0,1,2].map(async()=>{const pages={};let j;
  while(j=jobs.shift()){const u=D.isU(j.k),W=u&&j.f!=='print'&&j.f!=='head'?800:500,s=width(j.f,u)/W;
   if(!pages[s]){const p=pages[s]=await b.newPage({viewport:{width:820,height:720},deviceScaleFactor:s});await p.setContent(`<!doctype html><style>${FF}${css}${SQ}</style><b style="font-family:Barlow">a<b>a</b></b><i style="font:600 9px Barlow">a</i><i style="font:700 9px 'Barlow Condensed'">a</i><div id="x"></div>`)}
   const p=pages[s];await p.evaluate(h=>{document.getElementById('x').innerHTML=h},j.h);await p.evaluate(()=>document.fonts.ready);const f=j.f==='big'?'small':j.f;if(f==='small')await p.evaluate(()=>document.querySelector('.fc').classList.add('sm'));
   const r=await p.evaluate(size,f);r.bad.forEach(x=>bad.push(`${j.k} ${j.f}: ${x}`));html[j.k+j.f]=r.html.replace(/(id="|url\(#)\w+/g,'$1');
   const png=await (await p.$('.fc')).screenshot(),d=await p.evaluate(async([d,q])=>{const i=new Image();i.src='data:image/png;base64,'+d;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',q).split(',')[1]},[png.toString('base64'),FACE[j.f][2]]);
   fs.writeFileSync(`${OUT}/${j.k}${FACE[j.f][0]}.webp`,Buffer.from(d,'base64'))}}));
 await b.close();if(bad.length){console.error('These need a look:\n'+bad.join('\n'));process.exitCode=1}
 // the few letters after each card change when its pictures do, so devices fetch the new ones
 for(const k of keys){Object.keys(FACE).filter(f=>f!=='big').forEach(f=>V[k].update(html[k+f]||''));old[k]=V[k].update(css).digest('hex').slice(0,5)}
 for(const k in old)if(!all.includes(k))delete old[k];
 fs.writeFileSync(LIST,src.replace(/var K=\{.*?\};/,()=>'var K='+JSON.stringify(Object.fromEntries(Object.keys(old).sort().map(k=>[k,old[k]])))+';'));
 console.log(keys.length+' cards made')})().catch(e=>{console.error(e.message);process.exit(1)});
