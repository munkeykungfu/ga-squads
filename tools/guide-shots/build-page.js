const J=require("./journeys.js"),fs=require("fs");const out=process.argv[2];
const old=[["old-feedback-board-3-journey","Report a bug","A bug report with a screenshot","The journey drawn while planning Report a bug and Suggest a feature.",1],
["old-score-tracker-flow","Score tracker","Score tracker planning flow","The flow drawn while planning the Score tracker."],
["old-custom-cards-4-unit-flow","Card workshop","Making a unit card (planning flow)","Drawn while planning the Card workshop."],
["old-custom-cards-5-tactics-flow","Card workshop","Making a tactics card (planning flow)","Drawn while planning the Card workshop."]];
const e=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");const id=j=>j.id.slice(3);
const sec=J.map(j=>`<section id="${id(j)}"><p class="ar">${j.id.slice(0,2)} · ${e(j.area)}</p><h2>${e(j.title)}</h2><p class="ld">${e(j.lead)}</p><p class="st">${j.steps.map((s,i)=>`<span><b>${i+1}</b>${e(s[1])}</span>`).join("")}</p><a href="img/${j.id}.jpg" target="_blank"><img src="img/${j.id}.jpg" alt="${e(j.area)} journey: ${e(j.steps.map(s=>s[1]).join(", "))}" loading="lazy"></a></section>`).join("\n");
const os=old.map(o=>`<section id="${o[0].slice(4)}"><p class="ar">${e(o[1])}${o[4]?" <em>Planned</em>":""}</p><h2>${e(o[2])}</h2><p class="ld">${e(o[3])}</p><a href="img/${o[0]}.jpg" target="_blank"><img src="img/${o[0]}.jpg" alt="${e(o[2])}" loading="lazy"></a></section>`).join("\n");
const nav=J.map(j=>`<a href="#${id(j)}">${e(j.area)}</a>`).join("")+`<a href="#earlier">Earlier boards</a>`;
const cards=J.map(j=>`<a class="cd" href="#${id(j)}"><b>${j.id.slice(0,2)}</b><span>${e(j.area)}</span><small>${e(j.title)} · ${j.steps.length} steps</small></a>`).join("");
fs.writeFileSync(out+"/index.html",fs.readFileSync(__dirname+"/guide-template.html","utf8").replace("%NAV%",nav).replace("%CARDS%",cards).replace("%SECTIONS%",sec).replace("%OLD%",os));
