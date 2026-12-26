// Stats: the Matchups and Going first views (app.js draws Overview and the filters above all three).
// Matchups come from the units and saved squads in each logged game. Going first uses g.fst ("red" or
// "blue"), the optional "Who went first?" on Log game; games without it are left out.
// Win rates here only count games with a winner, so draws are shown but not in the percentage.
// Loaded after custom.js and before app.js; uses S, win, stG, upk, esc and seg-style buttons.
var SX=(function(){
var MIN=3,GOOD=60,BAD=40; // games needed to be listed, and the win % that counts as well / badly
var tab0="o",kind="u",pickU="",pickS="",few=false;
function pc(a,b){return b?Math.round(a/b*100):0}
function sgb(list,cur,a,l){return '<div class="segc" role="group" aria-label="'+l+'">'+list.map(function(x){return '<button type="button" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(x[0]===cur)+'">'+x[1]+'</button>'}).join("")+'</div>'}
function tabs(){return sgb([["o","Overview"],["m","Matchups"],["f","Going first"]],tab0,"sxt","Stats view")}
function units(s){return s.u.concat(s.cr?[s.cr]:[])}
// who went first: asked on Log game; a tied Challenger Cup top cut game says who went second
function firstOf(g){if(g.fst==="red"||g.fst==="blue")return g.fst;return g.sec==="red"?"blue":g.sec==="blue"?"red":""}
function name(n){return n.replace(/ \[[^\]]*\]$/,"").replace(/ \((?!EW|Destroy)[^)]*\)/g,"")}
// 95% range (Wilson), the same as the Practice squad tester
function range(w,n){var z=1.96,p=w/n,d=1+z*z/n,m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return[Math.max(0,m-h),Math.min(1,m+h)]}

// ---------- matchups ----------
// every side in the chosen games that the player filter allows, with the side it faced
function sides(p){var r=[];S.games.filter(stG).forEach(function(g){var z=win(g);if(z)["red","blue"].forEach(function(c){if(!p||g[c].p===p)r.push({me:g[c],op:g[c==="red"?"blue":"red"],r:z==="draw"?"d":z===c?"w":"l"})})});return r}
// res(mine): the record against each unit or squad in keys(other side); skipped when it is on both sides
function against(L,has,keys){var m={};L.forEach(function(x){if(!has(x.me))return;var mine=keys(x.me),seen={};keys(x.op).forEach(function(k){if(seen[k]||mine.indexOf(k)>=0)return;seen[k]=1;var o=m[k]||(m[k]={k:k,n:0,w:0,d:0});if(x.r==="d")o.d++;else{o.n++;if(x.r==="w")o.w++}})});return Object.keys(m).map(function(k){return m[k]})}
function row(o){var sq=kind==="s"&&sqBy(o.k),n=sq?sq.u[0]:o.k,t=sq?esc(sq.name):esc(name(o.k)),sub=sq?sq.u.map(name).map(esc).join(", "):esc(upk(o.k)),k=UI.key(n);
 var pic=UI.thumb(n,"tu");return '<div class="mur">'+(sq||!k&&!(window.CW&&CW.isN(n))?'<span class="mup">'+pic+'</span>':'<button type="button" class="mup" data-a="cvo" data-k="'+esc(k)+'" data-l="'+esc(k)+'" aria-label="Open '+t+'">'+pic+'</button>')
 +'<div class="mun"><b>'+t+'</b><span>'+sub+'</span></div><div class="muv">'+(o.n?'<b>'+pc(o.w,o.n)+'%</b><span>won '+o.w+' of '+o.n+'</span>':"")+(o.d?'<span>'+o.d+' drawn</span>':"")+'</div></div>'}
function lists(L){
 var by=function(f,s){return L.filter(function(o){return o.n>=MIN&&f(o.w/o.n*100)}).sort(function(a,b){return s*(b.w/b.n-a.w/a.n)||b.n-a.n||a.k.localeCompare(b.k)})};
 var sec=function(c,i,t,a){return a.length?'<section class="card"><h3 class="muh"><i class="'+c+'" aria-hidden="true">'+i+'</i>'+t+'</h3>'+a.map(row).join("")+'</section>':""};
 var lo=L.filter(function(o){return o.n<MIN}).sort(function(a,b){return b.n-a.n||a.k.localeCompare(b.k)});
 var h=sec("g","✓","Does well against",by(function(p){return p>=GOOD},1))+sec("b","!","Struggles against",by(function(p){return p<=BAD},-1))+sec("e","=","About even",by(function(p){return p>BAD&&p<GOOD},1));
 return (h?'<div class="mul">'+h+'</div>':'<p class="empty">Nothing has been faced '+MIN+' times yet. The lists fill up as you log more games.</p>')
 +(lo.length?'<details class="card muf"'+(few?" open":"")+'><summary>Not enough games yet ('+lo.length+')</summary>'+lo.map(row).join("")+'</details>':"")}
function opt(v,t,c){return '<option value="'+esc(v)+'"'+(v===c?" selected":"")+'>'+esc(t)+'</option>'}
function match(p){
 var L=sides(p),cnt={},ks=kind==="u"?units:function(s){return s.sq&&sqBy(s.sq)?[s.sq]:[]};
 L.forEach(function(x){ks(x.me).filter(function(k,i,a){return a.indexOf(k)===i}).forEach(function(k){cnt[k]=(cnt[k]||0)+1})});
 var nm=function(k){return kind==="u"?name(k)+(upk(k)?" · "+upk(k):""):sqBy(k).name},keys=Object.keys(cnt).sort(function(a,b){return nm(a).localeCompare(nm(b))});
 var h=sgb([["u","Units"],["s","Squads"]],kind,"sxk","Matchups for");
 if(!keys.length)return h+'<p class="empty">'+(kind==="u"?"No games with a winner here yet.":"No games with a saved squad here yet. Pick a saved squad for each player on Log game to compare squads.")+'</p>';
 // starts on the one with the most games
 var cur=kind==="u"?pickU:pickS;if(!cnt[cur])cur=keys.slice().sort(function(a,b){return cnt[b]-cnt[a]||nm(a).localeCompare(nm(b))})[0];
 return h+'<label class="mus">'+(kind==="u"?"Unit":"Squad")+'<select id="sxp">'+keys.map(function(k){return opt(k,nm(k)+" ("+cnt[k]+(cnt[k]===1?" game)":" games)"),cur)}).join("")+'</select></label>'
 +lists(against(L,function(s){return ks(s).indexOf(cur)>=0},ks))
 +'<p class="mute">'+MIN+' games with a winner are needed to be listed: '+GOOD+'% or more is “does well”, '+BAD+'% or less is “struggles”. '+(kind==="u"?"A win counts for the whole squad, not for what one unit did. Games with the unit on both sides are left out.":"Only games where both players used a saved squad count here.")+(p?" Only "+esc(p)+"’s side of each game is counted.":"")+'</p>'}

// ---------- going first ----------
function bar(w,n){var r=range(w,n);return '<span class="fsb" aria-hidden="true"><i style="width:'+w/n*100+'%"></i><b style="left:'+r[0]*100+'%;width:'+(r[1]-r[0])*100+'%"></b><u></u></span>'}
function of(o){return o.n?'<b>'+pc(o.w,o.n)+'%</b> <span class="mute">'+o.w+' of '+o.n+'</span>':'<span class="mute">No games</span>'}
function table(t,h,rows){return '<h3>'+t+'</h3><table class="fst"><thead><tr>'+h.map(function(x){return '<th scope="col">'+x+'</th>'}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return '<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(function(x){return '<td>'+x+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table>'}
function going(p){
 var A=S.games.filter(stG),K=A.filter(firstOf),D=K.filter(function(g){var z=win(g);return z==="red"||z==="blue"}),un=A.length-K.length,dr=K.length-D.length;
 var left='<p class="mute">'+(un?un+(un===1?" game doesn’t":" games don’t")+" say who went first, so "+(un===1?"it’s":"they’re")+" left out. To add it, open the game in History and tap Edit game. ":"")+(dr?dr+(dr===1?" game":" games")+" without a winner left out.":"")+'</p>';
 if(!D.length)return '<section class="card"><h3>Does going first help?</h3><p>No finished games say who went first yet. Answer “Who went first?” on Log game and the result shows here.</p>'+left+'</section>';
 var tot=function(L,f){var o={n:0,w:0};L.forEach(function(g){if(!f||f(g)){o.n++;if(win(g)===firstOf(g))o.w++}});return o};
 // one player's record when they went first (y) or second
 var ply=function(L,q,y){var o={n:0,w:0};L.forEach(function(g){["red","blue"].forEach(function(c){if(g[c].p===q&&(firstOf(g)===c)===y){o.n++;if(win(g)===c)o.w++}})});return o};
 var scn=D.reduce(function(a,g){var k=g.s||"No scenario";if(a.indexOf(k)<0)a.push(k);return a},[]).sort(function(a,b){return a.localeCompare(b)}),on=function(k){return D.filter(function(g){return(g.s||"No scenario")===k})};
 var h,t;
 if(p){var a=ply(D,p,true),b=ply(D,p,false),v="Not enough games both ways to compare yet.";
  if(a.n&&b.n){var x=a.w/a.n,y=b.w/b.n,ra=range(a.w,a.n),rb=range(b.w,b.n),lo=x-y-Math.sqrt(Math.pow(x-ra[0],2)+Math.pow(rb[1]-y,2)),hi=x-y+Math.sqrt(Math.pow(ra[1]-x,2)+Math.pow(y-rb[0],2));v=lo>0?"Going first looks like a help for "+esc(p)+".":hi<0?"Going second looks better for "+esc(p)+".":"Too close to call. More games would narrow it down."}
  var one=function(l,o){return '<p class="fsl"><span>'+l+'</span><span>'+of(o)+'</span></p>'+(o.n?bar(o.w,o.n):"")};
  h='<h3>Does going first help '+esc(p)+'?</h3>'+one("Going first",a)+one("Going second",b)+'<p class="fsk"><span>The shaded part is the likely range, the line is 50%.</span></p><p><b>'+v+'</b></p>';
  t=table("By scenario",["Scenario","Going first","Going second"],scn.map(function(k){return[esc(k),of(ply(on(k),p,true)),of(ply(on(k),p,false))]}))}
 else{var o=tot(D),r=range(o.w,o.n);
  h='<h3>Does going first help?</h3><p class="fsw"><b>'+pc(o.w,o.n)+'%</b> won by the player who went first</p>'+bar(o.w,o.n)+'<p class="fsk"><span>0%</span><span>50% is even</span><span>100%</span></p><p>'+o.w+' of '+o.n+(o.n===1?" game":" games")+'. With this many games, the real rate is probably between '+Math.round(r[0]*100)+'% and '+Math.round(r[1]*100)+'%.</p><p><b>'+(r[0]>.5?"Going first looks like a help.":r[1]<.5?"Going second looks better.":"Too close to call. More games would narrow it down.")+'</b></p>';
  var ps=D.reduce(function(a,g){[g.red.p,g.blue.p].forEach(function(n){if(a.indexOf(n)<0)a.push(n)});return a},[]).sort(function(a,b){return a.localeCompare(b)});
  t=table("By scenario",["Scenario","First player won"],scn.map(function(k){return[esc(k),of(tot(on(k)))]}))+table("By player",["Player","Going first","Going second"],ps.map(function(q){return[esc(q),of(ply(D,q,true)),of(ply(D,q,false))]}))}
 return '<div class="fsg"><section class="card">'+h+left+'</section><section class="card">'+t+'</section></div>'}

document.addEventListener("click",function(e){var b=e.target.closest("button[data-a]");if(!b)return;var a=b.dataset.a,v=b.dataset.v;
 if(a==="sxt")tab0=v;else if(a==="sxk")kind=v;else if(a==="fst")return setFst(v);else return;
 R();var n=document.querySelector('button[data-a="'+a+'"][data-v="'+v+'"]');if(n)n.focus({preventScroll:true})});
document.addEventListener("change",function(e){if(e.target.id!=="sxp")return;if(kind==="u")pickU=e.target.value;else pickS=e.target.value;R();var n=document.getElementById("sxp");if(n)n.focus({preventScroll:true})});
document.addEventListener("toggle",function(e){if(e.target.classList&&e.target.classList.contains("muf"))few=e.target.open},true);

// ---------- Log game: Who went first? (hidden input "fst", so the game in progress keeps it) ----------
function ask(){return '<div class="fsq"><input type="hidden" name="fst" value=""><b id="fstl">Who went first?</b><div class="segc" role="group" aria-labelledby="fstl"><button type="button" class="red" data-a="fst" data-v="red">Red</button><button type="button" class="blue" data-a="fst" data-v="blue">Blue</button><button type="button" data-a="fst" data-v="">Not sure</button></div><span class="mute">Optional. Stats use it to show if going first helps.</span></div>'}
function askUI(){var f=document.getElementById("gf"),i=f&&f.elements.fst;if(i)f.querySelectorAll("button[data-a=fst]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.v===i.value))})}
function setFst(v){var f=document.getElementById("gf"),i=f&&f.elements.fst;if(!i)return;i.value=v;askUI();i.dispatchEvent(new Event("change",{bubbles:true}))}
return{tab:function(){return tab0},tabs:tabs,page:function(p){return tab0==="m"?match(p):going(p)},firstOf:firstOf,ask:ask,askUI:askUI}})();
