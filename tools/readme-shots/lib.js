const {chromium}=require('playwright');const S=require('./seed.js');
exports.open=async(opts={})=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:412,height:860},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'light'});
await ctx.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await ctx.addInitScript(()=>{let x=12345;Math.random=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648}});
await ctx.addInitScript(([s,o])=>{if(!sessionStorage.getItem('seeded')){localStorage.clear();localStorage.setItem('gat1',s);localStorage.setItem('ga-theme','light');for(const k in o)localStorage.setItem(k,o[k]);sessionStorage.setItem('seeded','1')}},[JSON.stringify(S),opts.ls||{}]);
const p=await ctx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/');await p.waitForTimeout(1200);return {b,p}};
exports.shot=async(p,name,o={})=>{await p.waitForTimeout(o.wait||400);await p.screenshot({path:__dirname+'/out/'+name+'.png',fullPage:!!o.full});console.log('shot',name)};
