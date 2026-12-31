// Small pieces shared by the Stats pages: v Players (stats.js) and v AI / Squad tests (practice-stats.js). Win rate bars show
// their likely range (95%, Wilson), long lists have a button for the rest, and things with too few games are folded apart.
// Uses esc, tab and R from the other scripts.
window.SK=(()=>{
const opts={},sort={},all={},few={}; // per list: the Sort by choices, the one picked, and what has been opened
const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const sum=(a,g)=>a.reduce((x,y)=>x+g(y),0),pc=(w,n)=>(n?Math.round(w/n*100):0)+"%",f1=v=>(Math.round(v*10)/10).toFixed(1),s1=n=>n===1?"":"s",mid=a=>{a=a.slice().sort((x,y)=>x-y);const h=a.length>>1;return a.length%2?a[h]:(a[h-1]+a[h])/2};
const range=(w,n)=>{const z=1.96,p=w/n,d=1+z*z/n,m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return[Math.max(0,m-h),Math.min(1,m+h)]};
const bar=(w,n)=>{const[a,b]=range(w,n);return '<span class="fsb" aria-hidden="true"><i style="width:'+w/n*100+'%"></i><b style="left:'+a*100+'%;width:'+(b-a)*100+'%"></b><u></u></span>'},mbar=(v,m,c)=>'<span class="fsb '+(c||"")+'" aria-hidden="true"><i style="width:'+(m?v/m*100:0)+'%"></i></span>';
const seg=(L,on,a,l,c)=>'<div class="'+(c||"segc")+'" role="group" aria-label="'+l+'">'+L.map(([v,t])=>'<button type="button" data-ps="'+a+'" data-v="'+v+'" aria-pressed="'+(v===on)+'">'+t+'</button>').join("")+'</div>';
const sel=(t,k,L,on)=>'<label>'+t+'<select data-psf="'+k+'">'+L.map(([v,n])=>'<option value="'+esc(v)+'"'+(v===on?" selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label>';
const tile=(v,l)=>'<div class="tile"><b>'+v+'</b><span>'+l+'</span></div>',card=(t,h,i)=>h?'<section class="card">'+(t?'<h3'+(i?' class="muh"><i class="'+i[0]+'" aria-hidden="true">'+i[1]+'</i>':">")+t+'</h3>':"")+h+'</section>':"";
const row=(p,t,sub,mid,v,vs,c)=>'<div class="axr '+(c||"")+'">'+p+'<div class="axm"><b>'+t+'</b><span>'+sub+'</span>'+mid+'</div><div class="axv"><b>'+v+'</b><span>'+vs+'</span></div></div>',wrow=(p,t,sub,o,c)=>row(p,t,sub,o.n?bar(o.w,o.n):"",o.n?pc(o.w,o.n):"–",o.n?o.w+" of "+o.n:"no result",c);
const line=(t,o)=>o.n?'<div class="axl"><span>'+t+'</span><b>'+pc(o.w,o.n)+'</b><small>'+o.w+' of '+o.n+'</small>'+bar(o.w,o.n)+'</div>':"";
const KEYT='<p class="mute axk">The shaded part is the likely range. The line is 50%.</p>';
const best=(a,b)=>(b.n?b.w/b.n:-1)-(a.n?a.w/a.n:-1)||b.n-a.n||String(a.k).localeCompare(b.k),by=k=>k==="wr"?best:(a,b)=>b[k]-a[k]||b.n-a.n||String(a.k).localeCompare(b.k);
// the first few rows with a button for the rest, then the ones with too few games
function rows(id,L,draw,ok,what){const A=L.filter(ok),B=L.filter(o=>!ok(o)),n=all[id]?A.length:12;
 return(A.length?A.slice(0,n).map(draw).join("")+(A.length>n?'<div class="acts"><button type="button" class="sec axw" data-ps="all" data-v="'+id+'">Show all '+A.length+'</button></div>':""):'<p class="empty">Nothing has '+what+' yet.</p>')+(B.length?'<details class="more axf" data-psd="'+id+'"'+(few[id]??!A.length?" open":"")+'><summary>'+CHEV+'Fewer than '+what+' ('+B.length+')</summary>'+B.sort((a,b)=>(b.n||b.at)-(a.n||a.at)).map(draw).join("")+'</details>':"")}
const listCard=(id,t,h,k)=>'<section class="card"><div class="axh"><h3>'+t+'</h3>'+sel("Sort by","sort-"+id,opts[id],sort[id])+'</div>'+h+(k||"")+'</section>';
const find=(p,b,t)=>'<div class="axd">'+p+'<p><b>'+b+'</b><span>'+t+'</span></p></div>',and=a=>a.join(", ").replace(/, ([^,]*)$/," and $1");
const again=q=>{R();const n=document.querySelector(q);if(n)n.focus({preventScroll:true})};
document.addEventListener("click",e=>{const b=tab==="stats"&&e.target.closest('[data-ps="all"]');if(b){all[b.dataset.v]=1;R()}});
document.addEventListener("change",e=>{const k=tab==="stats"&&e.target.dataset&&e.target.dataset.psf;if(k&&/^sort-/.test(k)){sort[k.slice(5)]=e.target.value;again('[data-psf="'+k+'"]')}});
document.addEventListener("toggle",e=>{const k=e.target.dataset&&e.target.dataset.psd;if(k)few[k]=e.target.open},true);
return{sum,pc,f1,s1,mid,range,bar,mbar,seg,sel,tile,card,row,wrow,line,KEYT,CHEV,best,by,rows,listCard,find,and,opts,sort,all,few,again}})();
