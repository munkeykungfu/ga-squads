var K="gat1",SEED=["Char’s Zaku II (MS-06S) [ST01-U04]","Darilbalde (MD-0064) [EX02-U03]","Delta Plus (MSN-001A1) [EX01-U03]","Guncannon (RX-77-2) [PA01-U02]","Gundam (RX-78-2) [PA01-U01]","Gundam (RX-78-2) [ST01-U01]","Gundam Aerial (XVX-016) [EX02-U01]","Gundam Barbatos Lupus Rex (ASW-G-08) [ST01-U03]","Gundam Epyon (EW) (OZ-13MS) [ST01-U05]","Gundam Pharact (FP/A-77) [EX02-U02]","Gundam Vidar (ASW-G-XX) [ST01-U06]","Guntank (RX-75) [PA01-U03]","Torohachi (TOLRO-800) [EX01-U02]","Unicorn Gundam (Destroy Mode) (RX-0) [EX01-U01]","Wing Gundam Zero (EW) (XXXG-00W0) [ST01-U02]"];
var SC=["Sleeping Leviathan","Azure Fang","Operation Lockdown","Operation Gravedigger","Operation Shattered Vortex"];
var S={lib:{u:SEED,t:[],s:SC.slice()},games:[],squads:[]},tab="home",arm="";
try{var x0=JSON.parse(localStorage.getItem(K)||"null");if(x0&&x0.lib&&x0.games)S=x0}catch(e){}
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var say=function(m){$("#msg").textContent=m};
var today=function(){return new Date().toLocaleDateString("sv")};
function save(){try{localStorage.setItem(K,JSON.stringify(S));if(window.GAsync)GAsync.changed()}catch(e){say("Saving isn’t available in this browser. Use Download backup file on the Sync and backup page.")}}
function opts(id,a){return '<datalist id="'+id+'">'+a.map(function(x){return '<option value="'+esc(x)+'">'}).join("")+"</datalist>"}
function lines(v){var r=[];v.split("\n").forEach(function(x){x=x.trim();if(x&&r.indexOf(x)<0)r.push(x)});return r}
function ago(){return Date.now().toString(36)}
function abc(a){return a.slice().sort(function(x,y){return x.localeCompare(y)})}
function abcBy(a,k){return a.slice().sort(function(x,y){return String(x[k]||"").localeCompare(String(y[k]||""),undefined,{sensitivity:"base",numeric:true})})} // A to Z by a name field
var TAC=["EX02-T09|Interception|R","EX02-T08|Linked Strike|R","EX02-T07|BIT Shield|R","EX02-T06|Interference Pattern|C","EX02-T05|Drone Assault|C","EX02-T04|Dismantle|C","EX02-T03|Ísvara Assault|C","EX02-T02|Cold Silence|C","EX02-T01|Bit Assault|C","EX01-T09|Grunt’s Guard|R","EX01-T08|Target Reacquisition|R","EX01-T07|Special OPs|C","EX01-T06|Salvage Systems|C","EX01-T05|On-Site Integration|C","EX01-T04|Full System Burn|C","EX01-T03|Swift Appropriation|C","EX01-T02|Critical Rescue|C","EX01-T01|Psycho-Frame Overload|C","PA01-T09|Interference|R","PA01-T08|Counter Attack|R","PA01-T07|Systematic Elimination|C","PA01-T06|Breaker Sweep|C","PA01-T05|Sayla’s Encouragement|R","PA01-T04|Formative Strength|R","PA01-T03|Bulwark Siege|C","PA01-T02|All In|C","PA01-T01|Protective Shot|R","DX01-T36|N Field Defense|R","DX01-T35|Kycilia’s Final Stand|C","DX01-T34|Casval’s Vengeance|C","DX01-T33|N Field Assault|C","DX01-T32|Amuro’s Guidance|C","DX01-T31|Hyperspeed|C","DX01-T30|Underdog Strike|R","DX01-T29|Shoulder Bash|C","DX01-T28|Focus|C","DX01-T27|Zeon Fortification|R","DX01-T26|Zaku Ambush Tactics|R","DX01-T25|Colony Suppression|R","DX01-T24|Zeonic Devotion|C","DX01-T23|Through the Debris|C","DX01-T22|Guerrilla Tactics|C","DX01-T21|Clean Shot|C","DX01-T20|Oggo Reinforcements|C","DX01-T19|Minefield Cascade|C","DX01-T18|Dominion of Zeong|C","DX01-T17|Three-Pronged Assault|A","DX01-T16|Veteran Swing|R","DX01-T15|Defensive Matrix|R","DX01-T14|Patch System|C","DX01-T13|Contest Ground|C","DX01-T12|Formation Defense|R","DX01-T11|Federation Shield|R","DX01-T10|Federation Fire|R","DX01-T09|White Base Support|C","DX01-T08|Three Man Team|C","DX01-T07|Pin Down|C","DX01-T06|Federation Advance|C","DX01-T05|Ball Reinforcements|C","DX01-T04|Bold Stand|R","DX01-T03|Dig In|C","DX01-T02|Cowardly Reflex|R","DX01-T01|Last Shooting|R","ST01-T18|Strikethrough|R","ST01-T17|Neutralize|R","ST01-T16|Limiter Release|R","ST01-T15|Renewed Power|C","ST01-T14|Ghost Step|C","ST01-T13|Armor Upgrade|C","ST01-T12|Claiming Vengeance|A","ST01-T11|War Edge|A","ST01-T10|Crimson Execution|C","ST01-T09|Quick Block|R","ST01-T08|Breaking Blow|R","ST01-T07|Thrust Boosters|C","ST01-T06|Hero’s Might|C","ST01-T05|Field Engineers|C","ST01-T04|Armor Shatter|C","ST01-T03|Iron-Blooded Tenacity|R","ST01-T02|Sacrificial Overload|R","ST01-T01|Epic Shot|A"];
var TY={},SEEDT=[],EM={A:"🟥 ",C:"🟦 ",R:"🟧 "};
TAC.forEach(function(r){r=r.split("|");var n=r[1]+" ("+r[0]+")";TY[n]=r[2];SEEDT.push(n)});
SEEDT.sort(function(a,b){return a.localeCompare(b)});
function ty(n){return Object.prototype.hasOwnProperty.call(TY,n)?TY[n]:""}
function upk(n){var m=/ \[([A-Z0-9]+-U\d+A?)\]$/.exec(n);return m?m[1]:""}
function up(n){var k=upk(n);return k?esc(n.slice(0,n.length-k.length-3))+' <span class="pill">'+k+"</span>":esc(n)}
function plist(){var a=(S.lib.p||[]).slice();S.games.forEach(function(g){[g.red.p,g.blue.p].forEach(function(n){if(n&&n!=="Red"&&n!=="Blue"&&a.indexOf(n)<0)a.push(n)})});return a.sort(function(x,y){return x.localeCompare(y)})}
function selP(c){return '<select name="'+c+'p" aria-label="Player"><option value="">Choose player</option>'+plist().map(function(x){return '<option>'+esc(x)+'</option>'}).join("")+'<option value="__new">Add new player…</option></select>'}
var CTS="EX02-T08 Asticassia;EX02-T07 Asticassia;EX02-T06 Asticassia;EX02-T05 Asticassia;EX02-T04 Asticassia;EX02-T03 Frontline Duelist;EX02-T02 Silent Hunter;EX02-T01 Protective Heroine;EX01-T08 Londo Bell;EX01-T07 Londo Bell;EX01-T06 Londo Bell;EX01-T05 Londo Bell;EX01-T04 Londo Bell;EX01-T03 Rapid Response;EX01-T02 Petite Mobile Suit;EX01-T01 Laplace’s Guardian;PA01-T05 Earth Federation;PA01-T04 Earth Federation;PA01-T03 Battlefield Bombarder;PA01-T02 In Position;PA01-T01 Elite Mobile Suit;DX01-T36 Zeon;DX01-T35 Zeon;DX01-T34 Zeon’s Final Weapon;DX01-T33 Earth Federation;DX01-T32 Earth Federation;DX01-T31 Committed to the End;DX01-T27 Zeon;DX01-T26 Zeon;DX01-T25 Zeon;DX01-T24 Zeon;DX01-T23 Zeon;DX01-T22 Zeon;DX01-T21 Zeon;DX01-T20 Last Reserves;DX01-T19 Minefield Architect;DX01-T18 Zeon’s Final Weapon;DX01-T17 Charging Bulwark;DX01-T16 Early Prototype;DX01-T12 Earth Federation;DX01-T11 Earth Federation;DX01-T10 Earth Federation;DX01-T09 Earth Federation;DX01-T08 Earth Federation;DX01-T07 Earth Federation;DX01-T06 Earth Federation;DX01-T05 Tactical Pod;DX01-T04 Federation Backbone;DX01-T03 Long-Range Support;DX01-T02 Bastion of Fire;DX01-T01 Committed to the End;ST01-T12 Cold Justice;ST01-T11 Crimson Cataclysm;ST01-T10 Fast Encounter;ST01-T03 Final Stand;ST01-T02 Wing of Destruction;ST01-T01 Legendary Hero";
var UTS="Char’s Zaku II (MS-06S)|Fast Encounter,Char Aznable,Zeon;Darilbalde (MD-0064)|Frontline Duelist,Guel Jeturk,Asticassia;Delta Plus (MSN-001A1)|Rapid Response,Riddhe Marcenas,Earth Federation,Londo Bell;Guncannon (RX-77-2)|In Position,Kai Shiden,Earth Federation;Gundam (RX-78-2, PA01-U01)|Elite Mobile Suit,Amuro Ray,Earth Federation;Gundam (RX-78-2, ST01-U01)|Legendary Hero,Amuro Ray,Earth Federation;Gundam Aerial (XVX-016)|Protective Heroine,Suletta Mercury,Asticassia;Gundam Barbatos Lupus Rex (ASW-G-08)|Final Stand,Mikazuki Augus,Tekkadan;Gundam Epyon (EW) (OZ-13MS)|Crimson Cataclysm,Zechs Merquise,White Fang,OZ;Gundam Pharact (FP/A-77)|Silent Hunter,Elan Ceres,Asticassia;Gundam Vidar (ASW-G-XX)|Cold Justice,Vidar,Gjallarhorn;Guntank (RX-75)|Battlefield Bombarder,Hayato Kobayashi,Earth Federation;Torohachi (TOLRO-800)|Petite Mobile Suit,Civilian,Earth Federation,Mass Produced;Unicorn Gundam (Destroy Mode) (RX-0)|Laplace’s Guardian,Banagher Links,Civilian,Earth Federation,Londo Bell;Wing Gundam Zero (EW) (XXXG-00W0)|Wing of Destruction,Heero Yuy,G Team";
var CT={},UT={};
CTS.split(";").forEach(function(s){var i=s.indexOf(" ");CT[s.slice(0,i)]=s.slice(i+1)});
UTS.split(";").forEach(function(s){var p=s.split("|");UT[p[0]]=p[1].split(",")});
var OLDU=["Char’s Zaku II (MS-06S)","Darilbalde (MD-0064)","Delta Plus (MSN-001A1)","Guncannon (RX-77-2)","Gundam (RX-78-2, PA01-U01)","Gundam (RX-78-2, ST01-U01)","Gundam Aerial (XVX-016)","Gundam Barbatos Lupus Rex (ASW-G-08)","Gundam Epyon (EW) (OZ-13MS)","Gundam Pharact (FP/A-77)","Gundam Vidar (ASW-G-XX)","Guntank (RX-75)","Torohachi (TOLRO-800)","Unicorn Gundam (Destroy Mode) (RX-0)","Wing Gundam Zero (EW) (XXXG-00W0)"];
OLDU.forEach(function(o,i){UT[SEED[i]]=UT[o]});
var SEED15=SEED.slice();
[["Musai [DX01-U12]","Light Cruiser,Zeon,Carrier"],["Oggo (MP-02A) [DX01-U11]","Last Reserves,Zeon,Mass Produced"],["Zaku Minelayer (MS-06F) [DX01-U10]","Minefield Architect,Zeon"],["Zeong Head (MSN-02) [DX01-U09A]","Zeon\u2019s Final Weapon,Char Aznable,Zeon"],["Zeong (MSN-02) [DX01-U09]","Zeon\u2019s Final Weapon,Char Aznable,Zeon"],["Rick Dom (MS-09R) [DX01-U08]","Charging Bulwark,Zeon,Mass Produced"],["Zaku I (MS-05B) [DX01-U07]","Early Prototype,Zeon,Mass Produced"],["White Base (SCV-70) [DX01-U06]","Trojan Horse,Bright Noa,Earth Federation,Carrier"],["Ball (RB-79) [DX01-U05]","Tactical Pod,Earth Federation,Mass Produced"],["GM (RGM-79) [DX01-U04]","Federation Backbone,Earth Federation,Mass Produced"],["Guntank (RX-75) [DX01-U03]","Long-Range Support,Hayato Kobayashi,Earth Federation"],["Guncannon (RX-77-2) [DX01-U02]","Bastion of Fire,Kai Shiden,Earth Federation"],["Gundam (RX-78-2) [DX01-U01]","Committed to the End,Amuro Ray,Earth Federation"]].forEach(function(r){UT[r[0]]=r[1].split(",");SEED.push(r[0])});
SEED.sort(function(a,b){return a.localeCompare(b)});
function ctr(n){var m=/\(([A-Z0-9]+-T\d+)\)$/.exec(n);return m&&CT[m[1]]||""}
function selT(n,a,ph){return '<select name="'+n+'" data-k="t" aria-label="'+esc(ph)+'"><option value="">'+esc(ph)+'</option>'+a.map(function(x,k){var t=ty(x);return '<option value="'+esc(x)+'" data-t="'+t+'" data-r="'+esc(ctr(x))+'" data-l="'+esc((EM[t]||"")+x)+'" data-n="'+esc(x)+'" data-i="'+k+'">'+(EM[t]||"")+esc(x)+'</option>'}).join("")+'</select>'}
// Log game scenario dropdown: each scenario's size after its name ("Operation Lockdown · 3v3"); hand-typed names with no known size get none
function scnSel(){return '<select name="s" aria-label="Choose scenario"><option value="">Choose scenario</option>'+abc(S.lib.s).map(function(x,k){var z=scnSz(x);return '<option value="'+esc(x)+'" data-n="'+esc(x)+'" data-i="'+k+'">'+esc(x)+(z?" · "+z+"v"+z:"")+'</option>'}).join("")+SM.options()+'</select>'}
function sel(n,a,ph){return '<select name="'+n+'" aria-label="'+esc(ph)+'"><option value="">'+esc(ph)+'</option>'+a.map(function(x,k){return '<option value="'+esc(x)+'" data-n="'+esc(x)+'" data-i="'+k+'">'+esc(x)+'</option>'}).join("")+'</select>'}
function vSt(){
 var G=S.games.filter(stG);
 if(!G.length)return '<h2>Stats</h2><p class="empty">'+(!S.games.length?"Stats appear once you have logged a game.":spf?"No games for this player"+(sft?" of this type":"")+" yet.":"No games of this type yet.")+'</p>';
 var P={},U={},T={},Z={},tv=0,tn=0,rw=0,bw=0,dw=0,ow=0,ol=0,od=0;
 var bump=function(m,k,w){if(!k)return{v:0,vn:0};var o=m[k]||(m[k]={n:0,w:0,v:0,vn:0});o.n++;if(w)o.w++;return o};
 G.forEach(function(g){var w=win(g),a=g.red.v,b=g.blue.v;
  if(w==="red")rw++;else if(w==="blue")bw++;else if(w==="draw")dw++;
  if(spf){var mc=g.red.p===spf?"red":"blue";if(w===mc)ow++;else if(w==="draw")od++;else if(w)ol++}
  ["red","blue"].forEach(function(c){var s=g[c];if(spf&&s.p!==spf){bump(P,s.p,w&&w!=="draw"&&w!==c);return}if(spf&&c!==mc)return;var o=spf?{}:bump(P,s.p,w===c);
   if(typeof s.v==="number"){if(!spf){o.v+=s.v;o.vn++}tv+=s.v;tn++}
   s.u.concat(s.cr?[s.cr]:[]).forEach(function(n){bump(U,n,w===c)});var rp=s.pl&&s.pl.slice();s.t.forEach(function(n){var o=bump(T,n,w===c);if(!rp)return;o.r=(o.r||0)+1;var j=rp.indexOf(n);if(j>=0){rp.splice(j,1);o.p=(o.p||0)+1;if(w===c)o.pw=(o.pw||0)+1}})});
  var k=g.s||"No scenario",z=Z[k]||(Z[k]={n:0,v:0,vn:0,wv:0,m:0,bn:0});z.n++;
  if(typeof a==="number"&&typeof b==="number"){z.v+=a+b;z.vn+=2;z.wv+=Math.max(a,b);z.m+=Math.abs(a-b);z.bn++}});
 var f1=function(x){return String(Math.round(x*10)/10)},pc=function(a,b){return b?Math.round(a/b*100):0};
 var rank=function(m,k,fn){return Object.keys(m).map(function(n){return[n,m[n]]}).sort(fn||function(a,b){return b[1].n-a[1].n||a[0].localeCompare(b[0])}).slice(0,k)};
 var bar=function(l,p,t,c){return '<div class="br"><div class="bl">'+l+'</div><div class="bt"><i class="'+(c||"")+'" style="width:'+Math.max(3,p)+'%"></i></div><div class="bv">'+t+"</div></div>"};
 var tile=function(v,l,s){return '<div class="tile"><b'+(s?' class="s"':"")+">"+v+"</b><span>"+l+"</span></div>"};
 var zr=rank(Z,99),named=zr.filter(function(e){return e[0]!=="No scenario"}),zm=zr[0][1].n;
 var pr=rank(P,99,function(a,b){return b[1].w-a[1].w||b[1].n-a[1].n||a[0].localeCompare(b[0])});
 var ur=rank(U,15),um=ur.length?ur[0][1].n:1,tr=rank(T,12),tm=tr.length?tr[0][1].n:1;
 var pt=Object.keys(T).filter(function(n){return T[n].p}).map(function(n){return[n,T[n]]}).sort(function(a,b){return b[1].p-a[1].p||a[0].localeCompare(b[0])}).slice(0,12),ptm=pt.length?pt[0][1].p:1;
 var me=esc(spf);
 return '<h2>Stats</h2>'+(spf?'<p class="rec">'+me+": "+ow+" won, "+ol+" lost"+(od?", "+od+" drawn":"")+'</p>':"")+'<div class="tiles">'+tile(G.length,"Games logged")+(spf?tile(pc(ow,G.length)+"%","Games won"):tile(Object.keys(P).length,"Players"))+tile(tn?f1(tv/tn):"n/a",spf?"Avg VP":"Avg VP per player")+tile(named.length?esc(named[0][0]):"n/a","Most played scenario",1)+"</div>"
 +'<div class="sp"><div class="spb"><i class="r" style="flex:'+rw+'"></i><i class="d" style="flex:'+dw+'"></i><i class="b" style="flex:'+bw+'"></i></div><p>Red won '+rw+", Blue won "+bw+(dw?", drawn "+dw:"")+"</p></div>"
 +"<h2>Scenarios</h2><div class=\"zg\">"+zr.map(function(e){var z=e[1];return '<div class="zc"><div class="zt"><strong>'+scLink(e[0])+"</strong><span>"+z.n+(z.n===1?" game":" games")+'</span></div><div class="bt"><i style="width:'+Math.max(3,pc(z.n,zm))+'%"></i></div><div class="zs"><div><b>'+(z.vn?f1(z.v/z.vn):"n/a")+"</b><span>Avg VP per player</span></div><div><b>"+(z.bn?f1(z.wv/z.bn):"n/a")+"</b><span>Avg winning VP</span></div><div><b>"+(z.bn?f1(z.m/z.bn):"n/a")+"</b><span>Avg margin</span></div></div></div>"}).join("")+"</div>"
 +(spf?(pr.length?"<h2>Opponents</h2><div class=\"bars\">"+pr.map(function(e){var o=e[1];return bar(esc(e[0]),pc(o.w,o.n),me+" won "+o.w+" of "+o.n+" ("+pc(o.w,o.n)+"%)")}).join("")+"</div>":""):"<h2>Players</h2><div class=\"bars\">"+pr.map(function(e){var o=e[1];return bar(esc(e[0]),pc(o.w,o.n),o.w+" of "+o.n+" won ("+pc(o.w,o.n)+"%)"+(o.vn?", avg "+f1(o.v/o.vn)+" VP":""))}).join("")+"</div>")
 +"<h2>Units</h2><div class=\"bars\">"+ur.map(function(e){var o=e[1];return bar(up(e[0]),pc(o.n,um),o.n+" fielded, "+pc(o.w,o.n)+"% wins")}).join("")+"</div>"
 +"<h2>Tactics cards</h2>"+(tr.length?'<div class="bars">'+tr.map(function(e){var o=e[1];return bar(esc(e[0]),pc(o.n,tm),o.n+" in decks"+(o.r?", played "+(o.p||0)+" of "+o.r+" ("+pc(o.p||0,o.r)+"%)":""),ty(e[0])?"ty-"+ty(e[0]):"")}).join("")+"</div>":'<p class="empty">No tactics cards logged yet.</p>')
 +(pt.length?"<h2>Most played tactics cards</h2><div class=\"bars\">"+pt.map(function(e){var o=e[1];return bar(esc(e[0]),pc(o.p,ptm),o.p+" played, "+pc(o.pw||0,o.p)+"% wins when played",ty(e[0])?"ty-"+ty(e[0]):"")}).join("")+'</div><p class="mute">Played counts only include games where Played was ticked for at least one card.</p>':'')
 +(spf?'<p class="mute">Units, tactics cards, squads and VP only count '+me+'’s side of each game.</p>':"")+'<p class="mute">Win counts only include games with a winner. VP averages only include games where both scores were recorded.</p>'}

var dbL=[],dbq="",dbk="all",dbt="",dbs="",FAC=["Asticassia","Londo Bell","Earth Federation","Zeon"];
function dbAll(){var a=[];
 SEED.forEach(function(n){var k=upk(n);a.push({k:k,t:"u",name:n.replace(/ \[.*\]$/,""),tr:(UT[n]||[]).map(function(x,i){return{n:x,f:i?"w":"k"}}),img:"img/"+k+".jpg"})});
 var c=TAC.map(function(r){r=r.split("|");return{k:r[0],t:"t",name:r[1],ct:r[2],tr:CT[r[0]]?[{n:CT[r[0]],f:FAC.indexOf(CT[r[0]])>=0?"w":"k"}]:[],img:"img/"+r[0]+".jpg"}});
 c.sort(function(x,y){return x.name.localeCompare(y.name)});
 var x=[];if(window.CV)Object.keys(window.CD||{}).forEach(function(k){if(CV.isTok(k))x.push({k:k,t:"x",name:CD[k].name,tr:[],img:CV.tokImg(k)})});return a.concat(c,x)}
function setSel(){var c={};dbAll().forEach(function(e){var s=e.k.split("-")[0];c[s]=(c[s]||0)+1});return '<select id="ds" aria-label="Set"><option value="">All sets</option>'+Object.keys(c).sort().map(function(s){return '<option value="'+s+'"'+(dbs===s?" selected":"")+'>'+s+" ("+c[s]+")</option>"}).join("")+'<option value="mine"'+(dbs==="mine"?" selected":"")+'>My collection</option></select>'}
function vDb(){
 var seg=function(v,l){return '<button class="sm seg" data-a="dbk" data-v="'+v+'" aria-pressed="'+(dbk===v)+'">'+l+"</button>"};
 var tp=function(v,l){return '<button class="sm seg ty-'+v+'" data-a="dbt" data-v="'+v+'" aria-pressed="'+(dbt===v)+'">'+l+"</button>"};
 return '<h2>Database</h2><div class="srow"><label>Search by name, pack number, trait or card text<input id="dq" type="search" value="'+esc(dbq)+'" placeholder="For example: Asticassia, ST01, Zaku, repair" autocomplete="off"></label><label>Set'+setSel()+'</label></div><div class="flt">'+seg("all","All")+seg("u","Units")+seg("t","Tactics cards")+seg("x","Tokens")+'<span class="sepr"></span>'+tp("A","Attack")+tp("C","Command")+tp("R","Response")+'<button class="sm" data-a="dbc">Clear</button><span id="cnt" class="mute"></span></div><div id="gal" class="gg"></div>'}
function dbRender(){
 var all=dbAll(),q=dbq.toLowerCase().split(/[\s,]+/).filter(Boolean),TN={A:"Attack",C:"Command",R:"Response"};
 var L=all.filter(function(e){
  if(dbk==="u"&&e.t!=="u")return false;if(dbk==="t"&&e.t!=="t")return false;if(dbk==="x"&&e.t!=="x")return false;if(dbt&&e.ct!==dbt)return false;if(dbs==="mine"?!(e.t==="x"?setCopies(setOf(e.k)):owned(e.t==="u"?e.name+" ["+e.k+"]":e.name)):dbs&&e.k.split("-")[0]!==dbs)return false;
  var h=(e.name+" "+e.k+" "+e.tr.map(function(x){return x.n}).join(" ")+" "+(window.CV?CV.words(e.k):"")).toLowerCase();return q.every(function(w){return h.indexOf(w)>=0})});
 $("#cnt").textContent="Showing "+L.length+" of "+all.length;dbL=L.map(function(e){return e.k});
 $("#gal").innerHTML=L.length?L.map(function(e){
  return '<article class="gc'+(e.ct?" ty-"+e.ct:"")+'"><button class="gi" data-a="dbo" data-k="'+e.k+'" aria-label="Enlarge '+esc(e.name)+'"><img alt="'+esc(e.name)+'" decoding="async" loading="lazy" src="'+e.img+'"></button><div class="gn"><b>'+esc(e.name)+'</b><span class="pill">'+e.k+'</span></div>'+ustat(e.k)+'<div class="gtg">'+(e.ct?'<span class="tl">'+TN[e.ct]+"</span>":"")+e.tr.map(function(x){return '<button class="tg '+x.f+'" data-a="dtr" data-v="'+esc(x.n)+'">'+esc(x.n)+"</button>"}).join("")+(window.ERR?ERR.tag(e.k):"")+"</div></article>"}).join(""):'<p class="empty">Nothing matches. Try a different name, pack number, trait or card text.</p>'}
function ustat(k){var c=window.CD&&CD[k];return c&&c.hp!=null?'<p class="ust">HP '+c.hp+" · VP "+c.vp+(c.tl!=null?" · TL "+c.tl:"")+"</p>":""}
function lbx(){if(window.PRT)PRT.clear();var x=$("#lb");if(x){x.remove();if(x.classList.contains("cv")&&history.state&&history.state.cv)history.back()}}
function lb(k){var e=dbAll().filter(function(x){return x.k===k})[0];if(!e)return;lbx();var d=document.createElement("div");d.id="lb";d.setAttribute("role","dialog");d.setAttribute("aria-label",e.name);
 d.innerHTML='<div class="lbi"><img alt="'+esc(e.name)+'" loading="lazy" src="'+e.img+'"><p><b>'+esc(e.name)+'</b> <span class="pill">'+e.k+'</span></p><p class="mute">'+(e.tr.length?e.tr.map(function(x){return '<span class="tg '+x.f+'">'+esc(x.n)+"</span>"}).join(" "):"No trait")+'</p><button class="sm" data-a="lbx">Close</button></div>';document.body.appendChild(d)}
S.squads=S.squads||[];S.tsq=S.tsq||[];S.lib.p=S.lib.p||[];S.del=S.del||{};
function now(){return Date.now()}
function mergeData(a,b){var del={},k;[a.del||{},b.del||{}].forEach(function(d){for(k in d)if(!(del[k]>=d[k]))del[k]=d[k]});
 var un=function(x,y){var m={},o=[];(x||[]).concat(y||[]).forEach(function(it){var c=m[it.id];if(!c){m[it.id]=it;o.push(it.id)}else if((it.m||0)>(c.m||0))m[it.id]=it});return o.map(function(i){return m[i]}).filter(function(it){return!(del[it.id]>=(it.m||0))})};
 var r=JSON.parse(JSON.stringify((b.libm||0)>(a.libm||0)?b:a));r.games=un(a.games,b.games);r.squads=un(a.squads,b.squads);r.tsq=un(a.tsq,b.tsq);if(a.ev||b.ev)r.ev=EL.merge(un(a.ev,b.ev),a.ev,b.ev);r.del=del;if(a.cc||b.cc){r.cc={u:un((a.cc||{}).u,(b.cc||{}).u),t:un((a.cc||{}).t,(b.cc||{}).t),s:un((a.cc||{}).s,(b.cc||{}).s)};if(window.CW)CW.fixNos(r)}
 var ca=a.col||{},cb=b.col||{};if(a.col||b.col)r.col=JSON.parse(JSON.stringify((cb.m||0)>(ca.m||0)?cb:ca));
 r.lib.p=(a.lib.p||[]).slice();(b.lib.p||[]).forEach(function(n){if(r.lib.p.indexOf(n)<0)r.lib.p.push(n)});if(!r.sv1)sv1(r);if(!r.dx5)dx5(r);return r}
// adds Operation Shattered Vortex to the scenario list. It doesn't touch libm, so it never makes this device's lists win a sync over newer edits from another device;
// mergeData runs it again in case the newer side is still on an older version.
function sv1(x){if(x.lib.s.indexOf("Operation Shattered Vortex")<0)x.lib.s.push("Operation Shattered Vortex");x.sv1=1}
// adds the two DX01 5v5 Carrier scenarios (same rules as sv1)
function dx5(x){["Operation Star One","Operation Ghost Colony"].forEach(function(n){if(x.lib.s.indexOf(n)<0)x.lib.s.push(n)});x.dx5=1}
var ge="",sqe=null,hfp="",hfs="",spf="",sqf=0,sqx=0,sqro=false,sqo="old";try{sqo=localStorage.getItem("ga-sqsort")||"old"}catch(e){}
// Saved squads sort: name A-Z / Z-A, times used (games logged with it), newest / oldest created (id is ago() at creation)
var SQO=[["old","Oldest first"],["new","Newest first"],["az","Name A–Z"],["za","Name Z–A"],["used","Most used"],["less","Least used"]];
function sqCt(q){var n=parseInt(String(q.id).slice(0,8),36);return isNaN(n)?0:n}
function sqSort(L){var nm=function(a,b){return String(a.name||"").localeCompare(String(b.name||""),undefined,{numeric:true,sensitivity:"base"})},ct=function(a,b){return sqCt(a)-sqCt(b)},n={};if(sqo==="used"||sqo==="less")L.forEach(function(q){n[q.id]=sqRec(q.id).n});
 return L.slice().sort(function(a,b){switch(sqo){case"new":return ct(b,a)||nm(a,b);case"az":return nm(a,b)||ct(a,b);case"za":return nm(b,a)||ct(a,b);case"used":return n[b.id]-n[a.id]||nm(a,b);case"less":return n[a.id]-n[b.id]||nm(a,b);default:return ct(a,b)||nm(a,b)}})}
function deck(c){var f=$(c==="sq"?"#sf":"#gf");if(!f||!f.elements[c+"u0"])return[];if(c!=="sq")ntUI(c);if(poolReg(c))return poolDeck(c);
 var us=pick(f,c,MAXU,"u"),cr=crOf(f,c),N=fsz(c),ua=cr?us.concat(cr):us,tu=CR_TRAITS?ua:us,p=[],n=0,i,j;szUI(c);
 var open=tu.some(function(u){return!UT[u]});
 var has=function(r){return open||tu.some(function(u){return UT[u].indexOf(r)>=0})};
 var uc={};us.forEach(function(u){uc[u]=(uc[u]||0)+1});
 var mpf=function(u){return!!UT[u]&&UT[u].indexOf("Mass Produced")>=0};
 for(i=0;i<MAXU;i++){var us2=f.elements[c+"u"+i];
  for(j=1;j<us2.options.length;j++){var uo=us2.options[j],dd=!!uc[uo.value]&&uo.value!==us2.value&&!mpf(uo.value);var cw=c==="sq"&&!dd&&uo.value!==us2.value?colWhy(uo.value,uc[uo.value]||0):"";if(!cw&&!dd&&uo.value!==us2.value&&window.CW)cw=CW.block(c,uo.value);if(!cw&&!dd&&uo.value!==us2.value&&isCar(uo.value))cw=N===5?"Carrier: goes in the Carrier slot":c==="sq"?"Carrier: 5v5 only":carWhy();uo.disabled=dd||!!cw;uo.textContent=dd?"⬜ "+uo.dataset.n+" (already chosen)":cw?"⬜ "+uo.dataset.n+" ("+cw+")":uo.dataset.n}
  var uv=us2.value;[].slice.call(us2.options,1).sort(function(a,b){return(a.disabled-b.disabled)||(a.dataset.i-b.dataset.i)}).forEach(function(o){us2.appendChild(o)});us2.value=uv;
  var pe=$("#pl-"+c+"u"+i),pk=upk(uv);if(pe){pe.textContent=pk;pe.hidden=!pk}}
 Object.keys(uc).forEach(function(k){if(uc[k]>1&&!mpf(k))p.push(k+" can only be chosen once because it isn’t Mass Produced.")});
 // the Carrier slot lists only Carriers; they can't be picked in 3v3
 var cs=f.elements[c+"cr0"];if(cs){for(j=1;j<cs.options.length;j++){var co=cs.options[j],cw3="";if(co.value!==cs.value){cw3=N!==5?(c==="sq"?"Carrier: 5v5 only":carWhy()):"";if(!cw3&&c==="sq")cw3=colWhy(co.value,0);if(!cw3&&window.CW)cw3=CW.block(c,co.value)}co.disabled=!!cw3;co.textContent=cw3?"⬜ "+co.dataset.n+" ("+cw3+")":co.dataset.n}}
 p=p.concat(szProbs(c,us,cr));
 p=p.concat(carProbs(us,N));
 var ps=f.elements[c+"p"],pn=f.elements[c+"pn"];
 if(ps){pn.hidden=ps.value!=="__new";if(!(ps.value==="__new"?pn.value.trim():ps.value))p.push("Choose a player or enter a new name.")}
 var NT=ntOn(c),p0=p.length,cnt={};for(i=0;i<tS(c);i++){var v0=f.elements[c+"t"+i].value;if(v0)cnt[v0]=(cnt[v0]||0)+1}
 for(i=0;i<tS(c);i++){var s=f.elements[c+"t"+i];
  for(j=1;j<s.options.length;j++){var o=s.options[j],r=o.dataset.r,b=!!r&&!has(r),d=!!cnt[o.value]&&o.value!==s.value;var cw2=c==="sq"&&!b&&!d&&o.value!==s.value?colWhy(o.value,0):"";if(!cw2&&!b&&!d&&o.value!==s.value&&window.CW)cw2=CW.block(c,o.value);o.disabled=b||d||!!cw2;o.textContent=b?"⬜ "+o.dataset.n+" (needs "+r+")":d?"⬜ "+o.dataset.n+" (already chosen)":cw2?"⬜ "+o.dataset.n+" ("+cw2+")":o.dataset.l}
  var cur=s.value;[].slice.call(s.options,1).sort(function(a,b){return(a.disabled-b.disabled)||(a.dataset.i-b.dataset.i)}).forEach(function(o){s.appendChild(o)});s.value=cur;
  s.className=ty(cur)?"ty-"+ty(cur):"";
  if(s.value){n++;var r2=s.options[s.selectedIndex].dataset.r,bad=!!r2&&!has(r2);s.setAttribute("aria-invalid",bad);if(bad)p.push(s.value+" needs the trait "+r2+" from one of your units.")}else s.removeAttribute("aria-invalid")}
 Object.keys(cnt).forEach(function(k){if(cnt[k]>1)p.push(k+" is chosen more than once.")});
 if(n<tN(c))p.push("Choose "+tN(c)+" tactics cards ("+n+" so far).");else if(n>tN(c))p.push((fsz(c)===5?"5v5":"3 + 9")+" squads have 9 tactics cards. Remove "+(n-9)+".");
 p=p.concat(reqProbs(c,pick(f,c,9,"t")));
 if(c==="sq")p=p.concat(colProbs(ua,pick(f,c,tS(c),"t")));
 if(window.CW){p=p.concat(CW.probs(c,ua,pick(f,c,tS(c),"t")));if(c!=="sq")CW.logWarn(c,ua,NT?[]:pick(f,c,9,"t"))}
 if(NT)p=p.slice(0,p0); // tactics not tracked: only unit and player problems count
 if(c!=="sq")return gameChk(c,p,NT?[]:pick(f,c,9,"t"));
 var e=$("#chk-"+c);e.textContent=p.length?p.join("\n"):"Squad is valid.";e.className="chk"+(p.length?"":" ok");
 return p}
function selT(n,a,ph){return '<select name="'+n+'" data-k="t" aria-label="'+esc(ph)+'"><option value="">'+esc(ph)+'</option>'+a.map(function(x,k){var t=ty(x);return '<option value="'+esc(x)+'" data-t="'+t+'" data-r="'+esc(ctr(x))+'" data-l="'+esc((EM[t]||"")+x)+'" data-n="'+esc(x)+'" data-i="'+k+'">'+(EM[t]||"")+esc(x)+'</option>'}).join("")+'</select>'}
function sel(n,a,ph){return '<select name="'+n+'" aria-label="'+esc(ph)+'"><option value="">'+esc(ph)+'</option>'+a.map(function(x,k){return '<option value="'+esc(x)+'" data-n="'+esc(x)+'" data-i="'+k+'">'+esc(x)+'</option>'}).join("")+'</select>'}
function ftSel(id,v){return '<select id="'+id+'"><option value="">All game types</option>'+Object.keys(FMT).map(function(k){return '<option value="'+k+'"'+(k===v?" selected":"")+'>'+FMT[k].n+'</option>'}).join("")+'</select>'}
function sqBy(id){for(var i=0;i<S.squads.length;i++)if(S.squads[i].id===id)return S.squads[i];return recBy(id)}
function sqRec(id,gf,p){var r={n:0,w:0,l:0,d:0};S.games.forEach(function(g){if(gf&&!gf(g))return;var z=win(g);["red","blue"].forEach(function(c){if(g[c].sq!==id||p&&g[c].p!==p)return;r.n++;if(z===c)r.w++;else if(z==="draw")r.d++;else if(z)r.l++})});return r}
function recTxt(r){return r.n?r.n+(r.n===1?" game":" games")+": "+r.w+" won, "+r.l+" lost"+(r.d?", "+r.d+" drawn":""):"Not played yet"}
function units(u,c){var h="";for(var i=0;i<MAXU;i++)h+='<div class="ur">'+sel(c+"u"+i,S.lib.u.concat(window.CW?CW.us():[]),"Unit "+(i+1))+'<span class="pill" id="pl-'+c+"u"+i+'" hidden></span></div>';return h}
function cards(c){var L=S.lib.t.concat(window.CW?CW.ts():[]),h="";for(var i=0;i<tS(c);i++)h+=c==="sq"?selT(c+"t"+i,L,"Card "+(i+1)):'<div class="tr">'+selT(c+"t"+i,L,"Card "+(i+1))+'<label class="ply"><input type="checkbox" name="'+c+'pl'+i+'"> Played</label></div>';return h}
function fillSide(f,c,u,t,cr){for(var i=0;i<MAXU;i++)f.elements[c+"u"+i].value=u[i]||"";for(i=0;i<tS(c);i++)f.elements[c+"t"+i].value=t[i]||"";if(f.elements[c+"cr0"])f.elements[c+"cr0"].value=cr||""}
function pick(f,c,k,m){var a=[],i;for(i=0;i<k;i++){var v=f.elements[c+m+i].value;if(v)a.push(v)}return a}
function same(a,b){return a.length===b.length&&a.slice().sort().join("|")===b.slice().sort().join("|")}

function vLog(){
 var g=ge&&S.games.filter(function(x){return x.id===ge})[0];
 var side=function(c,n){var h='<section class="side '+c+'"><div class="sh"><h3>'+n+' player</h3><div class="vps" role="group" aria-label="'+n+' VP"><button type="button" class="vpb" data-a="vpm" data-c="'+c+'" aria-label="'+n+' minus 1 VP">'+UI.ic("minus")+'</button><input name="'+c+'v" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" aria-label="'+n+' VP" placeholder="VP"><button type="button" class="vpb p" data-a="vpp" data-c="'+c+'" aria-label="'+n+' plus 1 VP">'+UI.ic("plus")+'</button></div></div><p class="tkb" id="tkb-'+c+'" hidden></p><label>Player'+selP(c)+'<input name="'+c+'pn" placeholder="New player name" autocomplete="off" hidden></label>';
  h+='<div id="tsw-'+c+'" hidden>'+((S.tsq||[]).some(function(r){return tsUse(r,c)})?'<label>Tournament list<select name="'+c+'ts"><option value="">No list: enter the squad by hand</option>'+S.tsq.filter(function(r){return tsUse(r,c)}).map(function(r){return '<option value="'+esc(r.id)+'">'+esc(r.name)+'</option>'}).join("")+'</select></label><label id="tqw-'+c+'" hidden>Squad you played<select name="'+c+'tq"></select></label>':'<p class="mute">No valid tournament lists yet. Build one on the Tournament page, or enter the squad by hand.</p>')+'</div>';
  var tso=tsqOpts(),sqo=function(L){return L.map(function(q){return '<option value="'+esc(q.id)+'" data-sz="'+qsz(q)+'" data-n="'+esc(q.name+(q12(q)?" · 4+12":""))+'">'+esc(q.name+(q12(q)?" · 4+12":""))+'</option>'}).join("")};h+='<label id="sqw-'+c+'">Saved squad<select name="'+c+'sq" data-a="usq" data-c="'+c+'"><option value="">Pick a saved squad (optional)</option><optgroup label="Recommended">'+sqo(abcBy(recs(),"name"))+'</optgroup>'+(S.squads.length?'<optgroup label="Squads">'+sqo(abcBy(S.squads,"name"))+'</optgroup>':'')+(tso?'<optgroup label="Tournament squads (pick 3 + 9)">'+tso+'</optgroup>':'')+'</select></label>';
  h+=ntSw(c);
  return h+'<div id="pool-'+c+'" class="pool" hidden></div><div id="man-'+c+'">'+UI.prow("gf",c,"u",3,"Units")+carSlot("gf",c)+UI.prow("gf",c,"t",9,"Tactics")+'<p class="sqreq" id="rqn-'+c+'" hidden></p><div class="swE" id="swe-'+c+'" role="alert" hidden></div>'+UI.plrow(c)+'<div class="slots" hidden><fieldset><legend>Units</legend>'+units([],c)+'</fieldset>'+carSel(c)+'<fieldset><legend>Tactics cards (9)</legend>'+cards(c)+'</fieldset></div></div><div class="ccw" id="ccw-'+c+'" role="status" hidden></div><div class="hnd" id="hnd-'+c+'" hidden></div><p class="chk" id="chk-'+c+'"></p><div id="svw-'+c+'" class="svw"><label class="ply"><input type="checkbox" name="'+c+'sv"> Save this squad to my Squads list</label><input name="'+c+'svn" placeholder="Squad name" autocomplete="off" hidden></div></section>'};
 return '<div class="dkh2"><h2>'+(g?"Edit game":"New game")+'</h2>'+DK.btn()+'</div>'+(S.lib.t.length&&S.lib.s.length?'':'<p class="mute">The tactics card or scenario dropdown is empty. Load a backup file on the Sync and backup page, or reinstall the app.</p>')+'<form id="gf"><div class="top"><label>Game type<select name="fmt"><option value="fr">Friendly</option><option value="cc">Challenger Cup</option></select></label><label id="rdw" hidden>Round'+'<select name="rd"><option value="">Choose round</option>'+FMT.cc.rounds.concat(FMT.cc.cut).map(function(r){return '<option value="'+r+'">'+RDN[r]+'</option>'}).join("")+'</select></label></div><div class="top"><label>Date<input type="date" name="d" value="'+today()+'" required></label><label>Scenario'+scnSel()+'</label></div><div class="top"><label id="gszw">Game size<select name="gsz"><option value="3">3v3 · 3 units</option><option value="5">5v5 · 5 units + Carrier</option></select><span class="mute gszh" id="gszh"></span></label>'+SX.ask()+'</div><p class="ferr" id="scnerr" hidden>'+WARN+'<span>Choose a scenario.</span></p><div id="scr" class="scr" hidden></div><div id="tmw"></div><div id="vmw"></div><div class="top"><label id="lastw" hidden><span id="lastq">Tied on VP: who activated last?</span><select name="last"><option value="">Choose player</option><option value="red">Red player</option><option value="blue">Blue player</option></select></label></div><details class="howto"><summary>How the winner is decided</summary><p class="mute">The player with the most VP wins. On a VP tie, the last player to activate wins a Friendly game, a Challenger Cup Swiss round is a draw, and in the Challenger Cup top cut the player who took the second turn wins. Pick a saved squad or tournament list, or choose the units first: a card with a trait needs a unit with that trait.</p></details><p id="wb" class="wb" role="status"></p><div class="sides">'+side("red","Red")+side("blue","Blue")+'</div><div id="tkgo" class="tkgo" hidden></div><label>Notes<textarea name="note" class="note" placeholder="Key moments, house rules, what to try next time"></textarea></label><div class="acts"><button class="go">'+(g?"Save changes":"Save game")+'</button>'+(g?' <button type="button" class="sm" data-a="gcancel">Cancel</button>':'')+'<span id="hdkw" class="hdkw"></span></div><p class="mute hdkn" id="hdkn" hidden>This game is saved on your phone as you go, until you tap '+(g?"Save changes":"Save game")+'.</p></form>'}
// Log game: Track | Don't track tactics for each side. Hidden input <c>nt is "1" when that side's tactics aren't tracked
// (score.js reads it too). Not tracked: no tactics, Played, hand or save-squad for that side; the game saves with t:[] and nt:1.
// The last choice for each colour is remembered (ga-nt) for the next new game.
function ntPref(c){try{return JSON.parse(localStorage.getItem("ga-nt")||"{}")[c]?"1":""}catch(e){return""}}
function ntOn(c){var f=$("#gf"),e=c!=="sq"&&f&&f.elements[c+"nt"];return!!e&&e.value==="1"}
function ntSw(c){var n=c==="red"?"Red":"Blue";return '<input type="hidden" name="'+c+'nt" value="'+ntPref(c)+'"><div class="tts"><b id="ttl-'+c+'">Tactics cards</b><div class="sgw" role="group" aria-labelledby="ttl-'+c+'"><button type="button" data-a="ntsw" data-c="'+c+'" data-v="">Track</button><button type="button" data-a="ntsw" data-c="'+c+'" data-v="1">Don’t track</button></div></div><p class="ttoff"><b>'+n+'’s tactics aren’t tracked in this game.</b> You only need '+n+'’s units to save. Stats and the Played check skip '+n+'’s cards.</p>'}
function ntUI(c){var f=$("#gf"),s=f&&f.querySelector(".side."+c),on=ntOn(c);if(!s)return;s.classList.toggle("nt",on);s.querySelectorAll("button[data-a=ntsw]").forEach(function(b){b.setAttribute("aria-pressed",String(!!b.dataset.v===on))})}
function ntSet(c,v){var f=$("#gf"),e=f&&f.elements[c+"nt"];if(!e)return;e.value=v?"1":"";try{var o=JSON.parse(localStorage.getItem("ga-nt")||"{}");o[c]=v?1:0;localStorage.setItem("ga-nt",JSON.stringify(o))}catch(x){}
 deck(c);svUI(c);vp();e.dispatchEvent(new Event("change",{bubbles:true}))}
function fillLog(){var g=S.games.filter(function(x){return x.id===ge})[0],f=$("#gf");if(!g||!f)return;
 f.elements.d.value=g.d||"";f.elements.s.value=g.s||"";SM.logOld(g);f.elements.note.value=g.note||"";f.elements.fmt.value=gfmt(g);f.elements.rd.value=g.rd||"";f.elements.last.value=(isCut(g.rd)?g.sec:g.last)||"";if(f.elements.gsz)f.elements.gsz.value=g.sz===5?"5":"3";f.elements.fst.value=SX.firstOf(g);fmtUI();
 ["red","blue"].forEach(function(c){var x=g[c],ps=f.elements[c+"p"];ps.value=x.p;if(ps.value!==x.p){ps.value="__new";f.elements[c+"pn"].value=x.p}
  f.elements[c+"v"].value=x.v==null?"":x.v;if(x.sq&&f.elements[c+"sq"]&&(!q12(sqBy(x.sq))||x4Has(sqBy(x.sq),x)))f.elements[c+"sq"].value=x.sq;if(f.elements[c+"nt"])f.elements[c+"nt"].value=x.nt?"1":"";fillSide(f,c,x.u,x.t,x.cr);setPlayed(c,x.pl);if(x.ts&&f.elements[c+"ts"]){f.elements[c+"ts"].value=x.ts;var oq=sqOf(x.ts,g,c),tr=tsBy(x.ts);tqFill(c,tr&&oq?tr.regs.indexOf(oq):x.tq);refreshPool(c,x.u,x.t,x.pl)}else if(poolSq(c))refreshPool(c,x.u,x.nt?null:x.t,x.pl);svUI(c)})}

function vHist(){
 if(hv){var dv=UI.detail(hv);if(dv)return dv}
 if(!S.games.length)return '<h2>History</h2><p class="empty">No games yet. Log your first game on the Log game tab, or import one your opponent sent you.</p><p class="acts"><button class="sm" data-a="shimp">Import game</button></p>';
 var g=S.games.filter(function(x){return(!hft||gfmt(x)===hft)&&(!hfp||x.red.p===hfp||x.blue.p===hfp)&&(!hfs||x.red.sq===hfs||x.blue.sq===hfs)}).sort(function(a,b){return b.d<a.d?-1:b.d>a.d?1:b.id<a.id?-1:1});
 var G0,sd=function(c,x,z){var q=x.sq&&sqBy(x.sq);return '<div class="hs '+c+(z===c?" won":"")+'"><b>'+esc(x.p)+"</b>"+(z===c?' <i class="tag">Winner</i>':"")+(x.v!=null?" <strong>"+x.v+" VP</strong>":"")+(q?'<p class="sqn">Squad: '+esc(q.name)+"</p>":"")+(x.ts&&tsBy(x.ts)?'<p class="sqn">Tournament list: '+esc(tsBy(x.ts).name)+(sqOf(x.ts,G0,c)?" · "+esc(qn(sqOf(x.ts,G0,c),tsBy(x.ts).regs.indexOf(sqOf(x.ts,G0,c)))):"")+"</p>":"")+(x.u.length?"<p>"+x.u.map(up).join("<br>")+"</p>":"")+(x.t.length?"<p>"+(function(){var rp=(x.pl||[]).slice();return x.t.map(function(n){var j=rp.indexOf(n),pd=j>=0;if(pd)rp.splice(j,1);return '<span class="chip ty-'+ty(n)+(pd?' pld" title="Played':'')+'">'+(pd?"✓ ":"")+esc(n)+"</span>"}).join("")})()+"</p>"+(x.pl?'<p class="mute">✓ played this game</p>':""):"")+"</div>"};
 var pl=plist(),filt='<div class="filt"><label>Game type'+ftSel("hft",hft)+'</label><label>Player<select id="hfp"><option value="">All players</option>'+pl.map(function(p){return '<option'+(p===hfp?" selected":"")+'>'+esc(p)+'</option>'}).join("")+'</select></label>'+(allSq().length?'<label>Squad<select id="hfs"><option value="">All squads</option>'+abcBy(allSq(),"name").map(function(q){return '<option value="'+esc(q.id)+'"'+(q.id===hfs?" selected":"")+'>'+esc(q.name)+'</option>'}).join("")+'</select></label>':'')+'</div>';
 var sum="";if(hfp){var w=0,l=0,d=0;g.forEach(function(x){var z=win(x),c=x.red.p===hfp?"red":"blue";if(z===c)w++;else if(z==="draw")d++;else if(z)l++});sum='<p class="rec">'+esc(hfp)+": "+w+" won, "+l+" lost"+(d?", "+d+" drawn":"")+"</p>"}
 if(hfs)sum+='<p class="rec">'+esc((sqBy(hfs)||{}).name)+": "+recTxt(sqRec(hfs))+"</p>";
 return '<h2>History</h2><p class="acts"><button class="sm" data-a="shimp">Import game</button></p>'+filt+sum+(g.length?'<div class="rl">'+g.map(UI.row).join("")+'</div>':'<p class="empty">No games match these filters.</p>')}

function vSq(){
 if(sqe===null&&sqv){var sv0=UI.sqView(sqv);if(sv0)return sv0}
 if(sqe!==null){var q=sqBy(sqe);
  return '<h2>'+(q?"Edit squad":"New squad")+'</h2><form id="sf"><label>Squad name<input name="sqn" required autocomplete="off" placeholder="For example Zaku rush"></label><p class="mute">Choose the units first: a tactics card with a trait needs a unit with that trait. Cards you can’t add are listed under Unavailable in the picker.</p>'+(window.CW?CW.sqToggle(q):"")+szSeg(qsz(q),q?q12(q):sqf===3&&sqx===12)+'<section class="side">'+(tsqOpts()?'<label>Start from a tournament squad<select name="sqts"><option value="">Build from scratch</option>'+tsqOpts()+'</select></label>':'')+'<div id="pool-sq" class="pool" hidden></div><div id="man-sq">'+UI.prow("sf","sq","u",3,"Units",1)+carSlot("sf","sq")+UI.prow("sf","sq","t",9,"Tactics",1)+'<div class="slots" hidden><fieldset><legend>Units</legend>'+units([],"sq")+'</fieldset>'+carSel("sq")+'<fieldset><legend>Tactics cards</legend>'+cards("sq")+'</fieldset></div></div><p class="chk" id="chk-sq"></p></section><label>Notes<textarea name="sqnote" class="note" placeholder="How the squad plays, combos to remember"></textarea></label><div class="acts"><button class="go">Save squad</button> <button type="button" class="sm" data-a="sqcancel">Cancel</button></div></form>'}
 var inF=function(q){return(!sqf||qsz(q)===sqf)&&(sqf!==3||!sqx||q12(q)===(sqx===12))},L=S.squads.filter(inF),RL=recs().filter(inF);
 var h='<h2>Squads</h2><p class="mute">Build a 3v3 or 5v5 squad once, then pick it when you log a game. Each squad keeps its own win/loss record.</p><p class="acts"><button class="go" data-a="sqnew">New squad</button> <button class="sm" data-a="shimp">Import squad</button>'+(S.squads.length?' <button class="sm" data-a="pdfall">Export all to PDF</button>':'')+'</p><div class="segc sqf" role="group" aria-label="Show squads">'+[[0,"All"],[3,"3v3"],[5,"5v5"]].map(function(x){return '<button type="button" data-a="sqf" data-v="'+x[0]+'" aria-pressed="'+(sqf===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+(sqf===3?'<div class="segc sqf" role="group" aria-label="Show 3v3 squads">'+[[0,"All 3v3"],[9,"3 + 9"],[12,"4 + 12"]].map(function(x){return '<button type="button" data-a="sqx" data-v="'+x[0]+'" aria-pressed="'+(sqx===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>':'')+(S.squads.length>1?'<div class="filt sqsort"><label>Sort by<select id="sqo">'+SQO.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===sqo?" selected":"")+'>'+x[1]+'</option>'}).join("")+'</select></label></div>':'');
 var card=function(q){var r=sqRec(q.id),tc={A:0,C:0,R:0};q.t.forEach(function(n){if(tc[ty(n)]!=null)tc[ty(n)]++});var mix=[["A","Attack"],["C","Command"],["R","Response"]].filter(function(x){return tc[x[0]]}).map(function(x){return tc[x[0]]+" "+x[1]}).join(" · ");
  return '<article class="sqc'+(q.rec?" sqrec":"")+'"><button class="sqo" data-a="sqview" data-i="'+esc(q.id)+'"><span class="sqt"><span><b>'+esc(q.name)+szTag(q)+(q.rec?'<i class="szt rc">Built in</i>':'')+colBadge(q.u,q.t)+(window.CW?CW.badge(q.u,q.t):"")+'</b><span class="mute">'+q.t.length+' tactics'+(mix?": "+mix:"")+'</span></span><span class="sqr"><b>'+r.w+'–'+r.l+(r.d?'–'+r.d:'')+'</b><span>'+(r.n?"W–L":"Not played")+'</span></span></span><span class="sqi">'+q.u.concat(q.cr?[q.cr]:[]).map(function(n){return UI.thumb(n,"tu")}).join("")+'</span></button><div class="sqa">'+(q.rec?'':'<button class="sm" data-a="sqedit" data-i="'+esc(q.id)+'">Edit</button>')+'<button class="sm" data-a="sqcopy" data-i="'+esc(q.id)+'">Copy</button><button class="sm" data-a="shopen" data-i="'+esc(q.id)+'" aria-label="Share '+esc(q.name)+'">Share</button><button class="sm" data-a="skopen" data-i="'+esc(q.id)+'" aria-label="Squad card for '+esc(q.name)+'">Squad card</button><button class="sm" data-a="pdfsq" data-i="'+esc(q.id)+'">PDF</button>'+(q.rec?'':'<button class="sm" data-a="sqdel" data-i="'+esc(q.id)+'">'+(arm==="s"+q.id?"Sure?":"Delete")+'</button>')+'</div>'+(q.note?'<p class="gnote">'+esc(q.note)+"</p>":"")+"</article>"};
 h+=sqSort(L).map(card).join("")||'<p class="empty">'+(sqf?"No "+(sqf===3&&sqx?(sqx===12?"4 + 12":"3 + 9"):SIZE[sqf].n)+" squads yet.":"No squads yet.")+'</p>';
 if(RL.length)h+='<details class="recd"'+(sqro?" open":"")+'><summary><h3>Recommended</h3><span class="mute">'+RL.length+(RL.length===1?" squad":" squads")+'</span>'+UI.ic("chev")+'</summary><p class="mute">Built-in squads from the scenario books, paint pack and expansion packs. Copy one to change it.</p>'+RL.map(card).join("")+'</details>';
 return h}
function fillSq(){var q=sqBy(sqe),f=$("#sf");if(!q||!f)return;f.elements.sqn.value=q.name;f.elements.sqnote.value=q.note||"";f.elements.sqsz.value=String(qsz(q));f.elements.sqx4.value=q12(q)?"1":"0";fillSide(f,"sq",q.u,q.t,q.cr)}

function stG(g){return(!sft||gfmt(g)===sft)&&(!spf||g.red.p===spf||g.blue.p===spf)&&(!window.CW||CW.stOk(g))}
// Stats has three parts: games between players (below), games against the AI and squad tests (practice-stats.js, loaded when it is opened).
// The last two are only for people who can see Practice v AI
var psv="p";
function psTabs(){return FB.prac()?'<div class="segc" role="group" aria-label="Which games">'+[["p","v Players"],["ai","v AI"],["test","Squad tests"]].map(function(x){return '<button type="button" data-a="psv" data-v="'+x[0]+'" aria-pressed="'+(x[0]===psv)+'">'+x[1]+'</button>'}).join("")+'</div>':""}
function vStatsAI(){if(window.PST)return PST.page(psv);
 import("./practice-stats.js").then(function(){if(tab==="stats")R()},function(){if(tab==="stats")$("#app").innerHTML='<h2>Stats</h2>'+psTabs()+'<p>This page didn’t load. Check your connection, then open it again.</p>'});
 return '<p class="mute">Loading…</p>'}
function vStats(){if(psv!=="p"&&FB.prac())return '<h2>Stats</h2>'+psTabs()+vStatsAI();var ps=plist();if(spf&&ps.indexOf(spf)<0)ps.unshift(spf);
 var top='<h2>Stats</h2>'+psTabs()+(S.games.length?SX.tabs():"")+'<div class="filt"><label>Game type'+ftSel("sft",sft)+'</label><label>Player<select id="spf"><option value="">All players</option>'+ps.map(function(p){return '<option'+(p===spf?" selected":"")+'>'+esc(p)+'</option>'}).join("")+'</select></label></div>'+(window.CW?CW.stToggle():"");
 if(SX.tab()!=="o"&&S.games.some(stG))return top+SX.page(spf);
 var h=vSt().replace("<h2>Stats</h2>",top),pl=allSq().filter(function(q){return sqRec(q.id,stG,spf).n});
 if(!pl.length)return h;
 var s="<h2>Squads</h2><div class=\"bars\">"+pl.map(function(q){var r=sqRec(q.id,stG,spf),p=Math.round(r.w/r.n*100);return '<div class="br"><div class="bl">'+esc(q.name)+'</div><div class="bt"><i style="width:'+Math.max(3,p)+'%"></i></div><div class="bv">'+r.w+" of "+r.n+" won ("+p+"%)</div></div>"}).join("")+"</div>";
 return h.replace("<h2>Units</h2>",s+"<h2>Units</h2>")}

function vLib(){
 return '<h2>Cloud sync</h2><div id="cloud"><p class="mute">Cloud sync isn’t set up yet.</p></div>'+(window.CW?CW.meter():"")+'<h2>Card images</h2><p class="mute">Sharp card images come from the official Bandai card list. Each one is saved on this phone the first time you open it. To have them all ready without internet, save them now (about 11 MB).</p><div class="acts lbk"><button class="sec" data-a="hdall">Save all card images</button> <span id="hdst" class="mute"></span></div><h2>Backup</h2><p class="mute">A backup file is an extra copy you can keep anywhere. Loading a backup replaces everything on this phone (and in the cloud copy if you are signed in).'+(FB.prac()?" Games against the AI and squad tests are in the file too. They are added to the ones here, and they are not in cloud sync.":"")+'</p><div class="acts lbk"><button class="go" data-a="dl">Download backup file</button>'+(window.CW&&CW.hasPics()?'<label class="ply"><input type="checkbox" id="bkpics"> Include custom card pictures (makes the file bigger)</label>':'')+'</div><div class="acts lbk"> <label class="filebtn sec">Load backup file<input type="file" id="bf" accept=".json,application/json,text/plain"></label></div><details class="more"><summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>Copy and paste backup instead</summary><p class="mute">To move games from the old web app, open it, go to Lists and backup, tap Show backup, copy all the text, paste it here and tap Load pasted backup.</p><label>Backup text<textarea id="bk"></textarea></label><button class="sm" data-a="exp">Show backup</button> <button class="sm" data-a="imp">'+(arm==="imp"?"Sure? This replaces everything":"Load pasted backup")+'</button></details>'}
// A backup file can come from anywhere, so check its shape before it replaces this phone's data:
// lists must be lists, ids and names text, and each game needs a red and a blue side.
function clean(x){var str=function(v){return typeof v==="string"||typeof v==="number"?String(v):""},arr=function(v){return Array.isArray(v)?v.filter(function(y){return typeof y==="string"}):[]},obj=function(v){return v&&typeof v==="object"&&!Array.isArray(v)},side=function(c){return obj(c)&&(c.u=arr(c.u),c.t=arr(c.t),c.p=str(c.p),c.sq!=null&&(c.sq=str(c.sq)),c.cr!=null&&(c.cr=str(c.cr)),c.pl&&(c.pl=arr(c.pl)),c.dw&&(c.dw=arr(c.dw)),c.nt!=null&&(c.nt?c.nt=1:delete c.nt),c.tq!=null&&(c.tq=Math.max(0,Math.min(2,parseInt(c.tq,10)||0))),c.v!=null&&typeof c.v!=="number"&&delete c.v,true)},wn=function(v){return v==="red"||v==="blue"||v==="draw"?v:undefined};
 if(!obj(x)||!obj(x.lib)||!Array.isArray(x.games))return null;
 x.games=x.games.filter(function(g){if(!obj(g)||!side(g.red)||!side(g.blue))return false;g.id=str(g.id)||ago()+Math.random().toString(36).slice(2,6);["d","s","note","rd","fmt","mode"].forEach(function(k){if(g[k]!=null)g[k]=str(g[k])});["last","sec"].forEach(function(k){if(g[k]!=null)g[k]=wn(g[k])});if(g.fst!=="red"&&g.fst!=="blue")delete g.fst;if(g.w!=null)g.w=str(g.w);if(g.sz!==5)delete g.sz;if(window.ST)ST.clean(g);return true});
 x.squads=(Array.isArray(x.squads)?x.squads:[]).filter(function(q){if(!obj(q))return false;q.id=str(q.id);q.name=str(q.name);q.u=arr(q.u);q.t=arr(q.t);if(q.note!=null)q.note=str(q.note);if(q.cr!=null)q.cr=str(q.cr);if(q.sz!==5)delete q.sz;if(q.x4!==1||q.sz===5)delete q.x4;delete q.rec;return!!q.id&&!recBy(q.id)});
 x.tsq=(Array.isArray(x.tsq)?x.tsq:[]).filter(function(r){if(!obj(r)||!Array.isArray(r.regs))return false;r.id=str(r.id);r.name=str(r.name);r.regs=r.regs.filter(obj);r.regs.forEach(function(q){q.u=arr(q.u);q.t=arr(q.t);if(q.n!=null)q.n=str(q.n)});return!!r.id});
 if(x.col!=null){if(!obj(x.col))delete x.col;else{var cs={};if(obj(x.col.s))Object.keys(x.col.s).forEach(function(k){var n=Math.floor(+x.col.s[k]);if(/^[A-Z]+\d+$/.test(k)&&n>0)cs[k]=Math.min(9,n)});x.col={s:cs,on:x.col.on===true,m:typeof x.col.m==="number"?x.col.m:0}}}
 if(x.ev!=null)x.ev=EV.clean(x.ev);
 if(x.cc!=null)x.cc=window.CW?CW.clean(x.cc):{u:[],t:[],s:[]};
 ["p","u","t","s"].forEach(function(k){x.lib[k]=arr(x.lib[k])});if(!obj(x.del))x.del={};return x}
function load(txt){var x;try{x=clean(JSON.parse(txt))}catch(e){x=null}
 if(!x)return say("That isn’t a valid backup. Use a file from Download backup file, or the full text from Show backup.");
 x.squads=x.squads||[];x.tsq=x.tsq||[];x.lib.p=x.lib.p||[];x.lib.u=x.lib.u||[];x.lib.t=x.lib.t||[];x.lib.s=x.lib.s||[];delete x.models;x.del=x.del||{};var pics=x.ccpics,prac=x.prac;delete x.ccpics;delete x.prac;S=x;if(window.CW){CW.reg();if(pics)CW.picsIn(pics)}if(window.GAsync)GAsync.replaced();save();var pk=pracIn(prac);go("hist","Backup loaded: "+S.games.length+" games, "+S.squads.length+" squads."+(pk===false?" The games against the AI didn’t fit on this phone.":""))}
function dl(){var inc=$("#bkpics");if(inc&&inc.checked&&window.CW)return CW.picsOut().then(function(p){dl2(p?Object.assign({},S,{ccpics:p}):S)});dl2(S)}
// Practice v AI records (practice-store.js) aren't in S, so they aren't synced. The backup file carries them as "prac"
function pracData(){var rd=function(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},g=rd("ga-prac-stats"),z=rd("ga-prac-lab");return{g:Array.isArray(g)?g:[],t:z&&Array.isArray(z.r)?z.r:[],o:z&&z.o||{}}}
function withPrac(x){var p=pracData();return p.g.length||p.t.length?Object.assign({},x,{prac:{g:p.g,t:p.t}}):x}
// loading a backup adds its records to the ones here. They are checked each time they are read (cleanGame, cleanTest)
function pracIn(p){if(!p||typeof p!=="object")return;var h=pracData(),mix=function(a,b,k){var seen={};b=(Array.isArray(b)?b:[]).filter(function(x){return x&&typeof x==="object"&&x[k]!=null});return a.concat(b).filter(function(x){return x&&!seen[x[k]]&&(seen[x[k]]=1)})};
 try{localStorage.setItem("ga-prac-stats",JSON.stringify(mix(h.g,p.g,"id").sort(function(a,b){return a.at-b.at})));localStorage.setItem("ga-prac-lab",JSON.stringify({o:h.o,r:mix(h.t,p.t,"at").sort(function(a,b){return b.at-a.at})}))}catch(e){return false}return true}
function dl2(o){var b=new Blob([JSON.stringify(withPrac(o))],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="ga-squads-backup-"+today()+".json";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000);say("Backup file downloaded.")}

// Scenario overviews (data in scenarios.js)
var scv="";
function scnBy(n){n=String(n||"").trim().toLowerCase();if(!n||typeof SCN==="undefined")return null;for(var i=0;i<SCN.length;i++)if(SCN[i].n.toLowerCase()===n||SCN[i].k===n)return SCN[i];return window.SM?SM.by(n):null}
function scLink(n){return scnBy(n)?'<button class="lnk" data-a="scgo" data-v="'+esc(n)+'" title="Open scenario overview">'+esc(n)+'</button>':esc(n)}
function scnRec(z){var r={n:0,r:0,b:0,d:0,v:0,vn:0,m:0,mn:0};S.games.forEach(function(g){var gz=scnBy(g.s);if(!gz||gz.k!==z.k)return;r.n++;var w=win(g);if(w==="red")r.r++;else if(w==="blue")r.b++;else if(w==="draw")r.d++;
  if(typeof g.red.v==="number"&&typeof g.blue.v==="number"){r.v+=g.red.v+g.blue.v;r.vn+=2;r.m+=Math.abs(g.red.v-g.blue.v);r.mn++}});return r}
// a changed map gets a new file name (mv in scenarios.js): the service worker keeps images it already has
function scnMap(z){return z.cus?SM.img(z):"img/scn/"+z.k+"-map"+(z.mv?"-"+z.mv:"")+".jpg"}
function scnBody(z){var r=scnRec(z),f1=function(x){return Math.round(x*10)/10},li=function(a){return a.map(function(x){return "<li>"+esc(x)+"</li>"}).join("")},map=scnMap(z);
 return '<div class="scb"><p class="scm"><span>'+esc(z.set)+'</span><span>'+z.pl+' players</span><span>'+z.u+' units each</span>'+(z.min?'<span>About '+esc(z.min)+' min</span>':'')+'</p>'
 +(z.story?'<p class="sn-story">'+esc(z.story)+'</p>':'')+(z.mission||z.brief?'<div class="mis"><b>Mission: '+esc(z.mission)+'</b><p>'+esc(z.brief)+'</p></div>':'')
 +'<div class="scmap">'+(window.M3?M3.sw(z.k):"")+'<div class="m3flat"><button class="gi" data-a="scimg" data-v="'+map+'" data-n="'+esc(z.n)+' game board" aria-label="Enlarge the '+esc(z.n)+' game board"><img alt="'+esc(z.n)+' game board with token positions'+(z.noel?'':' and elevation markers')+'" loading="lazy" decoding="async" src="'+map+'"></button>'
 +'<p class="acts"><button class="sm" data-a="scimg" data-v="'+map+'" data-n="'+esc(z.n)+' game board">Enlarge map</button> '+(z.cus?SM.extra(z):'<a class="sm btnl" href="img/scn/'+z.k+'-sheet.jpg" target="_blank" rel="noopener">Full scenario sheet</a>')+'</p><p class="mute">'+(z.noel?'This map has no elevation: every hex is level 0.':'White triangles show elevation: one triangle is level 1, two triangles are level 2.')+'</p></div></div>'
 +'<h3>Scoring</h3><p>'+esc(z.goal)+'</p><table class="vpt"><tbody>'+z.vp.map(function(v){return "<tr><td>"+esc(v[0])+"</td><td><b>"+esc(v[1])+"</b></td></tr>"}).join("")+'</tbody></table><p class="mute">'+esc(z.when)+' Defeating enemy units and Garrisons scores VP as normal.</p>'
 +(z.rules||[]).map(function(x){return "<h3>"+esc(x.h)+"</h3>"+(x.p||[]).map(function(t){return "<p>"+esc(t)+"</p>"}).join("")+(x.b?"<ul>"+li(x.b)+"</ul>":"")}).join("")
 +'<h3>Victory</h3><p>'+esc(z.win)+'</p>'+(z.tip?'<p class="mute">'+esc(z.tip)+'</p>':'')
 +'<h3>Table setup</h3><ol>'+li(z.setup)+'</ol><p class="tks">'+z.tokens.map(function(t){return '<span class="tkn">'+esc(t)+'</span>'}).join("")+'</p>'
 +'<h3>Squad setup</h3><ol>'+li(SCN_SQUAD)+'</ol>'
 +(z.rec?'<details><summary>Recommended starter squads</summary>'+z.rec.map(function(q){return "<p><b>"+esc(q.s)+":</b> "+esc(q.u.join(", "))+'</p><p class="mute">Tactics: '+esc(q.t)+"</p>"}).join("")+'</details>':'')
 +'<h3>Your games</h3>'+(r.n?'<div class="tiles"><div class="tile"><b>'+r.n+'</b><span>Games logged</span></div><div class="tile"><b>'+r.r+' / '+r.b+(r.d?' / '+r.d:'')+'</b><span>Red / Blue wins'+(r.d?' / draws':'')+'</span></div><div class="tile"><b>'+(r.vn?f1(r.v/r.vn):"n/a")+'</b><span>Avg VP per player</span></div><div class="tile"><b>'+(r.mn?f1(r.m/r.mn):"n/a")+'</b><span>Avg winning margin</span></div></div>':'<p class="empty">No games logged on this scenario yet.</p>')+'</div>'}
function vScn(){var z=scv&&scnBy(scv);
 if(z)return '<p><button class="sm" data-a="scback">← '+esc(fromLbl("scn","All scenarios"))+'</button></p><h2><span>'+esc(z.n)+scnTag(z.n)+(z.cus?' <i class="ccb">Custom</i>':'')+'</span></h2>'+scnBody(z);
 var more=abc(S.lib.s.filter(function(n){return!scnBy(n)}));
 return '<h2>Scenarios</h2><p class="mute">Tap a scenario for its map, setup, scoring and special rules.</p><div class="scg">'+scnTiles(SCN)+'</div>'
  +'<h2>Custom scenarios</h2>'+(SM.list().length?'<div class="scg">'+scnTiles(SM.all())+'</div>':'<p class="mute">Make your own map and rules in the Scenario workshop, then print it or play it here.</p>')+'<p class="acts"><button class="sm" data-a="scmk">Make a scenario</button></p>'
  +(more.length?'<p class="mute">No overview yet for: '+more.map(esc).join(", ")+'.</p>':'')}
function scnTiles(L){return abcBy(L,"n").map(function(x){var r=scnRec(x),vs=[];x.vp.forEach(function(v){var t=v[1].replace(" each","");if(vs.indexOf(t)<0)vs.push(t)});
  return '<button class="scc" data-a="sco" data-v="'+x.k+'"><img alt="" loading="lazy" decoding="async" src="'+scnMap(x)+'"><span class="sct"><b>'+esc(x.n)+scnTag(x.n)+'</b><span class="mute">'+esc(x.set)+'</span><span>'+[esc(x.mission),vs.join(" / "),x.min?esc(x.min)+' min':''].filter(Boolean).join(" · ")+'</span><span class="rec">'+(r.n?r.n+(r.n===1?" game":" games")+" logged":"Not played yet")+'</span></span></button>'}).join("")}
function dlg(n,html){lbx();var d=document.createElement("div");d.id="lb";d.setAttribute("role","dialog");d.setAttribute("aria-label",n);d.innerHTML='<div class="lbi lbw">'+html+'</div>';document.body.appendChild(d)}
function scnModal(z){dlg(z.n,'<div class="gh"><strong>'+esc(z.n)+'</strong><button class="sm" data-a="lbx">Close</button></div>'+scnBody(z)+'<p><button class="sm" data-a="lbx">Close</button></p>')}
function lbImg(src,n){dlg(n||"Image",'<img alt="'+esc(n)+'" src="'+esc(src)+'"><p class="acts">'+(/^blob:/.test(src)?'':'<a class="sm btnl" href="'+esc(src)+'" target="_blank" rel="noopener">Open full size</a> ')+'<button class="sm" data-a="lbx">Close</button></p>')}
function scr(){var f=$("#gf"),e=$("#scr");if(!f||!e)return;var z=scnBy(f.elements.s.value);if(!z){e.hidden=true;e.innerHTML="";return}
 e.hidden=false;e.innerHTML='<span><b>Scoring:</b> '+z.vp.map(function(v){return esc(v[0])+(/\d$/.test(v[0])?": ":" ")+esc(v[1])}).join(" · ")+'</span><button type="button" class="sm" data-a="scni">Scenario details</button>'}

function R(){
 if(window.CW)CW.reg();
 $("#app").innerHTML=({cw:function(){return CW.page()},sw:function(){return SM.page()},home:UI.home,log:vLog,hist:vHist,sq:vSq,tour:vTour,stats:vStats,scn:vScn,db:vDb,rules:function(){return RV.view()},lib:vLib,col:vCol,fb:FB.page,fbm:FB.mine,fbi:FB.inbox,guide:GD.page,dice:DK.page,prac:prac,ev:EV.page})[tab]();
 if(tab==="rules")RV.after();
 if(tab==="log"){fmtUI();if(ge)fillLog();gszUI();deck("red");deck("blue");vp();scr();scnErr();if(window.ST)ST.form();if(window.HD)HD.form();UI.paint()}
 if(tab==="sq"&&sqe!==null){fillSq();deck("sq")}
 if(tab==="tour"&&tse!==null){fillTs();tChk()}
 if(tab==="db")dbRender();
 if(tab==="lib"&&window.GAsync)GAsync.paint();
 if(tab==="lib"&&window.CV)CV.savedCount().then(function(n){var t=$("#hdst");if(t&&!t.textContent&&n)t.textContent=n+" of "+CV.total()+" saved."});
 document.querySelectorAll("#nav [data-t]").forEach(function(b){b.setAttribute("aria-current",b.dataset.t===tab)});if(tab==="prac"&&window.PRAC&&FB.prac())PRAC.after();UI.after();if(window.CW)CW.after();FB.after();GD.after()}
// Practice v AI is only loaded when it is opened. While it is being tested only the app's owner and chosen testers see it (FB.prac)
// 3v3 squads for Practice v AI, as card numbers (a Card workshop card has none)
function pracSq(){return allSq().map(function(q){return{sz:qsz(q),x4:q12(q),cr:q.cr?UI.key(q.cr):"",id:q.id,name:q.name,rec:!!q.rec,u:(q.u||[]).filter(Boolean).map(UI.key),t:(q.t||[]).filter(Boolean).map(UI.key)}})}
function prac(){if(!FB.prac())return '<h2>Practice v AI</h2><p class="mute">This page is still being tested, so it isn’t open yet.</p>';if(window.PRAC)return PRAC.page();
 import("./practice.js").then(function(){if(tab==="prac")R()},function(){if(tab==="prac")$("#app").innerHTML='<h2>Practice v AI</h2><p>This page didn’t load. Check your connection, then open it again.</p>'});
 return '<h2>Practice v AI</h2><p class="mute">Loading…</p>'}
function go(t,m){tab=t;arm="";say(m||"");R();window.scrollTo(0,0)}

document.addEventListener("click",function(e){
 if(e.target.id==="lb")return lbx();
 var b=e.target.closest("button");if(!b)return;
 if(b.dataset.a==="ntsw")return ntSet(b.dataset.c,!!b.dataset.v);
 if(b.dataset.t){if(b.dataset.psv)psv=b.dataset.psv;FROM={};ge="";sqe=null;scv="";if(window.CW)CW.leave();if(window.SM)SM.home();if(b.dataset.t==="rules"&&window.RV)RV.reset();return go(b.dataset.t)}
 var a=b.dataset.a,i=b.dataset.i;
 if(a==="psv"){psv=b.dataset.v;R();var pb=document.querySelector('button[data-a="psv"][aria-pressed="true"]');if(pb)pb.focus({preventScroll:true});return}
 if(a==="gdel"||a==="sqdel"){var k=(a==="gdel"?"g":"s")+i;if(arm!==k){arm=k;return R()}
  S.del[i]=now();if(a==="gdel")S.games=S.games.filter(function(g){return g.id!==i});else{S.squads=S.squads.filter(function(q){return q.id!==i});if(hfs===i)hfs=""}
  arm="";save();say("Deleted.");R()}
 if(a==="gedit"){ge=i;go("log")}
 if(a==="gcancel"){ge="";if(window.HD)HD.clear();go("hist")}
 if(a==="sqnew"){sqe="";go("sq")}
 if(a==="sqedit"){sqe=i;go("sq")}
 if(a==="sqf"){sqf=+b.dataset.v;return R()}
 if(a==="sqx"){sqx=+b.dataset.v;return R()}
 if(a==="sqx4"){var xf=$("#sf");if(xf){xf.elements.sqx4.value=b.dataset.v;x4Fill();deck("sq");UI.paint()}return}
 if(a==="sqsz"){var sf=$("#sf");if(sf){sf.elements.sqsz.value=b.dataset.v;deck("sq");UI.paint()}return}
 if(a==="sqcopy"){var q=sqBy(i),c=JSON.parse(JSON.stringify(q));delete c.rec;delete c.scn;delete c.side;c.id=ago()+"c";c.m=now();c.name=q.name+" (copy)";S.squads.push(c);save();sqe=c.id;go("sq","Copied. Change it and save.")}
 if(a==="sqcancel"){sqe=null;go("sq")}
 if(a==="exp")$("#bk").value=JSON.stringify(withPrac(S));
 if(a==="imp"){if(arm!=="imp"){arm="imp";var t=$("#bk").value;R();$("#bk").value=t;$("details").open=true;return}arm="";load($("#bk").value)}
 if(a==="dl")dl();
 if(a==="hdall"&&window.CV){b.disabled=true;CV.saveAll(function(d,n,x){var t=$("#hdst");if(t)t.textContent="Saving "+d+" of "+n+(x?" ("+x+" failed)":"")}).then(function(r){var t=$("#hdst");if(t)t.textContent=r.bad?"Saved "+(r.n-r.bad)+" of "+r.n+". Try again with a better connection for the rest.":"All "+r.n+" images saved for offline use.";b.disabled=false}).catch(function(){var t=$("#hdst");if(t)t.textContent="This browser can’t save images for offline use.";b.disabled=false})}
 if(a==="dbk"){dbk=b.dataset.v;R()}
 if(a==="dbt"){dbt=dbt===b.dataset.v?"":b.dataset.v;R()}
 if(a==="dtr"){dbq=b.dataset.v;R();window.scrollTo(0,0)}
 if(a==="dbc"){dbq="";dbk="all";dbt="";dbs="";R()}
 if(a==="dbo"){if(window.CV)CV.open(b.dataset.k,dbL);else lb(b.dataset.k)}
 if(a==="lbx")lbx();
 if(a==="scmk"){SM.home();delete FROM.sw;return go("sw")}
 if(a==="sco"){delete FROM.scn;scv=b.dataset.v;go("scn")}
 if(a==="scback"){if(!fromBack("scn")){scv="";go("scn")}}
 if(a==="plno"||a==="plyes"){var ps=$("#plsh");if(ps)ps.remove();var pf=$("#gf");if(a==="plyes"&&pf){pf.dataset.np="1";if(pf.requestSubmit)pf.requestSubmit();else pf.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}))}return}
 if(a==="scgo"){var sz=scnBy(b.dataset.v);if(sz){lbx();FROM.scn=tab==="scn"?null:fromSnap();if(!FROM.scn)delete FROM.scn;scv=sz.k;go("scn")}}
 if(a==="scni"){var gz=scnBy($("#gf").elements.s.value);if(gz)scnModal(gz)}
 if(a==="scimg")lbImg(b.dataset.v,b.dataset.n);
 if(a==="vpm"||a==="vpp"){var vi=$("#gf").elements[b.dataset.c+"v"],vn=parseInt(vi.value,10);vn=isNaN(vn)?(a==="vpp"?1:0):vn+(a==="vpp"?1:-1);vi.value=String(Math.max(0,Math.min(999,vn)));vp()}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.name==="s"&&t.form&&t.form.id==="gf"){scr();scnErr();gszUI();reqFill("red");reqFill("blue");deck("red");deck("blue");UI.paint();return}
 if(t.name==="gsz"&&t.form&&t.form.id==="gf"){gszUI();deck("red");deck("blue");UI.paint();return}
 if(t.id==="ds"){dbs=t.value;dbRender();return}
 if(t.id==="hfp"){hfp=t.value;return R()}
 if(t.id==="spf"){spf=t.value;return R()}
 if(t.id==="hfs"){hfs=t.value;return R()}
 if(t.id==="sqo"){sqo=t.value;try{localStorage.setItem("ga-sqsort",sqo)}catch(e){}return R()}
 if(t.id==="bf"){var fl=t.files[0];if(!fl)return;var rd=new FileReader();rd.onload=function(){load(String(rd.result))};rd.readAsText(fl);return}
 if(t.dataset.a==="usq"){var q=sqBy(t.value);if(q&&!q12(q))fillSide($("#gf"),t.dataset.c,q.u,q.t,q.cr);else reqFill(t.dataset.c);deck(t.dataset.c);return}
 var m=/^(red|blue|sq)(u\d|t\d|p|pn|cr0)$/.exec(t.name||"");if(m){if(m[2]==="p")reqFill(m[1]);deck(m[1])}vp()});
document.addEventListener("submit",function(e){
 e.preventDefault();var f=e.target,d=new FormData(f),v=function(n){return(d.get(n)||"").toString().trim()};
 if(f.id==="gf"){scnErr();var pr=deck("red").concat(deck("blue"));if(!v("s"))pr.push("scenario");if(pr.length){delete f.dataset.np;return say("Fix the problems shown before saving.")}
  var fm=v("fmt")||"fr",rd=fm==="cc"?v("rd"):"",tq=fm==="fr"||isCut(rd);if(fm==="cc"&&!rd)return say("Choose the Challenger Cup round.");
  if(tq&&v("redv")!==""&&v("redv")===v("bluev")&&!v("last"))return say(fm==="fr"?"VP are tied: choose who activated last.":"VP are tied: choose who took the second turn.");
  if(fm==="cc"&&tq&&v("redv")!==""&&v("redv")===v("bluev")&&v("fst")===v("last"))return say("The same player can’t go first and take the second turn. Check Who went first and the tie question.");
  var trk=["red","blue"].filter(function(c){return!ntOn(c)});if(!f.dataset.np&&trk.length&&trk.every(function(c){return!playedOf(c).length})){say("");return plAsk(f,trk)}delete f.dataset.np;
  var side=function(c,n){var pq=poolReg(c),u=pq?poolPick(c,"u"):pick(f,c,MAXU,"u"),cr=pq?"":crOf(f,c),nt=ntOn(c),t=nt?[]:pq?poolPick(c,"t"):pick(f,c,9,"t"),vp=parseInt(v(c+"v"),10),pl=v(c+"p")==="__new"?v(c+"pn"):v(c+"p");if(pl&&S.lib.p.indexOf(pl)<0){S.lib.p.push(pl)}
   var o={p:pl||n,v:isNaN(vp)?null:vp,u:u,t:t},q=sqBy(v(c+"sq"));if(cr)o.cr=cr;if(pq&&fm==="cc"){o.ts=v(c+"ts");o.tq=+v(c+"tq")||0}else if(fm==="fr"&&q&&same(q.u,u)&&(nt||same(q.t,t))&&(q.cr||"")===cr)o.sq=q.id;else if(poolSq(c))o.sq=q.id;
   if(nt)o.nt=1;else{var pd=playedOf(c);if(pd.length)o.pl=pd;var dw=window.HD&&HD.drawn(c);if(dw&&dw.length)o.dw=dw}if(window.ST&&ST.use())o.sc=ST.side(c);
   if(d.get(c+"sv")&&!o.sq&&u.length&&t.length){var ns={id:ago()+c[0],m:now(),name:v(c+"svn")||(o.p+" "+v("d")),u:abc(u),t:abc(t)};if(fsz(c)===5){ns.sz=5;if(cr)ns.cr=cr}S.squads.push(ns);o.sq=ns.id}
   return o};
  var g={id:ge||ago(),m:now(),d:v("d"),s:v("s"),red:side("red","Red"),blue:side("blue","Blue")};if(window.CW&&(CW.has(g.red.u,g.red.t)||CW.has(g.blue.u,g.blue.t)))g.cc=1;if(SM.gameC(g.s,ge&&S.games.filter(function(x){return x.id===ge})[0]))g.cs=1;if(v("note"))g.note=v("note");g.fmt=fm;g.mode=fm==="cc"?"tour":"std";if(rd)g.rd=rd;if(v("fst"))g.fst=v("fst");if(tq&&g.red.v!=null&&g.red.v===g.blue.v)g[fm==="fr"?"last":"sec"]=v("last");if(window.ST&&ST.use())g.tk=ST.log();if(fm!=="cc"&&fsz("red")===5)g.sz=5;
  if(ge)S.games=S.games.map(function(x){return x.id===ge?g:x});else S.games.push(g);
  var was=ge;ge="";if(window.HD)HD.clear();save();go("hist",was?"Game updated.":"Game saved. Open it to send a copy to your opponent.")}
 if(f.id==="sf"){var p2=deck("sq");if(p2.length)return say("Fix the squad problems shown before saving.");if(recBy(sqe))return say("Built-in squads can’t be changed. Copy it first.");
  var sp=poolReg("sq"),s={id:sqe||ago(),m:now(),name:v("sqn"),u:abc(sp?poolPick("sq","u"):pick(f,"sq",MAXU,"u")),t:abc(sp?poolPick("sq","t"):pick(f,"sq",tS("sq"),"t"))};if(!sp&&x4f())s.x4=1;if(!sp&&fsz("sq")===5){s.sz=5;s.cr=crOf(f,"sq")}if(v("sqnote"))s.note=v("sqnote");if(v("sqcc")==="1")s.cc=1;
  if(sqe)S.squads=S.squads.map(function(x){return x.id===sqe?s:x});else S.squads.push(s);
  sqe=null;save();go("sq","Squad saved.")}
 if(f.id==="lf"){S.lib.u=lines(v("u"));S.lib.t=lines(v("t"));S.lib.s=lines(v("s"));S.libm=now();save();go("lib","Lists saved.")}
});
// Save game with no tactics marked Played: ask first (Go back / Save anyway)
function plAsk(f,trk){trk=trk||["red","blue"];var e=f.elements,nm=function(c){var p=e[c+"p"].value==="__new"?e[c+"pn"].value.trim():e[c+"p"].value;return p||(c==="red"?"Red":"Blue")};
 var o=$("#plsh");if(o)o.remove();var d=document.createElement("div");d.className="sheet";d.id="plsh";d.addEventListener("click",function(ev){if(ev.target===d)d.remove()});
 d.innerHTML='<div role="alertdialog" aria-modal="true" aria-labelledby="plsht" aria-describedby="plshd"><h3 id="plsht">No cards marked as played</h3><p id="plshd">'+(trk.length>1?'Neither <b>'+esc(nm("red"))+'</b> (Red) nor <b>'+esc(nm("blue"))+'</b> (Blue) has any':'<b>'+esc(nm(trk[0]))+'</b> ('+(trk[0]==="red"?"Red":"Blue")+') has no')+' tactics cards ticked as Played. Played cards are used in your stats.</p><div class="bt2"><button type="button" class="sm" data-a="plno">Go back</button><button type="button" class="go" data-a="plyes">Save anyway</button></div></div>';
 document.body.appendChild(d);d.querySelector("button[data-a=plno]").focus()}
function vp(){var f=$("#gf");if(!f)return;SX.askUI();gameChkAgain("red");gameChkAgain("blue");var a=f.elements.redv.value,b=f.elements.bluev.value,w="";
 var fm=f.elements.fmt.value,tq=fm==="fr"||isCut(f.elements.rd.value),lt=f.elements.last.value,tie=a!==""&&b!==""&&+a===+b,pend=tie&&tq&&!lt;$("#lastw").hidden=!(tie&&tq);
 var qt=fm==="fr"?"who activated last":"who took the second turn";$("#lastq").textContent="Tied on VP: "+qt+"?";
 if(a!==""&&b!==""){a=+a;b=+b;w=a>b?"red":b>a?"blue":tq?(lt||""):"draw"}
 ["red","blue"].forEach(function(c){var s=f.querySelector(".side."+c);s.classList.toggle("won",w===c);s.classList.toggle("lost",!!w&&w!=="draw"&&w!==c)});
 var e=$("#wb");
 if(pend){e.textContent="Tied at "+a+" VP: choose "+qt;e.className="wb win-draw"}
 else if(!w){e.textContent="";e.className="wb"}
 else if(w==="draw"){e.textContent="Draw at "+a+" VP each";e.className="wb win-draw"}
 else{var ps=f.elements[w+"p"],nm=ps.value==="__new"?f.elements[w+"pn"].value.trim():ps.value;e.textContent="🏆 "+(nm||(w==="red"?"Red":"Blue")+" player")+(tie?" wins on the tie-break, "+a+" VP each":" wins, "+Math.max(a,b)+" VP to "+Math.min(a,b));e.className="wb win-"+w}}
document.addEventListener("input",function(e){var n=e.target.name;if((n==="redv"||n==="bluev")&&/\D/.test(e.target.value))e.target.value=e.target.value.replace(/\D/g,"");if(n==="redv"||n==="bluev"||n==="redpn"||n==="bluepn")vp();if(e.target.id==="dq"){dbq=e.target.value;dbRender()}});
// Recommended on the Squads page starts closed; stay open while the app is running once opened
document.addEventListener("toggle",function(e){if(e.target.classList.contains("recd"))sqro=e.target.open},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"){lbx();var ps=$("#plsh");if(ps)ps.remove()}});
if(!S.v7){S.lib.u=SEED.slice();S.v7=1;save()}
if(!S.v6){var ren={};OLDU.forEach(function(o,i){ren[o]=SEED15[i]});S.lib.u=SEED.slice();S.games.forEach(function(g){["red","blue"].forEach(function(c){g[c].u=g[c].u.map(function(u){return ren[u]||u})})});S.v6=1;save()}
if(!S.v5){S.v5=1;save()}
if(!S.v4){S.lib.t=SEEDT.slice();S.v4=1;save()}
if(!S.abc){var srt=function(q){var u=abc(q.u),t=abc(q.t),ch=u.join("|")!==q.u.join("|")||t.join("|")!==q.t.join("|");q.u=u;q.t=t;return ch};S.squads.forEach(function(q){if(srt(q))q.m=now()});(S.tsq||[]).forEach(function(r){var ch=0;r.regs.forEach(function(q){if(srt(q))ch=1});if(ch)r.m=now()});S.abc=1;save()}
if(!S.t36){SEEDT.forEach(function(n){if(S.lib.t.indexOf(n)<0)S.lib.t.push(n)});S.lib.t.sort(function(a,b){return a.localeCompare(b)});S.t36=1;S.libm=now();save()}
if(!S.v3){S.lib.u=SEED.slice();S.v3=1;save()}
if(!S.v2){SC.forEach(function(n){if(S.lib.s.indexOf(n)<0)S.lib.s.push(n)});S.v2=1;save()}
if(!S.sv1){sv1(S);save()}
if(!S.dx5){dx5(S);save()}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
R();
