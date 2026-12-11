// Build app/qa.js from a Q&A scrape (see tools/scrape-qa.js) and link each answer to cards and rulebook sections.
// Usage: node tools/build-qa.js <qa.json> <checked YYYY-MM-DD>   (run from the repo root, after app/rules.js is built)
const fs = require("fs");
const [, , SRC, CHECKED] = process.argv;
const load = (f, v) => { const g = {}; new Function("g", fs.readFileSync(f, "utf8").replace("var " + v, "g." + v))(g); return g[v]; };
const CD = load("app/carddata.js", "CD"), RB = load("app/rules.js", "RB");
const old = fs.existsSync("app/qa.js") ? load("app/qa.js", "QA") : null;
const list = JSON.parse(fs.readFileSync(SRC, "utf8"));

// ---- names that point at a card ----
const plain = s => s.replace(/<[^>]+>/g, " ").replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
const names = []; // [regex source, key]
const add = (n, k) => { n = n.trim(); if (n.length > 3) names.push([n, k]); };
for (const k in CD) {
  const c = CD[k]; if (c.kind === "token") continue;
  if (/-T/.test(k)) { add(c.name, k); continue; }
  const base = c.name.replace(/\s+[A-Z]{1,6}-?[\w/.-]*\d[\w/.-]*$/, "").replace(/\s*\(.*?\)\s*/g, " ").trim(); // drop model number
  if (!/^gundam$/i.test(base)) add(base, k);
  if (c.sig) add(c.name.split(" ")[0] + " (" + c.sig + ")", k);
  (c.a || []).forEach(a => add('"' + a.n + '"', k));
  (c.w || []).forEach(w => add('"' + w.n + '"', k));
}
// spellings used on Bandai's Q&A that differ from card names
const ALIAS = { "Zaku II: Minelayer": ["DX01-U10"], "Zaku Minelayer": ["DX01-U10"], "Zeong Head": ["DX01-U09A"], "Lupus Rex": ["ST01-U03"], "Unicorn": ["EX01-U01"], "Aerial": ["EX02-U01"], "Torohachi": ["EX01-U02"] };
for (const a in ALIAS) ALIAS[a].forEach(k => add(a, k));
// names that are too generic to link on their own
const SKIP = new Set(["Focus", "Interference", "Interception", "All In", "Dig In", "Counter Attack", "Guncannon", "Guntank"]);
names.sort((a, b) => b[0].length - a[0].length);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function cards(txt) {
  const t = plain(txt), out = [];
  for (const [n, k] of names) {
    if (SKIP.has(n) || out.includes(k)) continue;
    // ability and weapon names only count inside quotes ("Reactive Fire" or "Material Transfer?")
    const hit = n.startsWith('"') ? t.includes(n.slice(0, -1)) : new RegExp("(^|[^\\w])" + esc(n) + "(?![\\w])", "i").test(t);
    if (hit) out.push(k);
  }
  return out;
}

// ---- Bandai's Q&A categories mapped to rulebook sections ----
const CAT = {
  "Accuracy": ["hits-misses-and-accuracy-modifiers"], "Actions": ["you-must-choose-one-primary-action"], "Area of Effect": ["choose-a-target"],
  "Attach": ["play-a-tactics-card"], "Attacking": ["attacking"], "Carriers": ["carriers"], "Combat Damage": ["damage-and-shields"],
  "Deck Building": ["building-your-deck"], "Defeated Units": ["defeated-units"], "Deployment": ["deploying-your-units"],
  "Energy": ["abilities-requiring-energy"], "Engagement": ["engagement"], "Garrisons": ["garrisons"], "Line of Sight": ["choose-a-target"],
  "Movement": ["moving"], "Multi hex units": ["carriers"], "Objectives": ["controlling-objectives"], "Push Pull": ["push", "pull"],
  "Range": ["choose-a-target"], "Reinforcements": ["units-with-unique-components"], "Remote Weapon Systems": ["remote-weapon-system-rws"],
  "Scenarios": ["scenarios-goals-and-victory-points"], "Squad Building": ["building-your-squad"], "Status Effects": ["status-effects"],
  "Tactics Cards": ["play-a-tactics-card"], "Timeline": ["timeline-costs"], "Timing": ["attack-timing-and-responses"],
  "Tokens": ["units-with-unique-components"], "Transform": ["units-with-unique-components"], "Upgrades": ["upgrades"], "Terrain": ["special-terrain"],
  "Victory": ["victory-points-vp"], "Weapon Cards": ["units-with-unique-components"], "Abilities": ["cards-and-abilities"]
};
const ids = new Set(RB.secs.map(s => s.id));
for (const c in CAT) CAT[c].forEach(i => { if (!ids.has(i)) throw new Error("No rulebook section " + i + " for " + c); });
const gl = new Map(RB.gl.map(g => [g.t.toLowerCase(), g.id]));

const prev = new Map((old ? old.list : []).map(x => [x.n, x]));
// Bandai sometimes renumbers (e.g. a glossary term inserted mid-list), so an answer whose question text
// matches an old answer under another number counts as that answer, not as new.
const byQ = new Map((old ? old.list : []).map(x => [x.q, x]));
const out = list.map(x => {
  const e = { n: x.n, q: x.q.trim(), a: x.a.trim(), c: x.c, s: x.p };
  const ft = x.c.includes("Fundamental Terminology");
  const m = ft && plain(x.q).match(/What does "(.+?)" mean\?/);
  if (m && gl.has(m[1].toLowerCase())) e.g = gl.get(m[1].toLowerCase());
  e.r = ft ? [] : [...new Set(x.c.flatMap(c => CAT[c] || []))];
  e.k = ft ? [] : cards(x.q + " " + x.a);
  // same number and question, else the same question under another number, else the same number only
  // if that old question is not still asked elsewhere (a reworded question)
  const pn = prev.get(x.n), qs = new Set(list.map(y => y.q.trim()));
  const p = pn && pn.q === e.q ? pn : (byQ.get(e.q) || (pn && !qs.has(pn.q) ? pn : null));
  // "was" keeps the wording before the latest change, for the Change Log in the Rules tab
  if (old) { if (!p) e.new = CHECKED; else if (p.q !== e.q || p.a !== e.a) { e.upd = CHECKED; e.was = { n: p.n, q: p.q, a: p.a }; } else { if (p.new) e.new = p.new; if (p.upd) e.upd = p.upd; if (p.was) e.was = p.was; } }
  return e;
});
const gone = old ? old.list.filter(x => !list.some(y => y.n === x.n || y.q.trim() === x.q)).map(x => x.n) : [];
const QA = { checked: CHECKED, url: "https://global.bandai-hobby.net/en-others/site/gundam-assemble/rules-qa/qa/", list: out };
fs.writeFileSync("app/qa.js", "// Bandai's official Gundam Assemble Q&A, built by tools/build-qa.js. Do not edit by hand.\nvar QA=" + JSON.stringify(QA) + ";\n");
console.log(out.length + " answers; new " + out.filter(x => x.new === CHECKED).length + "; updated " + out.filter(x => x.upd === CHECKED).length + "; removed " + gone.join(",") );
if (process.env.SHOW) out.filter(x => x.k.length || !x.g).forEach(x => console.log(x.n, x.k.map(k => k + ":" + CD[k].name).join(", ") || "-", "|", x.r.join(",")));
