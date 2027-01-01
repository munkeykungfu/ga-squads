// Cloud sync: Google sign-in + one Firestore document per user (users/{uid}).
// Also bug reports and ideas (window.GArep, used by app/feedback.js): reports/{id} + reports/{id}/pics/{n}.
// Build: npx esbuild src/sync-src.js --bundle --minify --format=esm --outfile=app/sync.js
import { initializeApp } from "firebase/app";
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, GoogleAuthProvider, signInWithCredential, onAuthStateChanged, signOut } from "firebase/auth";
import { getFirestore, doc, runTransaction, serverTimestamp, writeBatch, getDoc, getDocs, updateDoc, collection, query, orderBy, limit } from "firebase/firestore/lite";

const cfg = window.FIREBASE_CONFIG;
const LS = "gat1sync";
let meta = {};
try { meta = JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) {}
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(meta)); } catch (e) {} };

let user = null, busy = false, again = false, timer = null, err = "", ready = false, repGen = 0, seen = "";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const when = (t) => t ? new Date(t).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "never";

let gisState = 0; // 0 not loaded, 1 loading, 2 ready
function gis() {
  const el = document.getElementById("gbtn");
  if (!el || !cfg) return;
  if (gisState === 2) {
    window.google.accounts.id.renderButton(el, { theme: "filled_black", size: "large", shape: "pill", text: "signin_with" });
    return;
  }
  if (!navigator.onLine) { el.innerHTML = '<p class="mute">Connect to the internet to sign in.</p>'; return; }
  el.innerHTML = '<p class="mute">Loading Google sign-in…</p>';
  if (gisState === 1) return;
  gisState = 1;
  const sc = document.createElement("script");
  sc.src = "https://accounts.google.com/gsi/client";
  sc.async = true;
  sc.onload = () => {
    window.google.accounts.id.initialize({
      client_id: window.GOOGLE_CLIENT_ID,
      callback: (r) => window.GAsync.credential(r.credential),
      auto_select: false,
      use_fedcm_for_button: true,
    });
    gisState = 2; gis();
  };
  sc.onerror = () => { gisState = 0; err = "Couldn’t load Google sign-in. Check your connection and try again."; paint(); };
  document.head.appendChild(sc);
}

function paint() {
  const el = document.getElementById("cloud");
  if (!el) return;
  if (!cfg) { el.innerHTML = '<p class="mute">Cloud sync isn’t set up yet.</p>'; return; }
  if (!ready) { el.innerHTML = '<p class="mute">Checking sign-in…</p>'; return; }
  if (!user) {
    el.innerHTML = '<p class="mute">Sign in with Google to save your games and squads online. They sync between your devices and are safe if you lose or reset your phone. The app still works offline.</p>'
      + (err ? '<p class="chk">' + esc(err) + "</p>" : "")
      + '<div class="acts"><div id="gbtn"></div></div>';
    gis();
    return;
  }
  if (asking()) {
    el.innerHTML = '<p>Signed in as <b>' + esc(user.email || user.displayName) + "</b></p>"
      + "<p>This phone has games and squads from a different Google account. What should happen to them?</p>"
      + '<div class="acts"><button class="go" data-a="cmerge">Add them to this account</button> <button class="sm" data-a="cswap">Use this account’s data instead</button></div>'
      + '<p class="mute">Use this account’s data replaces the games and squads on this phone with the ones saved in this account. To keep a copy of what’s on this phone, tap Download backup file first. Nothing syncs until you choose.</p>'
      + '<div class="acts"><button class="sm" data-a="csout">Sign out</button></div>';
    return;
  }
  const st = busy ? "Syncing…" : meta.dirty ? (navigator.onLine ? "Changes waiting to sync" : "Offline: changes will sync when you’re back online") : "Up to date";
  el.innerHTML = '<p>Signed in as <b>' + esc(user.email || user.displayName) + "</b></p>"
    + '<p class="rec">' + st + " · last synced " + when(meta.last) + "</p>"
    + (err ? '<p class="chk">' + esc(err) + "</p>" : "")
    + '<div class="acts"><button class="sm" data-a="csync">Sync now</button> <button class="sm" data-a="csout">Sign out</button></div>';
}

// a different account signed in on a phone that holds someone's data: sync waits until they choose (paint shows the choice)
function asking() { return !!user && meta.ask === user.uid; }
function hasData(x) { return !!x && ((x.games || []).length || (x.squads || []).length || (x.tsq || []).length || (x.ev || []).length); }

if (!cfg) {
  window.GAsync = { changed() {}, replaced() {}, paint, pull: async () => "out" };
} else {
  const app = initializeApp(cfg);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = getFirestore(app);

  async function sync() {
    if (!user || asking()) return;
    if (busy) { again = true; return; }
    if (!navigator.onLine) { paint(); return; }
    busy = true; err = ""; paint();
    const replace = !!meta.replace, gen = repGen;
    let used = "";
    try {
      const ref = doc(db, "users", user.uid);
      const merged = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        let remote = null;
        if (snap.exists()) { try { remote = JSON.parse(snap.data().data); } catch (e) { remote = null; } }
        const local = window.S;
        used = JSON.stringify(local);
        const out = remote && !replace ? window.mergeData(local, remote) : local;
        tx.set(ref, { data: JSON.stringify(out), updated: serverTimestamp(), games: out.games.length });
        return out;
      });
      // Anything saved while this sync waited on the network isn't in `merged`: keep it and sync again.
      // A backup loaded meanwhile (repGen changed) wins outright and replaces the cloud copy next time.
      const before = JSON.stringify(window.S), moved = before !== used, fresh = repGen !== gen;
      const out = fresh ? window.S : moved ? window.mergeData(window.S, merged) : merged;
      window.S = out;
      try { localStorage.setItem("gat1", JSON.stringify(out)); } catch (e) {}
      meta.dirty = moved; meta.replace = fresh; meta.last = Date.now(); meta.uid = user.uid; keep();
      if (moved) again = true;
      // Redraw only on read-only views so a half-filled form is never wiped.
      if (before !== JSON.stringify(out) && ["hist", "sq", "stats", "lib"].includes(window.tab) && !(window.tab === "sq" && window.sqe !== null)) window.R();
      if (before !== JSON.stringify(out) && window.EL) window.EL.synced();
    } catch (e) {
      err = navigator.onLine ? "Sync failed: " + (e && (e.code || e.message)) + ". Your data is still saved on this phone." : "";
    }
    busy = false; paint();
    if (again) { again = false; sync(); }
  }

  // Look for changes made on another device, without writing (the Events second screen asks every 15 seconds).
  // First asks only when the document last changed (a few hundred bytes), and downloads it only if that moved.
  // Answers "ok", "off" (no connection) or "out" (not signed in).
  async function pull() {
    if (!ready) return "";
    if (!user || asking()) return "out";
    if (!navigator.onLine) return "off";
    if (busy) return "ok";
    if (meta.dirty || meta.replace) { sync(); return "ok"; }
    const me = user, gen = repGen;
    try {
      const r = await fetch("https://firestore.googleapis.com/v1/projects/" + cfg.projectId + "/databases/(default)/documents/users/" + me.uid + "?mask.fieldPaths=updated",
        { headers: { Authorization: "Bearer " + (await me.getIdToken()) }, cache: "no-store" });
      const at = r.ok ? (await r.json()).updateTime : "";
      if (at && at === seen) return "ok";
      const snap = await getDoc(doc(db, "users", me.uid));
      if (user !== me || busy || meta.dirty || gen !== repGen) return "ok"; // something changed here meanwhile: the next look or sync deals with it
      let remote = null;
      if (snap.exists()) { try { remote = JSON.parse(snap.data().data); } catch (e) {} }
      seen = at;
      if (!remote) return "ok";
      const before = JSON.stringify(window.S), out = window.mergeData(window.S, remote), after = JSON.stringify(out);
      meta.last = Date.now(); keep();
      if (before !== after) {
        window.S = out;
        try { localStorage.setItem("gat1", after); } catch (e) {}
        if (window.EL) window.EL.synced();
      }
      return "ok";
    } catch (e) { return "off"; }
  }

  window.GAsync = {
    pull,
    changed() { meta.dirty = true; keep(); clearTimeout(timer); timer = setTimeout(sync, 1500); paint(); },
    replaced() { meta.replace = true; repGen++; keep(); },
    async credential(idToken) {
      err = "";
      try { await signInWithCredential(auth, GoogleAuthProvider.credential(idToken)); }
      catch (x) { err = "Sign-in failed: " + (x && (x.code || x.message)); paint(); }
    },
    paint,
  };

  // Bug reports and ideas. Anyone can send (no sign-in); only an owner listed in admins/{uid} reads the Inbox.
  window.GArep = {
    async send(id, r, pics) {
      const b = writeBatch(db);
      b.set(doc(db, "reports", id), Object.assign({}, r, { n: pics.length, st: "new", reply: "", t: serverTimestamp() }));
      pics.forEach((d, i) => b.set(doc(db, "reports", id, "pics", String(i)), { d }));
      await b.commit();
    },
    async get(id) { const s = await getDoc(doc(db, "reports", id)); return s.exists() ? s.data() : null; },
    async inbox() {
      const q = await getDocs(query(collection(db, "reports"), orderBy("t", "desc"), limit(100)));
      return q.docs.map((s) => { const x = s.data(); x.id = s.id; x.t = x.t && x.t.toMillis ? x.t.toMillis() : 0; return x; });
    },
    async pics(id) {
      const q = await getDocs(collection(db, "reports", id, "pics"));
      return q.docs.sort((a, b) => a.id < b.id ? -1 : 1).map((s) => s.data().d);
    },
    async set(id, patch) { await updateDoc(doc(db, "reports", id), Object.assign({}, patch, { rt: serverTimestamp() })); },
  };
  // admins/{uid}: the owner. testers/{uid}: may open pages that are still being tested, and nothing else.
  // null = the check failed (no signal), so the app keeps what it remembers
  const listed = async (list, u) => { try { return (await getDoc(doc(db, list, u.uid))).exists(); } catch (e) { return null; } };
  const owner = async (u) => {
    const [ok, test] = u ? await Promise.all([listed("admins", u), listed("testers", u)]) : [false, false];
    if (user === u && window.FB) window.FB.auth(ok, test, u ? u.uid : "");
  };

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const a = b.dataset.a;
    if (a === "cmerge" && asking()) { delete meta.ask; meta.replace = false; keep(); paint(); sync(); }
    if (a === "cswap" && asking()) {
      // start from an empty phone (card lists kept) so the sync below brings in only this account's data
      const base = JSON.parse(JSON.stringify(window.S));
      base.games = []; base.squads = []; base.tsq = []; base.ev = []; base.del = {}; base.lib.p = []; base.libm = 0;
      window.S = base;
      try { localStorage.setItem("gat1", JSON.stringify(base)); } catch (e) {}
      delete meta.ask; meta.replace = false; keep();
      if (window.R) window.R();
      window.say && window.say("Loading this account’s games and squads…");
      sync();
    }
    if (a === "csout") { delete meta.ask; keep(); await signOut(auth); try { window.google && window.google.accounts.id.disableAutoSelect(); } catch (e) {} window.say && window.say("Signed out. Your data stays on this phone."); }
    if (a === "csync") sync();
  });
  window.addEventListener("online", () => { if (meta.dirty) sync(); else paint(); });
  window.addEventListener("offline", paint);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sync(); });

  onAuthStateChanged(auth, (u) => {
    ready = true;
    const changedUser = u && meta.uid && meta.uid !== u.uid;
    user = u;
    paint();
    owner(u);
    if (u) {
      if (changedUser && hasData(window.S)) {
        // different account and this phone holds data: ask before merging it into that account
        meta.ask = u.uid; keep(); paint();
        window.say && window.say("Choose what to do with this phone’s games on the Sync, Backup and Settings page.");
        return;
      }
      if (changedUser) meta.replace = false;
      sync();
    }
  });
}
paint();
