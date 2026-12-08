// Cloud sync: Google sign-in + one Firestore document per user (users/{uid}).
// Build: npx esbuild src/sync-src.js --bundle --minify --format=esm --outfile=app/sync.js
import { initializeApp } from "firebase/app";
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, GoogleAuthProvider, signInWithCredential, onAuthStateChanged, signOut } from "firebase/auth";
import { getFirestore, doc, runTransaction, serverTimestamp } from "firebase/firestore/lite";

const cfg = window.FIREBASE_CONFIG;
const LS = "gat1sync";
let meta = {};
try { meta = JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) {}
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(meta)); } catch (e) {} };

let user = null, busy = false, again = false, timer = null, err = "", ready = false;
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
  const st = busy ? "Syncing…" : meta.dirty ? (navigator.onLine ? "Changes waiting to sync" : "Offline: changes will sync when you’re back online") : "Up to date";
  el.innerHTML = '<p>Signed in as <b>' + esc(user.email || user.displayName) + "</b></p>"
    + '<p class="rec">' + st + " · last synced " + when(meta.last) + "</p>"
    + (err ? '<p class="chk">' + esc(err) + "</p>" : "")
    + '<div class="acts"><button class="sm" data-a="csync">Sync now</button> <button class="sm" data-a="csout">Sign out</button></div>';
}

if (!cfg) {
  window.GAsync = { changed() {}, replaced() {}, paint };
} else {
  const app = initializeApp(cfg);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = getFirestore(app);

  async function sync() {
    if (!user) return;
    if (busy) { again = true; return; }
    if (!navigator.onLine) { paint(); return; }
    busy = true; err = ""; paint();
    const replace = !!meta.replace;
    try {
      const ref = doc(db, "users", user.uid);
      const merged = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        let remote = null;
        if (snap.exists()) { try { remote = JSON.parse(snap.data().data); } catch (e) { remote = null; } }
        const local = window.S;
        const out = remote && !replace ? window.mergeData(local, remote) : local;
        tx.set(ref, { data: JSON.stringify(out), updated: serverTimestamp(), games: out.games.length });
        return out;
      });
      const before = JSON.stringify(window.S);
      window.S = merged;
      try { localStorage.setItem("gat1", JSON.stringify(merged)); } catch (e) {}
      meta.dirty = false; meta.replace = false; meta.last = Date.now(); meta.uid = user.uid; keep();
      // Redraw only on read-only views so a half-filled form is never wiped.
      if (before !== JSON.stringify(merged) && ["hist", "sq", "stats", "lib"].includes(window.tab) && !(window.tab === "sq" && window.sqe !== null)) window.R();
    } catch (e) {
      err = navigator.onLine ? "Sync failed: " + (e && (e.code || e.message)) + ". Your data is still saved on this phone." : "";
    }
    busy = false; paint();
    if (again) { again = false; sync(); }
  }

  window.GAsync = {
    changed() { meta.dirty = true; keep(); clearTimeout(timer); timer = setTimeout(sync, 1500); paint(); },
    replaced() { meta.replace = true; keep(); },
    async credential(idToken) {
      err = "";
      try { await signInWithCredential(auth, GoogleAuthProvider.credential(idToken)); }
      catch (x) { err = "Sign-in failed: " + (x && (x.code || x.message)); paint(); }
    },
    paint,
  };

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const a = b.dataset.a;
    if (a === "csout") { await signOut(auth); try { window.google && window.google.accounts.id.disableAutoSelect(); } catch (e) {} window.say && window.say("Signed out. Your data stays on this phone."); }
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
    if (u) {
      if (changedUser) meta.replace = false; // different account: merge this phone's data into it
      sync();
    }
  });
}
paint();
