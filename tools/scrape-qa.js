// Re-scrape Bandai's Q&A. Paste into the browser console on
// https://global.bandai-hobby.net/en-others/site/gundam-assemble/rules-qa/qa/
// It returns JSON: [{n, q, a, c:[categories], p:[sets]}]. Save it as qa.json, then run
//   node tools/build-qa.js qa.json <today YYYY-MM-DD>
// New and changed answers are marked with that date (matched by Bandai's question number).
(async () => {
  const B = location.origin + "/en-others/site/gundam-assemble/rules-qa/qa/";
  async function get(cat, prod) {
    const out = []; let p = 1, last = 1;
    do {
      const h = await (await fetch(`${B}?category=${encodeURIComponent(cat)}&products=${prod}&page_id=${p}`)).text();
      const d = new DOMParser().parseFromString(h, "text/html");
      d.querySelectorAll("#qalistsList > li").forEach(li => out.push({
        n: +li.querySelector(".p-qalist__question dt").textContent.replace(/\D/g, ""),
        q: li.querySelector(".p-qalist__question dd").innerHTML.replace(/\s*\n\s*/g, " ").trim(),
        a: li.querySelector(".p-qalist__answer dd").innerHTML.replace(/\s*\n\s*/g, " ").trim()
      }));
      last = Math.max(last, ...[...h.matchAll(/page_id=(\d+)/g)].map(m => +m[1])); p++;
    } while (p <= last && p < 50);
    return out;
  }
  const all = await get("all", "all");
  const btns = [...new Set([...document.querySelectorAll(".js-categoryBtn")].map(b => b.value))];
  const prods = [...new Set([...document.querySelectorAll("[name=products]")].map(b => b.value))].filter(v => v !== "all");
  const cats = btns.filter(v => v !== "all" && !prods.includes(v));
  const C = {}, P = {};
  for (const c of cats) { const r = await get(c, "all"); if (r.length < all.length) r.forEach(x => (C[x.n] = C[x.n] || []).push(c)); }
  for (const s of prods) { const r = await get("all", s); if (r.length < all.length) r.forEach(x => (P[x.n] = P[x.n] || []).push(s)); }
  return JSON.stringify(all.map(x => ({ ...x, c: [...new Set(C[x.n] || [])], p: P[x.n] || [] })));
})();
