/* TC2 cloud: tai-account (Firebase Auth) link, profile sync, online rooms */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, setPersistence, EmailAuthProvider, linkWithCredential, browserLocalPersistence, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, arrayUnion, collection, query, where, getDocs, limit, runTransaction, addDoc } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

// tai-account project (same as たいアカウントセンター)
const firebaseConfig = {
  apiKey: "AIzaSyDNKPM8KCe6RGWuaQOUDorBtjCD3IGoe1E",
  authDomain: "tai-account.firebaseapp.com",
  projectId: "tai-account",
  storageBucket: "tai-account.firebasestorage.app",
  messagingSenderId: "579819210756",
  appId: "1:579819210756:web:7eba19a9d4c2ac7697cd51"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const TC2 = window.TC2;

let readyRes; const ready = new Promise(r => readyRes = r);
setPersistence(auth, browserLocalPersistence).catch(() => {});
onAuthStateChanged(auth, u => { readyRes(); if (TC2.user && TC2.user.link) state(TC2.user); });

/* ---- profile filter / merge ---- */
function pack(u) {
  const sy = u.settings.sync || {};
  const d = { name: u.name, avatar: u.avatar, created: u.created, updated: u.updated, fav: u.fav, recent: u.recent };
  if (sy.settings) d.settings = u.settings;
  if (sy.saves) d.saves = u.saves;
  if (sy.trophies) d.trophies = u.trophies;
  if (sy.coins) { d.coins = u.coins; d.owned = u.owned; }
  if (sy.stats) d.stats = u.stats;
  d.friends = u.friends || []; d.theme2 = u.theme2; d.items = u.items || {};
  return d;
}
function merge(l, c, how) {
  if (!c) return l;
  if (how === 'cloud') { const keep = { id: l.id, link: l.link }; return Object.assign(l, c, keep, { settings: Object.assign(l.settings, c.settings || {}) }); }
  if (how === 'local') return l;
  const sy = l.settings.sync || {}; const newer = (c.updated || 0) > (l.updated || 0);
  if (newer) { l.name = c.name || l.name; l.avatar = c.avatar ?? l.avatar; if (sy.settings && c.settings) l.settings = Object.assign(l.settings, c.settings, { sync: l.settings.sync }); }
  if (sy.saves && c.saves) for (const k in c.saves) if (!l.saves[k] || (c.saves[k].t || 0) > (l.saves[k].t || 0)) l.saves[k] = c.saves[k];
  if (sy.trophies && c.trophies) for (const g in c.trophies) { l.trophies[g] = l.trophies[g] || {}; for (const k in c.trophies[g]) if (!l.trophies[g][k]) l.trophies[g][k] = c.trophies[g][k]; }
  if (sy.coins) { if (c.owned) for (const k in c.owned) l.owned[k] = l.owned[k] || c.owned[k]; if (newer && c.coins != null) l.coins = c.coins; }
  if (sy.stats && c.stats) for (const k in c.stats) { const a = l.stats[k], b = c.stats[k]; if (!a || (b.plays || 0) > (a.plays || 0)) l.stats[k] = b; }
  if (c.fav) for (const k in c.fav) l.fav[k] = l.fav[k] || c.fav[k];
  if (newer && c.recent) l.recent = c.recent;
  if (c.friends) { l.friends = l.friends || []; c.friends.forEach(f => { if (!l.friends.find(x => x.uid === f.uid)) l.friends.push(f) }) }
  if (c.items) { l.items = Object.assign({}, c.items, l.items || {}) } if (newer && c.theme2) l.theme2 = c.theme2;
  return l;
}
function state(u) {
  const au = auth.currentUser;
  TC2.cloudOK = !!(au && u.link && au.uid === u.link.uid);
  TC2.cloudNeedLogin = !!(u.link && (!au || au.uid !== u.link.uid));
  return TC2.cloudOK;
}
let tmr = null, pushing = false;
const api = {
  ready,
  current: () => auth.currentUser,
  async signIn(email, pass) { await signInWithEmailAndPassword(auth, email, pass); return auth.currentUser; },
  async google() {
    const pv = new GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' });
    const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    try { await signInWithPopup(auth, pv); return auth.currentUser; }
    catch (e) { if (standalone && !/wrong-password|invalid-credential|user-disabled/.test(e.code || '')) { const x = new Error('standalone'); x.code = 'tc2/standalone-google'; x.orig = e; throw x; } throw e; } },
  isGoogleOnly() { const u = auth.currentUser; return !!(u && u.providerData.some(p => p.providerId === 'google.com') && !u.providerData.some(p => p.providerId === 'password')); },
  async setPassword(pass) { const u = auth.currentUser; await linkWithCredential(u, EmailAuthProvider.credential(u.email, pass)); },
  async redirectResult() { try { const r = await getRedirectResult(auth); return r && r.user; } catch (e) { throw e; } },
  async signOut() { try { await signOut(auth); } catch (e) {} },
  async pull(uid) {
    const s = await getDoc(doc(db, 'users', uid)); const d = s.exists() ? s.data() : null;
    if (d && d.tc2) { try { return JSON.parse(d.tc2); } catch (e) {} }
    try { const o = await getDoc(doc(db, 'tc2_profiles', uid)); if (o.exists()) return JSON.parse(o.data().profile); } catch (e) {}
    return null; },
  async push(u) {
    if (!u || !u.link) return; await ready; if (!state(u)) return false;
    pushing = true;
    try { await setDoc(doc(db, 'users', u.link.uid), { tc2: JSON.stringify(pack(u)), tc2Name: u.name, tc2Updated: Date.now() }, { merge: true }); TC2.syncState = '最終同期 ' + TC2.timeStr(); TC2.syncErr = null; }
    catch (e) { console.warn(e); TC2.syncState = '同期に失敗（' + (e.code || e.message) + '）'; TC2.syncErr = e; }
    pushing = false; return true;
  },
  schedule() { clearTimeout(tmr); tmr = setTimeout(() => api.push(TC2.user), 2500); },
  merge,
  async resume(u) { await ready; if (!state(u)) { TC2.syncState = 'サインインが必要'; return; }
    try { const c = await api.pull(u.link.uid); if (c) { merge(u, c); TC2.saveUser(u, true); TC2.applySettings(); } await api.push(u); TC2.refresh && TC2.refresh(); } catch (e) { console.warn(e); } },
  async syncNow(u) { await ready; if (!state(u)) { TC2.toast('たいアカウントにサインインし直してください'); return; }
    TC2.toast('同期しています…', 1200);
    try { const c = await api.pull(u.link.uid); if (c) merge(u, c); TC2.saveUser(u, true); await api.push(u); TC2.toast('同期しました'); } catch (e) { TC2.toast('同期できませんでした'); } },

  /* ---- rooms ---- */

  /* ---- rankings / friends / gifts (need a linked, signed-in tai account) ---- */
  me() { const au = auth.currentUser; return au && TC2.user && TC2.user.link && au.uid === TC2.user.link.uid ? au.uid : null; },
  async rankSubmit(gid, score, mode) { const uid = api.me(); if (!uid || score == null) return false; const ref = doc(db, 'tc2_rank', gid + '_' + uid);
    const s = await getDoc(ref); if (s.exists()) { const o = s.data().score; if (mode === 'low' ? score >= o : score <= o) return false; }
    await setDoc(ref, { g: gid, uid, name: TC2.opt && TC2.opt('rankName') === 1 ? 'プレイヤー' : TC2.user.name, avatar: TC2.user.avatar, score, mode, t: Date.now() }); return true; },
  async rankList(gid) { const q = query(collection(db, 'tc2_rank'), where('g', '==', gid), limit(200)); const r = await getDocs(q); const a = []; r.forEach(d => a.push(d.data())); return a; },
  async myCode() { const uid = api.me(); if (!uid) return null; let code = TC2.user.fcode; if (!code) { const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let h = 0; for (const c of uid) h = (h * 31 + c.charCodeAt(0)) >>> 0; code = ''; for (let i = 0; i < 8; i++) { code += ch[(h + i * 7919) % ch.length]; h = (h * 1103515245 + 12345) >>> 0; } TC2.user.fcode = code; TC2.touch(); }
    await setDoc(doc(db, 'tc2_fcode', code), { uid, name: TC2.user.name, avatar: TC2.user.avatar, t: Date.now() }); return code; },
  async findCode(code) { const s = await getDoc(doc(db, 'tc2_fcode', code.toUpperCase().replace(/[^A-Z0-9]/g, ''))); return s.exists() ? s.data() : null; },
  async presence(playing) { const uid = api.me(); if (!uid) return; try { await setDoc(doc(db, 'tc2_presence', uid), { name: TC2.user.name, avatar: TC2.user.avatar, playing: playing || '', t: Date.now() }); } catch (e) { } },
  async getPresence(uid) { try { const s = await getDoc(doc(db, 'tc2_presence', uid)); return s.exists() ? s.data() : null; } catch (e) { return null; } },
  async sendGift(to, coins, msg) { const uid = api.me(); if (!uid) throw new Error('no'); await addDoc(collection(db, 'tc2_gifts'), { to, from: uid, fromName: TC2.user.name, coins, msg: msg || '', t: Date.now(), taken: false }); },
  async myGifts() { const uid = api.me(); if (!uid) return []; const r = await getDocs(query(collection(db, 'tc2_gifts'), where('to', '==', uid), limit(50))); const a = []; r.forEach(d => { const x = d.data(); if (!x.taken) a.push(Object.assign({ id: d.id }, x)); }); return a; },
  async takeGift(id) { return runTransaction(db, async tx => { const ref = doc(db, 'tc2_gifts', id); const s = await tx.get(ref); if (!s.exists() || s.data().taken) return 0; tx.update(ref, { taken: true }); return s.data().coins; }); },
  async createRoom(game, me, pub) {
    for (let k = 0; k < 6; k++) {
      const code = String(100000 + Math.floor(Math.random() * 900000));
      const ref = doc(db, 'tc2_rooms', code);
      const ok = await runTransaction(db, async tx => { const s = await tx.get(ref); if (s.exists() && s.data().status !== 'done' && Date.now() - (s.data().created || 0) < 3600e3) return false;
        tx.set(ref, { code, game, pub: !!pub, status: 'waiting', host: me, guest: null, moves: [], created: Date.now(), seed: Math.floor(Math.random() * 1e9), left: null }); return true; });
      if (ok) return code;
    }
    throw new Error('room');
  },
  async join(code, me) {
    const ref = doc(db, 'tc2_rooms', code);
    return runTransaction(db, async tx => { const s = await tx.get(ref); if (!s.exists()) return { err: 'そのIDのルームはありません' };
      const r = s.data(); if (r.status !== 'waiting' || r.guest) return { err: 'そのルームはもう始まっています' }; if (r.host.id === me.id) return { err: '自分のルームです' };
      tx.update(ref, { guest: me, status: 'playing' }); return { ok: true, room: Object.assign(r, { guest: me, status: 'playing' }) }; });
  },
  async list(game) {
    const q = query(collection(db, 'tc2_rooms'), where('game', '==', game), where('status', '==', 'waiting'), limit(30));
    const s = await getDocs(q); const out = []; s.forEach(d => { const r = d.data(); if (r.pub && Date.now() - r.created < 10 * 60e3) out.push(r); });
    return out.sort((a, b) => a.created - b.created);
  },
  watch(code, cb) { return onSnapshot(doc(db, 'tc2_rooms', code), s => cb(s.exists() ? s.data() : null), e => console.warn(e)); },
  move(code, i, m) { return updateDoc(doc(db, 'tc2_rooms', code), { moves: arrayUnion({ i, m: JSON.stringify(m) }) }).catch(e => { console.warn(e); TC2.toast('通信エラー：もう一度ためしてください'); }); },
  finish(code, w) { return updateDoc(doc(db, 'tc2_rooms', code), { status: 'done', winner: String(w) }).catch(() => {}); },
  async leave(code, side) { try { const ref = doc(db, 'tc2_rooms', code); const s = await getDoc(ref); if (!s.exists()) return; const r = s.data();
      if (r.status === 'waiting') await deleteDoc(ref); else if (r.status === 'playing') await updateDoc(ref, { left: side, status: 'done' }); } catch (e) {} },
};
export default api;
