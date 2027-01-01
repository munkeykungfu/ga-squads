// Cards from sets that aren't out yet, typed from previews: EX03 and EX04 (Liam's preview pictures and, for EX03's tactics cards, real cards, 2027-01-01).
// ONLY THE APP'S OWNER SEES THEM, by the same check as the new card design (newcards.js). Their only pictures are our own (img/cards).
// PX.set(true) adds them to every card list in the app, PX.set(false) takes them out again. They are never saved in the lists in S.lib.
// To give a set to everyone: move its cards to carddata.js, then add them to SEED, UT, TAC and CT in app.js like the other sets, and
// add them to S.lib once (like S.t36). A card's place in shortcode.js stays as it is.
// Practice v AI knows their rules (practice-engine.js), and can only use them while they are in the lists.
var PX=(function(){
var C={
"EX03-U01":{name:"Gouf MS-07B",hp:15,vp:8,tl:2,sig:"Heat Rusher",tr:["Ramba Ral","Zeon"],w:[{n:"Heat Saber",e:"[Strength +2] while attacking an enemy affected by [Slow].",c:"[Damage +1].",s:[2,1,4]},{n:"Heat Rod",e:"[Before Attack Roll] Pull 1 the target.",c:"Gain [Energy 1].",s:[3,2,6]}],a:[{n:"Shock",k:"command",cost:"Energy 1",e:"Deal [Damage 1] to an adjacent enemy. Then, [Slow] it."},{n:"Exemplar Commander",k:"response",e:"At the start of Round 5 and 10 of each Phase: An allied Mass Produced unit within 4 hexes gains [Energy 1]."}],set:"EX03"},
"EX03-U02":{name:"Magella Attack",hp:10,vp:5,tl:1,sig:"Heavy Assault",tr:["Zeon","Mass Produced"],w:[{n:"3-Barrel Machine Gun",c:"[Slow] the target.",s:[2,2,3]},{n:"175mm Cannon",e:"[Strength -1] for each hex between this unit and the target.",c:"[Damage +1].",s:[4,4,9]}],a:[{n:"Rolling In",k:"command",cost:"Energy 1",e:"Move 1. Then, deal [Damage 1] to an enemy within [Range 2]."},{n:"Opportunist",k:"ongoing",e:"This unit gains [Strength +2] while attacking damaged enemy units."}],set:"EX03"},
"EX03-U03":{name:"Magella Top",hp:8,vp:5,tl:2,sig:"Air Support",tr:["Zeon","Mass Produced"],w:[{n:"175mm Cannon",e:"This attack ignores Line of Sight.",c:"[Damage +1].",s:[2,4,3]}],a:[{n:"Combined Arms",k:"response",cost:"Energy 1",e:"[Before Attack Roll] Another attacker within [Range 3] gains [Strength +3] this attack."},{n:"Eyes in the Sky",k:"ongoing",e:"Other allied units within [Range 3] gain [Accuracy +1]."},{n:"Hover",k:"ongoing",e:"This unit ignores terrain movement penalties."}],set:"EX03"},
"EX04-U01":{name:"Wing Gundam XXXG-01W",hp:12,vp:8,tl:3,sig:"Completing the Mission",tr:["Heero Yuy","G Team"],w:[{n:"Machine Cannons",tags:["AOE"],c:"[After Combat Damage] [Fracture] the targets.",s:[2,"SP",3],hx:[[0,-4],[0,-2],[1,-3],[1,-1],[2,-2]]},{n:"Buster Rifle",tags:["AOE"],c:"[Damage +1].",s:[4,"SP",7],hx:[[0,-10],[0,-8],[0,-6],[0,-4],[0,-2]]}],a:[{n:"Jet Wing",k:"command",cost:"Energy 1",e:"Move 1 and this unit ignores Line of Sight this activation."},{n:"Execute the Mission",k:"ongoing",e:"This unit and other allied units within 4 hexes gain [Strength +2] when targeting more than one enemy with an attack."},{n:"Hover",k:"ongoing",e:"This unit ignores terrain movement penalties."}],set:"EX04"},
"EX04-U02":{name:"Gundam Deathscythe XXXG-01D",hp:12,vp:8,tl:2,sig:"Bringer of Demise",tr:["Duo Maxwell","G Team"],w:[{n:"Buster Shield",e:"[Timeline -1] while targeting Garrisons (min. 1).",c:"Gain [Energy 1].",s:[2,2,3]},{n:"Beam Scythe",tags:["AOE"],e:"Enemies can't use [Response] abilities during this attack.",c:"[Crit] [Damage +3].",s:[3,"SP",5],hx:[[-1,-1],[0,-2],[1,-1]]}],a:[{n:"Reaper's Harvest",k:"command",cost:"Energy 1",e:"Beam Scythe gains [Strength +1] this activation for each Garrison you've defeated."},{n:"Hyper Jammer",k:"ongoing",e:"This unit can't be attacked or affected by enemies at [Range 3] or more."}],set:"EX04"},
"EX04-U03":{name:"Gundam Heavyarms XXXG-01H",hp:14,vp:8,tl:2,sig:"Firestorm",tr:["Trowa Barton","G Team"],w:[{n:"Micro Missiles",tags:["AOE"],c:"[Disarm] the targets.",s:[2,"SP",3],hx:[[0,-4],[0,-2],[1,-5],[1,-3],[1,-1],[2,-4],[2,-2]]},{n:"Beam Gatling",e:"When declaring targets for this attack, spend any number of [Ammo]. Target an enemy for each [Ammo] spent.",c:"[Damage +1].",s:[3,4,4]}],a:[{n:"Tactical Reload",k:"command",cost:"Energy 1",e:"Move 1 and gain 1 [Ammo]."},{n:"Firing Line",k:"ongoing",e:"If this unit hasn't moved this activation, its attacks gain [Accuracy +1] and [Strength +1]."}],tok:{n:"Ammo",q:3},set:"EX04"},
"EX03-T01":{name:"Ramba Ral's Determination",type:"response",sig:"Heat Rusher",e:"[After Attack Roll] If Gouf is defending, it gains [Energy 1], 1 [Shield], and 1 [Strength] Upgrade.",set:"EX03"},
"EX03-T02":{name:"Follow Through",type:"response",sig:"Heavy Assault",e:"After another allied unit resolves an attack: Magella Attack makes an attack at [Timeline -2].",set:"EX03"},
"EX03-T03":{name:"Top Reinforcements",type:"command",sig:"Air Support",e:"Add a Magella Top Reinforcement to your Reserve and place its [Timeline] token at the end of the next round. After it is defeated, remove both the unit and its [Timeline] token from the game.",set:"EX03"},
"EX03-T04":{name:"Garma's Funeral",type:"response",tr:["Zeon"],e:"After an allied unit is defeated: An allied unit on the battlefield gains [Energy 1] and 1 [Strength] Upgrade.",set:"EX03"},
"EX03-T05":{name:"Spacenoid Ascendancy",type:"response",tr:["Zeon"],e:"After an allied unit deals 3 or more [Damage] to an enemy unit: That allied unit gains [Energy 2].",set:"EX03"},
"EX03-T06":{name:"Built for Efficiency",type:"command",e:"Each allied Mass Produced unit on the battlefield moves down 1 [Timeline] (units can't go below the current round).",set:"EX03"},
"EX03-T07":{name:"Energy Burst",type:"command",e:"Your active unit deals [Damage 1] for each [Energy] on it to an enemy within [Range 3].",set:"EX03"},
"EX03-T08":{name:"Giant Slayer",type:"response",e:"[Before Attack Roll] The attacking Mass Produced unit gains [Strength +4] this attack.",set:"EX03"},
"EX03-T09":{name:"They Just Keep Coming!",type:"response",e:"After an allied Mass Produced unit is defeated: It takes 1 less [Timeline] penalty and immediately redeploys to the hex it was defeated on.",set:"EX03"},
"EX04-T01":{name:"Orbital Bombardment",type:"command",sig:"Completing the Mission",e:"Wing Gundam deals [Damage 2] to an enemy unit within [Range 3]. Move 1 that enemy unit, ignoring Engagement and terrain penalties.",set:"EX04"},
"EX04-T02":{name:"Death's Edge",type:"command",sig:"Bringer of Demise",e:"Gundam Deathscythe defeats an adjacent enemy with 4 or less HP.",set:"EX04"},
"EX04-T03":{name:"Spiral Slash",type:"attack",sig:"Firestorm",w:[{n:"Army Knife",e:"[Strength +3] if Gundam Heavyarms has no [Ammo]. [After Combat Damage] Gain up to 3 [Ammo].",c:"[Damage +1].",s:[2,1,4]}],set:"EX04"},
"EX04-T04":{name:"Launch the Operation",type:"command",tr:["G Team"],e:"Each allied G Team unit Moves 2.",set:"EX04"},
"EX04-T05":{name:"Meteor Blast",type:"command",tr:["G Team"],e:"Your active G Team unit's attacks cost [Timeline -1] (min. 1) this activation. If that unit deals [Damage] to two or more enemies, draw 1 card.",set:"EX04"},
"EX04-T06":{name:"Alone, Not Weak",type:"response",tr:["G Team"],e:"[After Attack Roll] A defender is dealt [Damage -3] this attack and an additional [Damage -1] for each enemy unit within [Range 3].",set:"EX04"},
"EX04-T07":{name:"Mission Comes First",type:"response",tr:["G Team"],e:"When an allied unit would be defeated, before returning it into your Reserve: Deal [Damage 3] to each enemy within [Range 4].",set:"EX04"},
"EX04-T08":{name:"Targets in Sight",type:"response",tr:["G Team"],e:"[Before Attack Roll] The attacker gains [Strength +4] this attack if there are two or more enemies within [Range 3].",set:"EX04"},
"EX04-T09":{name:"Quick Launch",type:"command",e:"Your active unit gains [Speed +2] this activation. Remove all status effects from it.",set:"EX04"}};
var on=false,U=[],T=[];
function q(s){return s.replace(/'/g,"\u2019")}
function put(a,x){if(a.indexOf(x)<0)a.push(x)}
function drop(a,x){var i=a.indexOf(x);if(i>=0)a.splice(i,1)}
function cmp(a,b){return a.localeCompare(b)}
Object.keys(C).forEach(function(k){var c=C[k];
 if(/-U/.test(k))U.push({k:k,n:q(c.name).replace(/ ([A-Z]{2,}-?[\dA-Z\/-]*)$/," ($1)")+" ["+k+"]",tr:[c.sig].concat(c.tr)});
 else T.push({k:k,n:q(c.name)+" ("+k+")",r:k+"|"+q(c.name)+"|"+c.type.charAt(0).toUpperCase(),tr:c.sig||(c.tr||[])[0]})});
// app.js calls this once its lists are ready, newcards.js when someone signs in or out
function set(v){if(v===on||typeof SEEDT==="undefined"||!window.CD)return;on=v;var f=v?put:drop;
 Object.keys(C).forEach(function(k){if(v)CD[k]=C[k];else delete CD[k]});
 U.forEach(function(x){f(SEED,x.n);if(v)UT[x.n]=x.tr;else delete UT[x.n]});
 T.forEach(function(x){f(TAC,x.r);f(SEEDT,x.n);if(v){TY[x.n]=x.r.slice(-1);if(x.tr)CT[x.k]=x.tr}else{delete TY[x.n];delete CT[x.k]}});
 f(FAC,"G Team");SEED.sort(cmp);SEEDT.sort(cmp);COLX=null}
// a list from S.lib with these cards added, for the drop-downs and pickers
function add(a,L){return on?a.concat(L.map(function(x){return x.n}).filter(function(n){return a.indexOf(n)<0})).sort(cmp):a}
return{C:C,has:function(k){return C.hasOwnProperty(k)},set:set,us:function(a){return add(a,U)},ts:function(a){return add(a,T)}}})();
