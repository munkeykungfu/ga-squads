// Practice v AI: two picture guides, opened from buttons on the Practice page: how the squad tester works, and how the AI picks a turn.
// Drawn as HTML and SVG in the app's colours, so they work offline and in dark mode. Uses dlg from app.js.
// The scoring values come from the engine (W0); if think(), atkVal() or posVal() change in other ways, check the words here.
import{W0}from"./practice-engine.js";
const W=340,r1=v=>(Math.round(Math.abs(v)*10+1e-6)/10).toFixed(1);
const svg=(h,label,b)=>'<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="'+label+'">'+b+'</svg>';
const tx=(x,y,t,c="",a="start")=>'<text x="'+x+'" y="'+y+'" class="'+c+'" text-anchor="'+a+'">'+t+'</text>';
const box=(x,y,w,h,c,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" class="'+c+'"/>';
const ln=(a,b,c,d,k="pzgl")=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" class="'+k+'"/>';
// corners of a hex, from the top round to the right; k -1 goes left, n 4 is half a hex
const hex=(x,y,r,c,n=6,k=1)=>'<polygon class="'+c+'" points="'+Array.from({length:n},(_,i)=>(x+k*r*Math.sin(i*Math.PI/3)).toFixed(1)+","+(y-r*Math.cos(i*Math.PI/3)).toFixed(1)).join(" ")+'"/>';
const sec=(h,p,b)=>'<section><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':"")+b+'</section>';
// a 0 to 100% track with the likely range in gold and a line at 50%
const range=(a,b,t)=>'<div class="pgr"><p>'+t+'</p>'+svg(26,"Likely range "+Math.round(a)+"% to "+Math.round(b)+"%, with a line at 50%",box(0,8,W,10,"pzgt",5)+box(a*3.4,5,(b-a)*3.4,16,"pzgg")+ln(170,0,170,26,"pzgk"))+'</div>';

function tester(){
 let g=tx(112,14,"5 opponents","pzgb","middle")+'<text transform="translate(13 115) rotate(-90)" class="pzgb" text-anchor="middle">5 scenarios</text>';
 for(let r=0;r<5;r++)for(let c=0;c<5;c++){const x=40+c*36,y=43+r*36;g+=hex(x,y,16,"pzgr",4,-1)+hex(x,y,16,"pzgu",4)+ln(x,y-16,x,y+16,"pzgw")}
 [["5","opponents"],["× 5","scenarios"],["× 2","colours"],["× 6","games each"]].forEach((a,i)=>g+=tx(248,56+i*30,a[0],"pzgn","end")+tx(256,56+i*30,a[1],"pzgb"));
 g+=ln(214,160,332,160,"pzgk")+tx(248,186,"300","pzgn","end")+tx(256,186,"games","pzgb");
 // the ten faces of a die, for a unit that crits on cr or more
 const faces=cr=>{let d="";for(let i=1;i<=10;i++)d+=box((i-1)*34,0,31,34,i>=cr?"pzgg":i>3?"pzgz":"pzgt",6)+tx((i-1)*34+15.5,24,i,"pzgn"+(i>=cr?" pzon":i>3?" pzob":""),"middle");
  const e=(cr-1)*34;return svg(64,"1 to 3 miss, 4 to "+(cr-1)+" hit, "+cr+" to 10 are crits, which also hit",d+ln(0,42,99,42)+ln(102,42,e-3,42,"pzgk")+ln(e,42,337,42,"pzgo")+tx(49,60,"Miss","pzgb","middle")+tx((102+e)/2,60,"Hit","pzgb","middle")+tx((e+337)/2,60,"Crit","pzgb","middle"))};
 let h="",sum=0;[1,6,15,20,15,6,1].forEach((n,k)=>{const p=n*.7**k*.3**(6-k),H=Math.max(2,p*330);if(k>3)sum+=p;h+=box(k*49+3,130-H,40,H,k>3?"pzgg":"pzgs")+tx(k*49+23,124-H,p<.005?"&lt;1%":Math.round(p*100)+"%","pzgb","middle")+tx(k*49+23,148,k,"pzgb","middle")});
 h+=ln(0,130,W,130,"pzgk")+tx(170,168,"Number of hits from 6 dice","pzgm","middle");
 return sec("It plays every match-up equally","An example: one squad against 5 opponents, on 5 scenarios, as Red and as Blue.",svg(208,"5 opponents times 5 scenarios times 2 colours times 6 games each is 300 games",g))
 +sec("The AI plays both sides","The Normal AI plays your squad and the opponent’s. Every game gets new dice, card draws and Upgrades.",'<ol><li>The Timeline says which unit is next.</li><li>The AI scores its possible turns.</li><li>It plays the best one, with real random dice.</li></ol><p>That repeats until the game is over, then the winner is counted.</p>')
 +sec("Each attack uses the dice odds","With no Accuracy changes, 7 of the 10 faces hit, so each die has a 70% chance.",'<h4>Most units crit on 9 or 10</h4>'+faces(9)+'<h4>Wing Gundam Zero crits on 7 to 10</h4>'+faces(7)+'<p>Its Zero System makes 7s and 8s count as crits. It still hits 70% of the time, but crits twice as often: 40% of dice instead of 20%.</p><p>A crit also sets off the weapon’s crit effect, such as extra damage. The AI adds that to the attack’s value, along with abilities that turn dice into crits, like Gundam’s Newtype Reflexes.</p>'+'<h4>Can 6 dice defeat a unit with 3 HP and 1 Shield?</h4><p>The Shield stops one hit, so it takes 4. Add up the gold bars: about a '+Math.round(sum*100)+'% chance, before any crit effect.</p>'+svg(172,"Chance of each number of hits: 4 hits 32%, 5 hits 30%, 6 hits 12%",h)+'<p>The AI uses these odds to choose an attack. The attack itself is then rolled with random dice.</p>')
 +sec("More games give a surer answer","If a squad wins 60% of its test games, its real win rate is probably somewhere in the gold range. The line is 50%.",range(50.2,69.1,"<b>100 games:</b> 50% to 69%")+range(54.4,65.4,"<b>300 games:</b> 54% to 65%")+range(56.9,63,"<b>1,000 games:</b> 57% to 63%"))
 +sec("What the verdict means","It depends on which side of 50% the whole gold range falls. These are 300-game tests.",range(54.4,65.4,"<b>Won 60%:</b> wins more often than not")+range(42.4,53.6,"<b>Won 48%:</b> too close to call")+range(29.8,40.6,"<b>Won 35%:</b> loses more often than not"))
 +sec("Get the most from it","",'<ul><li>Use it to compare two versions of a squad, with the same settings and 1,000 games.</li><li>The result shows how the squad does in the AI’s hands, not yours.</li><li>On Operation Star One, Zeon wins only about 1 game in 3 with the recommended squads. Compare Zeon squads with that, not with 50%.</li></ul>')}

function turn(){
 const at=(c,r)=>[38+c*48+(r%2?24:0),30+r*42],on=new Set("1,0 2,0 3,0 1,1 2,1 3,1 4,1 1,2 2,2 3,2 4,2 1,3 2,3 3,3 1,4 2,4 3,4".split(" "));let m="";
 for(let r=0;r<5;r++)for(let c=0;c<6;c++){const k=c+","+r;m+=hex(...at(c,r),25,k==="4,0"?"pzgg":on.has(k)?"pzgh":"pzgt")}
 const tok=(c,r,k,t)=>{const[x,y]=at(c,r);return'<circle cx="'+x+'" cy="'+y+'" r="16" class="'+k+'"/>'+tx(x,y+5,t,"pzgb pzob","middle")};
 m+=tok(2,2,"pzgu","AI")+tok(5,2,"pzgr","")+tok(4,3,"pzgr","")+tx(at(4,0)[0],at(4,0)[1]+5,"2 VP","pzgb pzon","middle");
 const S=[["Defeat a unit","its VP + 2.2, × the chance of doing it",1],["Damage a unit","share of its HP removed × its VP × "+W0.dmg,1],["Take an Objective","its VP × "+W0.obj*1.5+" in the first Phase, × "+W0.obj+" later",1],["Hold an Objective","0.8 if it is already yours",1],["Pick something up",W0.up+" for an Upgrade, "+W0.en+" for Energy",1],["Hit a Garrison","up to 2",1],["Spend Timeline",W0.tl+" for each point"],["Use a card","about "+W0.card],["Stand in danger","more for each enemy that can reach it"]];
 const E=[["Defeat","40% × 6.2",.4*6.2],["Damage","share of HP",.6*2/5*4*W0.dmg],["Timeline","3 × "+W0.tl,-3*W0.tl],["Objective","2 VP × "+W0.obj*1.5,2*W0.obj*1.5]];let run=0,w="";const X=v=>98+v*60;
 E.forEach((a,i)=>{const y=i*44,s=run;run+=a[2];const hi=Math.max(s,run);w+=tx(0,y+17,a[0],"pzgb")+tx(0,y+33,a[1],"pzgm")+box(X(Math.min(s,run)),y+7,Math.abs(a[2])*60,22,a[2]<0?"pzgr":"pzgg")+tx(X(hi)+6,y+23,(a[2]<0?"−":"+")+r1(a[2]),"pzgb")+ln(X(run),y+29,X(run),y+51,"pzgk")});
 w+=tx(0,201,"Turn score","pzgb")+box(X(0),183,run*60,28,"pzgz")+tx(X(run)+6,205,r1(run),"pzgn")+ln(X(0),0,X(0),216,"pzgk");
 const V=[2.9,2.6,2.2,1.7,1.1,.6,.1,-1.2],lv=(n,f,t)=>'<h4>'+n+'</h4>'+svg(52,V.filter((_,i)=>f(i)).length+" of the 8 example turns are marked",V.map((v,i)=>box(i*43,50-(v+2)*10,37,(v+2)*10,f(i)?"pzgg":"pzgt")).join("")+ln(0,51,W,51,"pzgk"))+'<p>'+t+'</p>';
 return sec("First, it lists its options","The Timeline decides which unit goes. From every gold hex the unit could move to, the AI checks each attack, Rescue and Energize. Enemies are red.",svg(228,"A board with the AI’s unit, the hexes it can move to, a 2 VP Objective and two enemies",m)+'<p>It also tries acting before moving, Dashing, and using up to 3 abilities or cards first.</p>')
 +sec("Then it scores each one","Every gain and cost is turned into VP, so different turns can be compared. These are the main ones.",'<ul class="pgs">'+S.map(a=>'<li class="'+(a[2]?"up":"dn")+'"><i aria-hidden="true">'+(a[2]?"+":"−")+'</i><span><b>'+a[0]+'</b> <span class="pgv">'+(a[2]?"adds":"takes off")+'</span> '+a[1]+'</span></li>').join("")+'</ul>')
 +sec("One turn, added up","A made-up example. The unit attacks for 3 Timeline, with a 40% chance to defeat a 4 VP unit that has 5 HP. If it fails, it averages 2 damage. It ends on a 2 VP Objective in the first Phase.",svg(218,E.map(a=>a[0]+(a[2]<0?" minus ":" plus ")+r1(a[2])).join(", ")+". Turn score "+r1(run),w))
 +sec("The level decides which turn it plays","Each bar is a possible turn, best first. Gold marks the ones that level might play.",lv("Easy",i=>V[i]>V[0]-3,"Picks at random from turns within 3 VP of the best.")+lv("Normal",i=>!i,"Always plays the best score. The squad tester uses this level for both sides.")+lv("Hard",i=>i<6,"Takes its 6 best turns, plays each one forward up to 6 more turns in up to 12 possible futures, then chooses."))
 +sec("What it can’t do","",'<ul><li>It never looks at your hand. When it tests a card, it shuffles the cards and Upgrades it shouldn’t know about.</li><li>Easy and Normal don’t plan ahead. They won’t set up a combo for later or expect your reply.</li><li>The VP values were set by hand, so its favourite turn isn’t always the best one.</li></ul>')}

const G={test:["How the squad tester works",tester],turn:["How the AI picks a turn",turn]};
export const guides=()=>'<div class="acts pgb" role="group" aria-label="Guides">'+["test","turn"].map(k=>'<button class="sec" data-prgd="'+k+'">'+G[k][0]+'</button>').join("")+'</div>';
export function guide(k){const g=G[k];if(!g)return;dlg(g[0],'<div class="gh"><strong>'+g[0]+'</strong><button class="sm" data-a="lbx">Close</button></div><div class="pgd">'+g[1]()+'<div class="acts"><button class="sec" data-prgd="'+(k==="test"?"turn":"test")+'">'+G[k==="test"?"turn":"test"][0]+'</button></div></div>');
 const c=document.querySelector("#lb [data-a=lbx]");if(c)c.focus({preventScroll:true})}
