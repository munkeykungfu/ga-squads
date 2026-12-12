const U=s=>s, T=(n,c)=>n+" ("+c+")";
const fv=["Gundam (RX-78-2) [DX01-U01]","Guncannon (RX-77-2) [DX01-U02]","Guntank (RX-75) [DX01-U03]"];
const fvt=[T("Last Shooting","DX01-T01"),T("Cowardly Reflex","DX01-T02"),T("Federation Advance","DX01-T06"),T("Pin Down","DX01-T07"),T("Three Man Team","DX01-T08"),T("White Base Support","DX01-T09"),T("Federation Fire","DX01-T10"),T("Focus","DX01-T28"),T("Shoulder Bash","DX01-T29")];
const zl=["Zeong (MSN-02) [DX01-U09]","Rick Dom (MS-09R) [DX01-U08]","Zaku I (MS-05B) [DX01-U07]"];
const zlt=[T("Three-Pronged Assault","DX01-T17"),T("Dominion of Zeong","DX01-T18"),T("Clean Shot","DX01-T21"),T("Guerrilla Tactics","DX01-T22"),T("Through the Debris","DX01-T23"),T("Zeonic Devotion","DX01-T24"),T("Colony Suppression","DX01-T25"),T("Zaku Ambush Tactics","DX01-T26"),T("Underdog Strike","DX01-T30")];
const wm=["Gundam Aerial (XVX-016) [EX02-U01]","Gundam Pharact (FP/A-77) [EX02-U02]","Darilbalde (MD-0064) [EX02-U03]"];
const wmt=[T("Bit Assault","EX02-T01"),T("Cold Silence","EX02-T02"),T("Ísvara Assault","EX02-T03"),T("Dismantle","EX02-T04"),T("Drone Assault","EX02-T05"),T("Interference Pattern","EX02-T06"),T("BIT Shield","EX02-T07"),T("Linked Strike","EX02-T08"),T("Interception","EX02-T09")];
const ww=["Gundam Barbatos Lupus Rex (ASW-G-08) [ST01-U03]","Wing Gundam Zero (EW) (XXXG-00W0) [ST01-U02]","Gundam Epyon (EW) (OZ-13MS) [ST01-U05]"];
const wwt=[T("Sacrificial Overload","ST01-T02"),T("Iron-Blooded Tenacity","ST01-T03"),T("War Edge","ST01-T11"),T("Armor Shatter","ST01-T04"),T("Thrust Boosters","ST01-T07"),T("Breaking Blow","ST01-T08"),T("Quick Block","ST01-T09"),T("Ghost Step","ST01-T14"),T("Strikethrough","ST01-T18")];
const lb=["Unicorn Gundam (Destroy Mode) (RX-0) [EX01-U01]","Delta Plus (MSN-001A1) [EX01-U03]","Torohachi (TOLRO-800) [EX01-U02]"];
const lbt=[T("Psycho-Frame Overload","EX01-T01"),T("Critical Rescue","EX01-T02"),T("Swift Appropriation","EX01-T03"),T("Full System Burn","EX01-T04"),T("On-Site Integration","EX01-T05"),T("Salvage Systems","EX01-T06"),T("Special OPs","EX01-T07"),T("Target Reacquisition","EX01-T08"),T("Grunt’s Guard","EX01-T09")];
const abc=a=>a.slice().sort((x,y)=>x.localeCompare(y));
const sq=[["sqfv","Federation Vanguard",fv,fvt,"Guntank holds the line, Gundam pushes the objective."],["sqzl","Zeon Last Stand",zl,zlt,"Zeong in the middle, Rick Dom screens."],["sqwm","Witch from Mercury",wm,wmt,"Lots of Command. Save BIT Shield for Aerial."],["sqww","Wing and Wolf",ww,wwt,""],["sqlb","Londo Bell Patrol",lb,lbt,""]].map(([id,name,u,t,note],i)=>{const o={id,m:1765000000000+i,name,u:abc(u),t:abc(t)};if(note)o.note=note;return o});
sq.push({id:"sqtf",m:1765000000009,name:"Federation Task Force",sz:5,u:abc(["Gundam (RX-78-2) [DX01-U01]","Guncannon (RX-77-2) [DX01-U02]","Guntank (RX-75) [DX01-U03]","GM (RGM-79) [DX01-U04]","GM (RGM-79) [DX01-U04]"]),cr:"White Base (SCV-70) [DX01-U06]",t:abc(fvt),note:"5v5: White Base carries the GMs up the middle."});
const S={id:{},lib:{p:["Alex","Sam","Jordan","Casey"],u:[],t:[],s:["Sleeping Leviathan","Azure Fang","Operation Lockdown","Operation Gravedigger","Operation Shattered Vortex"]},squads:sq};
const by=id=>sq.find(q=>q.id===id);
const side=(p,id,v,np)=>{const q=by(id);return{p,v,u:q.u.slice(),t:q.t.slice(),sq:id,pl:q.t.filter((_,i)=>i%3===np%3||i===np).slice(0,4)}};
const G=[["2026-11-14","Sleeping Leviathan",["Sam","sqzl",13],["Alex","sqfv",19],"Close until Phase 2."],
["2026-11-21","Azure Fang",["Jordan","sqwm",22],["Casey","sqww",9],""],
["2026-11-22","Operation Lockdown",["Alex","sqfv",15],["Jordan","sqwm",17],"Jordan held the centre objective all game."],
["2026-11-28","Operation Gravedigger",["Casey","sqlb",14],["Sam","sqzl",14],""],
["2026-11-29","Sleeping Leviathan",["Jordan","sqwm",21],["Sam","sqzl",12],""],
["2026-12-03","Operation Shattered Vortex",["Alex","sqfv",10],["Jordan","sqwm",21],""],
["2026-12-05","Azure Fang",["Casey","sqww",16],["Alex","sqlb",11],"Tried Wing Zero up front."],
["2026-12-06","Sleeping Leviathan",["Alex","sqfv",18],["Sam","sqzl",13],"Federation Fire won it."]];
S.games=G.map(([d,s,r,b,note],i)=>{const g={id:"g"+i,m:1765100000000+i,d,s,red:side(r[0],r[1],r[2],i),blue:side(b[0],b[1],b[2],i+1),fmt:"fr",mode:"std"};if(note)g.note=note;if(r[2]===b[2])g.last="blue";return g});
// Challenger Cup game
const regA={n:"Federation",r:"1",c:"T8",u:["Gundam (RX-78-2) [DX01-U01]","Guncannon (RX-77-2) [DX01-U02]","Guntank (RX-75) [DX01-U03]","GM (RGM-79) [DX01-U04]"],t:[T("Last Shooting","DX01-T01"),T("Cowardly Reflex","DX01-T02"),T("Dig In","DX01-T03"),T("Federation Advance","DX01-T06"),T("Pin Down","DX01-T07"),T("Three Man Team","DX01-T08"),T("White Base Support","DX01-T09"),T("Federation Fire","DX01-T10"),T("Federation Shield","DX01-T11"),T("Formation Defense","DX01-T12"),T("Focus","DX01-T28"),T("Shoulder Bash","DX01-T29")]};
const regB={n:"Zeon",r:"2",c:"T4",u:["Zeong (MSN-02) [DX01-U09]","Rick Dom (MS-09R) [DX01-U08]","Zaku I (MS-05B) [DX01-U07]","Oggo (MP-02A) [DX01-U11]"],t:[T("Defensive Matrix","DX01-T15"),T("Veteran Swing","DX01-T16"),T("Three-Pronged Assault","DX01-T17"),T("Dominion of Zeong","DX01-T18"),T("Clean Shot","DX01-T21"),T("Guerrilla Tactics","DX01-T22"),T("Through the Debris","DX01-T23"),T("Zeonic Devotion","DX01-T24"),T("Colony Suppression","DX01-T25"),T("Zaku Ambush Tactics","DX01-T26"),T("Zeon Fortification","DX01-T27"),T("Underdog Strike","DX01-T30")]};
const regC={n:"Mercury",r:"3",c:"F",u:wm.concat(["Gundam Barbatos Lupus Rex (ASW-G-08) [ST01-U03]"]),t:wmt.concat([T("Iron-Blooded Tenacity","ST01-T03"),T("Armor Shatter","ST01-T04"),T("Thrust Boosters","ST01-T07")])};
S.tsq=[{id:"ts1",m:1765200000000,name:"Challenger Cup, January",regs:[regA,regB,regC]}];
S.games.push({id:"g9",m:1765300000000,d:"2026-12-09",s:"Operation Lockdown",fmt:"cc",mode:"tour",rd:"1",red:{p:"Alex",v:20,u:regA.u.slice(0,3),t:regA.t.slice(0,9),ts:"ts1",pl:regA.t.slice(0,3)},blue:{p:"Riley",v:14,u:zl.slice(),t:zlt.slice(),pl:zlt.slice(2,6)}});
S.lib.p.push("Riley");
S.col={s:{ST01:1,DX01:1,EX02:1,PA01:1},on:false,m:1765000000000};
S.del={};delete S.id;
module.exports=S;
