// Writes app/guide-data.js and app/guide/*.webp from journeys.js and the screenshots in tools/readme-shots/out.
// Run after retaking the screens: node tools/guide-shots/make-app.js (needs Python with Pillow).
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const R=path.resolve(__dirname,'../..'),J=require('./journeys.js'),out=R+'/app/guide';
fs.mkdirSync(out,{recursive:true});
const T=J.map(j=>({id:j.id.slice(3),area:j.area,title:j.title,lead:j.lead,note:j.note||'',steps:j.steps.map(s=>[s[0].replace(/^g-/,''),s[1],s[2],s[3]||''])}));
const names=[...new Set(J.flatMap(j=>j.steps.map(s=>s[0])))];
execFileSync('python3',['-c',`import sys
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]
for n in sys.argv[3:]:
  Image.open(src+'/'+n+'.png').convert('RGB').resize((618,1290),Image.LANCZOS).save(dst+'/'+(n[2:] if n.startswith('g-') else n)+'.webp',quality=70,method=6)`,R+'/tools/readme-shots/out',out,...names]);
const keep=new Set(names.map(n=>n.replace(/^g-/,'')+'.webp'));for(const f of fs.readdirSync(out))if(!keep.has(f))fs.unlinkSync(out+'/'+f);
fs.writeFileSync(R+'/app/guide-data.js','// Made by tools/guide-shots/make-app.js from journeys.js. Do not edit by hand.\nvar GUIDE='+JSON.stringify(T)+';\n');
console.log(names.length+' pictures');
