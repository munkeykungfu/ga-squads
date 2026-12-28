// Scenario maker (Scenario workshop page): make your own scenarios and maps, save them as a PDF, share them and use them in Log game.
// Data: S.cc.s=[{id,m,name,by,min,mission,brief,story,goal,win,vp:[VP per Objective],rules:[[name,text]],map:{z,l,g,t}}] (board.js pack),
// in the same saved data as everything else: about 1.5 KB each, synced and in backups. Pictures of the map are drawn when they are needed.
// The rest of the app sees a custom scenario as an SCN-shaped entry (entry()), found by scnBy() in app.js. It has cus:1 and a key "cs-<id>".
// Games store its name, like any other scenario, plus cs:1. Custom scenarios are for Friendly games only.
// Editor buttons carry data-sn (not data-a), so the app's other click handlers leave them alone.
// Loaded after custom.js, score.js, pdf.js, share.js and scenpages.js, before app.js. The board is drawn by board.js.
var SM=(function(){
var GROUND=["0","1","2","w","m"],NAME={0:"Flat ground",1:"Level 1",2:"Level 2",w:"Water",m:"Minovsky",B:"Base",G:"Garrison",O:"Objective",U:"Upgrade",E:"Energy",X:"Impassable",I:"Interaction",del:"Remove"};
var STEPS=[["Board"],["Ground",GROUND],["Bases",["B","del"]],["Garrisons",["G","del"]],["Objectives",["O","del"]],["Extras",["U","E","X","I","del"]],["Details"],["Check"]],LAST=7;
var SYM={off:["Off","Pieces go only where you tap."],turn:["Turned","Each piece is copied to the same spot seen from the other player’s seat, colours swapped."],flip:["Mirrored","Each piece is copied straight across the middle line, colours swapped, so both halves look like a reflection."]};
// the most of each token any official scenario uses
var MAX={G:10,O:5,U:10,E:4,X:9,I:2},MAXN={G:"Garrisons each",O:"Objectives",U:"Upgrades",E:"Energy",X:"Impassable Terrain",I:"Interaction Points"};
var LOOK={"sleeping-leviathan":"rock","azure-fang":"grass","operation-lockdown":"city","operation-gravedigger":"space","operation-star-one":"space","operation-ghost-colony":"sand","operation-shattered-vortex":"moon"};
var LEN={name:60,by:40,mission:80,brief:600,story:600,goal:200,win:300},OTH={r:"b",b:"r"};
var E=null,view="list",cur="",arm3="",Z={},PIC={},got=null,run=0;
function copy(o){return JSON.parse(JSON.stringify(o))}
function press(b){return ' aria-pressed="'+!!b+'"'}

// ---------- data ----------
function list(){if(!S.cc||typeof S.cc!=="object")S.cc={u:[],t:[]};if(!Array.isArray(S.cc.s))S.cc.s=[];return S.cc.s}
function byId(id){return list().filter(function(c){return c.id===id})[0]||null}
function newId(){return ago()+Math.random().toString(36).slice(2,6)}
function five(m){return m.nc>15}
function win0(){return"The game ends after two Phases. Most VP wins. If VP are tied, the player whose unit acted last wins."}
function blank(){return{id:newId(),name:"",by:"",min:"60",mission:"",brief:"",story:"",goal:"Control the Objectives at the end of each Phase.",win:win0(),vp:[],rules:[]}}
// a backup file, a synced copy or a pasted code can come from anywhere: keep only what a scenario should have
function tidy(c){if(!c||typeof c!=="object")return null;var s=function(v,n){return(typeof v==="string"||typeof v==="number"?String(v):"").slice(0,n)},m=CB.unpack(c.map),n=CB.count(m).O||0,vp=Array.isArray(c.vp)?c.vp:[];
 var o={id:s(c.id,40).toLowerCase().replace(/[^a-z0-9]/g,"")||newId(),m:typeof c.m==="number"?c.m:0,min:s(c.min,3).replace(/\D/g,""),map:CB.pack(m),vp:[],
  rules:(Array.isArray(c.rules)?c.rules:[]).filter(Array.isArray).slice(0,8).map(function(r){return[s(r[0],60),s(r[1],600)]})};
 Object.keys(LEN).forEach(function(k){o[k]=s(c[k],LEN[k])});o.name=o.name.trim()||"Untitled scenario";
 for(var i=0;i<n;i++){var v=parseInt(vp[i],10);o.vp.push(isNaN(v)?5:Math.max(0,Math.min(20,v)))}return o}
function clean(a){return(Array.isArray(a)?a:[]).map(tidy).filter(Boolean)}

// ---------- as an SCN-shaped entry ----------
function and(a){return a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:String(a[0])}
function shape(c,m,k){var f=five(m),n=CB.count(m),h=PG.has(m),g=Math.max(n.Gr||0,n.Gb||0),z={k:k,cus:1,id:c.id,n:c.name||"Untitled scenario",set:"Custom scenario"+(c.by?" by "+c.by:""),pl:2,u:f?5:3,min:c.min,
  mission:c.mission,brief:c.brief,story:c.story,goal:c.goal,win:c.win,ter:(h.w?"w":"")+(h.m?"m":""),noel:!h[1]&&!h[2],
  vp:PG.groups(c.vp).map(function(x){return[(x[1].length>1?"Objectives ":"Objective ")+and(x[1]),x[0]+" VP"+(x[1].length>1?" each":"")]}),
  when:c.vp.length?"At the end of each Phase, for each Objective you control.":"",sc:{g:g,o:c.vp.slice()},setup:PG.setup(m),
  tokens:PG.parts(m).map(function(p){return p[1]+" × "+p[2]+(p[3]?" each":"")}),rules:c.rules.map(function(r){return{h:r[0]||"Special rule",p:String(r[1]).split(/\n+/).filter(Boolean)}}),map:m};
 if(f&&(n.Br||n.Bb))z.cr=1;return z}
function entry(c){var o=Z[c.id];if(o&&o.c===c&&o.m===c.m)return o.z;Z[c.id]={c:c,m:c.m,z:shape(c,CB.unpack(c.map),"cs-"+c.id)};return Z[c.id].z}
function all(){return list().map(entry)}
// by name or key, for scnBy() in app.js. "cs-edit" is the map being edited, so the 3D controls can show it
function by(n){if(n==="cs-edit")return E?shape(E.c,E.map,"cs-edit"):null;var L=list();for(var i=0;i<L.length;i++)if("cs-"+L[i].id===n||String(L[i].name).toLowerCase()===n)return entry(L[i]);return null}
function isC(n){var z=scnBy(n);return!!(z&&z.cus)}
// the flat map as a picture address, drawn once for each saved version
function img(z){var c=byId(z.id),v=(c?c.m:0)+":"+(CB.face.naturalWidth?1:0),p=PIC[z.k];if(p&&p.v===v)return p.u;var cv=document.createElement("canvas");CB.draw(cv,z.map,{s:z.u===5?54:66});
 var d=cv.toDataURL("image/jpeg",.88),b=atob(d.slice(d.indexOf(",")+1)),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
 if(p){var old=p.u;setTimeout(function(){URL.revokeObjectURL(old)},5000)}PIC[z.k]={v:v,u:URL.createObjectURL(new Blob([a],{type:"image/jpeg"}))};return PIC[z.k].u}
CB.ready.then(function(ok){if(ok&&window.S&&list().length&&["scn","sw"].indexOf(tab)>=0&&!E)R()});
// hand the 3D board (map3d-view.js) this map: its hexes and tokens, and the ground as the board picture
var D3={},rev=0;
function prep(mod,B,z){var v=z.k==="cs-edit"?"e"+rev:"s"+(byId(z.id)||{}).m;if(D3[z.k]===v&&mod.MAPS[z.k])return Promise.resolve();
 var c=document.createElement("canvas"),u="img/scn3d/"+z.k+".jpg",old=B.pics[u];mod.MAPS[z.k]=CB.to3d(z.map,c);var d=c.toDataURL("image/jpeg",.9);
 return B.pic(d).then(function(t){delete B.pics[d];B.pics[u]=Promise.resolve(t);if(B.k===z.k)B.k=null;D3[z.k]=v;if(old)old.then(function(o){o.dispose()})})}

// ---------- Scenario workshop ----------
function tile(z){return '<button class="scc" data-sn="open" data-i="'+esc(z.id)+'"><img alt="" decoding="async" src="'+img(z)+'"><span class="sct"><b>'+esc(z.n)+tag(z)+'</b>'+(z.mission?'<span>'+esc(z.mission)+'</span>':'')+'<span class="mute">'+CB.LOOKS[z.map.look].n+' · '+z.sc.o.length+(z.sc.o.length===1?" Objective":" Objectives")+(z.min?' · '+esc(z.min)+' min':'')+'</span></span></button>'}
function tag(z){return '<i class="szt'+(z.u===5?" s5":"")+'">'+z.u+"v"+z.u+(z.cr?" + Carrier":"")+'</i>'}
function draft(){try{var d=JSON.parse(localStorage.getItem("ga-sndraft")||"null");if(d&&d.c&&d.p)return d}catch(e){}return null}
function drop(){try{localStorage.removeItem("ga-sndraft")}catch(e){}}
function keep(){if(!E)return;try{localStorage.setItem("ga-sndraft",JSON.stringify({c:E.c,p:CB.pack(E.map),step:E.step,sym:E.sym,isNew:E.isNew}))}catch(e){}}
function hasEx(){return list().some(function(c){return c.name===EX.name})}
function section(){var d=draft(),L=abcBy(all(),"n");
 return '<h2>Scenario workshop</h2><p class="mute">Make your own scenarios and maps. They are saved on this phone (and synced if you sign in) and can be played in Friendly games from <b>Log game</b>. Games on them are marked <b>Non-official content</b>.</p>'
 +(d?'<div class="cw-draft"><span><b>Unsaved scenario:</b> '+esc(d.c.name||"Untitled")+'</span><span><button class="go" data-sn="draft">Continue</button> <button class="sm" data-sn="draftx">'+(arm3==="dx"?"Sure? Discard it":"Discard")+'</button></span></div>':'')
 +'<p class="acts"><button class="go" data-sn="new">'+UI.ic("plus")+' New scenario</button> <button class="sm" data-a="shimp">Import a code</button></p>'
 +(L.length?'<div class="scg">'+L.map(tile).join("")+'</div>':'<p class="empty">No custom scenarios yet. Build a map step by step, add your rules, then print it or play it in Log game.</p>')
 +(hasEx()?'':'<div class="card sn-ex"><div><b>'+esc(EX.name)+'</b><span class="mute">A finished 3v3 scenario to play, or to change and learn from.</span></div><button class="sm" data-sn="ex">Add it</button></div>')+CW.meter()}
function one(){var c=byId(cur);if(!c){view="list";return ""}var z=entry(c),n=S.games.filter(function(g){return g.s===c.name}).length;
 return '<p class="bk"><button class="sm" data-sn="back">'+UI.ic("back")+' '+esc(fromLbl("sw","Scenario workshop"))+'</button></p><div class="vh"><h2><span>'+esc(z.n)+tag(z)+' <i class="ccb">Custom</i></span></h2><button class="go" data-sn="edit" data-i="'+esc(c.id)+'">'+UI.ic("edit")+' Edit</button></div>'
 +'<div class="acts">'+tools(z)+'<button class="sm" data-sn="copy" data-i="'+esc(c.id)+'">Copy</button><button class="sm" data-sn="del" data-i="'+esc(c.id)+'">'+(arm3==="d"+c.id?"Sure? Delete it":"Delete")+'</button></div>'
 +(arm3==="d"+c.id&&n?'<p class="cw-warn">'+WARN+'<span>You’ve logged '+n+(n===1?" game":" games")+' on this scenario. They keep its name and scores, but the map and rules go.</span></p>':'')+scnBody(z)}
function tools(z){return '<button class="go" data-sn="pdf" data-i="'+esc(z.id)+'">Save as PDF</button><button class="sm" data-sn="share" data-i="'+esc(z.id)+'">Share</button>'}
// shown by scnBody() in app.js where official scenarios link to their sheet
function extra(z){return tab==="sw"?"":' <button class="sm" data-sn="pdf" data-i="'+esc(z.id)+'">Save as PDF</button> <button class="sm" data-sn="open" data-i="'+esc(z.id)+'">Open in Scenario workshop</button>'}

// ---------- editor ----------
function start(c,m,o){o=o||{};var sy="turn";try{sy=localStorage.getItem("ga-snsym")||sy}catch(e){}
 E={c:copy(c),map:m,step:o.step||0,sym:SYM[o.sym]?o.sym:SYM[sy]?sy:"turn",isNew:!!o.isNew,side:"r",tool:"1",undo:[],V:{z:1,x:0,y:0},at:null};setTool();rev++;arm3="";keep()}
function setTool(){var L=STEPS[E.step][1];if(L&&L.indexOf(E.tool)<0)E.tool=E.step===1?"1":L[0]}
function stepName(i){return i===2&&five(E.map)?"Carriers":STEPS[i][0]}
function editor(){var i=E.step;
 return '<div class="sn-ed'+(i===6?" sn-form":"")+'"><div class="vh"><h2>'+(E.isNew?"New scenario":"Edit scenario")+'</h2><span class="pill" id="snsz">'+(five(E.map)?"5v5":"3v3")+'</span></div>'
 +'<ol class="cw-steps">'+STEPS.map(function(s,j){return '<li><button type="button" data-sn="step" data-v="'+j+'" aria-current="'+(i===j)+'"><i>'+(j+1)+'</i>'+stepName(j)+'</button></li>'}).join("")+'</ol>'
 +'<div class="sn-2"><div class="sn-bd scmap">'+(window.M3?M3.sw("cs-edit"):"")+'<div class="m3flat"><div class="sn-fr" id="snfr"><canvas id="sncv" tabindex="0" role="application" aria-label="Map. Tap a hex to place the chosen piece, or use the arrow keys and Enter."></canvas></div>'
 +'<div class="sn-row"><button type="button" class="sm" data-sn="undo" id="snun">Undo</button><span class="mute">Two fingers move and zoom.</span><button type="button" class="sm" data-sn="zoom" data-v="-1" aria-label="Zoom out">−</button><button type="button" class="sm" data-sn="zoom" data-v="1" aria-label="Zoom in">+</button></div></div></div>'
 +'<form id="snf" class="cw-form" autocomplete="off">'+panel()+'</form></div><p class="cw-err" id="snerr" role="alert"></p><div class="cw-foot">'
 +(i?'<button type="button" class="sm" data-sn="step" data-v="'+(i-1)+'">Back</button>':'<button type="button" class="sm" data-sn="cancel">'+(arm3==="cx"?"Sure? Lose changes":"Cancel")+'</button>')
 +(i<LAST?'<button type="button" class="sm" data-sn="step" data-v="'+(i+1)+'">Next: '+stepName(i+1)+'</button>':'')+'<button type="button" class="go" data-sn="save">Save</button></div></div>'}
function fs(t,h){return '<fieldset><legend>'+t+'</legend>'+h+'</fieldset>'}
function symH(){return fs("Symmetry",'<div class="segc" role="group" aria-label="Symmetry">'+Object.keys(SYM).map(function(k){return '<button type="button" data-sn="sym" data-v="'+k+'"'+press(E.sym===k)+'>'+SYM[k][0]+'</button>'}).join("")+'</div><p class="mute">'+SYM[E.sym][1]+'</p>')}
// one button a tool; Bases and Garrisons have one for each side ("Gr" = red Garrison)
function toolH(i){var L=[];STEPS[i][1].forEach(function(t){if(t==="B"||t==="G")L.push(t+"r",t+"b");else L.push(t)});
 return '<div class="sn-tools">'+L.map(function(t){var k=t.charAt(0),sd=t.length===2?t.charAt(1):"",n=k==="B"&&five(E.map)?"Carrier":NAME[sd?k:t];return '<button type="button" data-sn="tool" data-v="'+t+'"'+press(sd?E.tool===k&&E.side===sd:E.tool===t)+'><canvas width="96" height="96" data-ic="'+t+'"></canvas>'+(sd?(sd==="r"?"Red ":"Blue ")+n:n)+'</button>'}).join("")+'</div>'}
function placed(){var n=CB.count(E.map),t=E.tool,f=five(E.map);if(t==="del"||GROUND.indexOf(t)>=0)return"";if(t==="B"&&f)return (n.Br||0)+" red and "+(n.Bb||0)+" blue hexes covered. ";return t==="G"||t==="B"?(n[t+"r"]||0)+" red, "+(n[t+"b"]||0)+" blue placed. ":(n[t]||0)+" placed. "}
var HINT=["","Drag to paint several hexes. Tap a painted hex to clear it.","","Tap a hex to place it, tap again to remove it.","Tap a hex to place it, tap again to remove it. Objectives are numbered in the order you place them.","Tap a hex to place it, tap again to remove it."];
function panel(){var i=E.step,m=E.map;
 if(i===0)return fs("Map type",'<div class="sn-looks">'+Object.keys(CB.LOOKS).filter(function(k){return k!=="ink"}).map(function(k){return '<button type="button" data-sn="look" data-v="'+k+'"'+press(m.look===k)+'><canvas data-lk="'+k+'"></canvas>'+CB.LOOKS[k].n+'</button>'}).join("")+'</div><p class="mute">Changes the look only, not the rules.</p>')
  +fs("Size",'<div class="segc" role="group" aria-label="Board size"><button type="button" data-sn="size" data-v="3"'+press(!five(m))+'>3v3 · 15 × 14</button><button type="button" data-sn="size" data-v="5"'+press(five(m))+'>5v5 · 19 × 18</button></div>'+(Object.keys(m.lv).length+Object.keys(m.ter).length+Object.keys(m.tok).length?'<p class="mute">Changing the size clears the map. Undo brings it back.</p>':''))
  +symH()+fs("Start from",'<select id="snfrom" aria-label="Start from"><option value="">'+(E.isNew?"Choose a map to start from":"Keep this map")+'</option><option value="blank">Blank board</option><optgroup label="Official layouts">'+Object.keys(LOOK).map(function(k){return scnBy(k)}).filter(Boolean).map(function(z){return '<option value="'+z.k+'">'+esc(z.n)+' · '+z.u+'v'+z.u+'</option>'}).join("")+'</optgroup>'
   +(list().length?'<optgroup label="My scenarios">'+all().map(function(z){return '<option value="'+z.k+'">'+esc(z.n)+' · '+z.u+'v'+z.u+'</option>'}).join("")+'</optgroup>':'')+'</select><p class="mute">Copies the ground and tokens on to your map, ready to change.</p>');
 if(i===6)return details();if(i===LAST)return fs("Check the map",checks())+'<p class="mute">These are only suggestions. You can save the scenario either way.</p>';
 return fs(i===2?(five(m)?"Carriers":"Bases"):STEPS[i][0],toolH(i)+'<p class="mute" id="snct">'+placed()+(i===2?five(m)?"A Carrier covers several hexes: tap each one.":"Each side has one Base. Tap another hex to move it.":HINT[i])+'</p>')+symH()}
function inp(k,l,o){o=o||{};var v=E.c[k];return '<label>'+l+(o.ta?'<textarea data-snf="'+k+'" rows="'+o.ta+'" maxlength="'+LEN[k]+'" placeholder="'+esc(o.ph||"")+'">'+esc(v)+'</textarea>':'<input data-snf="'+k+'" value="'+esc(v)+'"'+(k==="min"?' inputmode="numeric" maxlength="3"':' maxlength="'+LEN[k]+'"')+' placeholder="'+esc(o.ph||"")+'">')+'</label>'}
function details(){var c=E.c;return fs("Mission",inp("name","Scenario name",{ph:"For example: Operation Broken Relay"})+'<div class="cw-2">'+inp("by","Made by (optional)")+inp("min","Play time in minutes")+'</div>'+inp("mission","Mission title",{ph:"For example: Restore the signal"})+inp("brief","Mission briefing",{ta:4,ph:"What both sides are fighting over"})+inp("story","Opening story (optional)",{ta:3}))
 +fs("Scoring",(c.vp.length?'<p class="mute">VP for controlling each Objective at the end of a Phase. The Score tracker uses these.</p><div class="sn-vp">'+c.vp.map(function(v,i){return '<div><canvas width="96" height="96" data-ob="'+(i+1)+'"></canvas><button type="button" class="sm" data-sn="vp" data-i="'+i+'" data-v="-1" aria-label="Less VP for Objective '+(i+1)+'">−</button><b>'+v+'</b><button type="button" class="sm" data-sn="vp" data-i="'+i+'" data-v="1" aria-label="More VP for Objective '+(i+1)+'">+</button></div>'}).join("")+'</div>':'<p class="mute">Place Objectives on the map to set their VP here.</p>')+inp("goal","Goal in one line")+inp("win","How the game is won",{ta:3}))
 +fs("Special rules",c.rules.map(function(r,i){return '<div class="cw-sub"><label>Rule '+(i+1)+' name<input data-snr="'+i+',0" maxlength="60" value="'+esc(r[0])+'"></label><label>What it does<textarea data-snr="'+i+',1" rows="3" maxlength="600">'+esc(r[1])+'</textarea></label><button type="button" class="sm" data-sn="rx" data-v="'+i+'">Remove this rule</button></div>'}).join("")
  +(c.rules.length<8?'<p><button type="button" class="sm" data-sn="ra">'+UI.ic("plus")+' Add a rule</button></p>':'')+(c.rules.length?'<p class="mute">Points from a special rule go in as Other VP in the Score tracker.</p>':''))}
function checks(){var m=E.map,n=CB.count(m),L=[],w=five(m)?"Carrier":"Base",add=function(ok,a,b){L.push([ok,ok?a:b])};
 add(String(E.c.name).trim(),"It has a name","Give it a name on the Details step");add(n.Br&&n.Bb,"Both sides have a "+w,"Each side needs a "+w);
 add(n.Gr&&n.Gr===n.Gb,n.Gr+" Garrisons each","Garrisons aren’t even: "+(n.Gr||0)+" red, "+(n.Gb||0)+" blue");add(n.O,n.O===1?"1 Objective":n.O+" Objectives, numbered 1 to "+n.O,"Place at least one Objective");
 var ov=Object.keys(MAX).filter(function(k){return(k==="G"?Math.max(n.Gr||0,n.Gb||0):n[k]||0)>MAX[k]});add(!ov.length,"No more tokens than an official scenario uses","More "+ov.map(function(k){return MAXN[k]+" (official maps use up to "+MAX[k]+")"}).join(", ")+". You may not own enough");
 var dif=function(f){return CB.cells(m).filter(function(q){var k=q+"",o=f(m,k);return(m.lv[k]||0)!==(m.lv[o]||0)||(m.ter[k]||"")!==(m.ter[o]||"")}).length},d=Math.min(dif(CB.opp),dif(CB.flip));add(!d,"The ground is the same for both sides",d+" hexes differ between the two sides. That’s fine if you meant it");
 var cs=CB.cells(m).length,op=cs-Object.keys(m.lv).length-Object.keys(m.ter).length;add(op/cs<.84,"There’s cover to fight around","The map is "+Math.round(op/cs*100)+"% flat, open ground. Official maps are 47 to 83%");
 return '<ul class="sn-ck">'+L.map(function(x){return '<li class="'+(x[0]?"":"no")+'"><b aria-label="'+(x[0]?"OK":"Look at this")+'">'+(x[0]?"✓":"!")+'</b><span>'+esc(x[1])+'</span></li>'}).join("")+'</ul>'}

// ---------- the map on screen ----------
function fit(){var f=$("#snfr"),g=CB.geo(E.map,1),W=f?f.clientWidth:0,h=W*g.h/g.w;if(f)f.style.height=h+"px";return{W:W,h:h,g:g}}
function clamp(){var a=fit(),V=E.V;V.z=Math.max(1,Math.min(4,V.z));V.x=Math.min(0,Math.max(a.W-a.W*V.z,V.x));V.y=Math.min(0,Math.max(a.h-a.h*V.z,V.y))}
function place(){var a=fit(),c=$("#sncv");c.style.width=a.W*E.V.z+"px";c.style.transform="translate("+E.V.x+"px,"+E.V.y+"px)"}
function paint(){var c=$("#sncv"),a=E&&c&&fit();if(!a||!a.W)return;clamp();CB.draw(c,E.map,{s:Math.min(90,Math.round(a.W/a.g.w*E.V.z*Math.min(devicePixelRatio||1,2))),sel:E.at&&document.activeElement===c?[E.at]:[]});place();var u=$("#snun");if(u)u.disabled=!E.undo.length}
function zoom(f,cx,cy){var a=fit(),V=E.V;if(cx==null){cx=a.W/2;cy=a.h/2}var z=Math.max(1,Math.min(4,V.z*f));V.x=cx-(cx-V.x)*z/V.z;V.y=cy-(cy-V.y)*z/V.z;V.z=z;clamp()}
function icon(c){var x=c.getContext("2d"),t=c.dataset.ic,w=c.width;x.clearRect(0,0,w,w);
 if(GROUND.indexOf(t)>=0){var mm={nc:1,nr:1,look:E.map.look,lv:t==="1"||t==="2"?{"0,0":+t}:{},ter:t==="w"||t==="m"?{"0,0":t}:{},tok:{}},e=document.createElement("canvas"),g=CB.draw(e,mm,{s:w*.98,bare:1}),p=g.at(0,0);x.save();x.beginPath();for(var i=0;i<6;i++)x.lineTo(w/2+Math.cos(i*Math.PI/3)*w*.55,w/2+Math.sin(i*Math.PI/3)*w*.55);x.clip();x.drawImage(e,p[0]-w/2,p[1]-w/2,w,w,0,0,w,w);x.restore()}
 else if(t==="del"){x.strokeStyle=getComputedStyle(c).color;x.lineWidth=7;x.beginPath();x.moveTo(24,24);x.lineTo(72,72);x.moveTo(72,24);x.lineTo(24,72);x.stroke()}else CB.token(x,t,w/2,w/2,w*.98,CB.face,1)}
function icons(){var f=$("#snf");if(!f)return;f.querySelectorAll("[data-ic]").forEach(icon);f.querySelectorAll("[data-ob]").forEach(function(c){CB.token(c.getContext("2d"),"O",48,48,92,CB.face,c.dataset.ob)});
 f.querySelectorAll("[data-lk]").forEach(function(c){CB.draw(c,{nc:3,nr:3,look:c.dataset.lk,lv:{"1,0":1,"1,1":2},ter:{},tok:{}},{s:26,bare:1})})}
// called by CW.after() when the page has been drawn
function after(){if(!E||tab!=="sw"||!$("#snfr"))return;bind();icons();paint();if(!CB.face.naturalWidth)CB.ready.then(function(){if(E&&$("#snfr")){icons();paint()}});
 var s=document.querySelector(".cw-steps"),c=s&&s.querySelector('[aria-current="true"]');if(c)s.scrollLeft=Math.max(0,c.offsetLeft-s.offsetLeft-60)}
function refresh(){var f=$("#snf");if(f){f.innerHTML=panel();icons()}var z=$("#snsz");if(z)z.textContent=five(E.map)?"5v5":"3v3";paint()}

// ---------- changing the map ----------
function snap(){E.undo.push(JSON.stringify({m:E.map,vp:E.c.vp}));if(E.undo.length>60)E.undo.shift()}
function undo(){var u=E.undo.pop();if(!u)return;u=JSON.parse(u);E.map=u.m;E.c.vp=u.vp;changed();refresh()}
function changed(){rev++;keep();if(window.M3)M3.refresh("cs-edit")}
// each Objective keeps its VP when another one is removed and the numbers move up
function keepVp(fn){var a=CB.numbered(E.map),v={};Object.keys(a).forEach(function(k){v[k]=E.c.vp[a[k]-1]});fn();var b=CB.numbered(E.map),o=[];Object.keys(b).forEach(function(k){o[b[k]-1]=v[k]==null?5:v[k]});E.c.vp=o}
function twin(k){return E.sym==="turn"?CB.opp(E.map,k):E.sym==="flip"?CB.flip(E.map,k):k}
function set1(k,t,s){var m=E.map;if(GROUND.indexOf(t)>=0){delete m.lv[k];delete m.ter[k];if(t==="1"||t==="2")m.lv[k]=+t;else if(t!=="0")m.ter[k]=t;return}
 if(t==="del"){delete m.tok[k];return}var c=t==="B"||t==="G"?t+s:t;if(t==="B"&&!five(m))Object.keys(m.tok).forEach(function(q){if(m.tok[q]===c)delete m.tok[q]});
 if(t==="O"&&m.tok[k]!=="O"&&(CB.count(m).O||0)>=9)return;delete m.tok[k];m.tok[k]=c}
function has(k,t){var m=E.map;return GROUND.indexOf(t)>=0?(t==="1"||t==="2"?m.lv[k]===+t:t==="0"?!m.lv[k]&&!m.ter[k]:m.ter[k]===t):t==="del"?!m.tok[k]:m.tok[k]===(t==="B"||t==="G"?t+E.side:t)}
function put(k,t){keepVp(function(){set1(k,t,E.side);var o=twin(k);if(o!==k)set1(o,t,OTH[E.side])})}
function placing(){return !!STEPS[E.step][1]}
function tap(k){var t=E.tool;snap();put(k,has(k,t)?GROUND.indexOf(t)>=0?"0":"del":t);changed();counted();paint()}
function counted(){var e=$("#snct");if(e){var t=document.createElement("div");t.innerHTML=panel();var n=t.querySelector("#snct");if(n)e.textContent=n.textContent}}
function bind(){var fr=$("#snfr"),cv=$("#sncv"),P={},g0=null,st=null,ids=function(){return Object.keys(P)};
 var at=function(e){var b=fr.getBoundingClientRect(),a=fit();return CB.hit(E.map,a.W/a.g.w*E.V.z,e.clientX-b.left-E.V.x,e.clientY-b.top-E.V.y)};
 var edit=function(k){if(has(k,st.t))return;if(!st.n)snap();st.n++;put(k,st.t);paint()};
 fr.addEventListener("pointerdown",function(e){if(!E)return;fr.setPointerCapture(e.pointerId);P[e.pointerId]=[e.clientX,e.clientY];var n=ids().length;
  if(n===2){if(st&&st.n){var u=JSON.parse(E.undo.pop());E.map=u.m;E.c.vp=u.vp;paint()}st=null;g0=null;return}if(n>2)return;
  if(!placing()){g0=[e.clientX,e.clientY,E.V.x,E.V.y];return}var q=at(e);if(!q)return;var k=q+"",t=E.tool;st={t:has(k,t)?GROUND.indexOf(t)>=0?"0":"del":t,n:0};edit(k)});
 fr.addEventListener("pointermove",function(e){var was=P[e.pointerId];if(!E||!was)return;var now2=[e.clientX,e.clientY],L=ids();
  if(L.length===2){var o=P[L[0]===String(e.pointerId)?L[1]:L[0]],b=fr.getBoundingClientRect(),D=function(a){return Math.hypot(a[0]-o[0],a[1]-o[1])};E.V.x+=(now2[0]-was[0])/2;E.V.y+=(now2[1]-was[1])/2;zoom(D(now2)/Math.max(20,D(was)),(now2[0]+o[0])/2-b.left,(now2[1]+o[1])/2-b.top);P[e.pointerId]=now2;place();return}
  P[e.pointerId]=now2;if(g0){E.V.x=g0[2]+now2[0]-g0[0];E.V.y=g0[3]+now2[1]-g0[1];clamp();place();return}
  if(st&&(GROUND.indexOf(st.t)>=0||st.t==="del")){var q=at(e);if(q)edit(q+"")}});
 var up=function(e){if(!P[e.pointerId])return;delete P[e.pointerId];g0=null;if(!E||ids().length){st=null;return}var n=st&&st.n;st=null;if(n){changed();counted()}paint()};
 fr.addEventListener("pointerup",up);fr.addEventListener("pointercancel",up);
 fr.addEventListener("wheel",function(e){if(!E||!(e.ctrlKey||E.V.z>1))return;e.preventDefault();var b=fr.getBoundingClientRect();zoom(e.deltaY<0?1.15:1/1.15,e.clientX-b.left,e.clientY-b.top);paint()},{passive:false});
 cv.addEventListener("focus",function(){if(E&&cv.matches(":focus-visible")){if(!E.at)E.at=[(E.map.nc-1)/2,Math.floor(E.map.nr/2)];paint()}});cv.addEventListener("blur",function(){if(E&&E.at){E.at=null;paint()}});
 cv.addEventListener("keydown",function(e){var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],m=E&&E.map;if(!E)return;if(!E.at)E.at=[(m.nc-1)/2,Math.floor(m.nr/2)];
  if(d){e.preventDefault();var c=Math.max(0,Math.min(m.nc-1,E.at[0]+d[0]));E.at=[c,Math.max(0,Math.min(m.nr-1-(c&1),E.at[1]+d[1]))];paint()}else if((e.key==="Enter"||e.key===" ")&&placing()){e.preventDefault();tap(E.at+"")}})}
function fromMap(v){var done=function(m){snap();m.look=v==="blank"?E.map.look:m.look;E.map=m;E.c.vp=[];if(m.vp){E.c.vp=m.vp;delete m.vp}else for(var i=CB.count(m).O||0;i>0;i--)E.c.vp.push(5);changed();refresh()};
 if(v==="blank")return done(CB.blank(five(E.map)?5:3,E.map.look));var z=scnBy(v);if(!z)return;
 if(z.cus){var c=byId(z.id),m1=CB.unpack(c.map);m1.vp=c.vp.slice();return done(m1)}
 import("./map3d-data.js").then(function(x){if(!E)return;var o=x.default[v],m=CB.blank(o.nc>15?5:3,LOOK[v]);o.hex.forEach(function(h){var k=h[0]+","+h[1];if(h[2])m.lv[k]=h[2];else if(h[5]==="w"||h[5]==="m")m.ter[k]=h[5]});
  Object.keys(o.tok).forEach(function(t){if(t!=="K")o.tok[t].split(" ").forEach(function(k){m.tok[k]=t})});var n=CB.count(m).O||0;if(z.sc&&z.sc.o&&z.sc.o.length===n)m.vp=z.sc.o.slice();done(m)},function(){say("That layout didn’t load. Check your connection and try again.")})}

// ---------- save ----------
function taken(n,id){n=n.trim().toLowerCase();var z=scnBy(n);return S.lib.s.some(function(x){return x.toLowerCase()===n})?"an official scenario":z&&z.id!==id?z.cus?"one of your scenarios":"an official scenario":""}
function saveE(){var c=E.c,nm=String(c.name||"").trim(),t=nm?taken(nm,c.id):"",er=!nm?"Give the scenario a name.":t?"That name is already used by "+t+". Choose a different name.":"";
 if(er){if(E.step!==6){E.step=6;R()}var e=$("#snerr"),i=document.querySelector('[data-snf="name"]');if(e)e.textContent=er;if(i)i.focus();return}
 c.name=nm;c.rules=c.rules.filter(function(r){return r[0].trim()||r[1].trim()});c.map=CB.pack(E.map);var o=tidy(c),L=list(),j=L.map(function(x){return x.id}).indexOf(o.id);o.m=now();
 if(j>=0){var was=L[j].name;L[j]=o;if(was!==o.name)S.games.forEach(function(g){if(g.cs&&g.s===was){g.s=o.name;g.m=o.m}})}else L.push(o);
 save();E=null;drop();view="one";cur=o.id;arm3="";go("sw","Scenario saved. It’s in Log game and on the Scenarios page.")}
function add(c,m){c=tidy(c);c.id=newId();c.m=now();list().push(c);save();view="one";cur=c.id;lbx();go("sw",m||"Scenario added.")}

// ---------- PDF ----------
var JOB=null;
function pdfOpen(id){var c=byId(id);if(!c)return;var k="brief";try{k=localStorage.getItem("ga-snpdf")||k}catch(e){}if(!PG.T[k])k="brief";JOB={c:c,k:k};
 dlg("Save as PDF",'<div class="gh"><strong>Save as PDF</strong><button class="sm" data-a="lbx">Close</button></div><p><b>'+esc(c.name)+'</b></p><div class="segc sn-pk" role="group" aria-label="Page design">'+Object.keys(PG.T).map(function(x){return '<button data-sn="pk" data-v="'+x+'">'+PG.T[x].n+'</button>'}).join("")+'</div><p class="mute" id="snpd"></p><p id="cwxs" role="status"></p><p class="acts" id="cwxg"></p><div id="snpg" class="sn-pages"></div>');make()}
function make(){var J=JOB,me=++run,st=function(t){if(me===run)CW.stat(t)};document.querySelectorAll('[data-sn="pk"]').forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===J.k)});$("#snpd").textContent=PG.T[J.k].d;$("#cwxg").innerHTML="";$("#snpg").innerHTML="";st("Making the pages…");
 PG.build(J.k,CB.unpack(J.c.map),J.c,function(i,n){st("Making page "+i+" of "+n+"…")}).then(function(L){if(me!==run||!$("#snpg"))return;return PG.pdf(L,J.c.name).then(function(b){if(me!==run||!$("#snpg"))return;
  $("#snpg").innerHTML=L.map(function(p,i){return '<img class="'+(p.l?"l":"")+'" alt="Page '+(i+1)+' of '+L.length+'" src="'+p.src+'">'}).join("");
  var f=J.c.name.replace(/[^A-Za-z0-9 _-]+/g,"").trim().replace(/\s+/g,"-")||"scenario";CW.deliver(b,f+"-"+PG.T[J.k].n.toLowerCase().replace(/ /g,"-")+".pdf")})}).catch(function(e){console.error(e);st("The PDF couldn’t be made. Close this and try again.")})}

// ---------- share ----------
// Code: GAS1-<d|p><base64url of the scenario as JSON>.<check>; d = deflated, p = plain (for browsers that can't compress)
var RX=/GAS1-([dp])([A-Za-z0-9_-]{20,12000})\.([0-9a-f]{4})/;
function chk(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h=(h^h>>>16)&65535;return("000"+h.toString(16)).slice(-4)}
function b64(u){var s="";u.forEach(function(c){s+=String.fromCharCode(c)});return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
// max: stop reading a code that unpacks to far more than a scenario can be
function pipe(u,S0,max){var rd=new Blob([u]).stream().pipeThrough(new S0("deflate-raw")).getReader(),o=[],n=0;return (function next(){return rd.read().then(function(r){if(r.done){var a=new Uint8Array(n),i=0;o.forEach(function(x){a.set(x,i);i+=x.length});return a}n+=r.value.length;if(max&&n>max){rd.cancel();throw new Error("big")}o.push(r.value);return next()})})()}
function encode(c){c=tidy(c);var u=new TextEncoder().encode(JSON.stringify([c.name,c.by,c.min,c.mission,c.brief,c.story,c.goal,c.win===win0()?0:c.win,c.vp,c.rules,[c.map.z,c.map.l,c.map.g,c.map.t]]));
 return(window.CompressionStream?pipe(u,CompressionStream).then(function(d){return"d"+b64(d)},function(){return"p"+b64(u)}):Promise.resolve("p"+b64(u))).then(function(s){return"GAS1-"+s+"."+chk(s)})}
function is(t){return/GAS1-|#sn=/.test(String(t||""))}
function decode(t){var m=RX.exec(String(t||""));if(!m||chk(m[1]+m[2])!==m[3])return Promise.resolve(null);
 return Promise.resolve().then(function(){var s=atob(m[2].replace(/-/g,"+").replace(/_/g,"/")),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return m[1]==="d"?pipe(u,DecompressionStream,60000):u})
 .then(function(u){var a=JSON.parse(new TextDecoder().decode(u)),p=a[10]||[];return tidy({name:a[0],by:a[1],min:a[2],mission:a[3],brief:a[4],story:a[5],goal:a[6],win:a[7]===0?win0():a[7],vp:a[8],rules:a[9],map:{z:p[0],l:p[1],g:p[2],t:p[3]}})}).catch(function(){return null})}
function share(id){var c=byId(id);if(!c)return;encode(c).then(function(code){var big=code.length>2100;
 SH.show({title:c.name,text:c.name+", a custom scenario for GA SQUADS. Open the link, or paste this code in Import: "+code,code:code,url:SH.link(code,"sn")},"Share scenario",'<p><b>'+esc(c.name)+'</b> <span class="mute">map, scoring and rules</span></p>'+(big?'<p class="shwarn">This scenario has a lot of text, so its QR code may not scan. The link and code still work.</p>':''),"Scenario code","scenario",
  "The other player opens the link or scans the QR code, or taps <b>Import a code</b> in the Scenario workshop and pastes the code.")})}
function same(a,b){a=copy(a);b=copy(b);a.id=b.id="";a.m=b.m=0;return JSON.stringify(a)===JSON.stringify(b)}
// opened from share.js: preview first, nothing is saved until Save
function take(t,bad){return decode(t).then(function(c){if(!c)return bad();got=c;var have=list().filter(function(x){return same(tidy(x),c)})[0],nm=c.name;for(var i=2;taken(nm,"");i++)nm=c.name.slice(0,56)+" "+i;
 var z=shape(c,CB.unpack(c.map),"cs-got");CB.ready.then(function(){var cv=document.createElement("canvas");CB.draw(cv,z.map,{s:46});var im=$("#snpv");if(im)im.src=cv.toDataURL("image/jpeg",.85)});
 dlg("Import scenario",'<div class="gh"><strong>Import scenario</strong><button class="sm" data-a="lbx">Close</button></div>'+(have?'<p class="cw-warn">'+WARN+'<span>You already have this scenario.</span></p>':'')
  +'<label>Scenario name<input id="snnm" maxlength="60" value="'+esc(nm)+'" autocomplete="off"></label>'+(nm!==c.name&&!have?'<p class="mute">You already have a scenario called '+esc(c.name)+', so this one gets a new name.</p>':'')
  +'<p class="shmeta">'+tag(z)+' <i class="ccb">Custom</i> <span class="mute">'+esc(z.tokens.join(" · "))+'</span></p><img id="snpv" class="sn-pv" alt="Map of '+esc(c.name)+'">'+(c.mission||c.brief?'<div class="mis"><b>'+esc(c.mission)+'</b><p>'+esc(c.brief)+'</p></div>':'')
  +'<p id="shst" role="status"></p><p class="acts">'+(have?'<button class="go" data-sn="open" data-i="'+esc(have.id)+'">Open it</button> <button class="sm" data-sn="take">Save a second copy</button>':'<button class="go" data-sn="take">Save to my scenarios</button>')+' <button class="sm" data-a="lbx">Cancel</button></p>')})}

// ---------- Log game ----------
// custom scenarios go in the Scenario dropdown under their own heading, and can't be picked for the Challenger Cup
function options(){var L=abcBy(all(),"n");return L.length?'<optgroup label="Custom scenarios" id="sncus">'+L.map(function(z){return '<option value="'+esc(z.n)+'">'+esc(z.n)+" · "+z.u+"v"+z.u+'</option>'}).join("")+'</optgroup>':""}
function logUI(){var f=$("#gf"),g=$("#sncus");if(!f||!g)return;var cc=f.elements.fmt.value==="cc";g.disabled=cc;g.label=cc?"Custom scenarios (Friendly games only)":"Custom scenarios";if(cc&&isC(f.elements.s.value)){f.elements.s.value="";scr();say("Custom scenarios are for Friendly games only. Choose an official scenario.")}}
// a game on a custom scenario that has since been deleted still shows its name when it's edited
function logOld(g){var s=$("#gf").elements.s;if(!g.s||s.value===g.s||!g.cs)return;var o=document.createElement("option");o.value=g.s;o.textContent=g.s+" (deleted custom scenario)";s.appendChild(o);s.value=g.s}
function gameC(n,old){return isC(n)||!!(old&&old.cs&&old.s===n)}

// ---------- events ----------
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-sn]");if(!b)return;var a=b.dataset.sn,v=b.dataset.v,i=b.dataset.i,c;
 if(a==="new"){start(blank(),CB.blank(3,"rock"),{isNew:1});R();return window.scrollTo(0,0)}
 if(a==="draft"){var d=draft();if(!d)return;var t=tidy(Object.assign({},d.c,{map:d.p}));if(!String(d.c.name||"").trim())t.name="";t.id=d.c.id;start(t,CB.unpack(d.p),d);E.step=Math.max(0,Math.min(LAST,+d.step||0));setTool();return R()}
 if(a==="draftx"){if(arm3!=="dx"){arm3="dx";return R()}arm3="";drop();return R()}
 if(a==="back"){view="list";arm3="";if(fromBack("sw"))return;return go("sw")}
 if(a==="open"){if(tab!=="sw")FROM.sw=fromSnap();else delete FROM.sw;lbx();E=null;view="one";cur=i;arm3="";return go("sw")}
 if(a==="ex")return add(EX,"Scenario added. Tap Edit to change it.");
 if(a==="edit"&&(c=byId(i))){start(c,CB.unpack(c.map));R();return window.scrollTo(0,0)}
 if(a==="copy"&&(c=byId(i))){c=copy(c);var n0=c.name.slice(0,48);c.name=n0+" (copy)";for(var q=2;taken(c.name,"");q++)c.name=n0+" (copy "+q+")";return add(c,"Copied.")}
 if(a==="del"&&(c=byId(i))){if(arm3!=="d"+i){arm3="d"+i;return R()}arm3="";S.cc.s=list().filter(function(x){return x.id!==i});S.del[i]=now();if(PIC["cs-"+i]){URL.revokeObjectURL(PIC["cs-"+i].u);delete PIC["cs-"+i]}save();view="list";return go("sw","Scenario deleted.")}
 if(a==="pdf")return pdfOpen(i);
 if(a==="pk"&&JOB){JOB.k=v;try{localStorage.setItem("ga-snpdf",v)}catch(x){}return make()}
 if(a==="share")return share(i);
 if(a==="take"&&got){var nm=(($("#snnm")||{}).value||"").trim(),tk=nm&&taken(nm,"");if(!nm||tk){$("#shst").textContent=nm?"That name is already used by "+tk+". Choose a different name.":"Give the scenario a name.";return}got.name=nm;c=got;got=null;return add(c,"Imported "+nm+".")}
 if(!E)return;
 if(a==="step"){E.step=Math.max(0,Math.min(LAST,+v));setTool();arm3="";keep();R();var ed=document.querySelector(".sn-ed");if(ed&&ed.getBoundingClientRect().top<0)ed.scrollIntoView();return}
 if(a==="cancel"){if(arm3!=="cx"&&(E.undo.length||E.dirty)){arm3="cx";return R()}arm3="";view=E.isNew?"list":"one";if(!E.isNew)cur=E.c.id;E=null;drop();return go("sw")}
 if(a==="save")return saveE();
 if(a==="undo")return undo();
 if(a==="zoom"){zoom(+v>0?1.5:1/1.5);return paint()}
 if(a==="tool"){if(v.length===2){E.tool=v.charAt(0);E.side=v.charAt(1)}else E.tool=v;if(window.M3)M3.flat();return refresh()}
 if(a==="sym"){E.sym=v;try{localStorage.setItem("ga-snsym",v)}catch(x){}keep();return refresh()}
 if(a==="look"){snap();E.map.look=v;changed();return refresh()}
 if(a==="size"){if((v==="5")===five(E.map))return;snap();E.map=CB.blank(+v,E.map.look);E.c.vp=[];if(E.c.min==="60"||E.c.min==="120")E.c.min=v==="5"?"120":"60";E.V={z:1,x:0,y:0};changed();return R()}
 if(a==="vp"){E.c.vp[+i]=Math.max(0,Math.min(20,E.c.vp[+i]+ +v));E.dirty=1;keep();b.parentElement.querySelector("b").textContent=E.c.vp[+i];return}
 if(a==="ra"){E.c.rules.push(["",""]);E.dirty=1;keep();refresh();var r=document.querySelector('[data-snr="'+(E.c.rules.length-1)+',0"]');if(r)r.focus();return}
 if(a==="rx"){E.c.rules.splice(+v,1);E.dirty=1;keep();return refresh()}});
document.addEventListener("input",function(e){var t=e.target,d=t.dataset;if(!E||!d||!t.closest("#snf"))return;
 if(d.snf){if(d.snf==="min"){var n=t.value.replace(/\D/g,"");if(n!==t.value)t.value=n}E.c[d.snf]=t.value}else if(d.snr){var q=d.snr.split(",");E.c.rules[+q[0]][+q[1]]=t.value}else return;E.dirty=1;keep()});
document.addEventListener("change",function(e){if(E&&e.target.id==="snfrom"&&e.target.value)fromMap(e.target.value);if(e.target.name==="fmt"&&e.target.form&&e.target.form.id==="gf")logUI()});
document.addEventListener("submit",function(e){if(e.target.id==="snf")e.preventDefault()},true);
window.addEventListener("resize",function(){if(E&&tab==="sw")paint()});

// ---------- a finished scenario to start from ----------
var EX={"name":"Operation Broken Relay","by":"","min":"60","mission":"Restore the signal","story":"The relay on the ridge went silent at dawn. Whoever wakes it first will see every ship that crosses the valley tonight.","brief":"A long-range relay station has been knocked out in the fighting. Push through the broken badlands, take the station on the high ground and the four signal posts around the valley, and hold them until the link comes back.","goal":"Control the relay station (Objective 1) and the signal posts (Objectives 2 to 5).","win":win0(),"vp":[8,5,5,5,5],"rules":[["Relay online","While you control Objective 1, your units get Accuracy +1 against targets within 3 hexes of any Objective you control."],["Cold start","Objective 1 can’t be controlled before round 5 of Phase 1."]],"map":{"z":3,"l":"rock","g":"000101w0100010101100w012001102100ww0110000010000ww010000101101w00110011001100012001010121101000001012221010000010112101010021000110011001100w101101000010ww0000100000110ww001201100210w0011010100010w101000","t":"...............R........B.....2.U...5..U.....BX...R......R..E...B.......U...XU.................r.R...1...B.b.................UX...U.......R...E..B......B...XR.....U..4...U.3.....R........B..............."}};

return{list:list,clean:clean,by:by,all:all,isC:isC,img:img,prep:prep,extra:extra,options:options,logUI:logUI,logOld:logOld,gameC:gameC,is:is,take:take,encode:encode,decode:decode,after:after,
 page:function(){return E?editor():view==="one"&&one()||section()},home:function(){view="list";arm3=""},EX:EX}})();
