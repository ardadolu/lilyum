'use strict';
/* Test sürümü: /test/ klasöründen açılınca ayrı oda + ayrı yerel depolama kullanır, gerçek verilere dokunmaz */
const TEST = /\/test\//.test(location.pathname);
const APP_VERSION = '3.6.3';
if (TEST) {
  const P = 'T:', sp = Storage.prototype, g = sp.getItem, st = sp.setItem, rm = sp.removeItem;
  sp.getItem = function(k){ return g.call(this, P + k); };
  sp.setItem = function(k, v){ return st.call(this, P + k, v); };
  sp.removeItem = function(k){ return rm.call(this, P + k); };
  document.documentElement.classList.add('test-mode');
}
const IDB_NAME = TEST ? 'dumanla_test' : 'dumanla';
if (typeof firebase === 'undefined' || !firebase.database || !firebase.auth) {
  document.getElementById('lerr').textContent = 'Firebase yüklenemedi. İnternet bağlantını kontrol et veya sayfayı tarayıcıda aç.';
  throw new Error('Firebase kütüphanesi yüklenemedi');
}
/* =========================================================
   1. ALTYAPI
   ========================================================= */
const firebaseConfig = {
  apiKey: "AIzaSyBwlRsuR43k7OPmcQiF3Ou__2GZOaO3WRk",
  authDomain: "dumanlahaberlesme-58b89.firebaseapp.com",
  databaseURL: "https://dumanlahaberlesme-58b89-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "dumanlahaberlesme-58b89",
  storageBucket: "dumanlahaberlesme-58b89.firebasestorage.app",
  messagingSenderId: "1008422133508",
  appId: "1:1008422133508:web:a9868bef6d4d0167abba51"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const auth = firebase.auth();
// Tüm veriler bu odanın içinde tutulur (Firebase kuralları yalnızca bu yola izin veriyor)
const ROOM = 'arda_yagmur_gizli_oda_749182' + (TEST ? '_test' : '');
const R = (p = '') => {
  if (p.startsWith('.info')) return db.ref(p);
  p = p.replace(/^\/+/, '');
  return db.ref(p ? ROOM + '/' + p : ROOM);
};
const TS = firebase.database.ServerValue.TIMESTAMP;
const CLOUD_NAME = 'bphswxd9';
const UPLOAD_PRESET = 'sohbet_yukleme';
const TENOR_KEY = firebaseConfig.apiKey; // Tenor API, bu Google Cloud projesinde etkinse GIF araması çalışır

const USERS = {
  arda:   { email:'arda@dumanla.app',   name:'Arda',   city:'İzmir',     lat:38.4237, lng:27.1428, sky:'☀️' },
  yagmur: { email:'yagmur@dumanla.app', name:'Yağmur', city:'Kırıkkale', lat:39.8468, lng:33.5153, sky:'🌙' }
};
let ME = null, PARTNER = null, OFFSET = 0, CHAT_OPEN = false, PRIVATE_OPEN = false;
const SID = Math.random().toString(36).slice(2);
const now = () => Date.now() + OFFSET;
const S = { notes:{}, presence:{}, reads:{}, reactions:{}, ghostSeen:{}, locs:{}, meet:null, mood:{}, focus:{}, decisions:{} };

/* ---------- yardımcılar ---------- */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const trLower = s => String(s || '').toLocaleLowerCase('tr-TR');
const norm = s => trLower(s).replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c').replace(/[^a-z0-9]/g,'');
const pick = a => a[Math.floor(Math.random() * a.length)];
const pad = n => String(n).padStart(2, '0');
function trSuffix(name, kind){
  const s0 = String(name || ''), letters = s0.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşüâîû]/g, '');
  const lv = (letters.match(/[aeıioöuüâîû]/g) || ['a']).pop(), endsV = /[aeıioöuüâîû]$/.test(letters);
  const back = /[aıouâû]/.test(lv), four = /[aıâ]/.test(lv) ? 'ı' : /[ei]/.test(lv) ? 'i' : /[ouû]/.test(lv) ? 'u' : 'ü', two = back ? 'a' : 'e';
  const suf = kind === 'gen' ? (endsV ? 'n' : '') + four + 'n' : kind === 'dat' ? (endsV ? 'y' : '') + two : (endsV ? 'y' : '') + four;
  const m = s0.match(/^([\s\S]*[A-Za-zÇĞİÖŞÜçğıöşüâîû])([^A-Za-zÇĞİÖŞÜçğıöşüâîû]*)$/);
  const real = typeof USERS !== 'undefined' && Object.values(USERS).some(x => x.name === s0);
  return m ? m[1] + (real ? "'" : '') + suf + m[2] : s0 + "'" + suf;
}
const myNick = () => { try { return S.nick && S.nick[ME]; } catch(e) { return null; } };
const nameOf = u => USERS[u] ? (u === PARTNER && myNick() ? myNick() : USERS[u].name) : (u || '?');
const ACC = new Proxy({}, { get:(t, u) => trSuffix(nameOf(u), 'acc') }), GEN = new Proxy({}, { get:(t, u) => trSuffix(nameOf(u), 'gen') }), DAT = new Proxy({}, { get:(t, u) => trSuffix(nameOf(u), 'dat') });
const rid = () => Math.random().toString(36).slice(2, 10);
function fmtTime(ts){ const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
const dayKey = ts => { const d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
function isToday(ts){ return dayKey(ts) === dayKey(Date.now()); }
function isYesterday(ts){ const y = new Date(); y.setDate(y.getDate() - 1); return dayKey(ts) === dayKey(y); }
function fmtDay(ts){
  if (isToday(ts)) return 'Bugün';
  if (isYesterday(ts)) return 'Dün';
  const d = new Date(ts);
  const o = { day:'numeric', month:'long', weekday:'long' };
  if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
  return d.toLocaleDateString('tr-TR', o);
}
function fmtShort(ts){
  if (!ts) return '';
  if (isToday(ts)) return fmtTime(ts);
  if (isYesterday(ts)) return 'Dün';
  const d = new Date(ts); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1);
}
function fmtSeen(ts){
  if (!ts) return 'Çevrimdışı';
  if (isToday(ts)) return 'Son görülme bugün ' + fmtTime(ts);
  if (isYesterday(ts)) return 'Son görülme dün ' + fmtTime(ts);
  return 'Son görülme ' + fmtShort(ts);
}
let toastT = null;
function toast(msg, ms=2200){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
function vibrate(p){ try { if (navigator.vibrate) navigator.vibrate(p); } catch(e){} }
function toArr(x){ if (Array.isArray(x)) return x.filter(v => v !== null && v !== undefined); if (x && typeof x === 'object') return Object.keys(x).sort((a,b) => (+a) - (+b)).map(k => x[k]); return []; }
function avatar(u, cls=''){ const k = USERS[u] ? u : 'arda'; const ph = ((S.profiles || {})[u] || {}).photo; return ph ? `<div class="av av-${k} ${cls} has-ph" style="background-image:url('${esc(ph)}')"></div>` : `<div class="av av-${k} ${cls}">${esc((USERS[u] ? USERS[u].name : String(nameOf(u)))[0] || '?')}</div>`; }
function armConfirm(btn, fn, label='Emin misin? Tekrar dokun'){
  btn.addEventListener('click', () => {
    if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; fn(); return; }
    btn.dataset.orig = btn.textContent; btn.dataset.armed = '1'; btn.textContent = label;
    setTimeout(() => { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; } }, 3000);
  });
}
function confetti(chars=['💖','💞','✨','💕','🌙','☀️'], n=36){
  for (let i = 0; i < n; i++) {
    const e = document.createElement('div'); e.className = 'fall'; e.textContent = pick(chars);
    e.style.left = Math.random() * 100 + 'vw'; e.style.animationDuration = (2.5 + Math.random() * 2.5) + 's'; e.style.animationDelay = Math.random() * 0.8 + 's';
    document.body.appendChild(e); setTimeout(() => e.remove(), 6000);
  }
}

/* ---------- sheet / sayfa yönetimi ---------- */
let sheetCleanup = null;
function openSheet(html, onMount){
  if (sheetCleanup) { try { sheetCleanup(); } catch(e){} sheetCleanup = null; }
  const b = $('#sheetBody'); b.innerHTML = '<div class="sheet-grip"></div>' + html; b.onclick = null; b.onchange = null; b.oninput = null;
  $('#sheet').classList.add('open');
  if (onMount) { const r = onMount(b); if (typeof r === 'function') sheetCleanup = r; }
}
function closeSheet(){
  $('#sheet').classList.remove('open');
  if (sheetCleanup) { try { sheetCleanup(); } catch(e){} sheetCleanup = null; }
}
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });

let pageCleanups = [], currentBack = null;
function cleanupPage(){ pageCleanups.forEach(f => { try { f(); } catch(e){} }); pageCleanups = []; }
function showView(id){ $$('.view').forEach(v => v.classList.toggle('active', v.id === id)); if (typeof renderVoiceBar === 'function' && ME) renderVoiceBar(); }
function goHub(){
  cleanupPage(); closeSheet(); stopRec(false); setTyping(false);
  CHAT_OPEN = false; PRIVATE_OPEN = false; currentBack = null;
  $('#drawer').classList.remove('open'); $('#plusBtn').classList.remove('open');
  showView('hub'); renderHubAll();
}
function openPage(title, render, opts={}){
  cleanupPage(); closeSheet(); CHAT_OPEN = false;
  $('#pageTitle').innerHTML = title; $('#pageRight').innerHTML = '';
  const body = $('#pageBody'); body.innerHTML = ''; body.className = 'page-body ' + (opts.cls || ''); body.scrollTop = 0;
  currentBack = opts.back || goHub;
  showView('page');
  render(body, f => pageCleanups.push(f));
}
$('#pageBack').onclick = () => currentBack && currentBack();
window.addEventListener('popstate', () => {
  if ($('#sheet').classList.contains('open')) { closeSheet(); history.pushState({d:1}, ''); return; }
  if ($('#lightbox').classList.contains('show')) { closeLightbox(); history.pushState({d:1}, ''); return; }
  if (currentBack) { currentBack(); history.pushState({d:1}, ''); }
});

/* =========================================================
   2. GİRİŞ
   ========================================================= */
// Şifreler kodda DEĞİL: Firebase Authentication'da tutulur.
function userFromEmail(email){ email = String(email || '').toLowerCase(); return Object.keys(USERS).find(k => USERS[k].email === email) || null; }
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const raw = $('#lu').value.trim(), p = $('#lp').value;
  const u = norm(raw);
  const email = raw.includes('@') ? raw.toLowerCase() : (USERS[u] ? USERS[u].email : '');
  const btn = $('#loginForm button'); btn.disabled = true; $('#lerr').textContent = '';
  try {
    if (!email) throw new Error('x');
    await auth.signInWithEmailAndPassword(email, p);
  } catch(err) {
    $('#lerr').textContent = (err && err.code === 'auth/too-many-requests') ? 'Çok fazla deneme. Biraz sonra tekrar dene.' : (err && err.code === 'auth/network-request-failed') ? 'Bağlantı hatası.' : 'Kullanıcı adı veya şifre hatalı.';
    const f = $('#loginForm'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
  }
  btn.disabled = false;
});
// Çıkış: oturumu kapat ve bu cihazdaki kişisel verileri temizle
async function wipeLocal(){
  try { const sub = await currentSub(); if (sub) { const id = await endpointId(sub.endpoint); await sub.unsubscribe().catch(() => {}); if (ME) await R(`push/${ME}/${id}`).remove().catch(() => {}); } } catch(e){}
  try { const keep = ['dh_mode', 'dh_apptheme', 'dh_devid']; const pre = TEST ? 'T:' : ''; Object.keys(localStorage).filter(k => k.startsWith(pre + 'dh_') && !keep.includes(k.slice(pre.length))).forEach(k => localStorage.removeItem(k.slice(pre.length))); } catch(e){}
  try { indexedDB.deleteDatabase(IDB_NAME); } catch(e){}
  E2E.key = null; E2E.keys = {}; E2E.v = 1;
}
$('#logoutBtn').addEventListener('click', async () => {
  const btn = $('#logoutBtn'), pend = (typeof outboxAll === 'function' ? outboxAll().length : 0) + (typeof MEDIA_OUT !== 'undefined' ? MEDIA_OUT.size : 0);
  if (!btn.dataset.armed) { btn.dataset.armed = '1'; const o = btn.textContent; btn.textContent = pend ? `${pend} gönderilmemiş mesaj silinecek — emin misin?` : 'Emin misin?'; setTimeout(() => { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = o; } }, 3500); return; }
  btn.disabled = true; btn.textContent = 'Çıkılıyor…';
  try { leaveVoice(); endCall(true); } catch(e){}
  try { await R('presence/' + ME).update({ online:false, lastSeen:TS }); } catch(e){}
  await wipeLocal();
  try { await auth.signOut(); } catch(e){}
  location.reload();
});

let APP_STARTED = false;
function startApp(u){
  if (APP_STARTED) return; APP_STARTED = true;
  ME = u; PARTNER = (u === 'arda') ? 'yagmur' : 'arda';
  $('#hubWho').textContent = USERS[ME].sky + ' ' + USERS[ME].name + ' · ' + USERS[ME].city;
  showView('hub');
  history.pushState({d:1}, '');
  setupPresence();
  e2eLoadLocal().then(() => { renderE2EBar(); });
  if (lockCfg()) showLock();
  listenShared(); listenV9();
  renderHubAll();
  initMessages();
  loadWeather();
  setInterval(tick, 1000);
}

/* =========================================================
   3. ÇEVRİMİÇİ DURUM & ORTAK VERİ
   ========================================================= */
function setupPresence(){
  R('.info/serverTimeOffset').on('value', s => { OFFSET = s.val() || 0; });
  const me = R('presence/' + ME); let conn = null, firstConn = true;
  const vis = () => !document.hidden;
  R('.info/connected').on('value', s => {
    S.connected = s.val() === true; renderNetBar();
    if (S.connected) {
      me.onDisconnect().update({ online:false, lastSeen:TS });
      conn = me.child('conns').child(me.child('conns').push().key);
      conn.onDisconnect().remove();
      conn.set({ vis:vis(), ts:TS });
      me.update({ online:vis(), lastSeen:TS });
      if (!firstConn) flushMediaOut(); firstConn = false;
    }
  });
  const upd = () => { if (conn) conn.update({ vis:vis(), ts:TS }); me.update({ online:vis(), lastSeen:TS }); };
  document.addEventListener('visibilitychange', () => { upd(); if (!document.hidden && CHAT_OPEN) markRead(); });
  addEventListener('pagehide', () => { if (conn) conn.remove(); me.update({ online:false, lastSeen:TS }); });
  setInterval(() => { if (conn && S.connected && vis()) conn.update({ ts:TS }); }, 60000);
  R('presence/' + PARTNER).on('value', s => { S.presenceRaw = s.val() || {}; applyPartnerPresence(); });
}

function diffKeys(a, b){ const ks = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]); return [...ks].filter(k => JSON.stringify((a||{})[k]) !== JSON.stringify((b||{})[k])); }

function listenShared(){
  R('notes').on('value', s => { S.notes = s.val() || {}; renderNotes(); });
  R('typing/' + PARTNER).on('value', s => { S.typing = s.val() || 0; renderTyping(); });
  R('plant').on('value', s => { S.plant = s.val(); renderPlant(); });
  R('special').on('value', s => { S.special = s.val() || {}; renderSpecial(); if (typeof renderHoroCard === 'function') { renderHoroCard(); renderBirthday(); } });
  R('config').on('value', s => { S.config = s.val() || {}; if (!PUSH_CHECKED && pushUrl() && 'Notification' in window && Notification.permission === 'granted') { PUSH_CHECKED = true; pushSubscribe(false); } });
  R('push').on('value', s => { S.push = s.val() || {}; });
  R('pushPrefs').on('value', s => { S.pushPrefs = s.val() || {}; });
  R('stories').on('value', s => { S.stories = s.val() || {}; renderNotes(); });
  R('storySeen').on('value', s => { S.storySeen = s.val() || {}; renderNotes(); });
  R('stars/' + ME).on('value', s => { const old = (S.stars || {})[ME] || {}; S.stars = { [ME]:s.val() || {} }; if (CHAT_OPEN) diffKeys(old, S.stars[ME]).forEach(rerenderRow); });
  R('polls').on('value', s => { const old = S.polls || {}; S.polls = s.val() || {}; if (CHAT_OPEN) diffKeys(old, S.polls).forEach(rerenderRow); });
  R('weekly').limitToLast(3).on('value', s => { S.weekly = s.val() || {}; renderTogetherGrid(); });
  R('openwhen').on('value', s => { S.openwhen = s.val() || {}; renderTogetherGrid(); });
  R('jar').on('value', s => { S.jar = s.val() || {}; renderTogetherGrid(); });
  R('study/session').on('value', s => { S.studyLive = !!s.val(); renderTogetherGrid(); });
  R('voice/members').on('value', s => onVoiceMembers(s.val()));
  R('call').on('value', s => onCallData(s.val()));
  R('call/facing/' + PARTNER).on('value', s => { $('#remoteVideo').style.transform = s.val() === 'user' ? 'scaleX(-1)' : 'none'; });
  R('pins').on('value', s => { const old = S.pins || {}; S.pins = s.val() || {}; renderPinBar(); if (CHAT_OPEN) diffKeys(old, S.pins).forEach(rerenderRow); });
  R('scheduled').on('value', s => { S.scheduled = s.val() || {}; processScheduled(); });
  R('dailyQ').limitToLast(40).on('value', s => { S.dailyQ = s.val() || {}; renderTogetherGrid(); });
  R('e2e').on('value', s => { S.e2e = s.val() || null; renderE2EBar(); renderChatHeader(); });
  R('chatcfg').on('value', s => { S.chatcfg = s.val() || {}; applyTheme(); renderChatHeader(); });
  R('nick').on('value', s => { S.nick = s.val() || {}; renderHubAll(); renderChatHeader(); if (CHAT_OPEN) renderChat(false); });
  R('oursong').on('value', s => { S.oursong = s.val() || null; renderOurSong(); });
  R('profiles').on('value', s => { S.profiles = s.val() || {}; renderHubAll(); renderChatHeader(); if (CHAT_OPEN) renderChat(false); });
  R('stickers').on('value', s => { S.stickers = s.val() || {}; });
  let sleepFirst = true;
  R('sleep').on('value', s => { S.sleep = s.val() || {}; renderNotes(); renderMood(); renderChatHeader(); if (sleepFirst) { sleepFirst = false; checkMorning(); } });
  R('events').on('value', s => { S.events = s.val() || {}; renderTogetherGrid(); checkEventsToday(); });
  R('letters').on('value', s => { S.letters = s.val() || {}; renderTogetherGrid(); checkLetters(); });
  R('live').on('value', s => { S.live = s.val() || {}; renderDist(); });
  R('p2p').on('child_added', s => { const v = s.val(); if (v && v.to === ME && v.offer && Math.abs(now() - (v.ts || 0)) < 30000) p2pReceive(s.key, v); });
  R('reads').on('value', s => { S.reads = s.val() || {}; renderChatRow(); updateSeen(); refreshTicks(); });
  R('delivered/' + PARTNER).on('value', s => { S.delivered = +s.val() || 0; refreshTicks(); renderChatRow(); });
  R('vrx').on('value', s => { const old = S.vrx || {}; S.vrx = s.val() || {}; if (CHAT_OPEN) diffKeys(old, S.vrx).forEach(rerenderRow); });
  R('reactions').on('value', s => {
    const old = S.reactions; S.reactions = s.val() || {};
    if (CHAT_OPEN) diffKeys(old, S.reactions).forEach(rerenderRow);
  });
  R('ghostSeen').on('value', s => {
    const old = S.ghostSeen; S.ghostSeen = s.val() || {};
    if (CHAT_OPEN) diffKeys(old, S.ghostSeen).forEach(rerenderRow);
  });
  R('locations').on('value', s => { S.locs = s.val() || {}; renderDist(); });
  R('meet').on('value', s => { S.meet = s.val() || null; renderDist(); });
  R('mood').on('value', s => { S.mood = s.val() || {}; renderMood(); });
  R('focus').on('value', s => { S.focus = s.val() || {}; renderMood(); });
  R('decisions').on('value', s => { S.decisions = s.val() || {}; renderMood(); });
  R('signals/' + ME).on('value', s => {
    const v = s.val(); if (!v || !v.id) return;
    let last = null; try { last = localStorage.getItem('dh_sig'); } catch(e){}
    if (last === v.id) return;
    try { localStorage.setItem('dh_sig', v.id); } catch(e){}
    if (now() - (v.ts || 0) > 60000) return;
    playSignal(v);
  });
}

function sendSignal(type){
  R('signals/' + PARTNER).set({ type, from:ME, ts:TS, id:rid() });
  // Titreşim/kalp/SOS: karşı taraf uygulamayı açık tutsa bile bildirim gelsin ki telefon fiziksel olarak titresin (tarayıcı, dokunulmamış sayfada titreşimi engelliyor)
  pushTo(PARTNER, { title:nameOf(ME), body:(SIG[type] || SIG.heart).t(nameOf(ME)), tag:'sig', url:'./', vib:(SIG[type] || SIG.heart).v }, ['vibrate', 'heart', 'sos'].includes(type) ? { force:true } : {});
  vibrate(30);
  toast({ heart:'💓 Kalp ritmin gönderildi', vibrate:'📳 Titreşim gönderildi', think:`💭 ${nameOf(PARTNER)} onu düşündüğünü bilecek`, night:'🌙 İyi geceler dedin, uyku modu açık', morning:'☀️ Günaydın dedin' }[type] || 'Gönderildi');
}
const SIG = {
  heart:{ e:'💓', t:n => `${n} sana kalp ritmini gönderdi`, v:[80,120,180,600,80,120,180,600,80,120,180] },
  vibrate:{ e:'📳', t:n => `${n} seni dürttü!`, v:[300,100,300,100,600], shake:true },
  think:{ e:'💭', t:n => `${n} şu an seni düşünüyor 💞`, v:[60,80,60], rain:['💖','💕','💗','💞'] },
  night:{ e:'🌙', t:n => `${n} iyi geceler dedi · tatlı rüyalar ✨`, v:[40,60,40], rain:['⭐','✨','🌙'] },
  morning:{ e:'☀️', t:n => `${n}: ${pick(MORNING_MSGS)}`, v:[40,60,40], rain:['☀️','🌼','💛'] },
  sos:{ e:'🫂', t:n => `${n} kötü hissediyor, sana ihtiyacı var 💗`, v:[400,200,400,200,400,200,800], shake:true },
  hug:{ e:'🤗', t:n => `${n} sana uzaktan sarıldı`, v:[1500,150,1500,150,1500], rain:['🤗','💞','🫶'] }
};
function playSignal(v){
  const c = SIG[v.type] || SIG.heart;
  const txt = c.t(nameOf(v.from));
  notify(nameOf(v.from), txt, 'sig');
  const fx = $('#signalFx');
  fx.classList.toggle('vib', !!c.shake);
  $('.big', fx).textContent = c.e;
  $('p', fx).textContent = txt;
  fx.classList.add('show');
  vibrate(c.v);
  if (c.rain) confetti(c.rain, 28);
  setTimeout(() => fx.classList.remove('show'), 3200);
}

let tickN = 0;
function tick(){
  tickN++;
  updateFocusUI();
  renderTyping();
  if (CALL && CALL.state === 'active') updateCallUI();
  if (tickN % 15 === 0) processScheduled();
  if (tickN % 20 === 0) cleanupExpired();
  if (tickN % 60 === 0) cleanupStories();
  if (tickN % 10 === 0) checkLetters();
  if (tickN % 30 === 0) { checkEventsToday(); if (LIVE_WATCH !== null && !liveOf(ME) && tickN > 60) stopLive(true); }
  if (tickN % 1200 === 0) loadWeather();
  if (tickN % 30 === 0 && $('#hub').classList.contains('active')) { renderPlant(); if (tickN % 600 === 0) renderSpecial(); }
  if (CHAT_OPEN) Object.keys(GHOST_REVEAL).forEach(k => { rerenderRow(k); if (now() > GHOST_REVEAL[k] + 1500) delete GHOST_REVEAL[k]; });
  if (tickN % 5 === 0) { processReminders(); aynianTick(); }
  if (tickN % 15 === 0) { processNudges(); applyPartnerPresence(); }
  if (tickN % 20 === 0 && MEDIA_OUT.size) flushMediaOut();
  if (tickN % 60 === 0) { autoModeTick(); checkMilestones(); if ($('#hub').classList.contains('active')) { renderBirthday(); renderRecapCard(); renderHoroCard(); } }
  if (tickN % 300 === 0) checkBadges();
}

/* =========================================================
   4. MESAJLAR – ESKİ GEÇMİŞİ BULMA VE YÜKLEME
   ========================================================= */
const MSG_KEYS = ['text','message','msg','content','body','sender','from','user','author','username','imageUrl','image','img','photo','photoUrl','gifUrl','gif','audioUrl','audio'];
const RESERVED = ['nick','oursong','delivered','reminders','listened','milestones','aynian','photoch','lovelang','wishlist','vision','recipes','ruya','thanks','firsts','nudges','sleeproom','peace','visits','weeksong','voicebox','board','devices','arcade','stories','storySeen','stars','polls','study','gifts','piggy','weekly','openwhen','jar','timeline','push','pushPrefs','p2p','e2e','chatcfg','profiles','stickers','sleep','events','journal','letters','listen','live','pins','scheduled','dailyQ','capsules','memories','bucket','coupons','watch','moodLog','notes','presence','games','reads','reactions','ghostSeen','signals','locations','meet','mood','focus','decisions','private','typing','call','callsig','voice','plant','special','config'];
const CANDIDATES = ['messages','sohbet','mesajlar','chats','chat','mesaj'];
let MSG_REF = null, MSGS = [], MSG_MAP = new Map(), MSG_LOADED = false, insertIdx = 0;
const SCHEMA = { text:'text', sender:'sender', time:'timestamp', senderVal:{} };

function isMsgObj(v){ return !!v && typeof v === 'object' && !Array.isArray(v) && MSG_KEYS.some(k => k in v); }
function isContainer(v){
  if (!v || typeof v !== 'object') return false;
  const vals = Object.values(v).slice(-40);
  if (!vals.length) return false;
  const n = vals.filter(isMsgObj).length;
  return n >= Math.max(1, vals.length * 0.5);
}
function detectPath(root){
  const own = {}; for (const [k, v] of Object.entries(root)) if (!RESERVED.includes(k)) own[k] = v;
  if (isContainer(own)) return '';
  for (const n of CANDIDATES) if (isContainer(root[n])) return n;
  for (const n of CANDIDATES) if (root[n] && typeof root[n] === 'object') for (const [k, v] of Object.entries(root[n])) if (isContainer(v)) return n + '/' + k;
  for (const [k, v] of Object.entries(root)) { if (RESERVED.includes(k)) continue; if (isContainer(v)) return k; }
  for (const [k, v] of Object.entries(root)) {
    if (RESERVED.includes(k) || !v || typeof v !== 'object') continue;
    for (const [k2, v2] of Object.entries(v)) if (isContainer(v2)) return k + '/' + k2;
  }
  return null;
}
function whoIs(raw){
  if (raw && typeof raw === 'object') raw = raw.name || raw.username || raw.id || '';
  const n = norm(raw);
  if (n.includes('arda')) return 'arda';
  if (n.includes('yagmur') || n.includes('yamur')) return 'yagmur';
  return n || '?';
}
function detectSchema(container){
  const samples = Object.values(container || {}).filter(isMsgObj);
  const has = k => samples.some(v => k in v);
  SCHEMA.text = ['text','message','msg','content','body'].find(has) || 'text';
  SCHEMA.sender = ['sender','from','user','author','username','name'].find(has) || 'sender';
  SCHEMA.time = ['timestamp','time','createdAt','date','ts','sentAt'].find(has) || 'timestamp';
  for (const v of samples) {
    const raw = v[SCHEMA.sender];
    if (typeof raw === 'string') { const w = whoIs(raw); if (USERS[w] && !SCHEMA.senderVal[w]) SCHEMA.senderVal[w] = raw; }
  }
}
const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
function pushTs(key){
  if (typeof key !== 'string' || key.length !== 20) return 0;
  let t = 0; for (let i = 0; i < 8; i++) { const c = PUSH_CHARS.indexOf(key[i]); if (c < 0) return 0; t = t * 64 + c; }
  return (t > 1.4e12 && t < 4.1e12) ? t : 0;
}
function parseTs(v){
  if (v == null) return 0;
  if (typeof v === 'number') return v < 1e12 ? v * 1000 : v;
  if (typeof v === 'object') { if (v.seconds) return v.seconds * 1000; return 0; }
  if (typeof v === 'string') { if (/^\d+$/.test(v)) return parseTs(+v); const p = Date.parse(v); return isNaN(p) ? 0 : p; }
  return 0;
}
const strOrNull = v => (typeof v === 'string' && v) ? v : null;
function normMsg(key, v){
  let text = v.text ?? v.message ?? v.msg ?? v.content ?? v.body ?? '';
  if (v.enc && v.enc.ct) text = DEC[v.enc.ct] !== undefined ? DEC[v.enc.ct] : '🔒 Şifreli mesaj';
  if (typeof text !== 'string') text = (text && typeof text === 'object') ? (text.text || '') : String(text);
  const senderRaw = v.sender ?? v.from ?? v.user ?? v.author ?? v.username ?? v.name ?? '';
  return {
    key, text,
    sender: whoIs(senderRaw),
    ts: parseTs(v.timestamp ?? v.time ?? v.createdAt ?? v.date ?? v.ts ?? v.sentAt) || pushTs(key) || 0,
    img: strOrNull(v.imageUrl ?? v.image ?? v.img ?? v.photo ?? v.photoUrl),
    gif: strOrNull(v.gifUrl ?? v.gif),
    audio: strOrNull(v.audioUrl ?? v.audio ?? v.voiceUrl),
    audioDur: +v.audioDur || 0,
    type: v.type || 'text',
    replyTo: (v.replyTo && typeof v.replyTo === 'object') ? v.replyTo : null,
    ghost: !!v.ghost, ghostSecs: +v.ghostSecs || 10,
    puzzle: !!v.puzzle, blur: !!v.blur, tag: v.tag || null,
    once: !!v.once, scheduled: !!v.scheduled,
    edited: !!v.edited,
    callType: v.callType || null, callDur: +v.callDur || 0, callMissed: !!v.callMissed,
    mediaType: v.mediaType || null, mime: v.mime || null, p2p: v.p2p || null, onceOpened: v.onceOpened || null, onceMax: +v.onceMax || 1, onceViews: +v.onceViews || 0,
    encParts: v.encParts ? toArr(v.encParts) : null, ekey: v.ekey || null, ekeyEnc: v.ekeyEnc || null,
    fx: typeof v.fx === 'string' ? v.fx : null, vmirror: !!v.vmirror,
    stickerUrl: strOrNull(v.stickerUrl), pollOpts: v.pollOpts ? toArr(v.pollOpts) : null, lat: typeof v.lat === 'number' ? v.lat : null, lng: typeof v.lng === 'number' ? v.lng : null,
    videoUrl: strOrNull(v.videoUrl), vdur: +v.vdur || 0, storyRef: v.storyRef || null, transcript: v.transcript || null, expireAt: +v.expireAt || 0,
    enc: v.enc || null, locked: !!v.enc && DEC[v.enc.ct] === undefined
  };
}

async function initMessages(){
  renderChatRow();
  let root = null, path = null, cached = null;
  try { cached = JSON.parse(lsGet('dh_msgpath', 'null')); } catch(e){}
  const detect = async () => {
  try {
    const snap = await R('').once('value');
    root = snap.val() || {};
    path = detectPath(root);
  } catch(e) {
    console.warn('Kök okunamadı, aday düğümler deneniyor', e);
    root = {};
    for (const n of CANDIDATES) {
      try { const s = await R(n).limitToLast(30).once('value'); if (isContainer(s.val())) { path = n; root[n] = s.val(); break; } } catch(err){}
    }
  }
  return true;
  };
  const ok = cached && cached.path !== undefined ? false : await detect();
  if (!ok && cached) { path = cached.path; Object.assign(SCHEMA, cached.schema || {}); }
  else {
    if (path === null) path = 'messages';
    const container = path === '' ? Object.fromEntries(Object.entries(root).filter(([k]) => !RESERVED.includes(k))) : (path.split('/').reduce((o, k) => (o && o[k]), root) || {});
    detectSchema(container);
    lsSet('dh_msgpath', JSON.stringify({ path, schema:SCHEMA }));
  }
  console.log('[Dumanla] Mesaj düğümü:', ROOM + (path ? '/' + path : ''), SCHEMA);
  MSG_REF = R(path);
  const Q = MSG_REF.limitToLast(PAGE_N);
  Q.on('child_added', s => onMsg(s));
  Q.on('child_changed', s => onMsg(s));
  Q.on('child_removed', s => { MSG_REF.child(s.key).once('value').then(x => { if (x.val() === null) onMsgRemoved(s.key); }).catch(() => {}); });
  MSG_READY_RES(); flushOutbox();
  setTimeout(() => { if (!MSG_LOADED && S.connected !== true) { MSG_LOADED = true; BULK = true; sortMsgs(); renderChatRow(); if (CHAT_OPEN) renderChat(true); restoreMediaOut(); } }, 5000);
  Q.once('value').then(qs => {
    let qn = 0; qs.forEach(() => { qn++; }); if (qn < PAGE_N) { FULL = true; setTimeout(afterFull, 1500); }
    else if (lsGet('dh_fullday', '') !== ymd(new Date(now()))) setTimeout(() => ensureHistory(true), 20000);
    const wasBulk = BULK; BULK = false;
    MSG_LOADED = true; sortMsgs(); if (wasBulk && CHAT_OPEN) renderChat(true); else if (!wasBulk) restoreMediaOut();
    markDelivered(MSGS.reduce((mx, m) => m.sender === PARTNER && m.type !== 'system' && m.ts > mx ? m.ts : mx, 0)); renderChatRow(); renderPinBar(); processScheduled(); renderE2EBar(); cleanupExpired(); renderOnThisDay(); renderRecapCard(); checkMilestones(); setTimeout(checkBadges, 3000);
    if (CHAT_OPEN) { renderChat(true); markRead(); }
  }).catch(e => { console.error(e); toast('Mesajlar okunamadı: ' + e.message, 5000); });
}
function onMsgRemoved(key){
  if (!MSG_MAP.has(key)) return;
  MSG_MAP.delete(key);
  const i = MSGS.findIndex(x => x.key === key); if (i < 0) return;
  MSGS.splice(i, 1);
  if (CHAT_OPEN && GROUP_OF.has(key)) { renderChat(false); renderChatRow(); return; }
  if (CHAT_OPEN) {
    const el = $('#msgList').querySelector(`.mrow[data-key="${CSS.escape(key)}"]`); if (el) el.remove();
    if (MSGS[i]) rerenderRow(MSGS[i].key);
    updateSeen();
  }
  renderChatRow();
}
function sortMsgs(){ MSGS.sort((a, b) => (a.ts - b.ts) || (a._i - b._i)); }
function onMsg(s){
  if (RESERVED.includes(s.key)) return;
  const v = s.val(); if (!isMsgObj(v)) return;
  const m = normMsg(s.key, v);
  if (m.locked) queueDecrypt(m);
  if (MSG_MAP.has(s.key)) {
    const i = MSGS.findIndex(x => x.key === s.key);
    m._i = MSG_MAP.get(s.key)._i; MSG_MAP.set(s.key, m);
    if (i >= 0) MSGS[i] = m;
    if (MSG_LOADED) { if (CHAT_OPEN) rerenderRow(s.key); renderChatRow(); }
    return;
  }
  m._i = insertIdx++; MSG_MAP.set(s.key, m);
  if (m.sender === PARTNER && m.type !== 'system' && MSG_LOADED) markDelivered(m.ts);
  if (!MSG_LOADED || BULK) { MSGS.push(m); if (BULK) bulkRender(); return; }
  const last = MSGS[MSGS.length - 1];
  MSGS.push(m);
  maybeFx(m);
  if (!last || m.ts >= last.ts) { if (CHAT_OPEN) appendMsg(m); }
  else { sortMsgs(); if (CHAT_OPEN) renderChat(false); }
  if (CHAT_OPEN && now() - m.ts < 20000) wordFx(m);
  renderChatRow();
  if (m.sender !== ME) {
    if (now() - m.ts < 60000 && m.type !== 'system') playMsgSound();
    if (CHAT_OPEN && !document.hidden) markRead();
    else if (!CHAT_OPEN && now() - m.ts < 60000) { toast(`${nameOf(m.sender)}: ${previewText(m).slice(0, 60)}`); vibrate(40); }
    if (document.hidden && now() - m.ts < 60000) notify(nameOf(m.sender), m.ghost || m.blur ? 'Sana gizli bir mesaj gönderdi 👀' : previewText(m), 'msg');
  }
}
const isCld = u => typeof u === 'string' && /res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\//.test(u);
function cldThumb(u, w){ if (!isCld(u) || /\/upload\/[a-z]_[^/]*\//.test(u) || /\.gif($|\?)/i.test(u)) return u; return u.replace('/upload/', `/upload/w_${w},c_limit,f_auto,q_auto/`); }
function cldPoster(u, w){ if (!isCld(u)) return ''; return u.replace('/video/upload/', `/video/upload/so_0,w_${w || 480},c_limit,f_jpg,q_auto/`).replace(/\.(mp4|webm|mov|m4v|3gp|mkv)(\?.*)?$/i, '.jpg'); }
// iPhone, Android'in WebM/Opus kaydını her zaman çalamayabilir: o durumda Cloudinary'den MP3 olarak al
const IS_APPLE = /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent) && 'ontouchend' in document;
function playableAudio(u){ if (!IS_APPLE || !isCld(u) || !/\.(webm|ogg|opus)(\?.*)?$/i.test(u)) return u; return u.replace('/upload/', '/upload/f_mp3/').replace(/\.(webm|ogg|opus)(\?.*)?$/i, '.mp3'); }
function previewText(m){
  if (m.callType) return (m.callMissed ? 'Cevapsız ' : '') + (m.callType === 'video' ? (m.callMissed ? 'görüntülü arama' : '📹 Görüntülü arama') : (m.callMissed ? 'sesli arama' : '📞 Sesli arama'));
  if (m.ghost) return '👻 Hayalet mesaj';
  if (m.puzzle) return '🧩 Yapboz mesaj';
  if (m.blur) return m.tag === '10sn' ? '⚡ 10 saniye kartı' : '👁️‍🗨️ Bulanık kart';
  if (m.type === 'system') return m.text;
  if (m.type === 'poll') return '📊 Anket: ' + m.text;
  if (m.type === 'loc') return '📍 Konum';
  if (m.type === 'vnote') return '⭕ Video mesaj';
  if (m.type === 'video' && m.videoUrl) return '🎬 Video' + (m.text ? ' · ' + m.text : '');
  if (m.storyRef && m.text) return '📸 Hikâyeye yanıt: ' + m.text;
  if (m.once) return m.mediaType === 'video' ? '🎬 Tek seferlik video' : '📸 Tek seferlik fotoğraf';
  if (m.stickerUrl) return '🌟 Çıkartma';
  if (m.img) return '📷 Fotoğraf' + (m.text ? ' · ' + m.text : '');
  if (m.gif) return '🎞️ GIF';
  if (m.audio) return '🎤 Sesli mesaj';
  return m.text || '';
}

let REPLY = null;
async function sendMsg(fields, opt = {}){
  if (!MSG_REF) { toast('Bağlantı bekleniyor — mesaj sıraya alındı'); await MSG_READY; }
  let text = fields.text || '';
  const who = opt.as || ME;
  const senderVal = SCHEMA.senderVal[who] || who;
  const o = Object.assign({ type:'text' }, fields, { sender:senderVal, timestamp:TS });
  delete o.text;
  if (REPLY && !opt.noReply) { o.replyTo = Object.assign({}, REPLY); clearReply(); }
  const vm = vanishMs(); if (vm && o.type !== 'system') o.expireAt = now() + vm;
  if (e2eOn() && text && o.type !== 'system') {
    if (!e2eReady()) { toast('🔒 Şifreleme açık — önce sohbet parolasını gir'); openE2ESheet(); return; }
    o.enc = await e2eEnc(text); text = '';
    if (o.replyTo) o.replyTo.text = '🔒';
  }
  o.text = text;
  if (SCHEMA.text !== 'text') o[SCHEMA.text] = text;
  if (SCHEMA.sender !== 'sender') o[SCHEMA.sender] = senderVal;
  if (SCHEMA.time !== 'timestamp') o[SCHEMA.time] = TS;
  Object.keys(o).forEach(k => (o[k] === undefined || o[k] === null) && delete o[k]);
  const plain = fields.text || '';
  if (S.connected === false && o.type !== 'system') toast('📴 İnternet yok — bağlantı gelince gönderilecek', 2500);
  return writeMsg(MSG_REF.push().key, o, { f:fields, plain, who, enc:!!o.enc });
}
let lastReadSet = 0;
function markRead(){
  if (Date.now() - lastReadSet < 800) { setTimeout(markRead, 900); return; }
  lastReadSet = Date.now();
  R('reads/' + ME).set(TS);
}

/* =========================================================
   5. HUB ÇİZİMİ
   ========================================================= */
function renderHubAll(){ renderTabbar(); renderWeather(); renderTopActions(); renderTogetherGrid(); renderNotes(); renderChatRow(); renderVoiceUI(); renderSpecial(); renderPlant(); renderDist(); renderMood(); if (typeof renderHubV9 === 'function') renderHubV9(); }

function renderNotes(){
  const el = $('#notesBar'); if (!el || !ME) return;
  const item = u => {
    const n = S.notes[u] || {}; const isMe = u === ME; const on = u === PARTNER && S.presence.online;
    const bubble = n.note ? `<div class="note-bubble">${esc(n.note)}</div>` : (isMe ? '<div class="note-bubble empty">Not bırak…</div>' : '<div class="note-bubble ph">.</div>');
    return `<div class="note-item" data-u="${u}">${bubble}<div class="ring ${activeStories(u).length ? (u !== ME && storyUnseen(u) ? '' : 'seen') : 'plain'}" data-ring="1">${avatar(u, 'lg')}${on ? '<i class="dot"></i>' : ''}${isMe ? '<i class="plus-badge">+</i>' : ''}</div><div class="note-name">${isMe ? 'Notun' : esc(nameOf(u))}${((S.sleep || {})[u] || {}).on ? ' 😴' : ''}</div>${n.song ? `<div class="song-tag ${n.preview ? 'has-pv' : ''}" data-mus="note-${u}">${n.art ? `<img src="${esc(n.art)}" alt="">` : '🎵'}<span class="mp">${n.preview ? '▶' : ''}</span><span class="st-t">${esc(n.song)}</span></div>` : ''}</div>`;
  };
  el.innerHTML = item(ME) + item(PARTNER);
}
$('#notesBar').addEventListener('click', e => {
  const it = e.target.closest('.note-item'); if (!it) return;
  const u = it.dataset.u;
  const sg = e.target.closest('.song-tag'); if (sg) { const n = S.notes[u] || {}; if (n.preview) musToggle('note-' + u, n.preview); else toast('🎵 ' + n.song, 2500); return; }
  if (e.target.closest('.plus-badge')) { openStoryAdd(); return; }
  if (e.target.closest('[data-ring]') && activeStories(u).length) { openStoryViewer(u); return; }
  if (u === ME) { if (e.target.closest('.note-bubble')) openNoteSheet(); else openStoryAdd(); }
  else { const n = S.notes[PARTNER] || {}; if (n.note || n.song) toast(`${nameOf(PARTNER)}: ${n.note || ''}${n.song ? '  🎵 ' + n.song : ''}`, 3500); }
});
/* ---- müzik arama (Apple Music kataloğu, ücretsiz, anahtarsız) ---- */
function itunesSearch(q){
  return new Promise((res, rej) => {
    const cb = '__itc' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), sc = document.createElement('script');
    const done = () => { try { delete window[cb]; } catch(e) { window[cb] = undefined; } sc.remove(); clearTimeout(t); };
    const t = setTimeout(() => { done(); rej(new Error('zaman aşımı')); }, 8000);
    window[cb] = d => { done(); res(((d && d.results) || []).filter(r => r.trackName)); };
    sc.onerror = () => { done(); rej(new Error('bağlantı yok')); };
    sc.src = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=15&country=tr&callback=${cb}`;
    document.head.appendChild(sc);
  });
}
const MUS = { audio:new Audio(), key:null };
MUS.audio.addEventListener('ended', () => { MUS.key = null; musSync(); });
function musToggle(key, url){
  if (!url) return;
  if (MUS.key === key && !MUS.audio.paused) { MUS.audio.pause(); MUS.key = null; }
  else { MUS.audio.src = url; MUS.audio.currentTime = 0; MUS.audio.play().catch(() => toast('Önizleme çalınamadı')); MUS.key = key; if (VP && VP.audio && !VP.audio.paused) VP.audio.pause(); }
  musSync();
}
function musSync(){ $$('[data-mus]').forEach(b => { const on = MUS.key === b.dataset.mus && !MUS.audio.paused; b.classList.toggle('playing', on); const i = b.querySelector('.mp'); if (i) i.textContent = on ? '❚❚' : '▶'; }); }
function openNoteSheet(){
  const n = S.notes[ME] || {};
  let pick = n.preview || n.art ? { song:n.song, art:n.art || null, preview:n.preview || null, link:n.link || null } : null;
  openSheet(`<h3>Notun & Müziğin</h3><div class="stack">
    <input id="nNote" maxlength="60" placeholder="Aklından ne geçiyor?" value="${esc(n.note || '')}">
    <div id="nPick"></div>
    <input id="nSong" maxlength="60" placeholder="🎵 Şarkı ara (ör. Sezen Aksu, Duman…)" value="${pick ? '' : esc(n.song || '')}" autocomplete="off">
    <div id="nRes" class="mus-res"></div>
    <button class="btn full" id="nSave">Paylaş</button>
    ${n.note || n.song ? '<button class="btn danger full" id="nDel">Notu Kaldır</button>' : ''}</div>`, b => {
    const inp = $('#nSong', b), out = $('#nRes', b); let t = null, list = [];
    const drawPick = () => { $('#nPick', b).innerHTML = pick ? `<div class="mus-item sel">${pick.art ? `<img src="${esc(pick.art)}" alt="">` : '<span class="mus-ph">🎵</span>'}<div><b>${esc(pick.song)}</b><small>Seçilen şarkı${pick.preview ? ' · 30 sn önizleme' : ''}</small></div>${pick.preview ? `<button class="mus-pl" data-mus="pick"><span class="mp">▶</span></button>` : ''}<button class="bk-x" id="nUnpick">✕</button></div>` : ''; const x = $('#nUnpick', b); if (x) x.onclick = () => { pick = null; drawPick(); inp.focus(); }; musSync(); };
    drawPick();
    inp.oninput = () => { clearTimeout(t); const q = inp.value.trim(); if (q.length < 2) { out.innerHTML = ''; return; }
      t = setTimeout(async () => {
        out.innerHTML = '<div class="mut small center" style="padding:8px">Aranıyor…</div>';
        try { list = await itunesSearch(q); } catch(e) { out.innerHTML = '<div class="mut small center" style="padding:8px">Arama yapılamadı — şarkı adını elle yazıp paylaşabilirsin.</div>'; return; }
        if (inp.value.trim() !== q) return;
        out.innerHTML = list.length ? list.map((r, i) => `<div class="mus-item" data-i="${i}"><img src="${esc(r.artworkUrl100 || r.artworkUrl60 || '')}" alt=""><div><b>${esc(r.trackName)}</b><small>${esc(r.artistName || '')}</small></div>${r.previewUrl ? `<button class="mus-pl" data-mus="r${i}" data-url="${esc(r.previewUrl)}"><span class="mp">▶</span></button>` : ''}</div>`).join('') : '<div class="mut small center" style="padding:8px">Sonuç yok — yazdığın gibi paylaşılır.</div>';
        musSync();
      }, 350); };
    b.onclick = e => {
      const pl = e.target.closest('.mus-pl'); if (pl) { e.stopPropagation(); musToggle(pl.dataset.mus, pl.dataset.mus === 'pick' ? pick && pick.preview : pl.dataset.url); return; }
      const it = e.target.closest('.mus-item[data-i]'); if (it) { const r = list[+it.dataset.i]; pick = { song:`${r.trackName} – ${r.artistName}`.slice(0, 80), art:(r.artworkUrl100 || '').replace('100x100', '200x200') || null, preview:r.previewUrl || null, link:r.trackViewUrl || null }; inp.value = ''; out.innerHTML = ''; drawPick(); }
    };
    $('#nSave', b).onclick = () => {
      const typed = inp.value.trim(), o = { note:$('#nNote', b).value.trim(), ts:TS };
      if (pick) Object.assign(o, { song:pick.song, art:pick.art, preview:pick.preview, link:pick.link }); else o.song = typed;
      Object.keys(o).forEach(k => (o[k] === null || o[k] === undefined) && delete o[k]);
      R('notes/' + ME).set(o); MUS.audio.pause(); MUS.key = null;
      closeSheet(); toast('Notun güncellendi ✨');
    };
    const d = $('#nDel', b); if (d) d.onclick = () => { R('notes/' + ME).remove(); closeSheet(); };
    return () => { MUS.audio.pause(); MUS.key = null; };
  });
}

function renderChatRow(){
  const el = $('#chatRow'); if (!el || !ME) return;
  const p = S.presence || {};
  const av = `<div class="cr-av">${avatar(PARTNER, 'md')}${p.online ? '<i class="dot"></i>' : ''}</div>`;
  if (!MSG_LOADED) {
    el.innerHTML = av + `<div class="cr-mid"><div class="cr-name">${esc(nameOf(PARTNER))} <span class="city">· ${USERS[PARTNER].city}</span></div><div class="cr-prev">Sohbet geçmişi yükleniyor…</div></div>`;
    return;
  }
  const last = MSGS[MSGS.length - 1];
  const rd = (S.reads || {})[ME] || 0;
  let unread = 0;
  for (let i = MSGS.length - 1; i >= 0; i--) { const m = MSGS[i]; if (m.ts <= rd) break; if (m.sender !== ME) unread++; }
  const dr = typeof draftText === 'function' ? draftText() : '';
  const prev = dr ? '✏️ Taslak: ' + dr : last ? (last.sender === ME ? 'Sen: ' : '') + previewText(last) : 'Henüz mesaj yok — ilk mesajı gönder';
  el.innerHTML = av + `<div class="cr-mid"><div class="cr-name">${esc(nameOf(PARTNER))}${streakBadge()} <span class="city">· ${USERS[PARTNER].city}</span></div>
    <div class="cr-prev ${unread ? 'unread' : ''}">${partnerTyping() ? '<span class="typing-txt">yazıyor…</span>' : (last && last.sender === ME && !dr && last.type !== 'system' ? tickHTML(last) + ' ' : '') + esc(prev)}</div>
    <div class="cr-sub">${p.online ? '<span class="on">● Çevrimiçi</span>' : esc(fmtSeen(p.lastSeen))}</div></div>
    <div class="cr-right"><div class="cr-time">${last ? fmtShort(last.ts) : ''}</div>
    <div class="cr-count ${unread ? 'new' : ''}">${unread ? (unread > 99 ? '99+' : unread) + ' yeni mesaj' : MSGS.length + ' mesaj'}</div></div>`;
}
$('#chatRow').addEventListener('click', openChat);

/* ---- Güneş & Ay pusulası ---- */
function locOf(u){ const lv = typeof liveOf === 'function' ? liveOf(u) : null; if (lv) return { lat:lv.lat, lng:lv.lng, ts:lv.ts, live:true }; const l = (S.locs || {})[u]; return (l && typeof l.lat === 'number') ? l : { lat:USERS[u].lat, lng:USERS[u].lng, def:true }; }
function haversine(a, b){
  const R = 6371, r = x => x * Math.PI / 180;
  const dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
  const h = Math.sin(dLa/2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo/2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
let celebrated = false;
function renderDist(){
  const el = $('#distCard'); if (!el || !ME) return;
  const a = locOf('arda'), y = locOf('yagmur');
  const km = haversine(a, y);
  const kmTxt = km < 1 ? Math.round(km * 1000) + ' m' : (km < 10 ? km.toFixed(1) : Math.round(km)) + ' km';
  const together = km < 1;
  if (together && !celebrated) { celebrated = true; confetti(); vibrate([100,50,100,50,300]); }
  if (!together) celebrated = false;
  const lbl = (u, l) => l.live ? '🚗 Yolda · canlı' : l.def ? USERS[u].city : '📍 ' + fmtShort(l.ts);
  let cd = '';
  const md = S.meet && S.meet.date;
  if (md) {
    const t = new Date(md + 'T00:00:00'); const today = new Date(); today.setHours(0,0,0,0);
    const days = Math.round((t - today) / 864e5);
    const dl = t.toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric', weekday:'long' });
    if (days > 0) cd = `<div class="cd-num">${days}</div><div class="cd-txt"><b>Kavuşmaya Kalan Gün</b><small>${dl}</small></div>`;
    else if (days === 0) cd = `<div class="cd-num">💞</div><div class="cd-txt"><b>Bugün kavuşuyorsunuz!</b><small>${dl}</small></div>`;
    else cd = `<div class="cd-num">🤍</div><div class="cd-txt"><b>Kavuştunuz</b><small>Yeni bir tarih belirleyin</small></div>`;
  } else cd = `<div class="cd-num">—</div><div class="cd-txt"><b>Kavuşmaya Kalan Gün</b><small>Henüz tarih belirlenmedi</small></div>`;
  el.innerHTML = `<div class="card-h"><span>🧭 Güneş & Ay Pusulası</span><small>kuş uçuşu</small></div>
    <div class="sky">
      <div class="orb sun"><div class="orb-ic">☀️</div><b>Arda</b><small>${esc(lbl('arda', a))}</small></div>
      <div class="path"><svg viewBox="0 0 200 70" preserveAspectRatio="none"><defs><linearGradient id="arcGrad" x1="0" x2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#86a8e7"/></linearGradient></defs><path class="arc" d="M2 58 Q100 -18 198 58"/></svg><div class="km">${kmTxt}</div></div>
      <div class="orb moon"><div class="orb-ic">🌙</div><b>Yağmur</b><small>${esc(lbl('yagmur', y))}</small></div>
    </div>
    ${together ? '<div class="together">💞 Yan Yanasınız! 💞</div>' : ''}
    <div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn sec sm" data-act="geo">📍 Konumumu Güncelle</button>${liveHTML()}</div>
    <div class="divider"></div>
    <div class="cd">${cd}<button class="btn ghost sm" data-act="date">📅 Tarih</button></div>
    <input type="date" id="meetInput" class="hidden" style="margin-top:10px" value="${md || ''}">`;
}
$('#distCard').addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'geo') {
    if (!navigator.geolocation) { toast('Konum bu cihazda desteklenmiyor'); return; }
    toast('📍 Konum alınıyor…', 6000);
    navigator.geolocation.getCurrentPosition(
      p => { R('locations/' + ME).set({ lat:Math.round(p.coords.latitude * 1e3) / 1e3, lng:Math.round(p.coords.longitude * 1e3) / 1e3, ts:TS }); toast('Konumun güncellendi'); },
      () => toast('Konum alınamadı — izin verdiğinden emin ol'),
      { enableHighAccuracy:true, timeout:15000, maximumAge:60000 });
  }
  if (a.dataset.act === 'date') {
    const inp = $('#meetInput'); inp.classList.remove('hidden');
    inp.onchange = () => { if (inp.value) { R('meet').set({ date:inp.value, by:ME, ts:TS }); toast('Kavuşma tarihi ayarlandı 💞'); } };
    try { inp.showPicker ? inp.showPicker() : inp.focus(); } catch(err) { inp.focus(); }
  }
});

/* ---- Mod & odak & turnuva ---- */
const MOODS = [ {k:'sakin',e:'😌',n:'Sakin'}, {k:'ozledim',e:'🥺',n:'Özledim'}, {k:'ders',e:'📚',n:'Dersteyim'}, {k:'yuksek',e:'❤️‍🔥',n:'Yükseldim'} ];
const FOCUS_MS = 45 * 60 * 1000;
function renderMood(){
  const el = $('#moodCard'); if (!el || !ME) return;
  const my = (S.mood[ME] || {}).k, pm = MOODS.find(m => m.k === (S.mood[PARTNER] || {}).k);
  const run = (S.focus[ME] || {}).endsAt > now();
  const dz = S.decisions || {};
  const dec = [dz.izle ? `🍿 ${esc(dz.izle.winner)}` : '', dz.ye ? `🍔 ${esc(dz.ye.winner)}` : ''].filter(Boolean).join(' · ');
  el.innerHTML = `<div class="card-h"><span>💭 Anlık Mod</span></div>
    <div class="chips">${MOODS.map(m => `<button class="chip ${my === m.k ? 'on' : ''}" data-mood="${m.k}">${m.e} ${m.n}</button>`).join('')}</div>
    <div class="partner-line">${avatar(PARTNER, 'xs')}<span>${esc(nameOf(PARTNER))}: ${pm ? pm.e + ' ' + pm.n : '<span class="mut">henüz mod seçmedi</span>'}${((S.sleep || {})[PARTNER] || {}).on ? ' · 😴 uyuyor' : ''}</span></div>
    <div class="row2" style="margin-top:12px"><button class="btn sec" data-act="think">💭 Seni Düşünüyorum</button><button class="btn sec" data-act="sleep">${((S.sleep || {})[ME] || {}).on ? '☀️ Uyandım' : '🌙 İyi Geceler'}</button></div>
    <div class="row2" style="margin-top:8px"><button class="btn sec" data-act="sos">🫂 Kötü hissediyorum</button><button class="btn sec hug-btn" data-act="hug"><span>🤗 Uzaktan sarıl</span><small>basılı tut</small></button></div>
    <div class="divider"></div>
    <div class="card-h"><span>⏱️ Ders / Odaklanma</span><small>${run ? Math.round(((S.focus[ME] || {}).dur || FOCUS_MS) / 60000) : focusMin()} dk</small></div>
    ${run ? '' : `<div class="chips fd-chips">${[15, 25, 45, 60, 90].map(m => `<button class="chip ${focusMin() === m ? 'on' : ''}" data-fd="${m}">${m} dk</button>`).join('')}<button class="chip ${[15, 25, 45, 60, 90].includes(focusMin()) ? '' : 'on'}" data-fd="x">✏️ ${[15, 25, 45, 60, 90].includes(focusMin()) ? 'Kendin yaz' : focusMin() + ' dk'}</button></div>`}
    <div class="focus"><div class="focus-ring" id="focusRing"><span id="focusMine">45:00</span></div>
      <div class="focus-side"><button class="btn sm ${run ? 'danger' : ''}" data-act="focus">${run ? '⏹ Durdur' : `▶ ${focusMin()} dk Başlat`}</button><div class="mut small" id="focusPartner"></div></div></div>
    <div class="divider"></div>
    <div class="card-h"><span>🏆 Kararsızlık Turnuvası</span></div>
    <div class="row2"><button class="btn sec" data-act="t-izle">🍿 Ne İzlesek?</button><button class="btn sec" data-act="t-ye">🍔 Ne Yesek?</button></div>
    ${dec ? `<div class="mut small" style="margin-top:10px">Son kararlar: ${dec}</div>` : ''}`;
  updateFocusUI();
}
let focusWasRunning = false;
function updateFocusUI(){
  const mine = $('#focusMine'); if (!mine || !ME) return;
  const end = (S.focus[ME] || {}).endsAt || 0;
  const left = end - now();
  if (left > 0) {
    focusWasRunning = true;
    mine.textContent = pad(Math.floor(left / 60000)) + ':' + pad(Math.floor(left / 1000) % 60);
    $('#focusRing').style.setProperty('--p', (100 * left / ((S.focus[ME] || {}).dur || FOCUS_MS)).toFixed(2));
  } else {
    if (focusWasRunning && end) { focusWasRunning = false; vibrate([200,100,200,100,400]); toast('🎉 Odak süresi bitti! Mola zamanı'); R('focus/' + ME).remove(); }
    mine.textContent = pad(focusMin()) + ':00'; $('#focusRing').style.setProperty('--p', 0);
  }
  const pe = (S.focus[PARTNER] || {}).endsAt || 0, pl = pe - now();
  const fp = $('#focusPartner');
  if (fp) fp.textContent = pl > 0 ? `📚 ${nameOf(PARTNER)} odakta · ${pad(Math.floor(pl / 60000))}:${pad(Math.floor(pl / 1000) % 60)} kaldı` : `${nameOf(PARTNER)} şu an odakta değil`;
}
$('#moodCard').addEventListener('click', e => {
  const m = e.target.closest('[data-mood]');
  if (m) { const cur = (S.mood[ME] || {}).k; if (cur === m.dataset.mood) R('mood/' + ME).remove(); else { R('mood/' + ME).set({ k:m.dataset.mood, ts:TS }); R('moodLog/' + ME + '/' + ymd(new Date(now()))).set(m.dataset.mood); } vibrate(15); return; }
  const fd = e.target.closest('[data-fd]'); if (fd) { focusDurPick(fd.dataset.fd); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'focus') {
    const run = (S.focus[ME] || {}).endsAt > now();
    if (run) R('focus/' + ME).remove(); else { const d = focusMin() * 60000; R('focus/' + ME).set({ endsAt:now() + d, dur:d }); toast(`📚 ${focusMin()} dakikalık odak başladı, kolay gelsin!`); }
  }
  if (a.dataset.act === 't-izle') openTournament('izle');
  if (a.dataset.act === 'think') sendSignal('think');
  if (a.dataset.act === 'sleep') toggleSleep();
  if (a.dataset.act === 't-ye') openTournament('ye');
});

const T_DEFAULTS = {
  izle: ['Romantik komedi','Korku filmi','Anime','Belgesel','Bilim kurgu','Türk dizisi','Animasyon','Gerilim'],
  ye:   ['Pizza','Sushi','Lahmacun','Burger','Mantı','Döner','Makarna','Tatlı krizi 🍫']
};
function openTournament(kind){
  const title = kind === 'izle' ? '🍿 Ne İzlesek?' : '🍔 Ne Yesek?';
  openSheet(`<h3>${title}</h3><div class="stack"><div class="mut small center">Her satıra bir seçenek yaz (en az 2).</div>
    <textarea id="tOpts" rows="8">${T_DEFAULTS[kind].join('\n')}</textarea><button class="btn full" id="tStart">Turnuvayı Başlat</button></div>`, b => {
    $('#tStart', b).onclick = () => {
      let opts = $('#tOpts', b).value.split('\n').map(s => s.trim()).filter(Boolean);
      opts = [...new Set(opts)];
      if (opts.length < 2) { toast('En az 2 seçenek gir'); return; }
      opts.sort(() => Math.random() - 0.5);
      let round = opts, next = [], i = 0, rn = 1;
      const show = () => {
        if (i >= round.length) { round = next; next = []; i = 0; rn++; }
        if (round.length === 1 && next.length === 0) {
          const w = round[0];
          b.innerHTML = `<div class="sheet-grip"></div><h3>🏆 Kazanan</h3><div class="res-card"><p style="font-size:24px">${esc(w)}</p></div><button class="btn full" style="margin-top:14px" id="tDone">Harika!</button>`;
          R('decisions/' + kind).set({ winner:w, by:ME, ts:TS }); confetti(['🏆','✨','🎉'], 20);
          $('#tDone', b).onclick = closeSheet; return;
        }
        if (i === round.length - 1) { next.push(round[i]); i++; show(); return; }
        const x = round[i], y = round[i + 1];
        b.innerHTML = `<div class="sheet-grip"></div><h3>${title} · Tur ${rn}</h3><div class="vs"><button data-w="0">${esc(x)}</button><div class="or">VS</div><button data-w="1">${esc(y)}</button></div>`;
        $$('[data-w]', b).forEach(btn => btn.onclick = () => { next.push(btn.dataset.w === '0' ? x : y); i += 2; vibrate(10); show(); });
      };
      show();
    };
  });
}

$('#gamesGrid').addEventListener('click', e => {
  const t = e.target.closest('[data-game]'); if (!t) return;
  ({ chess:openChess, sos:openSOS, word:openWord, draw:openDraw, tod:openTOD, quiz:openQuiz, c4:openC4, bs:openBS, tavla:openTavla, isim:openIsim, kelime:openKelime, hang:openHang, mem:openMemory, tkm:openTKM, hangimiz:() => openPairGame('hangimiz'), bumu:() => openPairGame('bumu'), pisti:openPisti, mangala:openMangala, sudoku:openSudoku, sayi:openNumGuess, relquiz:openRelQuiz, flappy:() => openArcade('flappy'), snake:() => openArcade('snake'), g2048:() => openArcade('g2048'), board:openLeaderboard })[t.dataset.game]();
});
$('#secretBtn').addEventListener('click', openPin);

/* =========================================================
   6. SOHBET EKRANI
   ========================================================= */
const PAGE = 150;
let renderFrom = 0;
const PZ_OPEN = {}, BLUR_OPEN = {}, GHOST_REVEAL = {};

function openChat(){
  cleanupPage(); closeSheet();
  CHAT_OPEN = true; currentBack = goHub;
  showView('chat'); applyTheme(); renderChatHeader(); renderE2EBar(); renderPinBar(); renderChat(true);
  if (MSG_LOADED) markRead();
  loadDraft();
}
$('#chatBack').onclick = goHub;
$('#heartBtn').onclick = () => sendSignal('heart');
$('.chat-top .who').onclick = () => openChatInfo();
$('#chatAv').onclick = () => openChatInfo();
$('#callAudioBtn').onclick = () => startCall('audio');
$('#callVideoBtn').onclick = () => startCall('video');

function renderChatHeader(){
  if (!ME) return;
  const p = S.presence || {};
  $('#chatAv').innerHTML = avatar(PARTNER, 'md') + (p.online ? '<i class="dot"></i>' : '');
  $('#chatName').innerHTML = esc(nameOf(PARTNER)) + streakBadge();
  const extra = (typeof e2eOn === 'function' && e2eOn() ? ' · 🔒' : '') + (typeof vanishMs === 'function' && vanishMs() ? ' · ⏳' + VANISH[vanishKey()][0] : '');
  $('#chatSub').innerHTML = partnerTyping() ? '<span class="typing-txt">yazıyor…</span>' : esc((typeof partnerSleeping === 'function' && partnerSleeping() ? '😴 Uyuyor' : (p.online ? 'Çevrimiçi' : fmtSeen(p.lastSeen))) + extra);
}
function renderChat(toBottom){
  const list = $('#msgList');
  if (!MSG_LOADED) { list.innerHTML = '<div class="loading">Sohbet geçmişi yükleniyor…</div>'; return; }
  if (toBottom) renderFrom = Math.max(0, MSGS.length - PAGE);
  renderFrom = Math.min(renderFrom, Math.max(0, MSGS.length - 1));
  const distBottom = list.scrollHeight - list.scrollTop;
  let html = renderFrom > 0
    ? `<div class="load-more">↑ Daha eski ${renderFrom} mesaj — yüklemek için yukarı kaydır</div>`
    : !FULL ? '<div class="load-more">↑ Daha eski mesajlar için yukarı kaydır</div>'
    : `<div class="chat-begin">${avatar(PARTNER, 'xl')}<b>${esc(nameOf(PARTNER))}</b><span class="mut small">Lilyum 🌸</span></div>`;
  if (!MSGS.length) html += '<div class="chat-empty">İlk mesajı sen gönder ✨</div>';
  computeGroups(renderFrom);
  for (let i = renderFrom; i < MSGS.length; i++) { if (MSGS[i]._inGroup) continue; html += rowHTML(MSGS[i], MSGS[i - 1], i === renderFrom); }
  html += '<div id="seenTag" class="seen"></div><div id="typingSlot"></div>';
  list.innerHTML = html;
  updateSeen(); renderTyping(true);
  list.scrollTop = toBottom ? list.scrollHeight : list.scrollHeight - distBottom;
}
$('#msgList').addEventListener('scroll', () => {
  const list = $('#msgList');
  if (list.scrollTop < 80 && renderFrom > 0 && MSG_LOADED) { renderFrom = Math.max(0, renderFrom - PAGE); renderChat(false); }
  else if (list.scrollTop < 80 && renderFrom === 0 && MSG_LOADED && !FULL && !FULL_P) ensureHistory();
});
function appendMsg(m){
  const list = $('#msgList'); const seen = $('#seenTag');
  if (!seen) { renderChat(true); return; }
  const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 160;
  const emp = $('.chat-empty', list); if (emp) emp.remove();
  if (isGroupable(m)) { let k = MSGS.length - 1, n = 1; while (k > 0 && groupLink(MSGS[k - 1], MSGS[k])) { k--; n++; } if (n >= 4) { renderChat(false); if (nearBottom || m.sender === ME) list.scrollTop = list.scrollHeight; return; } }
  seen.insertAdjacentHTML('beforebegin', rowHTML(m, MSGS[MSGS.length - 2], false));
  updateSeen();
  if (nearBottom || m.sender === ME) list.scrollTop = list.scrollHeight;
}
function rerenderRow(key){
  if (!CHAT_OPEN) return;
  if (GROUP_OF.has(key)) key = GROUP_OF.get(key);
  const el = $('#msgList').querySelector(`.mrow[data-key="${CSS.escape(key)}"]`); if (!el) return;
  const i = MSGS.findIndex(x => x.key === key); if (i < 0) return;
  el.outerHTML = rowHTML(MSGS[i], MSGS[i - 1], i === renderFrom);
}
// Durum yalnızca en son mesaj benimse görünür (Instagram gibi): ✓ gönderildi · gri ✓✓ iletildi · "… önce görüldü"
function agoShort(ts){ const d = Math.max(0, now() - ts), m = Math.floor(d / 60000); if (m < 1) return 'Şimdi'; if (m < 60) return m + 'd önce'; const h = Math.floor(m / 60); if (h < 24) return h + 'sa önce'; const g = Math.floor(h / 24); if (g < 7) return g + 'g önce'; return Math.floor(g / 7) + 'h önce'; }
function updateSeen(){
  const el = $('#seenTag'); if (!el) return;
  let last = null; for (let i = MSGS.length - 1; i >= 0; i--) { if (MSGS[i].type !== 'system') { last = MSGS[i]; break; } }
  if (!last || last.sender !== ME) { el.innerHTML = ''; return; }
  const m = last._gl || last, st = tickState(m);
  if (st === 'read') { const rd = (S.reads || {})[PARTNER] || 0; el.innerHTML = `<span class="seen-t">${agoShort(rd)} görüldü</span>`; }
  else el.innerHTML = tickHTML(m);
}
setInterval(() => { if (CHAT_OPEN) updateSeen(); }, 60000);
const EMOJI_RE = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|‍|️|⃣|[#*0-9](?=️?⃣)|\s)+$/u;
function emojiCount(t){
  t = (t || '').trim();
  if (!t || t.length > 60 || !EMOJI_RE.test(t)) return 0;
  try { return [...new Intl.Segmenter('tr', { granularity:'grapheme' }).segment(t)].filter(x => x.segment.trim()).length; } catch(e) { return 3; }
}
/* ---- sesli mesaj oynatıcı ---- */
const VP = { audio:new Audio(), key:null };
VP.audio.preload = 'metadata';
function waveBars(key, n = 30){
  let h = 2166136261; for (const ch of String(key)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const out = [];
  for (let i = 0; i < n; i++) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const r = (h >>> 8) / 16777216; const env = Math.sin(Math.PI * (i + .5) / n); out.push(Math.round(18 + (r * .55 + env * .45) * 82)); }
  return out;
}
function vpDuration(m){ const d = VP.audio.duration; return (VP.key === m.key && isFinite(d) && d > 0) ? d : (m.audioDur || 0); }
function voiceHTML(m){
  const cur = VP.key === m.key, playing = cur && !VP.audio.paused;
  const dur = vpDuration(m), pos = cur ? VP.audio.currentTime : 0, pct = dur ? pos / dur : 0;
  const bars = waveBars(m.key), on = Math.round(pct * bars.length);
  return `<div class="bubble voice" data-voice="1"><button class="vplay" data-vp="1" aria-label="Oynat">${playing ? '❚❚' : '▶'}</button><div class="vwave" data-seek="1">${bars.map((v, i) => `<i class="${i < on ? 'on' : ''}" style="height:${v}%"></i>`).join('')}</div><span class="vdur">${cur && pos > 0 ? fmtDur(pos) : dur ? fmtDur(dur) : '🎤'}</span><button class="vrate" data-vr="1">${VP.rate || 1}×</button></div>`;
}
function vpRow(){ return VP.key ? $('#msgList').querySelector(`.mrow[data-key="${CSS.escape(VP.key)}"] .bubble.voice`) : null; }
function vpUpdate(){
  const el = vpRow(), m = MSG_MAP.get(VP.key); if (!el || !m) return;
  const dur = vpDuration(m), pos = VP.audio.currentTime, bars = $$('.vwave i', el), on = dur ? Math.round(pos / dur * bars.length) : 0;
  bars.forEach((b, i) => b.classList.toggle('on', i < on));
  $('.vplay', el).textContent = VP.audio.paused ? '▶' : '❚❚';
  $('.vdur', el).textContent = pos > 0 && !VP.audio.ended ? fmtDur(pos) : dur ? fmtDur(dur) : '🎤';
}
['timeupdate','play','pause','loadedmetadata','durationchange'].forEach(ev => VP.audio.addEventListener(ev, vpUpdate));
VP.audio.addEventListener('ended', () => {
  const k = VP.key; VP.audio.currentTime = 0; vpUpdate();
  const i = MSGS.findIndex(x => x.key === k), nx = MSGS[i + 1];
  if (nx && nx.audio && nx.sender === MSG_MAP.get(k)?.sender) toggleVoice(nx.key);
});
function toggleVoice(key){
  const m = MSG_MAP.get(key); if (!m || !m.audio) return;
  const a = VP.audio;
  if (VP.key === key) { if (a.paused) a.play().catch(() => toast('Ses oynatılamadı')); else a.pause(); return; }
  const prev = VP.key; a.pause(); VP.key = key; if (prev) rerenderRow(prev); markListened(m);
  a.src = playableAudio(m.audio); a.play().catch(() => toast('Ses oynatılamadı'));
}
function seekVoice(key, frac){
  if (VP.key !== key) { toggleVoice(key); return; }
  const d = vpDuration(MSG_MAP.get(key)); if (d) { VP.audio.currentTime = Math.max(0, Math.min(d - 0.05, frac * d)); vpUpdate(); }
}

function rowHTML(m, prev, first){
  const mine = m.sender === ME;
  const sep = (!prev || first || dayKey(prev.ts) !== dayKey(m.ts)) ? `<div class="day-sep">${fmtDay(m.ts)}</div>` : '';
  if (m.type === 'system') return `<div class="mrow sys" data-key="${esc(m.key)}">${sep}<div class="sys-msg">${esc(m.text)}</div></div>`;
  const grouped = !sep && prev && prev.sender === m.sender && (m.ts - prev.ts < 120000);
  const rx = S.reactions[m.key] || {}; const rv = Object.values(rx);
  const vx = Object.entries((S.vrx || {})[m.key] || {}).filter(([, v]) => v && v.url);
  const rxHTML = (rv.length ? `<div class="rx" data-rx="1">${[...new Set(rv)].map(esc).join('')}${rv.length > 1 ? '<b>' + rv.length + '</b>' : ''}</div>` : '') + (vx.length ? `<div class="vrx">${vx.map(([u, v]) => `<button class="vrx-b" data-vrx="${esc(v.url)}" data-mus="vrx-${esc(m.key)}-${u}" aria-label="${esc(nameOf(u))} sesli tepki">${avatar(u, 'xs')}<span class="mp">▶</span></button>`).join('')}</div>` : '');
  const reply = m.replyTo ? `<div class="reply-quote" data-to="${esc(m.replyTo.key)}"><b>${m.replyTo.sender === ME ? 'Sen' : esc(nameOf(m.replyTo.sender))}</b>${esc(MSG_MAP.has(m.replyTo.key) ? previewText(MSG_MAP.get(m.replyTo.key)).slice(0, 80) : (m.replyTo.text || ''))}</div>` : '';
  const av = mine ? '' : `<div class="mav">${grouped ? '' : avatar(USERS[m.sender] ? m.sender : PARTNER, 'xs')}</div>`;
  return `<div class="mrow ${mine ? 'me' : 'them'} ${grouped ? 'grp' : ''}" data-key="${esc(m.key)}">${sep}<div class="msg">${av}<div class="bw">${reply}${storyRefHTML(m)}${bodyHTML(m, mine)}${rxHTML}</div></div><div class="mtime">${fmtTime((m._gl || m).ts)}${m._group ? ' · ' + m._group.length + ' fotoğraf' : ''}${m.scheduled ? ' · ⏰' : ''}${m.expireAt ? ' · ⏳' : ''}${m.enc ? ' · 🔒' : ''}${m.edited ? ' · düzenlendi' : ''}${(S.pins || {})[m.key] ? ' · 📌' : ''}${isStarred(m.key) ? ' · ⭐' : ''}${mine && m.audio && Object.keys((S.listened || {})[m.key] || {}).length ? ' · <span class="listened">🎧 dinlendi</span>' : ''}${mine ? tickHTML(m._gl || m) : ''}</div></div>`;
}
function bodyHTML(m, mine){
  if (m._group) return groupHTML(m._group);
  const t = m.text ? esc(m.text).replace(/\n/g, '<br>') : '';
  if (m.type === 'poll' && m.pollOpts) return pollHTML(m);
  if (m.type === 'loc' && typeof m.lat === 'number') return locHTML(m);
  if (m.type === 'vnote' && m.videoUrl) return vnoteHTML(m);
  if (m.type === 'video' && m.videoUrl && !m.once) return `<div class="vmsg" data-vid="1"><img src="${esc(cldPoster(m.videoUrl, 640))}" alt="" loading="lazy"><span class="vm-play">▶</span><span class="vm-dur">${m.vdur ? fmtDur(m.vdur) : '🎬'}</span></div>${m.text ? `<div class="bubble">${esc(m.text).replace(/\n/g, '<br>')}</div>` : ''}`;
  if (m.callType) {
    const v = m.callType === 'video';
    const label = m.callMissed ? `Cevapsız ${v ? 'görüntülü' : 'sesli'} arama` : `${v ? 'Görüntülü' : 'Sesli'} arama`;
    return `<div class="bubble special callb ${m.callMissed ? 'missed' : ''}" data-call="${v ? 'video' : 'audio'}"><span class="ci">${v ? '📹' : '📞'}</span><div><b>${label}</b><small>${m.callDur ? fmtDur(m.callDur) : 'Geri aramak için dokun'}</small></div></div>`;
  }
  if (m.ghost) return ghostHTML(m, mine);
  if (m.puzzle) {
    const words = (m.text || '').split(/\s+/).filter(Boolean); const op = PZ_OPEN[m.key] || {};
    return `<div class="bubble special"><div class="sp-h">🧩 Yapboz Mesaj${mine ? '' : ' · parçalara dokun'}</div><div>${words.map((w, i) => `<span class="pz ${mine || op[i] ? 'open' : ''}" data-i="${i}">${esc(w)}</span>`).join(' ')}</div></div>`;
  }
  if (m.blur) {
    const open = mine || BLUR_OPEN[m.key];
    return `<div class="bubble special blurc ${open ? 'open' : ''}" data-blur="1"><div class="sp-h">${m.tag === '10sn' ? '⚡ 10 Saniye Kuralı' : '👁️‍🗨️ Bulanık Kart'}${open ? '' : ' · görmek için dokun'}</div><div class="blur-txt">${t}</div></div>`;
  }
  if (m.once) return onceHTML(m, mine);
  if (m.stickerUrl) return `<img class="sticker" src="${esc(m.stickerUrl)}" alt="çıkartma" loading="lazy">`;
  let media = '';
  if (m.img) media += `<img class="m-img" src="${esc(cldThumb(m.img, 720))}" data-full="${esc(m.img)}" loading="lazy" alt="Fotoğraf">`;
  if (m.gif) media += `<img class="m-img" src="${esc(m.gif)}" loading="lazy" alt="GIF">`;
  if (m.audio) media += voiceHTML(m) + (m.transcript ? `<div class="vtx ${TX_OPEN[m.key] ? 'open' : ''}" data-tx="1">${TX_OPEN[m.key] ? esc(m.transcript) : 'Aa · yazıya dökülmüş hâlini gör'}</div>` : '');
  if (media) return `<div class="media-wrap">${media}${t ? `<div class="bubble">${t}</div>` : ''}</div>`;
  const ec = emojiCount(m.text);
  if (ec) return `<div class="emoji-msg e${Math.min(ec, 4)}">${esc(m.text.trim())}</div>`;
  const lu = m.text && !m.enc ? (String(m.text).match(/https?:\/\/[^\s<>"']+/i) || [])[0] : null;
  if (lu) { const u = lu.replace(/[.,!?;:)\]]+$/, ''); return `<div class="lp-wrap"><a class="lp" data-lp="${esc(u)}" href="${esc(u)}" target="_blank" rel="noopener noreferrer"></a><div class="bubble">${linkifyHTML(t)}</div></div>`; }
  return `<div class="bubble">${t || '<span class="mut">…</span>'}</div>`;
}
// Mesajdaki bağlantıları tıklanabilir yap (metin önceden kaçışlanmış olmalı)
function linkifyHTML(t){ return t.replace(/https?:\/\/[^\s<>"']+/gi, x => { const tail = (x.match(/[.,!?;:)\]]+$/) || [''])[0], u = tail ? x.slice(0, -tail.length) : x; return `<a class="mlink" href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>${tail}`; }); }
function ghostHTML(m, mine){
  const seen = S.ghostSeen[m.key] || {};
  if (mine) return `<div class="bubble special ghost"><div class="sp-h">👻 Hayalet Mesaj</div><div class="mut small">${seen[PARTNER] ? 'Görüldü ve kayboldu' : 'Gönderildi · görülünce kaybolacak'}</div></div>`;
  const until = GHOST_REVEAL[m.key];
  if (until && now() < until) return `<div class="bubble special ghost live"><div class="sp-h">👻 ${Math.ceil((until - now()) / 1000)} sn içinde kaybolacak</div><div>${esc(m.text).replace(/\n/g, '<br>')}</div></div>`;
  if (seen[ME]) return `<div class="bubble special ghost gone"><div class="mut small">👻 Mesaj kayboldu</div></div>`;
  return `<div class="bubble special ghost tap" data-ghost="1"><div class="sp-h">👻 Hayalet Mesaj</div><div class="mut small">Görmek için dokun · ${m.ghostSecs} sn</div></div>`;
}
function revealGhost(m){
  if ((S.ghostSeen[m.key] || {})[ME] || GHOST_REVEAL[m.key]) return;
  GHOST_REVEAL[m.key] = now() + m.ghostSecs * 1000;
  R(`ghostSeen/${m.key}/${ME}`).set(TS);
  rerenderRow(m.key); vibrate(20);
}
function scrollToMsg(key){
  const el = $('#msgList').querySelector(`.mrow[data-key="${CSS.escape(key)}"]`);
  if (!el) { toast('Mesaj daha yukarıda'); return; }
  el.scrollIntoView({ behavior:'smooth', block:'center' });
  el.animate([{ opacity:.3 }, { opacity:1 }], { duration:700 });
}
function toggleReact(key, e){
  const r = R(`reactions/${key}/${ME}`);
  if ((S.reactions[key] || {})[ME] === e) r.remove(); else { r.set(e); reactionPop(key, e); }
  vibrate(15);
}

/* ---- dokunma / uzun basma ---- */
let lastTap = {}, lpTimer = null, lpFired = false, lpStart = null;
const msgList = $('#msgList');
msgList.addEventListener('click', e => {
  if (lpFired) { lpFired = false; return; }
  const row = e.target.closest('.mrow'); if (!row) return;
  const key = row.dataset.key, m = MSG_MAP.get(key); if (!m) return;
  const img = e.target.closest('.m-img');
  if (img) { const ph = chatPhotos(), k = img.dataset.k || key, ix = ph.findIndex(p => p.key === k); if (ix >= 0) openGallery(ph, ix); else openGallery([{ src:img.dataset.full || img.src, sender:m.sender, ts:m.ts }], 0); return; }
  if (e.target.closest('[data-vid]') && m.videoUrl) { openVideo(m.videoUrl); return; }
  const pz = e.target.closest('.pz');
  if (pz && !pz.classList.contains('open')) { (PZ_OPEN[key] = PZ_OPEN[key] || {})[pz.dataset.i] = 1; pz.classList.add('open'); vibrate(12); return; }
  if (e.target.closest('[data-blur]') && m.sender !== ME) { BLUR_OPEN[key] = !BLUR_OPEN[key]; rerenderRow(key); return; }
  if (e.target.closest('[data-ghost]')) { revealGhost(m); return; }
  const rq = e.target.closest('.reply-quote'); if (rq) { jumpToMsg(rq.dataset.to); return; }
  if (e.target.closest('[data-vr]')) { cycleRate(); return; }
  const pv = e.target.closest('[data-vote]'); if (pv) { const cur = ((S.polls || {})[key] || {})[ME]; R(`polls/${key}/${ME}`).set(cur === +pv.dataset.vote ? null : +pv.dataset.vote); vibrate(10); return; }
  if (e.target.closest('[data-tx]')) { TX_OPEN[key] = !TX_OPEN[key]; rerenderRow(key); return; }
  const vn = e.target.closest('[data-vn]');
  if (vn) { const v = $('video', vn); if (v.paused || v.muted) { $$('#msgList .vnote video').forEach(x => { if (x !== v) { x.pause(); x.muted = true; x.closest('.vnote').classList.remove('playing'); } }); v.muted = false; v.loop = false; if (v.ended) v.currentTime = 0; v.play().catch(() => {}); vn.classList.add('playing'); v.onended = () => { vn.classList.remove('playing'); v.currentTime = 0; }; } else { v.pause(); vn.classList.remove('playing'); } return; }
  if (e.target.closest('[data-once]')) { openOnce(m); return; }
  if (e.target.closest('[data-vp]')) { toggleVoice(key); return; }
  const sk = e.target.closest('[data-seek]'); if (sk) { const r = sk.getBoundingClientRect(); seekVoice(key, (e.clientX - r.left) / r.width); return; }
  if (e.target.closest('[data-rx]')) { openReactors(key); return; }
  const cb = e.target.closest('[data-call]'); if (cb) { startCall(cb.dataset.call); return; }
  if (!e.target.closest('.bw')) return;
  const t = Date.now();
  if (lastTap.key === key && t - lastTap.t < 320) { toggleReact(key, '❤️'); lastTap = {}; }
  else lastTap = { key, t };
});
let swipe = null;
msgList.addEventListener('pointerdown', e => {
  const bw = e.target.closest('.bw'); if (!bw) return;
  const row = bw.closest('.mrow'), key = row.dataset.key;
  lpStart = { x:e.clientX, y:e.clientY }; lpFired = false;
  swipe = { row, key, msg:$('.msg', row), dx:0, armed:false };
  clearTimeout(lpTimer);
  lpTimer = setTimeout(() => { lpFired = true; swipe = null; openMsgActions(key); }, 480);
});
msgList.addEventListener('pointermove', e => {
  if (!lpStart) return;
  const dx = e.clientX - lpStart.x, dy = e.clientY - lpStart.y;
  if (Math.hypot(dx, dy) > 10) clearTimeout(lpTimer);
  if (!swipe) return;
  if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx)) { resetSwipe(); return; }
  if (dx > 8) {
    swipe.dx = Math.min(dx, 90);
    swipe.msg.style.transform = `translateX(${swipe.dx}px)`;
    swipe.row.classList.add('swiping');
    if (swipe.dx > 60 && !swipe.armed) { swipe.armed = true; vibrate(12); }
  }
});
function resetSwipe(){
  if (!swipe) return;
  const sw = swipe; swipe = null;
  sw.msg.style.transition = 'transform .2s'; sw.msg.style.transform = '';
  setTimeout(() => { sw.msg.style.transition = ''; sw.row.classList.remove('swiping'); }, 220);
  if (sw.armed) { lpFired = true; const m = MSG_MAP.get(sw.key); if (m) startReply(m); setTimeout(() => { lpFired = false; }, 50); }
}
['pointerup','pointercancel','pointerleave'].forEach(ev => msgList.addEventListener(ev, () => { clearTimeout(lpTimer); lpStart = null; resetSwipe(); }));
msgList.addEventListener('contextmenu', e => { if (e.target.closest('.bw')) e.preventDefault(); });
$('#lightbox').addEventListener('click', e => { if (e.target.tagName === 'VIDEO') return; if (LB.active && (e.target.closest('.lb-nav,.lb-dl') || e.target.tagName === 'IMG')) return; closeLightbox(); });
$('#lightbox').addEventListener('contextmenu', e => { if ($('#lightbox').classList.contains('once')) e.preventDefault(); });

function openMsgActions(key){
  const m = MSG_MAP.get(key); if (!m) return;
  vibrate(20);
  const mineR = (S.reactions[key] || {})[ME];
  const canCopy = m.text && !m.ghost && !(m.blur && m.sender !== ME && !BLUR_OPEN[key]);
  const mine = m.sender === ME;
  const canEdit = mine && m.text && !m.ghost && !m.puzzle && !m.callType && !m.img && !m.gif && !m.audio;
  openSheet(`<div class="rx-pick">${quickRx().map(e => `<button data-e="${e}" class="${mineR === e ? 'on' : ''}">${e}</button>`).join('')}<button data-e="plus" class="plus" aria-label="Başka emoji">＋</button></div>
    <div class="mut small center" style="margin:-2px 0 6px">${fmtDay(m.ts)} · ${fmtTime(m.ts)}</div>
    <button class="sheet-item" data-a="reply">↩️ Yanıtla</button>
    ${canCopy ? '<button class="sheet-item" data-a="copy">📋 Kopyala</button>' : ''}
    ${canEdit ? '<button class="sheet-item" data-a="edit">✏️ Düzenle</button>' : ''}
    <button class="sheet-item" data-a="star">⭐ ${isStarred(key) ? 'Yıldızı Kaldır' : 'Yıldızla'}</button>
    <button class="sheet-item" data-a="pin">📌 ${(S.pins || {})[key] ? 'Sabitlemeyi Kaldır' : 'Sabitle'}</button>
    <button class="sheet-item" data-a="remind">⏰ Bana sonra hatırlat</button>
    ${m.audio ? '<button class="sheet-item" data-a="vbox">📦 Ses kutusuna ekle</button>' : ''}
    <button class="sheet-item" data-a="vrx">🎙️ Sesli tepki (3 sn)</button>
    ${(m.img || m.audio || m.videoUrl || m.stickerUrl) && !m.once ? '<button class="sheet-item" data-a="dl">⬇️ Kaydet (asıl kalite)</button>' : ''}
    ${mine ? `<button class="sheet-item danger-txt" data-a="del">🗑️ ${m._group ? 'Tüm fotoğrafları (' + m._group.length + ') herkesten sil' : 'Herkesten Sil'}</button>` : ''}`, b => {
    b.onclick = e => {
      const em = e.target.closest('[data-e]'); if (em) { if (em.dataset.e === 'plus') { openEmojiPicker(key); return; } rememberRx(em.dataset.e); toggleReact(key, em.dataset.e); closeSheet(); return; }
      const a0 = e.target.closest('[data-a]'); if (a0 && a0.dataset.a === 'remind') { openRemindSheet(m); return; } if (a0 && a0.dataset.a === 'vbox') { addToVoiceBox(m); return; }
      if (a0 && a0.dataset.a === 'vrx') { closeSheet(); recordVoiceReaction(key); return; }
      if (a0 && a0.dataset.a === 'dl') { closeSheet(); saveMedia(m.img || m.videoUrl || m.audio || m.stickerUrl, 'lilyum-' + ymd(new Date(m.ts))); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      const act = a.dataset.a;
      if (act === 'del') {
        if (!a.dataset.armed) { a.dataset.armed = '1'; a.textContent = '🗑️ Emin misin? Silmek için tekrar dokun'; return; }
        if (m._group) { m._group.forEach(x => { if (x.key.startsWith('local_')) cancelMedia(x.key); else { MSG_REF.child(x.key).remove(); R('reactions/' + x.key).remove(); } }); closeSheet(); toast(m._group.length + ' fotoğraf silindi'); return; }
        if (key.startsWith('local_')) { cancelMedia(key); closeSheet(); return; }
        if (PENDING.has(key)) outboxDel(key);
        MSG_REF.child(key).remove().then(() => R('reactions/' + key).remove()).catch(err => toast('Silinemedi: ' + err.message));
        closeSheet(); toast('Mesaj silindi'); return;
      }
      if (act === 'edit') { openEditSheet(m); return; }
      if (act === 'pin') togglePin(m);
      if (act === 'star') toggleStar(m);
      if (act === 'reply') startReply(m);
      if (act === 'copy' && navigator.clipboard) navigator.clipboard.writeText(m.text).then(() => toast('Kopyalandı'));
      closeSheet();
    };
  });
}
function openEditSheet(m){
  openSheet(`<h3>✏️ Mesajı Düzenle</h3><div class="stack"><textarea id="eTxt" rows="4">${esc(m.text)}</textarea><button class="btn full" id="eSave">Kaydet</button></div>`, b => {
    const ta = $('#eTxt', b); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    $('#eSave', b).onclick = async () => {
      const t = ta.value.trim(); if (!t) { toast('Boş bırakılamaz'); return; }
      if (t === m.text) { closeSheet(); return; }
      const u = { text:t, edited:true, editedAt:TS };
      if (m.enc || e2eOn()) { if (!e2eReady()) { openE2ESheet(); return; } u.enc = await e2eEnc(t); u.text = ''; }
      if (SCHEMA.text !== 'text') u[SCHEMA.text] = u.text;
      MSG_REF.child(m.key).update(u).catch(err => toast('Düzenlenemedi: ' + err.message));
      closeSheet();
    };
  });
}
function openReactors(key){
  const rx = S.reactions[key] || {};
  const rows = Object.entries(rx).map(([u, e]) => `<button class="sheet-item rx-row" data-u="${esc(u)}">${avatar(u, 'sm')}<span>${u === ME ? 'Sen' : esc(nameOf(u))}${u === ME ? '<small class="mut"> · kaldırmak için dokun</small>' : ''}</span><b>${esc(e)}</b></button>`).join('');
  openSheet(`<h3>Tepkiler</h3>${rows || '<div class="mut center">Tepki yok</div>'}`, b => {
    b.onclick = e => { const r = e.target.closest('[data-u]'); if (r && r.dataset.u === ME) { R(`reactions/${key}/${ME}`).remove(); closeSheet(); } };
  });
}
function fmtDur(sec){ sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s2 = sec % 60; return (h ? h + ':' + pad(m) : m) + ':' + pad(s2); }
function startReply(m){
  REPLY = { key:m.key, text:previewText(m).slice(0, 80), sender:m.sender };
  const bar = $('#replyBar');
  bar.innerHTML = `<div>↩️ <b>${m.sender === ME ? 'Kendine' : esc(DAT[m.sender] || nameOf(m.sender))}</b> yanıt: <span class="mut">${esc(REPLY.text)}</span></div><button class="icon-btn" id="replyX" style="width:30px;height:30px;font-size:16px">✕</button>`;
  bar.classList.remove('hidden');
  $('#replyX').onclick = clearReply;
  $('#msgInput').focus();
}
function clearReply(){ REPLY = null; $('#replyBar').classList.add('hidden'); }

/* ---- mesaj yazma ---- */
const input = $('#msgInput'), sendBtn = $('#sendBtn');
const isTouch = matchMedia('(pointer:coarse)').matches;
function syncComposer(){
  input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  const has = input.value.trim().length > 0;
  if (has) sendBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M21 4L3 11l7 3 3 7z"/><path d="M10 14l11-10"/></svg>'; else sendBtn.textContent = '🎤';
  sendBtn.setAttribute('aria-label', has ? 'Gönder' : 'Sesli mesaj');
  const cb = input.closest('.cbox'); if (cb) cb.classList.toggle('has-text', has);
}
// Yazma çubuğundaki kısayollar (kamera, galeri, GIF): "+" menüsündeki aynı araçları çalıştırır
$$('.cbox [data-q]').forEach(b => b.addEventListener('click', () => { if (b.classList.contains('qcam') && input.value.trim()) { openBubbleMenu(); return; } const t = $(`#drawer [data-tool="${b.dataset.q}"]`); if (t) t.click(); }));
input.addEventListener('input', () => { syncComposer(); setTyping(!!input.value.trim()); saveDraft(); });
let typingT = null, typingLastSet = 0;
function setTyping(on){
  if (!ME) return;
  const r = R('typing/' + ME);
  clearTimeout(typingT);
  if (on) {
    if (Date.now() - typingLastSet > 2500) { typingLastSet = Date.now(); r.set(TS); r.onDisconnect().remove(); }
    typingT = setTimeout(() => setTyping(false), 4000);
  } else if (typingLastSet) { typingLastSet = 0; r.remove(); }
}
const partnerTyping = () => !!S.typing && now() - S.typing < 7000;
let typingShown = false;
function renderTyping(force){
  const on = partnerTyping();
  if (on === typingShown && !force) return;
  typingShown = on;
  renderChatHeader(); renderChatRow();
  const slot = $('#typingSlot'); if (!slot) return;
  const list = $('#msgList'), near = list.scrollHeight - list.scrollTop - list.clientHeight < 160;
  slot.innerHTML = on ? `<div class="mrow them"><div class="msg"><div class="mav">${avatar(PARTNER, 'xs')}</div><div class="bubble typing"><i></i><i></i><i></i></div></div></div>` : '';
  if (on && near) list.scrollTop = list.scrollHeight;
}
input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !isTouch) { e.preventDefault(); sendText(); } });
input.addEventListener('focus', () => { $('#drawer').classList.remove('open'); $('#plusBtn').classList.remove('open'); });
function sendText(){
  const t = input.value.trim(); if (!t) return;
  if (e2eOn() && !e2eReady()) { openE2ESheet(); return; }
  sendMsg({ type:'text', text:t });
  input.value = ''; syncComposer(); setTyping(false); saveDraft();
  keepKeyboard();
}
// Gönder'e basınca odak yazı kutusundan çıkmasın → klavye kapanmaz
let KB_OPEN = false;
input.addEventListener('focus', () => { KB_OPEN = true; });
input.addEventListener('blur', () => { setTimeout(() => { KB_OPEN = document.activeElement === input; }, 0); });
sendBtn.addEventListener('mousedown', e => { if (document.activeElement === input) e.preventDefault(); });
function keepKeyboard(){ if (KB_OPEN || isTouch) { try { input.focus({ preventScroll:true }); } catch(e) { input.focus(); } } }
// Klavye açılınca düzen küçülsün, son mesajlar görünür kalsın (Android + iPhone)
if (window.visualViewport) {
  const vv = window.visualViewport;
  const fitVV = () => {
    document.documentElement.style.setProperty('--app-h', Math.round(vv.height) + 'px');
    if (vv.offsetTop) window.scrollTo(0, 0);
    const l = $('#msgList');
    if (CHAT_OPEN && l && l.scrollHeight - l.scrollTop - l.clientHeight < 220) l.scrollTop = l.scrollHeight;
  };
  vv.addEventListener('resize', fitVV); vv.addEventListener('scroll', fitVV); fitVV();
}
sendBtn.addEventListener('click', () => { if (sendLpFired) { sendLpFired = false; return; } if (input.value.trim()) sendText(); else startRec(); });
$('#plusBtn').addEventListener('click', () => {
  const d = $('#drawer'); const open = !d.classList.contains('open');
  d.classList.toggle('open', open); $('#plusBtn').classList.toggle('open', open);
  if (open) input.blur();
});
$('#drawer').addEventListener('click', e => {
  const t = e.target.closest('[data-tool]'); if (!t) return;
  $('#drawer').classList.remove('open'); $('#plusBtn').classList.remove('open');
  const k = t.dataset.tool;
  if (k === 'gif') openGifSheet();
  if (k === 'camera') openCamera(c => openEditor(c, sendEditedPhoto, { sendLabels:EDIT_SEND }), { photo:true, onVideo:sendVideoFile });
  if (k === 'collage') openCollage();
  if (k === 'photo') { PENDING_ONCE = false; $('#fileInput').accept = 'image/*,video/*'; $('#fileInput').multiple = true; $('#fileInput').click(); }
  if (k === 'once') openSheet(`<h3>Tek seferlik</h3><p class="mut small">Fotoğraf ya da video sohbette kalmaz; açma hakkı bitince silinir.</p><button class="sheet-item" data-om="1">① 1 kez açılabilir</button><button class="sheet-item" data-om="2">② 2 kez açılabilir (bir kez daha bakabilir)</button>`, b => { b.onclick = e => { const x = e.target.closest('[data-om]'); if (!x) return; ONCE_MAX = +x.dataset.om; closeSheet(); PENDING_ONCE = true; $('#fileInput').accept = 'image/*,video/*'; $('#fileInput').multiple = false; $('#fileInput').click(); }; });
  if (k === 'schedule') openScheduleSheet();
  if (k === 'sticker') openStickerSheet();
  if (k === 'think') sendSignal('think');
  if (k === 'vnote') openVideoNote();
  if (k === 'poll') openPollSheet();
  if (k === 'loc') sendLocation();
  if (k === 'ghost') openComposeSheet('ghost');
  if (k === 'puzzle') openComposeSheet('puzzle');
  if (k === 'blur') openComposeSheet('blur');
  if (k === 'music') openNoteSheet();
  if (k === 'vibrate') sendSignal('vibrate');
});
function openComposeSheet(kind){
  const cfg = {
    ghost:  { t:'👻 Hayalet Mesaj', d:'Karşı taraf açtığında birkaç saniye görünür, sonra kaybolur.' },
    puzzle: { t:'🧩 Yapboz Mesaj',  d:'Her kelime bir yapboz parçasına dönüşür; dokundukça açılır.' },
    blur:   { t:'👁️‍🗨️ Bulanık Kart',  d:'Üzerine dokunulana kadar bulanık kalır.' }
  }[kind];
  openSheet(`<h3>${cfg.t}</h3><div class="stack"><div class="mut small center">${cfg.d}</div>
    <textarea id="cTxt" rows="4" placeholder="Mesajını yaz…"></textarea>
    ${kind === 'ghost' ? '<div class="seg" id="gSecs"><button data-s="5">5 sn</button><button data-s="10" class="on">10 sn</button><button data-s="30">30 sn</button></div>' : ''}
    <button class="btn full" id="cSend">Gönder</button></div>`, b => {
    let secs = 10;
    const seg = $('#gSecs', b);
    if (seg) seg.onclick = e => { const x = e.target.closest('[data-s]'); if (!x) return; secs = +x.dataset.s; $$('button', seg).forEach(y => y.classList.toggle('on', y === x)); };
    $('#cTxt', b).focus();
    $('#cSend', b).onclick = () => {
      const txt = $('#cTxt', b).value.trim(); if (!txt) { toast('Önce bir şey yaz'); return; }
      const f = { type:kind, text:txt }; f[kind] = true; if (kind === 'ghost') f.ghostSecs = secs;
      sendMsg(f); closeSheet();
    };
  });
}

/* ---- Cloudinary ---- */
/* ---- Yükleme: ilerleme çubuğu, iptal, boyut sınırları ---- */
// Cloudinary ücretsiz planı: görsel ~10 MB, video ~100 MB, ham dosya ~10 MB (aşılırsa sunucu açık hata verir)
const UP_LIMIT = { image:10 * 1024 * 1024, video:100 * 1024 * 1024, raw:10 * 1024 * 1024 };
const UPLOADS = new Map();
function renderUploadBar(){
  let bar = $('#upBar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'upBar'; bar.className = 'up-bar'; document.body.appendChild(bar);
    bar.onclick = e => { const x = e.target.closest('[data-upx]'); if (!x) return; const u = UPLOADS.get(x.dataset.upx); if (u && u.xhr) u.xhr.abort(); }; }
  const list = [...UPLOADS.entries()];
  bar.classList.toggle('show', list.length > 0);
  bar.innerHTML = list.map(([id, u]) => `<div class="up-it"><span>${u.icon}</span><div><small>${esc(u.label)} · %${u.p}</small><i><b style="width:${u.p}%"></b></i></div><button data-upx="${id}" aria-label="İptal">✕</button></div>`).join('');
}
function cloudUpload(file, rtype = 'auto', opt = {}){
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('Dosya yok'));
    const kind = rtype === 'raw' ? 'raw' : /^video\/|^audio\//.test(file.type || '') ? 'video' : rtype === 'video' ? 'video' : 'image';
    if (file.size > UP_LIMIT[kind]) return reject(new Error(`Dosya çok büyük (en fazla ${Math.round(UP_LIMIT[kind] / 1048576)} MB)`));
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', UPLOAD_PRESET);
    const xhr = new XMLHttpRequest(), id = rid(), big = file.size > 1.5e6 || opt.label;
    const icon = kind === 'video' ? (/^audio\//.test(file.type || '') ? '🎤' : '🎬') : kind === 'raw' ? '🔒' : '🖼️';
    if (big) { UPLOADS.set(id, { xhr, p:0, icon, label:opt.label || (kind === 'video' ? 'Video yükleniyor' : 'Yükleniyor') }); renderUploadBar(); }
    const finish = () => { if (UPLOADS.delete(id)) renderUploadBar(); };
    xhr.upload.onprogress = ev => { if (!ev.lengthComputable) return; const p = Math.min(99, Math.round(ev.loaded / ev.total * 100)); const u = UPLOADS.get(id); if (u) { u.p = p; renderUploadBar(); } if (opt.onProgress) opt.onProgress(p); };
    xhr.onload = () => { finish(); let j = {}; try { j = JSON.parse(xhr.responseText); } catch(e){} if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) resolve(j.secure_url); else reject(new Error((j.error && j.error.message) || 'Yükleme başarısız')); };
    xhr.onerror = () => { finish(); reject(new Error('network: bağlantı hatası')); };
    xhr.onabort = () => { finish(); const e = new Error('Yükleme iptal edildi'); e.cancelled = true; reject(e); };
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${rtype}/upload`); xhr.send(fd);
  });
}
// Tam kalite: fotoğrafı olduğu gibi gönder; yalnızca Cloudinary sınırını (~10 MB) aşarsa çözünürlüğü koruyarak sıkıştır
function shrinkImage(file){
  return new Promise(res => {
    if (!/^image\/(jpeg|png|webp|heic|heif)/.test(file.type) || file.size <= UP_LIMIT.image * 0.95) return res(file);
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = async () => {
      URL.revokeObjectURL(url);
      let sc = Math.min(1, 8192 / Math.max(img.width, img.height)), q = 0.93, out = file;
      for (let t = 0; t < 6; t++) {
        const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const b = await canvasBlob(c, 'image/jpeg', q); if (!b) break;
        out = new File([b], 'foto.jpg', { type:'image/jpeg' });
        if (b.size <= UP_LIMIT.image * 0.95) break;
        if (q > 0.86) q -= 0.03; else sc *= 0.88;
      }
      res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); res(file); };
    img.src = url;
  });
}
function videoMeta(file){
  return new Promise(res => { const v = document.createElement('video'), u = URL.createObjectURL(file); v.preload = 'metadata'; v.muted = true;
    const done = d => { URL.revokeObjectURL(u); res(d); }; v.onloadedmetadata = () => done({ dur:isFinite(v.duration) ? Math.round(v.duration) : 0, w:v.videoWidth, h:v.videoHeight }); v.onerror = () => done({ dur:0 }); v.src = u; setTimeout(() => done({ dur:0 }), 8000); });
}
async function sendVideoFile(f){
  if (f.size > UP_LIMIT.video) { toast(`🎬 Video ${Math.round(f.size / 1048576)} MB — ücretsiz planda en fazla 100 MB. Videoyu kısaltıp tekrar dene.`, 6000); return; }
  const meta = await videoMeta(f);
  try { const r = await sendMedia(f, 'video', 'videoUrl', { type:'video', mediaType:'video', vdur:meta.dur || 0, vw:meta.w || null, vh:meta.h || null, text:'' }); if (r === 'sent') toast('🎬 Video gönderildi'); }
  catch(err) { if (!err.cancelled) toast('Video gönderilemedi: ' + err.message, 5000); }
}
async function sendImageFile(f){
  try { const r = await sendMedia(await shrinkImage(f), 'image', 'imageUrl', { type:'image', text:'' }); if (r === 'sent') toast('Fotoğraf gönderildi'); }
  catch(err) { if (!err.cancelled) toast('Yükleme hatası: ' + err.message, 4000); }
}
$('#fileInput').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = ''; const once = PENDING_ONCE; PENDING_ONCE = false; if (!files.length) return;
  if (once) { sendOnce(files[0]); return; }
  // tek fotoğraf → düzenleyici (düzenleme yapılmazsa asıl dosya gider)
  if (files.length === 1 && /^image\/(jpeg|png|webp|heic|heif)/.test(files[0].type)) { openEditor(files[0], sendEditedPhoto, { sendLabels:EDIT_SEND }); return; }
  if (files.length > 1) toast(`⬆️ ${files.length} dosya gönderiliyor…`, 3000);
  for (const f of files.slice(0, 30)) {
    if (/^video\//.test(f.type)) { await sendVideoFile(f); continue; }
    if (f.type === 'image/gif') { try { const url = await cloudUpload(f, 'image'); await sendMsg({ type:'gif', gifUrl:url, text:'' }); } catch(err) { if (!err.cancelled) toast('GIF yüklenemedi: ' + err.message); } continue; }
    if (/^image\//.test(f.type)) { await sendImageFile(f); continue; }
    toast('Desteklenmeyen dosya: ' + (f.name || f.type));
  }
});

/* ---- Yüksek kaliteli kayıt ayarları ---- */
const recPref = k => lsGet('dh_rec_' + k, '0') === '1';
const audioCons = () => ({ echoCancellation:false, noiseSuppression:recPref('nr'), autoGainControl:false, channelCount:1, sampleRate:48000 });
function hqRecorder(stream, kind){
  const types = kind === 'video' ? ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'] : ['audio/webm;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm'];
  const mt = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
  const o = kind === 'video' ? { videoBitsPerSecond:3000000, audioBitsPerSecond:128000 } : { audioBitsPerSecond:128000 };
  try { return new MediaRecorder(stream, Object.assign(o, mt ? { mimeType:mt } : {})); } catch(e) { return new MediaRecorder(stream); }
}
function openRecSheet(){
  openSheet(`<h3>🎙️ Ses kaydı</h3><div class="stack">
    <label class="chk"><input type="checkbox" id="rcNr" ${recPref('nr') ? 'checked' : ''}> Gürültü azaltma (kalabalık ortam için; sesi biraz boğuklaştırır)</label>
    <label class="chk"><input type="checkbox" id="rcTx" ${recPref('tx') ? 'checked' : ''}> Sesli mesajı yazıya dök (bazı Android telefonlarda kayıt kalitesini düşürebilir)</label>
    <p class="mut small">Sesli mesajlar 48 kHz, 128 kbps ile, telefon görüşmesi filtreleri olmadan kaydedilir.</p></div>`, b => {
    $('#rcNr', b).onchange = e => lsSet('dh_rec_nr', e.target.checked ? '1' : '0');
    $('#rcTx', b).onchange = e => lsSet('dh_rec_tx', e.target.checked ? '1' : '0');
  });
}
/* ---- Sesli mesaj ---- */
let rec = null, recChunks = [], recStart = 0, recTimer = null;
async function startRec(){
  if (rec) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { toast('Ses kaydı bu tarayıcıda desteklenmiyor'); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio:audioCons() });
    rec = hqRecorder(stream, 'audio'); recChunks = [];
    rec.ondataavailable = ev => { if (ev.data && ev.data.size) recChunks.push(ev.data); };
    rec.start(500); recStart = Date.now(); if (recPref('tx')) sttStart();
    $('#recBar').classList.remove('hidden'); VOICE_FX = 'normal'; $('#vfxChips').classList.remove('hidden'); renderVfxChips();
    recTimer = setInterval(() => { const s = Math.floor((Date.now() - recStart) / 1000); $('#recTime').textContent = 'Kaydediliyor ' + Math.floor(s / 60) + ':' + pad(s % 60); if (s >= 180) stopRec(true); }, 250);
    vibrate(20);
  } catch(e) { toast('Mikrofon izni verilmedi'); }
}
function stopRec(send){
  if (!rec) return;
  const r = rec; rec = null; clearInterval(recTimer); $('#recBar').classList.add('hidden'); $('#vfxChips').classList.add('hidden'); const transcript = sttStop(), vfx = VOICE_FX;
  r.onstop = async () => {
    r.stream.getTracks().forEach(t => t.stop());
    if (!send) return;
    const type = r.mimeType || 'audio/webm';
    const dur = Math.max(1, Math.round((Date.now() - recStart) / 1000));
    const blob = new Blob(recChunks, { type });
    if (blob.size < 800) { toast('Kayıt çok kısa'); return; }
    toast('🎤 Ses yükleniyor…', 30000);
    let upB = blob, upD = dur, upT = type;
    if (vfx && vfx !== 'normal') { try { const fxr = await applyVoiceFx(blob, vfx); if (fxr) { upB = fxr.blob; upD = fxr.dur; upT = 'audio/wav'; } } catch(err) { console.warn(err); } }
    try { const r = await sendMedia(new File([upB], 'ses.' + (upT.includes('wav') ? 'wav' : upT.includes('mp4') ? 'm4a' : 'webm'), { type:upT }), 'auto', 'audioUrl', { type:'audio', audioDur:upD, text:'', transcript:transcript || null, vfx:vfx !== 'normal' ? vfx : null }); if (r === 'sent') toast('Sesli mesaj gönderildi'); }
    catch(e) { toast('Yükleme hatası: ' + e.message, 4000); }
  };
  try { r.stop(); } catch(e){}
}
$('#recCancel').onclick = () => stopRec(false);
$('#recSend').onclick = () => stopRec(true);

/* ---- GIF ---- */
const GIF_CATS = [['❤️ Aşk','love'],['🤗 Sarılma','hug'],['😘 Öpücük','kiss'],['😂 Komik','funny'],['🥺 Özledim','miss you'],['😴 İyi geceler','good night'],['🎉 Mutlu','happy dance'],['😢 Üzgün','sad']];
function openGifSheet(){
  openSheet(`<h3>🎞️ GIF Gönder</h3><div class="seg" id="gKind"><button data-k="gifs" class="on">GIF</button><button data-k="stickers">Çıkartma</button></div><input id="gQ" placeholder="GIF ara (ör. sarılma, komik kedi)…">
    <div class="gif-cats">${GIF_CATS.map(c => `<button class="chip" data-q="${esc(c[1])}">${c[0]}</button>`).join('')}</div>
    <div class="gif-grid" id="gGrid"><div class="mut small" style="grid-column:span 3;text-align:center;padding:30px 0">Yükleniyor…</div></div>
    <div class="mut small center" style="margin-top:6px;opacity:.7">Powered by GIPHY</div><div class="divider"></div><div class="mut small" style="margin-bottom:6px">veya GIF bağlantısı yapıştır:</div>
    <div class="row"><input id="gUrl" placeholder="https://…gif"><button class="btn sm" id="gUrlSend">Gönder</button></div>`, b => {
    let deb = null;
    const grid = $('#gGrid', b);
    let kind = 'gifs';
    const load = async q => {
      const key = (S.config || {}).giphyKey;
      if (!key) { grid.innerHTML = '<div class="mut small" style="grid-column:span 3;text-align:center;padding:20px 6px">GIF araması için GIPHY anahtarı gerekiyor: ⚙️ Ayarlar → 🔗 Bağlantılar. O zamana kadar aşağıya GIF bağlantısı yapıştırabilirsin.</div>'; return; }
      grid.innerHTML = '<div class="mut small" style="grid-column:span 3;text-align:center;padding:30px 0">Yükleniyor…</div>';
      try {
        const ep = q ? `search?q=${encodeURIComponent(q)}&lang=tr&` : 'trending?';
        const r = await fetch(`https://api.giphy.com/v1/${kind}/${ep}api_key=${encodeURIComponent(key)}&limit=30&rating=pg-13&bundle=messaging_non_clips`);
        const j = await r.json();
        if (!r.ok || !Array.isArray(j.data)) throw new Error((j.meta && j.meta.msg) || 'api');
        grid.innerHTML = j.data.map(x => { const im = x.images || {}; const prev = (im.fixed_width_small || im.fixed_width || im.preview_gif || {}).url; const full = (im.downsized_large || im.original || im.fixed_width || {}).url; return prev && full ? `<img src="${esc(prev)}" data-full="${esc(full)}" loading="lazy" alt="">` : ''; }).join('') || '<div class="mut small" style="grid-column:span 3;text-align:center;padding:30px 0">Sonuç yok</div>';
      } catch(e) {
        grid.innerHTML = `<div class="mut small" style="grid-column:span 3;text-align:center;padding:20px 6px">GIF araması şu an kullanılamıyor (${esc(e.message || 'hata')}). Aşağıya bir GIF bağlantısı yapıştırabilirsin.</div>`;
      }
    };
    const kseg = $('#gKind', b); if (kseg) kseg.onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; kind = x.dataset.k; $$('#gKind button', b).forEach(y => y.classList.toggle('on', y === x)); load($('#gQ', b).value.trim()); };
    load('');
    $('#gQ', b).addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => load(e.target.value.trim()), 450); });
    $('.gif-cats', b).onclick = e => { const c = e.target.closest('[data-q]'); if (c) { $('#gQ', b).value = ''; load(c.dataset.q); } };
    grid.onclick = e => { const im = e.target.closest('img'); if (!im) return; sendMsg({ type:'gif', gifUrl:im.dataset.full || im.src, text:'' }); closeSheet(); };
    $('#gUrlSend', b).onclick = () => { const u = $('#gUrl', b).value.trim(); if (!/^https?:\/\//.test(u)) { toast('Geçerli bir bağlantı gir'); return; } sendMsg({ type:'gif', gifUrl:u, text:'' }); closeSheet(); };
  });
}

/* =========================================================
   7. OYUNLAR
   ========================================================= */
/* ---------- SATRANÇ MOTORU ---------- */
// CHESS-START
const Chess = (() => {
  const KN = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  const KG = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const ORTH = [[1,0],[-1,0],[0,1],[0,-1]], DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const FILES = 'abcdefgh';
  const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  function init(){
    const b = []; const back = ['R','N','B','Q','K','B','N','R'];
    for (let r = 0; r < 8; r++) b.push(Array(8).fill(null));
    for (let c = 0; c < 8; c++) { b[0][c] = 'b' + back[c]; b[1][c] = 'bP'; b[6][c] = 'wP'; b[7][c] = 'w' + back[c]; }
    return { b, turn:'w', cs:{ wK:1, wQ:1, bK:1, bQ:1 }, ep:null, hm:0, fm:1 };
  }
  const clone = s => ({ b:s.b.map(r => r.slice()), turn:s.turn, cs:Object.assign({}, s.cs), ep:s.ep ? s.ep.slice() : null, hm:s.hm, fm:s.fm });
  function attacked(b, r, c, by){
    const d = by === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) { const pr = r + d, pc = c + dc; if (inB(pr, pc) && b[pr][pc] === by + 'P') return true; }
    for (const [dr, dc] of KN) { const nr = r + dr, nc = c + dc; if (inB(nr, nc) && b[nr][nc] === by + 'N') return true; }
    for (const [dr, dc] of KG) { const nr = r + dr, nc = c + dc; if (inB(nr, nc) && b[nr][nc] === by + 'K') return true; }
    for (const [dr, dc] of ORTH) { let nr = r + dr, nc = c + dc; while (inB(nr, nc)) { const p = b[nr][nc]; if (p) { if (p[0] === by && (p[1] === 'R' || p[1] === 'Q')) return true; break; } nr += dr; nc += dc; } }
    for (const [dr, dc] of DIAG) { let nr = r + dr, nc = c + dc; while (inB(nr, nc)) { const p = b[nr][nc]; if (p) { if (p[0] === by && (p[1] === 'B' || p[1] === 'Q')) return true; break; } nr += dr; nc += dc; } }
    return false;
  }
  function kingPos(b, t){ for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === t + 'K') return [r, c]; return [-1, -1]; }
  function inCheck(s, t){ t = t || s.turn; const [r, c] = kingPos(s.b, t); if (r < 0) return false; return attacked(s.b, r, c, t === 'w' ? 'b' : 'w'); }
  function pseudo(s){
    const b = s.b, t = s.turn, opp = t === 'w' ? 'b' : 'w', ms = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = b[r][c]; if (!p || p[0] !== t) continue; const k = p[1];
      const add = (tr, tc, f) => ms.push(Object.assign({ fr:r, fc:c, tr, tc }, f || {}));
      if (k === 'P') {
        const d = t === 'w' ? -1 : 1, start = t === 'w' ? 6 : 1, last = t === 'w' ? 0 : 7;
        if (inB(r + d, c) && !b[r + d][c]) {
          add(r + d, c, { promo:r + d === last });
          if (r === start && !b[r + 2 * d][c]) add(r + 2 * d, c, { dbl:1 });
        }
        for (const dc of [-1, 1]) {
          const tr = r + d, tc = c + dc; if (!inB(tr, tc)) continue; const q = b[tr][tc];
          if (q && q[0] === opp) add(tr, tc, { promo:tr === last, cap:1 });
          else if (!q && s.ep && s.ep[0] === tr && s.ep[1] === tc) add(tr, tc, { ep:1, cap:1 });
        }
      } else if (k === 'N' || k === 'K') {
        for (const [dr, dc] of (k === 'N' ? KN : KG)) { const tr = r + dr, tc = c + dc; if (!inB(tr, tc)) continue; const q = b[tr][tc]; if (!q || q[0] === opp) add(tr, tc, { cap:q ? 1 : 0 }); }
        if (k === 'K') {
          const row = t === 'w' ? 7 : 0;
          if (r === row && c === 4) {
            if (s.cs[t + 'K'] && !b[row][5] && !b[row][6] && b[row][7] === t + 'R' && !attacked(b, row, 4, opp) && !attacked(b, row, 5, opp) && !attacked(b, row, 6, opp)) add(row, 6, { castle:'K' });
            if (s.cs[t + 'Q'] && !b[row][3] && !b[row][2] && !b[row][1] && b[row][0] === t + 'R' && !attacked(b, row, 4, opp) && !attacked(b, row, 3, opp) && !attacked(b, row, 2, opp)) add(row, 2, { castle:'Q' });
          }
        }
      } else {
        const ds = k === 'R' ? ORTH : k === 'B' ? DIAG : ORTH.concat(DIAG);
        for (const [dr, dc] of ds) { let tr = r + dr, tc = c + dc; while (inB(tr, tc)) { const q = b[tr][tc]; if (!q) add(tr, tc); else { if (q[0] === opp) add(tr, tc, { cap:1 }); break; } tr += dr; tc += dc; } }
      }
    }
    return ms;
  }
  function apply(s, m, promoTo){
    const n = clone(s), b = n.b, p = b[m.fr][m.fc], t = p[0], captured = b[m.tr][m.tc];
    b[m.tr][m.tc] = p; b[m.fr][m.fc] = null;
    if (m.ep) b[m.fr][m.tc] = null;
    if (m.castle) { const row = m.tr; if (m.castle === 'K') { b[row][5] = b[row][7]; b[row][7] = null; } else { b[row][3] = b[row][0]; b[row][0] = null; } }
    if (p[1] === 'P' && (m.tr === 0 || m.tr === 7)) b[m.tr][m.tc] = t + (promoTo || 'Q');
    if (p[1] === 'K') { n.cs[t + 'K'] = 0; n.cs[t + 'Q'] = 0; }
    const rk = (r, c) => { if (r === 7 && c === 0) n.cs.wQ = 0; if (r === 7 && c === 7) n.cs.wK = 0; if (r === 0 && c === 0) n.cs.bQ = 0; if (r === 0 && c === 7) n.cs.bK = 0; };
    rk(m.fr, m.fc); rk(m.tr, m.tc);
    n.ep = m.dbl ? [(m.fr + m.tr) / 2, m.fc] : null;
    n.hm = (p[1] === 'P' || captured || m.ep) ? 0 : s.hm + 1;
    if (t === 'b') n.fm++;
    n.turn = t === 'w' ? 'b' : 'w';
    return n;
  }
  function legal(s){ return pseudo(s).filter(m => !inCheck(apply(s, m), s.turn)); }
  const sqName = (r, c) => FILES[c] + (8 - r);
  const parseSq = q => [8 - (+q[1]), FILES.indexOf(q[0])];
  const GL = { K:'♚', Q:'♛', R:'♜', B:'♝', N:'♞', P:'' };
  function sanOf(s, m, ms, promo){
    if (m.castle) return m.castle === 'K' ? 'O-O' : 'O-O-O';
    const p = s.b[m.fr][m.fc][1], to = sqName(m.tr, m.tc);
    if (p === 'P') return (m.cap ? FILES[m.fc] + 'x' : '') + to + (m.promo ? '=' + GL[promo] : '');
    const amb = ms.filter(x => x !== m && x.tr === m.tr && x.tc === m.tc && s.b[x.fr][x.fc][1] === p);
    let dis = '';
    if (amb.length) { if (!amb.some(x => x.fc === m.fc)) dis = FILES[m.fc]; else if (!amb.some(x => x.fr === m.fr)) dis = String(8 - m.fr); else dis = sqName(m.fr, m.fc); }
    return GL[p] + dis + (m.cap ? 'x' : '') + to;
  }
  function insufficient(b){
    const rest = []; for (const row of b) for (const p of row) if (p && p[1] !== 'K') rest.push(p[1]);
    return rest.length === 0 || (rest.length === 1 && (rest[0] === 'B' || rest[0] === 'N'));
  }
  function replay(list){
    let s = init(); const sans = []; let last = null;
    for (const u of list) {
      if (typeof u !== 'string' || u.length < 4) break;
      const [fr, fc] = parseSq(u.slice(0, 2)), [tr, tc] = parseSq(u.slice(2, 4));
      const promo = (u[4] || 'q').toUpperCase();
      const ms = legal(s);
      const m = ms.find(x => x.fr === fr && x.fc === fc && x.tr === tr && x.tc === tc);
      if (!m) break;
      const n = apply(s, m, promo);
      let sn = sanOf(s, m, ms, promo);
      if (inCheck(n)) sn += legal(n).length ? '+' : '#';
      sans.push(sn); s = n; last = m;
    }
    const ms = legal(s);
    let status = 'play';
    if (!ms.length) status = inCheck(s) ? 'mate' : 'stale';
    else if (s.hm >= 100) status = 'fifty';
    else if (insufficient(s.b)) status = 'insuf';
    return { s, sans, last, moves:ms, status };
  }
  function perft(s, d){ if (!d) return 1; let n = 0; for (const m of legal(s)) { if (m.promo) { for (const p of 'QRBN') n += perft(apply(s, m, p), d - 1); } else n += perft(apply(s, m), d - 1); } return n; }
  return { init, legal, apply, inCheck, replay, sqName, kingPos, perft, FILES };
})();
// CHESS-END

function openChess(){
  openPage('♟️ Canlı Satranç', (body, onClean) => {
    body.innerHTML = `<div class="status-pill" id="chStatus">Yükleniyor…</div><div class="players" id="chPlayers"></div>
      <div class="board" id="board"></div>
      <div class="row2" style="margin:14px 0"><button class="btn sec" id="chReset">♻️ Yeni Oyun</button><button class="btn sec" id="chFlip">🔄 Tahtayı Çevir</button></div>
      <div class="card"><div class="card-h">📜 Hamle Geçmişi <small id="chCount"></small></div><div class="history" id="chHist"></div></div>`;
    const ref = R('games/chess');
    let data = null, info = null, sel = null, flipExtra = false;
    const G = { K:'♚', Q:'♛', R:'♜', B:'♝', N:'♞', P:'♟' };
    const myColor = () => (data && data.white === ME) ? 'w' : 'b';
    const cb = ref.on('value', s => { data = s.val() || { white:'arda', moves:[] }; if (!data.white) data.white = 'arda'; info = Chess.replay(toArr(data.moves)); sel = null; draw(); });
    onClean(() => ref.off('value', cb));
    function draw(){
      const st = info.s, mc = myColor(), flip = (mc === 'b') !== flipExtra;
      const whiteU = data.white, blackU = whiteU === 'arda' ? 'yagmur' : 'arda';
      const turnU = st.turn === 'w' ? whiteU : blackU;
      const pill = $('#chStatus', body); pill.className = 'status-pill';
      if (info.status === 'mate') { pill.classList.add('end'); pill.textContent = `♚ Şah Mat! Kazanan: ${nameOf(st.turn === 'w' ? blackU : whiteU)} 🏆`; }
      else if (info.status === 'stale') { pill.classList.add('end'); pill.textContent = '🤝 Pat — Berabere'; }
      else if (info.status === 'fifty') { pill.classList.add('end'); pill.textContent = '🤝 50 hamle kuralı — Berabere'; }
      else if (info.status === 'insuf') { pill.classList.add('end'); pill.textContent = '🤝 Yetersiz taş — Berabere'; }
      else {
        const chk = Chess.inCheck(st) ? ' · Şah!' : '';
        if (turnU === ME) { pill.classList.add('mine'); pill.textContent = `Sıra sende (${st.turn === 'w' ? 'Beyaz' : 'Siyah'})${chk}`; }
        else pill.textContent = `Sıra ${nameOf(turnU)}'da (${st.turn === 'w' ? 'Beyaz' : 'Siyah'})${chk}`;
      }
      $('#chPlayers', body).innerHTML = `<span>⚪ ${esc(nameOf(whiteU))}</span><span>⚫ ${esc(nameOf(blackU))}</span>`;
      const targets = sel ? info.moves.filter(m => m.fr === sel[0] && m.fc === sel[1]) : [];
      const chk = Chess.inCheck(st) ? Chess.kingPos(st.b, st.turn) : null;
      let html = '';
      for (let ri = 0; ri < 8; ri++) for (let ci = 0; ci < 8; ci++) {
        const r = flip ? 7 - ri : ri, c = flip ? 7 - ci : ci;
        const p = st.b[r][c];
        const cls = ['sq', (r + c) % 2 ? 'd' : 'l'];
        if (info.last && ((info.last.fr === r && info.last.fc === c) || (info.last.tr === r && info.last.tc === c))) cls.push('last');
        if (sel && sel[0] === r && sel[1] === c) cls.push('sel');
        const tg = targets.find(m => m.tr === r && m.tc === c); if (tg) cls.push(tg.cap ? 'tgc' : 'tg');
        if (chk && chk[0] === r && chk[1] === c) cls.push('chk');
        let co = '';
        if (ri === 7) co += `<span class="coord f">${Chess.FILES[c]}</span>`;
        if (ci === 0) co += `<span class="coord r">${8 - r}</span>`;
        html += `<div class="${cls.join(' ')}" data-r="${r}" data-c="${c}">${co}${p ? `<span class="pc ${p[0]}">${G[p[1]]}︎</span>` : ''}</div>`;
      }
      $('#board', body).innerHTML = html;
      const h = info.sans; let hh = '';
      for (let i = 0; i < h.length; i += 2) hh += `<span><i>${i / 2 + 1}.</i> ${esc(h[i])} ${h[i + 1] ? esc(h[i + 1]) : ''}</span>`;
      $('#chHist', body).innerHTML = hh || '<span class="mut">Henüz hamle yok</span>';
      $('#chCount', body).textContent = h.length ? h.length + ' yarım hamle' : '';
      const hist = $('#chHist', body); hist.scrollTop = hist.scrollHeight;
    }
    $('#board', body).addEventListener('click', e => {
      const sq = e.target.closest('.sq'); if (!sq || !info) return;
      const r = +sq.dataset.r, c = +sq.dataset.c, st = info.s;
      if (info.status !== 'play') { toast('Oyun bitti — yeni oyun başlatabilirsin'); return; }
      if (st.turn !== myColor()) { toast(`Sıra ${nameOf(PARTNER)}'da`); return; }
      if (sel) {
        const m = info.moves.find(x => x.fr === sel[0] && x.fc === sel[1] && x.tr === r && x.tc === c);
        if (m) { if (m.promo) askPromo(m); else commit(m, ''); return; }
      }
      const p = st.b[r][c];
      sel = (p && p[0] === myColor() && !(sel && sel[0] === r && sel[1] === c)) ? [r, c] : null;
      draw();
    });
    function askPromo(m){
      const col = myColor();
      openSheet(`<h3>Terfi — taş seç</h3><div class="promo-row">${['Q','R','B','N'].map(k => `<button data-k="${k}"><span class="pc ${col}">${G[k]}︎</span></button>`).join('')}</div>`, b => {
        b.onclick = e => { const k = e.target.closest('[data-k]'); if (!k) return; closeSheet(); commit(m, k.dataset.k.toLowerCase()); };
      });
    }
    function commit(m, promo){
      const uci = Chess.sqName(m.fr, m.fc) + Chess.sqName(m.tr, m.tc) + promo;
      const expected = toArr(data.moves).length;
      sel = null; vibrate(15);
      ref.transaction(cur => {
        cur = cur || { white:'arda', moves:[] };
        const mv = toArr(cur.moves);
        if (mv.length !== expected) return;
        mv.push(uci); cur.moves = mv; cur.ts = Date.now();
        return cur;
      }).then(r => { if (!r.committed) { toast('Tahta değişti, tekrar dene'); return; } const v = r.snapshot.val(); if (v && Chess.replay(toArr(v.moves)).status === 'mate') { addWin('chess', ME); confetti(['♟️','🏆','✨'], 24); } });
    }
    armConfirm($('#chReset', body), () => { ref.set({ white:(data && data.white === 'arda') ? 'yagmur' : 'arda', moves:[], ts:Date.now() }); toast('Yeni oyun — renkler değişti'); });
    $('#chFlip', body).onclick = () => { flipExtra = !flipExtra; draw(); };
  });
}

/* ---------- SOS ---------- */
function newSOS(n, starter){ return { n, cells:'.'.repeat(n * n), turn:starter || 'arda', scores:{ arda:0, yagmur:0 }, lines:[], last:-1, ts:Date.now() }; }
function findSOS(cells, n, idx){
  const r = Math.floor(idx / n), c = idx % n, out = [];
  for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) for (let off = 0; off < 3; off++) {
    const sr = r - off * dr, sc = c - off * dc, tri = [];
    for (let k = 0; k < 3; k++) { const rr = sr + k * dr, cc = sc + k * dc; if (rr < 0 || rr >= n || cc < 0 || cc >= n) { tri.length = 0; break; } tri.push(rr * n + cc); }
    if (tri.length === 3 && cells[tri[0]] === 'S' && cells[tri[1]] === 'O' && cells[tri[2]] === 'S') out.push(tri);
  }
  return out;
}
function openSOS(){
  openPage('⭕ SOS / XOX', (body, onClean) => {
    body.innerHTML = `<div class="seg" id="sSize"><button data-n="3">3 × 3</button><button data-n="5">5 × 5</button></div>
      <div class="scores" id="sScores"></div><div class="status-pill" id="sStatus"></div>
      <div class="sos-grid" id="sGrid"></div>
      <div class="seg" id="sLetter"><button data-l="S" class="on">S koy</button><button data-l="O">O koy</button></div>
      <button class="btn sec full" id="sReset">♻️ Yeniden Başlat</button>
      <p class="mut small center" style="margin-top:12px">S-O-S dizen 1 puan alır ve tekrar oynar. Tahta dolunca en çok puanı olan kazanır.</p>`;
    const ref = R('games/sos'); let data = null, letter = 'S';
    const cb = ref.on('value', s => { data = s.val() || newSOS(3, 'arda'); draw(); });
    onClean(() => ref.off('value', cb));
    function draw(){
      const n = data.n || 3, cells = data.cells || '.'.repeat(n * n), sc = data.scores || {};
      $$('#sSize button', body).forEach(b => b.classList.toggle('on', +b.dataset.n === n));
      const full = !cells.includes('.');
      $('#sScores', body).innerHTML = ['arda','yagmur'].map(u => `<div class="score ${!full && data.turn === u ? 'turn' : ''}">${avatar(u, 'sm')}<span>${nameOf(u)}</span><b>${sc[u] || 0}</b></div>`).join('');
      const pill = $('#sStatus', body); pill.className = 'status-pill';
      if (full) { const a = sc.arda || 0, y = sc.yagmur || 0; pill.classList.add('end'); pill.textContent = a === y ? '🤝 Berabere!' : `🏆 Kazanan: ${a > y ? 'Arda' : 'Yağmur'}`; }
      else if (data.turn === ME) { pill.classList.add('mine'); pill.textContent = 'Sıra sende'; }
      else pill.textContent = `Sıra ${nameOf(data.turn)}'da`;
      const owner = {}; toArr(data.lines).forEach(l => toArr(l.c).forEach(i => owner[i] = l.by));
      const g = $('#sGrid', body); g.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`; g.style.gridTemplateRows = `repeat(${n},minmax(0,1fr))`;
      g.innerHTML = [...cells].map((ch, i) => `<button class="sos-cell ${owner[i] ? 'by-' + owner[i] : ''} ${data.last === i ? 'last' : ''}" data-i="${i}" style="font-size:${n === 3 ? 'min(54px,calc(100cqw / 3 * .55))' : 'min(30px,calc(100cqw / 5 * .55))'}">${ch === '.' ? '' : ch}</button>`).join('');
    }
    $('#sGrid', body).addEventListener('click', e => {
      const c = e.target.closest('[data-i]'); if (!c || !data) return;
      const i = +c.dataset.i;
      if (data.turn !== ME) { toast(`Sıra ${nameOf(data.turn)}'da`); return; }
      if ((data.cells || '')[i] !== '.') return;
      vibrate(10);
      ref.transaction(cur => {
        cur = cur || newSOS(3, 'arda');
        const cells = cur.cells || '.'.repeat(cur.n * cur.n);
        if (cur.turn !== ME || cells[i] !== '.') return;
        const nc = cells.slice(0, i) + letter + cells.slice(i + 1);
        const found = findSOS(nc, cur.n, i);
        cur.cells = nc; cur.last = i; cur.scores = cur.scores || { arda:0, yagmur:0 };
        if (found.length) { cur.scores[ME] = (cur.scores[ME] || 0) + found.length; cur.lines = toArr(cur.lines).concat(found.map(t => ({ c:t, by:ME }))); }
        else cur.turn = PARTNER;
        return cur;
      }).then(r => { const v = r.committed && r.snapshot.val(); if (!v || (v.cells || '').includes('.')) return; const sc = v.scores || {}, a = sc.arda || 0, y = sc.yagmur || 0; if (a !== y) addWin('sos', a > y ? 'arda' : 'yagmur'); });
    });
    $('#sLetter', body).onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; letter = b.dataset.l; $$('#sLetter button', body).forEach(x => x.classList.toggle('on', x === b)); };
    $('#sSize', body).onclick = e => { const b = e.target.closest('[data-n]'); if (!b || !data) return; const n = +b.dataset.n; if (n === data.n) return; ref.set(newSOS(n, data.turn === 'arda' ? 'yagmur' : 'arda')); };
    armConfirm($('#sReset', body), () => ref.set(newSOS(data ? data.n : 3, data && data.turn === 'arda' ? 'yagmur' : 'arda')));
  });
}

/* ---------- KELİME TÜRETMECE ---------- */
function openWord(){
  openPage('🔤 Kelime Türetmece', (body, onClean) => {
    body.innerHTML = `<div class="scores" id="wScores"></div><div class="letter-big" id="wLetter">?</div>
      <div class="status-pill" id="wStatus"></div>
      <div class="row" style="margin-bottom:10px"><input id="wIn" placeholder="Kelimeni yaz…" autocapitalize="none" autocomplete="off"><button class="btn" id="wSend">Gönder</button></div>
      <div class="row2" style="margin-bottom:14px"><button class="btn sec" id="wPass">⏭ Pas Geç</button><button class="btn sec" id="wReset">♻️ Sıfırla</button></div>
      <div class="card"><div class="card-h">Türetilen Kelimeler <small id="wCount"></small></div><div class="word-list" id="wList"></div></div>
      <p class="mut small center">Her kelime bir öncekinin son harfiyle başlamalı. Puan = harf sayısı. Aynı kelime tekrar kullanılamaz.</p>`;
    const ref = R('games/word'); let data = null;
    const blank = () => ({ words:[], turn:'arda', scores:{ arda:0, yagmur:0 } });
    const cb = ref.on('value', s => { data = s.val() || blank(); draw(); });
    onClean(() => ref.off('value', cb));
    const lastLetter = w => { if (!w) return ''; let ch = w[w.length - 1]; if (ch === 'ğ' && w.length > 1) ch = w[w.length - 2]; return ch; };
    function draw(){
      const ws = toArr(data.words), sc = data.scores || {};
      $('#wScores', body).innerHTML = ['arda','yagmur'].map(u => `<div class="score ${data.turn === u ? 'turn' : ''}">${avatar(u, 'sm')}<span>${nameOf(u)}</span><b>${sc[u] || 0}</b></div>`).join('');
      const L = ws.length ? lastLetter(ws[ws.length - 1].w) : '';
      $('#wLetter', body).textContent = L ? L.toLocaleUpperCase('tr-TR') : '✨';
      const pill = $('#wStatus', body); pill.className = 'status-pill' + (data.turn === ME ? ' mine' : '');
      pill.textContent = data.turn === ME ? (L ? `Sıra sende — "${L.toLocaleUpperCase('tr-TR')}" ile başla` : 'Sıra sende — ilk kelimeyi yaz') : `Sıra ${nameOf(data.turn)}'da`;
      $('#wList', body).innerHTML = ws.slice().reverse().map(x => `<div class="wl">${avatar(x.by, 'xs')}<span>${esc(x.w)}</span><b>+${x.w.length}</b></div>`).join('') || '<div class="mut small">Henüz kelime yok</div>';
      $('#wCount', body).textContent = ws.length ? ws.length + ' kelime' : '';
    }
    function submit(){
      const w = trLower($('#wIn', body).value.trim());
      if (data.turn !== ME) { toast(`Sıra ${nameOf(data.turn)}'da`); return; }
      if (!/^[a-zçğıöşüâîû]{2,}$/.test(w)) { toast('Sadece harflerden oluşan, en az 2 harfli bir kelime yaz'); return; }
      const ws = toArr(data.words);
      const L = ws.length ? lastLetter(ws[ws.length - 1].w) : '';
      if (L && w[0] !== L) { toast(`Kelime "${L.toLocaleUpperCase('tr-TR')}" harfiyle başlamalı`); return; }
      if (ws.some(x => x.w === w)) { toast('Bu kelime zaten kullanıldı'); return; }
      ref.transaction(cur => {
        cur = cur || blank();
        const list = toArr(cur.words);
        if (cur.turn !== ME || list.length !== ws.length) return;
        list.push({ w, by:ME }); cur.words = list;
        cur.scores = cur.scores || {}; cur.scores[ME] = (cur.scores[ME] || 0) + w.length;
        cur.turn = PARTNER; return cur;
      });
      $('#wIn', body).value = ''; vibrate(15);
    }
    $('#wSend', body).onclick = submit;
    $('#wIn', body).addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
    $('#wPass', body).onclick = () => { if (data.turn !== ME) { toast('Sıra sende değil'); return; } ref.child('turn').set(PARTNER); };
    armConfirm($('#wReset', body), () => ref.set(blank()));
  });
}

/* ---------- ÇİZ-BİL ---------- */
const DRAW_WORDS = ['kedi','ev','güneş','kalp','ağaç','araba','balık','çiçek','yıldız','bulut','kek','gözlük','şemsiye','dondurma','uçak','gitar','tavşan','pizza','gemi','kelebek','telefon','saat','anahtar','dağ','kamp ateşi','balon','yüzük','ay','köpek','kitap','kahve','gökkuşağı','robot','şato','deniz kabuğu','ördek','mektup','bisiklet','fil','çilek'];
function openDraw(){
  openPage('🎨 Çiz-Bil', (body, onClean) => {
    body.innerHTML = `<div class="scores" id="dScores"></div><div class="status-pill" id="dInfo">Yükleniyor…</div>
      <div class="canvas-wrap"><canvas id="dCv"></canvas></div>
      <div id="dTools"></div><div id="dGuess"></div><div class="guess-list" id="dList"></div>`;
    const cv = $('#dCv', body), ctx = cv.getContext('2d');
    const stRef = R('games/draw'), skRef = R('games/drawStrokes'), gRef = R('games/drawGuesses');
    let st = null, color = '#111111', redrawT = null;
    const segs = new Map(), guesses = [];
    const isDrawer = () => st && st.drawer === ME;
    function size(){ const w = cv.parentElement.clientWidth; const dpr = window.devicePixelRatio || 1; cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); cv.style.height = w + 'px'; redraw(); }
    function redraw(){ ctx.fillStyle = '#fafafa'; ctx.fillRect(0, 0, cv.width, cv.height); segs.forEach(drawSeg); }
    function drawSeg(s){
      const p = s && s.p; if (!p || p.length < 2) return;
      const W = cv.width / 1000;
      ctx.strokeStyle = s.c || '#111'; ctx.lineWidth = (s.w || 6) * cv.width / 400; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(p[0] * W, p[1] * W);
      if (p.length === 2) ctx.lineTo(p[0] * W + 0.1, p[1] * W);
      for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * W, p[i + 1] * W);
      ctx.stroke();
    }
    const scheduleRedraw = () => { clearTimeout(redrawT); redrawT = setTimeout(redraw, 30); };
    const onAdd = s => { const v = s.val(); segs.set(s.key, v); if (v.u !== SID) drawSeg(v); };
    const onRem = s => { segs.delete(s.key); scheduleRedraw(); };
    skRef.on('child_added', onAdd); skRef.on('child_removed', onRem);
    const onG = s => { guesses.push(s.val()); drawGuesses(); };
    const onGR = () => { guesses.length = 0; gRef.once('value', s => { s.forEach(c => { guesses.push(c.val()); }); drawGuesses(); }); };
    gRef.on('child_added', onG); gRef.on('child_removed', onGR);
    const stCb = stRef.on('value', s => { st = s.val(); drawInfo(); });
    size(); window.addEventListener('resize', size);
    onClean(() => { skRef.off('child_added', onAdd); skRef.off('child_removed', onRem); gRef.off('child_added', onG); gRef.off('child_removed', onGR); stRef.off('value', stCb); window.removeEventListener('resize', size); clearInterval(flushI); });

    // çizim
    let buf = null, lastPt = null;
    const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; };
    const flush = () => { if (buf && buf.length >= 2) { skRef.push({ p:buf, c:color, w:color === '#fafafa' ? 22 : 6, u:SID }); buf = lastPt ? lastPt.slice() : null; } };
    const flushI = setInterval(() => { if (buf && buf.length > 2) flush(); }, 70);
    cv.addEventListener('pointerdown', e => {
      if (!isDrawer()) return; e.preventDefault(); cv.setPointerCapture(e.pointerId);
      lastPt = pt(e); buf = lastPt.slice();
      drawSeg({ p:[...lastPt], c:color, w:color === '#fafafa' ? 22 : 6 });
    });
    cv.addEventListener('pointermove', e => {
      if (!buf) return; const q = pt(e);
      drawSeg({ p:[...lastPt, ...q], c:color, w:color === '#fafafa' ? 22 : 6 });
      buf.push(q[0], q[1]); lastPt = q;
    });
    const end = () => { if (!buf) return; if (buf.length >= 2) skRef.push({ p:buf, c:color, w:color === '#fafafa' ? 22 : 6, u:SID }); buf = null; lastPt = null; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

    function drawInfo(){
      const sc = (st && st.scores) || {};
      $('#dScores', body).innerHTML = ['arda','yagmur'].map(u => `<div class="score ${st && st.drawer === u ? 'turn' : ''}">${avatar(u, 'sm')}<span>${nameOf(u)}${st && st.drawer === u ? ' ✏️' : ''}</span><b>${sc[u] || 0}</b></div>`).join('');
      const info = $('#dInfo', body), tools = $('#dTools', body), gs = $('#dGuess', body);
      info.className = 'status-pill';
      if (!st) {
        info.textContent = 'Oyunu başlat — önce sen çiz!';
        tools.innerHTML = '<button class="btn full" id="dStart">🎨 Oyunu Başlat</button>'; gs.innerHTML = '';
        $('#dStart', body).onclick = () => stRef.set({ drawer:ME, word:pick(DRAW_WORDS), solved:false, scores:{ arda:0, yagmur:0 }, round:1 }).then(() => { skRef.remove(); gRef.remove(); });
        return;
      }
      if (st.solved) {
        info.classList.add('end'); info.textContent = `✅ ${nameOf(st.winner)} bildi! Kelime: ${st.word.toLocaleUpperCase('tr-TR')}`;
        tools.innerHTML = '<button class="btn full" id="dNext">➡️ Sonraki Tur (roller değişir)</button>'; gs.innerHTML = '';
        $('#dNext', body).onclick = nextRound; return;
      }
      if (isDrawer()) {
        info.classList.add('mine'); info.innerHTML = `Kelimen: <b style="font-size:18px">${esc(st.word.toLocaleUpperCase('tr-TR'))}</b>`;
        const cols = ['#111111','#e53935','#1e88e5','#43a047','#fb8c00','#8e24aa','#fafafa'];
        tools.innerHTML = `<div class="palette">${cols.map(c => `<button class="cl ${c === color ? 'on' : ''}" data-c="${c}" style="background:${c}" title="${c === '#fafafa' ? 'Silgi' : ''}"></button>`).join('')}<span class="mut small">⬜ = silgi</span></div>
          <div class="row2"><button class="btn sec" id="dClear">🧽 Temizle</button><button class="btn sec" id="dSkip">🔁 Kelimeyi Değiştir</button></div>`;
        $('.palette', tools).onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; color = b.dataset.c; $$('.cl', tools).forEach(x => x.classList.toggle('on', x === b)); };
        $('#dClear', tools).onclick = () => skRef.remove();
        $('#dSkip', tools).onclick = () => { stRef.child('word').set(pick(DRAW_WORDS.filter(w => w !== st.word))); skRef.remove(); gRef.remove(); };
        gs.innerHTML = '';
      } else {
        info.innerHTML = `${esc(nameOf(st.drawer))} çiziyor · <b>${[...st.word].map(ch => ch === ' ' ? '&nbsp;&nbsp;' : '_').join(' ')}</b> <span class="mut small">(${st.word.replace(/ /g, '').length} harf)</span>`;
        tools.innerHTML = '';
        if (!$('#dIn', gs)) {
          gs.innerHTML = '<div class="row"><input id="dIn" placeholder="Tahminin…" autocomplete="off"><button class="btn" id="dSend">Tahmin Et</button></div>';
          const send = () => {
            const g = $('#dIn', gs).value.trim(); if (!g || !st) return;
            const ok = norm(g) === norm(st.word);
            gRef.push({ by:ME, g, ok, ts:TS });
            if (ok) { stRef.transaction(c => { if (!c || c.solved) return; c.solved = true; c.winner = ME; c.scores = c.scores || {}; c.scores[ME] = (c.scores[ME] || 0) + 1; return c; }); confetti(['🎨','✨','🎉'], 18); vibrate([50,50,120]); }
            else vibrate(30);
            $('#dIn', gs).value = '';
          };
          $('#dSend', gs).onclick = send; $('#dIn', gs).addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
        }
      }
    }
    function drawGuesses(){
      $('#dList', body).innerHTML = guesses.slice().reverse().map(g => `<div class="guess ${g.ok ? 'ok' : ''}">${esc(nameOf(g.by))}: ${g.ok ? '✅ doğru bildi!' : esc(g.g)}</div>`).join('');
    }
    function nextRound(){
      stRef.transaction(c => { if (!c) return c; c.drawer = c.drawer === 'arda' ? 'yagmur' : 'arda'; c.word = pick(DRAW_WORDS.filter(w => w !== c.word)); c.solved = false; c.winner = null; c.round = (c.round || 1) + 1; return c; })
        .then(() => { skRef.remove(); gRef.remove(); });
    }
  });
}

/* ---------- ÇARK (ortak) ---------- */
function wheelSVG(segs){
  const n = segs.length, a = 360 / n; let out = '';
  segs.forEach((s, i) => {
    const a0 = (i * a - 90) * Math.PI / 180, a1 = ((i + 1) * a - 90) * Math.PI / 180;
    const x0 = 100 + 96 * Math.cos(a0), y0 = 100 + 96 * Math.sin(a0), x1 = 100 + 96 * Math.cos(a1), y1 = 100 + 96 * Math.sin(a1);
    out += `<path d="M100 100 L${x0.toFixed(2)} ${y0.toFixed(2)} A96 96 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${s.color}" stroke="#000" stroke-width="1.5"/>`;
    const mid = (i + 0.5) * a, mr = (mid - 90) * Math.PI / 180, tx = 100 + 60 * Math.cos(mr), ty = 100 + 60 * Math.sin(mr);
    out += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${(mid - 90).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="${n > 8 ? 8.5 : 10}" font-weight="700" fill="#fff" font-family="system-ui">${esc(s.label)}</text>`;
  });
  return `<div class="wheel-box"><div class="wheel-pointer">▼</div><svg class="wheel" viewBox="0 0 200 200">${out}<circle cx="100" cy="100" r="15" fill="#000" stroke="#444" stroke-width="2"/></svg></div>`;
}
function spinTarget(prev, i, n){ const a = 360 / n; const base = Math.ceil((prev || 0) / 360) * 360; return base + 360 * 5 + (360 - (i * a + a / 2)); }
function mountWheel(el, path, segs, onClean, renderResult, makeExtra){
  el.innerHTML = wheelSVG(segs) + '<button class="btn pink full spin-btn">🎡 Çarkı Çevir</button><div class="wheel-result"></div>';
  const wheel = $('.wheel', el), res = $('.wheel-result', el), btn = $('.spin-btn', el), ref = R(path);
  let cur = null, first = true, timer = null;
  const cb = ref.on('value', s => {
    const v = s.val();
    if (!v) { res.innerHTML = '<div class="mut center small" style="margin-top:12px">Çarkı çevirerek başla.</div>'; first = false; return; }
    if (cur && cur.id === v.id) return;
    cur = v;
    const animate = !first && Math.abs(now() - (v.ts || 0)) < 10000; first = false;
    clearTimeout(timer);
    if (animate) {
      wheel.style.transition = ''; wheel.style.transform = `rotate(${v.rot}deg)`;
      res.innerHTML = '<div class="mut center small" style="margin-top:12px">Çark dönüyor…</div>'; btn.disabled = true;
      timer = setTimeout(() => { btn.disabled = false; res.innerHTML = renderResult(v); vibrate([30,40,30]); }, 3500);
    } else {
      wheel.style.transition = 'none'; wheel.style.transform = `rotate(${v.rot}deg)`;
      res.innerHTML = renderResult(v);
      requestAnimationFrame(() => requestAnimationFrame(() => { wheel.style.transition = ''; }));
    }
  });
  onClean(() => { ref.off('value', cb); clearTimeout(timer); });
  btn.onclick = () => {
    const i = Math.floor(Math.random() * segs.length);
    ref.set(Object.assign({ rot:spinTarget(cur ? cur.rot : 0, i, segs.length), i, by:ME, ts:TS, id:rid() }, makeExtra(i)));
  };
}

/* ---------- DOĞRULUK MU CESARET Mİ ---------- */
const TOD = {
  'D-Romantik': ['Bana ilk aşık olduğunu hissettiğin an neydi?','Benimle ilgili en sevdiğin küçük alışkanlık ne?','İlk buluşmamızda aklından geçip söylemediğin şey neydi?','Beni en çok hangi koku hatırlatıyor?','Hayalindeki ortak evimizi tarif et.','Bana hiç söylemediğin bir iltifatı şimdi söyle.','Benimle ilgili en sevdiğin anı hangisi?'],
  'C-Romantik': ['Bana şimdi sesli mesajla en tatlı hâlinle "seni seviyorum" de.','Bana 3 dizelik bir aşk şiiri yaz ve gönder.','En sevdiğin fotoğrafımızı sohbete gönder.','Bir sonraki buluşmamız için sürpriz bir plan sözü ver.','Bize ait bir şarkıyı notuna koy.','Bana bir kalp ritmi gönder ve neden şimdi düşündüğünü yaz.'],
  'D-Eğlenceli': ['Telefonundaki en utanç verici şarkı hangisi?','Benimle ilgili gördüğün en komik rüya neydi?','Bir gün benim yerime geçsen ilk ne yapardın?','En son ne zaman "geliyorum" deyip hâlâ evde oldun?','Hangi çizgi film karakterine benziyorum?','Bana koyduğun gizli lakap ne?'],
  'C-Eğlenceli': ['Bir sonraki mesajını tamamen emojiyle yaz.','Bir hayvan taklidi yapıp sesli mesaj gönder.','En komik suratınla bir selfie çekip gönder.','Notunu 1 saatliğine benim seçtiğim cümle yap.','10 saniyede benim hakkımda 5 güzel kelime yaz.','Bana bir tekerleme söyle, takılmadan!'],
  'D-Derin': ['Gelecekte birlikte en çok neyi başarmak istiyorsun?','Seni en çok ne korkutuyor, ben nasıl yanında olabilirim?','İlişkimizde değiştirmek istediğin tek bir şey ne olurdu?','Kendini benimle en güvende hissettiğin an hangisiydi?','Mesafe sana en çok neyi öğretti?','5 yıl sonra bizi nerede görüyorsun?'],
  'C-Derin': ['Bana bugüne kadar hiç anlatmadığın bir anını anlat.','Bana bir söz ver ve bunu tutacağını yaz.','Şu anki duygunu tek bir şarkıyla anlat ve gönder.','Bana teşekkür etmek istediğin 3 şeyi say.','Kavuştuğumuzda ilk yapacağın şeyi anlat.','Kendine yazdığın bir mektuptan bir cümleyi benimle paylaş.']
};
const TOD_SEGS = [
  { k:'D', c:'Romantik', label:'💬 Romantik', color:'#2d6fd6' }, { k:'C', c:'Romantik', label:'🔥 Romantik', color:'#c2245f' },
  { k:'D', c:'Eğlenceli', label:'💬 Eğlenceli', color:'#3d8ef0' }, { k:'C', c:'Eğlenceli', label:'🔥 Eğlenceli', color:'#d63f7f' },
  { k:'D', c:'Derin', label:'💬 Derin', color:'#2459a8' }, { k:'C', c:'Derin', label:'🔥 Derin', color:'#962fbf' }
];
function openTOD(){
  openPage('🎲 Doğruluk mu Cesaret mi?', (body, onClean) => {
    body.innerHTML = '<p class="mut small center" style="margin-bottom:6px">💬 Doğruluk · 🔥 Cesaret — ikinizin ekranında aynı anda döner.</p><div id="todW"></div>';
    mountWheel($('#todW', body), 'games/tod', TOD_SEGS, onClean,
      v => { const s = TOD_SEGS[v.i] || TOD_SEGS[0]; return `<div class="res-card"><span class="badge ${s.k === 'C' ? 'c' : ''}">${s.k === 'D' ? '💬 Doğruluk' : '🔥 Cesaret'} · ${s.c}</span><p>${esc(v.text)}</p><small class="mut">${esc(nameOf(v.by))} çevirdi · ${v.by === ME ? nameOf(PARTNER) : 'Sen'} cevaplıyor</small></div>`; },
      i => ({ text:pick(TOD[TOD_SEGS[i].k + '-' + TOD_SEGS[i].c]) }));
  });
}

/* =========================================================
   8. SADECE İKİMİZ (PIN)
   ========================================================= */
// PIN'in kendisi kodda yok, yalnızca SHA-256 özeti var
// PIN artık kodda değil: veritabanında (yalnızca ikinizin okuyabildiği private/pin) PBKDF2 özeti olarak durur.
async function sha256Hex(t){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function pinDerive(pin, salt, iter){
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode('lilyum-pin:' + pin), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name:'PBKDF2', salt:unb64(salt), iterations:iter || 150000, hash:'SHA-256' }, base, 256));
}
const PIN_FAIL_KEY = 'dh_pinfail';
const pinFail = () => { try { return JSON.parse(lsGet(PIN_FAIL_KEY, '{}')) || {}; } catch(e) { return {}; } };
const WEAK_PINS = ['0000','1111','2222','3333','4444','5555','6666','7777','8888','9999','1234','4321','1212','0123','9876','1122','6969'];
function openPin(forceSetup){
  openPage('🔒 Sadece İkimiz', async body => {
    body.innerHTML = '<div class="pin-wrap"><div class="pin-lock">🔒</div><div class="pin-title">Yükleniyor…</div></div>';
    let cfg = null; try { cfg = (await R('private/pin').once('value')).val(); } catch(e){}
    const setup = forceSetup === true || !cfg || !cfg.hash;
    let pin = '', first = null, busy = false;
    const draw = (msg) => {
      body.innerHTML = `<div class="pin-wrap"><div class="pin-lock">${setup ? '🔑' : '🔒'}</div><div class="pin-title">${setup ? (first ? "Yeni PIN'i tekrar gir" : 'Yeni bir PIN belirle') : 'Şifreyi Gir'}</div>
        ${setup && !first ? `<p class="mut small center" style="max-width:280px;margin:-8px 0 16px">${forceSetup === true ? 'Yeni PIN ikinizde de geçerli olur.' : 'Güvenlik güncellemesi: eski PIN artık geçerli değil. İkinizin bileceği yeni ve eskisinden farklı 4 haneli bir PIN belirleyin.'}</p>` : ''}
        ${msg ? `<p class="small center danger-txt" style="margin:-8px 0 12px">${esc(msg)}</p>` : ''}
        <div class="pin-dots" id="pinDots"><i></i><i></i><i></i><i></i></div>
        <div class="keypad">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="book">📚</button><button data-k="0">0</button><button data-k="del">⌫</button></div></div>`;
      $('.keypad', body).onclick = onKey;
    };
    const dots = () => $$('#pinDots i', body).forEach((d, i) => d.classList.toggle('on', i < pin.length));
    const shake = m => { pin = ''; draw(m); const d = $('#pinDots', body); if (d) { d.classList.add('shake'); } vibrate(120); };
    async function done(){
      busy = true;
      if (setup) {
        if (!first) { if (WEAK_PINS.includes(pin)) { busy = false; shake('Çok kolay bir PIN, başka bir tane seç'); return; } first = pin; pin = ''; busy = false; draw(); return; }
        if (pin !== first) { first = null; busy = false; shake("PIN'ler aynı değil, baştan başla"); return; }
        const salt = b64(crypto.getRandomValues(new Uint8Array(16))), iter = 150000;
        try { await R('private/pin').set({ v:2, salt, iter, hash:await pinDerive(pin, salt, iter), by:ME, ts:TS }); } catch(e) { busy = false; shake('Kaydedilemedi: ' + e.message); return; }
        lsSet(PIN_FAIL_KEY, '{}'); PRIVATE_OPEN = true; toast('🔑 Yeni PIN kaydedildi'); openPrivateMenu(); return;
      }
      const f = pinFail();
      if (f.until && f.until > Date.now()) { openCamo(); return; }
      const ok = await pinDerive(pin, cfg.salt, cfg.iter) === cfg.hash;
      if (ok) { lsSet(PIN_FAIL_KEY, '{}'); PRIVATE_OPEN = true; openPrivateMenu(); return; }
      const n = (f.n || 0) + 1, lock = n >= 5 ? Math.min(60, 5 * Math.pow(2, n - 5)) * 60e3 : 0;
      lsSet(PIN_FAIL_KEY, JSON.stringify({ n, until:lock ? Date.now() + lock : 0 }));
      openCamo();
    }
    function onKey(e){
      const k = (e.target.closest('[data-k]') || {}).dataset; if (!k || busy) return; const key = k.k;
      vibrate(8);
      if (key === 'book') { openCamo(); return; }
      if (key === 'del') { pin = pin.slice(0, -1); dots(); return; }
      if (pin.length >= 4) return;
      pin += key; dots();
      if (pin.length === 4) setTimeout(done, 160);
    }
    draw();
  });
}
function openCamo(){
  PRIVATE_OPEN = false;
  openPage('📘 Yazım Kuralları', body => {
    body.innerHTML = `<div class="camo">
      <h2>Türkçe Yazım Kuralları — Ders Notu</h2>
      <h3>1. Büyük Harflerin Kullanımı</h3>
      <ul><li>Cümle büyük harfle başlar.</li><li>Kişi, yer, kurum, dil ve millet adları büyük harfle yazılır: <i>Ayşe, Ankara, Türkçe</i>.</li>
      <li>Özel ada gelen ekler kesme işaretiyle ayrılır: <i>İzmir'e, Atatürk'ün</i>.</li><li>Ay ve gün adları belirli bir tarih bildiriyorsa büyük yazılır: <i>12 Mart 2025 Salı</i>.</li></ul>
      <h3>2. Bağlaç "de/da" ile Ek "-de/-da"</h3>
      <div class="f">Bağlaç ayrı yazılır: Ben <b>de</b> geleceğim. · Ek bitişik yazılır: Evde kaldım.</div>
      <ul><li>Cümleden çıkarıldığında anlam bozulmuyorsa bağlaçtır → ayrı yaz.</li><li>Bağlaç ünlü uyumuna uyar ama asla "te/ta" olmaz.</li></ul>
      <h3>3. Bağlaç "ki" ile Ek "-ki"</h3>
      <div class="f">Bağlaç: Duydum <b>ki</b> gelmişsin. · Ek: Masadaki kitap, yarınki toplantı.</div>
      <ul><li>Kalıplaşmış bitişikler: <i>belki, çünkü, sanki, oysaki, mademki, halbuki, meğerki</i>.</li></ul>
      <h3>4. Soru Eki "mi"</h3>
      <div class="f">Her zaman ayrı yazılır, kendinden sonraki ekler ona bitişir: Geldin <b>mi</b>? · Gelecek <b>misin</b>?</div>
      <h3>5. Birleşik Kelimeler</h3>
      <ul><li>Anlam kaymasına uğrayanlar bitişik: <i>hanımeli, aslanağzı, kuşburnu</i>.</li><li>"etmek, olmak" ile ses düşmesi/türemesi varsa bitişik: <i>affetmek, kaybolmak</i>; yoksa ayrı: <i>yardım etmek, sabır olmak</i>.</li><li>"bir şey" her zaman ayrı yazılır; "birçok, birkaç, biraz" bitişiktir.</li></ul>
      <h3>6. Kesme İşareti</h3>
      <ul><li>Özel adlara gelen çekim ekleri: <i>Türkiye'nin</i>.</li><li>Kurum adlarında kesme kullanılmaz: <i>Türk Dil Kurumuna</i>.</li><li>Sayılara gelen ekler: <i>3'üncü, 1990'lı</i>.</li></ul>
      <h3>7. Sayıların Yazımı</h3>
      <ul><li>Sayılar ayrı yazılır: <i>on beş, iki yüz otuz</i>.</li><li>Sıra sayıları: <i>5. sınıf</i> ya da <i>beşinci</i>; "5.ci" yanlıştır.</li><li>Para tutarları: <i>1.250 TL</i> (binlik ayırıcı nokta, ondalık virgül).</li></ul>
      <h3>8. Düzeltme İşareti (^)</h3>
      <ul><li>Anlam karışıklığını önlemek için: <i>hala / hâlâ, kar / kâr, adet / âdet</i>.</li><li>İlgi eki "-î": <i>millî, askerî</i>.</li></ul>
      <h3>9. Sık Yapılan Yanlışlar</h3>
      <div class="f">herkez → herkes · yalnış → yanlış · birşey → bir şey · yanlız → yalnız · şoför ✔ · orjinal → orijinal · eşortman → eşofman · deyil → değil · napıyon → ne yapıyorsun</div>
      <p style="margin-top:12px;color:#777;font-size:12px">Sınav konuları: 1–9 · Her kuraldan iki örnek cümle yaz.</p></div>`;
  });
}
function openPrivateMenu(){
  if (!PRIVATE_OPEN) { openPin(); return; }
  openPage('🔥 Sadece İkimiz', body => {
    const items = [
      ['schat','🤫💬','Gizli Sohbet','Sadece burada görünür · 24 saatte silinir'],
      ['ladder','🪜🔥','Isınma Merdiveni','Basamak basamak yaklaşın'],
      ['dares','🎯😏','Cesaret Teklifleri','Teklif et, o karar versin'],
      ['yhyh','🎲💥','Ya Hep Ya Hiç','Yap ya da pas geç'],
      ['whisper','🌬️🤫','Fısıltı Kartları','Kulağına fısılda'],
      ['dice','🎲🔥','Gece Zarı','Eylem + bölge + süre'],
      ['pos','🎡💋','Keşif & Pozisyon Çarkı','Rastgele pozisyon ve ipucu'],
      ['desire','🔥🃏','Arzu Eşleşme Kartları','İkiniz de istiyorsanız eşleşir'],
      ['hot','🗺️❤️‍🔥','Sıcak Noktalar Haritası','Hassas bölgeleri işaretle'],
      ['scen','🎬🔥','Senaryo & Rol Slotları','Rol + mekân + gizli kural'],
      ['ten','⚡⏳','10 Saniye Kuralı','Filtresiz isteğini gönder'],
      ['tempo','⏳💓','Tempo & Ritim Rehberi','Ortak nefes ve ritim halkası']
    ];
    body.innerHTML = `<p class="mut small center" style="margin-bottom:14px">Burada olan burada kalır 🤫 — çıkınca alan yeniden kilitlenir.</p>
      <div class="p-grid">${items.map((it, i) => `<button class="p-tile ${i === items.length - 1 || it[0] === 'schat' ? 'wide' : ''}" data-p="${it[0]}"><span class="gi">${it[1]}</span><b>${it[2]}</b><small>${it[3]}</small></button>`).join('')}</div>
      <button class="btn ghost full" id="pinChange" style="margin-top:14px">🔑 PIN'i değiştir</button>`;
    $('#pinChange', body).onclick = () => openPin(true);
    $('.p-grid', body).onclick = e => {
      const t = e.target.closest('[data-p]'); if (!t) return;
      ({ schat:pSecretChat, ladder:pLadder, dares:pDares, yhyh:pAllOrNothing, whisper:pWhisper, dice:pDice, pos:pPos, desire:pDesire, hot:pHot, scen:pScen, ten:pTen, tempo:pTempo })[t.dataset.p]();
    };
  });
}
const privPage = (title, render) => openPage(title, render, { back:openPrivateMenu });

/* ---- Gece Zarı ---- */
const DICE = {
  a: ['Öp','Yavaşça okşa','Kulağına fısılda','Masaj yap','Hafifçe ısır','Nefesini hissettir','Parmak uçlarınla dolaş','Burnunu sürt','Dudaklarınla dokun','Sıkıca sarıl'],
  p: ['Boyun','Ense','Kulak memesi','Dudaklar','Omuzlar','Sırt','Bel','Bilekler','Avuç içi','Karın','Diz arkası','Köprücük kemiği'],
  d: ['10 saniye','20 saniye','30 saniye','1 dakika','2 dakika','O "dur" diyene kadar']
};
function pDice(){
  privPage('🎲🔥 Gece Zarı', (body, onClean) => {
    body.innerHTML = `<div class="dice-row"><div class="die" id="dA"><small>Eylem</small><b>?</b></div><div class="die" id="dP"><small>Bölge</small><b>?</b></div><div class="die" id="dD"><small>Süre</small><b>?</b></div></div>
      <button class="btn pink full" id="dRoll">🎲 Zarları At</button><p class="mut small center" id="dBy" style="margin-top:10px"></p>`;
    const ref = R('private/dice'); let cur = null, first = true, anim = null;
    const set = (v) => { $('#dA b', body).textContent = v.a; $('#dP b', body).textContent = v.p; $('#dD b', body).textContent = v.d; };
    const cb = ref.on('value', s => {
      const v = s.val(); if (!v || (cur && cur.id === v.id)) { first = false; return; } cur = v;
      $('#dBy', body).textContent = `${nameOf(v.by)} attı · ${v.by === ME ? nameOf(PARTNER) + ' uygular' : 'sen uygularsın'} 😏`;
      if (first) { first = false; set(v); return; }
      clearInterval(anim); $$('.die', body).forEach(d => d.classList.add('rolling'));
      let n = 0; anim = setInterval(() => { set({ a:pick(DICE.a), p:pick(DICE.p), d:pick(DICE.d) }); if (++n > 12) { clearInterval(anim); set(v); $$('.die', body).forEach(d => d.classList.remove('rolling')); vibrate([20,30,60]); } }, 80);
    });
    onClean(() => { ref.off('value', cb); clearInterval(anim); });
    $('#dRoll', body).onclick = () => ref.set({ a:pick(DICE.a), p:pick(DICE.p), d:pick(DICE.d), by:ME, ts:TS, id:rid() });
  });
}

/* ---- Pozisyon çarkı ---- */
const POS = [
  { n:'Kaşık', t:'Yan yana uzanın, arkadan sarılın. Yavaş tempo, ense öpücükleri ve bol yakınlık.' },
  { n:'Lotus', t:'Karşılıklı, kucak kucağa oturun. Göz teması ve birlikte nefes almak bu anın anahtarı.' },
  { n:'Misyoner', t:'Klasik ve yüz yüze. Parmaklarınızı kenetleyin, öpüşmeyi bırakmayın.' },
  { n:'Üstte O', t:'Kontrol ve tempo onda. Sen ellerinle ve bakışlarınla eşlik et.' },
  { n:'Kelebek', t:'Yatak kenarı ve yastık desteğiyle; konforlu bir yükseklik bulun.' },
  { n:'Kucak', t:'Sandalyede ya da yatak kenarında karşılıklı oturun; sarılmak serbest, acele yasak.' },
  { n:'Makas', t:'Yan yana ve iç içe; yavaş, ritmik ve rahat bir uyum arayın.' },
  { n:'Ayakta', t:'Destek için duvardan yararlanın; kısa ama tutkulu bir an için ideal.' },
  { n:'Ters Kovboy', t:'Kontrol yine onda, bu kez farklı bir açıdan. İletişimi açık tutun.' },
  { n:'Yüzüstü Yıldız', t:'O rahatça uzanır, sen üstten sarılırsın; yavaş, sakin ve yakın.' }
];
const POS_COLORS = ['#c2245f','#962fbf','#d63f7f','#7a2fbf','#b81d55','#8e24aa','#d62976','#6a1b9a','#e0457b','#5e2a9e'];
function pPos(){
  privPage('🎡💋 Keşif & Pozisyon Çarkı', (body, onClean) => {
    body.innerHTML = '<div id="posW"></div><p class="mut small center" style="margin-top:12px">Konfor ve rıza her şeyden önce gelir — beğenmediğinizi atlayın 💕</p>';
    mountWheel($('#posW', body), 'private/position', POS.map((p, i) => ({ label:p.n, color:POS_COLORS[i] })), onClean,
      v => { const p = POS[v.i] || POS[0]; return `<div class="res-card"><span class="badge c">💋 ${esc(p.n)}</span><p>${esc(p.t)}</p><small class="mut">${esc(nameOf(v.by))} çevirdi</small></div>`; },
      () => ({}));
  });
}

/* ---- Arzu eşleşme kartları ---- */
const DESIRES = [
  ['🕯️','Mum ışığında, baştan sona yavaş bir gece'],['🚿','Birlikte uzun bir duş'],['🙈','Göz bağıyla sürpriz dokunuşlar'],['💆','Yağlarla tam vücut masajı'],
  ['💃','Işıklar kapalı, yavaş bir dans'],['🎭','Rol yapma oyunu'],['🍓','Çilek ve çikolatalı tatlı bir oyun'],['🏨','Bir gecelik otel kaçamağı'],
  ['🌙','Gece yarısı sürpriz uyandırma'],['🤫','Telefonda fısıltılı gece sohbeti'],['🪞','Ayna karşısında'],['⏳','20 dakika boyunca sadece öpüşme kuralı'],
  ['🎲','Gece zarına tamamen teslim olmak'],['🛁','Köpüklü küvet'],['🧊','Buz ve sıcaklık oyunu'],['👗','Birbirimize o gecenin kıyafetini seçmek'],
  ['💌','Birbirimize arzu mektubu yazmak'],['🌅','Güne birlikte, acele etmeden başlamak']
];
function pDesire(){
  privPage('🔥🃏 Arzu Eşleşme Kartları', (body, onClean) => {
    body.innerHTML = `<div class="seg" id="deTab"><button data-t="cards" class="on">Kartlar</button><button data-t="match">Eşleşmeler</button></div><div id="deBody"></div>`;
    const ref = R('private/desires'); let data = {}, tab = 'cards';
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
    $('#deTab', body).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; $$('#deTab button', body).forEach(x => x.classList.toggle('on', x === b)); draw(); };
    function draw(){
      const mine = data[ME] || {}, his = data[PARTNER] || {}, el = $('#deBody', body);
      if (tab === 'cards') {
        const idx = DESIRES.findIndex((_, i) => !mine['c' + i]);
        if (idx < 0) { el.innerHTML = `<div class="desire-card"><div class="de">✨</div><b>Tüm kartları cevapladın!</b><span class="mut small">Eşleşmeler sekmesine bak.</span></div><button class="btn sec full" id="deReset" style="margin-top:14px">♻️ Cevaplarımı Sıfırla</button>`; armConfirm($('#deReset', el), () => ref.child(ME).remove()); return; }
        const d = DESIRES[idx];
        el.innerHTML = `<div class="mut small center" style="margin-bottom:8px">${idx + 1} / ${DESIRES.length} · Cevabın sadece eşleşirse görünür</div>
          <div class="desire-card"><div class="de">${d[0]}</div><b>${esc(d[1])}</b></div>
          <div class="choice-row"><button class="btn sec" data-v="no">🙅 Hayır</button><button class="btn sec" data-v="maybe">🤔 Belki</button><button class="btn pink" data-v="yes">🔥 Evet</button></div>`;
        $('.choice-row', el).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; ref.child(`${ME}/c${idx}`).set(b.dataset.v); vibrate(15); };
      } else {
        const ok = v => v === 'yes' || v === 'maybe';
        const ms = DESIRES.map((d, i) => ({ d, a:mine['c' + i], b:his['c' + i] })).filter(x => ok(x.a) && ok(x.b));
        const waiting = DESIRES.filter((_, i) => !his['c' + i]).length;
        el.innerHTML = (ms.length ? ms.map(x => `<div class="match"><span>${x.d[0]}</span><div>${esc(x.d[1])}</div><small>${x.a === 'yes' && x.b === 'yes' ? 'İkiniz de 🔥' : 'Belki 🤔'}</small></div>`).join('') : '<div class="mut center" style="padding:30px 0">Henüz eşleşme yok 👀</div>')
          + `<p class="mut small center" style="margin-top:10px">${esc(nameOf(PARTNER))} ${waiting ? waiting + ' kartı henüz cevaplamadı' : 'tüm kartları cevapladı'}.</p>`;
      }
    }
  });
}

/* ---- Sıcak noktalar haritası ---- */
const SPOTS = [
  ['kulak','Kulak',131,42,1],['dudak','Dudaklar',100,60,1],['ense','Ense',72,72,-1],['boyun','Boyun',106,84,1],
  ['kopru','Köprücük',78,100,-1],['omuz','Omuzlar',142,104,1],['sirt','Sırt',118,138,1],['karin','Karın',100,170,1],
  ['bel','Bel',76,200,-1],['bilek','Bilekler',42,222,1],['avuc','Avuç içi',158,232,-1],['diz','Diz arkası',82,322,-1],['ayak','Ayak bileği',118,374,1]
];
const LV = [ { e:'', c:'#3a3a40', n:'—' }, { e:'🙂', c:'#3797f0', n:'Hoş' }, { e:'🔥', c:'#fb8c00', n:'Çok iyi' }, { e:'❤️‍🔥', c:'#d62976', n:'Favori' } ];
function pHot(){
  privPage('🗺️❤️‍🔥 Sıcak Noktalar', (body, onClean) => {
    body.innerHTML = `<div class="seg" id="hTab"><button data-u="${ME}" class="on">Benim Haritam</button><button data-u="${PARTNER}">${esc(GEN[PARTNER])} Haritası</button></div>
      <div class="legend">${LV.slice(1).map(l => `<span>${l.e} ${l.n}</span>`).join('')}</div><div id="hSvg"></div><p class="mut small center" id="hHint"></p>`;
    const ref = R('private/hotspots'); let data = {}, view = ME;
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
    $('#hTab', body).onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; view = b.dataset.u; $$('#hTab button', body).forEach(x => x.classList.toggle('on', x === b)); draw(); };
    function draw(){
      const d = data[view] || {}, edit = view === ME;
      $('#hHint', body).textContent = edit ? 'Bir bölgeye dokundukça seviye artar (— → 🙂 → 🔥 → ❤️‍🔥).' : `${nameOf(PARTNER)} bu bölgeleri işaretledi. İpucunu al 😉`;
      $('#hSvg', body).innerHTML = `<svg class="body-svg" viewBox="0 0 200 400">
        <g fill="none" stroke="#4a4a55" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="100" cy="45" r="28"/><path d="M92 72 L92 88 M108 72 L108 88"/>
          <path d="M92 88 Q62 90 58 106 L42 228 M108 88 Q138 90 142 106 L158 228"/>
          <path d="M66 106 Q70 160 78 200 Q70 228 72 250 L128 250 Q130 228 122 200 Q130 160 134 106"/>
          <path d="M74 250 L80 390 M98 262 L94 390 M102 262 L106 390 M126 250 L120 390 M98 262 Q100 256 102 262"/>
        </g>
        ${SPOTS.map(([id, name, x, y, side]) => { const l = LV[d[id] || 0]; return `<g class="hs" data-id="${id}">
          <circle cx="${x}" cy="${y}" r="11" fill="${l.c}" stroke="#000" stroke-width="2"/>
          <text x="${x}" y="${y + 0.5}" text-anchor="middle" dominant-baseline="middle" font-size="10">${l.e}</text>
          <text x="${x + side * 15}" y="${y}" text-anchor="${side > 0 ? 'start' : 'end'}" dominant-baseline="middle" font-size="9.5">${name}</text></g>`; }).join('')}
      </svg>`;
      if (edit) $$('.hs', body).forEach(g => g.onclick = () => { const id = g.dataset.id; ref.child(`${ME}/${id}`).set(((d[id] || 0) + 1) % 4); vibrate(12); });
    }
  });
}

/* ---- Senaryo slotları ---- */
const SCEN = {
  r: ['İlk kez tanışan iki yabancı','Otel misafiri & resepsiyonist','Barmen & gecenin son müşterisi','Gizli ajan & hedefi','Masör & müşterisi','Fotoğrafçı & model','Elektrik kesintisinde mahsur kalan komşular','Tesadüfen karşılaşan eski sevgililer','Kaptan & tek yolcusu'],
  m: ['Otel odası','Salon kanepesi','Mutfak','Mum ışıklı yatak odası','Gece balkon','Banyo','Park halindeki araba','Kamp çadırı'],
  k: ['Sadece fısıldayarak konuşmak','İlk 5 dakika eller yasak','Göz teması kesilmeyecek','Gerçek isimler yasak','Işıklar tamamen kapalı','Telefonlar uçak modunda','Sadece tek kelimelik cümleler','Her şey yavaş çekimde','Kazanan bir sonraki senaryoyu seçer']
};
function pScen(){
  privPage('🎬🔥 Senaryo & Rol Slotları', (body, onClean) => {
    body.innerHTML = `<div class="slots"><div class="slot" id="sR"><small>🎭 Rol</small><b>?</b></div><div class="slot" id="sM"><small>📍 Mekân</small><b>?</b></div><div class="slot" id="sK"><small>🤫 Gizli Kural</small><b>?</b></div></div>
      <button class="btn pink full" id="sGo">🎰 Kolu Çek</button><p class="mut small center" id="sBy" style="margin-top:10px"></p>`;
    const ref = R('private/scenario'); let cur = null, first = true, tms = [];
    const put = (id, txt) => { $(id + ' b', body).textContent = txt; };
    const cb = ref.on('value', s => {
      const v = s.val(); if (!v || (cur && cur.id === v.id)) { first = false; return; } cur = v;
      $('#sBy', body).textContent = `${nameOf(v.by)} çekti`;
      if (first) { first = false; put('#sR', v.r); put('#sM', v.m); put('#sK', v.k); return; }
      tms.forEach(clearInterval); tms = [];
      [['#sR', 'r', 900], ['#sM', 'm', 1400], ['#sK', 'k', 1900]].forEach(([id, key, dur]) => {
        const el = $(id, body); el.classList.add('spin'); const st = Date.now();
        const t = setInterval(() => { if (Date.now() - st > dur) { clearInterval(t); el.classList.remove('spin'); put(id, v[key]); vibrate(25); } else put(id, pick(SCEN[key])); }, 70);
        tms.push(t);
      });
    });
    onClean(() => { ref.off('value', cb); tms.forEach(clearInterval); });
    $('#sGo', body).onclick = () => ref.set({ r:pick(SCEN.r), m:pick(SCEN.m), k:pick(SCEN.k), by:ME, ts:TS, id:rid() });
  });
}

/* ---- 10 saniye kuralı ---- */
function pTen(){
  privPage('⚡⏳ 10 Saniye Kuralı', (body, onClean) => {
    body.innerHTML = `<div class="ten-ring" id="tRing"><span id="tNum">10</span></div>
      <p class="mut small center" style="margin-bottom:12px">10 saniyen var. Düşünme, filtreleme — o an aklından geçen isteği yaz. Sohbete bulanık kart olarak gider.</p>
      <textarea id="tTxt" rows="4" placeholder="İçinden geçen…" disabled></textarea>
      <button class="btn pink full" id="tBtn" style="margin-top:12px">⚡ Başla</button>`;
    let timer = null, end = 0, running = false;
    const txt = $('#tTxt', body), btn = $('#tBtn', body);
    const finish = () => {
      clearInterval(timer); running = false; txt.disabled = true;
      const v = txt.value.trim();
      if (v) { sendMsg({ type:'blur', blur:true, tag:'10sn', text:v }); toast('⚡ Sohbete bulanık kart olarak gönderildi'); vibrate([40,40,80]); }
      else toast('Süre doldu — boş gönderilmedi');
      txt.value = ''; btn.textContent = '⚡ Tekrar Başla';
      $('#tNum', body).textContent = '10'; $('#tRing', body).style.setProperty('--p', 100);
    };
    btn.onclick = () => {
      if (running) { finish(); return; }
      running = true; txt.disabled = false; txt.value = ''; txt.focus(); btn.textContent = '📨 Hemen Gönder';
      end = Date.now() + 10000;
      timer = setInterval(() => {
        const left = end - Date.now();
        $('#tNum', body).textContent = Math.max(0, Math.ceil(left / 1000));
        $('#tRing', body).style.setProperty('--p', Math.max(0, left / 100));
        if (left <= 0) finish();
      }, 100);
    };
    onClean(() => clearInterval(timer));
  });
}

/* ---- Tempo & ritim ---- */
const TEMPO = [ { k:'nefes', n:'🌬️ Ortak Nefes' }, { k:'yavas', n:'Yavaş', bpm:50 }, { k:'orta', n:'Orta', bpm:75 }, { k:'hizli', n:'Hızlı', bpm:100 } ];
function pTempo(){
  privPage('⏳💓 Tempo & Ritim', (body, onClean) => {
    body.innerHTML = `<div class="seg" id="tpMode">${TEMPO.map(t => `<button data-k="${t.k}">${t.n}</button>`).join('')}</div>
      <div class="tempo-stage"><div class="tempo-ring" id="tpRing"><div class="tempo-core">💓</div></div><div class="tempo-label" id="tpLabel">Hazır</div></div>
      <button class="btn pink full" id="tpBtn">▶ Başlat</button>
      <p class="mut small center" style="margin-top:12px">Halka ikinizin ekranında aynı anda, aynı ritimde atar. Titreşim destekleyen cihazlarda her vuruşta hafif titreşir.</p>`;
    const ref = R('private/tempo'); let st = { mode:'nefes', on:false, start:0 }, raf = null, lastBeat = -1;
    const ring = $('#tpRing', body), label = $('#tpLabel', body), btn = $('#tpBtn', body);
    const cb = ref.on('value', s => { st = Object.assign({ mode:'nefes', on:false, start:0 }, s.val() || {}); lastBeat = -1; ui(); });
    function ui(){
      $$('#tpMode button', body).forEach(b => b.classList.toggle('on', b.dataset.k === st.mode));
      btn.textContent = st.on ? '⏹ Durdur' : '▶ Başlat';
      if (!st.on) { ring.style.transform = 'scale(.6)'; label.textContent = 'Hazır'; }
    }
    function loop(){
      raf = requestAnimationFrame(loop);
      if (!st.on || !st.start) return;
      const t = Math.max(0, now() - st.start), mode = TEMPO.find(x => x.k === st.mode) || TEMPO[0];
      if (mode.k === 'nefes') {
        const P = 8000, ph = (t % P) / P, half = Math.floor(t / (P / 2));
        const e = ph < 0.5 ? ph * 2 : 2 - ph * 2, ease = 0.5 - Math.cos(e * Math.PI) / 2;
        ring.style.transform = `scale(${(0.55 + 0.45 * ease).toFixed(3)})`;
        label.textContent = ph < 0.5 ? 'Nefes al… 4' : 'Nefes ver… 4';
        if (half !== lastBeat) { lastBeat = half; if (!document.hidden) vibrate(ph < 0.5 ? 60 : 25); }
      } else {
        const P = 60000 / mode.bpm, ph = (t % P) / P, beat = Math.floor(t / P);
        ring.style.transform = `scale(${(1 - 0.3 * Math.min(1, ph * 2.2)).toFixed(3)})`;
        label.textContent = `${mode.n} · ${mode.bpm} vuruş/dk`;
        if (beat !== lastBeat) { lastBeat = beat; if (!document.hidden) vibrate(45); }
      }
    }
    loop();
    onClean(() => { ref.off('value', cb); cancelAnimationFrame(raf); });
    $('#tpMode', body).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; ref.set({ mode:b.dataset.k, on:st.on, start:st.on ? TS : 0, by:ME }); };
    btn.onclick = () => ref.set({ mode:st.mode, on:!st.on, start:!st.on ? TS : 0, by:ME });
  });
}


/* =========================================================
   10. ORTAK BİTKİ
   ========================================================= */
const PLANT_STAGES = [ {xp:0,n:'Lilyum Soğanı'}, {xp:30,n:'Filiz'}, {xp:100,n:'Fide'}, {xp:220,n:'Genç Lilyum'}, {xp:400,n:'Tomurcuk'}, {xp:650,n:'Lilyum Açtı'}, {xp:1000,n:'Lilyum Demeti'} ];
const WATER_CD = 8 * 3600e3, LOVE_CD = 12 * 3600e3;
function plantStage(xp){ let i = 0; PLANT_STAGES.forEach((s, k) => { if (xp >= s.xp) i = k; }); return i; }
function plantMood(p){ const h = (now() - ((p && (p.lastWater || p.born)) || now())) / 3600e3; return h < 30 ? 'happy' : h < 60 ? 'thirsty' : 'wilted'; }
function fmtLeft(ms){ const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + ' sa ' + (m % 60) + ' dk' : m + ' dk'; }
function leafPath(size){ return `M0 0 C ${size * .3} ${-size * .13}, ${size * .78} ${-size * .1}, ${size} 0 C ${size * .78} ${size * .08}, ${size * .3} ${size * .11}, 0 0 Z`; }
function lilyBloom(x, y, r, wilt, rot = 0){
  const pf = wilt ? '#e9dfc9' : '#ffffff', ps = wilt ? '#b9a98a' : '#c9c9cf';
  const pet = (a, R, w) => `<path d="M0 1 C ${w} ${-R * .3}, ${w * .9} ${-R * .75}, 0 ${-R} C ${-w * .9} ${-R * .75}, ${-w} ${-R * .3}, 0 1 Z" transform="rotate(${a})" fill="${pf}" stroke="${ps}" stroke-width="1"/>`;
  let o = `<g transform="translate(${x} ${y}) rotate(${rot}) ${wilt ? 'scale(.85)' : ''}">`;
  [0, 120, 240].forEach(a => o += pet(a, r * 1.15, r * .38));
  [60, 180, 300].forEach(a => o += pet(a, r * 1.05, r * .42));
  o += `<circle r="${(r * .22).toFixed(1)}" fill="#f4f7e8"/>`;
  for (let k = 0; k < 6; k++) { const a = (30 + k * 60) * Math.PI / 180, L = r * .62; o += `<line x1="0" y1="0" x2="${(Math.sin(a) * L).toFixed(1)}" y2="${(-Math.cos(a) * L).toFixed(1)}" stroke="#9aa56a" stroke-width=".8"/><ellipse cx="${(Math.sin(a) * L).toFixed(1)}" cy="${(-Math.cos(a) * L).toFixed(1)}" rx="1.5" ry="1" fill="#8a4a22"/>`; }
  return o + '</g>';
}
function lilyBud(x, y, h, open){ return `<path d="M${x} ${y} C ${x + h * .32} ${y - h * .35}, ${x + h * .18} ${y - h * .85}, ${x} ${y - h} C ${x - h * .18} ${y - h * .85}, ${x - h * .32} ${y - h * .35}, ${x} ${y} Z" fill="${open ? '#f6f8ee' : '#d9ebc4'}" stroke="#9fbf82" stroke-width="1"/>`; }
function plantSVG(stage, mood){
  const wilt = mood === 'wilted', thirsty = mood === 'thirsty';
  const leafC = wilt ? '#a89a4a' : thirsty ? '#7fae4e' : '#4caf50', stemC = wilt ? '#8c7f3a' : '#2e7d32';
  const stemH = [0, 26, 46, 66, 82, 92, 100][stage], topY = 160 - stemH;
  let g = '';
  const stem = (x0, x1, top, w) => `<path d="M${x0} 160 C ${x0 - 2} ${160 - (160 - top) * .45}, ${x1 + 2} ${160 - (160 - top) * .75}, ${x1} ${top}" stroke="${stemC}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const leaves = (x, top, n, size) => { let o = ''; const h = 160 - top; for (let i = 0; i < n; i++) { const y = 160 - (i + 1) * (h / (n + 1.3)), right = i % 2 === 0, rot = right ? (wilt ? 40 : -38) : (wilt ? 140 : -142); o += `<path d="${leafPath(size * (1 - i * .05))}" fill="${i % 3 === 1 ? stemC : leafC}" transform="translate(${x} ${y.toFixed(1)}) rotate(${rot})"/>`; } return o; };
  if (stage === 0) {
    g = `<path d="M92 160 C 92 150, 97 146, 100 140 C 103 146, 108 150, 108 160 Z" fill="#e6d3b0" stroke="#b89b6a" stroke-width="1.2"/><path d="M100 141 q1 -7 5 -10" stroke="${leafC}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else {
    g += stem(100, 100, topY, (2 + stage * .55).toFixed(1));
    g += leaves(100, topY, Math.min(stage * 2 + 1, 11), 16 + stage * 2.2);
    if (stage === 1) g += `<path d="${leafPath(14)}" fill="${leafC}" transform="translate(100 ${topY}) rotate(-70)"/><path d="${leafPath(14)}" fill="${leafC}" transform="translate(100 ${topY}) rotate(-110)"/>`;
    if (stage === 4) g += lilyBud(100, topY + 2, 22, false) + lilyBud(96, topY + 14, 15, false).replace('<path', '<path transform="rotate(-25 96 ' + (topY + 14) + ')"');
    if (stage === 5) g += lilyBloom(100, topY - 10, 15, wilt) + `<path d="M100 ${topY + 18} Q 112 ${topY + 10} 116 ${topY}" stroke="${stemC}" stroke-width="2" fill="none"/>` + lilyBud(116, topY + 1, 16, false).replace('<path', `<path transform="rotate(20 116 ${topY + 1})"`);
    if (stage >= 6) {
      g += `<path d="M100 ${topY + 34} Q 80 ${topY + 22} 70 ${topY + 10}" stroke="${stemC}" stroke-width="3" fill="none"/><path d="M100 ${topY + 44} Q 122 ${topY + 34} 132 ${topY + 20}" stroke="${stemC}" stroke-width="3" fill="none"/>`;
      g += lilyBloom(70, topY + 4, 12, wilt, -20) + lilyBloom(132, topY + 14, 12, wilt, 18) + lilyBloom(100, topY - 10, 16, wilt);
      g += lilyBud(84, topY + 26, 13, true).replace('<path', `<path transform="rotate(-35 84 ${topY + 26})"`);
      if (!wilt) g += `<text x="48" y="${topY - 6}" font-size="12">✨</text><text x="140" y="${topY - 12}" font-size="11">💖</text>`;
    }
  }
  const pot = `<path d="M62 168 L138 168 L130 212 L70 212 Z" fill="#c8693b"/><rect x="56" y="158" width="88" height="14" rx="4" fill="#d9784a"/><ellipse cx="100" cy="160" rx="40" ry="4" fill="#5d3a22"/><text x="100" y="196" text-anchor="middle" font-size="13">☀️🌙</text>`;
  return `<svg viewBox="0 0 200 220" class="plant-svg ${wilt ? 'wilt' : ''}"><g class="sway">${g}</g>${pot}</svg>`;
}
function renderPlant(){ ['#plantCard', '#plantPage'].forEach(sel => { const el = $(sel); if (el) renderPlantInto(el); }); }
function renderPlantInto(el){
  if (!el || !ME) return;
  const p = S.plant;
  if (!p) {
    el.innerHTML = `<div class="card-h"><span>🌸 Ortak Lilyumumuz</span></div><div class="plant-wrap">${plantSVG(0, 'happy')}</div>
      <p class="mut small center" style="margin:6px 0 12px">Birlikte bir lilyum soğanı dikin; sulayıp sevgi verdikçe büyüyüp çiçek açsın.</p><button class="btn green full" data-act="plant-start">🌱 Lilyumu Dik</button>`;
    return;
  }
  const xp = p.xp || 0, st = plantStage(xp), mood = plantMood(p), next = PLANT_STAGES[st + 1];
  const prog = next ? Math.round((xp - PLANT_STAGES[st].xp) / (next.xp - PLANT_STAGES[st].xp) * 100) : 100;
  const moodTxt = { happy:'😊 Mutlu', thirsty:'🥵 Susadı', wilted:'🥀 Soluyor — acil su!' }[mood];
  const cd = k => { const c = k === 'water' ? WATER_CD : LOVE_CD, left = c - (now() - ((p[k] || {})[ME] || 0)); return left > 0 ? fmtLeft(left) + ' sonra' : 'hazır'; };
  const ageD = Math.max(0, Math.floor((now() - (p.born || now())) / 864e5));
  const log = toArr(p.log).slice(-3).reverse().map(l => `<span>${l.a === 'water' ? '💧' : '💕'} ${esc(nameOf(l.u))} ${l.a === 'water' ? 'suladı' : 'sevgi verdi'} · +${l.g} XP · ${fmtShort(l.ts)}</span>`).join('');
  el.innerHTML = `<div class="card-h"><span>🌸 ${esc(p.name || 'Ortak Lilyumumuz')}</span><button class="mini-btn" data-act="plant-name">✏️</button></div>
    <div class="plant-wrap">${plantSVG(st, mood)}<div class="plant-fx"></div></div>
    <div class="plant-meta"><b>${PLANT_STAGES[st].n}</b><span class="mut small">${moodTxt} · ${ageD} günlük</span></div>
    <div class="pbar"><i style="width:${prog}%"></i></div>
    <div class="mut small" style="margin-bottom:12px">${next ? `${xp} XP · ${next.n} için ${next.xp - xp} XP kaldı` : `${xp} XP · En son aşamaya ulaştınız 💖`}</div>
    <div class="row2"><button class="btn sec act-btn" data-act="water">💧 Sula<small>${cd('water')}</small></button><button class="btn sec act-btn" data-act="love">💕 Sevgi Ver<small>${cd('love')}</small></button></div>
    <div class="plant-log">${log}</div>
    <p class="mut small" style="margin-top:8px">İkiniz de aynı gün sularsanız +15 bonus XP 💧💧</p>`;
}
function plantFx(ch, up){
  $$('.plant-fx').forEach(fx => {
  for (let i = 0; i < 7; i++) { const e = document.createElement('span'); e.textContent = ch; if (up) e.className = 'up'; e.style.left = (35 + Math.random() * 30) + '%'; e.style.animationDelay = (i * .08) + 's'; fx.appendChild(e); setTimeout(() => e.remove(), 1800); }
  });
}
function plantAct(kind){
  const p = S.plant || {}; const cd = kind === 'water' ? WATER_CD : LOVE_CD;
  const last = (p[kind] || {})[ME] || 0;
  if (now() - last < cd) { toast(`${kind === 'water' ? '💧 Sulamak' : '💕 Sevgi vermek'} için ${fmtLeft(cd - (now() - last))} beklemelisin`); return; }
  const prevStage = plantStage(p.xp || 0);
  R('plant').transaction(c => {
    if (!c) return;
    const t = now(); c[kind] = c[kind] || {};
    if (t - (c[kind][ME] || 0) < cd) return;
    c[kind][ME] = t;
    let gain = kind === 'water' ? 10 : 5;
    if (kind === 'water') { c.lastWater = t; const dk = dayKey(t); if (dayKey((c.water || {})[PARTNER] || 0) === dk && c.bonusDay !== dk) { gain += 15; c.bonusDay = dk; } }
    c.xp = (c.xp || 0) + gain;
    const log = toArr(c.log); log.push({ u:ME, a:kind, g:gain, ts:t }); c.log = log.slice(-6);
    return c;
  }).then(r => {
    if (!r.committed) return;
    plantFx(kind === 'water' ? '💧' : '💕', kind !== 'water'); vibrate(20);
    const v = r.snapshot.val(); if (v && plantStage(v.xp) > prevStage) { toast(`🌸 Lilyumunuz büyüdü: ${PLANT_STAGES[plantStage(v.xp)].n}!`); confetti(['🌱','🌸','💚','✨'], 24); }
  });
}
function plantClick(e){
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'plant-start') R('plant').set({ name:'Minik Lilyum', xp:0, born:now(), lastWater:now(), log:[{ u:ME, a:'water', g:0, ts:now() }] });
  if (a.dataset.act === 'water') plantAct('water');
  if (a.dataset.act === 'love') plantAct('love');
  if (a.dataset.act === 'plant-name') openSheet(`<h3>🪴 Bitkinin Adı</h3><div class="stack"><input id="pnIn" maxlength="24" value="${esc((S.plant || {}).name || '')}"><button class="btn full" id="pnSave">Kaydet</button></div>`, b => {
    $('#pnSave', b).onclick = () => { const v = $('#pnIn', b).value.trim(); if (v) R('plant/name').set(v); closeSheet(); };
  });
}
$('#plantCard').addEventListener('click', plantClick);

/* =========================================================
   11. ÖZEL GÜNLER
   ========================================================= */
const MONTHS_TR = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const parseD = d => { const [y, m, dd] = String(d).split('-').map(Number); return new Date(y, m - 1, dd); };
const today0 = () => { const t = new Date(now()); t.setHours(0, 0, 0, 0); return t; };
const dDiff = (a, b) => Math.round((b - a) / 864e5);
const fmtDate = d => d.getDate() + ' ' + MONTHS_TR[d.getMonth()] + ' ' + d.getFullYear();
const dim = (y, m) => new Date(y, m + 1, 0).getDate();
function nextYearly(ds, from){ const o = parseD(ds); let t = new Date(from.getFullYear(), o.getMonth(), Math.min(o.getDate(), dim(from.getFullYear(), o.getMonth()))); if (t < from) t = new Date(from.getFullYear() + 1, o.getMonth(), Math.min(o.getDate(), dim(from.getFullYear() + 1, o.getMonth()))); return t; }
function specialEvents(){
  const T = today0(), ev = [], sp = S.special || {}, c = sp.core || {};
  for (const u of ['arda','yagmur']) {
    const bd = c[u + 'Bd']; if (!bd) continue;
    const n = nextYearly(bd, T), age = n.getFullYear() - parseD(bd).getFullYear();
    ev.push({ e:'🎂', name:`${GEN[u]} doğum günü`, sub:`${age} yaşına giriyor · ${fmtDate(n)}`, date:n, days:dDiff(T, n), key:'bd_' + u });
  }
  if (c.together) {
    const st = parseD(c.together);
    if (st <= T) {
      const yn = nextYearly(c.together, T), yrs = yn.getFullYear() - st.getFullYear();
      if (yrs >= 1) ev.push({ e:'💍', name:`${yrs}. yıl dönümümüz`, sub:fmtDate(yn), date:yn, days:dDiff(T, yn), key:'yd' });
      let y = T.getFullYear(), m = T.getMonth();
      let md = new Date(y, m, Math.min(st.getDate(), dim(y, m)));
      if (md < T) { m++; if (m > 11) { m = 0; y++; } md = new Date(y, m, Math.min(st.getDate(), dim(y, m))); }
      const months = (md.getFullYear() - st.getFullYear()) * 12 + md.getMonth() - st.getMonth();
      if (months >= 1 && months % 12 !== 0) ev.push({ e:'🌙', name:`${months}. ay dönümümüz`, sub:fmtDate(md), date:md, days:dDiff(T, md), key:'md' });
      const togetherDays = dDiff(st, T);
      const M = [100,200,300,365,400,500,600,700,730,800,900,1000,1095,1500,2000,2500,3000].find(x => x >= togetherDays);
      if (M) { const d = new Date(st); d.setDate(d.getDate() + M); ev.push({ e:'✨', name:`${M}. günümüz`, sub:fmtDate(d), date:d, days:dDiff(T, d), key:'ms' }); }
    }
  }
  Object.entries(sp.custom || {}).forEach(([id, x]) => {
    if (!x || !x.date) return;
    const d = x.yearly ? nextYearly(x.date, T) : parseD(x.date); const days = dDiff(T, d);
    if (days < 0) return;
    ev.push({ e:x.emoji || '⭐', name:x.name || 'Özel gün', sub:fmtDate(d) + (x.yearly ? ' · her yıl' : ''), date:d, days, key:'c_' + id });
  });
  return ev.sort((a, b) => a.days - b.days);
}
function renderSpecial(){
  const el = $('#specialCard'); if (!el || !ME) return;
  const c = (S.special || {}).core || {};
  if (!c.together && !c.ardaBd && !c.yagmurBd && !Object.keys((S.special || {}).custom || {}).length) {
    el.innerHTML = `<div class="card-h"><span>📅 Özel Günlerimiz</span></div><p class="mut small" style="margin-bottom:12px">Doğum günlerinizi ve çıkma tarihinizi ekleyin; geri sayımlar, ay dönümleri ve kutlamalar burada görünsün.</p><button class="btn full" data-act="sd-edit">➕ Özel Günleri Ekle</button>`;
    return;
  }
  const ev = specialEvents(), T = today0();
  let hero = '';
  if (c.together) { const st = parseD(c.together), n = dDiff(st, T); hero = n >= 0 ? `<div class="sd-hero"><div class="num">${n}</div><b>gündür birlikteyiz 💞</b><br><small>${fmtDate(st)} tarihinden beri</small></div>` : `<div class="sd-hero"><div class="num">${-n}</div><b>gün sonra başlıyoruz</b></div>`; }
  const todays = ev.filter(x => x.days === 0);
  const todayHTML = todays.map(x => `<div class="sd-today">${x.e} Bugün ${esc(x.name)}! 🎉</div>`).join('');
  todays.forEach(x => { const k = 'dh_cel_' + x.key + '_' + dayKey(now()); try { if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); setTimeout(() => confetti(['🎂','🎉','💖','✨','🎈'], 40), 400); } } catch(e){} });
  const rows = ev.filter(x => x.days > 0).slice(0, 5).map(x => `<div class="sd-row"><span class="e">${x.e}</span><div><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></div><span class="d">${x.days === 1 ? 'Yarın' : x.days}<small>${x.days === 1 ? '' : 'gün'}</small></span></div>`).join('');
  el.innerHTML = `<div class="card-h"><span>📅 Özel Günlerimiz</span><button class="mini-btn" data-act="sd-edit">✏️ Düzenle</button></div>${hero}${todayHTML}${rows}`;
}
function openSpecialSheet(){
  const sp = S.special || {}, c = sp.core || {};
  const customHTML = () => Object.entries((S.special || {}).custom || {}).map(([id, x]) => `<div class="sd-custom"><b>${esc(x.emoji || '⭐')}</b><span>${esc(x.name)} · ${esc(x.date)}${x.yearly ? ' · her yıl' : ''}</span><button class="mini-btn" data-del="${esc(id)}">🗑️</button></div>`).join('') || '<div class="mut small">Henüz eklenmedi</div>';
  openSheet(`<h3>📅 Özel Günler</h3><div class="stack sd-edit">
    <label>☀️ Arda'nın doğum günü</label><input type="date" id="sdA" value="${esc(c.ardaBd || '')}">
    <label>🌙 Yağmur'un doğum günü</label><input type="date" id="sdY" value="${esc(c.yagmurBd || '')}">
    <label>💞 Çıkma tarihimiz</label><input type="date" id="sdT" value="${esc(c.together || '')}">
    <button class="btn full" id="sdSave">Kaydet</button>
    <div class="divider" style="margin:8px 0"></div>
    <b>Diğer özel günler</b><div id="sdList" class="stack">${customHTML()}</div>
    <div class="row"><input id="sdE" maxlength="2" placeholder="⭐" style="width:60px;text-align:center"><input id="sdN" maxlength="40" placeholder="Örn. İlk buluşmamız"></div>
    <input type="date" id="sdD"><label class="chk"><input type="checkbox" id="sdYr" checked> Her yıl tekrarla</label>
    <button class="btn sec full" id="sdAdd">➕ Ekle</button></div>`, b => {
    $('#sdSave', b).onclick = () => { R('special/core').set({ ardaBd:$('#sdA', b).value || null, yagmurBd:$('#sdY', b).value || null, together:$('#sdT', b).value || null }); toast('Özel günler kaydedildi 💞'); closeSheet(); };
    $('#sdAdd', b).onclick = () => {
      const n = $('#sdN', b).value.trim(), d = $('#sdD', b).value;
      if (!n || !d) { toast('İsim ve tarih gir'); return; }
      R('special/custom').push({ name:n, date:d, emoji:$('#sdE', b).value.trim() || '⭐', yearly:$('#sdYr', b).checked }).then(() => { $('#sdList', b).innerHTML = customHTML(); });
      $('#sdN', b).value = ''; $('#sdD', b).value = ''; $('#sdE', b).value = '';
    };
    $('#sdList', b).onclick = e => { const d = e.target.closest('[data-del]'); if (d) R('special/custom/' + d.dataset.del).remove().then(() => { $('#sdList', b).innerHTML = customHTML(); }); };
  });
}
$('#specialCard').addEventListener('click', e => { if (e.target.closest('[data-act="sd-edit"]')) openSpecialSheet(); });

/* =========================================================
   12. WEBRTC – ORTAK ALTYAPI
   ========================================================= */
const ICE_BASE = [{ urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302'] }];
// TURN sunucusu kodda değil, veritabanında tutulur: <oda>/config/turn = { urls, username, credential } veya bunların listesi
let TURN_CACHE = null;
async function ensureIce(){
  if (TURN_CACHE && TURN_CACHE.until > Date.now() + 120000) return;
  try { const j = await Promise.race([workerCall('/turn', {}), new Promise((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), 4000))]); if (j && Array.isArray(j.iceServers)) TURN_CACHE = { servers:j.iceServers, until:j.until || Date.now() + 3600e3 }; else if (j && j.limit) toast('📶 Bugünkü yedek bağlantı (TURN) sınırı doldu — arama doğrudan bağlanmayı deneyecek', 4000); }
  catch(e) { console.warn('TURN alınamadı', e); }
}
function iceServers(){ const t = (S.config || {}).turn; if (TURN_CACHE && TURN_CACHE.until > Date.now()) return ICE_BASE.concat(TURN_CACHE.servers); const extra = Array.isArray(t) ? t : (t && t.urls ? [t] : []); return ICE_BASE.concat(extra); }
async function getMedia(video, facing){
  return navigator.mediaDevices.getUserMedia({
    audio:{ echoCancellation:true, noiseSuppression:true, autoGainControl:true },
    video: video ? { facingMode:facing || 'user', width:{ ideal:720 }, height:{ ideal:1280 } } : false
  });
}
const stopStream = st => { if (st) st.getTracks().forEach(t => t.stop()); };
function rtcLink({ path, initiator, stream, onRemote, onState }){
  const pc = new RTCPeerConnection({ iceServers:iceServers() });
  stream.getTracks().forEach(t => pc.addTrack(t, stream));
  const fallback = new MediaStream();
  pc.ontrack = e => { if (e.streams && e.streams[0]) onRemote(e.streams[0]); else { fallback.addTrack(e.track); onRemote(fallback); } };
  pc.onconnectionstatechange = () => onState && onState(pc.connectionState);
  const sig = R(path), mine = sig.child('ice_' + ME), theirs = sig.child('ice_' + PARTNER);
  let closed = false, pending = [];
  pc.onicecandidate = e => { if (e.candidate && !closed) mine.push(JSON.parse(JSON.stringify(e.candidate.toJSON()))); };
  const addIce = c => pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
  const onIce = s => { const c = s.val(); if (!c) return; if (pc.remoteDescription) addIce(c); else pending.push(c); };
  const flush = () => { pending.forEach(addIce); pending = []; };
  theirs.on('child_added', onIce);
  let descRef, onDesc;
  if (initiator) {
    (async () => { try { const o = await pc.createOffer(); await pc.setLocalDescription(o); if (!closed) sig.child('offer').set({ type:o.type, sdp:o.sdp }); } catch(e){ console.warn(e); } })();
    descRef = sig.child('answer');
    onDesc = async s => { const a = s.val(); if (!a || closed || pc.currentRemoteDescription) return; try { await pc.setRemoteDescription(a); flush(); } catch(e){ console.warn(e); } };
  } else {
    descRef = sig.child('offer');
    onDesc = async s => { const o = s.val(); if (!o || closed || pc.remoteDescription) return; try { await pc.setRemoteDescription(o); flush(); const a = await pc.createAnswer(); await pc.setLocalDescription(a); if (!closed) sig.child('answer').set({ type:a.type, sdp:a.sdp }); } catch(e){ console.warn(e); } };
  }
  descRef.on('value', onDesc);
  return { pc, close(){ closed = true; theirs.off('child_added', onIce); descRef.off('value', onDesc); try { pc.close(); } catch(e){} } };
}
let AC = null;
function audioCtx(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch(e){} return AC; }
function speakMeter(stream, cb){
  try {
    const ac = audioCtx(); if (!ac || !stream.getAudioTracks().length) return () => {};
    const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser(); an.fftSize = 512; src.connect(an);
    const d = new Uint8Array(an.fftSize);
    const iv = setInterval(() => { an.getByteTimeDomainData(d); let sum = 0; for (const v of d) { const x = (v - 128) / 128; sum += x * x; } cb(Math.sqrt(sum / d.length) > 0.035); }, 120);
    return () => { clearInterval(iv); try { src.disconnect(); } catch(e){} cb(false); };
  } catch(e) { return () => {}; }
}
let toneIv = null;
function playTone(kind){
  stopTone();
  const beep = () => {
    const ac = audioCtx(); if (ac) try {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.frequency.value = kind === 'ring' ? 784 : kind === 'join' ? 660 : 425; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'join' ? 0.25 : 0.9));
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1);
    } catch(e){}
    if (kind === 'ring') vibrate([500, 300, 500]);
  };
  beep();
  if (kind === 'ring' || kind === 'back') toneIv = setInterval(beep, kind === 'ring' ? 2200 : 3000);
}
function stopTone(){ clearInterval(toneIv); toneIv = null; vibrate(0); }
const playEl = (el, st) => { el.srcObject = st; const pr = el.play(); if (pr) pr.catch(() => {}); };

/* =========================================================
   13. SESLİ / GÖRÜNTÜLÜ ARAMA
   ========================================================= */
let CALL = null, INCOMING = null;
async function startCall(type){
  if (CALL || INCOMING) return;
  if (VOICE) { toast('Önce ses odasından çık'); return; }
  if (!window.RTCPeerConnection || !navigator.mediaDevices) { toast('Bu tarayıcı aramayı desteklemiyor'); return; }
  let local;
  const iceP = ensureIce();
  try { local = await getMedia(type === 'video'); } catch(e) { toast(type === 'video' ? 'Kamera ve mikrofon izni gerekli' : 'Mikrofon izni gerekli'); return; }
  await iceP;
  const id = rid() + rid();
  CALL = { id, type, role:'caller', local, state:'ringing', facing:'user', muted:false, camOff:false };
  await R('callsig').remove().catch(() => {});
  if (!CALL || CALL.id !== id) { stopStream(local); return; }
  R('call').set({ id, from:ME, to:PARTNER, type, state:'ringing', ts:TS, facing:{ [ME]:'user' } });
  pushTo(PARTNER, { title:`${nameOf(ME)} arıyor`, body:type === 'video' ? '📹 Görüntülü arama — açmak için dokun' : '📞 Sesli arama — açmak için dokun', tag:'call', url:'./' });
  R('call').onDisconnect().update({ state:'ended' });
  CALL.link = rtcLink({ path:'callsig/' + id, initiator:true, stream:local, onRemote:onCallRemote, onState:onCallConn });
  playTone('back');
  CALL.timeout = setTimeout(() => { if (CALL && CALL.id === id && CALL.state === 'ringing') { R('call').update({ state:'missed' }); toast(`${nameOf(PARTNER)} cevap vermedi`); endCall(false); } }, 45000);
  showCallScreen();
}
function onCallRemote(st){ if (!CALL) return; CALL.remote = st; if (CALL.type === 'video') playEl($('#remoteVideo'), st); else playEl($('#remoteAudio'), st); }
function onCallConn(state){
  if (!CALL) return;
  CALL.conn = state;
  if (state === 'failed') { toast('Bağlantı kurulamadı — ağ engeli olabilir'); endCall(true); return; }
  updateCallUI();
}
function onCallData(c){
  S.call = c;
  if (INCOMING && (!c || c.id !== INCOMING.id || c.state !== 'ringing')) { INCOMING = null; stopTone(); if (!CALL) hideCallScreen(); }
  if (!c) { if (CALL) endCall(false); return; }
  if (!CALL) {
    if (c.to === ME && c.state === 'ringing' && Math.abs(now() - (c.ts || 0)) < 45000 && !INCOMING) showIncoming(c);
    return;
  }
  if (c.id !== CALL.id) return;
  if (c.state === 'accepted' && CALL.role === 'caller' && CALL.state !== 'active') { CALL.state = 'active'; CALL.startedAt = Date.now(); stopTone(); clearTimeout(CALL.timeout); updateCallUI(); }
  if (['ended','declined','cancelled','missed'].includes(c.state)) { if (c.state === 'declined' && CALL.role === 'caller') toast('Arama reddedildi'); endCall(false); }
}
function showIncoming(c){
  INCOMING = c;
  notify(`${nameOf(c.from)} arıyor`, c.type === 'video' ? '📹 Görüntülü arama' : '📞 Sesli arama', 'call');
  if (VOICE) toast(`📞 ${nameOf(c.from)} arıyor`);
  playTone('ring');
  showCallScreen();
}
async function acceptCall(){
  const c = INCOMING; if (!c) return;
  INCOMING = null; stopTone();
  if (VOICE) leaveVoice();
  const iceP = ensureIce();
  let local;
  try { local = await getMedia(c.type === 'video'); } catch(e) { toast('Mikrofon/kamera izni gerekli'); R('call').update({ state:'declined' }); hideCallScreen(); return; }
  await iceP;
  CALL = { id:c.id, type:c.type, role:'callee', local, state:'active', startedAt:Date.now(), facing:'user', muted:false, camOff:false };
  CALL.link = rtcLink({ path:'callsig/' + c.id, initiator:false, stream:local, onRemote:onCallRemote, onState:onCallConn });
  R('call').update({ state:'accepted', ['facing/' + ME]:'user' });
  R('call').onDisconnect().update({ state:'ended' });
  showCallScreen();
}
function declineCall(){ if (!INCOMING) return; R('call').update({ state:'declined' }); INCOMING = null; stopTone(); hideCallScreen(); }
function endCall(byMe){
  if (!CALL) { if (!INCOMING) hideCallScreen(); return; }
  const c = CALL; CALL = null;
  clearTimeout(c.timeout); stopTone();
  if (byMe) R('call').update({ state:c.state === 'active' ? 'ended' : (c.role === 'caller' ? 'cancelled' : 'declined') });
  R('call').onDisconnect().cancel();
  if (c.role === 'caller' && !c.logged) { c.logged = true; const dur = c.startedAt ? (Date.now() - c.startedAt) / 1000 : 0; sendMsg({ type:'call', callType:c.type, callDur:Math.round(dur), callMissed:!c.startedAt, text:'' }, { noReply:true }); }
  if (c.link) c.link.close();
  stopStream(c.local);
  $('#remoteVideo').srcObject = null; $('#remoteAudio').srcObject = null; $('#localVideo').srcObject = null;
  hideCallScreen();
  if (c.role === 'caller') setTimeout(() => R('callsig/' + c.id).remove(), 2000);
}
function showCallScreen(){ $('#callScreen').classList.remove('hidden'); updateCallUI(); }
function hideCallScreen(){ $('#callScreen').classList.add('hidden'); $('#callScreen').className = 'call-screen hidden'; }
function updateCallUI(){
  const scr = $('#callScreen'); if (scr.classList.contains('hidden')) return;
  const c = CALL, inc = INCOMING, type = c ? c.type : inc ? inc.type : 'audio';
  const who = c ? PARTNER : inc ? inc.from : PARTNER;
  scr.className = 'call-screen ' + (type === 'video' ? 'video ' : '') + (c && type === 'video' ? 'cam ' : '') + (c && c.state === 'active' ? 'live' : '');
  $('#callAv').innerHTML = avatar(who, 'xl');
  $('#callName').textContent = nameOf(who);
  let status = '';
  if (inc && !c) status = type === 'video' ? '📹 Görüntülü arama geliyor…' : '📞 Sesli arama geliyor…';
  else if (c && c.state === 'ringing') status = 'Çalıyor…';
  else if (c) status = (c.conn && c.conn !== 'connected' ? (c.conn === 'disconnected' ? 'Bağlantı zayıf… ' : 'Bağlanıyor… ') : '') + fmtDur((Date.now() - c.startedAt) / 1000);
  $('#callStatus').textContent = status;
  if (c && c.type === 'video' && $('#localVideo').srcObject !== c.local) playEl($('#localVideo'), c.local);
  const acts = $('#callActions');
  const sig = (inc && !c ? 'inc' : 'act') + (c ? [c.muted, c.camOff, c.type].join() : '');
  if (acts.dataset.sig === sig) return;
  acts.dataset.sig = sig;
  if (inc && !c) acts.innerHTML = `<button class="end" data-c="decline">✖️</button><button class="acc" data-c="accept">${type === 'video' ? '📹' : '📞'}</button>`;
  else if (c) acts.innerHTML = `<button data-c="mute" class="${c.muted ? 'off' : ''}">${c.muted ? '🔇' : '🎙️'}</button>${c.type === 'video' ? `<button data-c="cam" class="${c.camOff ? 'off' : ''}">${c.camOff ? '🚫' : '📷'}</button><button data-c="flip">🔄</button>` : ''}<button class="end" data-c="end">📵</button>`;
}
$('#callActions').addEventListener('click', async e => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  const k = b.dataset.c, c = CALL;
  if (k === 'accept') acceptCall();
  if (k === 'decline') declineCall();
  if (k === 'end') endCall(true);
  if (k === 'mute' && c) { c.muted = !c.muted; c.local.getAudioTracks().forEach(t => t.enabled = !c.muted); updateCallUI(); }
  if (k === 'cam' && c) { c.camOff = !c.camOff; c.local.getVideoTracks().forEach(t => t.enabled = !c.camOff); updateCallUI(); }
  if (k === 'flip' && c && c.link) {
    try {
      c.facing = c.facing === 'environment' ? 'user' : 'environment';
      const ns = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:c.facing } });
      const nt = ns.getVideoTracks()[0];
      const sender = c.link.pc.getSenders().find(x => x.track && x.track.kind === 'video');
      if (sender) await sender.replaceTrack(nt);
      const old = c.local.getVideoTracks()[0]; if (old) { c.local.removeTrack(old); old.stop(); }
      c.local.addTrack(nt); $('#localVideo').style.transform = c.facing === 'user' ? 'scaleX(-1)' : 'none'; R('call/facing/' + ME).set(c.facing);
      $('#localVideo').srcObject = null; playEl($('#localVideo'), c.local);
    } catch(err) { toast('Kamera değiştirilemedi'); }
  }
});

/* =========================================================
   14. SES ODASI (Discord tarzı)
   ========================================================= */
let VOICE = null;
const SPEAKING = {};
function setSpeaking(u, on){ if (SPEAKING[u] === on) return; SPEAKING[u] = on; $$(`.vc-av[data-u="${u}"]`).forEach(e => e.classList.toggle('speaking', on)); }
async function joinVoice(){
  if (VOICE) return;
  if (CALL || INCOMING) { toast('Önce aramayı bitir'); return; }
  if (!window.RTCPeerConnection || !navigator.mediaDevices) { toast('Bu tarayıcı sesli sohbeti desteklemiyor'); return; }
  const iceP = ensureIce();
  let local; try { local = await getMedia(false); } catch(e) { toast('Mikrofon izni gerekli'); return; }
  await iceP;
  VOICE = { sid:rid(), local, muted:false, linkId:null };
  const r = R('voice/members/' + ME); r.onDisconnect().remove(); r.set({ sid:VOICE.sid, muted:false, ts:TS });
  if (!(S.voice || {})[PARTNER]) pushTo(PARTNER, { title:'🎧 Ses Odası', body:`${nameOf(ME)} ses odasında seni bekliyor`, tag:'voice', url:'./' });
  VOICE.stopLocal = speakMeter(local, on => setSpeaking(ME, on && VOICE && !VOICE.muted));
  playTone('join'); renderVoiceUI(); syncVoiceLink();
}
function leaveVoice(){
  if (!VOICE) return;
  const v = VOICE; VOICE = null;
  if (v.link) v.link.close();
  if (v.stopLocal) v.stopLocal(); if (v.stopRemote) v.stopRemote();
  stopStream(v.local);
  const r = R('voice/members/' + ME); r.onDisconnect().cancel(); r.remove();
  $('#voiceAudio').srcObject = null;
  playTone('join'); renderVoiceUI();
}
function toggleVoiceMute(){
  if (!VOICE) return;
  VOICE.muted = !VOICE.muted;
  VOICE.local.getAudioTracks().forEach(t => t.enabled = !VOICE.muted);
  R('voice/members/' + ME + '/muted').set(VOICE.muted);
  renderVoiceUI();
}
function syncVoiceLink(){
  if (!VOICE) return;
  const m = S.voice || {}, a = m.arda, y = m.yagmur;
  const ok = a && y && a.sid && y.sid && m[ME] && m[ME].sid === VOICE.sid;
  const id = ok ? a.sid + '_' + y.sid : null;
  if (VOICE.linkId === id) return;
  if (VOICE.link) { VOICE.link.close(); VOICE.link = null; }
  if (VOICE.stopRemote) { VOICE.stopRemote(); VOICE.stopRemote = null; }
  $('#voiceAudio').srcObject = null;
  VOICE.linkId = id; VOICE.conn = null;
  if (!id) { renderVoiceUI(); return; }
  const initiator = ME === 'arda';
  const start = () => {
    if (!VOICE || VOICE.linkId !== id) return;
    VOICE.link = rtcLink({ path:'voice/sig/' + id, initiator, stream:VOICE.local,
      onRemote: st => { if (!VOICE) return; playEl($('#voiceAudio'), st); if (VOICE.stopRemote) VOICE.stopRemote(); VOICE.stopRemote = speakMeter(st, on => setSpeaking(PARTNER, on)); },
      onState: st => { if (VOICE) { VOICE.conn = st; renderVoiceUI(); } } });
  };
  if (initiator) R('voice/sig').remove().then(start, start); else start();
  renderVoiceUI();
}
function renderVoiceUI(){ renderVoiceCard(); renderVoiceBar(); }
function renderVoiceCard(){
  const el = $('#voiceCard'); if (!el || !ME) return;
  const m = S.voice || {}, us = ['arda','yagmur'].filter(u => m[u]);
  const members = us.length ? us.map(u => `<div class="vc-m"><div class="vc-av ${SPEAKING[u] ? 'speaking' : ''}" data-u="${u}">${avatar(u, 'md')}</div>${m[u].muted ? '<span class="vc-mute">🔇</span>' : ''}<span>${u === ME ? 'Sen' : esc(nameOf(u))}</span></div>`).join('') : '<div class="vc-empty">Oda boş — istediğin an gir, sesini duyarsın.</div>';
  let st = '';
  if (VOICE) st = us.length < 2 ? `${nameOf(PARTNER)} bekleniyor…` : (VOICE.conn === 'connected' ? '🔗 Bağlısınız' : 'Bağlanıyor…');
  else if (m[PARTNER]) st = `🎧 ${nameOf(PARTNER)} odada, seni bekliyor`;
  el.innerHTML = `<div class="card-h"><span>🎧 Ses Odamız</span><small>${esc(st)}</small></div><div class="vc-members">${members}</div>
    <div class="vc-btns">${VOICE ? `<button class="btn sec" data-v="mute" style="flex:1">${VOICE.muted ? '🔇 Sesi Aç' : '🎙️ Sustur'}</button><button class="btn danger" data-v="leave" style="flex:1">📴 Ayrıl</button>` : `<button class="btn green full" data-v="join">🎧 Odaya Katıl</button>`}</div>`;
}
function renderVoiceBar(){
  const bar = $('#voiceBar');
  const onHub = $('#hub').classList.contains('active');
  if (!VOICE || onHub) { bar.classList.add('hidden'); return; }
  const both = (S.voice || {})[PARTNER];
  bar.innerHTML = `<i class="vb-dot"></i><span>Ses odası · ${both ? esc(nameOf(PARTNER)) + ' ile' : 'yalnızsın'}</span><button data-v="mute">${VOICE.muted ? '🔇' : '🎙️'}</button><button data-v="leave">📴</button>`;
  bar.classList.remove('hidden');
}
function voiceClick(e){ const b = e.target.closest('[data-v]'); if (!b) return; ({ join:joinVoice, leave:leaveVoice, mute:toggleVoiceMute })[b.dataset.v](); }
$('#voiceCard').addEventListener('click', voiceClick);
$('#voiceBar').addEventListener('click', voiceClick);
let lastVoiceMembers = null;
function onVoiceMembers(v){
  const prev = lastVoiceMembers; S.voice = v || {}; lastVoiceMembers = S.voice;
  if (prev && !prev[PARTNER] && S.voice[PARTNER]) { notify('🎧 Ses Odası', `${nameOf(PARTNER)} ses odasına girdi`, 'voice'); toast(`🎧 ${nameOf(PARTNER)} ses odasına girdi`); if (VOICE) playTone('join'); }
  if (prev && prev[PARTNER] && !S.voice[PARTNER] && VOICE) toast(`${nameOf(PARTNER)} ses odasından ayrıldı`);
  syncVoiceLink(); renderVoiceUI();
}
window.addEventListener('pagehide', () => { try { leaveVoice(); if (CALL) endCall(true); } catch(e){} });


/* =========================================================
   15. PWA & BİLDİRİMLER
   ========================================================= */
let SW_REG = null, INSTALL_EVT = null;
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('./sw.js').then(r => {
    SW_REG = r;
    // Yeni sürüm hazır olunca sor (yazılan mesaj ya da arama yarıda kalmasın diye otomatik yenilemez)
    const ask = w => { if (!w || !navigator.serviceWorker.controller) return; const t = document.createElement('div'); t.className = 'upd-bar'; t.innerHTML = '✨ Yeni sürüm hazır <button type="button">Yenile</button>'; t.querySelector('button').onclick = () => { w.postMessage('skipWaiting'); }; document.body.appendChild(t); };
    if (r.waiting) ask(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') ask(w); }); });
    setInterval(() => r.update().catch(() => {}), 30 * 60e3);
  }).catch(e => console.warn('Service worker:', e));
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && !CALL && !VOICE) { reloaded = true; location.reload(); } });
  // Bildirime dokununca ilgili yere git
  const goTag = tag => { try { if (!ME) return; if (tag === 'msg' || tag === 'sig') openChat(); else if (tag === 'story' && typeof openStoryViewer === 'function') openStoryViewer(PARTNER); else if (window.GO_EXTRA && GO_EXTRA[tag]) GO_EXTRA[tag](); } catch(e) {} };
  navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.type === 'notif') setTimeout(() => goTag(d.tag), 300); });
  const qg = new URLSearchParams(location.search).get('go'); if (qg) { history.replaceState(null, '', location.pathname); const iv = setInterval(() => { if (ME) { clearInterval(iv); setTimeout(() => goTag(qg), 800); } }, 400); setTimeout(() => clearInterval(iv), 30000); }
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL_EVT = e; renderTopActions(); });
window.addEventListener('appinstalled', () => { INSTALL_EVT = null; renderTopActions(); toast('📲 Uygulama yüklendi'); });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
$('#topActions').addEventListener('click', async e => {
  const b = e.target.closest('[data-top]'); if (!b) return;
  if (b.dataset.top === 'install') {
    if (INSTALL_EVT) { INSTALL_EVT.prompt(); try { await INSTALL_EVT.userChoice; } catch(err){} INSTALL_EVT = null; renderTopActions(); }
    else openSheet(`<h3>📲 Ana Ekrana Ekle</h3><div class="stack"><p>1. Safari'de alttaki <b>Paylaş</b> (⬆️) düğmesine dokun.</p><p>2. <b>Ana Ekrana Ekle</b>'yi seç.</p><p>3. Uygulamayı ana ekrandaki simgeden aç. Bildirimler de ancak bu şekilde çalışır.</p><button class="btn full" id="insOk">Tamam</button></div>`, b => { $('#insOk', b).onclick = closeSheet; });
  }
  if (b.dataset.top === 'notif') {
    if (!('Notification' in window)) { enableNotifications(); return; }
    if (Notification.permission === 'granted') { toast('🔔 Bildirimler açık'); return; }
    if (Notification.permission === 'denied') { toast('Bildirimler tarayıcı ayarlarından engellenmiş'); return; }
    const r = await Notification.requestPermission(); renderTopActions();
    if (r === 'granted') { toast('🔔 Bildirimler açıldı'); notify('Lilyum', 'Bildirimler çalışıyor 💞', 'test', true); }
  }
});
function notify(title, body, tag, force){
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (!force && !document.hidden) return;
  const opts = { body, tag:tag || 'dh', icon:'icons/icon-192.png', badge:'icons/icon-192.png', renotify:true, vibrate:[80,40,80] };
  try { if (SW_REG && SW_REG.showNotification) SW_REG.showNotification(title, opts); else new Notification(title, opts); } catch(e){}
}

/* =========================================================
   16. SOHBET EKLERİ: menü, arama, sabitleme, zamanlama, tek seferlik
   ========================================================= */
function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function jumpToMsg(key){
  const i = MSGS.findIndex(x => x.key === key);
  if (i < 0) { toast('Mesaj bulunamadı'); return; }
  if (i < renderFrom) { renderFrom = Math.max(0, i - 15); renderChat(false); }
  setTimeout(() => scrollToMsg(key), 60);
}
function openChatMenu(){
  const pins = Object.keys(S.pins || {}).filter(k => MSG_MAP.has(k)).length;
  const sc = Object.values(S.scheduled || {}).filter(v => v && v.by === ME).length;
  openSheet(`<div class="chat-menu-head">${avatar(PARTNER, 'lg')}<b>${esc(nameOf(PARTNER))}</b><small class="mut">${msgTotal().toLocaleString('tr-TR')} mesaj</small></div>
    <button class="sheet-item" data-m="search">🔍 Mesajlarda Ara</button>
    <button class="sheet-item" data-m="pins">📌 Sabitlenen Mesajlar${pins ? ` (${pins})` : ''}</button>
    <button class="sheet-item" data-m="sched">⏰ Zamanlanmış Mesajlar${sc ? ` (${sc})` : ''}</button>
    <button class="sheet-item" data-m="stars">⭐ Yıldızlı Mesajlar</button>
    <button class="sheet-item" data-m="nick">✏️ Takma ad ver</button>
    <button class="sheet-item" data-m="date">📅 Tarihe Git</button>
    <button class="sheet-item" data-m="saved">🔖 Kaydedilenler</button>
    <button class="sheet-item" data-m="bg">🖼️ Sohbet arka planı</button>
    <button class="sheet-item" data-m="photos">📷 Sohbetteki Fotoğraflar</button>
    <button class="sheet-item" data-m="album">🖼️ Anı Albümü</button>`, b => {
    b.onclick = e => { const x = e.target.closest('[data-m]'); if (!x) return; ({ search:openSearch, pins:openPinsSheet, sched:openScheduleSheet, album:() => { CHAT_OPEN = false; openAlbum(); }, photos:() => { CHAT_OPEN = false; openAlbum('chat'); }, stars:openStarredSheet, date:openDateJump, saved:openSaved, bg:openThemeSheet, nick:openNickSheet })[x.dataset.m](); };
  });
}
function hl(text, q){
  const t = String(text), i = trLower(t).indexOf(q);
  if (i < 0) return esc(t.slice(0, 120));
  const s0 = Math.max(0, i - 30);
  return (s0 ? '…' : '') + esc(t.slice(s0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length, i + q.length + 70));
}
function openSearch(){
  openSheet(`<h3>🔍 Mesajlarda Ara</h3><input id="sq" placeholder="Kelime yaz…" autocomplete="off"><div id="sres" class="sres"></div>`, b => {
    const inp = $('#sq', b), out = $('#sres', b); let t = null; inp.focus();
    inp.oninput = () => { clearTimeout(t); t = setTimeout(() => {
      const q = trLower(inp.value.trim()); if (q.length < 2) { out.innerHTML = ''; return; }
      const res = [];
      for (let i = MSGS.length - 1; i >= 0 && res.length < 80; i--) { const m = MSGS[i]; if (m.ghost || m.once || m.blur) continue; if (trLower(m.text).includes(q)) res.push(m); }
      out.innerHTML = res.length ? `<div class="mut small" style="margin:8px 0">${res.length}${res.length === 80 ? '+' : ''} sonuç</div>` + res.map(m => `<button class="sres-item" data-k="${esc(m.key)}">${avatar(USERS[m.sender] ? m.sender : PARTNER, 'xs')}<div><small>${m.sender === ME ? 'Sen' : esc(nameOf(m.sender))} · ${fmtShort(m.ts)} ${fmtTime(m.ts)}</small><span>${hl(m.text, q)}</span></div></button>`).join('') : '<div class="mut center small" style="padding:20px">Sonuç yok</div>';
    }, 200); };
    out.onclick = e => { const it = e.target.closest('[data-k]'); if (!it) return; closeSheet(); jumpToMsg(it.dataset.k); };
  });
}
function togglePin(m){
  const r = R('pins/' + m.key);
  if ((S.pins || {})[m.key]) { r.remove(); toast('Sabitleme kaldırıldı'); }
  else { r.set({ by:ME, ts:TS, text:e2eOn() || m.enc ? '🔒' : previewText(m).slice(0, 120), sender:m.sender }); toast('📌 Sabitlendi'); }
}
function renderPinBar(){
  const bar = $('#pinBar'); if (!bar) return;
  const pins = Object.entries(S.pins || {}).filter(([k, v]) => MSG_MAP.has(k) || (v && v.text && !FULL)).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
  if (!pins.length) { bar.classList.add('hidden'); return; }
  const [k, v] = pins[0];
  bar.dataset.key = k; bar.dataset.n = pins.length;
  bar.innerHTML = `<span>📌</span><div><b>${pins.length > 1 ? pins.length + ' sabitlenmiş mesaj' : 'Sabitlenmiş mesaj'}</b><small>${esc(MSG_MAP.has(k) ? previewText(MSG_MAP.get(k)) : v.text)}</small></div><span class="mut">›</span>`;
  bar.classList.remove('hidden');
}
$('#pinBar').addEventListener('click', () => { const bar = $('#pinBar'); if (+bar.dataset.n > 1) openPinsSheet(); else jumpToMsg(bar.dataset.key); });
function openPinsSheet(){
  const pins = Object.entries(S.pins || {}).filter(([k]) => MSG_MAP.has(k)).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
  openSheet(`<h3>📌 Sabitlenen Mesajlar</h3>${pins.length ? pins.map(([k, v]) => { const m = MSG_MAP.get(k); return `<div class="pin-item"><button data-k="${esc(k)}"><small>${m.sender === ME ? 'Sen' : esc(nameOf(m.sender))} · ${fmtShort(m.ts)}</small><span>${esc(previewText(m))}</span></button><button class="mini-btn" data-un="${esc(k)}">Kaldır</button></div>`; }).join('') : '<div class="mut center">Henüz sabitlenmiş mesaj yok. Bir mesaja basılı tut → 📌 Sabitle.</div>'}`, b => {
    b.onclick = e => {
      const un = e.target.closest('[data-un]'); if (un) { R('pins/' + un.dataset.un).remove(); closeSheet(); return; }
      const it = e.target.closest('[data-k]'); if (it) { closeSheet(); jumpToMsg(it.dataset.k); }
    };
  });
}
/* zamanlanmış mesaj */
const SC_BUSY = {};
function listScheduled(){
  const mine = Object.entries(S.scheduled || {}).filter(([, v]) => v && v.by === ME).sort((a, b) => a[1].at - b[1].at);
  if (!mine.length) return '';
  return '<div class="divider" style="margin:6px 0"></div><b>Bekleyenler</b>' + mine.map(([id, v]) => { const d = new Date(v.at); return `<div class="sd-custom"><span>⏰ ${fmtShort(v.at)} ${fmtTime(v.at)}${isToday(v.at) ? '' : ' (' + d.getDate() + ' ' + MONTHS_TR[d.getMonth()] + ')'} · ${v.enc ? '🔒 şifreli' : esc((v.text || '').slice(0, 50))}</span><button class="mini-btn" data-cancel="${esc(id)}">İptal</button></div>`; }).join('');
}
function openScheduleSheet(){
  const d = new Date(now() + 3600e3);
  const def = `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  openSheet(`<h3>⏰ Zamanlanmış Mesaj</h3><div class="stack"><textarea id="scT" rows="3" placeholder="Mesajın… (ör. gece 00:00'da doğum günü mesajı)"></textarea>
    <input type="datetime-local" id="scD" value="${def}"><button class="btn full" id="scS">Zamanla</button>
    <div class="mut small">Belirlediğin saatte, ikinizden birinin uygulaması açıksa gider. İkiniz de kapalıysanız ilk açılışta gönderilir.</div>
    <div id="scList" class="stack">${listScheduled()}</div></div>`, b => {
    $('#scS', b).onclick = () => {
      const t = $('#scT', b).value.trim(), v = $('#scD', b).value;
      const at = v ? new Date(v).getTime() : 0;
      if (!t) { toast('Mesaj yaz'); return; }
      if (!at || at < now() + 30000) { toast('İleri bir saat seç'); return; }
      (async () => { const item = { by:ME, at, ts:TS }; if (e2eOn()) { if (!e2eReady()) { openE2ESheet(); return; } item.enc = await e2eEnc(t); } else item.text = t; R('scheduled').push(item); toast('⏰ Mesaj zamanlandı'); closeSheet(); })();
    };
    $('#scList', b).onclick = e => { const c = e.target.closest('[data-cancel]'); if (c) { R('scheduled/' + c.dataset.cancel).remove(); c.closest('.sd-custom').remove(); toast('İptal edildi'); } };
  });
}
function processScheduled(){
  if (!MSG_LOADED) return;
  for (const [id, v] of Object.entries(S.scheduled || {})) {
    if (!v || !v.at || v.at > now() || SC_BUSY[id]) continue;
    if (v.enc && !E2E.key) continue;
    SC_BUSY[id] = 1;
    R('scheduled/' + id).transaction(cur => cur ? null : undefined)
      .then(async r => { if (r.committed) sendMsg({ type:'text', text:v.enc ? await e2eDec(v.enc) : v.text, scheduled:true }, { noReply:true, as:v.by }); })
      .catch(() => {}).then(() => { delete SC_BUSY[id]; });
  }
}
/* tek seferlik fotoğraf */
let PENDING_ONCE = false, ONCE_KEY = null;
/* ses hızı */
VP.rate = 1;
VP.audio.addEventListener('play', () => { VP.audio.playbackRate = VP.rate; });
function cycleRate(){
  VP.rate = VP.rate === 1 ? 1.5 : VP.rate === 1.5 ? 2 : 1;
  VP.audio.playbackRate = VP.rate; VP.audio.defaultPlaybackRate = VP.rate;
  $$('.vrate').forEach(b => b.textContent = VP.rate + '×');
}

/* =========================================================
   17. BİRLİKTE BÖLÜMÜ
   ========================================================= */
$('#togetherGrid').addEventListener('click', e => {
  const t = e.target.closest('[data-t]'); if (!t) return;
  (TOGETHER_OPEN[t.dataset.t] || (() => {}))();
});

/* ---- Günün sorusu ---- */
const DAILY_Q = ['Bugün seni en çok ne gülümsetti?','Benimle ilgili ilk izlenimin neydi?','Şu an yanımda olsaydın ne yapıyor olurduk?','Hayalindeki tatil nasıl bir yer?','Beni üç kelimeyle anlat.','En sevdiğin ortak anımız hangisi?','Bana söylemek isteyip çekindiğin bir şey var mı?','Çocukken ne olmak istiyordun?','Bir süper gücün olsa ne olurdu?','Seni en çok ne rahatlatır?','Birlikte öğrenmek istediğin bir şey ne?','Kendinde en çok sevdiğin özellik ne?','Bende en çok sevdiğin özellik ne?','Bir gün hayatlarımızı değiştirsek ilk ne yapardın?','Bizim şarkımız hangisi olmalı?','Bu hafta seni ne yordu?','Gelecek ay birlikte ne yapalım?','Hiç unutamadığın bir rüya?','Seni en çok ne sinirlendirir?','Mükemmel bir pazar günü nasıl geçer?','Hangi konuda sana daha çok destek olmamı istersin?','Telefonunda en son kaydettiğin fotoğraf neydi?','10 yıl sonra bir günümüz nasıl geçiyor?','Bana bir lakap taksan ne olurdu?','En sevdiğin film ya da dizi sahnesi?','Birlikte yaşasak ilk alacağımız eşya ne olur?','Hangi anımızı tekrar yaşamak isterdin?','Bugün kendine nasıl iyi davrandın?','Senin için romantizm nedir?','En utandığın an neydi?','Beni en çok ne zaman özlüyorsun?','Bana mektup yazsan ilk cümlesi ne olurdu?','En sevdiğin koku?','Hayatında en çok minnettar olduğun şey?','Bu yıl öğrendiğin en önemli şey?','Bir evcil hayvanımız olsa ne olurdu, adı ne?','En sevdiğin mevsim hangisi, neden?','Bir günlüğüne ünlü biri olsan kim olurdun?','Seni en iyi anlatan şarkı?','Bana ilk ne zaman "seni seviyorum" demek istedin?','Hangi alışkanlığından kurtulmak istersin?','Mükemmel bir randevu nasıl olur?','Bugün yaşadığın küçük bir mutluluk?','Beni ailene nasıl anlatırsın?','Birlikte gitmek istediğin şehir?','En çok hangi yemeği özlüyorsun?','Stresliyken sana en iyi gelen şey?','Bir kelimeyle bugün?','Seni en çok ne motive ediyor?','Hiç söylemediğin küçük bir sırrın?','Biz bir film olsak adımız ne olurdu?','Kavuştuğumuz ilk gün ne yapalım?','Bana öğretmek istediğin bir şey?','En sevdiğin fotoğrafımız hangisi, neden?','Kendine bir tavsiye versen ne olurdu?','Hayalindeki kutlama nasıl olurdu?','Sabah insanı mısın, gece mi?','Benimle ilgili en komik anın?','Bugün bana teşekkür etmek istediğin bir şey var mı?','Beni en çok hangi hâlimle seviyorsun?'];
function dailyQ(ds){ const [y, m, d] = ds.split('-').map(Number); const n = Math.round(Date.UTC(y, m - 1, d) / 864e5); return DAILY_Q[((n * 7) % DAILY_Q.length + DAILY_Q.length) % DAILY_Q.length]; }
function dailyState(ds){ const v = (S.dailyQ || {})[ds] || {}; return { mine:v[ME], theirs:v[PARTNER] }; }
function openDaily(){
  openPage('💬 Günün Sorusu', (body, onClean) => {
    const ref = R('dailyQ');
    const draw = () => {
      const T = ymd(new Date(now())), st = dailyState(T);
      let h = `<div class="dq-card"><small>${fmtDate(today0())}</small><p>${esc(dailyQ(T))}</p></div>`;
      if (!st.mine) {
        h += (st.theirs ? `<div class="dq-note">🔒 ${esc(nameOf(PARTNER))} cevapladı! Sen cevaplayınca açılacak.</div>` : '')
          + `<textarea id="dqA" rows="4" placeholder="Cevabın… (o da cevaplayınca ikiniz de görebilirsiniz)"></textarea><button class="btn pink full" id="dqS" style="margin-top:10px">Cevapla</button>`;
      } else {
        h += ansHTML(ME, st.mine.a) + (st.theirs ? ansHTML(PARTNER, st.theirs.a) : `<div class="dq-note">🔒 ${esc(GEN[PARTNER])} cevabı kilitli — o da cevaplayınca açılacak.</div>`);
      }
      const past = Object.keys(S.dailyQ || {}).filter(d => d < T).sort().reverse().slice(0, 21);
      if (past.length) h += '<div class="section-title" style="padding:18px 0 8px">Geçmiş Sorular</div>' + past.map(d => { const v = S.dailyQ[d] || {}; const both = v[ME] && v[PARTNER]; return `<div class="card dq-past"><small class="mut">${fmtDate(parseD(d))}</small><b>${esc(dailyQ(d))}</b>${v[ME] ? ansHTML(ME, v[ME].a) : ''}${v[PARTNER] ? (v[ME] ? ansHTML(PARTNER, v[PARTNER].a) : '<div class="dq-note small">🔒 Sen cevaplamadığın için kilitli</div>') : ''}${!both ? '' : ''}</div>`; }).join('');
      body.innerHTML = h;
      const sb = $('#dqS', body);
      if (sb) sb.onclick = () => {
        const ta = $('#dqA', body), a = ta.value.trim(); if (!a) { toast('Bir şey yaz'); return; }
        ta.value = '';
        R(`dailyQ/${T}/${ME}`).set({ a, ts:TS }).then(() => { if (dailyState(T).theirs) { confetti(['💬','💞','✨'], 18); toast('Cevaplar açıldı 💞'); } });
      };
    };
    const ansHTML = (u, a) => `<div class="dq-ans ${u === ME ? 'me' : ''}">${avatar(u, 'sm')}<div><small>${u === ME ? 'Sen' : esc(nameOf(u))}</small><p>${esc(a).replace(/\n/g, '<br>')}</p></div></div>`;
    const cb = ref.on('value', s => { S.dailyQ = s.val() || {}; if (!$('#dqA', body) || !$('#dqA', body).value) draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* ---- Zaman kapsülü ---- */
function openCapsules(){
  openPage('⏳ Zaman Kapsülü', (body, onClean) => {
    const ref = R('capsules'); let data = {};
    const draw = () => {
      const T = today0(), list = Object.entries(data).filter(([, v]) => v && v.openAt).sort((a, b) => a[1].openAt < b[1].openAt ? -1 : 1);
      const open = list.filter(([, v]) => parseD(v.openAt) <= T), locked = list.filter(([, v]) => parseD(v.openAt) > T);
      body.innerHTML = `<p class="mut small center" style="margin-bottom:12px">Bugün bir mektup yaz, seçtiğiniz gün ikinize birden açılsın. O güne kadar kimse içini göremez, yazan bile.</p>
        <button class="btn pink full" id="cpNew">✉️ Yeni Kapsül Yaz</button>
        ${locked.length ? '<div class="section-title" style="padding:18px 0 8px">🔒 Kilitli</div>' + locked.map(([id, v]) => { const d = dDiff(T, parseD(v.openAt)); return `<div class="capsule locked"><span class="ce">🔒</span><div><b>${esc(v.title || 'Kapsül')}</b><small>${esc(nameOf(v.by))}'dan · ${fmtDate(parseD(v.openAt))}</small></div><span class="cd2">${d}<small>gün</small></span>${v.by === ME ? `<button class="mini-btn" data-del="${esc(id)}">🗑️</button>` : ''}</div>`; }).join('') : ''}
        ${open.length ? '<div class="section-title" style="padding:18px 0 8px">💌 Açılanlar</div>' + open.reverse().map(([id, v]) => `<div class="capsule"><div class="cap-h"><span class="ce">💌</span><div><b>${esc(v.title || 'Kapsül')}</b><small>${esc(nameOf(v.by))}'dan · yazıldı: ${fmtShort(v.ts)} · açıldı: ${fmtDate(parseD(v.openAt))}</small></div></div><p>${esc(v.text).replace(/\n/g, '<br>')}</p></div>`).join('') : ''}
        ${!list.length ? '<div class="mut center" style="padding:30px">Henüz kapsül yok.</div>' : ''}`;
      open.forEach(([id]) => { const k = 'dh_cap_' + id; try { if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); confetti(['💌','✨','💖'], 20); } } catch(e){} });
      $('#cpNew', body).onclick = newCapsule;
      $$('[data-del]', body).forEach(b => armConfirm(b, () => ref.child(b.dataset.del).remove(), '❓'));
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}
function newCapsule(){
  const d = new Date(now()); d.setDate(d.getDate() + 1); const min = ymd(d);
  const c = ((S.special || {}).core || {}).together; let sug = '';
  if (c) { const y = nextYearly(c, today0()); sug = ymd(y); }
  openSheet(`<h3>✉️ Yeni Zaman Kapsülü</h3><div class="stack"><input id="cpT" maxlength="50" placeholder="Başlık (ör. 1. yıl dönümümüze)">
    <textarea id="cpX" rows="6" placeholder="Mektubun…"></textarea>
    <label class="mut small">Açılış tarihi</label><input type="date" id="cpD" min="${min}" value="${sug || min}">
    <button class="btn pink full" id="cpS">🔒 Kapsülü Kilitle</button></div>`, b => {
    $('#cpS', b).onclick = () => {
      const x = $('#cpX', b).value.trim(), dt = $('#cpD', b).value;
      if (!x || !dt) { toast('Mektup ve tarih gerekli'); return; }
      if (dt < min) { toast('En erken yarın açılabilir'); return; }
      R('capsules').push({ by:ME, title:$('#cpT', b).value.trim(), text:x, openAt:dt, ts:TS });
      sendMsg({ type:'text', text:`⏳ Sana bir zaman kapsülü bıraktım. ${fmtDate(parseD(dt))} günü açılacak 💌` }, { noReply:true });
      closeSheet(); toast('Kapsül kilitlendi 🔒');
    };
  });
}

/* ---- Anı albümü ---- */
function openAlbum(f0){
  openPage(f0 === 'chat' ? '📷 Sohbetteki Fotoğraflar' : '🖼️ Anı Albümü', (body, onClean) => {
    const ref = R('memories'); let mem = {}, filter = typeof f0 === 'string' ? f0 : 'all';
    const draw = () => {
      const items = [];
      Object.entries(mem).forEach(([id, v]) => { if (v && v.img) items.push({ id, img:v.img, cap:v.caption || '', ts:v.date ? parseD(v.date).getTime() : (v.ts || 0), by:v.by, src:'mem' }); });
      MSGS.forEach(m => { if (m.img && !m.once) items.push({ id:m.key, img:m.img, cap:m.text || '', ts:m.ts, by:m.sender, src:'chat' }); });
      const shown = items.filter(x => filter === 'all' || x.src === filter).sort((a, b) => b.ts - a.ts);
      const groups = {};
      shown.forEach(x => { const d = new Date(x.ts); const k = MONTHS_TR[d.getMonth()] + ' ' + d.getFullYear(); (groups[k] = groups[k] || []).push(x); });
      body.innerHTML = `<button class="btn pink full" id="alAdd">➕ Anı Ekle</button>
        <div class="seg" id="alF" style="margin-top:12px"><button data-f="all">Tümü</button><button data-f="mem">Anılar</button><button data-f="chat">Sohbetten</button></div>
        ${Object.entries(groups).map(([k, arr]) => `<div class="section-title" style="padding:10px 0 8px">${k} <small class="mut">${arr.length}</small></div><div class="album-grid">${arr.map(x => `<button class="album-it" data-id="${esc(x.id)}" data-src="${x.src}"><img src="${esc(cldThumb(x.img, 400))}" loading="lazy" alt="">${x.src === 'mem' ? '<i>⭐</i>' : ''}</button>`).join('')}</div>`).join('') || '<div class="mut center" style="padding:30px">Henüz fotoğraf yok. Sohbette gönderdiğiniz fotoğraflar da burada görünür.</div>'}`;
      $$('#alF button', body).forEach(b => b.classList.toggle('on', b.dataset.f === filter));
      $('#alF', body).onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; draw(); } };
      $('#alAdd', body).onclick = addMemory;
      $$('.album-it', body).forEach(b => b.onclick = () => {
        const x = items.find(i => i.id === b.dataset.id && i.src === b.dataset.src); if (!x) return;
        openSheet(`<img src="${esc(x.img)}" class="mem-img" alt=""><div class="stack" style="margin-top:10px"><b>${esc(x.cap || (x.src === 'chat' ? 'Sohbetten' : 'Anı'))}</b><small class="mut">${fmtDate(new Date(x.ts))} · ${esc(nameOf(x.by))}</small>
          ${x.src === 'chat' ? '<button class="btn sec full" data-go="1">💬 Sohbette Göster</button>' : ''}${x.src === 'mem' && x.by === ME ? '<button class="btn danger full" data-rm="1">🗑️ Anıyı Sil</button>' : ''}</div>`, s2 => {
          const go = $('[data-go]', s2); if (go) go.onclick = () => { closeSheet(); openChat(); setTimeout(() => jumpToMsg(x.id), 120); };
          const rm = $('[data-rm]', s2); if (rm) armConfirm(rm, () => { ref.child(x.id).remove(); closeSheet(); });
        });
      });
    };
    const cb = ref.on('value', s => { mem = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}
function addMemory(){
  openSheet(`<h3>➕ Anı Ekle</h3><div class="stack"><input type="file" id="mF" accept="image/*"><input id="mC" maxlength="120" placeholder="Açıklama (ör. İlk buluşmamız ☕)">
    <label class="mut small">Tarih</label><input type="date" id="mD" value="${ymd(new Date(now()))}"><button class="btn pink full" id="mS">Kaydet</button></div>`, b => {
    $('#mS', b).onclick = async () => {
      const f = $('#mF', b).files[0]; if (!f) { toast('Fotoğraf seç'); return; }
      const btn = $('#mS', b); btn.disabled = true; btn.textContent = 'Yükleniyor…';
      try { const url = await cloudUpload(await shrinkImage(f)); R('memories').push({ img:url, caption:$('#mC', b).value.trim(), date:$('#mD', b).value || ymd(new Date(now())), by:ME, ts:TS }); closeSheet(); toast('Anı eklendi 🖼️'); }
      catch(err) { toast('Yükleme hatası: ' + err.message); btn.disabled = false; btn.textContent = 'Kaydet'; }
    };
  });
}

/* ---- Yapılacaklarımız ---- */
function openBucket(){
  openPage('✅ Yapılacaklarımız', (body, onClean) => {
    const ref = R('bucket'); let data = {};
    body.innerHTML = `<div class="row" style="margin-bottom:12px"><input id="bkIn" maxlength="100" placeholder="Birlikte yapmak istediğimiz bir şey…"><button class="btn" id="bkAdd">Ekle</button></div><div id="bkList"></div>`;
    const draw = () => {
      const all = Object.entries(data).filter(([, v]) => v && v.text);
      const todo = all.filter(([, v]) => !v.done).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
      const done = all.filter(([, v]) => v.done).sort((a, b) => (b[1].doneAt || 0) - (a[1].doneAt || 0));
      const it = ([id, v]) => `<div class="bk ${v.done ? 'done' : ''}"><button class="bk-chk" data-tg="${esc(id)}">${v.done ? '✓' : ''}</button><div><span>${esc(v.text)}</span><small>${esc(nameOf(v.by))} ekledi${v.done ? ' · ' + esc(nameOf(v.doneBy)) + ' tamamladı · ' + fmtShort(v.doneAt) : ''}</small></div><button class="bk-x" data-rm="${esc(id)}">✕</button></div>`;
      $('#bkList', body).innerHTML = (all.length ? `<div class="pbar"><i style="width:${Math.round(done.length / all.length * 100)}%"></i></div><div class="mut small" style="margin-bottom:12px">${done.length} / ${all.length} tamamlandı</div>` : '')
        + todo.map(it).join('') + (done.length ? '<div class="section-title" style="padding:16px 0 8px">Yaptıklarımız 🎉</div>' + done.map(it).join('') : '')
        + (!all.length ? '<div class="mut center" style="padding:30px">Liste boş. Gitmek istediğiniz yerler, deneyeceğiniz şeyler…</div>' : '');
    };
    const add = () => { const t = $('#bkIn', body).value.trim(); if (!t) return; ref.push({ text:t, by:ME, done:false, ts:TS }); $('#bkIn', body).value = ''; };
    $('#bkAdd', body).onclick = add; $('#bkIn', body).addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
    $('#bkList', body).onclick = e => {
      const tg = e.target.closest('[data-tg]');
      if (tg) { const v = data[tg.dataset.tg]; if (!v) return; const nd = !v.done; ref.child(tg.dataset.tg).update({ done:nd, doneBy:nd ? ME : null, doneAt:nd ? TS : null }); if (nd) { confetti(['🎉','✅','💖'], 16); vibrate(20); } return; }
      const rm = e.target.closest('[data-rm]');
      if (rm) { if (rm.dataset.armed) ref.child(rm.dataset.rm).remove(); else { rm.dataset.armed = '1'; rm.textContent = 'Sil?'; setTimeout(() => { delete rm.dataset.armed; rm.textContent = '✕'; }, 2500); } }
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* ---- Aşk kuponları ---- */
const COUPON_T = [['💆','1 saatlik masaj'],['🍳','Kahvaltı benden'],['🎬','Film seçme hakkı'],['🙊','Kavgada haklı sayılma hakkı'],['🤗','Sınırsız sarılma günü'],['🍫','Tatlı ısmarlama'],['📞','Uzun gece telefonu'],['💌','El yazısı mektup'],['🧺','Piknik planı benden'],['😴','Erken yatma affı'],['🎁','Sürpriz hediye'],['💋','Öpücük yağmuru'],['🍕','Yemek ısmarlama'],['🎤','İstediğin şarkıyı söylerim']];
function openCoupons(){
  openPage('🎟️ Aşk Kuponları', (body, onClean) => {
    const ref = R('coupons'); let data = {}, tab = 'mine';
    const draw = () => {
      const all = Object.entries(data).filter(([, v]) => v && v.title).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
      const list = all.filter(([, v]) => tab === 'mine' ? v.to === ME : v.from === ME);
      const card = ([id, v]) => `<div class="coupon ${v.status === 'used' ? 'used' : ''}"><span class="ce">${esc(v.emoji || '🎟️')}</span><div><b>${esc(v.title)}</b><small>${tab === 'mine' ? esc(nameOf(v.from)) + "'dan" : esc(DAT[v.to] || nameOf(v.to)) + ' verdin'} · ${fmtShort(v.ts)}${v.status === 'used' ? ' · kullanıldı ' + fmtShort(v.usedAt) : ''}</small></div>${tab === 'mine' && v.status !== 'used' ? `<button class="btn sm pink" data-use="${esc(id)}">Kullan</button>` : v.status === 'used' ? '<span class="used-tag">KULLANILDI</span>' : '<span class="mut small">bekliyor</span>'}</div>`;
      body.innerHTML = `<button class="btn pink full" id="cpGive">🎁 ${esc(DAT[PARTNER])} Kupon Ver</button>
        <div class="seg" style="margin-top:12px" id="cpTab"><button data-t="mine">Bana Verilenler</button><button data-t="given">Verdiklerim</button></div>
        ${list.map(card).join('') || '<div class="mut center" style="padding:30px">Burada henüz kupon yok.</div>'}`;
      $$('#cpTab button', body).forEach(b => b.classList.toggle('on', b.dataset.t === tab));
      $('#cpTab', body).onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } };
      $('#cpGive', body).onclick = giveCoupon;
      $$('[data-use]', body).forEach(b => armConfirm(b, () => {
        const v = data[b.dataset.use]; if (!v) return;
        ref.child(b.dataset.use).update({ status:'used', usedAt:TS });
        sendMsg({ type:'text', text:`🎟️ "${v.title}" kuponumu kullanıyorum! ${v.emoji || ''}` }, { noReply:true });
        confetti(['🎟️','💖','✨'], 18);
      }, 'Emin misin?'));
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}
function giveCoupon(){
  openSheet(`<h3>🎁 Kupon Ver</h3><div class="coupon-grid">${COUPON_T.map(([e, t], i) => `<button data-i="${i}"><span>${e}</span>${esc(t)}</button>`).join('')}</div>
    <div class="divider" style="margin:12px 0"></div><div class="row"><input id="cgE" maxlength="2" placeholder="🎟️" style="width:60px;text-align:center"><input id="cgT" maxlength="50" placeholder="Kendi kuponun…"></div><button class="btn full" id="cgS" style="margin-top:10px">Ver</button>`, b => {
    const give = (emoji, title) => {
      R('coupons').push({ from:ME, to:PARTNER, emoji, title, status:'active', ts:TS });
      sendMsg({ type:'text', text:`🎟️ Sana bir kupon verdim: ${emoji} ${title}` }, { noReply:true });
      closeSheet(); toast('Kupon verildi 🎁');
    };
    $('.coupon-grid', b).onclick = e => { const x = e.target.closest('[data-i]'); if (x) { const [em, t] = COUPON_T[+x.dataset.i]; give(em, t); } };
    $('#cgS', b).onclick = () => { const t = $('#cgT', b).value.trim(); if (!t) { toast('Kupon yaz'); return; } give($('#cgE', b).value.trim() || '🎟️', t); };
  });
}

/* ---- Mod takvimi ---- */
function openMoodCal(){
  openPage('🗓️ Mod Takvimi', (body, onClean) => {
    const ref = R('moodLog'); let data = {}; const cur = new Date(now()); let y = cur.getFullYear(), m = cur.getMonth();
    const em = k => (MOODS.find(x => x.k === k) || {}).e || '';
    const draw = () => {
      const first = new Date(y, m, 1), startDow = (first.getDay() + 6) % 7, days = dim(y, m);
      const T = ymd(new Date(now()));
      let cells = '';
      for (let i = 0; i < startDow; i++) cells += '<div class="mc empty"></div>';
      const counts = { [ME]:{}, [PARTNER]:{} };
      for (let d = 1; d <= days; d++) {
        const ds = `${y}-${pad(m + 1)}-${pad(d)}`, a = (data[ME] || {})[ds], b = (data[PARTNER] || {})[ds];
        if (a) counts[ME][a] = (counts[ME][a] || 0) + 1; if (b) counts[PARTNER][b] = (counts[PARTNER][b] || 0) + 1;
        cells += `<div class="mc ${ds === T ? 'today' : ''}"><small>${d}</small><span>${em(a) || '<i></i>'}</span><span class="p">${em(b) || '<i></i>'}</span></div>`;
      }
      const summary = u => { const e = Object.entries(counts[u]).sort((p, q) => q[1] - p[1])[0]; return e ? `${em(e[0])} en çok "${(MOODS.find(x => x.k === e[0]) || {}).n}" (${e[1]} gün)` : 'kayıt yok'; };
      body.innerHTML = `<div class="mc-nav"><button class="icon-btn" id="mcP">‹</button><b>${MONTHS_TR[m]} ${y}</b><button class="icon-btn" id="mcN">›</button></div>
        <div class="mc-legend"><span>Üst: Sen</span><span>Alt: ${esc(nameOf(PARTNER))}</span></div>
        <div class="mc-grid">${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(d => `<div class="mc-h">${d}</div>`).join('')}${cells}</div>
        <div class="card" style="margin-top:14px"><div class="partner-line" style="margin:0">${avatar(ME, 'xs')}<span>Sen: ${summary(ME)}</span></div><div class="partner-line">${avatar(PARTNER, 'xs')}<span>${esc(nameOf(PARTNER))}: ${summary(PARTNER)}</span></div></div>
        <p class="mut small center">Ana ekrandaki "Anlık Mod"dan seçtiğiniz son mod o günün kaydı olur.</p>`;
      $('#mcP', body).onclick = () => { m--; if (m < 0) { m = 11; y--; } draw(); };
      $('#mcN', body).onclick = () => { m++; if (m > 11) { m = 0; y++; } draw(); };
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   18. YENİ OYUNLAR
   ========================================================= */
/* ---- Beni ne kadar tanıyorsun ---- */
const QUIZ_BANK = [
  {q:'En sevdiğim mevsim?',o:['İlkbahar','Yaz','Sonbahar','Kış']},{q:'Sabah ilk ne yaparım?',o:['Telefona bakarım','Çay/kahve içerim','Tekrar uyurum','Duş alırım']},
  {q:'En sevdiğim yemek türü?',o:['Ev yemeği','Fast food','Tatlılar','Deniz ürünleri']},{q:'Tatilde tercihim?',o:['Deniz','Dağ/doğa','Şehir turu','Evde dinlenmek']},
  {q:'Stresliyken ne yaparım?',o:['Müzik dinlerim','Uyurum','Yemek yerim','Biriyle konuşurum']},{q:'Hangi içeceği daha çok severim?',o:['Çay','Kahve','Soğuk içecek','Su yeter']},
  {q:'Film türü tercihim?',o:['Romantik','Korku','Komedi','Aksiyon/Bilim kurgu']},{q:'En çok sevindiğim hediye?',o:['Çiçek','El yapımı bir şey','Kıyafet/aksesuar','Birlikte bir deneyim']},
  {q:'Gece mi gündüz mü?',o:['Kesin gece','Kesin gündüz','Duruma göre','Uyku insanıyım']},{q:'Kızgınken nasıl olurum?',o:['Susarım','Hemen söylerim','Ağlarım','Gülüp geçerim']},
  {q:'En sevdiğim renk tonu?',o:['Mavi tonları','Kırmızı/pembe','Siyah/beyaz','Yeşil/doğa']},{q:'İdeal hafta sonum?',o:['Dışarı çıkmak','Evde dizi','Arkadaşlarla','Uyumak']},
  {q:'Hangisinden korkarım?',o:['Böcekler','Yükseklik','Karanlık','Yalnızlık']},{q:'Pizza mı hamburger mi?',o:['Pizza','Hamburger','İkisi de','Hiçbiri']},
  {q:'Kalabalık bir ortamda ben?',o:['Herkesle konuşurum','Sessiz kalırım','Tanıdık ararım','Erken kaçarım']},{q:'Telefonda en çok ne kullanırım?',o:['Instagram','Müzik','Oyun','Mesajlaşma']},
  {q:'Bir süper güç seçsem?',o:['Işınlanma','Görünmezlik','Zihin okuma','Zamanı durdurma']},{q:'En sevdiğim hayvan?',o:['Kedi','Köpek','Kuş','Hepsi']},
  {q:'Tatlı mı tuzlu mu?',o:['Tatlı','Tuzlu','İkisi birden','Ekşi!']},{q:'Sınavdan önceki gece ben?',o:['Önceden hazırım','Son gece çalışırım','Panik yaparım','Kaderime bırakırım']},
  {q:'Nerede yaşamak isterdim?',o:['İstanbul','Yurt dışı','Sahil kasabası','Şu anki şehrim']},{q:'Müzik tercihim?',o:['Pop','Rap','Rock','Türkçe slow']},
  {q:'Sevgimi en çok nasıl gösteririm?',o:['Sözlerle','Dokunarak','Hediyelerle','Zaman ayırarak']},{q:'Kahvaltıda olmazsa olmaz?',o:['Peynir','Yumurta','Simit/poğaça','Kahvaltı yapmam']},
  {q:'En çok neye sinirlenirim?',o:['Geç kalınmasına','Yalana','Gürültüye','Açlığa']}
];
const QN = 7;
function openQuiz(){
  openPage('🧠 Beni Ne Kadar Tanıyorsun?', (body, onClean) => {
    const ref = R('games/quiz'); let d = null;
    const newQuiz = author => { const idx = QUIZ_BANK.map((_, i) => i).sort(() => Math.random() - .5).slice(0, QN); ref.set({ author, qs:idx, truth:{}, guess:{}, ts:TS }); };
    const draw = () => {
      if (!d || !d.qs) {
        body.innerHTML = `<div class="dq-card"><p>Biriniz kendisiyle ilgili ${QN} soruyu cevaplar, diğeri tahmin eder. Bakalım ne kadar tanıyorsunuz 😏</p></div><button class="btn pink full" id="qzMe">✍️ Ben Cevaplayayım</button><button class="btn sec full" style="margin-top:10px" id="qzHim">${esc(nameOf(PARTNER))} Cevaplasın</button>`;
        $('#qzMe', body).onclick = () => newQuiz(ME); $('#qzHim', body).onclick = () => newQuiz(PARTNER); return;
      }
      const qs = toArr(d.qs), truth = d.truth || {}, guess = d.guess || {}, au = d.author, me = au === ME;
      const tDone = qs.every((_, i) => truth[i] !== undefined), gDone = qs.every((_, i) => guess[i] !== undefined);
      const reset = '<button class="btn sec full" id="qzNew" style="margin-top:14px">♻️ Yeni Test (roller değişir)</button>';
      if (!tDone) {
        if (!me) { body.innerHTML = `<div class="status-pill">✍️ ${esc(nameOf(au))} soruları cevaplıyor… (${Object.keys(truth).length}/${QN})</div><p class="mut small center">O bitirince sen tahmin edeceksin.</p>` + reset; bindNew(); return; }
        const i = qs.findIndex((_, k) => truth[k] === undefined), Q = QUIZ_BANK[qs[i]];
        body.innerHTML = `<div class="status-pill mine">Kendin hakkında cevapla · ${i + 1}/${QN}</div><div class="dq-card"><p>${esc(Q.q)}</p></div><div class="qz-opts">${Q.o.map((o, k) => `<button data-o="${k}">${esc(o)}</button>`).join('')}</div>`;
        $('.qz-opts', body).onclick = e => { const b = e.target.closest('[data-o]'); if (b) ref.child('truth/' + i).set(+b.dataset.o); };
        return;
      }
      if (!gDone) {
        if (me) { body.innerHTML = `<div class="status-pill">🤔 ${esc(nameOf(PARTNER))} tahmin ediyor… (${Object.keys(guess).length}/${QN})</div>` + reset; bindNew(); return; }
        const i = qs.findIndex((_, k) => guess[k] === undefined), Q = QUIZ_BANK[qs[i]];
        const lastI = i - 1, last = lastI >= 0 ? (guess[lastI] === truth[lastI] ? '<div class="dq-note ok">✅ Önceki soruyu bildin!</div>' : `<div class="dq-note">❌ Önceki: doğrusu "${esc(QUIZ_BANK[qs[lastI]].o[truth[lastI]])}"</div>`) : '';
        body.innerHTML = `<div class="status-pill mine">${esc(nameOf(au))} için tahmin et · ${i + 1}/${QN}</div>${last}<div class="dq-card"><small>${esc(nameOf(au))}:</small><p>${esc(Q.q)}</p></div><div class="qz-opts">${Q.o.map((o, k) => `<button data-o="${k}">${esc(o)}</button>`).join('')}</div>`;
        $('.qz-opts', body).onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; const ok = +b.dataset.o === truth[i]; vibrate(ok ? [20,30,20] : 60); ref.child('guess/' + i).set(+b.dataset.o); };
        return;
      }
      const score = qs.filter((_, i) => guess[i] === truth[i]).length;
      const msg = score === QN ? 'Kusursuz! Ruh ikizi 💞' : score >= 5 ? 'Çok iyi tanıyor 😍' : score >= 3 ? 'Fena değil, biraz daha sohbet 😄' : 'Hmm… daha çok tanışmanız lazım 😅';
      body.innerHTML = `<div class="sd-hero"><div class="num">${score}/${QN}</div><b>${me ? esc(nameOf(PARTNER)) + ' seni ne kadar tanıyor' : 'Sen ' + ACC[au] + ' ne kadar tanıyorsun'}</b><br><small>${msg}</small></div>`
        + qs.map((q, i) => { const Q = QUIZ_BANK[q], ok = guess[i] === truth[i]; return `<div class="qz-res ${ok ? 'ok' : ''}"><b>${ok ? '✅' : '❌'} ${esc(Q.q)}</b><small>Doğrusu: ${esc(Q.o[truth[i]])}${ok ? '' : ' · Tahmin: ' + esc(Q.o[guess[i]])}</small></div>`; }).join('') + reset;
      bindNew();
      try { const k = 'dh_qz_' + d.ts; if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); if (score >= 5) confetti(['🧠','💞','✨'], 20); } } catch(e){}
    };
    const bindNew = () => { const b = $('#qzNew', body); if (b) armConfirm(b, () => newQuiz(d.author === 'arda' ? 'yagmur' : 'arda')); };
    const cb = ref.on('value', s => { d = s.val(); draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* ---- 4'lü Bağla ---- */
const C4R = 6, C4C = 7;
function c4Win(cells, idx){
  const r = Math.floor(idx / C4C), c = idx % C4C, p = cells[idx];
  for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
    const line = [idx];
    for (const s of [1, -1]) { let rr = r + dr * s, cc = c + dc * s; while (rr >= 0 && rr < C4R && cc >= 0 && cc < C4C && cells[rr * C4C + cc] === p) { line.push(rr * C4C + cc); rr += dr * s; cc += dc * s; } }
    if (line.length >= 4) return line;
  }
  return null;
}
function openC4(){
  openPage("🔴 4'lü Bağla", (body, onClean) => {
    const ref = R('games/c4'); let d = null;
    const blank = first => ({ cells:'.'.repeat(C4R * C4C), turn:first, first, winner:null, line:[], last:-1, ts:Date.now() });
    const ch = u => u === 'arda' ? 'A' : 'Y';
    body.innerHTML = `<div class="scores" id="c4S"></div><div class="status-pill" id="c4P"></div><div class="c4-board" id="c4B"></div><button class="btn sec full" id="c4R" style="margin-top:14px">♻️ Yeni Oyun</button><p class="mut small center" style="margin-top:10px">Bir sütuna dokun, taşın en alta düşsün. Yan yana, alt alta ya da çapraz 4 taşı ilk dizen kazanır.</p>`;
    const draw = () => {
      const cells = d.cells, full = !cells.includes('.'), sc = d.score || {};
      $('#c4S', body).innerHTML = ['arda','yagmur'].map(u => `<div class="score ${!d.winner && !full && d.turn === u ? 'turn' : ''}"><i class="c4-dot ${ch(u)}"></i><span>${nameOf(u)}</span><b>${sc[u] || 0}</b></div>`).join('');
      const pill = $('#c4P', body); pill.className = 'status-pill';
      if (d.winner) { pill.classList.add('end'); pill.textContent = `🏆 Kazanan: ${nameOf(d.winner)}`; }
      else if (full) { pill.classList.add('end'); pill.textContent = '🤝 Berabere'; }
      else if (d.turn === ME) { pill.classList.add('mine'); pill.textContent = 'Sıra sende'; }
      else pill.textContent = `Sıra ${nameOf(d.turn)}'da`;
      const line = new Set(toArr(d.line));
      $('#c4B', body).innerHTML = [...cells].map((x, i) => `<div class="c4-c" data-c="${i % C4C}"><i class="${x !== '.' ? x : ''} ${line.has(i) ? 'win' : ''} ${d.last === i ? 'drop' : ''}"></i></div>`).join('');
    };
    $('#c4B', body).onclick = e => {
      const cell = e.target.closest('[data-c]'); if (!cell || !d) return;
      if (d.winner || !d.cells.includes('.')) { toast('Oyun bitti'); return; }
      if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
      const c = +cell.dataset.c;
      ref.transaction(cur => {
        cur = cur || blank('arda');
        if (cur.turn !== ME || cur.winner) return;
        let r = C4R - 1; while (r >= 0 && cur.cells[r * C4C + c] !== '.') r--;
        if (r < 0) return;
        const i = r * C4C + c; cur.cells = cur.cells.slice(0, i) + ch(ME) + cur.cells.slice(i + 1); cur.last = i;
        const w = c4Win(cur.cells, i);
        if (w) { cur.winner = ME; cur.line = w; cur.score = cur.score || {}; cur.score[ME] = (cur.score[ME] || 0) + 1; }
        else cur.turn = PARTNER;
        return cur;
      }).then(r => { if (r.committed) { vibrate(15); const v = r.snapshot.val(); if (v && v.winner === ME) confetti(['🏆','🔴','🔵'], 20); } else toast('Bu sütun dolu'); });
    };
    armConfirm($('#c4R', body), () => { const nf = d && d.first === 'arda' ? 'yagmur' : 'arda'; const b = blank(nf); b.score = (d && d.score) || {}; ref.set(b); });
    const cb = ref.on('value', s => { d = s.val() || blank('arda'); if (!d.cells) d.cells = '.'.repeat(C4R * C4C); draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* ---- Amiral Battı ---- */
const BS_N = 8, BS_SHIPS = [4, 3, 3, 2, 2];
function bsRandomFleet(){
  for (let tries = 0; tries < 500; tries++) {
    const g = Array(BS_N * BS_N).fill('.'); let ok = true;
    for (let s = 0; s < BS_SHIPS.length && ok; s++) {
      let placed = false;
      for (let t = 0; t < 200 && !placed; t++) {
        const h = Math.random() < .5, L = BS_SHIPS[s];
        const r = Math.floor(Math.random() * (h ? BS_N : BS_N - L + 1)), c = Math.floor(Math.random() * (h ? BS_N - L + 1 : BS_N));
        const cells = []; for (let k = 0; k < L; k++) cells.push((r + (h ? 0 : k)) * BS_N + c + (h ? k : 0));
        const free = cells.every(i => { const rr = Math.floor(i / BS_N), cc = i % BS_N; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const r2 = rr + dr, c2 = cc + dc; if (r2 >= 0 && r2 < BS_N && c2 >= 0 && c2 < BS_N && g[r2 * BS_N + c2] !== '.') return false; } return true; });
        if (free) { cells.forEach(i => g[i] = String(s)); placed = true; }
      }
      if (!placed) ok = false;
    }
    if (ok) return g.join('');
  }
  return null;
}
function openBS(){
  openPage('🚢 Amiral Battı', (body, onClean) => {
    const ref = R('games/bs'); let d = null;
    const blank = first => ({ fleet:{ arda:bsRandomFleet(), yagmur:bsRandomFleet() }, shots:{ arda:'.'.repeat(64), yagmur:'.'.repeat(64) }, ready:{}, turn:first, first, winner:null, ts:Date.now() });
    const grid = (fleet, shots, own, clickable) => `<div class="bs-grid ${own ? 'own' : ''}">${[...shots].map((s, i) => { const ship = fleet[i] !== '.'; let cls = 'bs-c'; if (own && ship) cls += ' ship'; if (s === 'h') cls += ' hit'; if (s === 'm') cls += ' miss'; if (s === 'h' && sunkAt(fleet, shots, i)) cls += ' sunk'; return `<div class="${cls}" ${clickable && s === '.' ? `data-i="${i}"` : ''}>${s === 'h' ? '💥' : s === 'm' ? '•' : ''}</div>`; }).join('')}</div>`;
    const sunkAt = (fleet, shots, i) => { const id = fleet[i]; for (let k = 0; k < 64; k++) if (fleet[k] === id && shots[k] !== 'h') return false; return true; };
    const draw = () => {
      if (!d) return;
      const ready = d.ready || {}, both = ready.arda && ready.yagmur;
      const myFleet = (d.fleet || {})[ME] || '', hisFleet = (d.fleet || {})[PARTNER] || '';
      const myShots = (d.shots || {})[ME] || '.'.repeat(64), hisShots = (d.shots || {})[PARTNER] || '.'.repeat(64);
      if (!both) {
        body.innerHTML = `<div class="status-pill">${ready[ME] ? `✅ Hazırsın · ${esc(nameOf(PARTNER))} bekleniyor…` : 'Filonu yerleştir'}</div>
          <div class="bs-label">Benim filom</div>${grid(myFleet, '.'.repeat(64), true, false)}
          ${ready[ME] ? '' : '<div class="row2" style="margin-top:12px"><button class="btn sec" id="bsShuf">🔀 Karıştır</button><button class="btn pink" id="bsReady">✅ Hazırım</button></div>'}
          <p class="mut small center" style="margin-top:10px">Gemiler: 4, 3, 3, 2, 2 kare. Vurursan tekrar atış yaparsın.</p><button class="btn sec full" id="bsNew" style="margin-top:8px">♻️ Yeni Oyun</button>`;
        const sh = $('#bsShuf', body); if (sh) sh.onclick = () => ref.child('fleet/' + ME).set(bsRandomFleet());
        const rd = $('#bsReady', body); if (rd) rd.onclick = () => ref.child('ready/' + ME).set(true);
      } else {
        const hitsNeeded = BS_SHIPS.reduce((a, b) => a + b, 0);
        const myHits = [...myShots].filter(x => x === 'h').length, hisHits = [...hisShots].filter(x => x === 'h').length;
        const pill = d.winner ? `<div class="status-pill end">🏆 Kazanan: ${esc(nameOf(d.winner))}</div>` : d.turn === ME ? '<div class="status-pill mine">🎯 Sıra sende — rakip denizine ateş et</div>' : `<div class="status-pill">${esc(nameOf(PARTNER))} nişan alıyor…</div>`;
        body.innerHTML = `${pill}<div class="bs-label">Rakip denizi <small>${myHits}/${hitsNeeded} isabet</small></div>${grid(hisFleet, myShots, !!d.winner, !d.winner && d.turn === ME)}
          <div class="bs-label" style="margin-top:14px">Benim filom <small>${hisHits}/${hitsNeeded} isabet aldı</small></div><div class="bs-small">${grid(myFleet, hisShots, true, false)}</div>
          <button class="btn sec full" id="bsNew" style="margin-top:14px">♻️ Yeni Oyun</button>`;
        const g = $('.bs-grid', body);
        g.onclick = e => {
          const c = e.target.closest('[data-i]'); if (!c) return; const i = +c.dataset.i;
          ref.transaction(cur => {
            if (!cur || cur.winner || cur.turn !== ME) return;
            const shots = (cur.shots || {})[ME] || '.'.repeat(64), fl = cur.fleet[PARTNER];
            if (shots[i] !== '.') return;
            const hit = fl[i] !== '.';
            const ns = shots.slice(0, i) + (hit ? 'h' : 'm') + shots.slice(i + 1);
            cur.shots = cur.shots || {}; cur.shots[ME] = ns; cur.lastShot = { by:ME, i, hit };
            if (hit) { if ([...fl].every((x, k) => x === '.' || ns[k] === 'h')) cur.winner = ME; }
            else cur.turn = PARTNER;
            return cur;
          }).then(r => {
            if (!r.committed) return; const v = r.snapshot.val(); if (!v) return;
            const ls = v.lastShot || {};
            if (ls.hit) { vibrate([30,40,60]); if (sunkAt(v.fleet[PARTNER], v.shots[ME], i)) toast('🔥 Gemi batırdın!'); else toast('💥 İsabet! Tekrar ateş et'); }
            else vibrate(20);
            if (v.winner === ME) { confetti(['🚢','💥','🏆'], 24); addWin('bs', ME); }
          });
        };
      }
      armConfirm($('#bsNew', body), () => ref.set(blank(d && d.first === 'arda' ? 'yagmur' : 'arda')));
    };
    const cb = ref.on('value', s => { d = s.val(); if (!d || !d.fleet) { ref.set(blank('arda')); return; } draw(); });
    onClean(() => ref.off('value', cb));
  });
}


/* =========================================================
   19. ORTAK YARDIMCILAR (v6)
   ========================================================= */
const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function downloadFile(name, text, type){
  if (/yedek|sohbet-/.test(name)) lsSet('dh_lastbackup', String(Date.now()));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type:type || 'text/plain;charset=utf-8' }));
  a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function sysMsg(text){ sendMsg({ type:'system', text }, { noReply:true }); }
function loadImage(file){ return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 1000); }; im.onerror = rej; im.src = u; }); }
function canvasBlob(c, type, q){ return new Promise(r => c.toBlob(r, type, q)); }

/* =========================================================
   20. UÇTAN UCA ŞİFRELEME (sohbet parolası → AES-GCM)
   ========================================================= */
// Anahtar sürümleri: parola değişince yeni sürüm (v2, v3…) oluşur; eski anahtarlar yeni anahtarla şifrelenip e2e/wrap'te saklanır,
// böylece yeni parolayı giren cihaz eski mesajları da açabilir. Mesajlarda kv alanı yoksa sürüm 1'dir.
const E2E = { key:null, v:1, keys:{} }, DEC = {};
const E2E_LS = 'dh_e2e_' + ROOM, E2E_LSK = 'dh_e2ek_' + ROOM;
const e2eOn = () => !!(S.e2e && S.e2e.on);
const e2eCurV = () => +((S.e2e || {}).v || 1);
const e2eReady = () => !!E2E.key && E2E.v >= e2eCurV();
async function e2eDerive(pass, v = 1){
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name:'PBKDF2', salt:new TextEncoder().encode('dumanla-e2e-' + ROOM + (v > 1 ? '-v' + v : '')), iterations:200000, hash:'SHA-256' }, base, { name:'AES-GCM', length:256 }, true, ['encrypt','decrypt']);
}
async function e2eEnc(text, key){ const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name:'AES-GCM', iv }, key || E2E.key, new TextEncoder().encode(text)); const o = { iv:b64(iv), ct:b64(ct) }; if (!key && E2E.v > 1) o.kv = E2E.v; return o; }
async function e2eDec(enc, key){ const k = key || E2E.keys[enc.kv || 1] || E2E.key; const pt = await crypto.subtle.decrypt({ name:'AES-GCM', iv:unb64(enc.iv) }, k, unb64(enc.ct)); return new TextDecoder().decode(pt); }
const e2eImport = raw => crypto.subtle.importKey('raw', unb64(raw), 'AES-GCM', true, ['encrypt','decrypt']);
async function e2eLoadLocal(){
  try { const j = JSON.parse(localStorage.getItem(E2E_LSK) || 'null');
    if (j && j.keys) { E2E.keys = {}; for (const v in j.keys) E2E.keys[v] = await e2eImport(j.keys[v]); E2E.v = +j.v || 1; E2E.key = E2E.keys[E2E.v] || null; return; }
    const raw = localStorage.getItem(E2E_LS); if (raw) { E2E.key = await e2eImport(raw); E2E.v = 1; E2E.keys = { 1:E2E.key }; } } catch(e) { E2E.key = null; E2E.keys = {}; }
}
async function e2eSaveLocal(key, v = 1, more){ E2E.keys = Object.assign({}, E2E.keys, more || {}, { [v]:key }); E2E.key = key; E2E.v = v;
  try { const o = {}; for (const kv in E2E.keys) o[kv] = b64(await crypto.subtle.exportKey('raw', E2E.keys[kv])); localStorage.setItem(E2E_LSK, JSON.stringify({ v, keys:o })); localStorage.setItem(E2E_LS, o[v]); } catch(e){}
  decryptAll(); renderE2EBar(); }
function queueDecrypt(m){
  if (!E2E.key || !m.enc) return;
  const ct = m.enc.ct;
  e2eDec(m.enc).then(t => {
    DEC[ct] = t;
    const cur = MSG_MAP.get(m.key);
    if (cur && cur.enc && cur.enc.ct === ct) { cur.text = t; cur.locked = false; if (CHAT_OPEN) rerenderRow(m.key); renderChatRow(); renderPinBar(); if (CHAT_OPEN && now() - cur.ts < 20000) wordFx(cur); }
  }).catch(() => {});
}
function decryptAll(){ MSGS.forEach(m => { if (m.locked) queueDecrypt(m); }); }
function renderE2EBar(){
  const bar = $('#e2eBar'); if (!bar) return;
  const need = e2eOn() && !e2eReady() || MSGS.some(m => m.locked) && !E2E.key;
  bar.classList.toggle('hidden', !need);
  bar.innerHTML = '🔒 Şifreli sohbet — okumak ve yazmak için sohbet parolasını gir <b>›</b>';
}
function openE2ESheet(){
  const cfg = S.e2e || {};
  let h = '<h3>🛡️ Uçtan Uca Şifreleme</h3><div class="stack">';
  if (!cfg.check) {
    h += `<p class="small">Açarsan bundan sonraki mesajlar telefonda şifrelenip öyle gönderilir; Firebase'de yalnızca okunamaz bir veri durur. İkinizin bileceği bir <b>sohbet parolası</b> belirle. Yağmur da kendi telefonunda aynı parolayı bir kez girecek.</p>
      <input id="ep1" type="password" placeholder="Sohbet parolası (en az 6 karakter)"><input id="ep2" type="password" placeholder="Parolayı tekrar yaz">
      <button class="btn pink full" id="eOn">🔒 Şifrelemeyi Aç</button><p class="mut small">Parolayı unutursanız şifreli mesajlar bir daha açılamaz. Eski mesajlar olduğu gibi kalır.</p>`;
  } else if (!e2eReady()) {
    h += `<p class="small">${E2E.key ? '🔁 Sohbet parolası değişti. Yeni parolayı gir.' : 'Bu cihazda sohbet anahtarı yok.'} ${esc(nameOf(cfg.by))}'ın belirlediği sohbet parolasını gir.</p><input id="ep1" type="password" placeholder="Sohbet parolası"><button class="btn pink full" id="eUnlock">🔓 Anahtarı Kaydet</button>`;
  } else {
    h += `<div class="dq-note ok">✅ Bu cihazda anahtar kayıtlı. ${cfg.on ? 'Yeni mesajlar şifreli gidiyor.' : 'Şifreleme şu an kapalı.'}</div>
      ${cfg.on ? '<button class="btn sec full" id="eOff">Şifrelemeyi Kapat (yeni mesajlar şifresiz gider)</button>' : '<button class="btn pink full" id="eReOn">🔒 Şifrelemeyi Tekrar Aç</button>'}
      <details class="e2e-chg"><summary class="btn sec full">🔁 Sohbet parolasını değiştir</summary>
        <input id="ec0" type="password" placeholder="Şu anki parola"><input id="ec1" type="password" placeholder="Yeni parola (en az 6)"><input id="ec2" type="password" placeholder="Yeni parola tekrar">
        <button class="btn pink full" id="eChg">Parolayı değiştir</button><p class="mut small">Eski mesajlar okunmaya devam eder. ${esc(nameOf(PARTNER))} bir sonraki açılışta yeni parolayı bir kez girer.</p></details>
      <button class="btn danger full" id="eForget">Anahtarı Bu Cihazdan Sil</button>`;
  }
  openSheet(h + '</div>', b => {
    const on = $('#eOn', b);
    if (on) on.onclick = async () => {
      const p1 = $('#ep1', b).value, p2 = $('#ep2', b).value;
      if (p1.length < 6) { toast('En az 6 karakter'); return; }
      if (p1 !== p2) { toast('Parolalar aynı değil'); return; }
      on.disabled = true; on.textContent = 'Anahtar oluşturuluyor…';
      const key = await e2eDerive(p1);
      await R('e2e').set({ on:true, check:await e2eEnc('dumanla-ok', key), by:ME, ts:TS });
      await e2eSaveLocal(key);
      sysMsg(`🔒 ${nameOf(ME)} uçtan uca şifrelemeyi açtı`); closeSheet(); toast('🔒 Şifreleme açık');
    };
    const un = $('#eUnlock', b);
    if (un) un.onclick = async () => {
      un.disabled = true; un.textContent = 'Kontrol ediliyor…';
      try { const v = e2eCurV(); const key = await e2eDerive($('#ep1', b).value, v); if (await e2eDec(cfg.check, key) !== 'dumanla-ok') throw 0;
        const more = {}; for (const ov in (cfg.wrap || {})) { try { more[ov] = await e2eImport(await e2eDec(cfg.wrap[ov], key)); } catch(x) {} }
        await e2eSaveLocal(key, v, more); closeSheet(); toast('🔓 Anahtar kaydedildi'); }
      catch(e) { toast('Parola yanlış'); un.disabled = false; un.textContent = '🔓 Anahtarı Kaydet'; }
    };
    const off = $('#eOff', b); if (off) armConfirm(off, () => { R('e2e/on').set(false); sysMsg(`🔓 ${nameOf(ME)} uçtan uca şifrelemeyi kapattı`); closeSheet(); });
    const re = $('#eReOn', b); if (re) re.onclick = () => { R('e2e/on').set(true); sysMsg(`🔒 ${nameOf(ME)} uçtan uca şifrelemeyi açtı`); closeSheet(); };
    const cg = $('#eChg', b); if (cg) cg.onclick = async () => {
      const p0 = $('#ec0', b).value, p1 = $('#ec1', b).value, p2 = $('#ec2', b).value;
      if (p1.length < 6) return toast('Yeni parola en az 6 karakter'); if (p1 !== p2) return toast('Yeni parolalar aynı değil'); if (p1 === p0) return toast('Yeni parola eskisiyle aynı');
      cg.disabled = true; cg.textContent = 'Değiştiriliyor…';
      try { const cv = e2eCurV(); const ok = await e2eDec(cfg.check, await e2eDerive(p0, cv)).catch(() => ''); if (ok !== 'dumanla-ok') throw new Error('Şu anki parola yanlış');
        const nv = cv + 1, nk = await e2eDerive(p1, nv), wrap = {};
        for (const ov in E2E.keys) wrap[ov] = await e2eEnc(b64(await crypto.subtle.exportKey('raw', E2E.keys[ov])), nk);
        const check = Object.assign(await e2eEnc('dumanla-ok', nk), { kv:nv });
        const r = await R('e2e').transaction(x => (x && +(x.v || 1) === cv) ? Object.assign(x, { v:nv, check, wrap, by:ME, ts:Date.now() }) : undefined);
        if (!r.committed) throw new Error('Parola az önce başka cihazda değişti, tekrar dene');
        await e2eSaveLocal(nk, nv); sysMsg(`🔁 ${nameOf(ME)} sohbet parolasını değiştirdi`); closeSheet(); toast('🔁 Parola değişti');
      } catch(err) { toast(err.message || 'Değiştirilemedi'); cg.disabled = false; cg.textContent = 'Parolayı değiştir'; }
    };
    const fg = $('#eForget', b); if (fg) armConfirm(fg, () => { E2E.key = null; E2E.keys = {}; E2E.v = 1; try { localStorage.removeItem(E2E_LSK); } catch(e){} try { localStorage.removeItem(E2E_LS); } catch(e){} closeSheet(); renderE2EBar(); toast('Anahtar silindi'); });
  });
}

/* =========================================================
   21. KAYBOLAN MESAJLAR & TEMA
   ========================================================= */
const VANISH = { off:['Kapalı',0], '1h':['1 saat',3600e3], '24h':['24 saat',864e5], '7d':['7 gün',7 * 864e5] };
const vanishKey = () => (S.chatcfg || {}).vanish || 'off';
const vanishMs = () => (VANISH[vanishKey()] || VANISH.off)[1];
function openVanishSheet(){
  openSheet(`<h3>⏳ Kaybolan Mesajlar</h3><p class="mut small" style="margin-bottom:10px">Açıkken gönderilen mesajlar seçilen süreden sonra ikiniz için de silinir. Daha önceki mesajlara dokunulmaz.</p>
    ${Object.entries(VANISH).map(([k, [n]]) => `<button class="sheet-item" data-v="${k}">${vanishKey() === k ? '✅' : '⚪'} ${n}</button>`).join('')}`, b => {
    b.onclick = e => { const x = e.target.closest('[data-v]'); if (!x) return; const k = x.dataset.v; if (k === vanishKey()) { closeSheet(); return; }
      R('chatcfg/vanish').set(k); sysMsg(k === 'off' ? `⏳ ${nameOf(ME)} kaybolan mesajları kapattı` : `⏳ ${nameOf(ME)} kaybolan mesajları açtı: ${VANISH[k][0]}`); closeSheet(); };
  });
}
function cleanupExpired(){
  if (!MSG_LOADED) return;
  MSGS.filter(m => m.expireAt && m.expireAt < now()).forEach(m => { [m.img, m.videoUrl, m.audio].filter(u => u && /res\.cloudinary\.com/.test(u)).forEach(u => workerCall('/cdel', { url:u }).catch(() => {})); MSG_REF.child(m.key).remove(); R('reactions/' + m.key).remove(); R('pins/' + m.key).remove(); });
}
const svgUrl = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const PATTERNS = {
  hearts: c => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='72' height='72'><path d='M18 26c-4-4.5-11-1.4-11 4 0 5.4 11 12 11 12s11-6.6 11-12c0-5.4-7-8.5-11-4z' fill='${c}' opacity='.13'/><path d='M54 56c-2.7-3-7.3-.9-7.3 2.7 0 3.6 7.3 8 7.3 8s7.3-4.4 7.3-8c0-3.6-4.6-5.7-7.3-2.7z' fill='${c}' opacity='.10'/><path d='M57 12c-1.8-2-4.8-.6-4.8 1.8 0 2.4 4.8 5.3 4.8 5.3s4.8-2.9 4.8-5.3c0-2.4-3-3.8-4.8-1.8z' fill='${c}' opacity='.09'/></svg>`),
  stars: c => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><g fill='${c}'><circle cx='10' cy='12' r='1.4' opacity='.5'/><circle cx='52' cy='30' r='1' opacity='.4'/><circle cx='30' cy='66' r='1.2' opacity='.45'/><circle cx='70' cy='70' r='.9' opacity='.35'/><path d='M62 8l1.5 3.5L67 13l-3.5 1.5L62 18l-1.5-3.5L57 13l3.5-1.5z' opacity='.35'/><path d='M22 38l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z' opacity='.3'/></g></svg>`),
  petals: c => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90'><g fill='${c}'><ellipse cx='18' cy='20' rx='6' ry='3.4' transform='rotate(30 18 20)' opacity='.14'/><ellipse cx='64' cy='48' rx='5' ry='2.8' transform='rotate(-25 64 48)' opacity='.12'/><ellipse cx='30' cy='74' rx='4.4' ry='2.5' transform='rotate(70 30 74)' opacity='.11'/><ellipse cx='78' cy='12' rx='3.6' ry='2' transform='rotate(-60 78 12)' opacity='.1'/></g></svg>`),
  dots: c => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='3' cy='3' r='1.2' fill='${c}' opacity='.14'/></svg>`)
};
const tintBg = (rgb, pat) => `${pat ? pat + ', ' : ''}radial-gradient(120% 55% at 50% 0%, rgba(${rgb},.2), transparent 70%), var(--bg)`;
const THEMES = {
  klasik:{ n:'Uygulama Rengi', me:'var(--blue)', bg:'var(--bg)' },
  ig:{ n:'Instagram', me:'linear-gradient(180deg,#a033ff,#ff5c87 70%,#ff8a3d)', bg:'var(--bg)' },
  kalpli:{ n:'Kalpli 💗', me:'linear-gradient(180deg,#ff8db0,#ff2d6f)', bg:tintBg('255,61,127', PATTERNS.hearts('#ff3d7f')) },
  bordo:{ n:'Bordo 🍷', me:'linear-gradient(180deg,#e91e63,#880e4f)', bg:tintBg('216,27,96', PATTERNS.hearts('#d81b60')) },
  sakura:{ n:'Sakura 🌸', me:'linear-gradient(180deg,#f8a5c2,#ec407a)', bg:tintBg('240,98,146', PATTERNS.petals('#f06292')) },
  yildizli:{ n:'Yıldızlı ✨', me:'linear-gradient(180deg,#7c83ff,#3d36b8)', bg:tintBg('124,131,255', PATTERNS.stars('#9fa6ff')) },
  gunbatimi:{ n:'Gün Batımı', me:'linear-gradient(180deg,#ff9a5a,#ff3d77)', bg:tintBg('255,122,69') },
  okyanus:{ n:'Okyanus', me:'linear-gradient(180deg,#00c6ff,#0061ff)', bg:tintBg('10,162,255', PATTERNS.dots('#0aa2ff')) },
  lavanta:{ n:'Lavanta', me:'linear-gradient(180deg,#b28dff,#7b5cff)', bg:tintBg('139,108,255') },
  orman:{ n:'Orman', me:'linear-gradient(180deg,#43c46b,#1d8a4a)', bg:tintBg('47,179,109') },
  ask:{ n:'Aşk', me:'linear-gradient(180deg,#ff5f8f,#e0115f)', bg:tintBg('224,17,95') },
  kahve:{ n:'Kahve ☕', me:'linear-gradient(180deg,#c69060,#7f5539)', bg:tintBg('176,122,79', PATTERNS.dots('#b07a4f')) },
  neon:{ n:'Neon', me:'linear-gradient(180deg,#00e5ff,#7c4dff)', bg:tintBg('0,229,255') },
  altin:{ n:'Altın', me:'linear-gradient(180deg,#ffd54f,#e09a00)', bg:tintBg('224,168,0', PATTERNS.stars('#e0a800')) },
  gece:{ n:'Gece', me:'#4a4a50', bg:'var(--bg)' },
  // Tam ekran temalar: başlık ve yazma çubuğu da temanın içinde (Instagram DM gibi)
  kalpler:{ n:'Kalpler', full:true, dark:true, me:'#ffc4dd', meTx:'#5a0a2c', them:'rgba(110,8,45,.72)', themTx:'#fff', bar:'rgba(110,8,45,.55)',
    bg:`${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 390 844' preserveAspectRatio='xMidYMid slice'><defs><radialGradient id='h' cx='35%' cy='30%' r='75%'><stop offset='0' stop-color='#ffd1e6' stop-opacity='.95'/><stop offset='.45' stop-color='#f0468f' stop-opacity='.85'/><stop offset='1' stop-color='#8c0f45' stop-opacity='.9'/></radialGradient><filter id='a' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='.45'/></filter><filter id='b' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='1.5'/></filter><path id='k' d='M12 21s-7-4.6-9.5-9A5.4 5.4 0 0 1 12 5.6 5.4 5.4 0 0 1 21.5 12C19 16.4 12 21 12 21z'/></defs><g fill='url(#h)'><use href='#k' filter='url(#b)' transform='translate(-30 150) scale(6.4) rotate(-14 12 12)'/><use href='#k' filter='url(#a)' transform='translate(250 230) scale(5.2) rotate(12 12 12)'/><use href='#k' filter='url(#a)' transform='translate(150 470) scale(5.8) rotate(-6 12 12)'/><use href='#k' filter='url(#b)' transform='translate(-20 560) scale(4.4) rotate(18 12 12)'/><use href='#k' filter='url(#a)' transform='translate(270 640) scale(4.2) rotate(-20 12 12)'/><use href='#k' filter='url(#b)' transform='translate(230 -30) scale(4.8) rotate(8 12 12)'/></g><g fill='#fff'><circle cx='300' cy='255' r='2'/><circle cx='96' cy='200' r='1.6'/><circle cx='210' cy='520' r='2.2'/><circle cx='60' cy='610' r='1.4'/><circle cx='330' cy='690' r='1.8'/><circle cx='176' cy='96' r='1.4'/></g></svg>`)} center/cover no-repeat, linear-gradient(160deg,#c2185b,#7a0c3a)` },
  gecemavisi:{ n:'Gece Mavisi', full:true, dark:true, me:'#7aa2ff', meTx:'#0b1230', them:'rgba(42,58,110,.85)', themTx:'#fff', bar:'rgba(20,30,70,.6)', bg:`${PATTERNS.stars('#c9d6ff')}, linear-gradient(160deg,#1b2a5c,#0b1230)` },
  lavantafull:{ n:'Lavanta Rüyası', full:true, dark:true, me:'#ede4ff', meTx:'#3a2170', them:'rgba(60,30,120,.7)', themTx:'#fff', bar:'rgba(50,25,100,.55)', bg:`${PATTERNS.petals('#ffffff')}, linear-gradient(160deg,#a78bfa,#5b3fb8)` },
  okyanusfull:{ n:'Derin Okyanus', full:true, dark:true, me:'#c8f4ff', meTx:'#05384a', them:'rgba(5,60,80,.7)', themTx:'#fff', bar:'rgba(5,50,70,.55)', bg:`${PATTERNS.dots('#ffffff')}, linear-gradient(160deg,#22b8cf,#0b5e7a)` },
  gunbatimifull:{ n:'Gün Batımı Pembesi', full:true, dark:true, me:'#fff0d9', meTx:'#6b1a2e', them:'rgba(120,20,50,.6)', themTx:'#fff', bar:'rgba(110,20,45,.5)', bg:'linear-gradient(170deg,#ffb36b,#e2456b 60%,#8e2350)' },
  ormanfull:{ n:'Orman', full:true, dark:true, me:'#d7f5c8', meTx:'#163a24', them:'rgba(10,40,20,.7)', themTx:'#fff', bar:'rgba(10,40,20,.55)', bg:`${PATTERNS.petals('#d7f5c8')}, linear-gradient(160deg,#3f7d4e,#163a24)` },
  lilyumbeyaz:{ n:'Lilyum Beyaz', full:true, dark:false, me:'#e9d5ff', meTx:'#2a1450', them:'#ffffff', themTx:'#1d1d22', bar:'rgba(255,255,255,.85)', bg:`${PATTERNS.petals('#c9a7ff')}, linear-gradient(170deg,#fbf8f4,#f1e9f7)` }
};
// Kişisel sohbet teması: "Sadece bende" seçilirse ortak temanın yerine bu cihazda (ve aynı hesabın diğer cihazlarında) bu görünür
const chatThemeKey = () => { const c = S.chatcfg || {}; const mine = ((c.personal || {})[ME]); return THEMES[mine] ? mine : (THEMES[c.theme] ? c.theme : 'klasik'); };
function applyTheme(){
  const t = THEMES[chatThemeKey()] || THEMES.klasik, ch = $('#chat');
  ch.style.setProperty('--me-bg', t.me); ch.style.setProperty('--chat-bg', t.bg);
  const set = (k, v) => v ? ch.style.setProperty(k, v) : ch.style.removeProperty(k);
  set('--me-tx', t.meTx); set('--them-bg', t.them); set('--them-tx', t.themTx); set('--chat-bar', t.bar);
  ch.classList.toggle('ct-full', !!t.full); ch.classList.toggle('ct-dark', !!(t.full && t.dark)); ch.classList.toggle('ct-light', !!(t.full && !t.dark));
}
function openThemeSheet(mode){
  const c = S.chatcfg || {}, mine = (c.personal || {})[ME];
  mode = mode || (mine ? 'me' : 'both');
  const cur = mode === 'me' ? (mine || '') : (c.theme || 'klasik');
  const sw = t => t.full ? `background:${((t.bg.match(/linear-gradient\(.*\)\s*$/) || [])[0] || t.me)}` : `background:${t.me}`;
  openSheet(`<h3>🎨 Sohbet Teması</h3>
    <div class="seg" id="thMode"><button data-m="both" class="${mode === 'both' ? 'on' : ''}">İkimiz</button><button data-m="me" class="${mode === 'me' ? 'on' : ''}">Sadece bende</button></div>
    <p class="mut small center" style="margin:8px 0 12px">${mode === 'me' ? 'Seçtiğin tema yalnızca senin ekranında görünür; ' + esc(nameOf(PARTNER)) + ' kendi temasını görür.' : 'Tema ikinizin sohbetinde de değişir.'}</p>
    <b class="th-h">Tam ekran temalar</b><div class="theme-grid">${Object.entries(THEMES).filter(([, t]) => t.full).map(([k, t]) => `<button data-th="${k}" class="${k === cur ? 'on' : ''}"><span style="${sw(t)}"></span>${t.n}</button>`).join('')}</div><b class="th-h">Sadece balon rengi</b><div class="theme-grid">${Object.entries(THEMES).filter(([, t]) => !t.full).map(([k, t]) => `<button data-th="${k}" class="${k === cur ? 'on' : ''}"><span style="${sw(t)}"></span>${t.n}</button>`).join('')}</div>
    ${mode === 'me' && mine ? '<button class="btn ghost full" id="thBack" style="margin-top:10px">Ortak temaya dön</button>' : ''}
    <label class="btn sec full" style="margin-top:12px">🖼️ Kendi fotoğrafını arka plan yap<input type="file" id="bgF" accept="image/*" hidden></label>${c.bgImage ? '<button class="btn ghost full" id="bgX" style="margin-top:6px">Arka plan fotoğrafını kaldır</button>' : ''}`, b => {
    $('#bgF', b).onchange = e => { const f = e.target.files[0]; if (f) { closeSheet(); setChatBg(f); } };
    const bx = $('#bgX', b); if (bx) bx.onclick = () => { R('chatcfg/bgImage').remove(); closeSheet(); toast('Arka plan kaldırıldı'); };
    const tb = $('#thBack', b); if (tb) tb.onclick = () => { R(`chatcfg/personal/${ME}`).remove(); closeSheet(); toast('Ortak temaya dönüldü'); };
    $('#thMode', b).onclick = e => { const m = e.target.closest('[data-m]'); if (m && m.dataset.m !== mode) openThemeSheet(m.dataset.m); };
    $$('.theme-grid', b).forEach(g => g.onclick = e => { const x = e.target.closest('[data-th]'); if (!x || x.dataset.th === cur) return;
      if (mode === 'me') { R(`chatcfg/personal/${ME}`).set(x.dataset.th); toast(`🎨 "${THEMES[x.dataset.th].n}" yalnızca sende`); }
      else { R('chatcfg/theme').set(x.dataset.th); sysMsg(`🎨 ${nameOf(ME)} sohbet temasını "${THEMES[x.dataset.th].n}" yaptı`); }
      closeSheet(); });
  });
}

/* ---- kelime efektleri ---- */
const WORD_FX = [
  [/seni ?seviyorum|seviyorum seni|çok seviyorum|love you/, ['❤️','💖','💕','💗','💘']],
  [/iyi geceler|tatlı rüyalar/, ['🌙','⭐','✨','💤']],
  [/günaydın/, ['☀️','🌼','🌤️','💛']],
  [/iyi ki doğdun|doğum günün kutlu/, ['🎂','🎉','🎈','🎁']],
  [/özledim/, ['🥺','💗','💞']],
  [/tebrikler|helal olsun|bravo/, ['🎉','👏','✨']],
  [/hahaha|ahahah|kdkdkd|jsjsjs|sjsjsj/, ['😂','🤣']]
];
const FX_DONE = new Set();
function wordFx(m){
  if (!m || !m.text || m.locked || m.ghost || m.blur || FX_DONE.has(m.key)) return;
  const t = trLower(m.text);
  for (const [re, ch] of WORD_FX) if (re.test(t)) { FX_DONE.add(m.key); confetti(ch, 30); return; }
}

/* =========================================================
   22. UYGULAMA KİLİDİ & PANİK
   ========================================================= */
const LOCK_KEY = 'dh_applock';
const lockCfg = () => { try { return JSON.parse(localStorage.getItem(LOCK_KEY) || 'null'); } catch(e) { return null; } };
let LOCKED = false, hiddenAt = 0, lockPin = '';
async function bioAvailable(){ try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch(e) { return false; } }
async function bioRegister(){
  const cred = await navigator.credentials.create({ publicKey:{ challenge:crypto.getRandomValues(new Uint8Array(32)), rp:{ name:'Lilyum' },
    user:{ id:crypto.getRandomValues(new Uint8Array(16)), name:ME, displayName:nameOf(ME) },
    pubKeyCredParams:[{ type:'public-key', alg:-7 }, { type:'public-key', alg:-257 }],
    authenticatorSelection:{ authenticatorAttachment:'platform', userVerification:'required', residentKey:'discouraged' }, timeout:60000 } });
  return b64(cred.rawId);
}
async function bioCheck(id){
  await navigator.credentials.get({ publicKey:{ challenge:crypto.getRandomValues(new Uint8Array(32)), allowCredentials:[{ type:'public-key', id:unb64(id) }], userVerification:'required', timeout:60000 } });
  return true;
}
function showLock(){
  const c = lockCfg(); if (!c) return;
  LOCKED = true; lockPin = '';
  $('#lockAv').innerHTML = avatar(ME || 'arda', 'xl');
  $('#lockMsg').textContent = "Kilidi açmak için PIN'ini gir";
  $$('#lockDots i').forEach(d => d.classList.remove('on'));
  $('#lockBio').classList.toggle('hidden', !c.bio);
  $('#lockScreen').classList.remove('hidden');
  if (c.bio) setTimeout(tryBio, 300);
}
function unlock(){ LOCKED = false; $('#lockScreen').classList.add('hidden'); vibrate(15); }
async function tryBio(){ const c = lockCfg(); if (!c || !c.bio || !LOCKED) return; try { await bioCheck(c.bio); unlock(); } catch(e){} }
$('#lockPad').addEventListener('click', async e => {
  const k = (e.target.closest('[data-k]') || {}).dataset; if (!k) return;
  const c = lockCfg(); if (!c) { unlock(); return; }
  vibrate(8);
  if (k.k === 'del') lockPin = lockPin.slice(0, -1);
  else if (k.k === 'bio') { tryBio(); return; }
  else if (lockPin.length < 4) lockPin += k.k;
  $$('#lockDots i').forEach((d, i) => d.classList.toggle('on', i < lockPin.length));
  if (lockPin.length === 4) {
    const lf = (() => { try { return JSON.parse(lsGet('dh_lockfail', '{}')) || {}; } catch(e) { return {}; } })();
    if (lf.until && lf.until > Date.now()) { $('#lockMsg').textContent = `Çok fazla deneme — ${Math.ceil((lf.until - Date.now()) / 1000)} sn bekle`; lockPin = ''; $$('#lockDots i').forEach(d => d.classList.remove('on')); return; }
    const ok = await sha256Hex('dumanla-lock:' + c.salt + ':' + lockPin) === c.hash;
    if (ok) lsSet('dh_lockfail', '{}');
    else { const n = (lf.n || 0) + 1; lsSet('dh_lockfail', JSON.stringify({ n, until:n >= 5 ? Date.now() + Math.min(600, 30 * Math.pow(2, n - 5)) * 1000 : 0 })); }
    if (ok) unlock();
    else { const dots = $('#lockDots'); dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake'); $('#lockMsg').textContent = 'Yanlış PIN'; vibrate(120); lockPin = ''; setTimeout(() => $$('#lockDots i').forEach(d => d.classList.remove('on')), 300); }
  }
});
$('#lockBio').onclick = tryBio;
$('#lockOut').onclick = async () => { try { localStorage.removeItem(LOCK_KEY); } catch(e){} await wipeLocal(); try { await auth.signOut(); } catch(e){} location.reload(); };
document.addEventListener('visibilitychange', () => {
  if (!ME) return;
  if (document.hidden) hiddenAt = Date.now();
  else { const lc = lockCfg(); if (lc && hiddenAt && Date.now() - hiddenAt > (lc.delay ?? 60000)) showLock(); hiddenAt = 0; checkMorning(); }
});
function openLockSheet(){
  const c = lockCfg();
  openSheet(`<h3>🔐 Uygulama Kilidi</h3><div class="stack">${c
    ? `<div class="dq-note ok">✅ Kilit açık. Uygulama açılınca ve seçtiğin süreden uzun arka planda kalınca PIN sorulur.</div>
       <div class="seg" id="lkDelay">${[[0,'Hemen'],[60000,'1 dk'],[300000,'5 dk']].map(([v, n]) => `<button data-d="${v}" class="${(c.delay ?? 60000) === v ? 'on' : ''}">${n}</button>`).join('')}</div>
       <button class="btn sec full" id="lkBio">${c.bio ? '👆 Face ID / Parmak İzini Kaldır' : '👆 Face ID / Parmak İzi Ekle'}</button>
       <input id="lkCur" type="password" inputmode="numeric" maxlength="4" placeholder="Kapatmak için mevcut PIN"><button class="btn danger full" id="lkOff">Kilidi Kapat</button>`
    : `<p class="small">Bu cihaz için 4 haneli bir PIN belirle. Telefonun başkasının elinde olsa bile uygulama açılmaz.</p>
       <input id="lk1" type="password" inputmode="numeric" maxlength="4" placeholder="4 haneli PIN"><input id="lk2" type="password" inputmode="numeric" maxlength="4" placeholder="PIN'i tekrar yaz">
       <button class="btn pink full" id="lkOn">🔐 Kilidi Aç</button>`}
    <p class="mut small">Kilit yalnızca bu cihazda geçerlidir. PIN'i unutursan kilit ekranındaki "çıkış yap" ile hesabından çıkıp tekrar girebilirsin.</p></div>`, b => {
    const on = $('#lkOn', b);
    if (on) on.onclick = async () => {
      const p1 = $('#lk1', b).value, p2 = $('#lk2', b).value;
      if (!/^\d{4}$/.test(p1)) { toast('4 rakam gir'); return; } if (p1 !== p2) { toast("PIN'ler aynı değil"); return; }
      const salt = b64(crypto.getRandomValues(new Uint8Array(12)));
      const cfg = { salt, hash:await sha256Hex('dumanla-lock:' + salt + ':' + p1), bio:null };
      localStorage.setItem(LOCK_KEY, JSON.stringify(cfg)); toast('🔐 Kilit açıldı');
      if (await bioAvailable()) openLockSheet(); else closeSheet();
    };
    const off = $('#lkOff', b);
    if (off) off.onclick = async () => { if (await sha256Hex('dumanla-lock:' + c.salt + ':' + $('#lkCur', b).value) !== c.hash) { toast('PIN yanlış'); return; } localStorage.removeItem(LOCK_KEY); closeSheet(); toast('Kilit kapatıldı'); };
    const dl = $('#lkDelay', b); if (dl) dl.onclick = e => { const x = e.target.closest('[data-d]'); if (!x) return; const cfg = lockCfg(); if (!cfg) return; cfg.delay = +x.dataset.d; localStorage.setItem(LOCK_KEY, JSON.stringify(cfg)); $$('#lkDelay button', b).forEach(y => y.classList.toggle('on', y === x)); toast('Kilit süresi ayarlandı'); };
    const bio = $('#lkBio', b);
    if (bio) bio.onclick = async () => {
      const cfg = lockCfg(); if (!cfg) return;
      if (cfg.bio) { cfg.bio = null; localStorage.setItem(LOCK_KEY, JSON.stringify(cfg)); toast('Biyometri kaldırıldı'); openLockSheet(); return; }
      if (!(await bioAvailable())) { toast('Bu cihazda Face ID / parmak izi kullanılamıyor'); return; }
      try { cfg.bio = await bioRegister(); localStorage.setItem(LOCK_KEY, JSON.stringify(cfg)); toast('👆 Biyometri eklendi'); openLockSheet(); } catch(e) { toast('Eklenemedi: ' + (e.message || e.name)); }
    };
  });
}
/* panik */
let SHAKE_ON = false; try { SHAKE_ON = localStorage.getItem('dh_shake') === '1'; } catch(e){}
function panic(){
  closeSheet();
  if ($('#lightbox').classList.contains('show')) closeLightbox();
  if (CALL || INCOMING) { if (CALL && !CALL.muted) { CALL.muted = true; CALL.local.getAudioTracks().forEach(t => t.enabled = false); } }
  openCamo(); currentBack = () => { if (lockCfg()) showLock(); goHub(); if (CALL || INCOMING) showCallScreen(); };
  hideCallScreenSoft();
}
function hideCallScreenSoft(){ $('#callScreen').classList.add('hidden'); }
let lastShake = 0, shakeN = 0;
window.addEventListener('devicemotion', e => {
  if (!SHAKE_ON || !ME) return;
  const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return;
  const mag = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
  if (mag > 28) { const t = Date.now(); shakeN = (t - lastShake < 900) ? shakeN + 1 : 1; lastShake = t; if (shakeN >= 3) { shakeN = 0; panic(); } }
});
async function toggleShake(){
  if (!SHAKE_ON && typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) {
    try { if (await DeviceMotionEvent.requestPermission() !== 'granted') { toast('Hareket izni verilmedi'); return; } } catch(e) { toast('Hareket izni alınamadı'); return; }
  }
  SHAKE_ON = !SHAKE_ON; try { localStorage.setItem('dh_shake', SHAKE_ON ? '1' : '0'); } catch(e){}
  toast(SHAKE_ON ? '📚 Telefonu sallayınca yazım kuralları açılacak' : 'Sallama kapatıldı');
}

/* =========================================================
   23. AYARLAR, PROFİL, YEDEK
   ========================================================= */
function renderTopActions(){
  const el = $('#topActions'); if (!el) return;
  el.innerHTML = (INSTALL_EVT || (isIOS && !isStandalone()) ? '<button class="btn ghost sm" data-top="install" title="Uygulamayı yükle">📲</button>' : '')
    + '<button class="btn ghost sm" data-top="settings" title="Ayarlar">⚙️</button>';
}
$('#topActions').addEventListener('click', e => {
  const b = e.target.closest('[data-top]'); if (!b) return;
  if (b.dataset.top === 'panic') panic();
  if (b.dataset.top === 'settings') openSettings();
});
async function enableNotifications(){
  if (!('Notification' in window)) { toast('Bu tarayıcı bildirim desteklemiyor' + (isIOS ? ' — önce ana ekrana ekle' : '')); return; }
  if (Notification.permission === 'granted') { toast('🔔 Bildirimler zaten açık'); return; }
  if (Notification.permission === 'denied') { toast('Bildirimler tarayıcı ayarlarından engellenmiş'); return; }
  const r = await Notification.requestPermission();
  if (r === 'granted') { toast('🔔 Bildirimler açıldı'); notify('Lilyum', 'Bildirimler çalışıyor 💞', 'test', true); }
}
function openSettings(){
  const lk = lockCfg(), nOn = 'Notification' in window && Notification.permission === 'granted';
  const th = (THEMES[(S.chatcfg || {}).theme] || THEMES.klasik).n;
  const e2 = e2eOn() ? (E2E.key ? 'Açık' : 'Parola gerekli') : 'Kapalı';
  openSheet(`<h3>⚙️ Ayarlar</h3>
    <button class="sheet-item" data-s="appear">🌓 Görünüm & uygulama teması <small>${{ light:'Açık', dark:'Koyu', system:'Sistem', auto:'Saate göre' }[lsGet(MODE_KEY, 'dark')]}</small></button>
    <button class="sheet-item" data-s="profile">👤 Profil fotoğrafı</button>
    <button class="sheet-item" data-s="theme">🎨 Sohbet teması <small>${th}</small></button>
    <button class="sheet-item" data-s="lock">🔐 Uygulama kilidi <small>${lk ? 'Açık' : 'Kapalı'}</small></button>
    <button class="sheet-item" data-s="e2e">🛡️ Uçtan uca şifreleme <small>${e2}</small></button>
    <button class="sheet-item" data-s="vanish">⏳ Kaybolan mesajlar <small>${VANISH[vanishKey()][0]}</small></button>
    <button class="sheet-item" data-s="shake">📚 Sallayınca yazım kuralları <small>${SHAKE_ON ? 'Açık' : 'Kapalı'}</small></button>
    <button class="sheet-item" data-s="notif">🔔 Bildirimler <small>${nOn ? (pushUrl() ? 'Açık' : 'Sunucu yok') : 'Kapalı'}</small></button>
    <button class="sheet-item" data-s="nick">✏️ Takma ad <small>${esc((S.nick || {})[ME] || 'yok')}</small></button>
    <button class="sheet-item" data-s="sound">🎵 Bildirim sesi</button>
    <button class="sheet-item" data-s="rec">🎙️ Ses kaydı kalitesi</button>
    <button class="sheet-item" data-s="devices">📱 Cihazlarım & giriş uyarıları</button>
    <button class="sheet-item" data-s="content">✏️ İçerikleri düzenle <small>sorular, kelimeler, mesajlar</small></button>
    <button class="sheet-item" data-s="names">🏙️ İsimler ve şehirler</button>
    <button class="sheet-item" data-s="links">🔗 Bağlantılar <small>${(S.config || {}).giphyKey ? 'GIPHY ✓' : 'GIPHY yok'}</small></button>
    <button class="sheet-item" data-s="backup">💾 Sohbet yedeğini indir</button>
    <button class="sheet-item danger-txt" data-s="logout">🚪 Çıkış yap</button>`, b => {
    b.onclick = e => {
      const x = e.target.closest('[data-s]'); if (!x) return;
      ({ appear:openAppearanceSheet, profile:openProfileSheet, theme:openThemeSheet, lock:openLockSheet, e2e:openE2ESheet, vanish:openVanishSheet,
         shake:() => { toggleShake(); closeSheet(); }, notif:openNotifSheet, backup:openBackupSheet, links:openLinksSheet, logout:() => { const bt = $('[data-s="logout"]'); if (!bt.dataset.armed) { bt.dataset.armed = '1'; const pend = (typeof outboxAll === 'function' ? outboxAll().length : 0) + (typeof MEDIA_OUT !== 'undefined' ? MEDIA_OUT.size : 0); bt.textContent = pend ? `🚪 ${pend} gönderilmemiş mesaj silinecek — emin misin? Tekrar dokun` : '🚪 Emin misin? Tekrar dokun'; return; } const lb = $('#logoutBtn'); lb.dataset.armed = '1'; lb.click(); }, content:openContentEditor, names:openNamesSheet, rec:openRecSheet, sound:openSoundSheet, devices:openDevices, nick:openNickSheet })[x.dataset.s]();
    };
  });
}
function openLinksSheet(){
  const k = (S.config || {}).giphyKey || '';
  openSheet(`<h3>🔗 Bağlantılar</h3><div class="stack">
    <label class="mut small">GIPHY API anahtarı (GIF ve çıkartma araması)</label>
    <input id="lkG" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="GIPHY anahtarını yapıştır" value="${esc(k)}">
    <div class="row2"><button class="btn sec" id="lkGT">🧪 Test et</button><button class="btn pink" id="lkGS">Kaydet</button></div>
    <p class="mut small">Anahtar kodda değil veritabanında durur; yalnızca ikiniz okuyabilirsiniz. Bildirim sunucusu adresi ⚙️ → 🔔 Bildirimler'de.</p></div>`, b => {
    const test = async v => { const r = await fetch(`https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(v)}&limit=1`); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.meta && j.meta.msg) || ('HTTP ' + r.status)); return true; };
    $('#lkGT', b).onclick = async () => { const v = $('#lkG', b).value.trim(); if (!v) { toast('Önce anahtarı yapıştır'); return; } try { await test(v); toast('✅ GIPHY anahtarı çalışıyor'); } catch(e) { toast('❌ Çalışmadı: ' + e.message, 4000); } };
    $('#lkGS', b).onclick = async () => { const v = $('#lkG', b).value.trim(); if (v) { try { await test(v); } catch(e) { toast('❌ Anahtar çalışmadı: ' + e.message, 4000); return; } } await R('config/giphyKey').set(v || null); toast(v ? '🔗 GIPHY bağlandı' : 'GIPHY anahtarı kaldırıldı'); closeSheet(); };
  });
}
function openProfileSheet(){
  const has = ((S.profiles || {})[ME] || {}).photo;
  openSheet(`<h3>👤 Profil Fotoğrafı</h3><div class="stack" style="align-items:center">${avatar(ME, 'xl')}
    <label class="btn full" style="margin-top:8px">📷 Fotoğraf Seç<input type="file" id="pfF" accept="image/*" hidden></label>
    ${has ? '<button class="btn sec full" id="pfDel">Fotoğrafı Kaldır</button>' : ''}</div>`, b => {
    $('#pfF', b).onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      toast('Yükleniyor…', 20000);
      try {
        const im = await loadImage(f), s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 400;
        c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 400, 400);
        const url = await cloudUpload(new File([await canvasBlob(c, 'image/jpeg', 0.88)], 'profil.jpg', { type:'image/jpeg' }));
        R('profiles/' + ME + '/photo').set(url); toast('Profil fotoğrafı güncellendi'); closeSheet();
      } catch(err) { toast('Yüklenemedi: ' + err.message); }
    };
    const d = $('#pfDel', b); if (d) d.onclick = () => { R('profiles/' + ME + '/photo').remove(); closeSheet(); };
  });
}
function openBackupSheet(){
  openSheet(`<h3>💾 Sohbet Yedeği</h3><div class="stack"><p class="small">${MSGS.length} mesajın tamamı bu cihaza indirilir. Fotoğraf ve seslerin bağlantıları yedeğe dahildir.</p>
    <button class="btn full" id="bkTxt">📄 Okunabilir Metin (.txt)</button><button class="btn sec full" id="bkJson">🧾 Mesaj Yedeği (.json)</button><button class="btn sec full" id="bkAll">🗄️ Her Şeyin Yedeği (.json)</button><p class="mut small">Her şeyin yedeği: mesajlar + mektuplar, anılar, günlük, takvim, listeler… hepsi.</p>
    ${MSGS.some(m => m.locked) ? '<p class="mut small">🔒 Parola girilmediği için bazı şifreli mesajlar yedekte okunamaz görünecek.</p>' : ''}</div>`, b => {
    const d = ymd(new Date(now()));
    $('#bkAll', b).onclick = () => { closeSheet(); downloadFullBackup(); };
    $('#bkTxt', b).onclick = () => {
      let last = '', out = `Lilyum — sohbet yedeği (${fmtDate(new Date(now()))})\n`;
      MSGS.forEach(m => { const day = fmtDate(new Date(m.ts)); if (day !== last) { out += `\n——— ${day} ———\n`; last = day; } out += `[${fmtTime(m.ts)}] ${m.type === 'system' ? '' : nameOf(m.sender) + ': '}${m.ghost ? '(hayalet mesaj)' : m.img ? '📷 ' + m.img + (m.text ? ' ' + m.text : '') : m.audio ? '🎤 ' + m.audio : m.gif ? '🎞️ ' + m.gif : previewText(m)}\n`; });
      downloadFile(`lilyum-sohbet-${d}.txt`, out);
    };
    $('#bkJson', b).onclick = () => downloadFile(`lilyum-sohbet-${d}.json`, JSON.stringify(MSGS.map(m => ({ id:m.key, zaman:new Date(m.ts).toISOString(), gonderen:m.sender, tur:m.callType ? 'arama' : m.type, metin:m.text, foto:m.img || undefined, gif:m.gif || undefined, ses:m.audio || undefined, cikartma:m.stickerUrl || undefined })), null, 1), 'application/json');
  });
}

/* =========================================================
   24. ÇIKARTMALAR
   ========================================================= */
function openStickerSheet(){
  const list = Object.entries(S.stickers || {}).filter(([, v]) => v && v.url).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
  openSheet(`<h3>🌟 Çıkartmalar</h3><div class="sticker-grid">${list.map(([id, v]) => `<button data-st="${esc(id)}"><img src="${esc(v.url)}" alt="">${v.by === ME ? `<i data-stdel="${esc(id)}">✕</i>` : ''}</button>`).join('')}
    <label class="st-new">➕<small>Fotoğraftan yap</small><input type="file" id="stF" accept="image/*" hidden></label></div>
    <div class="seg" id="stShape" style="margin-top:10px"><button data-sh="circle" class="on">⚪ Daire</button><button data-sh="round">⬜ Yuvarlak kare</button><button data-sh="heart">❤️ Kalp</button></div>`, b => {
    let shape = 'circle';
    $('#stShape', b).onclick = e => { const x = e.target.closest('[data-sh]'); if (!x) return; shape = x.dataset.sh; $$('#stShape button', b).forEach(y => y.classList.toggle('on', y === x)); };
    $('.sticker-grid', b).onclick = e => {
      const del = e.target.closest('[data-stdel]'); if (del) { e.stopPropagation(); R('stickers/' + del.dataset.stdel).remove(); del.closest('button').remove(); return; }
      const st = e.target.closest('[data-st]'); if (!st) return;
      const v = (S.stickers || {})[st.dataset.st]; if (!v) return;
      sendMsg({ type:'sticker', stickerUrl:v.url, text:'' }); closeSheet();
    };
    loadMod('st-anim').then(A => { const host = document.createElement('div'); host.className = 'st-anim';
      host.innerHTML = Object.entries(A.sets).map(([k, list]) => `<b class="th-h">${A.names[k]} · hareketli</b><div class="sticker-grid">${list.map(([n, u], i) => `<button data-as="${k}:${i}" title="${esc(n)}"><img src="${u}" alt="${esc(n)}"></button>`).join('')}</div>`).join('');
      $('.sticker-grid', b).before(host);
      host.onclick = e => { const x = e.target.closest('[data-as]'); if (!x) return; const [k, i] = x.dataset.as.split(':'); sendMsg({ type:'sticker', stickerUrl:A.sets[k][+i][1], text:'' }); closeSheet(); };
    }).catch(() => {});
    $('#stF', b).onchange = async e => {
      const f = e.target.files[0]; if (!f) return; toast('🌟 Çıkartma hazırlanıyor…', 20000);
      try { const url = await makeSticker(f, shape); await R('stickers').push({ url, by:ME, ts:TS }); toast('Çıkartma eklendi'); setTimeout(openStickerSheet, 120); }
      catch(err) { toast('Olmadı: ' + err.message); }
    };
  });
}
async function makeSticker(file, shape){
  const im = await loadImage(file), N = 512, P = 18, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'), s = Math.min(im.width, im.height);
  const path = () => {
    x.beginPath();
    if (shape === 'circle') x.arc(N / 2, N / 2, N / 2 - P, 0, Math.PI * 2);
    else if (shape === 'round') { const r = 90, a = P, z = N - P; x.moveTo(a + r, a); x.arcTo(z, a, z, z, r); x.arcTo(z, z, a, z, r); x.arcTo(a, z, a, a, r); x.arcTo(a, a, z, a, r); }
    else { const w = N - 2 * P, ox = P, oy = P + 20; x.moveTo(ox + w / 2, oy + w * .28); x.bezierCurveTo(ox + w * .18, oy - w * .12, ox - w * .2, oy + w * .45, ox + w / 2, oy + w * .92); x.bezierCurveTo(ox + w * 1.2, oy + w * .45, ox + w * .82, oy - w * .12, ox + w / 2, oy + w * .28); }
    x.closePath();
  };
  x.save(); path(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14; x.fillStyle = '#fff'; x.fill(); x.restore();
  x.save(); path(); x.lineWidth = 26; x.strokeStyle = '#fff'; x.stroke(); x.clip();
  x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, P, P, N - 2 * P, N - 2 * P); x.restore();
  x.save(); path(); x.lineWidth = 12; x.strokeStyle = '#fff'; x.stroke(); x.restore();
  return cloudUpload(new File([await canvasBlob(c, 'image/png')], 'cikartma.png', { type:'image/png' }));
}

/* =========================================================
   25. TEK GÖRÜNÜMLÜ FOTO / VİDEO (doğrudan P2P veya şifreli)
   ========================================================= */
const ONCE_BLOBS = {};
let ONCE_CTX = null;
let ONCE_MAX = 1;
const onceIcon = n => `<svg class="once-ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="${n ? '2.6 2.2' : '0'}"/>${n ? `<text x="12" y="16.3" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">${n}</text>` : '<path d="M8 12.3l2.6 2.6L16.2 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'}</svg>`;
// Instagram tarzı tek seferlik balon: "Fotoğraf ①" — açma hakkı bitince "Açıldı"
function onceHTML(m, mine){
  const vid = m.mediaType === 'video', word = vid ? 'Video' : 'Fotoğraf';
  const max = Math.max(1, Math.min(2, m.onceMax || 1)), left = Math.max(0, max - (m.onceViews || 0));
  const avail = m.p2p ? !!ONCE_BLOBS[m.p2p] : !!(m.img || (m.encParts && (m.ekey || m.ekeyEnc)));
  const opened = !!m.onceOpened || left === 0 || (!m.p2p && !avail);
  if (opened) return `<div class="bubble once-pill done"><span>${mine ? 'Açıldı' : word}</span>${onceIcon(0)}</div>`;
  if (mine) return `<div class="bubble once-pill"><span>${word}</span>${onceIcon(left)}</div>`;
  if (!avail) return `<div class="bubble once-pill done" title="Doğrudan gönderilmişti, bu cihazda değil"><span>${word}</span>${onceIcon(0)}</div>`;
  return `<div class="bubble once-pill tap" data-once="1" role="button" aria-label="${word} · ${left} kez açılabilir"><span>${word}</span>${onceIcon(left)}</div>`;
}
async function openOnce(m){
  const lb = $('#lightbox'), img = $('#lightbox img'), vid = $('#lightbox video'), isVid = m.mediaType === 'video';
  let url = null;
  try {
    if (m.p2p) { const bl = ONCE_BLOBS[m.p2p]; if (!bl) return; url = URL.createObjectURL(bl); }
    else if (m.encParts) {
      toast('🔓 Açılıyor…', 30000);
      let raw = m.ekey;
      if (m.ekeyEnc) { if (!E2E.key) { toast('Önce sohbet parolasını gir'); openE2ESheet(); return; } raw = await e2eDec(m.ekeyEnc); }
      const key = await crypto.subtle.importKey('raw', unb64(raw), 'AES-GCM', false, ['decrypt']);
      const bufs = [];
      for (const p of m.encParts) { const r = await fetch(p.url); if (!r.ok) throw new Error('indirilemedi'); bufs.push(await crypto.subtle.decrypt({ name:'AES-GCM', iv:unb64(p.iv) }, key, await r.arrayBuffer())); }
      url = URL.createObjectURL(new Blob(bufs, { type:m.mime || (isVid ? 'video/mp4' : 'image/jpeg') }));
      toast('🔓 Açıldı', 700);
    } else if (m.img) url = m.img;
  } catch(e) { toast('Açılamadı: ' + (e.message || 'hata')); return; }
  if (!url) return;
  ONCE_CTX = { m, url };
  img.style.display = isVid ? 'none' : ''; vid.style.display = isVid ? '' : 'none';
  if (isVid) { vid.src = url; vid.play().catch(() => {}); } else img.src = url;
  lb.classList.add('show', 'once');
}
function closeLightbox(){
  const lb = $('#lightbox'), vid = $('#lightbox video'), img = $('#lightbox img');
  lb.classList.remove('show', 'once');
  try { vid.pause(); } catch(e){} vid.removeAttribute('src'); vid.style.display = 'none'; img.style.display = '';
  const c = ONCE_CTX; ONCE_CTX = null; if (!c) return;
  img.src = '';
  if (c.url.startsWith('blob:')) URL.revokeObjectURL(c.url);
  const views = (c.m.onceViews || 0) + 1, max = Math.max(1, Math.min(2, c.m.onceMax || 1));
  if (views < max) { MSG_REF.child(c.m.key).update({ onceViews:views }); return; } // bir hakkı daha var: veriyi koru
  if (c.m.p2p) delete ONCE_BLOBS[c.m.p2p];
  MSG_REF.child(c.m.key).update({ imageUrl:null, image:null, ekey:null, ekeyEnc:null, encParts:null, onceOpened:TS, onceViews:views });
  try { const u = c.m.img || c.m.videoUrl; if (u && /res\.cloudinary\.com/.test(u)) workerCall('/cdel', { url:u }).catch(() => {}); } catch(e) {}
}
async function uploadEncrypted(file){
  const key = await crypto.subtle.generateKey({ name:'AES-GCM', length:256 }, true, ['encrypt','decrypt']);
  const raw = b64(await crypto.subtle.exportKey('raw', key));
  const buf = await file.arrayBuffer(), CH = 9 * 1024 * 1024, parts = [];
  for (let o = 0; o < buf.byteLength; o += CH) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name:'AES-GCM', iv }, key, buf.slice(o, o + CH));
    const url = await cloudUpload(new File([ct], 'veri.bin', { type:'application/octet-stream' }), 'raw');
    parts.push({ url, iv:b64(iv) });
    if (buf.byteLength > CH) toast(`🔒 Yükleniyor… %${Math.min(100, Math.round((o + CH) / buf.byteLength * 100))}`, 60000);
  }
  return { parts, raw };
}
function p2pSend(file){
  return new Promise(async resolve => {
    await ensureIce();
    const id = rid() + rid(), sig = R('p2p/' + id);
    const pc = new RTCPeerConnection({ iceServers:iceServers() });
    const dc = pc.createDataChannel('f', { ordered:true }); dc.binaryType = 'arraybuffer';
    let done = false, pending = [], to = setTimeout(() => finish(false), 15000);
    const iceR = sig.child('ice_r'), ansR = sig.child('answer');
    const finish = ok => { if (done) return; done = true; clearTimeout(to); iceR.off(); ansR.off(); setTimeout(() => { try { dc.close(); pc.close(); } catch(e){} }, 500); sig.remove(); resolve(ok ? id : null); };
    pc.onicecandidate = e => { if (e.candidate) sig.child('ice_s').push(JSON.parse(JSON.stringify(e.candidate.toJSON()))); };
    const addIce = c => pc.addIceCandidate(c).catch(() => {});
    iceR.on('child_added', s => { const c = s.val(); if (!c) return; if (pc.remoteDescription) addIce(c); else pending.push(c); });
    ansR.on('value', async s => { const a = s.val(); if (!a || pc.currentRemoteDescription) return; try { await pc.setRemoteDescription(a); pending.forEach(addIce); pending = []; } catch(e){} });
    dc.onopen = async () => {
      clearTimeout(to); to = setTimeout(() => finish(false), 180000);
      const buf = await file.arrayBuffer(), CH = 16384;
      dc.send(JSON.stringify({ t:'meta', size:buf.byteLength, mime:file.type }));
      for (let o = 0; o < buf.byteLength; o += CH) { while (dc.bufferedAmount > 1 << 20) await new Promise(r => setTimeout(r, 15)); if (done) return; dc.send(buf.slice(o, o + CH)); }
      dc.send(JSON.stringify({ t:'end' }));
    };
    dc.onmessage = e => { try { if (JSON.parse(e.data).t === 'ok') finish(true); } catch(err){} };
    try { const offer = await pc.createOffer(); await pc.setLocalDescription(offer); sig.set({ from:ME, to:PARTNER, ts:TS, offer:{ type:offer.type, sdp:offer.sdp } }); }
    catch(e) { finish(false); }
  });
}
async function p2pReceive(id, v){
  await ensureIce();
  const sig = R('p2p/' + id), pc = new RTCPeerConnection({ iceServers:iceServers() });
  let pending = [];
  const iceS = sig.child('ice_s');
  const addIce = c => pc.addIceCandidate(c).catch(() => {});
  pc.onicecandidate = e => { if (e.candidate) sig.child('ice_r').push(JSON.parse(JSON.stringify(e.candidate.toJSON()))); };
  iceS.on('child_added', s => { const c = s.val(); if (!c) return; if (pc.remoteDescription) addIce(c); else pending.push(c); });
  const stop = setTimeout(() => { iceS.off(); try { pc.close(); } catch(e){} }, 200000);
  pc.ondatachannel = e => {
    const dc = e.channel; dc.binaryType = 'arraybuffer'; const parts = []; let meta = null;
    dc.onmessage = ev => {
      if (typeof ev.data === 'string') {
        const msg = JSON.parse(ev.data);
        if (msg.t === 'meta') meta = msg;
        else if (msg.t === 'end') {
          ONCE_BLOBS[id] = new Blob(parts, { type:(meta && meta.mime) || '' });
          dc.send(JSON.stringify({ t:'ok' }));
          setTimeout(() => { clearTimeout(stop); iceS.off(); try { pc.close(); } catch(err){} }, 1500);
          MSGS.forEach(m => { if (m.p2p === id) rerenderRow(m.key); });
        }
      } else parts.push(ev.data);
    };
  };
  try { await pc.setRemoteDescription(v.offer); pending.forEach(addIce); pending = []; const ans = await pc.createAnswer(); await pc.setLocalDescription(ans); sig.child('answer').set({ type:ans.type, sdp:ans.sdp }); } catch(e){}
}
async function sendOnce(file){
  const isVid = /^video\//.test(file.type), kind = isVid ? 'video' : 'image';
  if (!isVid && !/^image\//.test(file.type)) { toast('Fotoğraf ya da video seç'); return; }
  if (file.size > 95 * 1024 * 1024) { toast('Dosya çok büyük (en fazla ~95 MB)'); return; }
  if (!isVid) file = await shrinkImage(file);
  const head = { type:kind, once:true, mediaType:kind, mime:file.type, text:'', onceMax:ONCE_MAX === 2 ? 2 : 1 }; ONCE_MAX = 1;
  if ((S.presence || {}).online && window.RTCPeerConnection) {
    toast(`⚡ ${nameOf(PARTNER)} çevrimiçi — doğrudan gönderiliyor…`, 60000);
    const id = await p2pSend(file);
    if (id) { sendMsg(Object.assign({ p2p:id }, head), { noReply:true }); toast('⚡ Doğrudan gönderildi — hiçbir yere kaydedilmedi'); return; }
    toast('Doğrudan bağlantı kurulamadı, şifreli gönderiliyor…', 4000);
  }
  toast('🔒 Şifrelenip yükleniyor…', 120000);
  try {
    const { parts, raw } = await uploadEncrypted(file);
    const f = Object.assign({ encParts:parts }, head);
    if (E2E.key) f.ekeyEnc = await e2eEnc(raw); else f.ekey = raw;
    sendMsg(f, { noReply:true }); toast('🔒 Şifreli olarak gönderildi');
  } catch(e) { toast('Gönderilemedi: ' + e.message, 4000); }
}

/* =========================================================
   26. SİNYALLER: düşünüyorum, iyi geceler, günaydın
   ========================================================= */
const MORNING_MSGS = ['Günaydın güneşim ☀️','Günaydın, bugün de seni çok seviyorum 💛','Uyandım ve ilk seni düşündüm 🌼','Günaydın! Kahven benden ☕💕','Yeni gün, yeni biz ☀️💞'];
function toggleSleep(){
  const on = !((S.sleep || {})[ME] || {}).on;
  R('sleep/' + ME).set({ on, ts:TS });
  sendSignal(on ? 'night' : 'morning');
}
let morningAsked = false;
function checkMorning(){
  const me = (S.sleep || {})[ME];
  if (!me || !me.on || morningAsked || now() - (me.ts || 0) < 3 * 3600e3) return;
  morningAsked = true;
  openSheet(`<div class="sd-hero"><div class="num">☀️</div><b>Günaydın ${esc(nameOf(ME))}!</b><br><small>Uyku modun hâlâ açık.</small></div><button class="btn pink full" id="gmBtn">☀️ Uyandım — ${esc(DAT[PARTNER])} günaydın de</button>`, b => {
    $('#gmBtn', b).onclick = () => { R('sleep/' + ME).set({ on:false, ts:TS }); sendSignal('morning'); closeSheet(); };
  });
}
const partnerSleeping = () => !!((S.sleep || {})[PARTNER] || {}).on;

/* =========================================================
   27. HAVA DURUMU
   ========================================================= */
const WMO = {0:['☀️','Açık'],1:['🌤️','Az bulutlu'],2:['⛅','Parçalı bulutlu'],3:['☁️','Kapalı'],45:['🌫️','Sisli'],48:['🌫️','Kırağılı sis'],51:['🌦️','Hafif çisenti'],53:['🌦️','Çisenti'],55:['🌧️','Yoğun çisenti'],56:['🌧️','Donan çisenti'],57:['🌧️','Donan çisenti'],61:['🌧️','Hafif yağmur'],63:['🌧️','Yağmurlu'],65:['🌧️','Kuvvetli yağmur'],66:['🌨️','Donan yağmur'],67:['🌨️','Donan yağmur'],71:['🌨️','Hafif kar'],73:['🌨️','Karlı'],75:['❄️','Yoğun kar'],77:['🌨️','Kar taneleri'],80:['🌦️','Sağanak'],81:['🌧️','Sağanak'],82:['⛈️','Şiddetli sağanak'],85:['🌨️','Kar sağanağı'],86:['❄️','Yoğun kar sağanağı'],95:['⛈️','Gök gürültülü'],96:['⛈️','Dolulu fırtına'],99:['⛈️','Şiddetli dolu']};
let WX = {}, WX_AT = 0, WX_BUSY = false;
async function loadWeather(force){
  if (WX_BUSY || (!force && Date.now() - WX_AT < 20 * 60e3)) { renderWeather(); return; }
  WX_BUSY = true; WX_AT = Date.now();
  await Promise.all(['arda','yagmur'].map(async u => {
    const l = locOf(u);
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${l.lat.toFixed(3)}&longitude=${l.lng.toFixed(3)}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`);
      WX[u] = r.ok ? await r.json() : null;
    } catch(e) { WX[u] = null; }
  }));
  WX_BUSY = false; renderWeather();
}
function wxTip(u, w){
  const c = w.current || {}, d = w.daily || {}, rain = (d.precipitation_probability_max || [0])[0] || 0, mx = (d.temperature_2m_max || [c.temperature_2m])[0];
  const code = c.weather_code, who = u === ME ? '' : nameOf(u) + ' için: ';
  if ([71,73,75,77,85,86].includes(code)) return who + '❄️ Kar var, dikkatli ol';
  if (rain >= 50 || [61,63,65,80,81,82,95,96,99].includes(code)) return who + `☔ Yağmur bekleniyor (%${rain}), şemsiye şart`;
  if (mx <= 6) return who + '🧣 Soğuk, sıkı giyin';
  if (mx >= 32) return who + '🥵 Çok sıcak, bol su iç';
  return who + '😎 Hava güzel görünüyor';
}
function renderWeather(){
  const el = $('#weatherCard'); if (!el || !ME) return;
  const col = u => {
    const w = WX[u], l = locOf(u), place = l.def ? USERS[u].city : (l.live ? '🚗 Yolda' : '📍 Konumu');
    if (!w || !w.current) return `<div class="wx"><b>${USERS[u].sky} ${esc(nameOf(u))}</b><small>${esc(place)}</small><div class="wx-t">—</div><small class="mut">Hava durumu alınamadı</small></div>`;
    const c = w.current, [ic, tx] = WMO[c.weather_code] || ['🌡️', ''], d = w.daily || {};
    return `<div class="wx"><b>${USERS[u].sky} ${esc(nameOf(u))}</b><small>${esc(place)}</small><div class="wx-t"><span>${c.is_day === 0 && c.weather_code <= 1 ? '🌙' : ic}</span>${Math.round(c.temperature_2m)}°</div><small>${tx} · hissedilen ${Math.round(c.apparent_temperature)}°</small><small class="mut">↑${Math.round((d.temperature_2m_max || [0])[0])}° ↓${Math.round((d.temperature_2m_min || [0])[0])}° · ☔ %${(d.precipitation_probability_max || [0])[0] || 0}</small></div>`;
  };
  let tips = '';
  if (WX.arda && WX.arda.current && WX.yagmur && WX.yagmur.current) {
    const ta = WX.arda.current.temperature_2m, ty = WX.yagmur.current.temperature_2m, diff = Math.round(Math.abs(ta - ty));
    tips = `<div class="wx-tip">${diff >= 2 ? `🌡️ ${ta > ty ? USERS.yagmur.city : USERS.arda.city} şu an ${diff}° daha soğuk` : '🌡️ İkinizde de sıcaklık neredeyse aynı'}</div>`
      + ['arda','yagmur'].map(u => `<div class="wx-tip">${esc(wxTip(u, WX[u]))}</div>`).join('');
  }
  el.innerHTML = `<div class="card-h"><span>🌦️ İki Şehrin Havası</span><button class="mini-btn" data-act="wx">🔄</button></div><div class="wx-row">${col('arda')}${col('yagmur')}</div>${tips}`;
}
$('#weatherCard').addEventListener('click', e => { if (e.target.closest('[data-act="wx"]')) loadWeather(true); });

/* =========================================================
   28. CANLI KONUM ("Yola çıktım")
   ========================================================= */
let LIVE_WATCH = null, LIVE_LAST = 0;
function startLive(min){
  if (!navigator.geolocation) { toast('Konum desteklenmiyor'); return; }
  stopLive(true);
  const until = now() + min * 60e3;
  LIVE_WATCH = navigator.geolocation.watchPosition(p => {
    if (Date.now() - LIVE_LAST < 15000) return; LIVE_LAST = Date.now();
    R('live/' + ME).set({ lat:Math.round(p.coords.latitude * 1e4) / 1e4, lng:Math.round(p.coords.longitude * 1e4) / 1e4, ts:TS, until });
  }, () => toast('Konum alınamadı — izin verdiğinden emin ol'), { enableHighAccuracy:true, maximumAge:10000, timeout:20000 });
  LIVE_LAST = 0;
  sendMsg({ type:'text', text:`🚗 Yola çıktım! Canlı konumum ${min >= 60 ? min / 60 + ' saat' : min + ' dakika'} açık 💞` }, { noReply:true });
  toast('🚗 Canlı konum açık — uygulama açık kaldıkça güncellenir');
}
function stopLive(silent){
  if (LIVE_WATCH !== null) { navigator.geolocation.clearWatch(LIVE_WATCH); LIVE_WATCH = null; }
  if (!silent) { R('live/' + ME).remove(); toast('Canlı konum kapatıldı'); }
}
const liveOf = u => { const lv = (S.live || {})[u]; return (lv && lv.until > now() && now() - (lv.ts || 0) < 15 * 60e3) ? lv : null; };
function liveHTML(){
  const me = liveOf(ME), him = liveOf(PARTNER);
  let h = '';
  if (him) { const km = haversine(locOf(ME), him); h += `<div class="live-line">🚗 <b>${esc(nameOf(PARTNER))} yolda</b> · ${km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(km < 10 ? 1 : 0) + ' km'} kaldı · ${fmtTime(him.ts)} <a href="https://maps.google.com/?q=${him.lat},${him.lng}" target="_blank" rel="noopener">Haritada aç</a></div>`; }
  h += me || LIVE_WATCH !== null ? `<button class="btn danger sm" data-act="live-stop">⏹ Canlı Konumu Durdur</button>` : `<button class="btn sec sm" data-act="live">🚗 Yola Çıktım</button>`;
  return h;
}
$('#distCard').addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'live-stop') stopLive();
  if (a.dataset.act === 'live') openSheet(`<h3>🚗 Yola Çıktım</h3><p class="mut small" style="margin-bottom:10px">Canlı konumun seçtiğin süre boyunca ${esc(DAT[PARTNER])} gösterilir. Uygulama açık olduğu sürece güncellenir.</p>
    ${[[30,'30 dakika'],[60,'1 saat'],[120,'2 saat'],[240,'4 saat']].map(([m, n]) => `<button class="sheet-item" data-min="${m}">⏱️ ${n}</button>`).join('')}`, b => {
    b.onclick = ev => { const x = ev.target.closest('[data-min]'); if (x) { startLive(+x.dataset.min); closeSheet(); } };
  });
});

/* =========================================================
   29. BİRLİKTE ÜST IZGARA (v6)
   ========================================================= */
function renderTogetherGrid(){
  const el = $('#togetherGrid'); if (!el || !ME) return;
  const st = dailyState(ymd(new Date(now())));
  const dq = !st.mine ? (st.theirs ? `${nameOf(PARTNER)} cevapladı 👀` : 'Bugünkü soru seni bekliyor ✍️') : st.theirs ? 'Cevaplar açıldı 💞' : `${nameOf(PARTNER)} bekleniyor…`;
  const L = Object.values(S.letters || {}).filter(l => l && l.to === ME);
  const unread = L.filter(l => l.deliverAt <= now() && !l.readAt).length, transit = L.filter(l => l.deliverAt > now()).length;
  const ltr = unread ? `${unread} yeni mektup 💌` : transit ? `📮 ${transit} mektup yolda` : 'Yavaş, eski usul';
  const T = ymd(new Date(now())), nextEv = Object.values(S.events || {}).filter(v => v && v.date >= T).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  const wk = weekKey(new Date(now())), wkMine = ((S.weekly || {})[wk] || {})[ME];
  const ow = Object.values(S.openwhen || {}).filter(v => v && v.to === ME && !v.openedAt).length;
  const jarN = Object.values(((S.jar || {}).notes) || {}).filter(v => v && v.by === PARTNER && !v.drawnAt).length, jarToday = ((((S.jar || {}).draws) || {})[ME] || {})[T];
  const sec = (title, items) => `<div class="grid-h">${title}</div>` + items.map(([k, i, n, sub, dot]) => `<button class="game-tile" data-t="${k}">${dot ? '<i class="tile-dot"></i>' : ''}<span class="gi">${i}</span><div><b>${n}</b><br><small>${esc(sub)}</small></div></button>`).join('');
  el.innerHTML = sec('💗 Kalpten', [
    ['daily','💬','Günün Sorusu', dq, !st.mine],
    ['weekly','🗓️','Haftalık Sohbet', wkMine ? 'Bu hafta cevapladın ✓' : 'Bu haftanın 3 sorusu', !wkMine],
    ['letters','📮','Mektuplar', ltr, unread > 0],
    ['openwhen','✉️','Şu Zaman Aç', ow ? `${ow} zarf seni bekliyor` : 'Zarflar hazırla', ow > 0],
    ['jar','🫙','Sevgi Kavanozu', jarN && !jarToday ? 'Bugünün notu hazır 📜' : jarN + ' not bekliyor', jarN > 0 && !jarToday],
    ['capsule','⏳','Zaman Kapsülü','Geleceğe mektup', false]
  ]) + sec('📸 Anılarımız', [
    ['timeline','📜','Hikâyemiz','Zaman tünelimiz', false],
    ['album','🖼️','Anı Albümü','Fotoğraflarımız', false],
    ['journal','📔','Ortak Günlük','Bugün ne yaşadık?', false],
    ['calendar','📆','Takvimimiz', nextEv ? `${nextEv.emoji || '📌'} ${nextEv.title}` : 'Planlarımız', false],
    ['moodcal','🌈','Mod Takvimi','Ayın duyguları', false],
    ['stats','📊','İstatistiklerimiz','Sohbetimiz sayılarla', false]
  ]) + sec('🤝 Birlikte Yapalım', [
    ['study','📚','Ders Odası', (S.studyLive ? '🟢 Şu an çalışılıyor' : 'Birlikte pomodoro'), false],
    ['watch','🍿','Birlikte İzle','Senkron YouTube', false],
    ['listen','🎧','Birlikte Dinle','Ortak şarkı sırası', false],
    ['bucket','✅','Yapılacaklarımız','Birlikte listemiz', false],
    ['piggy','🐷','Buluşma Kumbarası','Birlikte biriktirelim', false],
    ['coupon','🎟️','Aşk Kuponları','Ver, harca, mutlu et', false],
    ['gifts','🎁','Gizli Hediye Defteri','Sadece sen görürsün', false],
    ['plantgo','🌸','Lilyumumuz','Sula, sevgi ver', false],
    ['sleeptog','🌙','Birlikte Uyuyalım','Uyku sesi + ses odası', !!((S.sleeproomIn || {})[PARTNER])],
    ['boardw','🖍️','Çizim Duvarımız','Birlikte çiz', false],
    ['recipes','🍝','Tarif Defteri','Birlikte pişirelim', false],
    ['visits','🧳','Ziyaret Planlayıcı','Bilet, valiz, sayaç', false]
  ]) + sec('💞 İlişkimiz', [
    ['lovelang','💞','Sevgi Dili Testi','Nasıl sevilmek istiyoruz?', false],
    ['wishlist','🛍️','İstek Listesi','Sürprizi bozmadan', false],
    ['vision','🌠','Hayal Panomuz','Gelecekte birlikte', false],
    ['firsts','🥇','"İlk"lerimiz','Koleksiyonumuz', false],
    ['thanks','🙏','Teşekkür Defteri','Ay sonunda açılır', false],
    ['nudges','🔔','Tatlı Hatırlatıcılar','Onun telefonuna', false],
    ['peace','🕊️','Barış Köşesi','Mola ver, barış', !!(((S.peaceAll || {}).pause || {}).until > now())],
    ['badges','🏅','Rozetlerimiz','Başarımlar', false],
    ['recap','📊','Özetlerimiz','Haftalık & aylık "Biz"', false]
  ]) + sec('🎨 Paylaşalım', [
    ['photoch','📸','Günün Fotoğrafı', photoTheme(ymd(new Date(now()))), false],
    ['collage','🧩','Kolaj Yapıcı','Fotoğrafları birleştir', false],
    ['weeksong','🎶','Haftanın Şarkısı','Ona bir şarkı armağan et', false],
    ['ruya','🌙','Rüya Defteri','Gece ne gördün?', false],
    ['voicebox','📦','Ses Kutusu','Sesini sakla', false],
    ['saved','🔖','Kaydedilenler','Yıldızlı & sabitli', false]
  ]);
}
const TOGETHER_OPEN = { daily:() => openDaily(), weekly:() => openWeekly(), letters:() => openLetters(), openwhen:() => openOpenWhen(), jar:() => openJar(), capsule:() => openCapsules(), timeline:() => openTimeline(), album:() => openAlbum(), journal:() => openJournal(), calendar:() => openCalendar(), moodcal:() => openMoodCal(), stats:() => openStats(), study:() => openStudy(), watch:() => openSync('watch'), listen:() => openSync('listen'), bucket:() => openBucket(), piggy:() => openPiggy(), coupon:() => openCoupons(), gifts:() => openGifts(), sleeptog:() => openSleepTogether(), boardw:() => openBoard(), recipes:() => openRecipes(), visits:() => openVisits(), lovelang:() => openLoveLang(), wishlist:() => openWishlist(), vision:() => openVision(), firsts:() => openFirsts(), thanks:() => openThanks(), nudges:() => openNudges(), peace:() => openPeace(), badges:() => openBadges(), recap:() => openRecapArchive(), photoch:() => openPhotoChallenge(), collage:() => openCollage(), weeksong:() => openWeekSong(), ruya:() => openDreams(), voicebox:() => openVoiceBox(), saved:() => openSaved(), plantgo:() => { const c = $('#plantCard'); if (c) $('.hub-scroll').scrollTo({ top:c.offsetTop - 70, behavior:'smooth' }); } };

/* =========================================================
   30. BİRLİKTE İZLE / DİNLE (YouTube senkron)
   ========================================================= */
let YT_READY = null;
function loadYT(){
  if (YT_READY) return YT_READY;
  YT_READY = new Promise(res => {
    if (window.YT && window.YT.Player) return res(true);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch(e){} res(true); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { YT_READY = null; res(false); };
    document.head.appendChild(s);
  });
  return YT_READY;
}
function ytId(u){ u = String(u || '').trim(); const m = u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(u) ? u : null); }
// YouTube dışı bağlantı ya da düz yazı → başlığı bul → YouTube'da ara (sunucudaki anahtarla; günlük ücretsiz kota)
async function resolveToYt(raw){
  raw = String(raw || '').trim(); if (!raw) { toast('Bir şarkı adı ya da bağlantı yaz'); return null; }
  const direct = ytId(raw); if (direct) return direct;
  let q = raw;
  if (/^https?:\/\//i.test(raw)) {
    toast('🔎 Şarkı bulunuyor…', 6000);
    try { const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent(raw)); const j = await r.json(); q = [j.title, j.author_name].filter(Boolean).join(' '); } catch(e) { q = ''; }
    if (!q) { toast('Bu bağlantıdan şarkı adı okunamadı — şarkı adını yazmayı dene', 4000); return null; }
  }
  try { const j = await workerCall('/yt', { q }); const it = j && j.items && j.items[0]; if (it && it.id) { toast('🎵 ' + it.title, 2500); return it.id; } toast(j && j.limit ? 'Bugünkü arama sınırı doldu — YouTube bağlantısı yapıştırabilirsin' : 'Şarkı bulunamadı', 4000); }
  catch(e) { toast('Arama yapılamadı: ' + e.message, 4000); }
  return null;
}
async function ytTitle(id){ try { const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); const j = await r.json(); return j.title || ''; } catch(e) { return ''; } }
function openSync(kind){
  const listen = kind === 'listen';
  openPage(listen ? '🎧 Birlikte Dinle' : '🍿 Birlikte İzle', (body, onClean) => {
    body.innerHTML = `<div class="row" style="margin-bottom:10px"><input id="wUrl" placeholder="Şarkı adı ya da bağlantı (YouTube, Spotify, Apple Music…)" autocomplete="off"><button class="btn" id="wGo">${listen ? 'Ekle' : 'Aç'}</button></div>
      <div class="yt-wrap ${listen ? 'listen' : ''}"><div id="ytp"></div><div class="yt-empty" id="ytEmpty">${listen ? 'Bir şarkı ekle — ikinizde aynı anda çalsın 🎶' : 'Bir video aç — ikinizin ekranında aynı anda oynasın 🍿'}</div></div>
      <div class="status-pill" id="wStatus" style="margin-top:12px">${listen ? 'Şarkı yok' : 'Video yok'}</div>
      <div class="row2"><button class="btn sec" id="wSync">🔄 Eşitle</button>${listen ? '<button class="btn sec" id="wNext">⏭ Sıradaki</button>' : '<button class="btn sec" id="wVoice">🎧 Ses Odasına Gir</button>'}</div>
      ${listen ? '<div class="section-title" style="padding:16px 0 8px">Sıradakiler</div><div id="wQueue"></div>' : ''}
      <p class="mut small center" style="margin-top:10px">Biri oynatınca, durdurunca ya da ileri sarınca diğerinde de aynısı olur. iPhone'da ilk oynatmayı elle başlatman gerekebilir.</p>`;
    const ref = R(kind); let player = null, ready = false, data = null, quietUntil = 0, alive = true, curVid = null;
    const expected = () => data ? (data.playing ? data.pos + Math.max(0, (now() - data.at) / 1000) : data.pos) : 0;
    const quiet = () => { quietUntil = Date.now() + 1400; };
    const push = playing => { if (player && ready) ref.update({ playing, pos:player.getCurrentTime() || 0, at:now(), by:ME }); };
    const advance = fromVid => ref.transaction(cur => {
      if (!cur) return cur;
      if (fromVid && cur.vid !== fromVid) return;
      const q = Object.entries(cur.queue || {}).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
      if (!q.length) { if (fromVid) { cur.playing = false; cur.pos = 0; cur.at = now(); return cur; } return; }
      const [qid, it] = q[0]; delete cur.queue[qid];
      Object.assign(cur, { vid:it.vid, title:it.title || '', pos:0, playing:true, at:now(), by:ME });
      return cur;
    });
    async function ensure(vid){
      const ok = await loadYT(); if (!alive) return;
      if (!ok) { $('#wStatus', body).textContent = 'YouTube yüklenemedi'; return; }
      if (player && ready) { if (curVid !== vid) { quiet(); curVid = vid; player.loadVideoById({ videoId:vid, startSeconds:expected() }); if (!data.playing) setTimeout(() => { quiet(); player.pauseVideo(); }, 900); } return; }
      if (player) return;
      curVid = vid; $('#ytEmpty', body).classList.add('hidden');
      player = new YT.Player($('#ytp', body), { videoId:vid, playerVars:{ playsinline:1, rel:0, modestbranding:1 }, events:{
        onReady:() => { ready = true; apply(true); },
        onStateChange:e => {
          if (e.data === 0 && listen) { advance(curVid); return; }
          if (Date.now() < quietUntil) return;
          if (e.data === 1) push(true); else if (e.data === 2 || e.data === 0) push(false);
        }
      } });
    }
    function apply(force){
      if (!player || !ready || !data) return;
      const st = player.getPlayerState(), cur = player.getCurrentTime() || 0, exp = expected();
      if (force || Math.abs(cur - exp) > 1.5) { quiet(); player.seekTo(exp, true); }
      if (data.playing && st !== 1 && st !== 3) { quiet(); player.playVideo(); }
      if (!data.playing && (st === 1 || st === 3)) { quiet(); player.pauseVideo(); }
    }
    function drawQueue(){
      const qEl = $('#wQueue', body); if (!qEl) return;
      const q = Object.entries((data && data.queue) || {}).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
      qEl.innerHTML = q.length ? q.map(([id, it], i) => `<div class="bk"><span class="qn">${i + 1}</span><div><span>${esc(it.title || 'YouTube · ' + it.vid)}</span><small>${esc(nameOf(it.by))} ekledi</small></div><button class="bk-x" data-q="${esc(id)}">✕</button></div>`).join('') : '<div class="mut small center">Sıra boş. Şarkı eklemeye devam et 🎶</div>';
    }
    const cb = ref.on('value', s => {
      data = s.val(); drawQueue();
      if (!data || !data.vid) return;
      $('#wStatus', body).textContent = `${data.playing ? '▶️' : '⏸️'} ${data.title ? data.title.slice(0, 50) + ' · ' : ''}${fmtDur(expected())} · ${data.by === ME ? 'sen' : nameOf(data.by)}`;
      if (curVid !== data.vid) ensure(data.vid); else apply();
    });
    const iv = setInterval(() => apply(), 3000);
    onClean(() => { alive = false; ref.off('value', cb); clearInterval(iv); try { if (player) player.destroy(); } catch(e){} });
    $('#wGo', body).onclick = async () => {
      const id = await resolveToYt($('#wUrl', body).value); if (!id) return;
      $('#wUrl', body).value = '';
      const title = await ytTitle(id);
      if (listen && data && data.vid) { ref.child('queue').push({ vid:id, title, by:ME, ts:TS }); toast('🎶 Sıraya eklendi'); }
      else ref.update({ vid:id, title, playing:listen, pos:0, at:now(), by:ME });
    };
    $('#wSync', body).onclick = () => { apply(true); toast('Eşitlendi'); };
    const nx = $('#wNext', body); if (nx) nx.onclick = () => advance(null);
    const vc = $('#wVoice', body); if (vc) vc.onclick = () => { if (VOICE) toast('Zaten ses odasındasın'); else joinVoice(); };
    const qEl = $('#wQueue', body); if (qEl) qEl.onclick = e => { const x = e.target.closest('[data-q]'); if (x) ref.child('queue/' + x.dataset.q).remove(); };
  });
}

/* =========================================================
   31. İSTATİSTİKLER
   ========================================================= */
const STOP = new Set(['şimdi','zaten','bende','sende','benim','senin','bunu','şunu','değil','gibi','daha','için','olan','olur','oldu','yani','tamam','evet','hayır','neyse','şeyi','şeyler','bana','sana','onun','bizim','bize','size','kadar','sonra','önce','ama','çünkü','niye','neden','nasıl','orada','burada','şöyle','böyle','öyle','biraz','hiçbir','bişey','birşey','olsun','olmaz','yoksa','diye','dedi','dedim','mısın','misin','musun','müsün','mıyım','miyim','gerek','lazım','varmı','yokmu','bakalım','tabi','tabii','herşey','zamanı','zaman','gerçekten','aslında','falan','filan','şuan','şunu']);
function openStats(){
  openPage('📊 İstatistiklerimiz', body => {
    const msgs = MSGS.filter(m => m.type !== 'system');
    if (!msgs.length) { body.innerHTML = '<div class="mut center" style="padding:30px">Henüz mesaj yok.</div>'; return; }
    const by = { arda:0, yagmur:0 }, hours = Array(24).fill(0), days = {}, emo = { arda:{}, yagmur:{} }, words = {};
    let photos = 0, voices = 0, gifs = 0, calls = 0, callSec = 0, stickers = 0, chars = { arda:0, yagmur:0 };
    let seg = null; try { seg = new Intl.Segmenter('tr', { granularity:'grapheme' }); } catch(e){}
    msgs.forEach(m => {
      if (by[m.sender] !== undefined) by[m.sender]++;
      const d = new Date(m.ts); hours[d.getHours()]++; const k = ymd(d); days[k] = (days[k] || 0) + 1;
      if (m.img) photos++; if (m.audio) voices++; if (m.gif) gifs++; if (m.stickerUrl) stickers++; if (m.callType) { calls++; callSec += m.callDur || 0; }
      if (m.text && !m.locked && !m.ghost) {
        if (chars[m.sender] !== undefined) chars[m.sender] += m.text.length;
        if (seg && /\p{Extended_Pictographic}/u.test(m.text)) for (const g of seg.segment(m.text)) if (/\p{Extended_Pictographic}/u.test(g.segment) && emo[m.sender]) emo[m.sender][g.segment] = (emo[m.sender][g.segment] || 0) + 1;
        trLower(m.text).replace(/[^a-zçğıöşüâî\s]/g, ' ').split(/\s+/).forEach(w => { if (w.length >= 4 && !STOP.has(w)) words[w] = (words[w] || 0) + 1; });
      }
    });
    const dk = Object.keys(days).sort(), first = new Date(msgs[0].ts), totalDays = Math.max(1, dDiff(parseD(dk[0]), today0()) + 1);
    let best = 0, run = 0, prev = null;
    dk.forEach(k => { const d = parseD(k); run = prev && dDiff(prev, d) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; });
    let cur = 0; { let d = today0(); if (!days[ymd(d)]) d.setDate(d.getDate() - 1); while (days[ymd(d)]) { cur++; d.setDate(d.getDate() - 1); } }
    const topDay = dk.reduce((a, b) => days[b] > days[a] ? b : a, dk[0]);
    const peak = hours.indexOf(Math.max(...hours)), hmax = Math.max(...hours);
    const topE = u => Object.entries(emo[u]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const topW = Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const tot = by.arda + by.yagmur || 1, pa = Math.round(by.arda / tot * 100);
    const statBox = (n, l) => `<div class="st-box"><b>${n}</b><small>${l}</small></div>`;
    body.innerHTML = `<div class="sd-hero"><div class="num">${msgs.length.toLocaleString('tr-TR')}</div><b>mesaj</b><br><small>İlk mesaj: ${fmtDate(first)}</small></div>
      <div class="card"><div class="card-h">Kim daha çok yazıyor?</div><div class="split"><i style="width:${pa}%"></i></div>
        <div class="split-l"><span>☀️ Arda · ${by.arda.toLocaleString('tr-TR')} (%${pa})</span><span>🌙 Yağmur · ${by.yagmur.toLocaleString('tr-TR')} (%${100 - pa})</span></div>
        <div class="mut small" style="margin-top:6px">Toplam karakter: Arda ${chars.arda.toLocaleString('tr-TR')} · Yağmur ${chars.yagmur.toLocaleString('tr-TR')}</div></div>
      <div class="st-grid">${statBox((msgs.length / totalDays).toFixed(1), 'günlük ortalama')}${statBox(Object.keys(days).length, 'konuşulan gün')}${statBox(best, 'en uzun seri (gün)')}${statBox(cur, 'şu anki seri 🔥')}${statBox(photos, 'fotoğraf')}${statBox(voices, 'sesli mesaj')}${statBox(gifs + stickers, 'GIF & çıkartma')}${statBox(calls ? calls + ' · ' + fmtDur(callSec) : 0, 'arama · süre')}</div>
      <div class="card"><div class="card-h">En çok konuştuğumuz saatler <small>zirve ${pad(peak)}:00</small></div><div class="hist">${hours.map((h, i) => `<i style="height:${hmax ? Math.max(3, h / hmax * 100) : 3}%" title="${pad(i)}:00 · ${h}"></i>`).join('')}</div><div class="hist-l"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></div>
      <div class="card"><div class="card-h">En hareketli gün</div><b>${fmtDate(parseD(topDay))}</b> <span class="mut">· ${days[topDay]} mesaj</span></div>
      <div class="card"><div class="card-h">En çok kullanılan emojiler</div>${['arda','yagmur'].map(u => `<div class="emo-row"><small>${nameOf(u)}</small><div>${topE(u).map(([e, n]) => `<span>${e}<b>${n}</b></span>`).join('') || '<span class="mut small">—</span>'}</div></div>`).join('')}</div>
      <div class="card"><div class="card-h">En sık kelimeler</div><div class="chips">${topW.map(([w, n]) => `<span class="chip">${esc(w)} <b>${n}</b></span>`).join('') || '<span class="mut small">—</span>'}</div></div>
      ${msgs.some(m => m.locked) ? '<p class="mut small center">🔒 Okunamayan şifreli mesajlar kelime ve emoji sayımına dahil edilmedi.</p>' : ''}`;
  });
}

/* =========================================================
   32. ORTAK TAKVİM
   ========================================================= */
function openCalendar(){
  openPage('📆 Takvimimiz', (body, onClean) => {
    const ref = R('events'); let data = {}; const c = new Date(now()); let y = c.getFullYear(), m = c.getMonth(), sel = ymd(c);
    const core = () => (S.special || {}).core || {};
    const specials = ds => {
      const out = [], co = core(), [yy, mm, dd] = ds.split('-').map(Number);
      ['arda','yagmur'].forEach(u => { const b = co[u + 'Bd']; if (b) { const p = parseD(b); if (p.getMonth() === mm - 1 && p.getDate() === dd) out.push({ emoji:'🎂', title:`${GEN[u]} doğum günü`, sys:true }); } });
      if (co.together) { const st = parseD(co.together); if (parseD(ds) > st && st.getDate() === dd) out.push({ emoji:st.getMonth() === mm - 1 ? '💍' : '🌙', title:st.getMonth() === mm - 1 ? 'Yıl dönümümüz' : 'Ay dönümümüz', sys:true }); }
      return out;
    };
    const evs = ds => specials(ds).concat(Object.entries(data).filter(([, v]) => v && v.date === ds).map(([id, v]) => Object.assign({ id }, v)).sort((a, b) => (a.time || '') < (b.time || '') ? -1 : 1));
    const draw = () => {
      const first = new Date(y, m, 1), startDow = (first.getDay() + 6) % 7, days = dim(y, m), T = ymd(new Date(now()));
      let cells = '';
      for (let i = 0; i < startDow; i++) cells += '<div class="mc empty"></div>';
      for (let d = 1; d <= days; d++) { const ds = `${y}-${pad(m + 1)}-${pad(d)}`, e = evs(ds); cells += `<button class="mc cal ${ds === T ? 'today' : ''} ${ds === sel ? 'sel' : ''}" data-d="${ds}"><small>${d}</small><span>${e.slice(0, 2).map(x => x.emoji || '📌').join('')}</span>${e.length > 2 ? `<em>+${e.length - 2}</em>` : ''}</button>`; }
      const list = evs(sel);
      const upcoming = Object.entries(data).filter(([, v]) => v && v.date >= T).sort((a, b) => (a[1].date + (a[1].time || '')) < (b[1].date + (b[1].time || '')) ? -1 : 1).slice(0, 6);
      body.innerHTML = `<div class="mc-nav"><button class="icon-btn" id="clP">‹</button><b>${MONTHS_TR[m]} ${y}</b><button class="icon-btn" id="clN">›</button></div>
        <div class="mc-grid">${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(d => `<div class="mc-h">${d}</div>`).join('')}${cells}</div>
        <div class="section-title" style="padding:16px 0 8px">${fmtDate(parseD(sel))}<button class="mini-btn" id="clAdd">➕ Ekle</button></div>
        ${list.map(e => `<div class="bk"><span class="qn">${e.emoji || '📌'}</span><div><span>${esc(e.title)}</span><small>${e.sys ? 'Özel gün' : (e.time ? e.time + ' · ' : '') + esc(nameOf(e.by)) + ' ekledi'}${e.note ? ' · ' + esc(e.note) : ''}</small></div>${e.id ? `<button class="bk-x" data-rm="${esc(e.id)}">✕</button>` : ''}</div>`).join('') || '<div class="mut small">Bu gün için plan yok.</div>'}
        ${upcoming.length ? '<div class="section-title" style="padding:16px 0 8px">Yaklaşanlar</div>' + upcoming.map(([, e]) => `<div class="sd-row"><span class="e">${e.emoji || '📌'}</span><div><b>${esc(e.title)}</b><small>${fmtDate(parseD(e.date))}${e.time ? ' · ' + e.time : ''}</small></div><span class="d">${dDiff(today0(), parseD(e.date)) || 'Bugün'}<small>${dDiff(today0(), parseD(e.date)) ? 'gün' : ''}</small></span></div>`).join('') : ''}`;
      $('#clP', body).onclick = () => { m--; if (m < 0) { m = 11; y--; } draw(); };
      $('#clN', body).onclick = () => { m++; if (m > 11) { m = 0; y++; } draw(); };
      $('.mc-grid', body).onclick = e => { const b = e.target.closest('[data-d]'); if (b) { sel = b.dataset.d; draw(); } };
      $('#clAdd', body).onclick = () => addEvent(sel);
      $$('[data-rm]', body).forEach(b => armConfirm(b, () => ref.child(b.dataset.rm).remove(), '?'));
    };
    const cb = ref.on('value', s => { data = s.val() || {}; S.events = data; draw(); });
    onClean(() => ref.off('value', cb));
  });
}
function addEvent(ds){
  openSheet(`<h3>📆 Yeni Plan</h3><div class="stack"><div class="row"><input id="evE" maxlength="2" placeholder="📌" style="width:60px;text-align:center"><input id="evT" maxlength="60" placeholder="Örn. Buluşma, sınav, film gecesi"></div>
    <div class="row"><input type="date" id="evD" value="${ds}"><input type="time" id="evH"></div><input id="evN" maxlength="100" placeholder="Not (isteğe bağlı)"><button class="btn pink full" id="evS">Kaydet</button></div>`, b => {
    $('#evS', b).onclick = () => {
      const t = $('#evT', b).value.trim(), d = $('#evD', b).value; if (!t || !d) { toast('Başlık ve tarih gir'); return; }
      R('events').push({ title:t, date:d, time:$('#evH', b).value || null, emoji:$('#evE', b).value.trim() || '📌', note:$('#evN', b).value.trim() || null, by:ME, ts:TS });
      closeSheet(); toast('📆 Takvime eklendi');
    };
  });
}
function checkEventsToday(){
  const T = ymd(new Date(now())), hm = (() => { const d = new Date(now()); return pad(d.getHours()) + ':' + pad(d.getMinutes()); })();
  Object.entries(S.events || {}).forEach(([id, e]) => {
    if (!e || e.date !== T) return;
    const k1 = 'dh_ev_' + id;
    try {
      if (!localStorage.getItem(k1)) { localStorage.setItem(k1, '1'); toast(`📆 Bugün: ${e.emoji || ''} ${e.title}${e.time ? ' · ' + e.time : ''}`, 4000); }
      if (e.time && e.time <= hm && !localStorage.getItem(k1 + '_t')) { localStorage.setItem(k1 + '_t', '1'); notify('📆 ' + e.title, 'Şimdi: ' + e.time, 'ev', true); toast(`⏰ Zamanı geldi: ${e.title}`, 4000); }
    } catch(err){}
  });
}

/* =========================================================
   33. ORTAK GÜNLÜK
   ========================================================= */
function openJournal(){
  openPage('📔 Ortak Günlük', (body, onClean) => {
    const ref = R('journal'); let data = {}, day = ymd(new Date(now())), editing = false;
    const draw = () => {
      const d = data[day] || {}, mine = d[ME], his = d[PARTNER], T = ymd(new Date(now()));
      const recent = Object.keys(data).filter(k => k !== day).sort().reverse().slice(0, 14);
      body.innerHTML = `<div class="mc-nav"><button class="icon-btn" id="jnP">‹</button><b>${day === T ? 'Bugün · ' : ''}${fmtDate(parseD(day))}</b><button class="icon-btn" id="jnN" ${day >= T ? 'disabled' : ''}>›</button></div>
        <div class="jn-entry me"><div class="jn-h">${avatar(ME, 'sm')}<b>Sen</b>${mine ? `<small>${fmtTime(mine.ts)}</small>` : ''}</div>
          ${editing || !mine ? `<textarea id="jnT" rows="6" placeholder="Bugün neler oldu? Ne hissettin?">${esc((mine || {}).text || '')}</textarea><button class="btn pink full" id="jnS" style="margin-top:8px">Kaydet</button>` : `<p>${esc(mine.text).replace(/\n/g, '<br>')}</p><button class="mini-btn" id="jnE">✏️ Düzenle</button>`}</div>
        <div class="jn-entry"><div class="jn-h">${avatar(PARTNER, 'sm')}<b>${esc(nameOf(PARTNER))}</b>${his ? `<small>${fmtTime(his.ts)}</small>` : ''}</div>${his ? `<p>${esc(his.text).replace(/\n/g, '<br>')}</p>` : '<p class="mut small">Henüz yazmadı.</p>'}</div>
        ${recent.length ? '<div class="section-title" style="padding:16px 0 8px">Önceki sayfalar</div>' + recent.map(k => { const v = data[k] || {}; const any = v[ME] || v[PARTNER]; return `<button class="sres-item" data-day="${k}"><span>📖</span><div><small>${fmtDate(parseD(k))} · ${[v[ME] ? 'Sen' : '', v[PARTNER] ? nameOf(PARTNER) : ''].filter(Boolean).join(' & ')}</small><span>${esc((any.text || '').slice(0, 90))}</span></div></button>`; }).join('') : ''}`;
      $('#jnP', body).onclick = () => { const d2 = parseD(day); d2.setDate(d2.getDate() - 1); day = ymd(d2); editing = false; draw(); };
      $('#jnN', body).onclick = () => { const d2 = parseD(day); d2.setDate(d2.getDate() + 1); if (ymd(d2) <= T) { day = ymd(d2); editing = false; draw(); } };
      const sv = $('#jnS', body); if (sv) sv.onclick = () => { const t = $('#jnT', body).value.trim(); if (!t) { toast('Bir şeyler yaz'); return; } editing = false; ref.child(`${day}/${ME}`).set({ text:t, ts:TS }); toast('📔 Kaydedildi'); };
      const ed = $('#jnE', body); if (ed) ed.onclick = () => { editing = true; draw(); };
      $$('[data-day]', body).forEach(b => b.onclick = () => { day = b.dataset.day; editing = false; draw(); body.scrollTop = 0; });
    };
    const cb = ref.on('value', s => { data = s.val() || {}; const ta = $('#jnT', body); if (ta && ta.value.trim()) return; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   34. YAVAŞ MEKTUPLAR
   ========================================================= */
function openLetters(){
  openPage('📮 Mektuplar', (body, onClean) => {
    let tab = 'in';
    const draw = () => {
      const all = Object.entries(S.letters || {}).filter(([, v]) => v && v.text).sort((a, b) => (b[1].deliverAt || 0) - (a[1].deliverAt || 0));
      const inbox = all.filter(([, v]) => v.to === ME && v.deliverAt <= now()), transit = all.filter(([, v]) => v.to === ME && v.deliverAt > now()), sent = all.filter(([, v]) => v.from === ME);
      const left = t => { const ms = t - now(), h = Math.floor(ms / 3600e3), mi = Math.ceil(ms % 3600e3 / 60000); return h ? `${h} sa ${mi} dk` : `${mi} dk`; };
      let list = '';
      if (tab === 'in') list = transit.map(([, v]) => `<div class="letter transit"><span class="ce">📮</span><div><b>Yolda bir mektup var</b><small>${esc(nameOf(v.from))}'dan · ${left(v.deliverAt)} sonra posta kutunda</small></div></div>`).join('')
        + inbox.map(([id, v]) => `<button class="letter ${v.readAt ? '' : 'new'}" data-open="${esc(id)}"><span class="ce">${v.readAt ? '📭' : '💌'}</span><div><b>${esc(v.title || 'Mektup')}</b><small>${esc(nameOf(v.from))}'dan · ${fmtShort(v.deliverAt)}${v.readAt ? '' : ' · yeni'}</small></div></button>`).join('');
      else list = sent.map(([id, v]) => `<button class="letter" data-open="${esc(id)}"><span class="ce">${v.deliverAt > now() ? '🕊️' : v.readAt ? '✅' : '📬'}</span><div><b>${esc(v.title || 'Mektup')}</b><small>${v.deliverAt > now() ? left(v.deliverAt) + ' sonra ulaşacak' : v.readAt ? 'Okundu · ' + fmtShort(v.readAt) : 'Ulaştı, henüz okunmadı'}</small></div></button>`).join('');
      body.innerHTML = `<p class="mut small center" style="margin-bottom:12px">Mektuplar anında değil, seçtiğin süre sonra posta kutusuna düşer. Eski usul bekleyişin tadı 🕊️</p>
        <button class="btn pink full" id="ltNew">✍️ Mektup Yaz</button>
        <div class="seg" id="ltTab" style="margin-top:12px"><button data-t="in">Posta Kutum</button><button data-t="sent">Gönderdiklerim</button></div>
        ${list || '<div class="mut center" style="padding:30px">Burada henüz mektup yok.</div>'}`;
      $$('#ltTab button', body).forEach(b => b.classList.toggle('on', b.dataset.t === tab));
      $('#ltTab', body).onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } };
      $('#ltNew', body).onclick = writeLetter;
      $$('[data-open]', body).forEach(b => b.onclick = () => readLetter(b.dataset.open));
    };
    const ref = R('letters');
    const cb = ref.on('value', () => draw());
    const iv = setInterval(draw, 30000);
    onClean(() => { ref.off('value', cb); clearInterval(iv); });
  });
}
function writeLetter(){
  openSheet(`<h3>✍️ Mektup Yaz</h3><div class="stack"><input id="lwT" maxlength="60" placeholder="Başlık"><textarea id="lwX" rows="8" placeholder="Sevgili ${esc(nameOf(PARTNER))},"></textarea>
    <label class="mut small">Ne zaman ulaşsın?</label><div class="seg" id="lwD"><button data-h="1">1 sa</button><button data-h="3" class="on">3 sa</button><button data-h="6">6 sa</button><button data-h="12">12 sa</button><button data-h="24">1 gün</button></div>
    <button class="btn pink full" id="lwS">🕊️ Postaya Ver</button></div>`, b => {
    let h = 3;
    $('#lwD', b).onclick = e => { const x = e.target.closest('[data-h]'); if (!x) return; h = +x.dataset.h; $$('#lwD button', b).forEach(y => y.classList.toggle('on', y === x)); };
    $('#lwS', b).onclick = () => {
      const x = $('#lwX', b).value.trim(); if (!x) { toast('Mektup boş'); return; }
      R('letters').push({ from:ME, to:PARTNER, title:$('#lwT', b).value.trim(), text:x, sentAt:TS, deliverAt:now() + h * 3600e3 });
      sendMsg({ type:'text', text:`📮 Sana bir mektup yolladım, ${h >= 24 ? '1 gün' : h + ' saat'} sonra posta kutuna düşecek 💌` }, { noReply:true });
      closeSheet(); toast('🕊️ Mektup yola çıktı');
    };
  });
}
function readLetter(id){
  const v = (S.letters || {})[id]; if (!v) return;
  if (v.to === ME && v.deliverAt > now()) return;
  if (v.to === ME && !v.readAt) R(`letters/${id}/readAt`).set(TS);
  openSheet(`<div class="letter-paper"><div class="lp-h"><b>${esc(v.title || 'Mektup')}</b><small>${v.from === ME ? esc(DAT[v.to]) : esc(nameOf(v.from)) + "'dan"} · ${fmtDate(new Date(v.deliverAt))}</small></div><p>${esc(v.text).replace(/\n/g, '<br>')}</p><div class="lp-sign">— ${esc(nameOf(v.from))} ${USERS[v.from] ? USERS[v.from].sky : ''}</div></div>`);
}
const LETTER_NOTIFIED = new Set();
function checkLetters(){
  Object.entries(S.letters || {}).forEach(([id, v]) => {
    if (!v || v.to !== ME || v.readAt || v.deliverAt > now() || LETTER_NOTIFIED.has(id)) return;
    LETTER_NOTIFIED.add(id);
    let seen = false; try { seen = !!localStorage.getItem('dh_ltr_' + id); localStorage.setItem('dh_ltr_' + id, '1'); } catch(e){}
    if (!seen) { toast(`💌 ${nameOf(v.from)}'dan mektubun geldi!`, 3500); notify('💌 Yeni mektup', `${nameOf(v.from)}'dan bir mektup posta kutuna düştü`, 'ltr', true); }
  });
}


/* =========================================================
   35. KAPALIYKEN BİLDİRİM (Web Push → Cloudflare Worker)
   Sunucu adresi kodda değil, veritabanında: <oda>/config/pushUrl
   ========================================================= */
let PUSH_MY_ID = null, PUSH_CHECKED = false;
const pushUrl = () => String((S.config || {}).pushUrl || '').replace(/\/+$/, '');
const pushPrefs = u => (S.pushPrefs || {})[u] || {};
const ub64u = s => unb64(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4));
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), ms))]);
async function endpointId(ep){ return (await sha256Hex(ep)).slice(0, 20); }
async function currentSub(){
  try { if (!('serviceWorker' in navigator)) return null; const reg = await withTimeout(navigator.serviceWorker.ready, 5000); return await reg.pushManager.getSubscription(); } catch(e) { return null; }
}
async function pushSubscribe(interactive){
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    if (interactive) toast(isIOS && !isStandalone() ? "iPhone'da önce Safari → Paylaş → Ana Ekrana Ekle" : 'Bu tarayıcı bildirim desteklemiyor'); return false;
  }
  if (!pushUrl()) { if (interactive) toast('Önce bildirim sunucusu adresini kaydet'); return false; }
  if (Notification.permission !== 'granted') {
    if (!interactive) return false;
    if (await Notification.requestPermission() !== 'granted') { toast('Bildirim izni verilmedi'); return false; }
  }
  try {
    const reg = await withTimeout(navigator.serviceWorker.ready, 6000);
    const j = await (await fetch(pushUrl())).json();
    if (!j.publicKey) throw new Error(j.error || 'sunucu yanıtı hatalı');
    let sub = await reg.pushManager.getSubscription(), lastKey = null;
    try { lastKey = localStorage.getItem('dh_push_key'); } catch(e){}
    if (sub && lastKey && lastKey !== j.publicKey) { await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:ub64u(j.publicKey) });
    try { localStorage.setItem('dh_push_key', j.publicKey); } catch(e){}
    const js = sub.toJSON(), id = await endpointId(js.endpoint);
    await R(`push/${ME}/${id}`).set({ sub:{ endpoint:js.endpoint, keys:js.keys }, ua:navigator.userAgent.slice(0, 120), ts:TS });
    PUSH_MY_ID = id;
    return true;
  } catch(e) { console.warn('push abonelik', e); if (interactive) toast('Bildirim kaydı yapılamadı: ' + e.message, 4000); return false; }
}
// Bildirim: sunucu kimliği doğrular ve alıcının cihaz kayıtlarını kendisi okur (abonelikler istemciden gönderilmez)
const PUSH_TTL = { call:45, sig:600, voice:900, aynian:180, test:300 };
async function workerCall(path, body){
  const url = pushUrl(); if (!url || !auth.currentUser) return null;
  const tok = await auth.currentUser.getIdToken();
  const r = await fetch(url + path, { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + tok }, body:JSON.stringify(Object.assign({ room:ROOM }, body || {})) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
async function pushTo(user, payload, opt = {}){
  const url = pushUrl(); if (!url || !user) return null;
  const nk = user === PARTNER && (S.nick || {})[PARTNER]; if (nk && payload) { const rn = USERS[ME].name; payload = Object.assign({}, payload, { title:String(payload.title || '').split(rn).join(nk), body:String(payload.body || '').split(rn).join(nk) }); }
  if (!opt.force && user === PARTNER && (S.presence || {}).online) return null;
  if (user === PARTNER && (pushPrefs(user).muteUntil || 0) > now() && !['call', 'sos'].includes((payload || {}).tag)) return null;
  if (!Object.keys((S.push || {})[user] || {}).length) return null;
  try { return await workerCall('/push', { to:user, payload, urgency:opt.urgency || 'high', ttl:opt.ttl || PUSH_TTL[(payload || {}).tag] || 86400 }); }
  catch(e) { console.warn('push gönderim', e); return null; }
}
function pushForMessage(f, plain, who, encrypted){
  const to = who === 'arda' ? 'yagmur' : 'arda';
  if (to === ME || (f.callType && !f.callMissed)) return;
  let body = 'Yeni mesaj 💌';
  if (f.callType) body = '📞 Cevapsız arama';
  else if (pushPrefs(to).preview && !encrypted) {
    if (f.ghost || f.blur || f.puzzle || f.once) body = 'Sana gizli bir şey gönderdi 👀';
    else if (f.stickerUrl) body = '🌟 Çıkartma';
    else if (f.imageUrl) body = '📷 Fotoğraf';
    else if (f.gifUrl) body = '🎞️ GIF';
    else if (f.audioUrl) body = '🎤 Sesli mesaj';
    else if (f.videoUrl) body = f.type === 'vnote' ? '⭕ Video mesaj' : '🎬 Video';
    else if (plain) body = plain.slice(0, 140);
  } else if (encrypted) body = '🔒 Yeni mesaj';
  pushTo(to, { title:nameOf(who), body, tag:'msg', url:'./', kind:'msg', to, dts:now() });
}
async function openNotifSheet(){
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const sub = await currentSub(), myId = sub ? await endpointId(sub.endpoint) : null;
  const registered = !!(myId && ((S.push || {})[ME] || {})[myId]);
  const his = Object.keys((S.push || {})[PARTNER] || {}).length;
  const ok = b => b ? '✅' : '⚪';
  openSheet(`<h3>🔔 Bildirimler</h3><div class="stack">
    <div class="nt-st"><span>${ok(perm === 'granted')} Bu cihazda izin</span><span>${ok(registered)} Bu cihaz kayıtlı</span><span>${ok(!!pushUrl())} Bildirim sunucusu</span><span>${ok(his)} ${esc(GEN[PARTNER])} ${his} cihazı kayıtlı</span></div>
    ${isIOS && !isStandalone() ? `<div class="dq-note">📱 iPhone'da bildirim için önce Safari'de <b>Paylaş → Ana Ekrana Ekle</b>, sonra uygulamayı ana ekrandaki simgeden açıp buraya gel.</div>` : ''}
    <label class="mut small">Bildirim sunucusu adresi (Cloudflare Worker)</label>
    <div class="row"><input id="puU" placeholder="https://dumanla-push.….workers.dev" value="${esc(pushUrl())}" autocomplete="off" autocapitalize="none"><button class="btn sm" id="puSave">Kaydet</button></div>
    <button class="btn pink full" id="puOn">${registered ? '🔄 Kaydı Yenile' : '🔔 Bu Cihazda Bildirimleri Aç'}</button>
    <label class="chk"><input type="checkbox" id="puPrev" ${pushPrefs(ME).preview ? 'checked' : ''}> Bana gelen bildirimlerde mesaj içeriğini göster</label>
    <button class="btn sec full" id="puTest">🧪 Kendime Test Bildirimi Gönder</button>
    ${registered ? '<button class="btn ghost full" id="puOff">Bu cihazın kaydını sil</button>' : ''}
    <p class="mut small">İçerik kapalıyken bildirimde yalnızca "Yeni mesaj 💌" yazar. Şifreli sohbette içerik hiçbir zaman gösterilmez. Uygulama açıkken bildirim yerine uygulama içi uyarı çıkar.</p></div>`, b => {
    $('#puSave', b).onclick = async () => {
      const u = $('#puU', b).value.trim().replace(/\/+$/, '');
      if (!/^https:\/\/\S+$/.test(u)) { toast('https:// ile başlayan adres gir'); return; }
      const btn = $('#puSave', b); btn.disabled = true; btn.textContent = '…';
      try { const j = await (await fetch(u)).json(); if (j.app !== 'dumanla-push' || !j.publicKey) throw new Error(j.error || 'bu adres bildirim sunucusu değil'); await R('config/pushUrl').set(u); toast('✅ Sunucu bağlandı'); openNotifSheet(); }
      catch(e) { toast('Sunucuya ulaşılamadı: ' + e.message, 4500); btn.disabled = false; btn.textContent = 'Kaydet'; }
    };
    $('#puOn', b).onclick = async () => { const btn = $('#puOn', b); btn.disabled = true; btn.textContent = 'Kaydediliyor…'; if (await pushSubscribe(true)) { toast('🔔 Bu cihaz bildirim alacak'); openNotifSheet(); } else { btn.disabled = false; btn.textContent = '🔔 Bu Cihazda Bildirimleri Aç'; } };
    $('#puPrev', b).onchange = e => R(`pushPrefs/${ME}/preview`).set(e.target.checked);
    $('#puTest', b).onclick = async () => {
      if (!pushUrl()) { toast('Önce sunucu adresini kaydet'); return; }
      const j = await pushTo(ME, { title:'Lilyum', body:'Test bildirimi çalışıyor 💞', tag:'test', url:'./' }, { force:true });
      if (!j) { toast('Bu hesapta kayıtlı cihaz yok ya da sunucuya ulaşılamadı'); return; }
      const good = (j.results || []).filter(r => r.status >= 200 && r.status < 300).length;
      toast(good ? `🧪 ${good} cihaza gönderildi — uygulamayı arka plana al ve bekle` : 'Gönderilemedi: ' + ((j.results || [])[0] || {}).status, 4500);
    };
    const off = $('#puOff', b);
    if (off) off.onclick = async () => { try { const s2 = await currentSub(); if (s2) await s2.unsubscribe(); } catch(e){} if (myId) R(`push/${ME}/${myId}`).remove(); toast('Bu cihazın kaydı silindi'); closeSheet(); };
  });
}


/* =========================================================
   36. GÖRÜNÜM: açık/koyu mod + uygulama temaları
   ========================================================= */
const APP_THEMES = {
  insta:{ n:'Instagram', a:'#3797f0', g:'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)' },
  kalpli:{ n:'Kalpli 💗', a:'#ff3d7f', g:'linear-gradient(45deg,#ffc2d4,#ff7aa2,#ff3d7f,#d6246e)', t:'255,61,127', p:'hearts' },
  bordo:{ n:'Bordo Aşk 🍷', a:'#d81b60', g:'linear-gradient(45deg,#f8bbd0,#e91e63,#ad1457,#6a1b4d)', t:'216,27,96', p:'hearts' },
  sakura:{ n:'Sakura 🌸', a:'#f06292', g:'linear-gradient(45deg,#ffe4ef,#ffb6cf,#f48fb1,#ec407a)', t:'240,98,146', p:'petals' },
  yildizli:{ n:'Yıldızlı Gece ✨', a:'#7c83ff', g:'linear-gradient(45deg,#a1c4fd,#7c83ff,#5b4fe0,#2e2a8a)', t:'124,131,255', p:'stars' },
  gunbatimi:{ n:'Gün Batımı 🌅', a:'#ff7a45', g:'linear-gradient(45deg,#ffd36e,#ff9a5a,#ff5e62,#c2368a)', t:'255,122,69' },
  okyanus:{ n:'Okyanus 🌊', a:'#0aa2ff', g:'linear-gradient(45deg,#6ee7f9,#22b8ff,#0a6cff,#3a3df5)', t:'10,162,255', p:'dots' },
  lavanta:{ n:'Lavanta 💜', a:'#8b6cff', g:'linear-gradient(45deg,#e0c3fc,#b28dff,#8b6cff,#6a4cf0)', t:'139,108,255' },
  orman:{ n:'Orman 🌿', a:'#2fb36d', g:'linear-gradient(45deg,#c6f68d,#5fd38d,#2fb36d,#167a4a)', t:'47,179,109' },
  kahve:{ n:'Kahve ☕', a:'#b07a4f', g:'linear-gradient(45deg,#f3d9b1,#d4a373,#b07a4f,#7f5539)', t:'176,122,79', p:'dots' },
  neon:{ n:'Neon ⚡', a:'#00d5ff', g:'linear-gradient(45deg,#00e5ff,#7c4dff,#ff00e5,#ff3d00)', t:'0,213,255' },
  altin:{ n:'Altın 💛', a:'#e0a800', g:'linear-gradient(45deg,#fff1a8,#ffd54f,#f0a500,#b77900)', t:'224,168,0', p:'stars' },
  minimal:{ n:'Minimal', a:'#8e8e93', g:'linear-gradient(45deg,#d1d1d6,#aeaeb2,#8e8e93,#636366)' }
};
const MODE_KEY = 'dh_mode', ATHEME_KEY = 'dh_apptheme';
const lsGet = (k, d) => { try { return localStorage.getItem(k) || d; } catch(e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch(e){} };
const sysDark = () => !window.matchMedia || matchMedia('(prefers-color-scheme: dark)').matches;
function resolvedMode(){ const m = lsGet(MODE_KEY, 'dark'); return m === 'system' ? (sysDark() ? 'dark' : 'light') : m; }
function applyAppearance(){
  const root = document.documentElement, mode = resolvedMode(), th = APP_THEMES[lsGet(ATHEME_KEY, 'insta')] || APP_THEMES.insta;
  root.dataset.mode = mode;
  root.style.setProperty('--blue', th.a);
  root.style.setProperty('--ig', th.g);
  root.style.setProperty('--pattern', th.p ? PATTERNS[th.p](th.a) : 'none');
  root.style.setProperty('--tint', th.t ? `radial-gradient(130% 45% at 50% 0%, rgba(${th.t},${mode === 'light' ? .14 : .2}), transparent 70%)` : 'none');
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = mode === 'light' ? '#ffffff' : '#000000';
  if (typeof applyTheme === 'function' && ME) applyTheme();
}
applyAppearance();
if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (lsGet(MODE_KEY, 'dark') === 'system') applyAppearance(); }); } catch(e){}
function openAppearanceSheet(){
  const m = lsGet(MODE_KEY, 'dark'), cur = lsGet(ATHEME_KEY, 'insta');
  openSheet(`<h3>🌓 Görünüm</h3>
    <div class="seg" id="apMode"><button data-m="light">☀️ Açık</button><button data-m="dark">🌙 Koyu</button><button data-m="system">📱 Sistem</button><button data-m="auto">🕒 Saate göre</button></div>
    <b style="display:block;margin:6px 0 10px">Uygulama Teması</b>
    <div class="theme-grid">${Object.entries(APP_THEMES).map(([k, t]) => `<button data-at="${k}" class="${k === cur ? 'on' : ''}"><span style="background:${t.g}"></span>${t.n}</button>`).join('')}</div>
    <p class="mut small center" style="margin-top:10px">Uygulama teması ve mod bu cihaza özeldir. Sohbet teması (⚙️ → Sohbet teması) ikinizde ortaktır.</p>`, b => {
    $$('#apMode button', b).forEach(x => x.classList.toggle('on', x.dataset.m === m));
    b.onclick = e => {
      const md = e.target.closest('[data-m]'); if (md) { lsSet(MODE_KEY, md.dataset.m); applyAppearance(); openAppearanceSheet(); return; }
      const at = e.target.closest('[data-at]'); if (at) { lsSet(ATHEME_KEY, at.dataset.at); applyAppearance(); openAppearanceSheet(); }
    };
  });
}

/* =========================================================
   37. ALT GEZİNME ÇUBUĞU
   ========================================================= */
function renderTabbar(){
  const el = $('#tabbar'); if (!el || !ME) return;
  const rd = (S.reads || {})[ME] || 0; let unread = 0;
  for (let i = MSGS.length - 1; i >= 0; i--) { const m = MSGS[i]; if (m.ts <= rd) break; if (m.sender !== ME && m.type !== 'system') unread++; }
  el.innerHTML = `<button data-nav="top" title="Ana sayfa">🏠</button><button data-nav="chat" title="Sohbet">💬${unread ? `<i>${unread > 99 ? '99+' : unread}</i>` : ''}</button><button data-nav="together" title="Birlikte">💞</button><button data-nav="games" title="Oyunlar">🎮</button><button data-nav="me" title="Ayarlar">${avatar(ME, 'xs')}</button>`;
}
$('#tabbar').addEventListener('click', e => {
  const b = e.target.closest('[data-nav]'); if (!b) return;
  const sc = $('.hub-scroll'), to = id => { const t = $(id); if (t) sc.scrollTo({ top:t.offsetTop - 70, behavior:'smooth' }); };
  ({ top:() => sc.scrollTo({ top:0, behavior:'smooth' }), chat:openChat, together:() => to('#secTogether'), games:() => to('#secGames'), me:openSettings })[b.dataset.nav]();
});

/* =========================================================
   38. SERİ 🔥 (Snapchat) & YILDIZLI MESAJLAR ⭐
   ========================================================= */
let STREAK_CACHE = { n:-1, v:{ n:0, risk:false } };
function streakInfo(){
  if (STREAK_CACHE.n === MSGS.length) return STREAK_CACHE.v;
  const days = { arda:new Set(), yagmur:new Set() };
  MSGS.forEach(m => { if (days[m.sender] && m.type !== 'system') days[m.sender].add(ymd(new Date(m.ts))); });
  const bdc = bothDaysCache();
  const both = d => bdc.has(d) || (window.FREEZE_DAYS && FREEZE_DAYS.has(d)) || (days.arda.has(d) && days.yagmur.has(d));
  const d = today0(); let risk = false;
  if (!both(ymd(d))) { risk = true; d.setDate(d.getDate() - 1); }
  let n = 0; while (both(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
  STREAK_CACHE = { n:MSGS.length, v:{ n, risk:risk && n > 0 } };
  return STREAK_CACHE.v;
}
const streakBadge = () => { const s2 = streakInfo(); return s2.n ? `<span class="streak ${s2.risk ? 'risk' : ''}" title="${s2.risk ? 'Bugün ikiniz de yazmazsanız seri bozulur!' : 'Mesajlaşma serisi'}">🔥${s2.n}${s2.risk ? '⏳' : ''}</span>` : ''; };
const isStarred = k => !!((S.stars || {})[ME] || {})[k];
function toggleStar(m){ const r = R(`stars/${ME}/${m.key}`); if (isStarred(m.key)) { r.remove(); toast('Yıldız kaldırıldı'); } else { r.set(TS); toast('⭐ Yıldızlandı'); } }
function openStarredSheet(){
  const list = Object.keys((S.stars || {})[ME] || {}).filter(k => MSG_MAP.has(k)).map(k => MSG_MAP.get(k)).sort((a, b) => b.ts - a.ts);
  openSheet(`<h3>⭐ Yıldızlı Mesajlar</h3>${list.length ? list.map(m => `<div class="pin-item"><button data-k="${esc(m.key)}"><small>${m.sender === ME ? 'Sen' : esc(nameOf(m.sender))} · ${fmtShort(m.ts)} ${fmtTime(m.ts)}</small><span>${esc(previewText(m))}</span></button><button class="mini-btn" data-un="${esc(m.key)}">☆</button></div>`).join('') : '<div class="mut center">Bir mesaja basılı tutup ⭐ Yıldızla diyerek buraya ekleyebilirsin.</div>'}`, b => {
    b.onclick = e => { const un = e.target.closest('[data-un]'); if (un) { R(`stars/${ME}/${un.dataset.un}`).remove(); un.closest('.pin-item').remove(); return; } const it = e.target.closest('[data-k]'); if (it) { closeSheet(); jumpToMsg(it.dataset.k); } };
  });
}

/* =========================================================
   39. ANKET 📊, KONUM 📍, YUVARLAK VİDEO ⭕, SESİ YAZIYA DÖKME
   ========================================================= */
function openPollSheet(){
  openSheet(`<h3>📊 Anket</h3><div class="stack"><input id="plQ" maxlength="100" placeholder="Soru (ör. Bu akşam ne yapalım?)">
    ${[1,2,3,4].map(i => `<input class="plO" maxlength="40" placeholder="Seçenek ${i}${i > 2 ? ' (isteğe bağlı)' : ''}">`).join('')}
    <button class="btn pink full" id="plS">Gönder</button></div>`, b => {
    $('#plS', b).onclick = () => {
      const q = $('#plQ', b).value.trim(), o = $$('.plO', b).map(x => x.value.trim()).filter(Boolean);
      if (!q || o.length < 2) { toast('Soru ve en az 2 seçenek gir'); return; }
      sendMsg({ type:'poll', text:q, pollOpts:o }); closeSheet();
    };
  });
}
function pollHTML(m){
  const votes = (S.polls || {})[m.key] || {}, opts = m.pollOpts || [], total = Object.keys(votes).length;
  return `<div class="bubble special poll"><div class="sp-h">📊 Anket</div><b class="pl-q">${esc(m.text)}</b>${opts.map((o, i) => {
    const who = Object.entries(votes).filter(([, v]) => v === i).map(([u]) => u), pct = total ? Math.round(who.length / total * 100) : 0;
    return `<button class="pl-opt ${votes[ME] === i ? 'mine' : ''}" data-vote="${i}"><i style="width:${pct}%"></i><span>${esc(o)}</span><em>${who.map(u => avatar(u, 'xs')).join('')}</em></button>`;
  }).join('')}<small class="mut">${total ? (total === 2 ? (votes.arda === votes.yagmur ? '💞 Aynı şeyi seçtiniz!' : 'İkiniz de oy verdi') : '1 oy · ' + (votes[ME] === undefined ? 'sıra sende' : nameOf(PARTNER) + ' bekleniyor')) : 'Henüz oy yok'}</small></div>`;
}
function sendLocation(){
  if (!navigator.geolocation) { toast('Konum desteklenmiyor'); return; }
  toast('📍 Konum alınıyor…', 8000);
  navigator.geolocation.getCurrentPosition(p => { sendMsg({ type:'loc', lat:+p.coords.latitude.toFixed(5), lng:+p.coords.longitude.toFixed(5), text:'' }); toast('📍 Konum gönderildi'); },
    () => toast('Konum alınamadı — izin verdiğinden emin ol'), { enableHighAccuracy:true, timeout:15000 });
}
function locHTML(m){
  let dist = ''; try { const me = locOf(ME); if (m.sender !== ME) { const km = haversine(me, { lat:m.lat, lng:m.lng }); dist = ` · sana ${km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(km < 10 ? 1 : 0) + ' km'} uzakta`; } } catch(e){}
  return `<a class="bubble special loc" href="https://maps.google.com/?q=${m.lat},${m.lng}" target="_blank" rel="noopener"><span class="loc-pin">📍</span><div><b>${m.sender === ME ? 'Konumun' : esc(GEN[m.sender] || nameOf(m.sender)) + ' konumu'}</b><small>${m.lat.toFixed(4)}, ${m.lng.toFixed(4)}${dist}</small><em>Haritada aç ›</em></div></a>`;
}
/* yuvarlak video not */
let VN = null;
function openVideoNote(){
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Bu tarayıcı video kaydını desteklemiyor'); return; }
  const ov = $('#vnRec'); ov.classList.remove('hidden');
  ov.innerHTML = `<div class="vn-circle"><video id="vnPrev" autoplay playsinline muted></video><svg class="vn-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48"/></svg></div><div class="vn-t" id="vnT">Hazır</div>
    <div class="vn-btns"><button class="btn sec" id="vnX">✕ İptal</button><button class="vn-rec" id="vnGo" aria-label="Kaydet"></button><button class="btn sec" id="vnFlip">🔄</button></div><p class="mut small center">En fazla 60 saniye · kaydı durdurunca gönderilir</p>`;
  let facing = 'user';
  const start = async () => {
    try { if (VN && VN.stream) stopStream(VN.stream); const stream = await navigator.mediaDevices.getUserMedia({ audio:audioCons(), video:{ facingMode:facing, width:{ ideal:720 }, height:{ ideal:720 } } }); VN = { stream }; const v = $('#vnPrev'); v.srcObject = stream; v.style.transform = facing === 'user' ? 'scaleX(-1)' : 'none'; v.play().catch(() => {}); }
    catch(e) { toast('Kamera/mikrofon izni gerekli'); closeVN(); }
  };
  start();
  $('#vnX').onclick = () => closeVN();
  $('#vnFlip').onclick = () => { if (VN && VN.rec) return; facing = facing === 'user' ? 'environment' : 'user'; start(); };
  $('#vnGo').onclick = () => {
    if (!VN || !VN.stream) return;
    if (VN.rec) { VN.rec.stop(); return; }
    const chunks = [], rec = hqRecorder(VN.stream, 'video'); VN.rec = rec; const t0 = Date.now();
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      clearInterval(VN.iv); const dur = Math.round((Date.now() - t0) / 1000), type = rec.mimeType || 'video/webm';
      closeVN();
      if (dur < 1) { toast('Çok kısa'); return; }
      toast('⭕ Video gönderiliyor…', 60000);
      try { const r = await sendMedia(new File([new Blob(chunks, { type })], 'not.' + (type.includes('mp4') ? 'mp4' : 'webm'), { type }), 'auto', 'videoUrl', { type:'vnote', vdur:dur, text:'', vmirror:facing === 'user' ? true : null }); if (r === 'sent') toast('⭕ Video gönderildi'); }
      catch(e) { toast('Gönderilemedi: ' + e.message, 4000); }
    };
    rec.start(); $('#vnGo').classList.add('on'); $('.vn-circle').classList.add('rec');
    VN.iv = setInterval(() => { const s2 = Math.floor((Date.now() - t0) / 1000); $('#vnT').textContent = '🔴 ' + fmtDur(s2); $('.vn-ring circle').style.strokeDashoffset = 302 - 302 * Math.min(1, s2 / 60); if (s2 >= 60) rec.stop(); }, 200);
  };
}
function closeVN(){ if (VN) { clearInterval(VN.iv); if (VN.rec && VN.rec.state === 'recording') { VN.rec.onstop = null; try { VN.rec.stop(); } catch(e){} } stopStream(VN.stream); } VN = null; $('#vnRec').classList.add('hidden'); $('#vnRec').innerHTML = ''; }
function vnoteHTML(m){ return `<div class="vnote" data-vn="1"><video src="${esc(m.videoUrl)}"${m.vmirror ? ' style="transform:scaleX(-1)"' : ''} playsinline muted loop preload="metadata"></video><span class="vn-play">▶</span><small>${fmtDur(m.vdur || 0)}</small></div>`; }
/* sesi yazıya dökme (kayıt sırasında) */
let STT = null;
function sttStart(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { STT = null; return; }
  try { const r = new SR(); r.lang = 'tr-TR'; r.continuous = true; r.interimResults = false; STT = { r, text:'' }; r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) STT.text += e.results[i][0].transcript + ' '; }; r.onerror = () => {}; r.start(); } catch(e) { STT = null; }
}
function sttStop(){ const t = STT ? STT.text.trim() : ''; if (STT) try { STT.r.stop(); } catch(e){} STT = null; return t; }

/* =========================================================
   40. HİKAYELER (24 saat) — Instagram / Snapchat / WhatsApp durum
   ========================================================= */
const STORY_BGS = ['linear-gradient(160deg,#ff7aa2,#ff2d6f)','linear-gradient(160deg,#a033ff,#ff5c87,#ff8a3d)','linear-gradient(160deg,#00c6ff,#0061ff)','linear-gradient(160deg,#43c46b,#1d8a4a)','linear-gradient(160deg,#ffd36e,#ff7a45)','linear-gradient(160deg,#2e2a8a,#7c83ff)','linear-gradient(160deg,#111,#444)'];
const activeStories = u => Object.entries(S.stories || {}).filter(([, v]) => v && v.by === u && v.exp > now()).sort((a, b) => a[1].ts - b[1].ts);
const storyUnseen = u => activeStories(u).some(([id]) => !((S.storySeen || {})[id] || {})[ME]);
function openStoryAdd(){
  openSheet(`<h3>➕ Paylaş</h3>
    <button class="sheet-item" data-sa="cam">📷 Kamera (fotoğraf / video)</button>
    <label class="sheet-item">🖼️ Galeriden fotoğraf ya da video<input type="file" id="stImg" accept="image/*,video/*" hidden></label>
    <button class="sheet-item" data-sa="song">🎵 ${STORY_SONG ? 'Müzik: ' + esc(STORY_SONG.t) + ' (değiştir)' : 'Hikâyeye müzik ekle (isteğe bağlı)'}</button>
    <button class="sheet-item" data-sa="text">✍️ Yazı hikâyesi</button>
    <button class="sheet-item" data-sa="note">💭 Not & müzik paylaş</button>
    ${activeStories(ME).length ? '<button class="sheet-item" data-sa="view">👁️ Hikâyemi gör</button>' : ''}`, b => {
    $('#stImg', b).onchange = async e => {
      const f = e.target.files[0]; if (!f) return; closeSheet(); storyFromFile(f);
    };
    b.onclick = e => { const x = e.target.closest('[data-sa]'); if (!x) return; if (x.dataset.sa === 'song') { openStorySongPick(); return; } if (x.dataset.sa === 'cam') { closeSheet(); openCamera(c => openEditor(c, storyImage, { sendLabels:['Hikâyede paylaş'] }), { photo:true, onVideo:storyVideo }); } if (x.dataset.sa === 'text') openTextStory(); if (x.dataset.sa === 'note') openNoteSheet(); if (x.dataset.sa === 'view') { closeSheet(); openStoryViewer(ME); } };
  });
}
function openTextStory(){
  let bg = 0;
  openSheet(`<h3>✍️ Yazı Hikâyesi</h3><div class="story-compose" id="scBox" style="background:${STORY_BGS[0]}"><textarea id="scT" maxlength="200" placeholder="Bir şeyler yaz…"></textarea></div>
    <div class="story-bgs">${STORY_BGS.map((g, i) => `<button data-bg="${i}" style="background:${g}"></button>`).join('')}</div><button class="btn pink full" id="scS">Paylaş</button>`, b => {
    $('.story-bgs', b).onclick = e => { const x = e.target.closest('[data-bg]'); if (x) { bg = +x.dataset.bg; $('#scBox', b).style.background = STORY_BGS[bg]; } };
    $('#scS', b).onclick = () => { const t = $('#scT', b).value.trim(); if (!t) { toast('Bir şey yaz'); return; } closeSheet(); postStory({ kind:'text', text:t, bg:STORY_BGS[bg] }); };
  });
}
async function storyImage(f){ toast('📸 Hikâye yükleniyor…', 60000); try { const url = await cloudUpload(await shrinkImage(f)); postStory({ kind:'image', url }); } catch(err) { if (!err.cancelled) toast('Yüklenemedi: ' + err.message); } }
async function storyVideo(f){
  if (f.size > UP_LIMIT.video) { toast('🎬 Video en fazla 100 MB olabilir'); return; }
  const meta = await videoMeta(f); toast('🎬 Hikâye yükleniyor…', 120000);
  try { const url = await cloudUpload(f, 'video'); postStory({ kind:'video', url, dur:Math.round(meta.dur || 15) }); } catch(err) { if (!err.cancelled) toast('Yüklenemedi: ' + err.message); }
}
function storyFromFile(f){ if (/^video\//.test(f.type)) storyVideo(f); else openEditor(f, storyImage, { sendLabels:['Hikâyede paylaş'] }); }
function postStory(o){
  if (STORY_SONG && !o.song) { o = Object.assign({ song:STORY_SONG }, o); STORY_SONG = null; }
  lsSet('dh_b_story', '1'); R('stories').push(Object.assign({ by:ME, ts:TS, exp:now() + 864e5 }, o)).then(() => toast('✅ Hikâye paylaşıldı (24 saat)'));
  pushTo(PARTNER, { title:nameOf(ME), body:'📸 Yeni bir hikâye paylaştı', tag:'story', url:'./' });
}
let SV = null;
let STORY_SONG = null;
const SV_EQ = '<svg viewBox="0 0 14 12" width="13" height="11" aria-hidden="true"><g fill="currentColor"><rect x="0" y="4" width="2.4" height="8" rx="1"/><rect x="4" y="0" width="2.4" height="12" rx="1"/><rect x="8" y="3" width="2.4" height="9" rx="1"/><rect x="11.6" y="6" width="2.4" height="6" rx="1"/></g></svg>';
function agoStory(ts){ const m = Math.max(0, Math.floor((now() - ts) / 60000)); if (m < 1) return 'şimdi'; if (m < 60) return m + 'd'; const h = Math.floor(m / 60); if (h < 24) return h + 's'; return new Date(ts).toLocaleDateString('tr-TR', { day:'numeric', month:'long' }); }
const SV_AUDIO = new Audio(); SV_AUDIO.loop = true;
function storySongPlay(song){ try { if (!song || !song.p) { SV_AUDIO.pause(); SV_AUDIO.removeAttribute('src'); return; } if (SV_AUDIO.src !== song.p) SV_AUDIO.src = song.p; SV_AUDIO.currentTime = 0; SV_AUDIO.play().catch(() => {}); } catch(e) {} }
function openStorySongPick(){
  openSheet(`<h3>🎵 Hikâyeye müzik</h3><div class="row2"><input id="ssQ" placeholder="Şarkı ya da sanatçı ara" autocomplete="off"><button class="btn sec" id="ssGo">Ara</button></div><div id="ssR" class="stack" style="margin-top:8px"></div>${STORY_SONG ? '<button class="btn ghost full" id="ssX" style="margin-top:8px">Müziği kaldır</button>' : ''}`, b => {
    const go = async () => { const q = $('#ssQ', b).value.trim(); if (!q) return; const r = $('#ssR', b); r.innerHTML = '<p class="mut small">Aranıyor…</p>';
      try { const list = (await itunesSearch(q)).filter(x => x.previewUrl); r.innerHTML = list.slice(0, 8).map((x, i) => `<button class="pe-r" data-i="${i}"><img src="${esc(x.artworkUrl60 || '')}" alt=""><span><b>${esc(x.trackName)}</b><br><small class="mut">${esc(x.artistName || '')}</small></span></button>`).join('') || '<p class="mut small">Sonuç yok</p>';
        r.onclick = e => { const it = e.target.closest('[data-i]'); if (!it) return; const x = list[+it.dataset.i]; STORY_SONG = { t:x.trackName, a:x.artistName || '', p:x.previewUrl, art:x.artworkUrl100 || null }; toast('🎵 ' + x.trackName + ' seçildi — şimdi hikâyeni paylaş'); openStoryAdd(); };
      } catch(e) { r.innerHTML = `<p class="mut small">Arama yapılamadı: ${esc(e.message)}</p>`; } };
    $('#ssGo', b).onclick = go; $('#ssQ', b).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
    const x = $('#ssX', b); if (x) x.onclick = () => { STORY_SONG = null; openStoryAdd(); };
  });
}
function openStoryViewer(u){
  const list = activeStories(u); if (!list.length) return;
  let idx = Math.max(0, list.findIndex(([id]) => !((S.storySeen || {})[id] || {})[ME])); if (u === ME) idx = 0;
  const ov = $('#storyView'); ov.classList.remove('hidden');
  SV = { u, list, idx, t0:0, paused:false, raf:null };
  const show = () => {
    const [id, st] = SV.list[SV.idx]; SV.t0 = Date.now(); SV.elapsed = 0; SV.dur = st.kind === 'video' ? Math.min(60, Math.max(3, st.dur || 15)) * 1000 : 6000;
    if (u !== ME) R(`storySeen/${id}/${ME}`).set(TS);
    const seen = Object.keys((S.storySeen || {})[id] || {}).filter(x => x !== ME);
    ov.innerHTML = `<div class="sv-bars">${SV.list.map((_, i) => `<i><b style="width:${i < SV.idx ? 100 : 0}%"></b></i>`).join('')}</div>
      <div class="sv-head">${avatar(u, 'sm')}<div class="sv-who"><div><b>${u === ME ? 'Hikâyen' : esc(nameOf(u))}</b><small>${agoStory(st.ts)}</small></div>${st.song ? `<div class="sv-song">${SV_EQ}<span><b>${esc(st.song.a || '')}</b>${st.song.a ? ' · ' : ''}${esc(st.song.t || '')}</span></div>` : ''}</div><button class="sv-x" data-sv="x" aria-label="Kapat">✕</button></div>
      <div class="sv-body" style="${st.kind === 'text' ? 'background:' + st.bg : ''}">${st.kind === 'image' ? `<img src="${esc(st.url)}" alt="">` : st.kind === 'video' ? `<video src="${esc(st.url)}" autoplay playsinline></video>` : `<p>${esc(st.text)}</p>`}</div>
      <div class="sv-tap"><i data-sv="prev"></i><i data-sv="next"></i></div>
      <div class="sv-foot">${u === ME ? `<span>👁️ ${seen.length ? esc(nameOf(PARTNER)) + ' gördü' : 'Henüz görülmedi'}</span><button class="btn danger sm" data-sv="del">🗑️ Sil</button>` : `<div class="sv-rx">${['😂','😮','😍','😢','👏','🔥','🎉','💯'].map(x => `<button data-sv="rx" data-e="${x}">${x}</button>`).join('')}</div><input id="svIn" class="sv-in" placeholder="Mesaj gönder" autocomplete="off" enterkeyhint="send"><button data-sv="heart" class="sv-ic" aria-label="Beğen">${SL_ICO.heart}</button><button data-sv="send" class="sv-ic" aria-label="Gönder">${ICO.dm}</button>`}</div>`;
    const inp = $('#svIn'); if (inp) { inp.onfocus = () => { SV.paused = true; }; inp.onblur = () => { setTimeout(() => { if (!SV) return; SV.paused = false; SV.t0 = Date.now() - SV.elapsed; }, 150); }; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const sb = $('[data-sv="send"]', ov); if (sb) sb.click(); } }; }
    storySongPlay(st.song);
  };
  const tick = () => {
    if (!SV) return;
    if (!SV.paused) { SV.elapsed = Date.now() - SV.t0; const bar = $$('.sv-bars i b', ov)[SV.idx]; if (bar) bar.style.width = Math.min(100, SV.elapsed / (SV.dur / 100)) + '%'; if (SV.elapsed > SV.dur) { if (SV.idx < SV.list.length - 1) { SV.idx++; show(); } else { closeStoryViewer(); return; } } }
    SV.raf = requestAnimationFrame(tick);
  };
  ov.onclick = e => {
    if (SV && SV.held) { SV.held = false; return; }
    const a = e.target.closest('[data-sv]'); if (!a || !SV) return;
    const [id, st] = SV.list[SV.idx], k = a.dataset.sv;
    if (k === 'x') closeStoryViewer();
    if (k === 'prev') { if (SV.idx > 0) { SV.idx--; show(); } else SV.t0 = Date.now(); }
    if (k === 'next') { if (SV.idx < SV.list.length - 1) { SV.idx++; show(); } else closeStoryViewer(); }
    if (k === 'del') { R('stories/' + id).remove(); R('storySeen/' + id).remove(); closeStoryViewer(); toast('Hikâye silindi'); }
    const ref = { kind:st.kind, url:st.url || null, text:st.kind === 'text' ? st.text.slice(0, 60) : null };
    if (k === 'rx') { sendMsg({ type:'text', text:a.dataset.e, storyRef:ref }, { noReply:true }); toast(a.dataset.e + ' gönderildi'); a.classList.add('pop'); }
    if (k === 'heart') { sendMsg({ type:'text', text:'❤️', storyRef:ref }, { noReply:true }); toast('❤️ gönderildi'); }
    if (k === 'send') { const t = $('#svIn').value.trim(); if (!t) return; sendMsg({ type:'text', text:t, storyRef:ref }, { noReply:true }); $('#svIn').value = ''; toast('Yanıt gönderildi'); $('#svIn').blur(); }
  };
  // basılı tut: durdur · aşağı kaydır: kapat
  let hold = null;
  ov.onpointerdown = e => { if (!SV || e.target.closest('input,button')) return; hold = { x:e.clientX, y:e.clientY, t:Date.now() }; SV.paused = true; const v = $('video', ov); if (v) v.pause(); try { SV_AUDIO.pause(); } catch(e2) {} };
  ov.onpointerup = ov.onpointercancel = e => { if (!SV || !hold) return; const dy = e.clientY - hold.y, long = Date.now() - hold.t > 300; hold = null;
    if (dy > 90) { closeStoryViewer(); return; }
    if (long) SV.held = true; SV.paused = false; SV.t0 = Date.now() - SV.elapsed; const v = $('video', ov); if (v) v.play().catch(() => {}); try { if (SV_AUDIO.src) SV_AUDIO.play().catch(() => {}); } catch(e2) {} };
  show(); tick();
}
function closeStoryViewer(){ storySongPlay(null); if (SV) cancelAnimationFrame(SV.raf); SV = null; const ov = $('#storyView'); ov.classList.add('hidden'); ov.innerHTML = ''; renderNotes(); }
function storyRefHTML(m){
  const r = m.storyRef; if (!r) return '';
  return `<div class="story-ref">${r.url ? `<img src="${esc(r.url)}" alt="">` : `<span>${esc(r.text || '')}</span>`}<small>${m.sender === ME ? 'Hikâyesine yanıt verdin' : 'Hikâyene yanıt verdi'}</small></div>`;
}
function cleanupStories(){ Object.entries(S.stories || {}).forEach(([id, v]) => { if (v && v.by === ME && v.exp < now()) { R('stories/' + id).remove(); R('storySeen/' + id).remove(); } }); }

const TX_OPEN = {};
{ const _rcr = renderChatRow; renderChatRow = function(){ _rcr(); try { renderTabbar(); } catch(e){} }; }

/* =========================================================
   41. TAVLA (tam kurallı, canlı)
   A = Arda (beyaz, 24 → 1), B = Yağmur (kırmızı, 1 → 24)
   ========================================================= */
// TAVLA-START
const TV = (() => {
  const init = () => { const p = Array(26).fill(0); p[24] = 2; p[13] = 5; p[8] = 3; p[6] = 5; p[1] = -2; p[12] = -5; p[17] = -3; p[19] = -5; return { p, bar:{ A:0, B:0 }, off:{ A:0, B:0 } }; };
  const sgn = s => s === 'A' ? 1 : -1;
  const own = (st, s, i) => st.p[i] * sgn(s) > 0;
  function allHome(st, s){ if (st.bar[s]) return false; for (let i = 1; i <= 24; i++) if (own(st, s, i) && (s === 'A' ? i > 6 : i < 19)) return false; return true; }
  function movesForDie(st, s, d){
    const out = [], g = sgn(s);
    if (st.bar[s]) { const to = s === 'A' ? 25 - d : d; if (st.p[to] * g >= -1) out.push({ from:'bar', to, d }); return out; }
    const home = allHome(st, s);
    for (let i = 1; i <= 24; i++) {
      if (!own(st, s, i)) continue;
      const to = s === 'A' ? i - d : i + d;
      if (to >= 1 && to <= 24) { if (st.p[to] * g >= -1) out.push({ from:i, to, d }); }
      else if (home) {
        if (s === 'A' ? to === 0 : to === 25) out.push({ from:i, to:'off', d });
        else { let further = false; if (s === 'A') { for (let k = i + 1; k <= 6; k++) if (own(st, s, k)) further = true; } else { for (let k = 19; k < i; k++) if (own(st, s, k)) further = true; } if (!further) out.push({ from:i, to:'off', d }); }
      }
    }
    return out;
  }
  function apply(st, s, m){
    const n = { p:st.p.slice(), bar:Object.assign({}, st.bar), off:Object.assign({}, st.off) }, g = sgn(s), o = s === 'A' ? 'B' : 'A';
    if (m.from === 'bar') n.bar[s]--; else n.p[m.from] -= g;
    if (m.to === 'off') n.off[s]++;
    else { if (n.p[m.to] * g === -1) { n.p[m.to] = 0; n.bar[o]++; } n.p[m.to] += g; }
    return n;
  }
  function maxSeq(st, s, dice){
    if (!dice.length) return 0;
    let best = 0; const tried = new Set();
    for (let k = 0; k < dice.length; k++) {
      const d = dice[k]; if (tried.has(d)) continue; tried.add(d);
      for (const m of movesForDie(st, s, d)) { best = Math.max(best, 1 + maxSeq(apply(st, s, m), s, dice.slice(0, k).concat(dice.slice(k + 1)))); if (best === dice.length) return best; }
    }
    return best;
  }
  function legal(st, s, dice){
    const total = maxSeq(st, s, dice); if (!total) return [];
    let res = []; const tried = new Set();
    for (let k = 0; k < dice.length; k++) {
      const d = dice[k]; if (tried.has(d)) continue; tried.add(d);
      for (const m of movesForDie(st, s, d)) if (1 + maxSeq(apply(st, s, m), s, dice.slice(0, k).concat(dice.slice(k + 1))) === total) res.push(m);
    }
    if (total === 1 && dice.length === 2 && dice[0] !== dice[1]) { const hi = Math.max(dice[0], dice[1]); if (res.some(m => m.d === hi)) res = res.filter(m => m.d === hi); }
    return res;
  }
  return { init, legal, apply, allHome, sgn, movesForDie };
})();
// TAVLA-END
const tvSide = u => u === 'arda' ? 'A' : 'B';
const tvNorm = st => ({ p:toArr(st.p).length === 26 ? toArr(st.p).map(x => +x || 0) : Array.from({ length:26 }, (_, i) => +(st.p || {})[i] || 0), bar:Object.assign({ A:0, B:0 }, st.bar), off:Object.assign({ A:0, B:0 }, st.off) });
const DIE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
function openTavla(){
  openPage('🎲 Tavla', (body, onClean) => {
    const ref = R('games/tavla'); let d = null, sel = null;
    const blank = first => ({ st:TV.init(), turn:first, first, dice:[], rolled:[], winner:null, ts:Date.now() });
    const draw = () => {
      const st = tvNorm(d.st), me = tvSide(ME), dice = toArr(d.dice), my = d.turn === ME && !d.winner;
      const legal = my && dice.length ? TV.legal(st, me, dice) : [];
      const targets = sel !== null ? legal.filter(m => m.from === sel) : [];
      const sc = d.score || {};
      const pill = d.winner ? `<div class="status-pill end">🏆 Kazanan: ${esc(nameOf(d.winner))}${d.mars ? ' · MARS! (2 puan)' : ''}</div>`
        : my ? `<div class="status-pill mine">${dice.length ? (legal.length ? 'Taşını seç ve oyna' : 'Oynanacak hamle yok') : '🎲 Sıra sende — zar at'}</div>`
        : `<div class="status-pill">Sıra ${esc(nameOf(d.turn))}'da${d.noMove && d.noMove.by !== ME && d.noMove.by === PARTNER ? '' : ''}</div>`;
      const checker = (n, s, max = 5) => { const k = Math.abs(n); let h = ''; for (let i = 0; i < Math.min(k, max); i++) h += `<i class="tc ${s}"></i>`; if (k > max) h += `<em>${k}</em>`; return h; };
      const pt = (i, top) => {
        const v = st.p[i], s = v > 0 ? 'A' : v < 0 ? 'B' : '';
        const isTgt = targets.some(m => m.to === i), canSel = legal.some(m => m.from === i);
        return `<div class="tp ${top ? 'top' : 'bot'} ${(i % 2) ? 'o' : 'e'} ${sel === i ? 'sel' : ''} ${isTgt ? 'tgt' : ''} ${canSel ? 'can' : ''}" data-pt="${i}"><div class="stack">${checker(v, s)}</div><span class="pn">${i}</span></div>`;
      };
      const row = (arr, top) => arr.map((i, k) => (k === 6 ? `<div class="tbar ${sel === 'bar' ? 'sel' : ''}" data-pt="bar">${top ? checker(st.bar.B, 'B', 4) : checker(st.bar.A, 'A', 4)}</div>` : '') + pt(i, top)).join('');
      const offT = targets.find(m => m.to === 'off');
      body.innerHTML = `<div class="scores"><div class="score ${d.turn === 'arda' && !d.winner ? 'turn' : ''}"><i class="tc A"></i><span>Arda</span><b>${sc.arda || 0}</b></div><div class="score ${d.turn === 'yagmur' && !d.winner ? 'turn' : ''}"><i class="tc B"></i><span>Yağmur</span><b>${sc.yagmur || 0}</b></div></div>
        ${pill}
        <div class="tboard"><div class="trow">${row([13,14,15,16,17,18,19,20,21,22,23,24], true)}</div><div class="tmid">${dice.length || toArr(d.rolled).length ? `<span class="tdice">${toArr(d.rolled).map(x => DIE[x]).join(' ')}</span><small>${dice.length ? 'kalan: ' + dice.join(' · ') : ''}</small>` : '<small>zar bekleniyor</small>'}</div><div class="trow">${row([12,11,10,9,8,7,6,5,4,3,2,1], false)}</div></div>
        <div class="toff"><span>☀️ Toplanan: ${st.off.A}/15</span><span>🌙 Toplanan: ${st.off.B}/15</span></div>
        <div class="row2" style="margin-top:12px">${my && !dice.length ? '<button class="btn pink" id="tvRoll">🎲 Zar At</button>' : offT ? '<button class="btn pink" id="tvOff">⬇️ Taşı Topla</button>' : '<button class="btn sec" disabled>' + (my ? 'Hamleni yap' : 'Bekle…') + '</button>'}<button class="btn sec" id="tvNew">♻️ Yeni Oyun</button></div>
        <p class="mut small center" style="margin-top:10px">${me === 'A' ? '☀️ Beyazsın: taşların 24 → 1 yönünde ilerler, evin 1–6.' : '🌙 Kırmızısın: taşların 1 → 24 yönünde ilerler, evin 19–24.'} Çift atınca 4 hamle.</p>`;
      const roll = $('#tvRoll', body);
      if (roll) roll.onclick = () => ref.transaction(cur => {
        if (!cur || cur.turn !== ME || cur.winner || toArr(cur.dice).length) return;
        const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
        cur.rolled = [a, b]; cur.dice = a === b ? [a, a, a, a] : [a, b];
        if (!TV.legal(tvNorm(cur.st), tvSide(ME), cur.dice).length) { cur.noMove = { by:ME, ts:Date.now() }; cur.dice = []; cur.turn = PARTNER; }
        return cur;
      }).then(r => { vibrate(30); const v = r.snapshot && r.snapshot.val(); if (v && v.noMove && v.noMove.by === ME && v.turn === PARTNER) toast('Oynanacak hamle yok, sıra geçti'); });
      const off = $('#tvOff', body); if (off) off.onclick = () => doMove(offT);
      armConfirm($('#tvNew', body), () => { const b2 = blank(d.first === 'arda' ? 'yagmur' : 'arda'); b2.score = d.score || {}; ref.set(b2); });
      $('.tboard', body).onclick = e => {
        const c = e.target.closest('[data-pt]'); if (!c || !my || !dice.length) return;
        const v = c.dataset.pt === 'bar' ? 'bar' : +c.dataset.pt;
        const t = targets.find(m => m.to === v); if (t) { doMove(t); return; }
        sel = legal.some(m => m.from === v) && sel !== v ? v : null; draw();
      };
    };
    const doMove = m => {
      sel = null;
      ref.transaction(cur => {
        if (!cur || cur.turn !== ME || cur.winner) return;
        const st = tvNorm(cur.st), s = tvSide(ME), dice = toArr(cur.dice);
        const ok = TV.legal(st, s, dice).find(x => x.from === m.from && x.to === m.to && x.d === m.d); if (!ok) return;
        const ns = TV.apply(st, s, ok); dice.splice(dice.indexOf(ok.d), 1);
        cur.st = ns; cur.dice = dice; cur.last = { from:ok.from, to:ok.to }; cur.noMove = null;
        if (ns.off[s] === 15) { cur.winner = ME; cur.mars = ns.off[s === 'A' ? 'B' : 'A'] === 0; cur.score = cur.score || {}; cur.score[ME] = (cur.score[ME] || 0) + (cur.mars ? 2 : 1); cur.dice = []; }
        else if (!dice.length || !TV.legal(ns, s, dice).length) { cur.dice = []; cur.turn = PARTNER; }
        return cur;
      }).then(r => { vibrate(12); const v = r.snapshot && r.snapshot.val(); if (v && v.winner === ME) confetti(['🎲','🏆','✨'], 26); });
    };
    const cb = ref.on('value', s2 => { d = s2.val(); if (!d || !d.st) { ref.set(blank('arda')); return; } draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   42. İSİM-ŞEHİR-HAYVAN
   ========================================================= */
const ISIM_CATS = ['İsim','Şehir','Hayvan','Bitki','Eşya','Ülke','Ünlü'];
const ISIM_LETTERS = 'ABCÇDEFGHIİKLMNOÖPRSŞTUÜVYZ';
const trUp = s => String(s || '').toLocaleUpperCase('tr-TR');
function openIsim(){
  openPage('✍️ İsim-Şehir-Hayvan', (body, onClean) => {
    const ref = R('games/isim'); let d = null, saveT = null, endT = null;
    const ROUND_MS = 150000;
    const draw = () => {
      const sc = (d && d.scores) || {};
      const head = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${nameOf(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>`;
      if (!d || !d.letter || d.state === 'done' || !d.state) {
        const last = d && d.lastRound ? `<div class="card"><div class="card-h">Son tur: ${esc(d.letter || '')} <small>${['arda','yagmur'].map(u => nameOf(u) + ' +' + ((d.lastRound || {})[u] || 0)).join(' · ')}</small></div>${reviewTable(true)}</div>` : '';
        body.innerHTML = head + `<div class="dq-card"><p>Rastgele bir harf gelir; ${ISIM_CATS.length} kategoriyi o harfle doldurun. İlk "Bitti!" diyen turu bitirir!</p></div><button class="btn pink full" id="isNew">🎲 Yeni Tur Başlat</button>` + last;
        $('#isNew', body).onclick = () => { const L = ISIM_LETTERS[Math.floor(Math.random() * ISIM_LETTERS.length)]; ref.update({ letter:L, state:'play', round:((d && d.round) || 0) + 1, start:now(), answers:null, stop:null, reject:null, lastRound:null }); };
        return;
      }
      if (d.state === 'play') {
        const mine = ((d.answers || {})[ME]) || {}, left = Math.max(0, ROUND_MS - (now() - d.start));
        const keep = {}; $$('.is-in', body).forEach(i => keep[i.dataset.c] = i.value);
        if (!$('.is-form', body)) {
          body.innerHTML = head + `<div class="letter-big">${esc(d.letter)}</div><div class="status-pill mine" id="isT">⏱️ ${fmtDur(left / 1000)}</div>
            <div class="is-form">${ISIM_CATS.map(c => `<label><span>${c}</span><input class="is-in" data-c="${c}" value="${esc(mine[c] || '')}" autocomplete="off" autocapitalize="words"></label>`).join('')}</div>
            <button class="btn pink full" id="isStop" style="margin-top:12px">✋ Bitti!</button><p class="mut small center" id="isP" style="margin-top:8px"></p>`;
          $('.is-form', body).oninput = e => { const i = e.target.closest('.is-in'); if (!i) return; clearTimeout(saveT); saveT = setTimeout(() => ref.child(`answers/${ME}/${i.dataset.c}`).set(i.value.trim()), 350); };
          $('#isStop', body).onclick = () => { flush(); ref.transaction(c2 => { if (!c2 || c2.state !== 'play') return; c2.state = 'review'; c2.stop = { by:ME, ts:Date.now() }; return c2; }); };
        } else Object.keys(keep).forEach(c => { const i = $(`.is-in[data-c="${c}"]`, body); if (i && document.activeElement !== i && !i.value && mine[c]) i.value = mine[c]; });
        const pf = Object.values((d.answers || {})[PARTNER] || {}).filter(Boolean).length;
        $('#isP', body).textContent = `${nameOf(PARTNER)} ${pf}/${ISIM_CATS.length} kategori doldurdu`;
        return;
      }
      if (d.state === 'review') {
        body.innerHTML = head + `<div class="status-pill">${d.stop && d.stop.by ? esc(nameOf(d.stop.by)) + ' "Bitti!" dedi' : '⏱️ Süre doldu'} · Harf: <b>${esc(d.letter)}</b></div>
          <p class="mut small center">Hatalı bulduğun cevabına dokun (❌). Sonra puanları hesaplayın.</p>${reviewTable(false)}<button class="btn pink full" id="isCalc" style="margin-top:12px">🧮 Puanları Hesapla</button>`;
        $('.is-table', body).onclick = e => { const c = e.target.closest('[data-rej]'); if (!c) return; const k = c.dataset.rej, cur = ((d.reject || {})[PARTNER] || {})[k]; ref.child(`reject/${PARTNER}/${k}`).set(cur ? null : true); };
        $('#isCalc', body).onclick = () => ref.transaction(c2 => {
          if (!c2 || c2.state !== 'review') return;
          const pts = { arda:0, yagmur:0 }, A = c2.answers || {}, J = c2.reject || {};
          const ok = (u, c) => { const v = ((A[u] || {})[c] || '').trim(); return v && trUp(v)[0] === c2.letter && !((J[u] || {})[c]) ? norm(v) : null; };
          ISIM_CATS.forEach(c => { const a = ok('arda', c), y = ok('yagmur', c); if (a && y) { const p2 = a === y ? 5 : 10; pts.arda += p2; pts.yagmur += p2; } else if (a) pts.arda += 15; else if (y) pts.yagmur += 15; });
          c2.scores = c2.scores || {}; ['arda','yagmur'].forEach(u => c2.scores[u] = (c2.scores[u] || 0) + pts[u]);
          c2.lastRound = pts; c2.state = 'done'; return c2;
        }).then(r => { const v = r.committed && r.snapshot.val(); const lr = v && v.lastRound; if (lr && lr.arda !== lr.yagmur) addWin('isim', lr.arda > lr.yagmur ? 'arda' : 'yagmur'); });
      }
    };
    const reviewTable = done => {
      const A = d.answers || {}, J = d.reject || {};
      return `<div class="is-table"><div class="is-h"><span></span><b>☀️ Arda</b><b>🌙 Yağmur</b></div>${ISIM_CATS.map(c => `<div class="is-r"><span>${c}</span>${['arda','yagmur'].map(u => { const v = ((A[u] || {})[c] || '').trim(), bad = !v || trUp(v)[0] !== d.letter || ((J[u] || {})[c]); return `<em class="${bad ? 'bad' : 'ok'}" ${!done && u === PARTNER && v ? `data-rej="${c}"` : ''}>${v ? esc(v) : '—'}${(J[u] || {})[c] ? ' ❌' : ''}</em>`; }).join('')}</div>`).join('')}</div>`;
    };
    const flush = () => { clearTimeout(saveT); $$('.is-in', body).forEach(i => ref.child(`answers/${ME}/${i.dataset.c}`).set(i.value.trim())); };
    const cb = ref.on('value', s => { const prev = d && d.state; d = s.val(); if (prev === 'play' && d && d.state !== 'play') flush(); if (!d || d.state !== 'play') { const f = $('.is-form', body); if (f) f.remove(); } draw(); });
    const iv = setInterval(() => {
      if (!d || d.state !== 'play') return;
      const left = ROUND_MS - (now() - d.start), t = $('#isT', body); if (t) t.textContent = '⏱️ ' + fmtDur(Math.max(0, left) / 1000);
      if (left <= 0) { flush(); ref.transaction(c2 => { if (!c2 || c2.state !== 'play') return; c2.state = 'review'; c2.stop = null; return c2; }); }
    }, 500);
    onClean(() => { flush(); ref.off('value', cb); clearInterval(iv); clearTimeout(endT); });
  });
}

/* =========================================================
   43. KELİMECE (günlük Türkçe Wordle)
   ========================================================= */
const KELIME = ['kalem','kitap','deniz','bulut','çiçek','güneş','sevgi','balık','bahar','bıçak','çanta','çorba','dünya','düğün','elmas','fener','fidan','hamam','ırmak','inanç','kadın','kapak','kavun','keman','kiraz','köprü','kuzey','lamba','limon','masal','meyve','mısır','nehir','orman','pamuk','pasta','perde','radyo','roman','saray','sabah','sahil','salon','şeker','şehir','şarkı','taksi','tatlı','tavla','tavuk','tuzlu','vapur','yazar','yemek','zaman','bebek','bilgi','burun','cadde','ceket','çadır','çamur','çatal','dalga','dolap','duvar','ekmek','fırın','gölge','havuç','horoz','kanat','karga','kavga','kemik','kılıç','kömür','kulak','lokum','makas','manav','mutlu','nisan','palto','pilav','saksı','sarma','sepet','sokak','şapka','tabak','tarla','tepsi','terzi','turşu','valiz','yatak','yayla','yelek','yüzük','zarif','akşam','altın','armut','aslan','avize','bakır','bavul','beyaz','böcek','cevap','çorap','demir','ekran','fikir','gitar','gümüş','hasta','hırka','insan','kahve','kalın','kaşık','kayık','konuk','kutup','liman','melek','metal','minik','motor','müzik','nefes','ninni','pazar','pembe','sabun','sakız','salça','sıcak','siyah','soğan','şimdi','tahta','tavan','temiz','tilki','uzman','vatan','yalan','yanak','yeşil','yolcu','yumak','zebra','öpücü','sarıl','kalbe','umutl'].filter(w => w.length === 5 && !['öpücü','kalbe','umutl'].includes(w));
const TRKB = [['e','r','t','y','u','ı','o','p','ğ','ü'],['a','s','d','f','g','h','j','k','l','ş','i'],['⏎','z','c','v','b','n','m','ö','ç','⌫']];
function kelimeWord(ds){ const [y, m, dd] = ds.split('-').map(Number); const n = Math.round(Date.UTC(y, m - 1, dd) / 864e5); return KELIME[((n * 13) % KELIME.length + KELIME.length) % KELIME.length]; }
function kelimeScore(guess, word){
  const res = Array(5).fill('x'), cnt = {};
  [...word].forEach((ch, i) => { if (guess[i] === ch) res[i] = 'g'; else cnt[ch] = (cnt[ch] || 0) + 1; });
  [...guess].forEach((ch, i) => { if (res[i] !== 'g' && cnt[ch]) { res[i] = 'y'; cnt[ch]--; } });
  return res;
}
function openKelime(){
  openPage('🟩 Kelimece', (body, onClean) => {
    const T = ymd(new Date(now())), word = kelimeWord(T), ref = R('games/kelime/' + T); let d = {}, cur = '';
    const draw = () => {
      const mine = toArr((d || {})[ME]), his = toArr((d || {})[PARTNER]);
      const done = g => g.length >= 6 || g[g.length - 1] === word, iDone = done(mine), hDone = done(his);
      const row = (g, show) => { const sc = g ? kelimeScore(g, word) : []; return `<div class="kw-row">${[0,1,2,3,4].map(i => `<i class="${g ? sc[i] : ''}">${show && g ? trUp(g[i]) : ''}</i>`).join('')}</div>`; };
      let grid = ''; for (let i = 0; i < 6; i++) grid += i < mine.length ? row(mine[i], true) : i === mine.length && !iDone ? `<div class="kw-row cur">${[0,1,2,3,4].map(k => `<i>${trUp(cur[k] || '')}</i>`).join('')}</div>` : row(null);
      const used = {}; mine.forEach(g => kelimeScore(g, word).forEach((r, i) => { const ch = g[i], pr = { g:3, y:2, x:1 }[r]; if (!used[ch] || used[ch] < pr) used[ch] = pr; }));
      const hisGrid = his.map(g => `<div class="kw-row mini">${kelimeScore(g, word).map((r, i) => `<i class="${r}">${iDone ? trUp(g[i]) : ''}</i>`).join('')}</div>`).join('');
      body.innerHTML = `<div class="status-pill ${iDone ? 'end' : 'mine'}">${iDone ? (mine[mine.length - 1] === word ? `🎉 ${mine.length}/6'da bildin! Kelime: ${trUp(word)}` : `😢 Bilemedin · Kelime: ${trUp(word)}`) : 'Bugünün 5 harfli kelimesini bul'}</div>
        <div class="kw-grid">${grid}</div>
        ${iDone ? '' : `<div class="kb">${TRKB.map(r => `<div>${r.map(k => `<button data-k="${k}" class="${{ 3:'g', 2:'y', 1:'x' }[used[k]] || ''} ${k.length > 1 || k === '⏎' || k === '⌫' ? 'wide' : ''}">${k === '⏎' || k === '⌫' ? k : trUp(k)}</button>`).join('')}</div>`).join('')}</div>`}
        <div class="card" style="margin-top:12px"><div class="card-h">${avatar(PARTNER, 'xs')} ${esc(nameOf(PARTNER))} <small>${hDone ? (his[his.length - 1] === word ? his.length + '/6 ✅' : 'X/6') : his.length + ' deneme'}</small></div><div class="kw-his">${hisGrid || '<span class="mut small">Henüz denemedi</span>'}</div>${!iDone && his.length ? '<p class="mut small">Harfler sen bitirince görünür.</p>' : ''}</div>
        <p class="mut small center">🟩 doğru yer · 🟨 kelimede var · ⬛ yok. Her gün yeni kelime, ikinize aynı.</p>`;
      const kb = $('.kb', body);
      if (kb) kb.onclick = e => {
        const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; vibrate(5);
        if (k === '⌫') cur = cur.slice(0, -1);
        else if (k === '⏎') { if (cur.length !== 5) { toast('5 harf gerekli'); return; } const g = cur; cur = ''; ref.child(ME).set(mine.concat([g])); if (g === word) confetti(['🟩','🎉','✨'], 24); return; }
        else if (cur.length < 5) cur += k;
        draw();
      };
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   44. ADAM ASMACA (kalpli), HAFIZA, TAŞ-KAĞIT-MAKAS
   ========================================================= */
function openHang(){
  openPage('💔 Adam Asmaca', (body, onClean) => {
    const ref = R('games/hang'); let d = null;
    const MAXW = 7, LET = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
    const draw = () => {
      const sc = (d && d.score) || {};
      const head = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${nameOf(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>`;
      if (!d || !d.word || d.state === 'over') {
        const res = d && d.state === 'over' ? `<div class="status-pill end">${d.won ? `🎉 ${esc(nameOf(d.guesser))} bildi!` : `💔 Bilemedi`} · Kelime: ${esc(d.word)}</div>` : '';
        body.innerHTML = head + res + `<div class="dq-card"><p>Sen gizli bir kelime yaz, ${esc(nameOf(PARTNER))} harf harf tahmin etsin. Her yanlışta bir kalp kırılır 💔</p></div>
          <div class="stack"><input id="hgW" maxlength="20" placeholder="Gizli kelime (yalnızca harf)" autocomplete="off"><input id="hgH" maxlength="40" placeholder="İpucu (isteğe bağlı)"><button class="btn pink full" id="hgGo">Başlat</button></div>`;
        $('#hgGo', body).onclick = () => { const w = trUp($('#hgW', body).value.trim()).replace(/\s+/g, ' '); if (!/^[A-ZÇĞİÖŞÜ ]{2,20}$/.test(w)) { toast('Yalnızca harf kullan'); return; } ref.update({ setter:ME, guesser:PARTNER, word:w, hint:$('#hgH', body).value.trim(), guessed:'', state:'play', won:null }); };
        return;
      }
      const g = d.guessed || '', wrong = [...g].filter(c => !d.word.includes(c)).length;
      const shown = [...d.word].map(c => c === ' ' ? '<i class="sp"></i>' : `<i>${g.includes(c) || d.guesser !== ME ? c : ''}</i>`).join('');
      const hearts = Array.from({ length:MAXW }, (_, i) => i < MAXW - wrong ? '❤️' : '💔').join('');
      const myTurn = d.guesser === ME;
      body.innerHTML = head + `<div class="hg-hearts">${hearts}</div><div class="hg-word ${myTurn ? '' : 'setter'}">${shown}</div>${d.hint ? `<p class="center mut">💡 ${esc(d.hint)}</p>` : ''}
        ${myTurn ? `<div class="hg-kb">${[...LET].map(c => `<button data-l="${c}" ${g.includes(c) ? 'disabled' : ''} class="${g.includes(c) ? (d.word.includes(c) ? 'g' : 'x') : ''}">${c}</button>`).join('')}</div>` : `<div class="status-pill">${esc(nameOf(PARTNER))} tahmin ediyor… (${wrong}/${MAXW} yanlış)</div><p class="mut small center">Kelimen: ${esc(d.word)}</p>`}`;
      const kb = $('.hg-kb', body);
      if (kb) kb.onclick = e => { const b = e.target.closest('[data-l]'); if (!b || b.disabled) return; ref.transaction(c2 => {
        if (!c2 || c2.state !== 'play' || c2.guesser !== ME || (c2.guessed || '').includes(b.dataset.l)) return;
        c2.guessed = (c2.guessed || '') + b.dataset.l;
        const wr = [...c2.guessed].filter(c => !c2.word.includes(c)).length, all = [...c2.word].every(c => c === ' ' || c2.guessed.includes(c));
        if (all || wr >= MAXW) { c2.state = 'over'; c2.won = all; c2.score = c2.score || {}; const w = all ? c2.guesser : c2.setter; c2.score[w] = (c2.score[w] || 0) + 1; }
        return c2; }).then(r => { const v = r.snapshot && r.snapshot.val(); vibrate(v && v.word.includes(b.dataset.l) ? 15 : 60); if (v && v.state === 'over' && v.won) confetti(['❤️','🎉'], 20); }); };
    };
    const cb = ref.on('value', s => { d = s.val(); draw(); });
    onClean(() => ref.off('value', cb));
  });
}
const MEM_EMO = ['💖','🌹','🍓','🧸','🌙','☀️','🎀','🍫','🐱','🌈','🎵','💍'];
function openMemory(){
  openPage('🃏 Hafıza Kartları', (body, onClean) => {
    const ref = R('games/mem'); let d = null, closeT = null;
    const blank = first => { const pick8 = MEM_EMO.slice().sort(() => Math.random() - .5).slice(0, 8); return { cards:pick8.concat(pick8).sort(() => Math.random() - .5), open:[], matched:{}, turn:first, first, score:{ arda:0, yagmur:0 }, ts:Date.now() }; };
    const draw = () => {
      const cards = toArr(d.cards), open = toArr(d.open), mt = d.matched || {}, sc = d.score || {}, done = Object.keys(mt).length === cards.length;
      const pill = done ? `<div class="status-pill end">🏆 ${sc.arda === sc.yagmur ? 'Berabere!' : 'Kazanan: ' + nameOf(sc.arda > sc.yagmur ? 'arda' : 'yagmur')}</div>` : d.turn === ME ? '<div class="status-pill mine">Sıra sende — iki kart aç</div>' : `<div class="status-pill">Sıra ${esc(nameOf(d.turn))}'da</div>`;
      body.innerHTML = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score ${d.turn === u && !done ? 'turn' : ''}">${avatar(u, 'sm')}<span>${nameOf(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>${pill}
        <div class="mem-grid">${cards.map((c, i) => { const up = open.includes(i) || mt[i]; return `<button class="mem ${up ? 'up' : ''} ${mt[i] ? 'by-' + mt[i] : ''}" data-i="${i}"><span>${up ? c : ''}</span></button>`; }).join('')}</div>
        <button class="btn sec full" id="mmNew" style="margin-top:12px">♻️ Yeni Oyun</button>`;
      $('.mem-grid', body).onclick = e => {
        const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i;
        if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
        ref.transaction(c2 => {
          if (!c2 || c2.turn !== ME) return;
          const op = toArr(c2.open), m2 = c2.matched || {};
          if (op.length >= 2 || op.includes(i) || m2[i]) return;
          op.push(i); c2.open = op;
          if (op.length === 2) {
            const cs = toArr(c2.cards);
            if (cs[op[0]] === cs[op[1]]) { m2[op[0]] = ME; m2[op[1]] = ME; c2.matched = m2; c2.open = []; c2.score = c2.score || {}; c2.score[ME] = (c2.score[ME] || 0) + 1; }
            else c2.closeAt = Date.now() + 1100;
          }
          return c2;
        }).then(() => vibrate(10));
      };
      armConfirm($('#mmNew', body), () => { const b2 = blank(d.first === 'arda' ? 'yagmur' : 'arda'); ref.set(b2); });
      clearTimeout(closeT);
      if (open.length === 2) closeT = setTimeout(() => ref.transaction(c2 => { if (!c2 || toArr(c2.open).length !== 2) return; c2.open = []; c2.turn = c2.turn === 'arda' ? 'yagmur' : 'arda'; return c2; }), d.turn === ME ? 1100 : 2600);
    };
    const cb = ref.on('value', s => { d = s.val(); if (!d || !d.cards) { ref.set(blank('arda')); return; } draw(); });
    onClean(() => { ref.off('value', cb); clearTimeout(closeT); });
  });
}
const TKM = { tas:['🪨','Taş'], kagit:['📄','Kâğıt'], makas:['✂️','Makas'] };
const tkmWin = (a, b) => a === b ? 0 : ((a === 'tas' && b === 'makas') || (a === 'kagit' && b === 'tas') || (a === 'makas' && b === 'kagit')) ? 1 : -1;
function openTKM(){
  openPage('✊ Taş-Kâğıt-Makas', (body, onClean) => {
    const ref = R('games/tkm'); let d = null;
    const draw = () => {
      const pk = (d && d.picks) || {}, sc = (d && d.score) || {}, both = pk.arda && pk.yagmur;
      let res = '';
      if (both) { const r = tkmWin(pk.arda, pk.yagmur); res = `<div class="tkm-rev"><div>${TKM[pk.arda][0]}<small>Arda</small></div><b>VS</b><div>${TKM[pk.yagmur][0]}<small>Yağmur</small></div></div><div class="status-pill end">${r === 0 ? '🤝 Berabere' : '🏆 ' + nameOf(r > 0 ? 'arda' : 'yagmur') + ' kazandı'}</div><button class="btn pink full" id="tkNext">Tekrar</button>`; }
      else res = `<div class="status-pill ${pk[ME] ? '' : 'mine'}">${pk[ME] ? `Seçtin: ${TKM[pk[ME]][0]} · ${esc(nameOf(PARTNER))} bekleniyor…` : `Seçimini yap${pk[PARTNER] ? ` (${esc(nameOf(PARTNER))} seçti!)` : ''}`}</div>
        <div class="tkm-picks">${Object.entries(TKM).map(([k, [e, n]]) => `<button data-p="${k}" class="${pk[ME] === k ? 'on' : ''}" ${pk[ME] ? 'disabled' : ''}><span>${e}</span>${n}</button>`).join('')}</div>`;
      body.innerHTML = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${nameOf(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>${res}`;
      const pp = $('.tkm-picks', body);
      if (pp) pp.onclick = e => { const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; ref.transaction(c2 => {
        c2 = c2 || {}; c2.picks = c2.picks || {}; if (c2.picks[ME]) return; c2.picks[ME] = b.dataset.p;
        if (c2.picks.arda && c2.picks.yagmur && !c2.counted) { const r = tkmWin(c2.picks.arda, c2.picks.yagmur); c2.score = c2.score || {}; if (r) { const w = r > 0 ? 'arda' : 'yagmur'; c2.score[w] = (c2.score[w] || 0) + 1; } c2.counted = true; }
        return c2; }).then(() => vibrate(15)); };
      const nx = $('#tkNext', body); if (nx) nx.onclick = () => ref.update({ picks:null, counted:null });
    };
    const cb = ref.on('value', s => { d = s.val(); draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   45. HANGİMİZ DAHA…? & BU MU O MU?
   ========================================================= */
const HANGIMIZ = ['Hangimiz daha kıskanç?','Hangimiz daha romantik?','Hangimiz önce "seni seviyorum" dedi?','Hangimiz daha çok uyur?','Hangimiz daha komik?','Hangimiz daha inatçı?','Hangimiz daha iyi yemek yapar?','Hangimiz kavgada önce barışır?','Hangimiz daha çok mesaj atar?','Hangimiz daha dağınık?','Hangimiz daha geç kalır?','Hangimiz daha çok özler?','Hangimiz daha iyi dans eder?','Hangimiz daha çabuk ağlar?','Hangimiz daha meraklı?','Hangimiz daha çok para harcar?','Hangimiz sürpriz yapmakta daha iyi?','Hangimiz daha iyi şarkı söyler?','Hangimiz daha çok fotoğraf çeker?','Hangimiz daha sabırlı?','Hangimiz daha unutkan?','Hangimiz daha çok sarılmak ister?','Hangimiz korku filminde daha çok korkar?','Hangimiz daha iyi araba kullanır?','Hangimiz daha çok emoji kullanır?','Hangimiz daha düzenli?','Hangimiz daha çok tatlı yer?','Hangimiz daha iyi dinler?','Hangimiz daha erken kalkar?','Hangimiz daha çok "tamam" der ama tamam değildir?','Hangimiz daha iyi hediye seçer?','Hangimiz daha çok kahkaha atar?','Hangimiz daha çok plan yapar?','Hangimiz ilk adımı attı?','Hangimiz daha iyi öpüşür? 😏'];
const BUMU = [['Deniz','Dağ'],['Kahve','Çay'],['Kedi','Köpek'],['Film gecesi','Dışarıda yemek'],['Yaz','Kış'],['Sabah','Gece'],['Pizza','Burger'],['Romantik komedi','Korku filmi'],['Sahil kasabası','Büyük şehir'],['Mektup','Sesli mesaj'],['Sürpriz','Planlı'],['Tatlı','Tuzlu'],['Bisiklet','Yürüyüş'],['Kamp','Otel'],['Çikolata','Dondurma'],['Spotify','YouTube'],['Sarılmak','Öpmek'],['Yağmurlu gün','Güneşli gün'],['Kitap','Dizi'],['Erken yatmak','Geç yatmak'],['Konser','Sinema'],['Karaoke','Dans'],['Kahvaltı','Akşam yemeği'],['Yurt dışı','Kapadokya'],['Doğum günü partisi','Baş başa akşam'],['Uzun mesaj','Kısa ama sık mesaj'],['Fotoğraf','Video'],['Ev yemeği','Sokak lezzeti'],['Balkon sohbeti','Gece yürüyüşü'],['Hediye almak','Hediye vermek'],['Lunapark','Müze'],['Sıcak çikolata','Limonata'],['Gün doğumu','Gün batımı'],['Kar tatili','Deniz tatili'],['Mum ışığı','Yıldızlı gökyüzü'],['Dizi maratonu','Oyun gecesi'],['Telefonla konuşmak','Görüntülü konuşmak'],['Sürpriz ziyaret','Planlı buluşma'],['Şarkı yazmak','Şiir yazmak'],['Pembe','Mavi']];
function openPairGame(kind){
  const H = kind === 'hangimiz';
  openPage(H ? '🤔 Hangimiz Daha…?' : '⚖️ Bu mu O mu?', (body, onClean) => {
    const ref = R('games/' + kind), N = H ? HANGIMIZ.length : BUMU.length; let d = null;
    const draw = () => {
      const i = (d && d.i) || 0, v = (d && d.votes) || {}, both = v.arda !== undefined && v.yagmur !== undefined;
      const st = (d && d.stat) || { same:0, total:0 }, pct = st.total ? Math.round(st.same / st.total * 100) : 0;
      const opts = H ? [['arda', '☀️ Arda'], ['yagmur', '🌙 Yağmur']] : [[0, BUMU[i][0]], [1, BUMU[i][1]]];
      const lbl = x => (opts.find(o => String(o[0]) === String(x)) || ['', ''])[1];
      body.innerHTML = `<div class="sd-hero"><div class="num">%${pct}</div><b>uyumlusunuz</b><br><small>${st.same}/${st.total} soruda aynı cevap</small></div>
        <div class="dq-card"><small>${(st.total % N) + 1}. soru</small><p>${H ? esc(HANGIMIZ[i]) : esc(BUMU[i][0]) + ' mi, ' + esc(BUMU[i][1]) + ' mi?'}</p></div>
        ${both ? `<div class="status-pill end">${v.arda === v.yagmur ? '💞 Aynı cevap: ' + esc(lbl(v.arda)) : `Arda: ${esc(lbl(v.arda))} · Yağmur: ${esc(lbl(v.yagmur))}`}</div><button class="btn pink full" id="pgN">Sonraki ➜</button>`
        : `<div class="vs">${opts.map(([k, n]) => `<button data-v="${k}" class="${String(v[ME]) === String(k) ? 'on' : ''}" ${v[ME] !== undefined ? 'disabled' : ''}>${esc(n)}</button>`).join('<div class="or">ya da</div>')}</div><p class="mut small center">${v[ME] !== undefined ? esc(nameOf(PARTNER)) + ' bekleniyor… (cevaplar birlikte açılır)' : v[PARTNER] !== undefined ? esc(nameOf(PARTNER)) + ' cevapladı 👀' : 'İkiniz de seçince cevaplar açılır'}</p>`}`;
      $$('[data-v]', body).forEach(b => b.onclick = () => ref.transaction(c2 => {
        c2 = c2 || { i:Math.floor(Math.random() * N), votes:{}, stat:{ same:0, total:0 } }; c2.votes = c2.votes || {};
        if (c2.votes[ME] !== undefined) return; c2.votes[ME] = H ? b.dataset.v : +b.dataset.v;
        if (c2.votes.arda !== undefined && c2.votes.yagmur !== undefined && !c2.counted) { c2.stat = c2.stat || { same:0, total:0 }; c2.stat.total++; if (c2.votes.arda === c2.votes.yagmur) c2.stat.same++; c2.counted = true; }
        return c2; }).then(r => { const x = r.snapshot && r.snapshot.val(); if (x && x.counted && x.votes.arda === x.votes.yagmur) confetti(['💞','✨'], 14); }));
      const nx = $('#pgN', body); if (nx) nx.onclick = () => ref.transaction(c2 => { if (!c2) return; c2.i = (c2.i + 1 + Math.floor(Math.random() * 3)) % N; c2.votes = null; c2.counted = null; return c2; });
    };
    const cb = ref.on('value', s => { d = s.val(); if (!d) { ref.set({ i:Math.floor(Math.random() * N), stat:{ same:0, total:0 } }); return; } draw(); });
    onClean(() => ref.off('value', cb));
  });
}


/* =========================================================
   46. BİRLİKTE DERS ÇALIŞMA ODASI
   ========================================================= */
const STUDY_MODES = { p25:{ n:'25 / 5', w:25, b:5 }, p50:{ n:'50 / 10', w:50, b:10 }, p45:{ n:'45 / 15', w:45, b:15 } };
function studyPhase(s){
  if (!s || !s.start) return null;
  const m = STUDY_MODES[s.mode] || STUDY_MODES.p25, cyc = (m.w + m.b) * 60e3, t = now() - s.start, k = Math.floor(t / cyc), inC = t % cyc;
  return inC < m.w * 60e3 ? { work:true, left:m.w * 60e3 - inC, total:m.w * 60e3, cycle:k, m } : { work:false, left:cyc - inC, total:m.b * 60e3, cycle:k, m };
}
function openStudy(){
  openPage('📚 Birlikte Ders Çalışma', (body, onClean) => {
    const ref = R('study'); let d = {}, lastPh = null;
    const draw = () => {
      const s = d.session, ph = studyPhase(s), inR = d.in || {}, log = d.log || {}, T = ymd(new Date(now()));
      const mins = u => (log[u] || {})[T] || 0;
      const week = u => { let t = 0; for (let i = 0; i < 7; i++) { const x = today0(); x.setDate(x.getDate() - i); t += (log[u] || {})[ymd(x)] || 0; } return t; };
      const pct = ph ? 100 - ph.left / ph.total * 100 : 0;
      body.innerHTML = `<div class="study-ring ${ph && !ph.work ? 'brk' : ''}" style="--p:${pct.toFixed(1)}"><div><b id="stT">${ph ? fmtDur(ph.left / 1000) : '00:00'}</b><small>${ph ? (ph.work ? '📚 Çalışma' : '☕ Mola') + ' · ' + (ph.cycle + 1) + '. tur' : 'Başlamadı'}</small></div></div>
        ${s ? `<div class="mut small center">${esc(s.subject || 'Ders')} · ${STUDY_MODES[s.mode].n} · ${esc(nameOf(s.by))} başlattı</div>` : ''}
        <div class="row2" style="margin:12px 0">${s ? `<button class="btn ${inR[ME] ? 'sec' : 'pink'}" id="stIn">${inR[ME] ? '🚪 Odadan Çık' : '🙋 Katıl'}</button><button class="btn danger" id="stStop">⏹ Bitir</button>` : '<button class="btn pink" id="stStart" style="grid-column:span 2">▶️ Çalışmayı Başlat</button>'}</div>
        <div class="card"><div class="card-h">Odadakiler</div>${['arda','yagmur'].map(u => `<div class="partner-line" style="margin:6px 0">${avatar(u, 'xs')}<span>${esc(nameOf(u))}: ${inR[u] ? (ph && ph.work ? '📖 çalışıyor' : '☕ molada') : 'odada değil'}</span></div>`).join('')}</div>
        <div class="card"><div class="card-h">Çalışma süresi</div><div class="st-grid" style="margin:0">${['arda','yagmur'].map(u => `<div class="st-box"><b>${mins(u)} dk</b><small>${esc(nameOf(u))} · bugün</small></div><div class="st-box"><b>${Math.round(week(u) / 6) / 10} sa</b><small>${esc(nameOf(u))} · 7 gün</small></div>`).join('')}</div></div>
        <button class="btn sec full" id="stVoice">🎧 ${VOICE ? 'Ses odasındasın' : 'Sessiz ses odasına gir'}</button>
        <p class="mut small center" style="margin-top:8px">Sayaç ikinizde aynı anda ilerler. Her çalışma turu bitince süreniz kaydedilir.</p>`;
      const st = $('#stStart', body);
      if (st) st.onclick = () => openSheet(`<h3>▶️ Çalışma Başlat</h3><div class="stack"><input id="stS" maxlength="30" placeholder="Ders (ör. Termodinamik)"><div class="seg" id="stM">${Object.entries(STUDY_MODES).map(([k, m], i) => `<button data-m="${k}" class="${i === 0 ? 'on' : ''}">${m.n}</button>`).join('')}</div><button class="btn pink full" id="stGo">Başlat</button></div>`, b => {
        let mode = 'p25';
        $('#stM', b).onclick = e => { const x = e.target.closest('[data-m]'); if (x) { mode = x.dataset.m; $$('#stM button', b).forEach(y => y.classList.toggle('on', y === x)); } };
        $('#stGo', b).onclick = () => { ref.child('session').set({ start:now(), mode, subject:$('#stS', b).value.trim(), by:ME }); ref.child('in/' + ME).set(true); pushTo(PARTNER, { title:'📚 Ders zamanı', body:`${nameOf(ME)} çalışmaya başladı, katılır mısın?`, tag:'study', url:'./' }); closeSheet(); };
      });
      const si = $('#stIn', body); if (si) si.onclick = () => ref.child('in/' + ME).set(inR[ME] ? null : true);
      const sp = $('#stStop', body); if (sp) armConfirm(sp, () => ref.update({ session:null, in:null }));
      $('#stVoice', body).onclick = () => { if (!VOICE) joinVoice(); };
    };
    const tickS = () => {
      const ph = studyPhase(d.session); if (!ph) return;
      const t = $('#stT', body); if (t) t.textContent = fmtDur(ph.left / 1000);
      const ring = $('.study-ring', body); if (ring) ring.style.setProperty('--p', (100 - ph.left / ph.total * 100).toFixed(1));
      const key = ph.cycle + (ph.work ? 'w' : 'b');
      if (lastPh && lastPh !== key) {
        vibrate([200, 100, 200]); toast(ph.work ? '📚 Mola bitti, çalışmaya devam!' : '☕ Mola zamanı!');
        if (!ph.work && (d.in || {})[ME]) { const lk = 'dh_st_' + d.session.start + '_' + ph.cycle; if (!lsGet(lk, '')) { lsSet(lk, '1'); ref.child(`log/${ME}/${ymd(new Date(now()))}`).transaction(v => (v || 0) + ph.m.w); } }
        draw();
      }
      lastPh = key;
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    const iv = setInterval(tickS, 1000);
    onClean(() => { ref.off('value', cb); clearInterval(iv); });
  });
}

/* =========================================================
   47. GİZLİ HEDİYE DEFTERİ
   ========================================================= */
function openGifts(){
  openPage('🎁 Gizli Hediye Defteri', (body, onClean) => {
    const ref = R('gifts/' + ME); let data = {};
    const draw = () => {
      const co = (S.special || {}).core || {}, T = today0(), up = [];
      if (co[PARTNER + 'Bd']) { const n = nextYearly(co[PARTNER + 'Bd'], T); up.push(['🎂', `${GEN[PARTNER]} doğum günü`, dDiff(T, n)]); }
      if (co.together) { const n = nextYearly(co.together, T); if (n > parseD(co.together)) up.push(['💍', 'Yıl dönümünüz', dDiff(T, n)]); }
      const list = Object.entries(data).filter(([, v]) => v && v.text).sort((a, b) => (a[1].done ? 1 : 0) - (b[1].done ? 1 : 0) || (b[1].ts || 0) - (a[1].ts || 0));
      body.innerHTML = `<div class="dq-note">🤫 Bu defter yalnızca senin ekranında görünür. ${esc(nameOf(PARTNER))} "şunu çok istiyorum" dediğinde buraya not et.</div>
        ${up.filter(x => x[2] <= 60).map(x => `<div class="sd-row"><span class="e">${x[0]}</span><div><b>${x[1]}</b><small>${list.filter(([, v]) => !v.done).length} fikrin var</small></div><span class="d">${x[2]}<small>gün</small></span></div>`).join('')}
        <div class="stack" style="margin:12px 0"><input id="gfT" maxlength="80" placeholder="Hediye fikri (ör. o gördüğü kolye)"><div class="row"><input id="gfL" placeholder="Bağlantı (isteğe bağlı)"><input id="gfP" placeholder="₺" inputmode="numeric" style="width:90px"></div><button class="btn pink full" id="gfAdd">➕ Ekle</button></div>
        ${list.map(([id, v]) => `<div class="bk ${v.done ? 'done' : ''}"><button class="bk-chk" data-tg="${esc(id)}">${v.done ? '✓' : ''}</button><div><span>${esc(v.text)}</span><small>${v.price ? '₺' + esc(v.price) + ' · ' : ''}${fmtShort(v.ts)}${v.link ? ` · <a href="${esc(v.link)}" target="_blank" rel="noopener">bağlantı</a>` : ''}${v.done ? ' · alındı 🎉' : ''}</small></div><button class="bk-x" data-rm="${esc(id)}">✕</button></div>`).join('') || '<div class="mut center" style="padding:20px">Henüz fikir yok.</div>'}`;
      $('#gfAdd', body).onclick = () => { const t = $('#gfT', body).value.trim(); if (!t) return; let l = $('#gfL', body).value.trim(); if (l && !/^https?:\/\//.test(l)) l = 'https://' + l; ref.push({ text:t, link:l || null, price:$('#gfP', body).value.trim() || null, ts:TS }); };
      $$('[data-tg]', body).forEach(b => b.onclick = () => { const v = data[b.dataset.tg]; ref.child(b.dataset.tg + '/done').set(!v.done); });
      $$('[data-rm]', body).forEach(b => armConfirm(b, () => ref.child(b.dataset.rm).remove(), '?'));
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   48. BULUŞMA KUMBARASI
   ========================================================= */
function openPiggy(){
  openPage('🐷 Buluşma Kumbarası', (body, onClean) => {
    const ref = R('piggy'); let d = {};
    const draw = () => {
      const items = Object.entries(d.items || {}).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
      const total = items.reduce((t, [, v]) => t + (+v.amount || 0), 0), goal = +d.goal || 0, pct = goal ? Math.min(100, total / goal * 100) : 0;
      const by = u => items.filter(([, v]) => v.by === u).reduce((t, [, v]) => t + (+v.amount || 0), 0);
      body.innerHTML = `<div class="jar"><svg viewBox="0 0 120 150"><defs><clipPath id="jc"><path d="M24 34 Q20 40 20 60 L20 128 Q20 142 34 142 L86 142 Q100 142 100 128 L100 60 Q100 40 96 34 Z"/></clipPath></defs>
          <rect x="18" y="${142 - 110 * pct / 100}" width="84" height="${110 * pct / 100 + 2}" fill="url(#jg)" clip-path="url(#jc)"/><linearGradient id="jg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd36e"/><stop offset="1" stop-color="#f0a500"/></linearGradient>
          <path d="M24 34 Q20 40 20 60 L20 128 Q20 142 34 142 L86 142 Q100 142 100 128 L100 60 Q100 40 96 34 Z" fill="none" stroke="var(--mut)" stroke-width="3"/><rect x="28" y="20" width="64" height="14" rx="4" fill="var(--s3)" stroke="var(--mut)" stroke-width="2"/></svg>
        <div><div class="num">₺${total.toLocaleString('tr-TR')}</div><small>${goal ? `hedef ₺${goal.toLocaleString('tr-TR')} · %${Math.round(pct)}` : 'hedef belirlenmedi'}</small><b>${esc(d.title || 'Bir sonraki buluşmamız')}</b></div></div>
        <div class="split-l"><span>☀️ Arda ₺${by('arda').toLocaleString('tr-TR')}</span><span>🌙 Yağmur ₺${by('yagmur').toLocaleString('tr-TR')}</span></div>
        <div class="row" style="margin:12px 0"><input id="pgA" inputmode="decimal" placeholder="Tutar (₺)"><input id="pgN" maxlength="40" placeholder="Not"><button class="btn" id="pgAdd">Ekle</button></div>
        <button class="btn sec full" id="pgGoal">🎯 Hedefi Ayarla</button>
        ${items.length ? '<div class="section-title" style="padding:14px 0 6px">Hareketler</div>' + items.map(([id, v]) => `<div class="bk"><span class="qn">${+v.amount >= 0 ? '🪙' : '💸'}</span><div><span>₺${(+v.amount).toLocaleString('tr-TR')}${v.note ? ' · ' + esc(v.note) : ''}</span><small>${esc(nameOf(v.by))} · ${fmtShort(v.ts)}</small></div>${v.by === ME ? `<button class="bk-x" data-rm="${esc(id)}">✕</button>` : ''}</div>`).join('') : ''}`;
      $('#pgAdd', body).onclick = () => { const a = parseFloat(($('#pgA', body).value || '').replace(',', '.')); if (!a) { toast('Tutar gir (harcama için eksi yaz)'); return; } ref.child('items').push({ amount:a, note:$('#pgN', body).value.trim() || null, by:ME, ts:TS }); if (goal && total < goal && total + a >= goal) confetti(['🪙','🎉','💞'], 30); };
      $('#pgGoal', body).onclick = () => openSheet(`<h3>🎯 Kumbara Hedefi</h3><div class="stack"><input id="pgT" maxlength="40" placeholder="Ne için? (ör. Ankara buluşması)" value="${esc(d.title || '')}"><input id="pgG" inputmode="numeric" placeholder="Hedef tutar (₺)" value="${goal || ''}"><button class="btn pink full" id="pgS">Kaydet</button></div>`, b => { $('#pgS', b).onclick = () => { ref.update({ title:$('#pgT', b).value.trim(), goal:+$('#pgG', b).value || 0 }); closeSheet(); }; });
      $$('[data-rm]', body).forEach(b => armConfirm(b, () => ref.child('items/' + b.dataset.rm).remove(), '?'));
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   49. HAFTALIK İLİŞKİ SOHBETİ
   ========================================================= */
const WEEKLY_Q = [
  ['Bu hafta seni en çok ne mutlu etti?','Bu hafta benden neye ihtiyacın vardı?','Gelecek hafta birlikte ne yapalım?'],
  ['Bu hafta bana en çok ne zaman yakın hissettin?','Seni üzen bir şey oldu mu?','Gelecek hafta kendine nasıl iyi bakacaksın?'],
  ['Bu hafta benimle ilgili neye teşekkür etmek istersin?','Daha iyi yapabileceğimiz bir şey?','Bu haftanın en güzel anı?'],
  ['Bu hafta seni en çok ne yordu?','Sana nasıl destek olabilirim?','Bu hafta kendinle gurur duyduğun bir şey?'],
  ['Bu hafta beni en çok ne zaman özledin?','İlişkimizde sevdiğin bir yeni şey?','Bir sonraki buluşmada ilk ne yapalım?']
];
function weekKey(d){ const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + '-W' + pad(Math.ceil(((t - y0) / 864e5 + 1) / 7)); }
const weeklySet = wk => WEEKLY_Q[(+wk.split('-W')[1] + +wk.slice(0, 4)) % WEEKLY_Q.length];
function openWeekly(){
  openPage('🗓️ Haftalık Sohbetimiz', (body, onClean) => {
    const ref = R('weekly'); let d = {};
    const wk = weekKey(new Date(now())), qs = weeklySet(wk);
    const draw = () => {
      const w = d[wk] || {}, mine = w[ME], his = w[PARTNER];
      const ans = (u, a) => `<div class="dq-ans ${u === ME ? 'me' : ''}">${avatar(u, 'sm')}<div><small>${u === ME ? 'Sen' : esc(nameOf(u))}</small><p>${esc(a || '—').replace(/\n/g, '<br>')}</p></div></div>`;
      const past = Object.keys(d).filter(k => k !== wk).sort().reverse().slice(0, 8);
      body.innerHTML = `<div class="dq-card"><small>${wk.replace('-W', '. yıl · ')}. hafta</small><p>Bu haftanın 3 sorusu</p></div>
        ${!mine ? qs.map((q, i) => `<label class="wk-q"><b>${i + 1}. ${esc(q)}</b><textarea class="wkA" rows="2"></textarea></label>`).join('') + `${his ? `<div class="dq-note">🔒 ${esc(nameOf(PARTNER))} cevapladı! Sen de cevaplayınca açılacak.</div>` : ''}<button class="btn pink full" id="wkS">Gönder</button>`
          : qs.map((q, i) => `<div class="card"><b>${i + 1}. ${esc(q)}</b>${ans(ME, mine['a' + i])}${his ? ans(PARTNER, his['a' + i]) : ''}</div>`).join('') + (his ? '' : `<div class="dq-note">🔒 ${esc(GEN[PARTNER])} cevapları o da yazınca açılacak.</div>`)}
        ${past.length ? '<div class="section-title" style="padding:16px 0 6px">Geçmiş haftalar</div>' + past.map(k => { const x = d[k] || {}; return `<button class="sres-item" data-wk="${k}"><span>🗓️</span><div><small>${k.replace('-W', ' · ')}. hafta</small><span>${x[ME] && x[PARTNER] ? 'İkiniz de cevapladı 💞' : 'Eksik'}</span></div></button>`; }).join('') : ''}`;
      const sb = $('#wkS', body);
      if (sb) sb.onclick = () => { const a = $$('.wkA', body).map(t => t.value.trim()); if (a.some(x => !x)) { toast('Üç soruyu da cevapla'); return; } R(`weekly/${wk}/${ME}`).set({ a0:a[0], a1:a[1], a2:a[2], ts:TS }); if (his) confetti(['💞','✨'], 18); };
      $$('[data-wk]', body).forEach(b => b.onclick = () => { const k = b.dataset.wk, x = d[k] || {}, q2 = weeklySet(k); openSheet(`<h3>${k.replace('-W', ' · ')}. hafta</h3>${q2.map((q, i) => `<div class="card"><b>${esc(q)}</b>${x[ME] ? ans(ME, x[ME]['a' + i]) : ''}${x[PARTNER] && x[ME] ? ans(PARTNER, x[PARTNER]['a' + i]) : ''}</div>`).join('')}`); });
    };
    const cb = ref.on('value', s => { d = s.val() || {}; if (!$('.wkA', body) || !$$('.wkA', body).some(t => t.value)) draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   50. "ŞU ZAMAN AÇ" MEKTUPLARI
   ========================================================= */
const OPENWHEN = [['🥺','Üzgün olduğunda aç'],['💭','Beni özlediğinde aç'],['🌙','Uyuyamadığında aç'],['⛈️','Kavga ettiğimizde aç'],['📚','Sınavdan önce aç'],['😊','Mutlu olduğunda aç'],['🫂','Kendini yalnız hissettiğinde aç'],['💪','Motivasyona ihtiyacın olduğunda aç'],['😂','Gülmek istediğinde aç'],['🎂','Doğum gününde aç'],['😤','Stresli olduğunda aç'],['💌','Beni sevdiğini hatırlamak istediğinde aç']];
function openOpenWhen(){
  openPage('✉️ Şu Zaman Aç', (body, onClean) => {
    const ref = R('openwhen'); let data = {}, tab = 'in';
    const draw = () => {
      const all = Object.entries(data).filter(([, v]) => v && v.text).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
      const list = all.filter(([, v]) => tab === 'in' ? v.to === ME : v.from === ME);
      body.innerHTML = `<p class="mut small center" style="margin-bottom:12px">Zarfın üzerinde ne zaman açılacağı yazar. İçini yalnızca o an geldiğinde aç 💌</p>
        <button class="btn pink full" id="owNew">✍️ Zarf Hazırla</button>
        <div class="seg" id="owTab" style="margin-top:12px"><button data-t="in">Bana Gelenler</button><button data-t="out">Hazırladıklarım</button></div>
        <div class="ow-grid">${list.map(([id, v]) => `<button class="ow ${v.openedAt ? 'opened' : ''}" data-ow="${esc(id)}"><span>${v.openedAt ? '📭' : '💌'}</span><b>${esc(v.emoji || '')} ${esc(v.label)}</b><small>${tab === 'in' ? esc(nameOf(v.from)) + "'dan" : v.openedAt ? 'açıldı · ' + fmtShort(v.openedAt) : 'henüz açılmadı'}</small></button>`).join('') || '<div class="mut center" style="padding:24px;grid-column:span 2">Henüz zarf yok.</div>'}</div>`;
      $$('#owTab button', body).forEach(b => b.classList.toggle('on', b.dataset.t === tab));
      $('#owTab', body).onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } };
      $('#owNew', body).onclick = () => openSheet(`<h3>✍️ "Şu Zaman Aç" Zarfı</h3><div class="ow-presets">${OPENWHEN.map(([e, l], i) => `<button data-i="${i}">${e} ${l}</button>`).join('')}</div>
        <input id="owL" maxlength="50" placeholder="ya da kendi başlığın…" style="margin-top:10px"><textarea id="owT" rows="7" placeholder="Mektubun…" style="margin-top:10px"></textarea><button class="btn pink full" id="owS" style="margin-top:10px">💌 Zarfı Kapat</button>`, b => {
        let em = '💌';
        $('.ow-presets', b).onclick = e => { const x = e.target.closest('[data-i]'); if (!x) return; const [e2, l] = OPENWHEN[+x.dataset.i]; em = e2; $('#owL', b).value = l; $$('.ow-presets button', b).forEach(y => y.classList.toggle('on', y === x)); };
        $('#owS', b).onclick = () => { const l = $('#owL', b).value.trim(), t = $('#owT', b).value.trim(); if (!l || !t) { toast('Başlık ve mektup gerekli'); return; } ref.push({ from:ME, to:PARTNER, label:l, emoji:em, text:t, ts:TS }); closeSheet(); toast('💌 Zarf hazırlandı'); pushTo(PARTNER, { title:'💌 Yeni zarf', body:`${nameOf(ME)} sana "${l}" zarfı bıraktı`, tag:'ow', url:'./' }); };
      });
      $$('[data-ow]', body).forEach(b => b.onclick = () => {
        const id = b.dataset.ow, v = data[id]; if (!v) return;
        const show = () => { if (v.to === ME && !v.openedAt) ref.child(id + '/openedAt').set(TS); openSheet(`<div class="letter-paper"><div class="lp-h"><b>${esc(v.emoji || '')} ${esc(v.label)}</b><small>${esc(nameOf(v.from))}'dan</small></div><p>${esc(v.text).replace(/\n/g, '<br>')}</p><div class="lp-sign">— ${esc(nameOf(v.from))} ${USERS[v.from] ? USERS[v.from].sky : ''}</div></div>`); };
        if (v.to === ME && !v.openedAt) openSheet(`<div class="sd-hero"><div class="num">${esc(v.emoji || '💌')}</div><b>${esc(v.label)}</b><br><small>Gerçekten şu an o an mı?</small></div><button class="btn pink full" id="owYes">Evet, açıyorum 💌</button><button class="btn sec full" id="owNo" style="margin-top:8px">Sonra açarım</button>`, s2 => { $('#owYes', s2).onclick = show; $('#owNo', s2).onclick = closeSheet; });
        else show();
      });
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   51. SEVGİ KAVANOZU
   ========================================================= */
function openJar(){
  openPage('🫙 Sevgi Kavanozu', (body, onClean) => {
    const ref = R('jar'); let data = {};
    const draw = () => {
      const all = Object.entries(data.notes || {}).filter(([, v]) => v && v.text);
      const forMe = all.filter(([, v]) => v.by === PARTNER), waiting = forMe.filter(([, v]) => !v.drawnAt), drawnToday = ((data.draws || {})[ME] || {})[ymd(new Date(now()))];
      const mineCount = all.filter(([, v]) => v.by === ME).length;
      body.innerHTML = `<div class="jar big"><div class="jar-glass">${Array.from({ length:Math.min(waiting.length, 24) }, (_, i) => `<i style="transform:rotate(${(i * 47) % 60 - 30}deg)"></i>`).join('')}</div><div><div class="num">${waiting.length}</div><small>notun seni bekliyor</small><b>Her gün bir tane çekebilirsin</b></div></div>
        <button class="btn pink full" id="jrDraw" ${drawnToday || !waiting.length ? 'disabled' : ''}>${drawnToday ? '✅ Bugünün notunu çektin' : waiting.length ? '🫙 Bugünün Notunu Çek' : 'Kavanoz boş'}</button>
        <div class="stack" style="margin-top:14px"><textarea id="jrT" rows="3" maxlength="200" placeholder="${esc(DAT[PARTNER])} bir not bırak: 'Seni seviyorum çünkü…'"></textarea><button class="btn sec full" id="jrAdd">➕ Kavanoza At (${mineCount} not attın)</button></div>
        ${forMe.filter(([, v]) => v.drawnAt).length ? '<div class="section-title" style="padding:16px 0 6px">Çektiğin notlar</div>' + forMe.filter(([, v]) => v.drawnAt).sort((a, b) => b[1].drawnAt - a[1].drawnAt).map(([, v]) => `<div class="jar-note"><p>${esc(v.text)}</p><small>${fmtShort(v.drawnAt)}</small></div>`).join('') : ''}`;
      $('#jrAdd', body).onclick = () => { const t = $('#jrT', body).value.trim(); if (!t) return; ref.child('notes').push({ by:ME, text:t, ts:TS }); $('#jrT', body).value = ''; toast('🫙 Kavanoza atıldı'); };
      const dr = $('#jrDraw', body);
      if (dr && !dr.disabled) dr.onclick = () => { const [id, v] = waiting[Math.floor(Math.random() * waiting.length)]; ref.child(`notes/${id}/drawnAt`).set(TS); ref.child(`draws/${ME}/${ymd(new Date(now()))}`).set(id); openSheet(`<div class="jar-open"><span>📜</span><p>${esc(v.text)}</p><small>— ${esc(nameOf(v.by))}</small></div>`); confetti(['💗','📜','✨'], 18); };
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   52. HİKAYEMİZ (zaman tüneli)
   ========================================================= */
function openTimeline(){
  openPage('📜 Hikâyemiz', (body, onClean) => {
    const ref = R('timeline'); let data = {};
    const draw = () => {
      const co = (S.special || {}).core || {}, ev = [];
      if (MSGS.length) ev.push({ d:new Date(MSGS[0].ts), e:'💬', t:'İlk mesaj', x:MSGS[0].type === 'text' && !MSGS[0].locked ? '“' + MSGS[0].text.slice(0, 80) + '”' : '', auto:true });
      if (co.together) ev.push({ d:parseD(co.together), e:'💞', t:'Sevgili olduğumuz gün', auto:true });
      Object.entries(data).forEach(([id, v]) => { if (v && v.date) ev.push({ id, d:parseD(v.date), e:v.emoji || '⭐', t:v.title, x:v.text, img:v.img, by:v.by }); });
      ev.sort((a, b) => a.d - b.d);
      body.innerHTML = `<button class="btn pink full" id="tlAdd">➕ Anı Ekle</button><div class="tl">${ev.map(x => `<div class="tl-it"><span class="tl-dot">${x.e}</span><div class="tl-c"><small>${fmtDate(x.d)}</small><b>${esc(x.t)}</b>${x.x ? `<p>${esc(x.x)}</p>` : ''}${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ''}${x.id && x.by === ME ? `<button class="bk-x" data-rm="${esc(x.id)}">✕</button>` : ''}</div></div>`).join('') || '<div class="mut center" style="padding:24px">Henüz anı yok.</div>'}<div class="tl-it"><span class="tl-dot">✨</span><div class="tl-c"><small>Bugün</small><b>Hikâyemiz devam ediyor…</b></div></div></div>`;
      $('#tlAdd', body).onclick = () => openSheet(`<h3>➕ Hikâyemize Anı Ekle</h3><div class="stack"><div class="row"><input id="tlE" maxlength="2" placeholder="⭐" style="width:60px;text-align:center"><input id="tlT" maxlength="60" placeholder="Başlık (ör. İlk buluşmamız)"></div><input type="date" id="tlD" value="${ymd(new Date(now()))}"><textarea id="tlX" rows="3" maxlength="300" placeholder="O gün ne oldu?"></textarea><label class="btn sec full">📷 Fotoğraf ekle (isteğe bağlı)<input type="file" id="tlF" accept="image/*" hidden></label><button class="btn pink full" id="tlS">Kaydet</button></div>`, b => {
        $('#tlS', b).onclick = async () => {
          const t = $('#tlT', b).value.trim(), dt = $('#tlD', b).value; if (!t || !dt) { toast('Başlık ve tarih gir'); return; }
          const btn = $('#tlS', b); btn.disabled = true; let img = null;
          const f = $('#tlF', b).files[0]; if (f) { btn.textContent = 'Yükleniyor…'; try { img = await cloudUpload(await shrinkImage(f)); } catch(e) { toast('Fotoğraf yüklenemedi'); } }
          ref.push({ title:t, date:dt, emoji:$('#tlE', b).value.trim() || '⭐', text:$('#tlX', b).value.trim() || null, img, by:ME, ts:TS }); closeSheet(); toast('📜 Hikâyenize eklendi');
        };
      });
      $$('[data-rm]', body).forEach(b => armConfirm(b, () => ref.child(b.dataset.rm).remove(), '?'));
    };
    const cb = ref.on('value', s => { data = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   53. KAYDIRARAK GEÇİŞ
   ========================================================= */
(() => {
  let sx = 0, sy = 0, st = 0, ok = false;
  const NOSWIPE = 'input,textarea,canvas,[data-noswipe],.bw,.tboard,.board,.sos-grid,.c4-board,.bs-grid,.mem-grid,.kb,.hg-kb,.sudoku,.mg-board,.pisti,.keypad,.vn-rec-ov,.sheet-wrap,#lightbox,.call-screen,.ed-ov,.cam-ov,.wheel-box,.drawer,.gif-grid';
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { ok = false; return; }
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    ok = !e.target.closest(NOSWIPE) && !$('#sheet').classList.contains('open');
  }, { passive:true });
  document.addEventListener('touchend', e => {
    if (!ok || !ME || LOCKED) return; ok = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 700 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * .6) return;
    if (SV) { if (dx < 0) { const n = $('[data-sv="next"]'); if (n) n.click(); } else { const p = $('[data-sv="prev"]'); if (p) p.click(); } return; }
    const v = ($('.view.active') || {}).id;
    if (v === 'hub' && dx < 0 && ($('#hub').dataset.tab || 'home') === 'home') { slideTo('left'); openChat(); }
    else if (v === 'chat' && dx > 0) { slideTo('right'); goHub(); }
    else if (v === 'page' && dx > 0 && currentBack) { slideTo('right'); currentBack(); }
  }, { passive:true });
})();
function slideTo(dir){ const app = $('#app'); app.dataset.slide = dir; clearTimeout(slideTo.t); slideTo.t = setTimeout(() => { delete app.dataset.slide; }, 320); }

/* =========================================================
   54. SAATE GÖRE TEMA, BİLDİRİM SESİ, DOĞUM GÜNÜ MODU, SOHBET ARKA PLANI
   ========================================================= */
const _resolvedMode0 = resolvedMode;
resolvedMode = function(){ const m = lsGet(MODE_KEY, 'dark'); if (m === 'auto') { const h = new Date().getHours(); return h >= 7 && h < 19 ? 'light' : 'dark'; } return _resolvedMode0(); };
applyAppearance();
let lastAutoMode = null;
function autoModeTick(){ if (lsGet(MODE_KEY, 'dark') !== 'auto') return; const m = resolvedMode(); if (m !== lastAutoMode) { lastAutoMode = m; applyAppearance(); } }
const SOUNDS = {
  kalp:{ n:'💗 Kalp', f:[[523,.09],[659,.12]] }, damla:{ n:'💧 Damla', f:[[1200,.05],[800,.08]] }, can:{ n:'🔔 Çan', f:[[880,.25]] },
  pop:{ n:'🫧 Pop', f:[[440,.04],[880,.05]] }, melodi:{ n:'🎵 Melodi', f:[[523,.1],[659,.1],[784,.16]] }, sessiz:{ n:'🔕 Sessiz', f:[] }
};
function playMsgSound(){
  if (document.hidden) return;
  const k = lsGet('dh_sound', 'kalp'), snd = SOUNDS[k] || SOUNDS.kalp, ac = audioCtx(); if (!ac || !snd.f.length) return;
  let t = ac.currentTime;
  snd.f.forEach(([fq, d]) => { try { const o = ac.createOscillator(), g = ac.createGain(); o.type = k === 'can' ? 'triangle' : 'sine'; o.frequency.value = fq; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d + .08); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .1); t += d; } catch(e){} });
}
function openSoundSheet(){
  const cur = lsGet('dh_sound', 'kalp');
  openSheet(`<h3>🔔 Mesaj Sesi</h3><p class="mut small" style="margin-bottom:8px">${esc(GEN[PARTNER])} mesajları uygulama açıkken bu sesle gelir. (Kapalıyken telefonun kendi bildirim sesi çalar.)</p>${Object.entries(SOUNDS).map(([k, v]) => `<button class="sheet-item" data-snd="${k}">${k === cur ? '✅' : '⚪'} ${v.n}</button>`).join('')}`, b => {
    b.onclick = e => { const x = e.target.closest('[data-snd]'); if (!x) return; lsSet('dh_sound', x.dataset.snd); playMsgSound(); openSoundSheet(); };
  });
}
function birthdayToday(){
  const co = (S.special || {}).core || {}, T = new Date(now());
  return ['arda','yagmur'].find(u => { const b = co[u + 'Bd']; if (!b) return false; const p = parseD(b); return p.getMonth() === T.getMonth() && p.getDate() === T.getDate(); }) || null;
}
let bdayShown = null;
function renderBirthday(){
  const el = $('#bdayCard'); if (!el || !ME) return;
  const u = birthdayToday();
  document.documentElement.classList.toggle('bday', !!u);
  if (!u) { el.innerHTML = ''; el.classList.add('hidden'); return; }
  const age = new Date(now()).getFullYear() - parseD(((S.special || {}).core || {})[u + 'Bd']).getFullYear();
  el.classList.remove('hidden');
  el.innerHTML = u === ME ? `<div class="bday-in"><span>🎂</span><div><b>İyi ki doğdun ${esc(nameOf(ME))}!</b><small>${age} yaşına girdin 🎉 Bugün senin günün.</small></div></div>`
    : `<div class="bday-in"><span>🎈</span><div><b>Bugün ${esc(GEN[u])} doğum günü!</b><small>${age} yaşına girdi · kutlamayı unutma 💝</small></div><button class="btn sm pink" data-act="bdmsg">Kutla</button></div>`;
  const k = 'dh_bday_' + ymd(new Date(now())); if (bdayShown !== k && !lsGet(k, '')) { bdayShown = k; lsSet(k, '1'); setTimeout(() => confetti(['🎂','🎈','🎉','🎁','✨','💖'], 60), 600); }
}
$('#bdayCard').addEventListener('click', e => { if (e.target.closest('[data-act="bdmsg"]')) sendMsg({ type:'text', text:`🎂 İyi ki doğdun ${nameOf(PARTNER)}! İyi ki varsın 💖🎉`, fx:'konfeti' }); });
const _applyTheme0 = applyTheme;
applyTheme = function(){
  _applyTheme0();
  const img = (S.chatcfg || {}).bgImage; if (!img) return;
  const ov = document.documentElement.dataset.mode === 'light' ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)';
  $('#chat').style.setProperty('--chat-bg', `linear-gradient(${ov},${ov}), url("${img}") center/cover no-repeat, var(--bg)`);
};
async function setChatBg(file){
  toast('Arka plan yükleniyor…', 20000);
  try { const url = await cloudUpload(await shrinkImage(file)); await R('chatcfg/bgImage').set(url); sysMsg(`🖼️ ${nameOf(ME)} sohbet arka planını değiştirdi`); toast('Arka plan ayarlandı'); }
  catch(e) { toast('Yüklenemedi: ' + e.message); }
}

/* =========================================================
   55. MESAJ EFEKTLERİ & TEPKİ ANİMASYONU
   ========================================================= */
const MSG_FX = { kalp:['💗 Kalp patlaması', ['💖','💗','💕','💘','❤️']], havaifisek:['🎆 Havai fişek', null], konfeti:['🎉 Konfeti', ['🎉','🎊','✨','🎈']], kar:['❄️ Kar', ['❄️','❄️','✨']], yildiz:['🌠 Yıldız yağmuru', ['⭐','🌟','✨','💫']], gul:['🌹 Gül yaprakları', ['🌹','🥀','🌸']] };
Object.assign(MSG_FX, { kalpyagmuru:['💞 Kalp yağmuru', null, 1], fisekaltin:['🎇 Altın fişek', null, 1], fisekkalp:['💘 Kalpli fişek', null, 1], kelebek:['🦋 Kelebekler', null, 1], balon:['🎈 Balonlar', null, 1],
  kabarcik:['🫧 Kabarcıklar', null, 1], yapraklar:['🍂 Sonbahar', null, 1], yildizkaymasi:['🌠 Yıldız kayması', null, 1], lilyum:['🌸 Lilyum açması', null, 1], simsek:['⚡ Şimşek', null, 1],
  gokkusagi:['🌈 Gökkuşağı', null, 1], kivilcim:['🔥 Kıvılcım', null, 1], gece:['🌙 Yıldızlı gece', null, 1], opucuk:['💋 Öpücükler', null, 1], parilti:['✨ Parıltı', null, 1] });
function playFx(k){
  const f = MSG_FX[k]; if (!f) return;
  if (f[2]) { loadMod('fx-pack').then(m => m.play(k)).catch(() => {}); return; }
  if (k === 'havaifisek') { fireworks(); return; }
  confetti(f[1], 50);
}
function fireworks(){
  const c = document.createElement('canvas'); c.className = 'fx-canvas'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), parts = [], cols = ['#ff3d7f','#ffd36e','#7c83ff','#2fb36d','#00e5ff','#ff7a45'];
  for (let b = 0; b < 5; b++) { const cx = Math.random() * c.width, cy = c.height * (.2 + Math.random() * .35), col = cols[b % cols.length], t0 = b * 260;
    for (let i = 0; i < 46; i++) { const a = Math.PI * 2 * i / 46, sp = 2 + Math.random() * 3; parts.push({ x:cx, y:cy, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, col, t0, life:1 }); } }
  const start = performance.now();
  const step = now2 => { const el = now2 - start; x.clearRect(0, 0, c.width, c.height); let alive = false;
    parts.forEach(p => { if (el < p.t0) { alive = true; return; } if (p.life <= 0) return; alive = true; p.x += p.vx; p.y += p.vy; p.vy += .05; p.vx *= .985; p.life -= .012; x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, 2.6, 0, 7); x.fill(); });
    if (alive && el < 4000) requestAnimationFrame(step); else c.remove(); };
  requestAnimationFrame(step); vibrate([30,60,30,60,30]);
}
function openFxSheet(){
  const t = input.value.trim();
  openSheet(`<h3>✨ Efektle Gönder</h3><p class="mut small center" style="margin-bottom:10px">${t ? '“' + esc(t.slice(0, 60)) + '”' : 'Önce bir mesaj yaz'}</p><div class="fx-grid">${Object.entries(MSG_FX).map(([k, [n]]) => `<button data-fx="${k}">${n}</button>`).join('')}</div>`, b => {
    b.onclick = e => { const x = e.target.closest('[data-fx]'); if (!x) return; const tx = input.value.trim(); if (!tx) { toast('Önce mesaj yaz'); return; } if (e2eOn() && !E2E.key) { openE2ESheet(); return; } sendMsg({ type:'text', text:tx, fx:x.dataset.fx }); input.value = ''; syncComposer(); saveDraft(); setTyping(false); closeSheet(); keepKeyboard(); };
  });
}
const FX_PLAYED = new Set();
function maybeFx(m){ if (!m.fx || FX_PLAYED.has(m.key) || !CHAT_OPEN || now() - m.ts > 20000) return; FX_PLAYED.add(m.key); playFx(m.fx); }
function reactionPop(key, emo){
  const row = $('#msgList').querySelector(`.mrow[data-key="${CSS.escape(key)}"]`); if (!row) return;
  const r = row.getBoundingClientRect(), el = document.createElement('div'); el.className = 'rx-pop'; el.textContent = emo;
  el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 900);
}
/* özel emoji tepkisi */
const EMOJI_CATS = {
  '😀':'😀😃😄😁😆😅😂🤣🥲😊😇🙂😉😌😍🥰😘😗😙😚😋😛😝😜🤪🤨🧐🤓😎🥸🤩🥳😏😒😞😔😟😕🙁😣😖😫😩🥺😢😭😤😠😡🤬🤯😳🥵🥶😱😨😰😥😓🤗🤔🫣🤭🫢🤫🤥😶😐😑😬🙄😯😦😧😮😲🥱😴🤤😪😵🫠🤐🥴🤢🤮🤧😷🤒🤕🤑🤠😈👿👻💀🤡💩👽🤖🎃',
  '❤️':'❤️🧡💛💚💙💜🖤🤍🤎💔❣️💕💞💓💗💖💘💝💟♥️🫶💋💌💍💐🌹🥀',
  '👋':'👋🤚🖐️✋🖖👌🤌🤏✌️🤞🫰🤟🤘🤙👈👉👆👇☝️👍👎✊👊🤛🤜👏🙌👐🤲🤝🙏💪🫂👀👁️👄🫦',
  '🐶':'🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🙈🙉🙊🐔🐧🐦🐤🦆🦉🦄🐝🦋🐌🐞🐢🐍🐙🦀🐬🐳🦈🐘🦒🐑🐈‍⬛🌸🌼🌻🌷🍀🌈⭐🌙☀️⚡🔥❄️🌊',
  '🍕':'🍏🍎🍐🍊🍋🍌🍉🍇🍓🫐🍒🍑🥭🍍🥥🥝🍅🥑🌶️🌽🥕🥐🍞🧀🥚🍳🥞🧇🥓🍔🍟🍕🌭🥪🌮🌯🥗🍝🍜🍣🍤🍩🍪🎂🍰🧁🍫🍬🍭🍿☕🍵🧋🍷🍹🍺🥂',
  '⚽':'⚽🏀🏈⚾🎾🏐🎱🏓🎯🎮🎲🧩🎨🎬🎤🎧🎸🎹🥁🎻🚗✈️🚀🏠🏖️⛰️🗽🎡🎢🎉🎊🎈🎁🏆🥇📚✏️💻📱⏰💡💰💎🔑🛏️🧸'
};
function openEmojiPicker(key){
  let cat = Object.keys(EMOJI_CATS)[0];
  const seg = s => { try { return [...new Intl.Segmenter('tr', { granularity:'grapheme' }).segment(s)].map(x => x.segment); } catch(e) { return [...s]; } };
  const render = b => { $('#emGrid', b).innerHTML = seg(EMOJI_CATS[cat]).map(e => `<button data-em="${e}">${e}</button>`).join(''); $$('#emTabs button', b).forEach(x => x.classList.toggle('on', x.dataset.c === cat)); };
  openSheet(`<h3>Tepki seç</h3><div class="row" style="margin-bottom:8px"><input id="emIn" placeholder="ya da klavyeden bir emoji yaz…" maxlength="8"><button class="btn sm" id="emOk">Ekle</button></div>
    <div class="seg" id="emTabs">${Object.keys(EMOJI_CATS).map(c => `<button data-c="${c}">${c}</button>`).join('')}</div><div class="em-grid" id="emGrid"></div>`, b => {
    render(b);
    $('#emTabs', b).onclick = e => { const x = e.target.closest('[data-c]'); if (x) { cat = x.dataset.c; render(b); } };
    const pickE = em => { if (!em) return; rememberRx(em); toggleReact(key, em); closeSheet(); };
    $('#emGrid', b).onclick = e => { const x = e.target.closest('[data-em]'); if (x) pickE(x.dataset.em); };
    $('#emOk', b).onclick = () => { const v = $('#emIn', b).value.trim(); const s2 = seg(v).find(g => /\p{Extended_Pictographic}/u.test(g)); if (!s2) { toast('Bir emoji yaz'); return; } pickE(s2); };
  });
}
function rememberRx(e){ let f = {}; try { f = JSON.parse(lsGet('dh_rxfreq', '{}')); } catch(err){} f[e] = (f[e] || 0) + 1; lsSet('dh_rxfreq', JSON.stringify(f)); }
function quickRx(){
  const base = ['❤️','😂','😮','😢','🔥','👍','🥺']; let f = {}; try { f = JSON.parse(lsGet('dh_rxfreq', '{}')); } catch(e){}
  const top = Object.entries(f).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  return [...new Set(top.concat(base))].slice(0, 6);
}

/* =========================================================
   56. SONRA HATIRLAT, TASLAK, DİNLENDİ, KİLOMETRE TAŞI, TARİHE GİT
   ========================================================= */
function openRemindSheet(m){
  const opts = [['30 dakika', 30 * 60e3], ['1 saat', 3600e3], ['3 saat', 3 * 3600e3], ['Bu akşam 21:00', null, 21], ['Yarın 09:00', null, 9, 1]];
  openSheet(`<h3>⏰ Sonra Hatırlat</h3><p class="mut small center" style="margin-bottom:8px">“${esc(previewText(m).slice(0, 60))}”</p>${opts.map((o, i) => `<button class="sheet-item" data-ri="${i}">${o[0]}</button>`).join('')}`, b => {
    b.onclick = e => {
      const x = e.target.closest('[data-ri]'); if (!x) return; const o = opts[+x.dataset.ri];
      let at; if (o[1]) at = now() + o[1]; else { const d = new Date(now()); d.setDate(d.getDate() + (o[3] || 0)); d.setHours(o[2], 0, 0, 0); if (d.getTime() < now()) d.setDate(d.getDate() + 1); at = d.getTime(); }
      R(`reminders/${ME}`).push({ key:m.key, at, text:(m.enc ? '🔒 mesaj' : previewText(m)).slice(0, 80), ts:TS }); toast(`⏰ ${o[0]} sonra hatırlatacağım`); closeSheet();
    };
  });
}
const REM_BUSY = {};
function processReminders(){
  Object.entries(S.reminders || {}).forEach(([u, list]) => Object.entries(list || {}).forEach(([id, r]) => {
    if (!r || r.at > now() || REM_BUSY[id]) return; REM_BUSY[id] = 1;
    R(`reminders/${u}/${id}`).transaction(c => c ? null : undefined).then(res => {
      if (!res.committed) return;
      if (u === ME) { toast(`⏰ Hatırlatma: ${r.text}`, 5000); notify('⏰ Hatırlatma', r.text, 'rem', true); playMsgSound(); }
      else pushTo(u, { title:'⏰ Hatırlatma', body:r.text, tag:'rem', url:'./' }, { force:true });
    }).catch(() => {}).then(() => delete REM_BUSY[id]);
  }));
}
const draftKey = () => 'dh_draft_' + (ME || '');
function saveDraft(){ lsSet(draftKey(), input.value); }
function loadDraft(){ const d = lsGet(draftKey(), ''); if (d && !input.value) { input.value = d; syncComposer(); } }
const draftText = () => (!CHAT_OPEN && lsGet(draftKey(), '').trim()) || '';
function markListened(m){ if (m.sender !== ME && !((S.listened || {})[m.key] || {})[ME]) R(`listened/${m.key}/${ME}`).set(TS); }
const MILESTONES = [500,1000,2500,5000,7500,10000,15000,20000,25000,30000,40000,50000,75000,100000];
let msInit = false;
function checkMilestones(){
  if (!MSG_LOADED || !S.msDone) return;
  const n = MSGS.filter(m => m.type !== 'system').length, done = S.msDone || {};
  const crossed = MILESTONES.filter(x => n >= x && !done[x]);
  if (!crossed.length) return;
  if (!msInit && Object.keys(done).length === 0) { msInit = true; const o = {}; crossed.forEach(x => o[x] = true); R('milestones').update(o); return; }
  msInit = true;
  const x = crossed[crossed.length - 1];
  R('milestones/' + x).transaction(c => c ? undefined : true).then(r => { if (r.committed) { sysMsg(`🎉 Tebrikler! ${x.toLocaleString('tr-TR')}. mesajınıza ulaştınız 💞`); crossed.slice(0, -1).forEach(y => R('milestones/' + y).set(true)); } });
}
function openDateJump(){
  const first = MSGS[0] ? ymd(new Date(MSGS[0].ts)) : ymd(new Date(now()));
  openSheet(`<h3>📅 Tarihe Git</h3><div class="stack"><input type="date" id="djD" min="${first}" max="${ymd(new Date(now()))}" value="${first}"><button class="btn full" id="djGo">Git</button></div>`, b => {
    $('#djGo', b).onclick = () => { const v = $('#djD', b).value; if (!v) return; const t = parseD(v).getTime(); const m = MSGS.find(x => x.ts >= t && x.type !== 'system'); closeSheet(); if (m) jumpToMsg(m.key); else toast('O tarihten sonra mesaj yok'); };
  });
}

/* =========================================================
   57. SES EFEKTLERİ (kayıt sonrası)
   ========================================================= */
let VOICE_FX = 'normal';
const VFX = { normal:'🎙️ Normal', sincap:'🐿️ Sincap', kalin:'🐻 Kalın', robot:'🤖 Robot', eko:'🏔️ Yankı' };
function renderVfxChips(){ const el = $('#vfxChips'); if (!el) return; el.innerHTML = Object.entries(VFX).map(([k, n]) => `<button class="chip ${VOICE_FX === k ? 'on' : ''}" data-vfx="${k}">${n}</button>`).join(''); }
async function applyVoiceFx(blob, fx){
  if (fx === 'normal') return null;
  const ac = audioCtx(); const buf = await ac.decodeAudioData(await blob.arrayBuffer());
  const rate = fx === 'sincap' ? 1.55 : fx === 'kalin' ? .72 : 1;
  const len = Math.ceil(buf.length / rate) + (fx === 'eko' ? buf.sampleRate : 0);
  const oc = new OfflineAudioContext(1, len, buf.sampleRate), src = oc.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
  let node = src;
  if (fx === 'robot') { const mod = oc.createGain(), osc = oc.createOscillator(); osc.frequency.value = 55; osc.type = 'square'; mod.gain.value = 0; osc.connect(mod.gain); osc.start(); src.connect(mod); node = mod; }
  if (fx === 'eko') { const d = oc.createDelay(1), fb = oc.createGain(), mix = oc.createGain(); d.delayTime.value = .28; fb.gain.value = .42; src.connect(mix); src.connect(d); d.connect(fb); fb.connect(d); d.connect(mix); node = mix; }
  node.connect(oc.destination); src.start();
  const out = await oc.startRendering(), ch = out.getChannelData(0), n = ch.length, wav = new DataView(new ArrayBuffer(44 + n * 2));
  const ws = (o, s2) => { for (let i = 0; i < s2.length; i++) wav.setUint8(o + i, s2.charCodeAt(i)); };
  ws(0, 'RIFF'); wav.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true); wav.setUint32(24, out.sampleRate, true); wav.setUint32(28, out.sampleRate * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true); ws(36, 'data'); wav.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, ch[i])); wav.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
  return { blob:new Blob([wav], { type:'audio/wav' }), dur:Math.max(1, Math.round(n / out.sampleRate)) };
}

/* =========================================================
   58. KAYDEDİLENLER
   ========================================================= */
function openSaved(){
  openPage('🔖 Kaydedilenler', (body, onClean) => {
    let tab = 'star';
    const draw = () => {
      const stars = Object.keys((S.stars || {})[ME] || {}).filter(k => MSG_MAP.has(k)).map(k => MSG_MAP.get(k)).sort((a, b) => b.ts - a.ts);
      const pins = Object.keys(S.pins || {}).filter(k => MSG_MAP.has(k)).map(k => MSG_MAP.get(k)).sort((a, b) => b.ts - a.ts);
      const media = stars.concat(pins).filter((m, i, a) => a.indexOf(m) === i && (m.img || m.gif || m.videoUrl || m.audio || m.stickerUrl));
      const list = tab === 'star' ? stars : tab === 'pin' ? pins : media;
      const item = m => `<button class="sres-item" data-k="${esc(m.key)}">${m.img || m.stickerUrl ? `<img class="sv-thumb" src="${esc(cldThumb(m.img || m.stickerUrl, 120))}" alt="">` : avatar(USERS[m.sender] ? m.sender : PARTNER, 'xs')}<div><small>${m.sender === ME ? 'Sen' : esc(nameOf(m.sender))} · ${fmtShort(m.ts)} ${fmtTime(m.ts)}</small><span>${esc(previewText(m))}</span></div></button>`;
      body.innerHTML = `<div class="seg" id="svTab"><button data-t="star">⭐ Yıldızlı</button><button data-t="pin">📌 Sabitli</button><button data-t="media">🖼️ Medya</button></div>
        ${list.map(item).join('') || '<div class="mut center" style="padding:30px">Burada henüz bir şey yok. Bir mesaja basılı tutup ⭐ Yıldızla ya da 📌 Sabitle diyebilirsin.</div>'}
        <button class="btn sec full" id="svBox" style="margin-top:14px">📦 Ses Kutusu</button>`;
      $$('#svTab button', body).forEach(b => b.classList.toggle('on', b.dataset.t === tab));
      $('#svTab', body).onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } };
      $$('[data-k]', body).forEach(b => b.onclick = () => { const k = b.dataset.k; openChat(); setTimeout(() => jumpToMsg(k), 150); });
      $('#svBox', body).onclick = () => openVoiceBox();
    };
    draw();
  });
}

/* =========================================================
   59. UYGULAMA İÇİ KAMERA
   ========================================================= */
let CAM = null;
function openCamera(onShot, opts = {}){
  if (!navigator.mediaDevices) { toast('Kamera desteklenmiyor'); return; }
  const ov = $('#camOv'); ov.classList.remove('hidden');
  const canVideo = !!(opts.onVideo && window.MediaRecorder);
  ov.innerHTML = `<video id="camV" autoplay playsinline muted></video><div class="cam-top"><button data-c="x">✕</button><span id="camT">${esc(opts.title || '')}</span><button data-c="flip">🔄</button></div>
    <div class="cam-bot">${canVideo ? '<div class="cam-mode" id="camMode"><button data-m="photo" class="on">FOTOĞRAF</button><button data-m="video">VİDEO</button></div>' : ''}<button class="cam-shot" data-c="shot" aria-label="Çek"></button></div>`;
  CAM = { facing:opts.facing || 'environment', stream:null, mode:'photo', rec:null };
  const start = async () => {
    try {
      stopStream(CAM.stream);
      const v1080 = { facingMode:CAM.facing, width:{ ideal:CAM.mode === 'video' ? 1920 : 4096 }, height:{ ideal:CAM.mode === 'video' ? 1080 : 3072 } };
      CAM.stream = await navigator.mediaDevices.getUserMedia({ video:v1080, audio:CAM.mode === 'video' ? { echoCancellation:false, noiseSuppression:false, autoGainControl:false, sampleRate:48000 } : false });
      const v = $('#camV'); v.srcObject = CAM.stream; v.style.transform = CAM.facing === 'user' ? 'scaleX(-1)' : 'none'; await v.play().catch(() => {});
    } catch(e) { toast('Kamera izni gerekli'); closeCamera(); }
  };
  start();
  const recVideo = () => {
    if (CAM.rec) { CAM.rec.stop(); return; }
    const mt = ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    const r = new MediaRecorder(CAM.stream, Object.assign({ videoBitsPerSecond:6000000, audioBitsPerSecond:128000 }, mt ? { mimeType:mt } : {})), ch = [], t0 = Date.now();
    CAM.rec = r; r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    r.onstop = () => { clearInterval(CAM && CAM.iv); const type = r.mimeType || mt || 'video/webm'; const f = new File([new Blob(ch, { type })], 'video.' + (type.includes('mp4') ? 'mp4' : 'webm'), { type }); closeCamera(); if (Date.now() - t0 > 700) opts.onVideo(f); };
    r.start(500); $('.cam-shot', ov).classList.add('rec'); vibrate(20);
    CAM.iv = setInterval(() => { const t = $('#camT'); if (t) t.textContent = '🔴 ' + fmtDur((Date.now() - t0) / 1000); if (Date.now() - t0 > 10 * 60e3 && CAM.rec) CAM.rec.stop(); }, 250);
  };
  ov.onclick = async e => {
    const md = e.target.closest('[data-m]'); if (md && CAM && !CAM.rec) { CAM.mode = md.dataset.m; $$('#camMode button', ov).forEach(x => x.classList.toggle('on', x === md)); start(); return; }
    const b = e.target.closest('[data-c]'); if (!b || !CAM) return;
    if (b.dataset.c === 'x') { if (CAM.rec) { CAM.rec.onstop = null; try { CAM.rec.stop(); } catch(err){} } closeCamera(); }
    if (b.dataset.c === 'flip' && !CAM.rec) { CAM.facing = CAM.facing === 'user' ? 'environment' : 'user'; start(); }
    if (b.dataset.c === 'shot') {
      if (CAM.mode === 'video') { recVideo(); return; }
      vibrate(20);
      // Mümkünse gerçek fotoğraf çek (telefonun tam çözünürlüğü); olmazsa görüntü karesi
      if (opts.photo && window.ImageCapture && CAM.facing !== 'user') {
        try { const tr = CAM.stream.getVideoTracks()[0], blob = await new ImageCapture(tr).takePhoto(); closeCamera(); onShot(new File([blob], 'kamera.jpg', { type:blob.type || 'image/jpeg' })); return; } catch(err){}
      }
      const c = grabFrame($('#camV'), CAM.facing === 'user'); closeCamera(); onShot(c);
    }
  };
}
function grabFrame(v, mirror){
  const c = document.createElement('canvas'); c.width = v.videoWidth || 720; c.height = v.videoHeight || 1280;
  const x = c.getContext('2d'); if (mirror) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(v, 0, 0, c.width, c.height); return c;
}
function closeCamera(){ if (CAM) { clearInterval(CAM.iv); stopStream(CAM.stream); } CAM = null; const ov = $('#camOv'); ov.classList.add('hidden'); ov.innerHTML = ''; }

/* =========================================================
   60. FOTOĞRAF DÜZENLEYİCİ (kırp, filtre, yazı, çizim)
   ========================================================= */
const ED_FILTERS = { normal:['Normal', 'none'], sicak:['Sıcak', 'sepia(.25) saturate(1.3) brightness(1.05)'], soguk:['Soğuk', 'hue-rotate(-12deg) saturate(.9) brightness(1.05)'], sb:['S/B', 'grayscale(1) contrast(1.1)'], vintage:['Vintage', 'sepia(.55) contrast(.95) brightness(1.05)'], parlak:['Parlak', 'brightness(1.15) contrast(1.1) saturate(1.2)'], pembe:['Pembe', 'sepia(.2) hue-rotate(-25deg) saturate(1.4)'], dram:['Dram', 'contrast(1.35) saturate(.8)'] };
const ED_CROPS = { orj:['Orijinal', 0], kare:['1:1', 1], dikey:['4:5', .8], hikaye:['9:16', .5625] };
async function sourceToCanvas(src){
  if (src instanceof HTMLCanvasElement) return src;
  const im = await loadImage(src), sc = Math.min(1, 4096 / Math.max(im.width, im.height)), c = document.createElement('canvas');
  c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
}
async function openEditor(src, onDone, opts = {}){
  const base = await sourceToCanvas(src);
  const ov = $('#edOv'); ov.classList.remove('hidden');
  const E = { filter:'normal', crop:'orj', mode:'none', color:'#ffffff', strokes:[], texts:[], drag:null };
  ov.innerHTML = `<div class="ed-top"><button data-e="x">✕</button><span>Düzenle</span><button data-e="undo">↶</button></div>
    <div class="ed-stage"><canvas id="edC"></canvas></div>
    <div class="ed-tools" id="edTools"></div>
    <div class="ed-modes"><button data-m="crop">✂️ Kırp</button><button data-m="filter">🎨 Filtre</button><button data-m="text">🔤 Yazı</button><button data-m="draw">✏️ Çiz</button></div>
    <div class="ed-send">${opts.sendLabels ? opts.sendLabels.map((l, i) => `<button class="btn ${i ? 'sec' : 'pink'}" data-send="${i}">${l}</button>`).join('') : '<button class="btn pink" data-send="0">Kaydet</button>'}</div>`;
  const cv = $('#edC'), ctx = cv.getContext('2d');
  const cropRect = () => { const r = ED_CROPS[E.crop][1], W = base.width, H = base.height; if (!r) return [0, 0, W, H]; let w = W, h = W / r; if (h > H) { h = H; w = H * r; } return [(W - w) / 2, (H - h) / 2, w, h]; };
  const render = () => {
    const [sx, sy, sw, sh] = cropRect(); cv.width = Math.round(sw); cv.height = Math.round(sh);
    ctx.filter = ED_FILTERS[E.filter][1]; ctx.drawImage(base, sx, sy, sw, sh, 0, 0, cv.width, cv.height); ctx.filter = 'none';
    E.strokes.forEach(s => { ctx.strokeStyle = s.c; ctx.lineWidth = s.w * cv.width; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); s.p.forEach(([x, y], i) => i ? ctx.lineTo(x * cv.width, y * cv.height) : ctx.moveTo(x * cv.width, y * cv.height)); ctx.stroke(); });
    E.texts.forEach(t => { const fs = t.s * cv.width; ctx.font = `800 ${fs}px -apple-system,Segoe UI,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(t.t).width; ctx.fillStyle = t.bg ? 'rgba(0,0,0,.45)' : 'transparent'; if (t.bg) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(t.x * cv.width - w / 2 - fs * .3, t.y * cv.height - fs * .7, w + fs * .6, fs * 1.4, fs * .3) : ctx.rect(t.x * cv.width - w / 2 - fs * .3, t.y * cv.height - fs * .7, w + fs * .6, fs * 1.4); ctx.fill(); } ctx.fillStyle = t.c; ctx.lineWidth = fs * .08; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(t.t, t.x * cv.width, t.y * cv.height); ctx.fillText(t.t, t.x * cv.width, t.y * cv.height); });
  };
  const COLORS = ['#ffffff','#000000','#ff3d7f','#ffd36e','#2fb36d','#0aa2ff','#8b6cff','#ff7a45'];
  const tools = () => {
    const el = $('#edTools'); $$('.ed-modes button').forEach(b => b.classList.toggle('on', b.dataset.m === E.mode));
    if (E.mode === 'crop') el.innerHTML = Object.entries(ED_CROPS).map(([k, [n]]) => `<button class="chip ${E.crop === k ? 'on' : ''}" data-crop="${k}">${n}</button>`).join('');
    else if (E.mode === 'filter') el.innerHTML = Object.entries(ED_FILTERS).map(([k, [n]]) => `<button class="chip ${E.filter === k ? 'on' : ''}" data-flt="${k}">${n}</button>`).join('');
    else if (E.mode === 'text') el.innerHTML = `<button class="chip" data-addtext="1">➕ Yazı ekle</button>${COLORS.map(c => `<button class="ed-col ${E.color === c ? 'on' : ''}" data-col="${c}" style="background:${c}"></button>`).join('')}<span class="mut small">Yazıyı sürükleyebilirsin</span>`;
    else if (E.mode === 'draw') el.innerHTML = COLORS.map(c => `<button class="ed-col ${E.color === c ? 'on' : ''}" data-col="${c}" style="background:${c}"></button>`).join('') + '<span class="mut small">Parmağınla çiz</span>';
    else el.innerHTML = '';
  };
  render(); tools();
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.onpointerdown = e => {
    const p = pt(e); cv.setPointerCapture(e.pointerId);
    if (E.mode === 'draw') { E.cur = { c:E.color, w:.012, p:[p] }; E.strokes.push(E.cur); render(); }
    else { const t = E.texts.slice().reverse().find(t2 => Math.abs(t2.x - p[0]) < .25 && Math.abs(t2.y - p[1]) < .06); if (t) E.drag = { t, dx:t.x - p[0], dy:t.y - p[1] }; }
  };
  cv.onpointermove = e => { const p = pt(e); if (E.cur) { E.cur.p.push(p); render(); } else if (E.drag) { E.drag.t.x = p[0] + E.drag.dx; E.drag.t.y = p[1] + E.drag.dy; render(); } };
  cv.onpointerup = cv.onpointercancel = () => { E.cur = null; E.drag = null; };
  ov.onclick = async e => {
    const m = e.target.closest('[data-m]'); if (m) { E.mode = E.mode === m.dataset.m ? 'none' : m.dataset.m; tools(); return; }
    const cr = e.target.closest('[data-crop]'); if (cr) { E.crop = cr.dataset.crop; render(); tools(); return; }
    const fl = e.target.closest('[data-flt]'); if (fl) { E.filter = fl.dataset.flt; render(); tools(); return; }
    const co = e.target.closest('[data-col]'); if (co) { E.color = co.dataset.col; tools(); return; }
    if (e.target.closest('[data-addtext]')) { const t = prompt('Yazı'); if (t && t.trim()) { E.texts.push({ t:t.trim().slice(0, 60), x:.5, y:.5, s:.07, c:E.color, bg:E.color === '#ffffff' }); render(); } return; }
    const a = e.target.closest('[data-e]');
    if (a && a.dataset.e === 'x') closeEditor();
    if (a && a.dataset.e === 'undo') { if (E.strokes.length) E.strokes.pop(); else E.texts.pop(); render(); }
    const s = e.target.closest('[data-send]');
    if (s) { const dirty = E.filter !== 'normal' || E.crop !== 'orj' || E.strokes.length || E.texts.length; if (!dirty && src instanceof Blob) { closeEditor(); onDone(src instanceof File ? src : new File([src], 'foto.jpg', { type:src.type || 'image/jpeg' }), +s.dataset.send); return; } render(); const blob = await canvasBlob(cv, 'image/jpeg', .95); closeEditor(); onDone(new File([blob], 'foto.jpg', { type:'image/jpeg' }), +s.dataset.send); }
  };
}
function closeEditor(){ const ov = $('#edOv'); ov.classList.add('hidden'); ov.innerHTML = ''; }
async function sendEditedPhoto(file, choice){
  if (choice === 1) { sendOnce(file); return; }
  await sendImageFile(file);
}
const EDIT_SEND = ['Gönder ➤', '📸 Tek seferlik'];

/* =========================================================
   61. AYNI AN (BeReal tarzı)
   ========================================================= */
function aynianTime(ds){ let h = 0; for (const ch of ds + 'aynian') h = (h * 31 + ch.charCodeAt(0)) >>> 0; const min = 10 * 60 + (h % (11 * 60)); return { h:Math.floor(min / 60), m:min % 60 }; }
function aynianAt(ds){ const t = aynianTime(ds), d = parseD(ds); d.setHours(t.h, t.m, 0, 0); return d.getTime(); }
const AYNIAN_WIN = 2 * 60e3;
let aynianNotified = null;
function aynianTick(){
  const ds = ymd(new Date(now())), at = aynianAt(ds), d = (S.aynian || {})[ds] || {};
  if (now() >= at && now() < at + 60e3 && aynianNotified !== ds) {
    aynianNotified = ds;
    if (!d[ME]) { toast('⚡ Aynı An! 2 dakikan var — hemen çek!', 6000); notify('⚡ Aynı An!', 'İkinizin de 2 dakikası var 📸', 'aynian', true); vibrate([200,100,200,100,400]); playMsgSound(); }
    R(`aynian/${ds}/_n`).transaction(c => c ? undefined : true).then(r => { if (r.committed) pushTo(PARTNER, { title:'⚡ Aynı An!', body:'2 dakikan var, hemen fotoğraf çek 📸', tag:'aynian', url:'./' }, { force:true }); });
  }
  if ($('#hub').classList.contains('active')) renderAynianCard();
}
function renderAynianCard(){
  const el = $('#aynianCard'); if (!el || !ME) return;
  const ds = ymd(new Date(now())), at = aynianAt(ds), d = (S.aynian || {})[ds] || {}, open = now() >= at;
  const left = at + AYNIAN_WIN - now();
  let h = `<div class="card-h"><span>⚡ Aynı An</span><small>${open ? (left > 0 ? '🔴 şimdi! ' + fmtDur(left / 1000) : 'bugünkü an geçti') : 'bugün sürpriz bir saatte'}</small></div>`;
  if (!open) h += `<p class="mut small">Bugün gün içinde rastgele bir anda ikinize de haber gelecek; 2 dakika içinde arka ve ön kamerayla aynı anda çekeceksiniz.</p>`;
  else if (!d.arda && !d.yagmur) h += `<p class="mut small">${left > 0 ? 'Şimdi! İkiniz de 2 dakika içinde çekin.' : 'Bugünkü anı kaçırdınız ama geç de olsa paylaşabilirsiniz.'}</p><button class="btn pink full" data-act="aynian">📸 ${left > 0 ? 'Şimdi Çek!' : 'Geç de olsa çek'}</button>`;
  else h += `<div class="an-row">${['arda','yagmur'].map(u => { const x = d[u]; const blur = u !== ME && !d[ME]; return `<div class="an-it">${x ? `<img src="${esc(x.url)}" class="${blur ? 'blur' : ''}" alt="">` : '<div class="an-empty">⏳</div>'}<small>${esc(nameOf(u))}${x ? (x.late ? ' · ⏰ geç' : ' · ⚡ zamanında') : ''}</small></div>`; }).join('')}</div>${!d[ME] ? `<button class="btn pink full" data-act="aynian">📸 ${left > 0 ? 'Şimdi Çek!' : 'Geç de olsa çek'}</button>` : d[PARTNER] ? '' : `<p class="mut small center">${esc(nameOf(PARTNER))} bekleniyor…</p>`}${!d[ME] && d[PARTNER] ? '<p class="mut small center">Onunkini görmek için sen de çek 😉</p>' : ''}`;
  el.innerHTML = h;
}
$('#aynianCard').addEventListener('click', e => { if (e.target.closest('[data-act="aynian"]')) captureAynian(); const img = e.target.closest('.an-it img:not(.blur)'); if (img) { $('#lightbox img').src = img.src; $('#lightbox').classList.add('show'); } });
async function captureAynian(){
  if (!navigator.mediaDevices) return;
  const ds = ymd(new Date(now())), late = now() > aynianAt(ds) + AYNIAN_WIN;
  openCamera(async back => {
    toast('🤳 Şimdi ön kamera…', 2500);
    setTimeout(() => openCamera(async front => {
      const c = document.createElement('canvas'), W = Math.min(2048, back.width || 1600), H = Math.round(W * back.height / back.width); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(back, 0, 0, W, H);
      const fw = W * .32, fh = fw * front.height / front.width, m = W * .04;
      x.save(); x.beginPath(); x.roundRect ? x.roundRect(m, m, fw, fh, 24) : x.rect(m, m, fw, fh); x.clip(); x.drawImage(front, m, m, fw, fh); x.restore();
      x.lineWidth = 6; x.strokeStyle = '#000'; x.beginPath(); x.roundRect ? x.roundRect(m, m, fw, fh, 24) : x.rect(m, m, fw, fh); x.stroke();
      toast('⚡ Yükleniyor…', 20000);
      try { const url = await cloudUpload(new File([await canvasBlob(c, 'image/jpeg', .92)], 'aynian.jpg', { type:'image/jpeg' })); await R(`aynian/${ds}/${ME}`).set({ url, ts:TS, late }); toast('⚡ Aynı An paylaşıldı'); }
      catch(e) { toast('Yüklenemedi: ' + e.message); }
    }, { facing:'user', title:'🤳 Ön kamera' }), 400);
  }, { facing:'environment', title:'📷 Arka kamera' });
}

/* =========================================================
   62. KOLAJ YAPICI
   ========================================================= */
const COLLAGE_LAYOUTS = { iki:{ n:'2 yan yana', k:2 }, uc:{ n:'1 + 2', k:3 }, dort:{ n:'2 × 2', k:4 }, alti:{ n:'2 × 3', k:6 }, kalp:{ n:'💗 Kalp', k:4 } };
function collageRects(l, W, H){
  const g = 8;
  if (l === 'iki') return [[0, 0, W / 2 - g / 2, H], [W / 2 + g / 2, 0, W / 2 - g / 2, H]];
  if (l === 'uc') return [[0, 0, W, H / 2 - g / 2], [0, H / 2 + g / 2, W / 2 - g / 2, H / 2 - g / 2], [W / 2 + g / 2, H / 2 + g / 2, W / 2 - g / 2, H / 2 - g / 2]];
  if (l === 'alti') { const r = []; for (let i = 0; i < 6; i++) r.push([(i % 2) * (W / 2 + g / 2), Math.floor(i / 2) * (H / 3 + g / 3), W / 2 - g / 2, H / 3 - g * 2 / 3]); return r; }
  const r = []; for (let i = 0; i < 4; i++) r.push([(i % 2) * (W / 2 + g / 2), Math.floor(i / 2) * (H / 2 + g / 2), W / 2 - g / 2, H / 2 - g / 2]); return r;
}
function openCollage(){
  openPage('🧩 Kolaj Yapıcı', body => {
    let files = [], layout = 'dort', bg = '#ffffff';
    const draw = async () => {
      body.innerHTML = `<label class="btn pink full">🖼️ Fotoğraf Seç (2–6)<input type="file" id="clF" accept="image/*" multiple hidden></label>
        <div class="seg" id="clL" style="margin-top:10px">${Object.entries(COLLAGE_LAYOUTS).map(([k, v]) => `<button data-l="${k}" class="${k === layout ? 'on' : ''}">${v.n}</button>`).join('')}</div>
        <div class="row" style="margin-bottom:10px"><span class="mut small">Kenar:</span>${['#ffffff','#000000','#ffd6e5','#e6ddff'].map(c => `<button class="ed-col ${bg === c ? 'on' : ''}" data-bg="${c}" style="background:${c}"></button>`).join('')}</div>
        <canvas id="clC" class="cl-canvas"></canvas>
        ${files.length ? '<div class="row2" style="margin-top:10px"><button class="btn pink" id="clSend">💬 Sohbete Gönder</button><button class="btn sec" id="clSave">🖼️ Albüme Kaydet</button></div>' : '<p class="mut small center">Fotoğraf seçince kolaj burada oluşacak.</p>'}`;
      $('#clF', body).onchange = e => { files = [...e.target.files].slice(0, 6); draw(); };
      $('#clL', body).onclick = e => { const b = e.target.closest('[data-l]'); if (b) { layout = b.dataset.l; draw(); } };
      $$('[data-bg]', body).forEach(b => b.onclick = () => { bg = b.dataset.bg; draw(); });
      if (!files.length) return;
      const imgs = await Promise.all(files.map(f => loadImage(f))), c = $('#clC', body), W = 2048, H = 2048; c.width = W; c.height = H;
      const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      const P = 24, rects = collageRects(layout, W - P * 2, H - P * 2);
      if (layout === 'kalp') { x.save(); x.beginPath(); x.moveTo(W / 2, H * .3); x.bezierCurveTo(W * .2, -H * .05, -W * .25, H * .45, W / 2, H * .95); x.bezierCurveTo(W * 1.25, H * .45, W * .8, -H * .05, W / 2, H * .3); x.closePath(); x.clip(); }
      rects.forEach((r, i) => { const im = imgs[i % imgs.length]; const [rx, ry, rw, rh] = [r[0] + P, r[1] + P, r[2], r[3]]; const s = Math.max(rw / im.width, rh / im.height), sw = rw / s, sh = rh / s; x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, rx, ry, rw, rh); });
      if (layout === 'kalp') x.restore();
      const out = async () => new File([await canvasBlob(c, 'image/jpeg', .93)], 'kolaj.jpg', { type:'image/jpeg' });
      $('#clSend', body).onclick = async () => { toast('Gönderiliyor…', 20000); try { const url = await cloudUpload(await out()); sendMsg({ type:'image', imageUrl:url, text:'' }); toast('🧩 Kolaj gönderildi'); } catch(e) { toast('Hata: ' + e.message); } };
      $('#clSave', body).onclick = async () => { toast('Kaydediliyor…', 20000); try { const url = await cloudUpload(await out()); R('memories').push({ img:url, caption:'Kolaj 🧩', date:ymd(new Date(now())), by:ME, ts:TS }); toast('🖼️ Albüme eklendi'); } catch(e) { toast('Hata: ' + e.message); } };
    };
    draw();
  });
}

/* =========================================================
   63. GÜNLÜK FOTOĞRAF YARIŞMASI
   ========================================================= */
const PHOTO_THEMES = ['Kırmızı bir şey ❤️','Bugünkü kahven/çayın ☕','Gökyüzü ☁️','En sevdiğin köşe 🛋️','Ayakkabıların 👟','Bir çiçek 🌸','Pencereden manzara 🪟','Yemeğin 🍽️','Gülümsemen 😊','Mavi bir şey 💙','Sevdiğin bir kitap 📚','Gün batımı 🌅','Bir hayvan 🐾','Komik bir yüz ifadesi 🤪','Sarı bir şey 💛','Çalışma masan 💻','Gölgen 👤','Bir kalp şekli bulabilir misin? 💗','Bugünkü kıyafetin 👕','Yağmur ya da su 💧','Seni gülümseten bir şey ✨','Bir anahtar 🔑','En sevdiğin kupa ☕','Gece ışıkları 🌃','Elinin fotoğrafı ✋','Bir yazı ya da tabela 🪧','Yeşil bir şey 🌿','Tatlı bir şey 🍫','Beni hatırlatan bir şey 🫶','Bugünün en güzel anı 📸'];
function photoTheme(ds){ const [y, m, d] = ds.split('-').map(Number); const n = Math.round(Date.UTC(y, m - 1, d) / 864e5); return PHOTO_THEMES[((n * 7) % PHOTO_THEMES.length + PHOTO_THEMES.length) % PHOTO_THEMES.length]; }
function openPhotoChallenge(){
  openPage('📸 Günün Fotoğrafı', (body, onClean) => {
    const ref = R('photoch'); let d = {};
    const draw = () => {
      const T = ymd(new Date(now())), t = d[T] || {}, mine = t[ME], his = t[PARTNER];
      const tot = u => Object.values(d).reduce((s2, day) => s2 + ((day[u] || {}).stars || 0), 0);
      const past = Object.keys(d).filter(k => k < T).sort().reverse().slice(0, 10);
      const card = (u, x, hide) => `<div class="an-it">${x ? `<img src="${esc(x.url)}" class="${hide ? 'blur' : ''}" alt="">` : '<div class="an-empty">📷</div>'}<small>${esc(nameOf(u))}${x && x.stars ? ' · ' + '⭐'.repeat(x.stars) : ''}</small></div>`;
      body.innerHTML = `<div class="dq-card"><small>${fmtDate(today0())}</small><p>${esc(photoTheme(T))}</p></div>
        <div class="scores"><div class="score">${avatar('arda', 'sm')}<span>Arda</span><b>${tot('arda')}⭐</b></div><div class="score">${avatar('yagmur', 'sm')}<span>Yağmur</span><b>${tot('yagmur')}⭐</b></div></div>
        <div class="an-row">${card(ME, mine, false)}${card(PARTNER, his, !mine)}</div>
        ${!mine ? '<div class="row2"><button class="btn pink" id="pcCam">📷 Çek</button><label class="btn sec">🖼️ Galeri<input type="file" id="pcF" accept="image/*" hidden></label></div>' : ''}
        ${mine && his && !his.stars ? `<div class="card" style="margin-top:12px"><div class="card-h">${esc(GEN[PARTNER])} fotoğrafına puan ver</div><div class="stars">${[1,2,3,4,5].map(i => `<button data-star="${i}">⭐</button>`).join('')}</div></div>` : ''}
        ${!mine && his ? '<p class="mut small center">Onunkini görmek için sen de çek 😉</p>' : ''}
        ${past.length ? '<div class="section-title" style="padding:16px 0 6px">Önceki günler</div>' + past.map(k => { const x = d[k] || {}; return `<div class="card"><small class="mut">${fmtDate(parseD(k))} · ${esc(photoTheme(k))}</small><div class="an-row" style="margin-top:8px">${card('arda', x.arda, false)}${card('yagmur', x.yagmur, false)}</div></div>`; }).join('') : ''}`;
      const up = async f => { toast('Yükleniyor…', 20000); try { const url = await cloudUpload(f); ref.child(`${T}/${ME}`).set({ url, ts:TS }); toast('📸 Paylaşıldı'); } catch(e) { toast('Hata: ' + e.message); } };
      const cam = $('#pcCam', body); if (cam) cam.onclick = () => openCamera(c => openEditor(c, f => up(f), { sendLabels:['Paylaş'] }), { title:photoTheme(T) });
      const fi = $('#pcF', body); if (fi) fi.onchange = e => { const f = e.target.files[0]; if (f) openEditor(f, f2 => up(f2), { sendLabels:['Paylaş'] }); };
      $$('[data-star]', body).forEach(b => b.onclick = () => { ref.child(`${T}/${PARTNER}/stars`).set(+b.dataset.star); confetti(['⭐'], 12); });
      $$('.an-it img:not(.blur)', body).forEach(im => im.onclick = () => { $('#lightbox img').src = im.src; $('#lightbox').classList.add('show'); });
    };
    const cb = ref.limitToLast(14).on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   64. GENEL LİSTE SAYFASI YARDIMCISI
   ========================================================= */
function simpleListPage(cfg){
  // cfg: { title, path, intro, fields:[{k,ph,type,max}], render(id,v,mine), sort, addLabel, empty }
  openPage(cfg.title, (body, onClean) => {
    const ref = R(cfg.path); let data = {};
    const draw = () => {
      const list = Object.entries(data).filter(([, v]) => v && typeof v === 'object').sort(cfg.sort || ((a, b) => (b[1].ts || 0) - (a[1].ts || 0)));
      body.innerHTML = (cfg.intro ? `<p class="mut small center" style="margin-bottom:12px">${cfg.intro}</p>` : '') +
        `<div class="stack" style="margin-bottom:12px">${cfg.fields.map(f => f.type === 'textarea' ? `<textarea class="slf" data-k="${f.k}" rows="${f.rows || 3}" maxlength="${f.max || 300}" placeholder="${esc(f.ph)}"></textarea>` : f.type === 'select' ? `<div class="seg slf" data-k="${f.k}" data-v="${f.opts[0][0]}">${f.opts.map(([v, n], i) => `<button data-o="${esc(v)}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>` : `<input class="slf" data-k="${f.k}" type="${f.type || 'text'}" maxlength="${f.max || 100}" placeholder="${esc(f.ph)}" ${f.type === 'date' ? `value="${ymd(new Date(now()))}"` : ''}>`).join('')}
        <button class="btn pink full" id="slAdd">${cfg.addLabel || '➕ Ekle'}</button></div>
        <div id="slList">${list.map(([id, v]) => cfg.render(id, v, v.by === ME)).join('') || `<div class="mut center" style="padding:24px">${cfg.empty || 'Henüz bir şey yok.'}</div>`}</div>`;
      $$('.seg.slf', body).forEach(sg => sg.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; sg.dataset.v = b.dataset.o; $$('button', sg).forEach(x => x.classList.toggle('on', x === b)); });
      $('#slAdd', body).onclick = async () => {
        const o = { by:ME, ts:TS };
        for (const el of $$('.slf', body)) o[el.dataset.k] = el.classList.contains('seg') ? el.dataset.v : el.value.trim();
        const req = cfg.fields.find(f => f.req && !o[f.k]); if (req) { toast(req.ph + ' gerekli'); return; }
        if (cfg.before && (await cfg.before(o)) === false) return;
        ref.push(o); toast('Eklendi ✓');
      };
      if (cfg.bind) cfg.bind(body, ref, data);
    };
    const cb = ref.on('value', s => { data = s.val() || {}; const typing = $$('.slf', body).some(el => el.value && el.value.trim()); if (!typing) draw(); else if (cfg.bind) { $('#slList', body).innerHTML = Object.entries(data).filter(([, v]) => v && typeof v === 'object').sort(cfg.sort || ((a, b) => (b[1].ts || 0) - (a[1].ts || 0))).map(([id, v]) => cfg.render(id, v, v.by === ME)).join(''); cfg.bind(body, ref, data); } });
    onClean(() => ref.off('value', cb));
  });
}
const delBtn = (id, mine) => mine ? `<button class="bk-x" data-rm="${esc(id)}">✕</button>` : '';
const bindDel = (body, ref) => $$('[data-rm]', body).forEach(b => armConfirm(b, () => ref.child(b.dataset.rm).remove(), '?'));

/* =========================================================
   65. SEVGİ DİLİ TESTİ
   ========================================================= */
const LL = { s:['💬','Onay Sözleri'], z:['⏳','Kaliteli Zaman'], h:['🎁','Hediye Almak'], y:['🤲','Hizmet Eylemleri'], t:['🫂','Fiziksel Temas'] };
const LL_Q = [['s','Bana "seninle gurur duyuyorum" demesi','z','Benimle telefonu bırakıp sohbet etmesi'],['h','Sürpriz küçük bir hediye','t','Uzun uzun sarılması'],['y','İşlerimde bana yardım etmesi','s','Bana iltifat etmesi'],['z','Birlikte yürüyüşe çıkmak','h','Beni düşünüp bir şey alması'],['t','El ele tutuşmak','y','Ben yorgunken yemek hazırlaması'],['s','Sevgi dolu bir mesaj','t','Yanaktan bir öpücük'],['h','Özel günleri hatırlayıp hediye vermesi','z','Bütün gününü bana ayırması'],['y','Benim için sıra beklemesi','z','Birlikte bir film izlemek'],['t','Yanımda oturup başını omzuma koyması','s','"Seni seviyorum" demesi'],['h','Gezdiği yerden bana hatıra getirmesi','y','Bozuk bir şeyimi tamir etmesi'],['z','Derin bir sohbet','t','Masaj yapması'],['s','Başkalarının yanında beni övmesi','h','Uzun zamandır istediğim şeyi alması'],['y','Ben hastayken bana bakması','t','Saçlarımla oynaması'],['z','Ortak bir hobi yapmak','s','El yazısıyla mektup yazması'],['h','Çiçek getirmesi','y','Sabah kahvemi hazırlaması']];
function openLoveLang(){
  openPage('💞 Sevgi Dili Testi', (body, onClean) => {
    const ref = R('lovelang'); let d = {}, ans = [];
    const res = sc => { const tot = Object.values(sc).reduce((a, b) => a + b, 0) || 1; return Object.entries(LL).map(([k, [e, n]]) => ({ k, e, n, v:sc[k] || 0, p:Math.round((sc[k] || 0) / tot * 100) })).sort((a, b) => b.v - a.v); };
    const draw = () => {
      if (ans.length < LL_Q.length && (!d[ME] || ans.length)) {
        const q = LL_Q[ans.length];
        body.innerHTML = `<div class="status-pill mine">${ans.length + 1} / ${LL_Q.length}</div><div class="dq-card"><p>Hangisi seni daha çok sevildiğini hissettirir?</p></div><div class="vs"><button data-a="0">${esc(q[1])}</button><div class="or">ya da</div><button data-a="1">${esc(q[3])}</button></div>`;
        $$('[data-a]', body).forEach(b => b.onclick = () => { ans.push(q[+b.dataset.a * 2]); if (ans.length === LL_Q.length) { const sc = {}; ans.forEach(k => sc[k] = (sc[k] || 0) + 1); ref.child(ME).set(sc); ans = []; } draw(); });
        return;
      }
      const block = u => d[u] ? `<div class="card"><div class="card-h">${avatar(u, 'xs')} ${esc(nameOf(u))} <small>baskın dil: ${res(d[u])[0].e} ${res(d[u])[0].n}</small></div>${res(d[u]).map(r => `<div class="ll-row"><span>${r.e} ${r.n}</span><div class="pbar"><i style="width:${r.p}%"></i></div><b>%${r.p}</b></div>`).join('')}</div>` : `<div class="card mut">${esc(nameOf(u))} henüz testi çözmedi.</div>`;
      const tip = d[ME] && d[PARTNER] ? `<div class="dq-note">💡 ${esc(nameOf(PARTNER))} en çok <b>${res(d[PARTNER])[0].n.toLocaleLowerCase('tr-TR')}</b> ile sevildiğini hissediyor. ${({ s:'Ona sık sık güzel sözler söyle.', z:'Telefonları bırakıp ona zaman ayır.', h:'Küçük sürprizler onu çok mutlu eder.', y:'Ona işlerinde yardım et.', t:'Sarılmayı, dokunmayı ihmal etme.' })[res(d[PARTNER])[0].k]}</div>` : '';
      body.innerHTML = block(ME) + block(PARTNER) + tip + '<button class="btn sec full" id="llRe">🔄 Testi Yeniden Çöz</button>';
      $('#llRe', body).onclick = () => { ans = []; d[ME] = null; draw(); };
    };
    const cb = ref.on('value', s => { d = s.val() || {}; if (!ans.length) draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   66. İSTEK LİSTESİ (açık), HAYAL PANOSU, TARİF, RÜYA, TEŞEKKÜR, İLKLER
   ========================================================= */
function openWishlist(){
  openPage('🛍️ İstek Listelerimiz', (body, onClean) => {
    const ref = R('wishlist'); let d = {}, tab = ME;
    const draw = () => {
      const list = Object.entries(d[tab] || {}).filter(([, v]) => v && v.text).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0)), mine = tab === ME;
      body.innerHTML = `<div class="seg" id="wlTab"><button data-u="${ME}">Benim listem</button><button data-u="${PARTNER}">${esc(GEN[PARTNER])} listesi</button></div>
        ${mine ? `<div class="stack" style="margin-bottom:12px"><input id="wlT" maxlength="80" placeholder="İstediğin şey"><div class="row"><input id="wlL" placeholder="Bağlantı (isteğe bağlı)"><input id="wlP" placeholder="₺" inputmode="numeric" style="width:90px"></div><button class="btn pink full" id="wlAdd">➕ Listeme Ekle</button></div>` : `<p class="mut small center">"🎁 Ben alacağım" dersen ${esc(nameOf(PARTNER))} bunu görmez — sürpriz bozulmaz 🤫</p>`}
        ${list.map(([id, v]) => `<div class="bk"><span class="qn">🎁</span><div><span>${esc(v.text)}</span><small>${v.price ? '₺' + esc(v.price) + ' · ' : ''}${v.link ? `<a href="${esc(v.link)}" target="_blank" rel="noopener">bağlantı</a> · ` : ''}${fmtShort(v.ts)}${!mine && v.res ? (v.res === ME ? ' · ✅ sen alacaksın' : '') : ''}</small></div>${mine ? `<button class="bk-x" data-rm="${esc(id)}">✕</button>` : `<button class="mini-btn" data-res="${esc(id)}">${v.res === ME ? 'Vazgeç' : '🎁 Ben alacağım'}</button>`}</div>`).join('') || '<div class="mut center" style="padding:24px">Liste boş.</div>'}`;
      $$('#wlTab button', body).forEach(b => b.classList.toggle('on', b.dataset.u === tab));
      $('#wlTab', body).onclick = e => { const b = e.target.closest('[data-u]'); if (b) { tab = b.dataset.u; draw(); } };
      const add = $('#wlAdd', body); if (add) add.onclick = () => { const t = $('#wlT', body).value.trim(); if (!t) return; let l = $('#wlL', body).value.trim(); if (l && !/^https?:\/\//.test(l)) l = 'https://' + l; ref.child(ME).push({ text:t, link:l || null, price:$('#wlP', body).value.trim() || null, ts:TS }); };
      $$('[data-rm]', body).forEach(b => armConfirm(b, () => ref.child(`${ME}/${b.dataset.rm}`).remove(), '?'));
      $$('[data-res]', body).forEach(b => b.onclick = () => { const v = (d[PARTNER] || {})[b.dataset.res]; ref.child(`${PARTNER}/${b.dataset.res}/res`).set(v.res === ME ? null : ME); });
    };
    const cb = ref.on('value', s => { d = s.val() || {}; const t = $('#wlT', body); if (!t || !t.value) draw(); });
    onClean(() => ref.off('value', cb));
  });
}
const DREAM_CATS = [['ev','🏡 Ev'],['seyahat','✈️ Seyahat'],['biz','💞 Biz'],['kariyer','🎓 Kariyer'],['eglence','🎉 Eğlence']];
function openVision(){
  simpleListPage({ title:'🌠 Hayal Panomuz', path:'vision', intro:'Gelecekte birlikte yapmak istediklerimiz. Fotoğraf eklersen pano daha güzel olur ✨',
    fields:[{ k:'title', ph:'Hayalin (ör. Kapadokya’da balon)', req:true }, { k:'cat', type:'select', opts:DREAM_CATS }],
    addLabel:'🌠 Panoya As',
    render:(id, v, mine) => `<div class="vision-card ${v.done ? 'done' : ''}">${v.img ? `<img src="${esc(v.img)}" alt="">` : ''}<div><small>${(DREAM_CATS.find(c => c[0] === v.cat) || ['', '✨'])[1]} · ${esc(nameOf(v.by))}</small><b>${esc(v.title)}</b></div><div class="vc-btns"><label class="mini-btn">📷<input type="file" accept="image/*" data-vimg="${esc(id)}" hidden></label><button class="mini-btn" data-vdone="${esc(id)}">${v.done ? '↩️' : '✅'}</button>${delBtn(id, mine)}</div></div>`,
    bind:(body, ref, data) => { bindDel(body, ref);
      $$('[data-vdone]', body).forEach(b => b.onclick = () => { const v = data[b.dataset.vdone]; ref.child(b.dataset.vdone + '/done').set(!v.done); if (!v.done) confetti(['🌠','✨','💞'], 24); });
      $$('[data-vimg]', body).forEach(i => i.onchange = async e => { const f = e.target.files[0]; if (!f) return; toast('Yükleniyor…', 20000); try { ref.child(i.dataset.vimg + '/img').set(await cloudUpload(await shrinkImage(f))); toast('📷 Eklendi'); } catch(err) { toast('Hata'); } }); },
    sort:(a, b) => (a[1].done ? 1 : 0) - (b[1].done ? 1 : 0) || (b[1].ts || 0) - (a[1].ts || 0) });
}
function openRecipes(){
  simpleListPage({ title:'🍝 Tarif Defterimiz', path:'recipes', intro:'Birlikte yapmak istediğimiz yemekler.',
    fields:[{ k:'title', ph:'Yemek adı', req:true }, { k:'ing', type:'textarea', rows:3, ph:'Malzemeler (her satıra bir tane)' }, { k:'steps', type:'textarea', rows:4, max:1500, ph:'Yapılışı' }],
    addLabel:'🍳 Tarifi Kaydet',
    render:(id, v, mine) => `<details class="recipe"><summary><span>${v.tried ? '✅' : '🍽️'}</span><b>${esc(v.title)}</b><small>${esc(nameOf(v.by))}${v.rating ? ' · ' + '⭐'.repeat(v.rating) : ''}</small></summary>${v.ing ? `<h4>Malzemeler</h4><ul>${v.ing.split('\n').filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${v.steps ? `<h4>Yapılışı</h4><p>${esc(v.steps).replace(/\n/g, '<br>')}</p>` : ''}<div class="row" style="margin-top:8px"><button class="mini-btn" data-tried="${esc(id)}">${v.tried ? '↩️ Denemedik' : '✅ Denedik!'}</button>${[1,2,3,4,5].map(i => `<button class="mini-btn" data-rate="${esc(id)}" data-r="${i}">${'⭐'.repeat(1)}${i}</button>`).join('')}${delBtn(id, mine)}</div></details>`,
    bind:(body, ref, data) => { bindDel(body, ref); $$('[data-tried]', body).forEach(b => b.onclick = () => ref.child(b.dataset.tried + '/tried').set(!data[b.dataset.tried].tried)); $$('[data-rate]', body).forEach(b => b.onclick = () => ref.child(b.dataset.rate + '/rating').set(+b.dataset.r)); } });
}
function openDreams(){
  simpleListPage({ title:'🌙 Rüya Defteri', path:'ruya', intro:'Gördüğün rüyaları yaz; ikiniz de okuyabilirsiniz.',
    fields:[{ k:'mood', type:'select', opts:[['😍','😍'],['😂','😂'],['😱','😱'],['🤔','🤔'],['🥺','🥺']] }, { k:'text', type:'textarea', rows:4, max:1500, ph:'Rüyanda ne gördün?', req:true }],
    addLabel:'🌙 Kaydet',
    render:(id, v, mine) => `<div class="jn-entry ${mine ? 'me' : ''}"><div class="jn-h">${avatar(v.by, 'sm')}<b>${esc(nameOf(v.by))} ${esc(v.mood || '')}</b><small>${fmtShort(v.ts)}</small>${delBtn(id, mine)}</div><p>${esc(v.text).replace(/\n/g, '<br>')}</p></div>`,
    bind:bindDel });
}
function openThanks(){
  openPage('🙏 Teşekkür Defteri', (body, onClean) => {
    const ref = R('thanks'); let d = {};
    const mk = t => { const x = new Date(t); return x.getFullYear() + '-' + pad(x.getMonth() + 1); };
    const draw = () => {
      const cur = mk(now()), all = Object.entries(d).filter(([, v]) => v && v.text).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
      const lockedN = all.filter(([, v]) => v.by === PARTNER && mk(v.ts) === cur).length;
      const months = [...new Set(all.map(([, v]) => mk(v.ts)))].sort().reverse();
      body.innerHTML = `<p class="mut small center" style="margin-bottom:12px">Ona küçük teşekkürler bırak. ${esc(GEN[PARTNER])} bu ay yazdıkları <b>ay sonunda</b> açılır 💌</p>
        <div class="stack" style="margin-bottom:12px"><textarea id="thT" rows="2" maxlength="200" placeholder="Teşekkür ederim çünkü…"></textarea><button class="btn pink full" id="thAdd">🙏 Bırak</button></div>
        ${lockedN ? `<div class="dq-note">🔒 ${esc(nameOf(PARTNER))} bu ay sana ${lockedN} teşekkür bıraktı — ay sonunda açılacak.</div>` : ''}
        ${months.map(m => { const [y, mo] = m.split('-'); const items = all.filter(([, v]) => mk(v.ts) === m && (m !== cur || v.by === ME)); return items.length ? `<div class="section-title" style="padding:14px 0 6px">${MONTHS_TR[+mo - 1]} ${y}</div>` + items.map(([, v]) => `<div class="dq-ans ${v.by === ME ? 'me' : ''}">${avatar(v.by, 'sm')}<div><small>${v.by === ME ? 'Sen' : esc(nameOf(v.by))} · ${fmtShort(v.ts)}</small><p>${esc(v.text)}</p></div></div>`).join('') : ''; }).join('')}`;
      $('#thAdd', body).onclick = () => { const t = $('#thT', body).value.trim(); if (!t) return; ref.push({ by:ME, text:t, ts:TS }); };
    };
    const cb = ref.on('value', s => { d = s.val() || {}; const t = $('#thT', body); if (!t || !t.value) draw(); });
    onClean(() => ref.off('value', cb));
  });
}
const FIRSTS = ['İlk mesajımız','İlk buluşmamız','İlk "seni seviyorum"','İlk el ele tutuşmamız','İlk sarılmamız','İlk öpücüğümüz','İlk fotoğrafımız','İlk hediye','İlk birlikte film','İlk birlikte yemek','İlk görüntülü arama','İlk lakap','İlk kavga','İlk barışma','İlk sürpriz','İlk dans','İlk "bizim şarkımız"','İlk seyahat','İlk yıl dönümü','İlk tavla oyunumuz'];
function openFirsts(){
  openPage('🥇 "İlk"lerimiz', (body, onClean) => {
    const ref = R('firsts'); let d = {};
    const draw = () => {
      const custom = Object.keys(d).filter(k => !FIRSTS.includes(k)), all = FIRSTS.concat(custom), done = all.filter(k => d[k] && d[k].date).length;
      body.innerHTML = `<div class="sd-hero"><div class="num">${done}/${all.length}</div><b>ilk tamamlandı</b></div><div class="pbar"><i style="width:${Math.round(done / all.length * 100)}%"></i></div>
        ${all.map(k => { const v = d[k] || {}; return `<button class="first ${v.date ? 'done' : ''}" data-f="${esc(k)}"><span>${v.date ? '🥇' : '⚪'}</span><div><b>${esc(k)}</b><small>${v.date ? fmtDate(parseD(v.date)) + (v.note ? ' · ' + esc(v.note) : '') : 'Henüz eklenmedi'}</small></div></button>`; }).join('')}
        <button class="btn sec full" id="fsAdd" style="margin-top:10px">➕ Kendi "ilk"inizi ekleyin</button>`;
      $$('[data-f]', body).forEach(b => b.onclick = () => { const k = b.dataset.f, v = d[k] || {}; openSheet(`<h3>🥇 ${esc(k)}</h3><div class="stack"><input type="date" id="ftD" value="${esc(v.date || '')}"><input id="ftN" maxlength="80" placeholder="Not (nerede, nasıl?)" value="${esc(v.note || '')}"><button class="btn pink full" id="ftS">Kaydet</button>${v.date ? '<button class="btn ghost full" id="ftX">Temizle</button>' : ''}</div>`, s2 => {
        $('#ftS', s2).onclick = () => { const dt = $('#ftD', s2).value; if (!dt) { toast('Tarih seç'); return; } ref.child(k).set({ date:dt, note:$('#ftN', s2).value.trim() || null, by:ME }); if (!v.date) confetti(['🥇','✨'], 16); closeSheet(); };
        const x = $('#ftX', s2); if (x) x.onclick = () => { ref.child(k).remove(); closeSheet(); }; }); });
      $('#fsAdd', body).onclick = () => openSheet(`<h3>➕ Yeni "ilk"</h3><div class="stack"><input id="fnK" maxlength="40" placeholder="ör. İlk kamp"><button class="btn pink full" id="fnS">Ekle</button></div>`, s2 => { $('#fnS', s2).onclick = () => { const k = $('#fnK', s2).value.trim().replace(/[.#$\[\]\/]/g, ''); if (!k) return; ref.child(k).set({ date:null, by:ME, custom:true }); closeSheet(); }; });
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   67. TATLI HATIRLATICILAR (onun için)
   ========================================================= */
const NUDGE_PRESETS = ['Su içtin mi? 💧','İlacını aldın mı? 💊','Uyuma vakti 🌙','Ders çalışma zamanı 📚','Yemek yedin mi? 🍽️','Biraz dinlen 🫶','Seni seviyorum 💗','Günaydın güneşim ☀️'];
const DAYS_TR = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
function openNudges(){
  openPage('🔔 Tatlı Hatırlatıcılar', (body, onClean) => {
    const ref = R('nudges'); let d = {};
    const draw = () => {
      const list = Object.entries(d).filter(([, v]) => v && v.text).sort((a, b) => (a[1].time || '') < (b[1].time || '') ? -1 : 1);
      const row = ([id, v]) => `<div class="bk ${v.active === false ? 'done' : ''}"><span class="qn">⏰</span><div><span>${esc(v.text)}</span><small>${esc(v.time)} · ${v.days === 'daily' ? 'her gün' : v.days === 'weekdays' ? 'hafta içi' : 'bir kez ' + esc(v.date || '')} · ${v.by === ME ? esc(DAT[v.to]) : esc(nameOf(v.by)) + "'dan sana"}</small></div>${v.by === ME ? `<button class="mini-btn" data-tg="${esc(id)}">${v.active === false ? '▶️' : '⏸️'}</button><button class="bk-x" data-rm="${esc(id)}">✕</button>` : ''}</div>`;
      body.innerHTML = `<p class="mut small center" style="margin-bottom:12px">${esc(DAT[PARTNER])} belirlediğin saatte tatlı bir bildirim gider (bildirim sunucusu bağlıysa uygulama kapalıyken de).</p>
        <div class="ow-presets" id="ndP">${NUDGE_PRESETS.map(p => `<button>${p}</button>`).join('')}</div>
        <div class="stack" style="margin:10px 0 14px"><input id="ndT" maxlength="80" placeholder="Hatırlatma metni"><div class="row"><input type="time" id="ndH" value="21:00"><div class="seg" id="ndD" style="margin:0;flex:1"><button data-v="daily" class="on">Her gün</button><button data-v="weekdays">Hafta içi</button><button data-v="once">Bir kez</button></div></div><button class="btn pink full" id="ndAdd">➕ Kur</button></div>
        <div class="section-title" style="padding:6px 0">${esc(DAT[PARTNER])} kurduklarım</div>${list.filter(([, v]) => v.by === ME).map(row).join('') || '<div class="mut small">Yok</div>'}
        <div class="section-title" style="padding:14px 0 6px">Bana kurulanlar</div>${list.filter(([, v]) => v.to === ME).map(row).join('') || '<div class="mut small">Yok</div>'}`;
      let days = 'daily';
      $('#ndP', body).onclick = e => { const b = e.target.closest('button'); if (b) $('#ndT', body).value = b.textContent; };
      $('#ndD', body).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; days = b.dataset.v; $$('#ndD button', body).forEach(x => x.classList.toggle('on', x === b)); };
      $('#ndAdd', body).onclick = () => { const t = $('#ndT', body).value.trim(), h = $('#ndH', body).value; if (!t || !h) { toast('Metin ve saat gir'); return; } ref.push({ by:ME, to:PARTNER, text:t, time:h, days, date:days === 'once' ? ymd(new Date(now())) : null, active:true, ts:TS }); toast('⏰ Kuruldu'); };
      $$('[data-tg]', body).forEach(b => b.onclick = () => ref.child(b.dataset.tg + '/active').set(d[b.dataset.tg].active === false));
      bindDel(body, ref);
    };
    const cb = ref.on('value', s => { d = s.val() || {}; const t = $('#ndT', body); if (!t || !t.value) draw(); });
    onClean(() => ref.off('value', cb));
  });
}
const NUDGE_BUSY = {};
function processNudges(){
  const n = new Date(now()), hm = pad(n.getHours()) + ':' + pad(n.getMinutes()), T = ymd(n), dow = n.getDay();
  Object.entries(S.nudges || {}).forEach(([id, v]) => {
    if (!v || v.active === false || v.time !== hm) return;
    if (v.days === 'weekdays' && (dow === 0 || dow === 6)) return;
    if (v.days === 'once' && v.date && v.date !== T && v.sentOnce) return;
    if ((v.sent || {})[T] || NUDGE_BUSY[id + T]) return; NUDGE_BUSY[id + T] = 1;
    R(`nudges/${id}/sent/${T}`).transaction(c => c ? undefined : true).then(r => {
      if (!r.committed) return;
      if (v.days === 'once') R(`nudges/${id}`).update({ active:false, sentOnce:true });
      if (v.to === ME) { toast(`💌 ${nameOf(v.by)}: ${v.text}`, 6000); notify(nameOf(v.by), v.text, 'nudge', true); playMsgSound(); }
      else pushTo(v.to, { title:nameOf(v.by), body:v.text, tag:'nudge', url:'./' }, { force:true });
    });
  });
}

/* =========================================================
   68. BİRLİKTE UYUMA, DESTEK, UZAKTAN SARILMA, BARIŞ KÖŞESİ
   ========================================================= */
let SLEEP_SND = null;
function noiseNode(ac, kind){
  const len = 2 * ac.sampleRate, buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (kind === 'beyaz') ch[i] = w * .3; else if (kind === 'kahve') { last = (last + .02 * w) / 1.02; ch[i] = last * 3; } else { b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; ch[i] = (b0 + b1 + b2 + w * .1848) * .08; } }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; return src;
}
function startSleepSound(kind){
  stopSleepSound(); const ac = audioCtx(); if (!ac || kind === 'yok') return;
  const src = noiseNode(ac, kind === 'yagmur' || kind === 'dalga' ? 'pembe' : kind), g = ac.createGain(); g.gain.value = .5;
  let lfo = null;
  if (kind === 'yagmur') { const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900; src.connect(f); f.connect(g); }
  else if (kind === 'dalga') { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; src.connect(f); f.connect(g); lfo = ac.createOscillator(); lfo.frequency.value = .09; const lg = ac.createGain(); lg.gain.value = .4; lfo.connect(lg); lg.connect(g.gain); lfo.start(); }
  else src.connect(g);
  g.connect(ac.destination); src.start(); SLEEP_SND = { src, g, lfo, kind };
}
function stopSleepSound(){ if (SLEEP_SND) { try { SLEEP_SND.src.stop(); if (SLEEP_SND.lfo) SLEEP_SND.lfo.stop(); } catch(e){} SLEEP_SND = null; } }
const SLEEP_KINDS = { yagmur:'🌧️ Yağmur', dalga:'🌊 Dalga', pembe:'🌫️ Pembe gürültü', beyaz:'📻 Beyaz gürültü', kahve:'🟤 Derin uğultu', yok:'🔇 Sessiz' };
function openSleepTogether(){
  openPage('🌙 Birlikte Uyuyalım', (body, onClean) => {
    const ref = R('sleeproom'); let d = {}, endT = null;
    const draw = () => {
      const inR = d.in || {}, kind = d.kind || 'yagmur', until = d.until || 0;
      body.innerHTML = `<div class="sleep-moon">🌙</div><p class="center mut small">İkiniz de odaya girince ses odası açılır (sessizce birbirinizin nefesini duyarsınız) ve seçtiğiniz uyku sesi ikinizde de çalar. Süre dolunca her şey kendiliğinden kapanır.</p>
        <div class="card"><div class="card-h">Uyku sesi</div><div class="chips">${Object.entries(SLEEP_KINDS).map(([k, n]) => `<button class="chip ${kind === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div></div>
        <div class="card"><div class="card-h">Süre</div><div class="seg" id="slT" style="margin:0">${[[30,'30 dk'],[60,'1 saat'],[120,'2 saat'],[0,'Sabaha kadar']].map(([m, n]) => `<button data-m="${m}" class="${(d.mins ?? 60) === m ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <div class="card"><div class="card-h">Odadakiler</div>${['arda','yagmur'].map(u => `<div class="partner-line" style="margin:6px 0">${avatar(u, 'xs')}<span>${esc(nameOf(u))}: ${inR[u] ? '😴 odada' : 'odada değil'}</span></div>`).join('')}${until ? `<small class="mut">⏱️ ${fmtTime(until)}'de kapanacak</small>` : ''}</div>
        <button class="btn ${inR[ME] ? 'danger' : 'pink'} full" id="slIn">${inR[ME] ? '☀️ Odadan Çık' : '😴 Uyku Odasına Gir'}</button>`;
      $$('[data-k]', body).forEach(b => b.onclick = () => ref.child('kind').set(b.dataset.k));
      $$('#slT [data-m]', body).forEach(b => b.onclick = () => { const m = +b.dataset.m; let u = m ? now() + m * 60e3 : (() => { const x = new Date(now()); x.setDate(x.getDate() + (x.getHours() >= 7 ? 1 : 0)); x.setHours(7, 30, 0, 0); return x.getTime(); })(); ref.update({ mins:m, until:inR.arda || inR.yagmur ? u : null }); });
      $('#slIn', body).onclick = () => {
        if (inR[ME]) { ref.child('in/' + ME).remove(); stopSleepSound(); if (VOICE) leaveVoice(); return; }
        const m = d.mins ?? 60, u = d.until && d.until > now() ? d.until : m ? now() + m * 60e3 : (() => { const x = new Date(now()); x.setDate(x.getDate() + (x.getHours() >= 7 ? 1 : 0)); x.setHours(7, 30, 0, 0); return x.getTime(); })();
        ref.update({ until:u }); ref.child('in/' + ME).set(true); ref.child('in/' + ME).onDisconnect().remove();
        if (!VOICE) joinVoice().then(() => { if (VOICE && !VOICE.muted) toggleVoiceMute(); });
        if (!inR[PARTNER]) pushTo(PARTNER, { title:'🌙 Uyku odası', body:`${nameOf(ME)} birlikte uyumak istiyor 😴`, tag:'sleep', url:'./' });
      };
    };
    const sync = () => {
      const inR = d.in || {};
      if (inR[ME] && (!SLEEP_SND || SLEEP_SND.kind !== (d.kind || 'yagmur'))) startSleepSound(d.kind || 'yagmur');
      if (!inR[ME]) stopSleepSound();
      clearTimeout(endT);
      if (inR[ME] && d.until) endT = setTimeout(() => { ref.child('in/' + ME).remove(); stopSleepSound(); if (VOICE) leaveVoice(); toast('☀️ Uyku odası kapandı'); }, Math.max(0, d.until - now()));
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); sync(); });
    onClean(() => { ref.off('value', cb); });
  });
}
function sendSOS(){
  R('signals/' + PARTNER).set({ type:'sos', from:ME, ts:TS, id:rid() });
  pushTo(PARTNER, { title:`🫂 ${nameOf(ME)}`, body:'Kötü hissediyor, sana ihtiyacı var 💗', tag:'sos', url:'./' }, { force:true, urgency:'high' });
  const notes = Object.values(((S.jar || {}).notes) || {}).filter(v => v && v.by === PARTNER);
  const ow = Object.entries(S.openwhen || {}).find(([, v]) => v && v.to === ME && /üzgün|yalnız|stres/i.test(v.label || ''));
  const note = notes.length ? pick(notes).text : null;
  openSheet(`<div class="sd-hero"><div class="num e">🫂</div><b>${esc(nameOf(PARTNER))} haberdar edildi</b><br><small>Az sonra seninle olacak. Derin bir nefes al…</small></div>
    ${note ? `<div class="jar-open"><span>📜</span><p>${esc(note)}</p><small>— ${esc(nameOf(PARTNER))}</small></div>` : `<div class="jar-open"><span>💗</span><p>Seni çok seviyorum. Ne olursa olsun yanındayım.</p><small>— ${esc(nameOf(PARTNER))}</small></div>`}
    ${ow ? `<button class="btn pink full" style="margin-top:12px" id="sosOw">💌 "${esc(ow[1].label)}" zarfını aç</button>` : ''}<button class="btn sec full" style="margin-top:8px" id="sosBreath">🌬️ Birlikte nefes egzersizi</button>`, b => {
    const o = $('#sosOw', b); if (o) o.onclick = () => { closeSheet(); openOpenWhen(); }; $('#sosBreath', b).onclick = () => { closeSheet(); pTempo(); };
  });
}
let HUG = null;
function hugStart(btn){
  HUG = { t0:Date.now(), btn }; btn.classList.add('hugging'); vibrate(30);
  HUG.iv = setInterval(() => { const s2 = Math.min(10, (Date.now() - HUG.t0) / 1000); btn.style.setProperty('--h', s2 / 10); btn.querySelector('small').textContent = s2.toFixed(1) + ' sn'; if (Math.floor(s2 * 2) % 2 === 0) vibrate(15); }, 100);
}
function hugEnd(){
  if (!HUG) return; clearInterval(HUG.iv); const s2 = Math.min(10, (Date.now() - HUG.t0) / 1000); HUG.btn.classList.remove('hugging'); HUG.btn.querySelector('small').textContent = 'basılı tut'; HUG = null;
  if (s2 < .8) { toast('Daha uzun basılı tut 🫂'); return; }
  R('signals/' + PARTNER).set({ type:'hug', from:ME, ts:TS, id:rid(), secs:Math.round(s2) });
  pushTo(PARTNER, { title:nameOf(ME), body:`🫂 Sana ${Math.round(s2)} saniye sarıldı`, tag:'sig', url:'./' }); toast(`🫂 ${Math.round(s2)} saniyelik sarılma gönderildi`);
}
function openPeace(){
  openPage('🕊️ Barış Köşesi', (body, onClean) => {
    const ref = R('peace'); let d = {};
    const LINES = ['Kavga etsek de aynı takımdayız 💞','Haklı olmaktan çok seni seviyorum.','Sana sarılmak her tartışmadan daha önemli.','Barış mı? Barış! 🕊️','Ben buradayım, hep burada olacağım.'];
    const draw = () => {
      const p = d.pause, ready = d.ready || {}, paused = p && p.until > now();
      body.innerHTML = `<div class="sd-hero"><div class="num e">🕊️</div><b>${paused ? 'Biraz mola veriyoruz' : 'Her şey yolunda mı?'}</b><br><small>${paused ? `${esc(nameOf(p.by))} mola istedi · ${fmtTime(p.until)}'de konuşalım` : 'Tartıştığınızda burayı kullanın'}</small></div>
        ${paused ? '' : '<div class="row2"><button class="btn sec" data-pz="30">⏸️ 30 dk mola</button><button class="btn sec" data-pz="60">⏸️ 1 saat mola</button></div>'}
        <div class="card" style="margin-top:12px"><div class="card-h">Barışmaya hazır mısınız?</div>${['arda','yagmur'].map(u => `<div class="partner-line" style="margin:6px 0">${avatar(u, 'xs')}<span>${esc(nameOf(u))}: ${ready[u] ? '🕊️ hazır' : '…'}</span></div>`).join('')}</div>
        <button class="btn pink full" id="pcR">${ready[ME] ? '↩️ Vazgeç' : '🕊️ Barışmaya Hazırım'}</button>
        ${d.lastPeace ? `<p class="mut small center" style="margin-top:10px">Son barış: ${fmtShort(d.lastPeace)} 💞</p>` : ''}`;
      $$('[data-pz]', body).forEach(b => b.onclick = () => { ref.child('pause').set({ by:ME, until:now() + +b.dataset.pz * 60e3 }); sysMsg(`🕊️ ${nameOf(ME)} biraz mola istedi. ${+b.dataset.pz >= 60 ? '1 saat' : '30 dakika'} sonra konuşalım 💗`); });
      $('#pcR', body).onclick = () => ref.transaction(c => {
        c = c || {}; c.ready = c.ready || {}; c.ready[ME] = c.ready[ME] ? null : true;
        if (c.ready.arda && c.ready.yagmur) { c.ready = null; c.pause = null; c.lastPeace = Date.now(); c.made = (c.made || 0) + 1; }
        return c;
      }).then(r => { const v = r.snapshot && r.snapshot.val(); if (v && v.lastPeace && now() - v.lastPeace < 5000) { confetti(['🕊️','💞','🤍','✨'], 40); sysMsg(`🕊️ Barıştınız! ${pick(LINES)}`); } });
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   69. ZİYARET PLANLAYICI, HAFTANIN ŞARKISI, SES KUTUSU
   ========================================================= */
function openVisits(){
  openPage('🧳 Ziyaret Planlayıcı', (body, onClean) => {
    const ref = R('visits'); let d = {};
    const draw = () => {
      const T = ymd(new Date(now())), list = Object.entries(d).filter(([, v]) => v && v.from).sort((a, b) => a[1].from < b[1].from ? -1 : 1);
      const up = list.filter(([, v]) => (v.to || v.from) >= T), past = list.filter(([, v]) => (v.to || v.from) < T).reverse();
      const card = ([id, v]) => { const todos = Object.entries(v.todos || {}), dn = todos.filter(([, t]) => t.done).length, dd = dDiff(today0(), parseD(v.from));
        return `<div class="visit"><div class="vh"><span>${v.who === 'arda' ? '☀️→🌙' : '🌙→☀️'}</span><div><b>${esc(v.title || (v.who === 'arda' ? 'Arda Kırıkkale’ye' : 'Yağmur İzmir’e'))}</b><small>${fmtDate(parseD(v.from))}${v.to ? ' – ' + fmtDate(parseD(v.to)) : ''}${dd > 0 ? ' · ' + dd + ' gün kaldı' : dd === 0 ? ' · BUGÜN 💞' : ''}</small></div><button class="bk-x" data-rm="${esc(id)}">✕</button></div>
          ${v.ticket ? `<p class="small">🎫 ${esc(v.ticket)}</p>` : ''}${v.stay ? `<p class="small">🏨 ${esc(v.stay)}</p>` : ''}
          <div class="small mut" style="margin:6px 0">Yapılacaklar ${dn}/${todos.length}</div>${todos.map(([tid, t]) => `<label class="chk"><input type="checkbox" data-td="${esc(id)}/${esc(tid)}" ${t.done ? 'checked' : ''}> ${esc(t.text)}</label>`).join('')}
          <div class="row" style="margin-top:6px"><input placeholder="Yapılacak ekle…" data-tdin="${esc(id)}"><button class="mini-btn" data-tdadd="${esc(id)}">Ekle</button></div>
          ${dd > 0 ? `<button class="mini-btn" data-meet="${esc(v.from)}" style="margin-top:6px">💞 Kavuşma sayacına bağla</button>` : ''}</div>`; };
      body.innerHTML = `<button class="btn pink full" id="vsNew">🧳 Yeni Ziyaret Planla</button>${up.length ? '<div class="section-title" style="padding:14px 0 6px">Yaklaşanlar</div>' + up.map(card).join('') : '<div class="mut center" style="padding:20px">Planlanmış ziyaret yok.</div>'}${past.length ? '<div class="section-title" style="padding:14px 0 6px">Geçmiş buluşmalar 💞</div>' + past.map(card).join('') : ''}`;
      $('#vsNew', body).onclick = () => openSheet(`<h3>🧳 Yeni Ziyaret</h3><div class="stack"><div class="seg" id="vsW"><button data-w="arda" class="on">☀️ Arda gidiyor</button><button data-w="yagmur">🌙 Yağmur geliyor</button></div>
        <label class="mut small">Gidiş</label><input type="date" id="vsF"><label class="mut small">Dönüş</label><input type="date" id="vsT"><input id="vsK" maxlength="100" placeholder="🎫 Bilet bilgisi (otobüs/uçak, saat, koltuk)"><input id="vsS" maxlength="100" placeholder="🏨 Nerede kalınacak"><button class="btn pink full" id="vsSave">Kaydet</button></div>`, b => {
        let who = 'arda'; $('#vsW', b).onclick = e => { const x = e.target.closest('[data-w]'); if (!x) return; who = x.dataset.w; $$('#vsW button', b).forEach(y => y.classList.toggle('on', y === x)); };
        $('#vsSave', b).onclick = () => { const f = $('#vsF', b).value; if (!f) { toast('Gidiş tarihi seç'); return; } ref.push({ who, from:f, to:$('#vsT', b).value || null, ticket:$('#vsK', b).value.trim() || null, stay:$('#vsS', b).value.trim() || null, by:ME, ts:TS, todos:{ a:{ text:'Bilet al', done:false }, b:{ text:'Valizi hazırla', done:false }, c:{ text:'Hediye al 🎁', done:false } } }); closeSheet(); };
      });
      $$('[data-td]', body).forEach(c => c.onchange = () => ref.child(c.dataset.td.replace('/', '/todos/') + '/done').set(c.checked));
      $$('[data-tdadd]', body).forEach(b => b.onclick = () => { const i = $(`[data-tdin="${b.dataset.tdadd}"]`, body); if (i.value.trim()) ref.child(b.dataset.tdadd + '/todos').push({ text:i.value.trim(), done:false }); });
      $$('[data-meet]', body).forEach(b => b.onclick = () => { R('meet').set({ date:b.dataset.meet, by:ME, ts:TS }); toast('💞 Kavuşma sayacı ayarlandı'); });
      bindDel(body, ref);
    };
    const cb = ref.on('value', s => { d = s.val() || {}; if (!$$('[data-tdin]', body).some(i => i.value)) draw(); });
    onClean(() => ref.off('value', cb));
  });
}
let WS_PICK = null;
function openWeekSong(){
  openPage('🎶 Haftanın Şarkısı', (body, onClean) => {
    const ref = R('weeksong'); let d = {}; const wk = weekKey(new Date(now()));
    const draw = () => {
      const w = d[wk] || {}, mine = w[ME], his = w[PARTNER], past = Object.keys(d).filter(k => k !== wk).sort().reverse();
      const song = (u, s2) => s2 ? `<div class="song">${s2.art ? `<img class="ws-art" src="${esc(s2.art)}" alt="">` : '<span>🎵</span>'}${s2.preview ? `<button class="mini-btn ws-pv" data-mus="ws-${esc(u)}-${esc(String(s2.ts || 0))}" data-pv="${esc(s2.preview)}"><span class="mp">▶</span></button>` : ''}<div><b>${esc(s2.title)}</b><small>${esc(nameOf(u))}${s2.note ? ' · “' + esc(s2.note) + '”' : ''}</small></div>${s2.link ? `<a class="mini-btn" href="${esc(s2.link)}" target="_blank" rel="noopener">▶</a>` : ''}${s2.link && ytId(s2.link) ? `<button class="mini-btn" data-lq="${esc(s2.link)}">🎧</button>` : ''}</div>` : `<div class="song mut"><span>⏳</span><div><b>${esc(nameOf(u))} henüz seçmedi</b></div></div>`;
      body.innerHTML = `<div class="dq-card"><small>${wk.replace('-W', ' · ')}. hafta</small><p>Bu hafta ona hangi şarkıyı armağan ediyorsun?</p></div>
        ${song(ME, mine)}${song(PARTNER, his)}
        ${mine ? '' : '<div class="stack" style="margin-top:12px"><div class="row2"><input id="wsQ" placeholder="🔎 Şarkı ya da sanatçı ara" autocomplete="off"><button class="btn sec" id="wsGo">Ara</button></div><div id="wsR" class="stack"></div><input id="wsT" maxlength="80" placeholder="Şarkı adı – sanatçı"><input id="wsL" placeholder="YouTube/Spotify bağlantısı (isteğe bağlı)"><input id="wsN" maxlength="80" placeholder="Neden bu şarkı?"><button class="btn pink full" id="wsS">🎁 Armağan Et</button></div>'}
        ${past.length ? '<div class="section-title" style="padding:14px 0 6px">Çalma listemiz</div>' + past.map(k => ['arda','yagmur'].map(u => (d[k] || {})[u] ? song(u, d[k][u]) : '').join('')).join('') : ''}`;
      const wq = $('#wsQ', body);
      if (wq) { const go = async () => { const q = wq.value.trim(); if (!q) return; const r = $('#wsR', body); r.innerHTML = '<p class="mut small">Aranıyor…</p>';
        try { const list = await itunesSearch(q); r.innerHTML = list.slice(0, 8).map((x, i) => `<button class="pe-r" data-wi="${i}"><img src="${esc(x.artworkUrl60 || '')}" alt=""><span><b>${esc(x.trackName)}</b><br><small class="mut">${esc(x.artistName || '')}</small></span></button>`).join('') || '<p class="mut small">Sonuç yok</p>';
          r.onclick = e => { const it = e.target.closest('[data-wi]'); if (!it) return; const x = list[+it.dataset.wi]; WS_PICK = { title:`${x.trackName} – ${x.artistName || ''}`.trim().slice(0, 80), art:x.artworkUrl100 || x.artworkUrl60 || null, preview:x.previewUrl || null, url:x.trackViewUrl || null }; $('#wsT', body).value = WS_PICK.title; r.innerHTML = `<p class="small">✅ Seçildi: <b>${esc(WS_PICK.title)}</b></p>`; };
        } catch(e) { r.innerHTML = `<p class="mut small">Arama yapılamadı: ${esc(e.message)}</p>`; } };
        $('#wsGo', body).onclick = go; wq.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; }
      $$('.ws-pv', body).forEach(b => b.onclick = () => musToggle(b.dataset.mus, b.dataset.pv)); musSync();
      const sv = $('#wsS', body); if (sv) sv.onclick = () => { const t = $('#wsT', body).value.trim(); if (!t) return; let l = $('#wsL', body).value.trim(); if (l && !/^https?:\/\//.test(l)) l = 'https://' + l; const pk = WS_PICK && WS_PICK.title === t ? WS_PICK : null; ref.child(`${wk}/${ME}`).set({ title:t, link:l || (pk && pk.url) || null, note:$('#wsN', body).value.trim() || null, art:pk ? pk.art : null, preview:pk ? pk.preview : null, ts:TS }); pushTo(PARTNER, { title:'🎶 Haftanın şarkısı', body:`${nameOf(ME)} sana bir şarkı armağan etti: ${t}`, tag:'song', url:'./' }); };
      $$('[data-lq]', body).forEach(b => b.onclick = async () => { const id = ytId(b.dataset.lq); const title = await ytTitle(id); const r = R('listen'); r.once('value').then(s2 => { const v = s2.val(); if (v && v.vid) r.child('queue').push({ vid:id, title, by:ME, ts:TS }); else r.update({ vid:id, title, playing:true, pos:0, at:now(), by:ME }); toast('🎧 Birlikte Dinle’ye eklendi'); }); });
    };
    const cb = ref.on('value', s => { d = s.val() || {}; const t = $('#wsT', body); if (!t || !t.value) draw(); });
    onClean(() => ref.off('value', cb));
  });
}
const VB_CATS = { ozledim:'💭 Özlediğimde dinle', uyku:'🌙 Uyumadan önce dinle', mutlu:'😊 Mutlu eden', diger:'📦 Diğer' };
function addToVoiceBox(m){
  openSheet(`<h3>📦 Ses Kutusuna Ekle</h3>${Object.entries(VB_CATS).map(([k, n]) => `<button class="sheet-item" data-vb="${k}">${n}</button>`).join('')}`, b => {
    b.onclick = e => { const x = e.target.closest('[data-vb]'); if (!x) return; R('voicebox').push({ key:m.key, url:m.audio, from:m.sender, dur:m.audioDur || 0, cat:x.dataset.vb, savedBy:ME, ts:TS }); toast('📦 Ses kutusuna eklendi'); closeSheet(); };
  });
}
function openVoiceBox(){
  openPage('📦 Ses Kutusu', (body, onClean) => {
    const ref = R('voicebox'); let d = {}, aud = new Audio();
    const draw = () => {
      const list = Object.entries(d).filter(([, v]) => v && v.url);
      body.innerHTML = `<p class="mut small center" style="margin-bottom:10px">Sohbette bir sesli mesaja basılı tut → 📦 Ses kutusuna ekle.</p>` + Object.entries(VB_CATS).map(([k, n]) => { const it = list.filter(([, v]) => v.cat === k); return it.length ? `<div class="section-title" style="padding:10px 0 6px">${n}</div>` + it.map(([id, v]) => `<div class="bk"><button class="vplay" data-play="${esc(id)}">▶</button><div><span>${esc(GEN[v.from] || nameOf(v.from))} sesi</span><small>${v.dur ? fmtDur(v.dur) + ' · ' : ''}${fmtShort(v.ts)}</small></div><button class="bk-x" data-rm="${esc(id)}">✕</button></div>`).join('') : ''; }).join('') + (list.length ? '' : '<div class="mut center" style="padding:24px">Kutu boş.</div>');
      $$('[data-play]', body).forEach(b => b.onclick = () => { const v = d[b.dataset.play]; if (!aud.paused && aud.dataset.id === b.dataset.play) { aud.pause(); b.textContent = '▶'; return; } $$('[data-play]', body).forEach(x => x.textContent = '▶'); aud.src = v.url; aud.dataset.id = b.dataset.play; aud.play().catch(() => toast('Oynatılamadı')); b.textContent = '❚❚'; aud.onended = () => b.textContent = '▶'; });
      bindDel(body, ref);
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => { ref.off('value', cb); aud.pause(); });
  });
}

/* =========================================================
   70. ORTAK ÇİZİM DUVARI
   ========================================================= */
function openBoard(){
  openPage('🖍️ Çizim Duvarımız', (body, onClean) => {
    body.innerHTML = `<div class="palette" id="bdP">${['#111111','#ffffff','#ff3d7f','#e53935','#ff7a45','#ffd36e','#2fb36d','#0aa2ff','#8b6cff'].map((c, i) => `<button class="cl ${i ? '' : 'on'}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
      <div class="seg" id="bdW"><button data-w="4">İnce</button><button data-w="9" class="on">Orta</button><button data-w="18">Kalın</button><button data-w="er">🧽 Silgi</button></div>
      <div class="canvas-wrap" data-noswipe><canvas id="bdC"></canvas></div>
      <div class="row2"><button class="btn sec" id="bdSave">🖼️ Albüme Kaydet</button><button class="btn danger" id="bdClr">🧹 Temizle</button></div><p class="mut small center" style="margin-top:8px">İkiniz de aynı anda çizebilirsiniz; çizimler kalıcıdır.</p>`;
    const cv = $('#bdC', body), ctx = cv.getContext('2d'), ref = R('board'), segs = new Map(); let color = '#111111', w = 9, eraser = false, buf = null, last = null, rd = null;
    const size = () => { const W = cv.parentElement.clientWidth, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = W * 1.25 * dpr; cv.style.height = W * 1.25 + 'px'; redraw(); };
    const redraw = () => { ctx.fillStyle = '#fafafa'; ctx.fillRect(0, 0, cv.width, cv.height); segs.forEach(seg); };
    const seg = s2 => { const p = s2.p; if (!p || p.length < 2) return; const W = cv.width / 1000; ctx.strokeStyle = s2.c; ctx.lineWidth = s2.w * cv.width / 400; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p[0] * W, p[1] * W); if (p.length === 2) ctx.lineTo(p[0] * W + .1, p[1] * W); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * W, p[i + 1] * W); ctx.stroke(); };
    const onAdd = s2 => { const v = s2.val(); segs.set(s2.key, v); if (v.u !== SID) seg(v); };
    const onRem = s2 => { segs.delete(s2.key); clearTimeout(rd); rd = setTimeout(redraw, 40); };
    ref.on('child_added', onAdd); ref.on('child_removed', onRem); size();
    const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.width * 1000)]; };
    const flush = () => { if (buf && buf.length >= 2) { ref.push({ p:buf, c:eraser ? '#fafafa' : color, w:eraser ? 30 : w, u:SID }); buf = last ? last.slice() : null; } };
    const fi = setInterval(() => { if (buf && buf.length > 2) flush(); }, 80);
    cv.style.touchAction = 'none';
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); last = pt(e); buf = last.slice(); seg({ p:[...last], c:eraser ? '#fafafa' : color, w:eraser ? 30 : w }); };
    cv.onpointermove = e => { if (!buf) return; const q = pt(e); seg({ p:[...last, ...q], c:eraser ? '#fafafa' : color, w:eraser ? 30 : w }); buf.push(q[0], q[1]); last = q; };
    cv.onpointerup = cv.onpointercancel = () => { if (buf && buf.length >= 2) ref.push({ p:buf, c:eraser ? '#fafafa' : color, w:eraser ? 30 : w, u:SID }); buf = null; last = null; };
    $('#bdP', body).onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; color = b.dataset.c; eraser = false; $$('#bdP .cl', body).forEach(x => x.classList.toggle('on', x === b)); };
    $('#bdW', body).onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; if (b.dataset.w === 'er') eraser = true; else { eraser = false; w = +b.dataset.w; } $$('#bdW button', body).forEach(x => x.classList.toggle('on', x === b)); };
    armConfirm($('#bdClr', body), () => ref.remove());
    $('#bdSave', body).onclick = async () => { toast('Kaydediliyor…', 20000); try { const url = await cloudUpload(new File([await canvasBlob(cv, 'image/png')], 'cizim.png', { type:'image/png' })); R('memories').push({ img:url, caption:'Çizim duvarımızdan 🖍️', date:ymd(new Date(now())), by:ME, ts:TS }); toast('🖼️ Albüme kaydedildi'); } catch(e) { toast('Hata: ' + e.message); } };
    onClean(() => { ref.off('child_added', onAdd); ref.off('child_removed', onRem); clearInterval(fi); });
  });
}

/* =========================================================
   71. GÜNLÜK BURÇ (eğlencelik)
   ========================================================= */
const ZODIAC = [['Oğlak','♑',1,19],['Kova','♒',2,18],['Balık','♓',3,20],['Koç','♈',4,19],['Boğa','♉',5,20],['İkizler','♊',6,20],['Yengeç','♋',7,22],['Aslan','♌',8,22],['Başak','♍',9,22],['Terazi','♎',10,22],['Akrep','♏',11,21],['Yay','♐',12,21],['Oğlak','♑',12,31]];
function zodiacOf(ds){ if (!ds) return null; const d = parseD(ds), m = d.getMonth() + 1, dd = d.getDate(); return ZODIAC.find(z => m < z[2] || (m === z[2] && dd <= z[3])) || ZODIAC[0]; }
const HORO = {
  ask:['Bugün kalbin her zamankinden yumuşak; küçük bir sürpriz büyük bir gülümseme getirecek.','Ona söylemediğin o tatlı cümleyi bugün söyle, Venüs senden yana.','Aranızdaki bağ bugün ekstra güçlü; birbirinizi düşünmeden geçmeyecek bir gün.','Biraz kıskançlık bulutu olabilir, ama bir sarılma hepsini dağıtır.','Bugün romantizm havada; bir sesli mesaj bile yeter.','Beklenmedik bir mesaj kalbini hızlandıracak.','Sabırlı ol; güzel bir haber yolda.'],
  enerji:['Enerjin yüksek; ders çalışmak için mükemmel bir gün.','Biraz yorgun hissedebilirsin, erken yatmayı dene.','Yaratıcılığın tavan; bir şeyler çizmek ya da yazmak iyi gelir.','Sosyal enerjin yüksek; arkadaşlarla vakit geçir.','Bugün kendine iyi bak; sıcak bir içecek ve sevdiğin bir şarkı.'],
  tavsiye:['Su içmeyi unutma 💧','Ona bir şarkı gönder 🎶','Bugün bir fotoğrafınıza bak 📸','Gece yürüyüşü yap 🌙','Tatlı bir şey ye 🍫','Bir sevgi notu bırak 🫙','5 dakika telefonsuz dinlen 🧘']
};
function horoscope(u){
  const z = zodiacOf((((S.special || {}).core) || {})[u + 'Bd']); if (!z) return null;
  const ds = ymd(new Date(now())); let h = 7; for (const ch of ds + z[0]) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return { z, ask:HORO.ask[h % HORO.ask.length], enerji:HORO.enerji[(h >>> 3) % HORO.enerji.length], tavsiye:HORO.tavsiye[(h >>> 5) % HORO.tavsiye.length], sans:1 + (h >>> 7) % 99, uyum:70 + (h >>> 9) % 31 };
}
function renderHoroCard(){
  const el = $('#horoCard'); if (!el || !ME) return;
  const a = horoscope(ME), b = horoscope(PARTNER);
  if (!a || !b) { el.innerHTML = `<div class="card-h"><span>🔮 Günün Burcu</span><small>eğlencelik</small></div><p class="mut small">Doğum günlerinizi Özel Günler'e eklersen burçlarınıza göre günlük eğlencelik yorumlar çıkar.</p>`; return; }
  el.innerHTML = `<div class="card-h"><span>🔮 Günün Burcu</span><small>sırf eğlencesine ✨</small></div>
    <div class="horo"><div><b>${a.z[1]} ${a.z[0]}</b><small>${esc(nameOf(ME))}</small></div><div class="horo-u"><b>%${a.uyum}</b><small>bugünkü uyum</small></div><div><b>${b.z[1]} ${b.z[0]}</b><small>${esc(nameOf(PARTNER))}</small></div></div>
    <p class="small">💗 ${esc(a.ask)}</p><p class="small mut">⚡ ${esc(a.enerji)} · 🍀 Şans sayın: ${a.sans} · ${esc(a.tavsiye)}</p>`;
}

/* =========================================================
   72. YENİ GİRİŞ UYARISI & CİHAZLARIM
   ========================================================= */
const DEV_ID = (() => { let id = lsGet('dh_devid', ''); if (!id) { id = rid() + rid(); lsSet('dh_devid', id); } return id; })();
const devName = () => { const u = navigator.userAgent; return (/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Cihaz') + ' · ' + (/Edg/.test(u) ? 'Edge' : /Chrome/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : /Firefox/.test(u) ? 'Firefox' : 'Tarayıcı'); };
function registerDevice(){
  const ref = R(`devices/${ME}`);
  ref.once('value').then(s => {
    const all = s.val() || {}, known = all[DEV_ID];
    if (known && known.revoked) { toast('Bu cihazın oturumu kapatıldı'); setTimeout(async () => { try { await auth.signOut(); } catch(e){} location.reload(); }, 1500); return; }
    ref.child(DEV_ID).update({ name:devName(), last:TS, first:known ? known.first : TS });
    if (!known && Object.keys(all).length) pushTo(ME, { title:'🔐 Yeni giriş', body:`Hesabına yeni bir cihazdan girildi: ${devName()}. Sen değilsen ⚙️ → Cihazlarım'dan kaldır.`, tag:'sec', url:'./' }, { force:true });
  });
  R(`devices/${ME}/${DEV_ID}/revoked`).on('value', s => { if (s.val() === true) { toast('Bu cihazın oturumu kapatıldı'); setTimeout(async () => { try { await auth.signOut(); } catch(e){} location.reload(); }, 1500); } });
}
function openDevices(){
  R(`devices/${ME}`).once('value').then(s => {
    const all = Object.entries(s.val() || {}).filter(([, v]) => v && !v.revoked).sort((a, b) => (b[1].last || 0) - (a[1].last || 0));
    openSheet(`<h3>📱 Cihazlarım</h3>${all.map(([id, v]) => `<div class="bk"><span class="qn">${id === DEV_ID ? '📍' : '📱'}</span><div><span>${esc(v.name || 'Cihaz')}${id === DEV_ID ? ' · bu cihaz' : ''}</span><small>son: ${fmtShort(v.last)} ${fmtTime(v.last || 0)} · ilk: ${fmtShort(v.first)}</small></div>${id === DEV_ID ? '' : `<button class="mini-btn" data-rv="${esc(id)}">Çıkış yaptır</button>`}</div>`).join('')}<p class="mut small">"Çıkış yaptır" dediğin cihaz bir sonraki açılışta hesaptan çıkarılır. Şüpheleniyorsan Firebase'den şifreni de değiştir.</p>`, b => {
      $$('[data-rv]', b).forEach(x => armConfirm(x, () => { R(`devices/${ME}/${x.dataset.rv}/revoked`).set(true); x.closest('.bk').remove(); toast('Cihaz çıkarılacak'); }, 'Emin misin?'));
    });
  });
}

/* =========================================================
   73. BAŞARIMLAR & ROZETLER
   ========================================================= */
function badgeDefs(){
  const msgs = MSGS.filter(m => m.type !== 'system'), my = u => msgs.filter(m => m.sender === u), st = streakInfo().n;
  const together = (() => { const c = ((S.special || {}).core || {}).together; return c ? dDiff(parseD(c), today0()) : 0; })();
  const G = S.gamesAll || {}, sc = (g, u) => ((G[g] || {}).score || {})[u] || 0;
  const wins = u => ['tavla','c4','tkm','hang','mem','pisti','mangala','sayi','chess','bs','sos','isim'].reduce((t, g) => t + (+sc(g, u) || 0), 0);
  return [
    ['ilkadim','💬','İlk Adım','İlk mesaj', msgs.length >= 1],
    ['bin','📨','Bin Mesaj','1.000 mesaj', msgs.length >= 1000],
    ['onbin','📬','Mesaj Canavarı','10.000 mesaj', msgs.length >= 10000],
    ['seri7','🔥','Bir Haftalık Ateş','7 günlük seri', st >= 7],
    ['seri30','🌋','Volkan','30 günlük seri', st >= 30],
    ['seri100','☄️','Durdurulamaz','100 günlük seri', st >= 100],
    ['gun100','💯','100 Gün','100 gündür birlikte', together >= 100],
    ['gun365','💍','Bir Yıl','365 gündür birlikte', together >= 365],
    ['foto50','📸','Anı Avcısı','50 fotoğraf', msgs.filter(m => m.img).length >= 50],
    ['ses25','🎤','Sesini Duymak','25 sesli mesaj', msgs.filter(m => m.audio).length >= 25],
    ['arama','📞','Konuşkan','10 arama', msgs.filter(m => m.callType && !m.callMissed).length >= 10],
    ['tavla1','🎲','Tavla Ustası','İlk tavla galibiyeti', sc('tavla', 'arda') + sc('tavla', 'yagmur') >= 1],
    ['oyun25','🎮','Oyuncu Çift','Toplam 25 galibiyet', wins('arda') + wins('yagmur') >= 25],
    ['kavanoz','🫙','Sevgi Dolu','Kavanoza 10 not', Object.keys(((S.jar || {}).notes) || {}).length >= 10],
    ['mektup','💌','Romantik','5 mektup', Object.keys(S.letters || {}).length >= 5],
    ['bitki','🌸','Bahçıvan','Lilyum çiçek açtı', S.plant && (S.plant.xp || 0) >= 650],
    ['baris','🕊️','Barışçıl','İlk barış', ((S.peaceAll || {}).made || 0) >= 1],
    ['hikaye','📸','Hikâyeci','İlk hikâye', Object.keys(S.stories || {}).length >= 1 || lsGet('dh_b_story', '') === '1'],
    ['gece','🦉','Gece Kuşları','Gece 3’te mesaj', msgs.some(m => new Date(m.ts).getHours() === 3)],
    ['erken','🐦','Erkenci Kuşlar','Sabah 6’da mesaj', msgs.some(m => new Date(m.ts).getHours() === 6)]
  ];
}
function checkBadges(){
  if (!MSG_LOADED) return;
  let seen = {}; try { seen = JSON.parse(lsGet('dh_badges', '{}')); } catch(e){}
  const first = !Object.keys(seen).length, got = badgeDefs().filter(b => b[4]);
  const fresh = got.filter(b => !seen[b[0]]);
  fresh.forEach(b => seen[b[0]] = 1); lsSet('dh_badges', JSON.stringify(seen));
  if (!first && fresh.length) { const b = fresh[0]; toast(`🏅 Yeni rozet: ${b[1]} ${b[2]}!`, 4000); confetti([b[1], '🏅', '✨'], 26); }
}
function openBadges(){
  openPage('🏅 Rozet Duvarımız', body => {
    const defs = badgeDefs(), n = defs.filter(b => b[4]).length;
    body.innerHTML = `<div class="sd-hero"><div class="num">${n}/${defs.length}</div><b>rozet kazandınız</b></div><div class="badge-grid">${defs.map(b => `<div class="badge ${b[4] ? 'on' : ''}"><span>${b[1]}</span><b>${esc(b[2])}</b><small>${esc(b[3])}</small></div>`).join('')}</div>`;
  });
}

/* =========================================================
   74. HAFTALIK & AYLIK ÖZET, GEÇMİŞTE BUGÜN
   ========================================================= */
function periodStats(from, to){
  const ms = MSGS.filter(m => m.type !== 'system' && m.ts >= from && m.ts < to), by = { arda:0, yagmur:0 }, hours = Array(24).fill(0), days = {}, emo = {}, words = {};
  let seg = null; try { seg = new Intl.Segmenter('tr', { granularity:'grapheme' }); } catch(e){}
  ms.forEach(m => { if (by[m.sender] !== undefined) by[m.sender]++; const d = new Date(m.ts); hours[d.getHours()]++; days[ymd(d)] = (days[ymd(d)] || 0) + 1;
    if (m.text && !m.locked && !m.ghost) { if (seg) for (const g of seg.segment(m.text)) if (/\p{Extended_Pictographic}/u.test(g.segment)) emo[g.segment] = (emo[g.segment] || 0) + 1; trLower(m.text).replace(/[^a-zçğıöşü\s]/g, ' ').split(/\s+/).forEach(w => { if (w.length >= 4 && !STOP.has(w)) words[w] = (words[w] || 0) + 1; }); } });
  const topDay = Object.entries(days).sort((a, b) => b[1] - a[1])[0], peak = hours.indexOf(Math.max(...hours));
  return { n:ms.length, by, topDay, peak, emo:Object.entries(emo).sort((a, b) => b[1] - a[1]).slice(0, 5), words:Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 6), photos:ms.filter(m => m.img), voices:ms.filter(m => m.audio).length, calls:ms.filter(m => m.callType && !m.callMissed).reduce((s2, m) => s2 + (m.callDur || 0), 0), days:Object.keys(days).length };
}
function weekRange(offset){ const d = today0(); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow - offset * 7); const e = new Date(d); e.setDate(e.getDate() + 7); return [d.getTime(), e.getTime()]; }
function monthRange(offset){ const d = today0(); const s2 = new Date(d.getFullYear(), d.getMonth() - offset, 1), e = new Date(d.getFullYear(), d.getMonth() - offset + 1, 1); return [s2.getTime(), e.getTime()]; }
function openRecap(kind, offset = 0){
  const [from, to] = kind === 'week' ? weekRange(offset) : monthRange(offset), st = periodStats(from, to), prev = kind === 'week' ? periodStats(...weekRange(offset + 1)) : periodStats(...monthRange(offset + 1));
  const title = kind === 'week' ? `${fmtDate(new Date(from))} haftası` : `${MONTHS_TR[new Date(from).getMonth()]} ${new Date(from).getFullYear()}`;
  const diff = prev.n ? Math.round((st.n - prev.n) / prev.n * 100) : 0;
  const G = S.gamesAll || {}, gsc = u => ['tavla','c4','tkm','hang','mem'].reduce((s2, g) => s2 + (((G[g] || {}).score || {})[u] || 0), 0);
  const slides = [
    `<div class="rc-s" style="background:linear-gradient(160deg,#a033ff,#ff5c87)"><small>${kind === 'week' ? 'HAFTALIK' : 'AYLIK'} ÖZETİNİZ</small><h2>${esc(title)}</h2><p>Arda ☀️ & Yağmur 🌙</p></div>`,
    `<div class="rc-s" style="background:linear-gradient(160deg,#0061ff,#00c6ff)"><small>Bu ${kind === 'week' ? 'hafta' : 'ay'}</small><h1>${st.n.toLocaleString('tr-TR')}</h1><p>mesaj attınız</p><p>${diff ? (diff > 0 ? `📈 öncekinden %${diff} fazla` : `📉 öncekinden %${-diff} az`) : ''}</p><p>☀️ Arda ${st.by.arda} · 🌙 Yağmur ${st.by.yagmur}</p></div>`,
    `<div class="rc-s" style="background:linear-gradient(160deg,#ff7a45,#ffd36e)"><small>En çok konuştuğunuz saat</small><h1>${pad(st.peak)}:00</h1>${st.topDay ? `<p>En hareketli gün: ${fmtDate(parseD(st.topDay[0]))} (${st.topDay[1]} mesaj)</p>` : ''}<p>${st.days} gün konuştunuz</p></div>`,
    `<div class="rc-s" style="background:linear-gradient(160deg,#ff2d6f,#ff8db0)"><small>Favori emojileriniz</small><h1>${st.emo.map(e => e[0]).join(' ') || '🙂'}</h1><p>${st.words.length ? 'En sık kelimeler: ' + st.words.map(w => w[0]).join(', ') : ''}</p></div>`,
    `<div class="rc-s" style="background:linear-gradient(160deg,#1d8a4a,#43c46b)"><small>Anılar</small><h1>📸 ${st.photos.length}</h1><p>fotoğraf · 🎤 ${st.voices} sesli mesaj · 📞 ${fmtDur(st.calls)} arama</p>${st.photos.length ? `<div class="rc-photos">${st.photos.slice(-4).map(m => `<img src="${esc(cldThumb(m.img, 400))}" alt="">`).join('')}</div>` : ''}</div>`,
    `<div class="rc-s" style="background:linear-gradient(160deg,#2e2a8a,#7c83ff)"><small>Oyun skorları (toplam)</small><h1>☀️ ${gsc('arda')} – ${gsc('yagmur')} 🌙</h1><p>🔥 Seri: ${streakInfo().n} gün</p><p>Birbirinize iyi bakın 💞</p></div>`
  ];
  const ov = $('#storyView'); ov.classList.remove('hidden'); let i = 0;
  const show = () => { ov.innerHTML = `<div class="sv-bars">${slides.map((_, k) => `<i><b style="width:${k < i ? 100 : k === i ? 100 : 0}%"></b></i>`).join('')}</div><div class="sv-head"><b>📊 ${kind === 'week' ? 'Haftalık' : 'Aylık'} Özet</b><button class="sv-x" data-rc="x">✕</button></div><div class="rc-body">${slides[i]}</div><div class="sv-tap"><i data-rc="p"></i><i data-rc="n"></i></div>`; };
  ov.onclick = e => { const a = e.target.closest('[data-rc]'); if (!a) return; if (a.dataset.rc === 'x' || (a.dataset.rc === 'n' && i === slides.length - 1)) { ov.classList.add('hidden'); ov.innerHTML = ''; ov.onclick = null; return; } i = Math.max(0, Math.min(slides.length - 1, i + (a.dataset.rc === 'n' ? 1 : -1))); show(); };
  show(); lsSet('dh_recap_' + kind + '_' + from, '1');
}
function openRecapArchive(){
  openSheet(`<h3>📊 Özetlerimiz</h3><b>Haftalık</b>${[0,1,2,3].map(o => { const [f] = weekRange(o); return `<button class="sheet-item" data-rk="week" data-o="${o}">🗓️ ${o ? fmtDate(new Date(f)) + ' haftası' : 'Bu hafta'}</button>`; }).join('')}<b style="display:block;margin-top:10px">Aylık</b>${[0,1,2,3,4,5].map(o => { const [f] = monthRange(o); return `<button class="sheet-item" data-rk="month" data-o="${o}">📅 ${MONTHS_TR[new Date(f).getMonth()]} ${new Date(f).getFullYear()}</button>`; }).join('')}`, b => {
    b.onclick = e => { const x = e.target.closest('[data-rk]'); if (x) { closeSheet(); openRecap(x.dataset.rk, +x.dataset.o); } };
  });
}
function renderRecapCard(){
  const el = $('#recapCard'); if (!el || !ME || !MSG_LOADED) return;
  const d = new Date(now()), sundayEve = d.getDay() === 0 && d.getHours() >= 18, monthEnd = d.getDate() === dim(d.getFullYear(), d.getMonth()) || d.getDate() === 1;
  const [wf] = weekRange(0), [mf] = monthRange(d.getDate() === 1 ? 1 : 0);
  const wNew = sundayEve && !lsGet('dh_recap_week_' + wf, ''), mNew = monthEnd && !lsGet('dh_recap_month_' + mf, '');
  el.innerHTML = `<button class="recap-btn ${wNew || mNew ? 'new' : ''}" data-act="recap"><span>📊</span><div><b>${mNew ? 'Aylık özetiniz hazır! 🎉' : wNew ? 'Haftalık özetiniz hazır! ✨' : 'Özetlerimiz'}</b><small>${mNew || wNew ? 'Görmek için dokun' : 'Haftalık ve aylık "Biz" özetleri'}</small></div><span class="arr">›</span></button>`;
  el.onclick = () => { if (mNew) openRecap('month', d.getDate() === 1 ? 1 : 0); else if (wNew) openRecap('week', 0); else openRecapArchive(); renderRecapCard(); };
}
function renderOnThisDay(pool){
  const el = $('#otdCard'); if (!el || !ME || !MSG_LOADED) return;
  const T = new Date(now()), cands = [];
  [[12, '1 yıl'], [6, '6 ay'], [3, '3 ay'], [1, '1 ay']].forEach(([mo, lbl]) => {
    const d = new Date(T.getFullYear(), T.getMonth() - mo, T.getDate()), s2 = d.getTime(), e = s2 + 864e5;
    const day = (pool || MSGS).filter(m => m.ts >= s2 && m.ts < e && m.type !== 'system' && !m.ghost && !m.locked);
    const ph = day.find(m => m.img && !m.once), tx = day.filter(m => m.text && m.text.length > 18 && !m.blur && !m.puzzle);
    if (ph || tx.length) cands.push({ lbl, m:ph || tx[Math.floor((T.getDate() * 7) % tx.length)] });
  });
  if (!cands.length) { el.classList.add('hidden'); return; }
  const c = cands[0]; el.classList.remove('hidden');
  el.innerHTML = `<div class="card-h"><span>🕰️ Geçmişte Bugün</span><small>${c.lbl} önce</small></div><button class="otd" data-k="${esc(c.m.key)}">${c.m.img ? `<img src="${esc(c.m.img)}" alt="">` : ''}<div><small>${c.m.sender === ME ? 'Sen' : esc(nameOf(c.m.sender))} · ${fmtDate(new Date(c.m.ts))}</small><p>${esc((c.m.text || '📷 Fotoğraf').slice(0, 160))}</p></div></button>`;
  el.querySelector('.otd').onclick = () => { openChat(); setTimeout(() => jumpToMsg(c.m.key), 150); };
}

/* =========================================================
   75. ARCADE: UÇAN KALP, YILAN, 2048 (rekor yarışı)
   ========================================================= */
const ARCADE = { flappy:['💗 Uçan Kalp','Dokun, kalbi uçur'], snake:['🐍 Yılan','Kaydır ya da tuşlara bas'], g2048:['🔢 2048','Kaydırarak birleştir'] };
function saveBest(game, score){
  return R(`arcade/${game}/${ME}`).transaction(c => (c || 0) < score ? score : undefined).then(r => {
    if (r.committed && score > 0) { toast(`🏆 Yeni rekor: ${score}`); confetti(['🏆','✨'], 18);
      const his = ((S.arcade || {})[game] || {})[PARTNER] || 0; if (his && score > his) pushTo(PARTNER, { title:'🏆 Rekor kırıldı!', body:`${nameOf(ME)} ${(ARCADE[game] || ['💰 Bizi Ne Kadar Biliyoruz?'])[0]} oyununda ${score} puanla seni geçti 😏`, tag:'arcade', url:'./' }); }
  });
}
function openArcade(game){
  openPage(ARCADE[game][0], (body, onClean) => {
    const ref = R('arcade/' + game); let best = {};
    body.innerHTML = `<div class="scores" id="arcS"></div><div class="arc-wrap" data-noswipe><canvas id="arcC"></canvas><div class="arc-ov" id="arcO"></div></div>${game === 'snake' ? '<div class="sn-pad" data-noswipe><button data-d="u">▲</button><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="r">▶</button></div>' : ''}<p class="mut small center">${ARCADE[game][1]}</p>`;
    const drawS = () => $('#arcS', body).innerHTML = ['arda','yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${best[u] || 0}</b></div>`).join('');
    const cb = ref.on('value', s => { best = s.val() || {}; S.arcade = S.arcade || {}; S.arcade[game] = best; drawS(); });
    const cv = $('#arcC', body), ctx = cv.getContext('2d'), ov = $('#arcO', body);
    const W = 320, H = game === 'g2048' ? 320 : 440, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr; cv.style.aspectRatio = W + '/' + H; ctx.scale(dpr, dpr);
    let raf = null, alive = true;
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
    const over = (score, msg) => { ov.innerHTML = `<div><b>${msg || 'Oyun bitti'}</b><span>${score}</span><button class="btn pink" id="arcR">↻ Tekrar</button></div>`; ov.classList.add('show'); $('#arcR', body).onclick = () => { ov.classList.remove('show'); start(); }; saveBest(game, score); };
    let start;
    if (game === 'flappy') {
      let y, vy, pipes, t, score, run;
      start = () => { y = H / 2; vy = 0; pipes = []; t = 0; score = 0; run = false; ov.innerHTML = '<div><b>Dokun ve başla</b></div>'; ov.classList.add('show'); loop(); };
      const flap = () => { if (!alive) return; if (!run) { run = true; ov.classList.remove('show'); } vy = -5.6; vibrate(8); };
      cv.onpointerdown = flap; ov.onpointerdown = e => { if (!e.target.closest('button')) flap(); };
      const loop = () => {
        cancelAnimationFrame(raf);
        const step = () => {
          if (!alive) return;
          if (run) { vy += .32; y += vy; t++; if (t % 95 === 1) { const gap = 140 - Math.min(40, score * 2), top = 50 + Math.random() * (H - 100 - gap); pipes.push({ x:W, top, gap, p:false }); }
            pipes.forEach(p => { p.x -= 2.3 + Math.min(1.5, score * .05); if (!p.p && p.x + 46 < 70) { p.p = true; score++; vibrate(5); } });
            pipes = pipes.filter(p => p.x > -60);
            const hit = y < 10 || y > H - 10 || pipes.some(p => 70 + 13 > p.x && 70 - 13 < p.x + 46 && (y - 12 < p.top || y + 12 > p.top + p.gap));
            if (hit) { run = false; over(score); return; } }
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd6e5'); g.addColorStop(1, '#b9c8ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#7d5cff'; pipes.forEach(p => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p.x, -10, 46, p.top + 10, 10) : ctx.rect(p.x, 0, 46, p.top); ctx.fill(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p.x, p.top + p.gap, 46, H, 10) : ctx.rect(p.x, p.top + p.gap, 46, H); ctx.fill(); });
          ctx.save(); ctx.translate(70, y); ctx.rotate(Math.max(-.5, Math.min(.8, vy * .07))); ctx.font = '28px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💗', 0, 0); ctx.restore();
          ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 4; ctx.font = '800 34px system-ui'; ctx.textAlign = 'center'; ctx.strokeText(score, W / 2, 50); ctx.fillText(score, W / 2, 50);
          raf = requestAnimationFrame(step);
        };
        step();
      };
    }
    if (game === 'snake') {
      const N = 16, CS = W / N; let sn, dir, nd, food, score, iv;
      const place = () => { do food = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; while (sn.some(p => p[0] === food[0] && p[1] === food[1])); };
      const draw = () => { ctx.fillStyle = css('--s2'); ctx.fillRect(0, 0, W, W); ctx.font = `${CS * .9}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🍓', food[0] * CS + CS / 2, food[1] * CS + CS / 2 + 1);
        sn.forEach((p, i) => { ctx.fillStyle = i ? '#2fb36d' : '#1d8a4a'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p[0] * CS + 1, p[1] * CS + 1, CS - 2, CS - 2, 5) : ctx.rect(p[0] * CS + 1, p[1] * CS + 1, CS - 2, CS - 2); ctx.fill(); });
        ctx.fillStyle = css('--tx'); ctx.font = '700 16px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Puan: ' + score, 8, W + 22); };
      start = () => { clearInterval(iv); sn = [[8, 8], [7, 8], [6, 8]]; dir = nd = [1, 0]; score = 0; place(); ov.classList.remove('show'); ctx.fillStyle = css('--bg'); ctx.fillRect(0, 0, W, H); draw();
        iv = setInterval(() => { if (!alive) { clearInterval(iv); return; } dir = nd; const h = [sn[0][0] + dir[0], sn[0][1] + dir[1]];
          if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || sn.some(p => p[0] === h[0] && p[1] === h[1])) { clearInterval(iv); vibrate(100); over(score); return; }
          sn.unshift(h); if (h[0] === food[0] && h[1] === food[1]) { score++; vibrate(10); place(); } else sn.pop(); ctx.fillStyle = css('--bg'); ctx.fillRect(0, 0, W, H); draw(); }, Math.max(70, 150 - 0));
      };
      const turn = d => { const m = { u:[0, -1], d:[0, 1], l:[-1, 0], r:[1, 0] }[d]; if (m && (m[0] !== -dir[0] || m[1] !== -dir[1])) nd = m; };
      $('.sn-pad', body).onpointerdown = e => { const b = e.target.closest('[data-d]'); if (b) { e.preventDefault(); turn(b.dataset.d); } };
      let sx = 0, sy = 0; cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive:true });
      cv.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); });
      const kd = e => { const k = { ArrowUp:'u', ArrowDown:'d', ArrowLeft:'l', ArrowRight:'r' }[e.key]; if (k) { e.preventDefault(); turn(k); } };
      document.addEventListener('keydown', kd); onClean(() => { clearInterval(iv); document.removeEventListener('keydown', kd); });
    }
    if (game === 'g2048') {
      let g, score; const COL = { 2:'#eee4da', 4:'#ede0c8', 8:'#f2b179', 16:'#f59563', 32:'#f67c5f', 64:'#f65e3b', 128:'#edcf72', 256:'#edcc61', 512:'#edc850', 1024:'#edc53f', 2048:'#ff3d7f' };
      const add = () => { const e = []; g.forEach((v, i) => { if (!v) e.push(i); }); if (e.length) g[pick(e)] = Math.random() < .9 ? 2 : 4; };
      const draw = () => { const C = W / 4; ctx.fillStyle = '#bbada0'; ctx.fillRect(0, 0, W, W);
        g.forEach((v, i) => { const x = (i % 4) * C + 5, y = Math.floor(i / 4) * C + 5; ctx.fillStyle = v ? (COL[v] || '#3c3a32') : 'rgba(238,228,218,.35)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, C - 10, C - 10, 8) : ctx.rect(x, y, C - 10, C - 10); ctx.fill();
          if (v) { ctx.fillStyle = v <= 4 ? '#776e65' : '#fff'; ctx.font = `800 ${v < 100 ? 34 : v < 1000 ? 28 : 22}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(v, x + (C - 10) / 2, y + (C - 10) / 2 + 2); } });
        $('#arcO', body).dataset.score = score; };
      const move = d => {
        let moved = false; const lines = [];
        for (let a = 0; a < 4; a++) { const idx = []; for (let b = 0; b < 4; b++) idx.push(d === 'l' ? a * 4 + b : d === 'r' ? a * 4 + 3 - b : d === 'u' ? b * 4 + a : (3 - b) * 4 + a); lines.push(idx); }
        lines.forEach(idx => { const vals = idx.map(i => g[i]).filter(Boolean), out = []; for (let k = 0; k < vals.length; k++) { if (vals[k] === vals[k + 1]) { out.push(vals[k] * 2); score += vals[k] * 2; if (vals[k] * 2 === 2048) { confetti(['🎉','🏆'], 30); } k++; } else out.push(vals[k]); }
          while (out.length < 4) out.push(0); idx.forEach((i, k) => { if (g[i] !== out[k]) moved = true; g[i] = out[k]; }); });
        if (moved) { add(); draw(); vibrate(5);
          const can = g.some(v => !v) || g.some((v, i) => (i % 4 < 3 && v === g[i + 1]) || (i < 12 && v === g[i + 4]));
          if (!can) over(score); }
      };
      start = () => { g = Array(16).fill(0); score = 0; add(); add(); ov.classList.remove('show'); draw(); };
      let sx = 0, sy = 0; cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive:true });
      cv.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); });
      const kd = e => { const k = { ArrowUp:'u', ArrowDown:'d', ArrowLeft:'l', ArrowRight:'r' }[e.key]; if (k) { e.preventDefault(); move(k); } };
      document.addEventListener('keydown', kd); onClean(() => document.removeEventListener('keydown', kd));
      body.insertAdjacentHTML('beforeend', '<button class="btn sec full" id="g2End">🏁 Bitir ve skoru kaydet</button>');
      $('#g2End', body).onclick = () => over(score, 'Skorun');
    }
    start();
    onClean(() => { alive = false; cancelAnimationFrame(raf); ref.off('value', cb); });
  });
}

/* =========================================================
   76. BİRLİKTE SUDOKU
   ========================================================= */
function sudokuSolve(g, count){
  const a = g.slice(); let n = 0;
  const ok = (i, v) => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++) { if (a[r * 9 + k] === v || a[k * 9 + c] === v || a[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === v) return false; } return true; };
  const rec = () => { const i = a.indexOf(0); if (i < 0) { n++; return count ? n >= 2 : true; } const vs = [1,2,3,4,5,6,7,8,9]; if (!count) vs.sort(() => Math.random() - .5); for (const v of vs) { if (ok(i, v)) { a[i] = v; if (rec()) return true; a[i] = 0; } } return false; };
  rec(); return count ? n : a;
}
function sudokuGen(diff){
  const sol = sudokuSolve(Array(81).fill(0), false), p = sol.slice(), target = { kolay:38, orta:31, zor:26 }[diff] || 31;
  const order = [...Array(81).keys()].sort(() => Math.random() - .5); let filled = 81;
  for (const i of order) { if (filled <= target) break; const v = p[i]; p[i] = 0; if (sudokuSolve(p, true) !== 1) p[i] = v; else filled--; }
  return { puzzle:p.join(''), sol:sol.join('') };
}
function openSudoku(){
  openPage('🔢 Birlikte Sudoku', (body, onClean) => {
    const ref = R('games/sudoku'); let d = null, sel = null, notes = false;
    const draw = () => {
      if (!d || !d.puzzle) { body.innerHTML = `<div class="sd-hero"><div class="num e">🔢</div><b>Birlikte çözelim</b><br><small>Aynı tabloyu ikiniz aynı anda doldurursunuz; kim hangi kareyi doldurdu renginden belli olur.</small></div><div class="seg" id="suD"><button data-d="kolay">Kolay</button><button data-d="orta" class="on">Orta</button><button data-d="zor">Zor</button></div>`; $('#suD', body).onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; toast('Hazırlanıyor…'); setTimeout(() => { const g = sudokuGen(b.dataset.d); ref.set({ ...g, diff:b.dataset.d, start:Date.now(), cells:null }); }, 30); }; return; }
      const cells = d.cells || {}, P = d.puzzle, SOL = d.sol;
      const val = i => P[i] !== '0' ? +P[i] : (cells[i] && cells[i].v) || 0;
      const done = [...Array(81).keys()].every(i => val(i) === +SOL[i]);
      const cnt = { arda:0, yagmur:0 }; Object.values(cells).forEach(c => { if (c && c.v && cnt[c.by] !== undefined) cnt[c.by]++; });
      const sv = sel !== null ? val(sel) : 0;
      body.innerHTML = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score su-${u}">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${cnt[u]}</b></div>`).join('')}</div>
        ${done ? `<div class="status-pill end">🎉 Çözdünüz! ${fmtDur(((d.end || Date.now()) - d.start) / 1000)}</div>` : `<div class="status-pill">${{ kolay:'Kolay', orta:'Orta', zor:'Zor' }[d.diff] || ''} · ${fmtShort(d.start)}</div>`}
        <div class="sudoku">${[...Array(81).keys()].map(i => { const v = val(i), giv = P[i] !== '0', c = cells[i] || {}, wrong = v && !giv && v !== +SOL[i], r = Math.floor(i / 9), col = i % 9;
          const hl = sel !== null && (sel === i ? 'sel' : (Math.floor(sel / 9) === r || sel % 9 === col || (Math.floor(Math.floor(sel / 9) / 3) === Math.floor(r / 3) && Math.floor(sel % 9 / 3) === Math.floor(col / 3))) ? 'hl' : sv && v === sv ? 'same' : '');
          return `<button class="su ${giv ? 'giv' : c.by ? 'by-' + c.by : ''} ${wrong ? 'wrong' : ''} ${hl || ''} ${col % 3 === 2 && col < 8 ? 'br' : ''} ${r % 3 === 2 && r < 8 ? 'bb' : ''}" data-i="${i}">${v || (c.n ? `<span class="su-n">${String(c.n).split('').map(x => `<i>${x}</i>`).join('')}</span>` : '')}</button>`; }).join('')}</div>
        <div class="keypad su-kp">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="0">⌫</button></div>
        <div class="row2" style="margin-top:8px"><button class="btn ${notes ? 'pink' : 'sec'}" id="suNote">✏️ Not ${notes ? 'açık' : 'kapalı'}</button><button class="btn sec" id="suNew">♻️ Yeni</button></div>`;
      $('.sudoku', body).onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; sel = +b.dataset.i; draw(); };
      $('.su-kp', body).onclick = e => { const b = e.target.closest('[data-n]'); if (!b || sel === null || P[sel] !== '0' || done) return; const n = +b.dataset.n;
        if (notes && n) { const cur = String((cells[sel] || {}).n || ''); const nn = cur.includes(n) ? cur.replace(n, '') : (cur + n).split('').sort().join(''); ref.child('cells/' + sel).set(nn ? { n:nn, by:ME } : null); return; }
        ref.child('cells/' + sel).set(n ? { v:n, by:ME } : null).then(() => { if (n && n === +SOL[sel]) vibrate(8); else if (n) vibrate([30, 30, 30]);
          ref.once('value').then(s2 => { const x = s2.val(); if (!x || x.end) return; const cc = x.cells || {}; if ([...Array(81).keys()].every(i => (x.puzzle[i] !== '0' ? +x.puzzle[i] : (cc[i] || {}).v) === +x.sol[i])) { ref.child('end').set(Date.now()); confetti(['🎉','🔢','✨'], 40); } }); }); };
      $('#suNote', body).onclick = () => { notes = !notes; draw(); };
      armConfirm($('#suNew', body), () => ref.set(null));
    };
    const cb = ref.on('value', s => { d = s.val(); draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   77. İLİŞKİ BİLGİ YARIŞMASI (Milyoner tarzı)
   ========================================================= */
function buildRelQuiz(){
  const Q = [], co = ((S.special || {}).core) || {}, msgs = MSGS.filter(m => m.type !== 'system' && m.sender);
  const sh = a => a.sort(() => Math.random() - .5);
  const opts = (right, wrongs) => { const o = sh([right, ...sh([...new Set(wrongs.filter(w => w !== right))]).slice(0, 3)]); return { o, a:o.indexOf(right) }; };
  const nums = (r, spread) => { const s2 = new Set(); while (s2.size < 3) { const x = r + Math.round((Math.random() - .5) * 2 * spread); if (x !== r && x > 0) s2.add(x); } return [...s2]; };
  if (co.together) { const n = dDiff(parseD(co.together), today0()); Q.push({ q:'Kaç gündür birlikteyiz?', ...opts(n + ' gün', nums(n, Math.max(5, n * .3)).map(x => x + ' gün')) });
    const t = parseD(co.together); Q.push({ q:'Hangi ayda sevgili olduk?', ...opts(MONTHS_TR[t.getMonth()], MONTHS_TR) });
    Q.push({ q:'Sevgili olduğumuz gün haftanın hangi günüydü?', ...opts(['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'][t.getDay()], ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi']) }); }
  ['arda','yagmur'].forEach(u => { const b = co[u + 'Bd']; if (b) { const d = parseD(b); Q.push({ q:`${GEN[u]} doğum günü ne zaman?`, ...opts(`${d.getDate()} ${MONTHS_TR[d.getMonth()]}`, nums(d.getDate(), 9).filter(x => x <= 28).map(x => `${x} ${MONTHS_TR[d.getMonth()]}`).concat([`${d.getDate()} ${MONTHS_TR[(d.getMonth() + 1) % 12]}`, `${d.getDate()} ${MONTHS_TR[(d.getMonth() + 11) % 12]}`])) });
    const z = zodiacOf(b); if (z) Q.push({ q:`${GEN[u]} burcu ne?`, ...opts(z[1] + ' ' + z[0], ZODIAC.slice(0, 12).map(x => x[1] + ' ' + x[0])) }); } });
  if (msgs.length > 20) {
    const by = { arda:0, yagmur:0 }; msgs.forEach(m => { if (by[m.sender] !== undefined) by[m.sender]++; });
    Q.push({ q:'Kim daha çok mesaj atmış?', ...opts(by.arda >= by.yagmur ? 'Arda ☀️' : 'Yağmur 🌙', ['Arda ☀️', 'Yağmur 🌙', 'Tam olarak eşit', 'Kimse bilmiyor 🤫']) });
    const first = msgs.reduce((a, b) => a.ts <= b.ts ? a : b); Q.push({ q:'Bu sohbetteki ilk mesajı kim attı?', ...opts(nameOf(first.sender), ['Arda', 'Yağmur', 'İkimiz aynı anda', 'Hatırlamıyorum']) });
    const n = msgs.length, r = Math.round(n / 100) * 100 || n; Q.push({ q:'Yaklaşık kaç mesajlaştık?', ...opts('~' + r.toLocaleString('tr-TR'), nums(r, Math.max(300, r * .4)).map(x => '~' + (Math.round(x / 100) * 100 || x).toLocaleString('tr-TR'))) });
    const st = periodStats(0, Date.now() + 864e5);
    if (st.emo.length) Q.push({ q:'En çok kullandığımız emoji hangisi?', ...opts(st.emo[0][0], ['😂','❤️','🥺','😍','🙈','😘','💗','🤍','😭','🙄'].concat(st.emo.slice(1).map(e => e[0]))) });
    Q.push({ q:'Günün en çok hangi saatinde konuşuyoruz?', ...opts(pad(st.peak) + ':00', nums(st.peak, 6).map(x => pad(x % 24) + ':00')) });
    if (st.words.length) Q.push({ q:'Sohbette en sık geçen (4+ harfli) kelime?', ...opts(st.words[0][0], st.words.slice(1).map(w => w[0]).concat(['tamam','canım','aşkım','seviyorum','günaydın'])) });
    if (st.topDay) Q.push({ q:'En çok mesajlaştığımız gün hangisi?', ...opts(fmtDate(parseD(st.topDay[0])), Object.keys(MSGS.reduce((o, m) => { o[ymd(new Date(m.ts))] = 1; return o; }, {})).filter(k => k !== st.topDay[0]).sort(() => Math.random() - .5).slice(0, 5).map(k => fmtDate(parseD(k)))) });
    const calls = msgs.filter(m => m.callType && !m.callMissed).length; Q.push({ q:'Kaç kez (cevaplı) aradık birbirimizi?', ...opts(String(calls), nums(calls + 3, Math.max(4, calls * .5)).map(String)) });
  }
  ['arda','yagmur'].forEach(u => { const ll = (S._lovelang || {})[u]; if (ll) { const top = Object.entries(ll).sort((a, b) => b[1] - a[1])[0][0]; Q.push({ q:`${GEN[u]} baskın sevgi dili?`, ...opts(LL[top][1], Object.values(LL).map(x => x[1])) }); } });
  const base = [{ q:'Sitemizin adı ne?', ...opts('Lilyum', ['Papatya','Gül Bahçesi','Menekşe']) }, { q:'Arda hangi şehirde?', ...opts('İzmir', ['Kırıkkale','Ankara','İstanbul']) }, { q:'Yağmur hangi şehirde?', ...opts('Kırıkkale', ['İzmir','Ankara','Bursa']) }];
  return sh(Q).concat(sh(base)).slice(0, 12);
}
const QUIZ_LADDER = [100, 200, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 1000000];
function openRelQuiz(){
  R('lovelang').once('value').then(s => { S._lovelang = s.val() || {};
  openPage('💰 Bizi Ne Kadar Biliyoruz?', (body, onClean) => {
    let Q = null, i = 0, j50 = true, jAud = true, hidden = [], aud = null, lock = false;
    const ref = R('arcade/quiz'); let best = {};
    const intro = () => { body.innerHTML = `<div class="sd-hero"><div class="num e">💰</div><b>Milyoner, ama soru sizsiniz!</b><br><small>Sorular sohbetinizden ve özel günlerinizden üretilir.</small></div><div class="scores">${['arda','yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${(best[u] || 0).toLocaleString('tr-TR')}</b></div>`).join('')}</div><button class="btn pink full" id="mqS">▶ Başla</button>`; $('#mqS', body).onclick = () => { Q = buildRelQuiz(); i = 0; j50 = jAud = true; draw(); }; };
    const draw = () => {
      const q = Q[i]; if (!q) return end(QUIZ_LADDER[Math.min(Q.length, QUIZ_LADDER.length) - 1], true);
      body.innerHTML = `<div class="mq-ladder">${QUIZ_LADDER.slice(0, Q.length).map((v, k) => `<span class="${k === i ? 'on' : k < i ? 'ok' : ''}">${v.toLocaleString('tr-TR')}</span>`).reverse().join('')}</div>
        <div class="mq-q">${esc(q.q)}</div><div class="mq-opts">${q.o.map((o, k) => `<button data-k="${k}" ${hidden.includes(k) ? 'disabled class="gone"' : ''}><b>${'ABCD'[k]}:</b> ${esc(o)}${aud ? `<i style="width:${aud[k]}%"></i><em>%${aud[k]}</em>` : ''}</button>`).join('')}</div>
        <div class="row2"><button class="btn sec" id="mq50" ${j50 ? '' : 'disabled'}>½ 50:50</button><button class="btn sec" id="mqA" ${jAud ? '' : 'disabled'}>👥 Seyirci</button></div><button class="btn ghost full" id="mqQ">🏳️ Çekil (${i ? QUIZ_LADDER[i - 1].toLocaleString('tr-TR') : 0})</button>`;
      $$('.mq-opts button', body).forEach(b => b.onclick = () => { if (lock) return; lock = true; const k = +b.dataset.k; b.classList.add('pick');
        setTimeout(() => { const ok = k === q.a; $$('.mq-opts button', body)[q.a].classList.add('right'); if (!ok) b.classList.add('bad'); vibrate(ok ? 20 : [60, 40, 60]);
          setTimeout(() => { lock = false; hidden = []; aud = null; if (ok) { i++; draw(); } else end(i >= 5 ? QUIZ_LADDER[4] : 0, false); }, 1100); }, 700); });
      $('#mq50', body).onclick = () => { j50 = false; hidden = [0, 1, 2, 3].filter(k => k !== q.a).sort(() => Math.random() - .5).slice(0, 2); draw(); };
      $('#mqA', body).onclick = () => { jAud = false; const r = 40 + Math.floor(Math.random() * 35); let rest = 100 - r; aud = [0, 1, 2, 3].map(k => { if (k === q.a) return r; if (hidden.includes(k)) return 0; const x = Math.floor(Math.random() * rest * .7); rest -= x; return x; }); const left = 100 - aud.reduce((a, b) => a + b, 0); const fk = [0, 1, 2, 3].find(k => k !== q.a && !hidden.includes(k)); if (fk !== undefined) aud[fk] += left; else aud[q.a] += left; draw(); };
      $('#mqQ', body).onclick = () => end(i ? QUIZ_LADDER[i - 1] : 0, true);
    };
    const end = (won, ok) => { saveBest('quiz', won); body.innerHTML = `<div class="sd-hero"><div class="num">${ok ? '🏆' : '💔'}</div><b>${won.toLocaleString('tr-TR')} puan</b><br><small>${ok ? 'Tebrikler!' : 'Yanlış cevap — ama baraj puanını kaptın 😉'}</small></div><button class="btn pink full" id="mqR">↻ Tekrar</button>`; $('#mqR', body).onclick = () => { Q = null; intro(); }; };
    const cb = ref.on('value', s2 => { best = s2.val() || {}; if (!Q) intro(); });
    onClean(() => ref.off('value', cb));
  }); });
}

/* =========================================================
   78. PİŞTİ
   ========================================================= */
const PS_SUITS = { S:'♠', H:'♥', D:'♦', C:'♣' };
const psRank = c => c.slice(1), psCard = (c, cls = '') => `<span class="pcard ${'HD'.includes(c[0]) ? 'red' : ''} ${cls}">${psRank(c)}<i>${PS_SUITS[c[0]]}</i></span>`;
function psPoints(cards){ return cards.reduce((s2, c) => s2 + (psRank(c) === 'J' || psRank(c) === 'A' ? 1 : 0) + (c === 'C2' ? 2 : 0) + (c === 'D10' ? 3 : 0), 0); }
function psNew(first){
  const deck = []; 'SHDC'.split('').forEach(s2 => ['A','2','3','4','5','6','7','8','9','10','J','Q','K'].forEach(r => deck.push(s2 + r)));
  deck.sort(() => Math.random() - .5); let table = deck.splice(0, 4); while (psRank(table[3]) === 'J') { deck.push(table.pop()); deck.splice(0, 0); table.push(deck.shift()); }
  return { deck, table, hands:{ arda:deck.splice(0, 4), yagmur:deck.splice(0, 4) }, cap:{ arda:0, yagmur:0 }, pts:{ arda:0, yagmur:0 }, pisti:{ arda:0, yagmur:0 }, ncards:{ arda:0, yagmur:0 }, turn:first, first, last:null, over:false, msg:'' };
}
function openPisti(){
  openPage('🃏 Pişti', (body, onClean) => {
    const ref = R('games/pisti'); let d = null;
    const draw = () => {
      if (!d || !d.deck) { body.innerHTML = '<div class="sd-hero"><div class="num e">🃏</div><b>Pişti</b><br><small>Yerdeki son kartla aynı kartı ya da Vale (J) atarak kartları topla. Tek kartı aynısıyla alırsan PİŞTİ! (10 puan, Vale ile Vale 20)</small></div><button class="btn pink full" id="psS">▶ Başla</button>'; $('#psS', body).onclick = () => ref.set(Object.assign(psNew(ME), { total:(d && d.total) || {} })); return; }
      const hand = toArr((d.hands || {})[ME]), tbl = toArr(d.table), my = d.turn === ME && !d.over, tot = d.total || {};
      body.innerHTML = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score ${d.turn === u && !d.over ? 'turn' : ''}">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${(d.pts || {})[u] || 0}</b><small>🃏${(d.ncards || {})[u] || 0} · Pişti ${(d.pisti || {})[u] || 0}</small></div>`).join('')}</div>
        <div class="status-pill ${my ? 'mine' : d.over ? 'end' : ''}">${d.over ? d.msg : my ? 'Sıra sende — kart at' : `Sıra ${esc(nameOf(d.turn))}'da`}${d.msg && !d.over ? ' · ' + esc(d.msg) : ''}</div>
        <div class="pisti"><div class="ps-opp">${toArr((d.hands || {})[PARTNER]).map(() => '<span class="pcard back"></span>').join('')}</div>
          <div class="ps-table">${tbl.length ? tbl.slice(-4).map((c, k, a) => psCard(c, k === a.length - 1 ? 'top' : 'under')).join('') : '<small class="mut">yer boş</small>'}<em>${tbl.length > 4 ? '+' + (tbl.length - 4) : ''}</em></div>
          <div class="ps-deck">🂠 ${toArr(d.deck).length}</div>
          <div class="ps-hand">${hand.map((c, k) => `<button data-k="${k}" ${my ? '' : 'disabled'}>${psCard(c)}</button>`).join('')}</div></div>
        <div class="row2" style="margin-top:10px"><button class="btn sec" id="psN">♻️ Yeni El</button><button class="btn ghost" disabled>Toplam ☀️${tot.arda || 0} – ${tot.yagmur || 0}🌙</button></div>`;
      $$('.ps-hand [data-k]', body).forEach(b => b.onclick = () => ref.transaction(c => {
        if (!c || c.over || c.turn !== ME) return; const h = toArr(c.hands[ME]), k = +b.dataset.k, card = h[k]; if (!card) return; h.splice(k, 1); c.hands[ME] = h;
        const t = toArr(c.table), top = t[t.length - 1]; c.msg = '';
        if (top && (psRank(top) === psRank(card) || psRank(card) === 'J')) {
          const taken = t.concat(card), pis = t.length === 1 && psRank(top) === psRank(card);
          c.pts[ME] += psPoints(taken) + (pis ? (psRank(card) === 'J' ? 20 : 10) : 0); c.ncards[ME] += taken.length; if (pis) { c.pisti[ME]++; c.msg = `🎉 ${nameOf(ME)} PİŞTİ yaptı!`; } else c.msg = `${nameOf(ME)} ${taken.length} kart aldı`;
          c.table = []; c.last = ME;
        } else c.table = t.concat(card);
        c.turn = ME === 'arda' ? 'yagmur' : 'arda';
        const deck = toArr(c.deck);
        if (!toArr(c.hands.arda).length && !toArr(c.hands.yagmur).length) {
          if (deck.length) { c.hands.arda = deck.splice(0, 4); c.hands.yagmur = deck.splice(0, 4); c.deck = deck; }
          else { const rest = toArr(c.table); if (rest.length && c.last) { c.pts[c.last] += psPoints(rest); c.ncards[c.last] += rest.length; c.table = []; }
            if (c.ncards.arda !== c.ncards.yagmur) c.pts[c.ncards.arda > c.ncards.yagmur ? 'arda' : 'yagmur'] += 3;
            c.over = true; const w = c.pts.arda === c.pts.yagmur ? null : c.pts.arda > c.pts.yagmur ? 'arda' : 'yagmur'; c.msg = w ? `🏆 ${nameOf(w)} kazandı! (${c.pts.arda}–${c.pts.yagmur})` : '🤝 Berabere';
            c.total = c.total || {}; if (w) c.total[w] = (c.total[w] || 0) + 1; c.score = c.total; }
        }
        return c;
      }).then(r => { const v = r.snapshot && r.snapshot.val(); if (v && /PİŞTİ/.test(v.msg || '')) confetti(['🃏','🎉'], 20); vibrate(10); }));
      armConfirm($('#psN', body), () => ref.set(Object.assign(psNew(d.first === 'arda' ? 'yagmur' : 'arda'), { total:d.total || {}, score:d.total || {} })));
    };
    const cb = ref.on('value', s => { d = s.val(); draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   79. MANGALA
   ========================================================= */
function mgNew(first){ const p = Array(14).fill(4); p[6] = 0; p[13] = 0; return { p, turn:first, first, over:false, msg:'' }; }
function mgMove(st, who, pit){
  const p = st.p.slice(), base = who === 'arda' ? 0 : 7, store = base + 6, oppStore = who === 'arda' ? 13 : 6;
  let n = p[pit]; if (!n) return null; p[pit] = 0; let i = pit, msg = '';
  if (n === 1) { i = (i + 1) % 14; p[i]++; n = 0; } else { p[i]++; n--; }
  while (n > 0) { i = (i + 1) % 14; if (i === oppStore) continue; p[i]++; n--; }
  let again = i === store;
  const own = i >= base && i < base + 6;
  if (!own && i !== store && i !== oppStore && p[i] % 2 === 0) { p[store] += p[i]; msg = `${p[i]} taş kazandı (çift)`; p[i] = 0; }
  else if (own && p[i] === 1 && p[12 - i] > 0) { p[store] += p[12 - i] + 1; msg = `${p[12 - i] + 1} taş kazandı (boş kuyu)`; p[12 - i] = 0; p[i] = 0; }
  const sideA = p.slice(0, 6).reduce((a, b) => a + b, 0), sideB = p.slice(7, 13).reduce((a, b) => a + b, 0);
  let over = false;
  if (!sideA || !sideB) { over = true; if (!sideA) { p[6] += sideB; for (let k = 7; k < 13; k++) p[k] = 0; } else { p[13] += sideA; for (let k = 0; k < 6; k++) p[k] = 0; } }
  if (again && !over) msg = (msg ? msg + ' · ' : '') + 'tekrar oynar';
  return { p, turn:over ? null : again ? who : (who === 'arda' ? 'yagmur' : 'arda'), over, msg };
}
function openMangala(){
  openPage('🥜 Mangala', (body, onClean) => {
    const ref = R('games/mangala'); let d = null;
    const draw = () => {
      if (!d || !d.p) { ref.set(Object.assign(mgNew('arda'), { score:(d && d.score) || {} })); return; }
      const p = toArr(d.p), me = ME === 'arda', myPits = me ? [0,1,2,3,4,5] : [7,8,9,10,11,12], opPits = me ? [12,11,10,9,8,7] : [5,4,3,2,1,0], myS = me ? 6 : 13, opS = me ? 13 : 6, my = d.turn === ME && !d.over, sc = d.score || {};
      const pit = (i, mine) => `<button class="mg-pit ${mine && my && p[i] ? 'can' : ''}" data-i="${i}" ${mine && my && p[i] ? '' : 'disabled'}><span>${'●'.repeat(Math.min(p[i], 12))}</span><b>${p[i]}</b></button>`;
      body.innerHTML = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score ${d.turn === u ? 'turn' : ''}">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>
        <div class="status-pill ${my ? 'mine' : d.over ? 'end' : ''}">${d.over ? esc(d.msg) : (my ? 'Sıra sende — kuyu seç' : `Sıra ${esc(nameOf(d.turn))}'da`) + (d.msg ? ' · ' + esc(d.msg) : '')}</div>
        <div class="mg-board"><div class="mg-store"><b>${p[opS]}</b><small>${esc(nameOf(PARTNER))}</small></div><div class="mg-rows"><div class="mg-row">${opPits.map(i => pit(i, false)).join('')}</div><div class="mg-row">${myPits.map(i => pit(i, true)).join('')}</div></div><div class="mg-store me"><b>${p[myS]}</b><small>Sen</small></div></div>
        <p class="mut small center">Taşlar saat yönünün tersine dağıtılır. Son taş hazinene düşerse tekrar oynarsın; rakip kuyuyu çift yaparsan oradaki taşları alırsın; kendi boş kuyuna düşerse karşısındakileri alırsın.</p>
        <button class="btn sec full" id="mgN">♻️ Yeni Oyun</button>`;
      $$('.mg-pit[data-i]:not([disabled])', body).forEach(b => b.onclick = () => ref.transaction(c => {
        if (!c || c.over || c.turn !== ME) return; const r = mgMove({ p:toArr(c.p) }, ME, +b.dataset.i); if (!r) return;
        Object.assign(c, r); if (r.over) { const w = r.p[6] === r.p[13] ? null : r.p[6] > r.p[13] ? 'arda' : 'yagmur'; c.msg = w ? `🏆 ${nameOf(w)} kazandı! (${r.p[6]}–${r.p[13]})` : '🤝 Berabere'; c.score = c.score || {}; if (w) c.score[w] = (c.score[w] || 0) + 1; }
        return c; }).then(() => vibrate(10)));
      armConfirm($('#mgN', body), () => ref.set(Object.assign(mgNew(d.first === 'arda' ? 'yagmur' : 'arda'), { score:d.score || {} })));
    };
    const cb = ref.on('value', s => { d = s.val(); draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   80. SAYI TAHMİNİ (Sayı Bulmaca)
   ========================================================= */
function sbHint(secret, g){ let plus = 0, minus = 0; for (let i = 0; i < 4; i++) { if (g[i] === secret[i]) plus++; else if (secret.includes(g[i])) minus++; } return { plus, minus }; }
function openNumGuess(){
  openPage('🔢 Sayı Bulmaca', (body, onClean) => {
    const ref = R('games/sayi'); let d = null, cur = '';
    const valid = s2 => /^[1-9]\d{3}$/.test(s2) && new Set(s2).size === 4;
    const draw = () => {
      d = d || {}; const sec = d.secret || {}, gs = d.guesses || {}, mineG = toArr(gs[ME]), hisG = toArr(gs[PARTNER]), sc = d.score || {};
      const solved = u => toArr(gs[u]).some(x => x.h && x.h.plus === 4);
      const phase = !sec[ME] ? 'set' : !sec[PARTNER] ? 'wait' : d.winner ? 'end' : 'play';
      const pad2 = `<div class="sb-cur">${(cur + '____').slice(0, 4).split('').map(c => `<span>${c === '_' ? '' : c}</span>`).join('')}</div><div class="keypad sb-kp">${[1,2,3,4,5,6,7,8,9,0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="x">⌫</button><button data-n="ok" class="pink">✓</button></div>`;
      body.innerHTML = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>` +
        (phase === 'set' ? `<div class="status-pill mine">Gizli 4 basamaklı sayını belirle (rakamlar farklı, 0 ile başlamaz)</div>${pad2}`
        : phase === 'wait' ? `<div class="status-pill">🔒 Sayın: ${esc(sec[ME])} · ${esc(nameOf(PARTNER))} sayısını seçiyor…</div>`
        : phase === 'end' ? `<div class="status-pill end">🏆 ${esc(nameOf(d.winner))} buldu! ${esc(GEN[PARTNER])} sayısı: ${esc(sec[PARTNER])}</div><button class="btn pink full" id="sbN">♻️ Yeni Oyun</button>`
        : `<div class="status-pill mine">${esc(GEN[PARTNER])} sayısını bul · senin sayın: ${esc(sec[ME])}</div>${pad2}`) +
        `<div class="row2" style="margin-top:12px"><div><div class="section-title" style="padding:4px 0">Senin tahminlerin (${mineG.length})</div>${mineG.slice().reverse().map(x => `<div class="sb-g"><b>${esc(x.g)}</b><span class="p">+${x.h.plus}</span><span class="m">-${x.h.minus}</span></div>`).join('')}</div>
          <div><div class="section-title" style="padding:4px 0">${esc(nameOf(PARTNER))} (${hisG.length})</div>${hisG.slice().reverse().map(x => `<div class="sb-g"><b>${esc(x.g)}</b><span class="p">+${x.h.plus}</span><span class="m">-${x.h.minus}</span></div>`).join('')}</div></div>
        <p class="mut small center">+ doğru rakam doğru yerde · − doğru rakam yanlış yerde. İlk bulan kazanır.</p>`;
      const kp = $('.keypad', body); if (kp) kp.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = b.dataset.n;
        if (n === 'x') cur = cur.slice(0, -1); else if (n === 'ok') { if (!valid(cur)) { toast('4 farklı rakam, 0 ile başlamasın'); return; }
          if (phase === 'set') ref.child('secret/' + ME).set(cur);
          else { const h = sbHint(sec[PARTNER], cur); ref.child('guesses/' + ME).push({ g:cur, h, ts:TS }); if (h.plus === 4) ref.transaction(c => { if (!c || c.winner) return; c.winner = ME; c.score = c.score || {}; c.score[ME] = (c.score[ME] || 0) + 1; return c; }).then(() => confetti(['🔢','🎉'], 24)); }
          cur = ''; } else if (cur.length < 4 && !cur.includes(n)) cur += n; draw(); };
      const nb = $('#sbN', body); if (nb) nb.onclick = () => ref.set({ score:d.score || {} });
    };
    const cb = ref.on('value', s => { d = s.val(); draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   81. GENEL SKOR TABLOSU
   ========================================================= */
const SCORE_GAMES = [['chess','♟️ Satranç'],['tavla','🎯 Tavla'],['c4',"🔴 4'lü Bağla"],['bs','🚢 Amiral Battı'],['sos','⭕ SOS'],['tkm','✊ Taş-Kâğıt-Makas'],['hang','💔 Adam Asmaca'],['mem','🃏 Hafıza'],['isim','✍️ İsim-Şehir'],['pisti','🃏 Pişti'],['mangala','🥜 Mangala'],['sayi','🔢 Sayı Bulmaca'],['draw','🎨 Çiz-Bil']];
function addWin(game, u){ if (!game || !USERS[u]) return; R(`games/_wins/${game}/${u}`).transaction(c => (+c || 0) + 1).catch(() => {}); }
const WIN_GAMES = ['chess','bs','sos','isim'];
async function loadGameScores(){
  const out = {}; await Promise.all(SCORE_GAMES.map(([g]) => R(WIN_GAMES.includes(g) ? `games/_wins/${g}` : `games/${g}/${g === 'draw' ? 'scores' : 'score'}`).once('value').then(s => { out[g] = { score:s.val() || {} }; }).catch(() => {})));
  S.gamesAll = out; return out;
}
function openLeaderboard(){
  openPage('🏆 Skor Tablomuz', async body => {
    body.innerHTML = '<div class="mut center" style="padding:30px">Yükleniyor…</div>';
    const [G, A, P] = await Promise.all([loadGameScores(), R('arcade').once('value').then(s => s.val() || {}), R('photoch').once('value').then(s => s.val() || {})]);
    const tot = { arda:0, yagmur:0 }, rows = [];
    SCORE_GAMES.forEach(([g, n]) => { const sc = (G[g] || {}).score || {}; const a = +sc.arda || 0, y = +sc.yagmur || 0; if (a || y) { rows.push([n, a, y]); tot.arda += a; tot.yagmur += y; } });
    const stars = u => Object.values(P).reduce((s2, day) => s2 + (+(((day || {})[u] || {}).stars) || 0), 0);
    const lead = tot.arda === tot.yagmur ? null : tot.arda > tot.yagmur ? 'arda' : 'yagmur';
    body.innerHTML = `<div class="lb-hero">${['arda','yagmur'].map(u => `<div class="${lead === u ? 'crown' : ''}">${lead === u ? '<span class="cr">👑</span>' : ''}${avatar(u, 'lg')}<b>${tot[u]}</b><small>${esc(nameOf(u))}</small></div>`).join('<em>VS</em>')}</div>
      <div class="card"><div class="card-h">🎮 Oyun galibiyetleri</div>${rows.map(([n, a, y]) => `<div class="lb-row"><span>${n}</span><b class="${a > y ? 'w' : ''}">${a}</b><b class="${y > a ? 'w' : ''}">${y}</b></div>`).join('') || '<p class="mut small">Henüz oyun oynanmadı.</p>'}</div>
      <div class="card"><div class="card-h">🕹️ Arcade rekorları</div>${Object.entries(ARCADE).concat([['quiz',['💰 Bilgi Yarışması']]]).map(([g, [n]]) => { const a = ((A[g] || {}).arda) || 0, y = ((A[g] || {}).yagmur) || 0; return `<div class="lb-row"><span>${n}</span><b class="${a > y ? 'w' : ''}">${a.toLocaleString('tr-TR')}</b><b class="${y > a ? 'w' : ''}">${y.toLocaleString('tr-TR')}</b></div>`; }).join('')}</div>
      <div class="card"><div class="card-h">📸 Fotoğraf yarışması</div><div class="lb-row"><span>Toplam yıldız</span><b>${stars('arda')}⭐</b><b>${stars('yagmur')}⭐</b></div></div>`;
  });
}

/* =========================================================
   82. SADECE İKİMİZ: GİZLİ SOHBET + YENİ FLÖRT OYUNLARI
   ========================================================= */
function pSecretChat(){
  privPage('🤫 Gizli Sohbet', (body, onClean) => {
    const ref = R('private/chat');
    body.innerHTML = `<p class="mut small center">Bu sohbet ana sohbette, bildirimlerde ve ana ekranda hiç görünmez. Mesajlar 24 saat sonra kendiliğinden silinir.</p>
      <div class="sc-list" id="scL"></div><div class="sc-bar"><input id="scI" maxlength="1000" placeholder="Fısılda…" autocomplete="off"><button class="btn pink" id="scS">➤</button></div>`;
    const list = $('#scL', body), inp = $('#scI', body); let d = {};
    const draw = () => {
      const arr = Object.entries(d).filter(([, v]) => v && v.text && (!v.exp || v.exp > now())).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
      list.innerHTML = arr.map(([id, v]) => `<div class="sc-m ${v.by === ME ? 'me' : ''}" data-id="${esc(id)}"><p>${esc(v.text)}</p><small>${fmtTime(v.ts || 0)}${v.by === ME ? ' · <button class="sc-x" data-rm="' + esc(id) + '">sil</button>' : ''}</small></div>`).join('') || '<div class="mut center small" style="padding:30px">Henüz fısıltı yok 🤫</div>';
      list.scrollTop = list.scrollHeight;
      $$('[data-rm]', list).forEach(b => b.onclick = () => ref.child(b.dataset.rm).remove());
      arr.filter(([, v]) => v.exp && v.exp < now() + 1000 && v.by === ME).forEach(([id]) => ref.child(id).remove());
    };
    const send = () => { const t = inp.value.trim(); if (!t) return; ref.push({ by:ME, text:t, ts:TS, exp:now() + 864e5 }); inp.value = ''; inp.focus(); };
    $('#scS', body).onclick = send; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
    const cb = ref.limitToLast(200).on('value', s => { d = s.val() || {}; draw(); });
    // eskiyenleri temizle (yalnızca kendi mesajlarını)
    ref.once('value').then(s => Object.entries(s.val() || {}).forEach(([id, v]) => { if (v && v.exp && v.exp < now() && v.by === ME) ref.child(id).remove(); }));
    onClean(() => ref.off('value', cb));
  });
}

/* ---- Isınma Merdiveni ---- */
const LADDER = [
  ['☕','Bugün ona dair en çok neyi düşündün? Bir cümleyle yaz.'],
  ['📸','Telefonundaki ona ait en sevdiğin fotoğrafı gönder.'],
  ['🎤','10 saniyelik bir sesli mesajla sadece "iyi geceler" de — ama en yumuşak sesinle.'],
  ['😏','Onda en çok bayıldığın fiziksel özelliği söyle.'],
  ['💭','Seni ilk kez "çok çekici" bulduğu anı tahmin et.'],
  ['🫦','Bir sonraki buluşmada ilk yapacağın şeyi tek kelimeyle yaz.'],
  ['🌙','Gözlerini kapat ve ona 20 saniye fısıldayarak bir şey anlat (sesli mesaj).'],
  ['🔥','"Şu an yanımda olsan…" cümlesini tamamla.'],
  ['💋','Ona en sevdiğin öpücük türünü anlat.'],
  ['🗝️','Bir sonraki buluşma için ona tek bir gizli kural koy.']
];
function pLadder(){
  privPage('🪜 Isınma Merdiveni', (body, onClean) => {
    const ref = R('private/ladder'); let d = {};
    const draw = () => {
      const step = Math.min(d.step || 0, LADDER.length), done = d.done || {};
      body.innerHTML = `<p class="mut small center">Basamakları birlikte çıkın; ikiniz de tamamlayınca bir üst basamak açılır.</p>
        <div class="ladder">${LADDER.map((l, i) => { const st = i < step ? 'ok' : i === step ? 'cur' : 'kilit'; return `<div class="ld ${st}"><span>${st === 'kilit' ? '🔒' : l[0]}</span><div><b>${i + 1}. basamak</b><p>${st === 'kilit' ? 'Önceki basamağı bitirin' : esc(l[1])}</p>${st === 'cur' ? `<div class="row" style="margin-top:6px">${['arda','yagmur'].map(u => `<small class="${done[u] ? 'ok' : ''}">${done[u] ? '✅' : '⏳'} ${esc(nameOf(u))}</small>`).join('')}</div>${done[ME] ? '' : '<button class="btn pink" id="ldDone" style="margin-top:8px">Yaptım ✓</button>'}` : ''}</div></div>`; }).join('')}</div>
        ${step >= LADDER.length ? '<div class="status-pill end">🔥 Zirvedesiniz! Gerisi buluşmada…</div>' : ''}<button class="btn ghost full" id="ldR">↺ Baştan başla</button>`;
      const b = $('#ldDone', body); if (b) b.onclick = () => ref.transaction(c => { c = c || { step:0 }; c.done = c.done || {}; c.done[ME] = true; if (c.done.arda && c.done.yagmur) { c.step = (c.step || 0) + 1; c.done = null; } return c; }).then(() => vibrate([20, 40, 20]));
      armConfirm($('#ldR', body), () => ref.set({ step:0 }));
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* ---- Cesaret Teklifleri ---- */
const DARE_IDEAS = ['Bu gece sana uyumadan önce fısıltılı bir sesli mesaj atacağım','Yarın bütün gün sana "aşkım" diye hitap etmek zorundasın','Bir sonraki buluşmada ilk 5 dakika sadece sarılacağız','Bana en çekici fotoğrafını göndereceksin (kıyafetli 😇)','Bu akşam 1 saat telefonu sadece bana ayıracaksın','Bir sonraki buluşmada kıyafetini ben seçeceğim','Bana 3 iltifatı sesli mesajla söyleyeceksin','Bir sonraki görüntülü aramada mum ışığı olacak'];
function pDares(){
  privPage('🎯 Cesaret Teklifleri', (body, onClean) => {
    const ref = R('private/dares'); let d = {};
    const draw = () => {
      const arr = Object.entries(d).filter(([, v]) => v && v.text).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
      const row = ([id, v]) => { const toMe = v.to === ME; return `<div class="dare ${v.st || 'bekliyor'}"><div class="dh">${avatar(v.by, 'xs')}<small>${toMe ? esc(nameOf(v.by)) + ' sana teklif etti' : esc(DAT[v.to]) + ' teklif ettin'} · ${fmtShort(v.ts)}</small></div><p>${esc(v.text)}</p>${v.counter ? `<p class="small">↪️ Karşı teklif: <b>${esc(v.counter)}</b></p>` : ''}
        <div class="row">${toMe && (!v.st || v.st === 'bekliyor') ? `<button class="mini-btn" data-a="kabul" data-id="${esc(id)}">✅ Kabul</button><button class="mini-btn" data-a="karsi" data-id="${esc(id)}">↪️ Karşı teklif</button><button class="mini-btn" data-a="pas" data-id="${esc(id)}">🙅 Pas</button>` : `<span class="badge">${{ kabul:'✅ Kabul edildi', pas:'🙅 Pas geçildi', karsi:'↪️ Karşı teklif', tamam:'🏁 Yapıldı', bekliyor:'⏳ Bekliyor' }[v.st || 'bekliyor']}</span>`}${v.st === 'kabul' ? `<button class="mini-btn" data-a="tamam" data-id="${esc(id)}">🏁 Yapıldı</button>` : ''}${v.st === 'karsi' && !toMe ? `<button class="mini-btn" data-a="kabul" data-id="${esc(id)}">✅ Karşıyı kabul et</button>` : ''}${v.by === ME ? `<button class="bk-x" data-rm="${esc(id)}">✕</button>` : ''}</div></div>`; };
      body.innerHTML = `<p class="mut small center">Ona tatlı-cesur bir teklif yap; kabul eder, pas geçer ya da karşı teklif verir.</p>
        <div class="ow-presets" id="drP">${DARE_IDEAS.map(x => `<button>${esc(x)}</button>`).join('')}</div>
        <div class="stack" style="margin:10px 0 14px"><textarea id="drT" rows="2" maxlength="200" placeholder="Teklifin…"></textarea><button class="btn pink full" id="drS">🎯 Teklif Et</button></div>${arr.map(row).join('') || '<div class="mut center small">Henüz teklif yok.</div>'}`;
      $('#drP', body).onclick = e => { const b = e.target.closest('button'); if (b) $('#drT', body).value = b.textContent; };
      $('#drS', body).onclick = () => { const t = $('#drT', body).value.trim(); if (!t) return; ref.push({ by:ME, to:PARTNER, text:t, st:'bekliyor', ts:TS }); $('#drT', body).value = ''; };
      $$('[data-a]', body).forEach(b => b.onclick = () => { const id = b.dataset.id, a = b.dataset.a;
        if (a === 'karsi') { const c = prompt('Karşı teklifin?'); if (c && c.trim()) ref.child(id).update({ st:'karsi', counter:c.trim().slice(0, 200) }); return; }
        ref.child(id + '/st').set(a); if (a === 'kabul') confetti(['😏','🔥'], 14); });
      bindDel(body, ref);
    };
    const cb = ref.on('value', s => { d = s.val() || {}; const t = $('#drT', body); if (!t || !t.value) draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* ---- Ya Hep Ya Hiç zarı ---- */
const YHYH = [
  ['💋','Ona en tatlı iltifatını sesli mesajla söyle', 2],['📸','Şu anki halinin fotoğrafını gönder', 2],['🤫','Ona hiç söylemediğin küçük bir sırrını yaz', 3],['🎶','Ona 15 saniye şarkı söyle', 3],
  ['😏','Onunla ilgili en son kurduğun hayali anlat', 3],['🫶','Ona neden aşık olduğunu 3 maddede yaz', 2],['🌙','Bu gece rüyanda onu görmek için ne yapacağını anlat', 1],['🔥','Bir sonraki buluşma için ona tek bir isteğini söyle', 4],
  ['🙈','En utandığın anını anlat', 3],['💌','Ona 3 cümlelik flörtöz bir mektup yaz', 3],['📞','Şimdi onu 1 dakikalığına ara', 4],['😘','Ona 10 tane öpücük emojisi ve bir "seni özledim" gönder', 1]
];
function pAllOrNothing(){
  privPage('🎲 Ya Hep Ya Hiç', (body, onClean) => {
    const ref = R('private/yhyh'); let d = {};
    const draw = () => {
      const cur = d.cur, sc = d.score || {};
      body.innerHTML = `<div class="scores">${['arda','yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>
        ${cur ? `<div class="res-card"><span class="badge c">${YHYH[cur.i][0]} ${esc(nameOf(cur.for))} için · ${YHYH[cur.i][2] * (cur.x || 1)} puan${cur.x === 2 ? ' (×2!)' : ''}</span><p>${esc(YHYH[cur.i][1])}</p></div>
          ${cur.for === ME && !cur.res ? '<div class="row2"><button class="btn pink" id="yhY">🔥 Hep! (yaptım)</button><button class="btn sec" id="yhN">🙈 Hiç (pas)</button></div><button class="btn ghost full" id="yhX">🎲 Riske gir: ×2 ya da sıfır</button>' : cur.res ? `<div class="status-pill end">${cur.res === 'hep' ? '🔥 Yaptı! +' + YHYH[cur.i][2] * (cur.x || 1) : cur.res === 'bust' ? '💥 Risk tutmadı, 0 puan' : '🙈 Pas geçti'}</div>` : `<div class="status-pill">${esc(nameOf(cur.for))} karar veriyor…</div>`}` : '<div class="sd-hero"><div class="num e">🎲</div><b>Zarı at, görev ona düşsün</b></div>'}
        <button class="btn ${cur && !cur.res ? 'sec' : 'pink'} full" id="yhR" style="margin-top:10px" ${cur && !cur.res ? 'disabled' : ''}>🎲 ${esc(DAT[PARTNER])} Zar At</button>`;
      $('#yhR', body).onclick = () => ref.child('cur').set({ i:Math.floor(Math.random() * YHYH.length), for:PARTNER, by:ME, ts:TS });
      const y = $('#yhY', body); if (y) y.onclick = () => ref.transaction(c => { if (!c || !c.cur || c.cur.res) return; c.cur.res = 'hep'; c.score = c.score || {}; c.score[ME] = (c.score[ME] || 0) + YHYH[c.cur.i][2] * (c.cur.x || 1); return c; }).then(() => confetti(['🔥','💋'], 16));
      const n = $('#yhN', body); if (n) n.onclick = () => ref.child('cur/res').set('pas');
      const x = $('#yhX', body); if (x) x.onclick = () => { if (Math.random() < .5) { ref.child('cur/x').set(2); toast('🎉 ×2! Şimdi yapma zamanı'); } else { ref.child('cur/res').set('bust'); toast('💥 Risk tutmadı'); } };
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => ref.off('value', cb));
  });
}

/* ---- Fısıltı Kartları ---- */
const WHISPER = ['Onu ilk gördüğün anı fısılda','Şu an yanında olsaydı ne yapardın, fısılda','Adını en tatlı halinle söyle','Ona sadece senin bildiğin bir lakap uydur ve fısılda','"İyi geceler"i hiç söylemediğin bir şekilde söyle','Ondan en çok neyi özlediğini fısılda','Bir sonraki buluşmanızın ilk 10 saniyesini anlat','Onun kokusunu tarif et','Sana dokunduğu en güzel anı anlat','Bir dahaki sefere kulağına ne fısıldayacağını şimdiden söyle','Gülüşünü taklit et 😄','Onu üç kelimeyle anlat, yavaşça'];
function pWhisper(){
  privPage('🌬️ Fısıltı Kartları', (body, onClean) => {
    const ref = R('private/whisper'); let d = {};
    const draw = () => {
      const c = d.card;
      body.innerHTML = `<p class="mut small center">Kart çek, içindekini <b>fısıldayarak</b> sesli mesaj olarak gönder. Sesli mesajlar burada saklanır, ana sohbete düşmez.</p>
        ${c ? `<div class="wh-card"><span>🌬️</span><p>${esc(WHISPER[c.i])}</p><small>${esc(nameOf(c.for))} fısıldayacak</small></div>` : '<div class="sd-hero"><div class="num e">🌬️</div><b>Bir kart çek</b></div>'}
        <div class="row2"><button class="btn sec" id="whD">🃏 ${esc(DAT[PARTNER])} Kart Çek</button>${c && c.for === ME ? `<button class="btn pink" id="whRec">${WH_REC ? '⏹️ Bitir & Gönder' : '🎙️ Fısılda'}</button>` : '<button class="btn sec" disabled>Bekle…</button>'}</div>
        <div class="section-title" style="padding:14px 0 6px">Fısıltılar</div>${Object.entries(d.voices || {}).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0)).map(([id, v]) => `<div class="bk"><button class="vplay" data-play="${esc(v.url)}">▶</button><div><span>${esc(nameOf(v.by))} · ${esc(WHISPER[v.i] || '')}</span><small>${fmtShort(v.ts)}</small></div>${v.by === ME ? `<button class="bk-x" data-rm="${esc(id)}">✕</button>` : ''}</div>`).join('') || '<div class="mut small center">Henüz fısıltı yok.</div>'}`;
      $('#whD', body).onclick = () => ref.child('card').set({ i:Math.floor(Math.random() * WHISPER.length), for:PARTNER, by:ME, ts:TS });
      const r = $('#whRec', body); if (r) r.onclick = async () => {
        if (WH_REC) { WH_REC.stop(); return; }
        try { const st = await navigator.mediaDevices.getUserMedia({ audio:audioCons() }); const mr = hqRecorder(st, 'audio'), ch = []; WH_REC = mr; mr.ondataavailable = e => ch.push(e.data);
          mr.onstop = async () => { WH_REC = null; stopStream(st); draw(); const blob = new Blob(ch, { type:mr.mimeType || 'audio/webm' }); toast('Gönderiliyor…', 20000);
            try { const url = await cloudUpload(new File([blob], 'fisilti.webm', { type:blob.type }), 'video'); ref.child('voices').push({ by:ME, url, i:c.i, ts:TS }); ref.child('card').remove(); toast('🌬️ Fısıltı gönderildi'); pushTo(PARTNER, { title:'🌬️', body:'Sana bir şey fısıldadı 🤫', tag:'priv', url:'./' }); } catch(e) { toast('Hata: ' + e.message); } };
          mr.start(); draw(); vibrate(20); } catch(e) { toast('Mikrofon izni gerekli'); }
      };
      const au = new Audio(); $$('[data-play]', body).forEach(b => b.onclick = () => { au.src = b.dataset.play; au.play().catch(() => {}); });
      $$('[data-rm]', body).forEach(b => armConfirm(b, () => ref.child('voices/' + b.dataset.rm).remove(), '?'));
    };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
    onClean(() => { ref.off('value', cb); if (WH_REC) { try { WH_REC.stop(); } catch(e){} } });
  });
}
let WH_REC = null;

/* =========================================================
   83. v9 BAĞLANTILARI
   ========================================================= */
$('#vfxChips').addEventListener('click', e => { const b = e.target.closest('[data-vfx]'); if (!b) return; VOICE_FX = b.dataset.vfx; renderVfxChips(); vibrate(8); });
let sendLp = null, sendLpFired = false;
sendBtn.addEventListener('pointerdown', () => { sendLpFired = false; if (!input.value.trim()) return; clearTimeout(sendLp); sendLp = setTimeout(() => { sendLpFired = true; vibrate(20); openFxSheet(); }, 500); });
['pointerup','pointerleave','pointercancel'].forEach(ev => sendBtn.addEventListener(ev, () => clearTimeout(sendLp)));
sendBtn.addEventListener('contextmenu', e => e.preventDefault());
$('#moodCard').addEventListener('click', e => { if (e.target.closest('[data-act="sos"]')) sendSOS(); });
$('#moodCard').addEventListener('pointerdown', e => { const b = e.target.closest('[data-act="hug"]'); if (b) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch(err){} hugStart(b); } });
['pointerup','pointercancel'].forEach(ev => $('#moodCard').addEventListener(ev, () => hugEnd()));
$('#moodCard').addEventListener('contextmenu', e => { if (e.target.closest('[data-act="hug"]')) e.preventDefault(); });
function listenV9(){
  R('listened').on('value', s => { const old = S.listened || {}; S.listened = s.val() || {}; if (CHAT_OPEN) diffKeys(old, S.listened).forEach(k => { if (MSG_MAP.has(k)) rerenderRow(k); }); });
  R('reminders').on('value', s => { S.reminders = s.val() || {}; processReminders(); });
  R('milestones').on('value', s => { S.msDone = s.val() || {}; checkMilestones(); });
  R('aynian').limitToLast(3).on('value', s => { S.aynian = s.val() || {}; renderAynianCard(); });
  R('nudges').on('value', s => { S.nudges = s.val() || {}; });
  R('peace').on('value', s => { S.peaceAll = s.val() || {}; });
  R('arcade').on('value', s => { S.arcade = s.val() || {}; });
  registerDevice();
  setTimeout(() => loadGameScores().then(checkBadges).catch(() => {}), 8000);
}
function renderHubV9(){ renderOurSong(); renderBackupCard(); renderBirthday(); renderAynianCard(); renderOnThisDay(); renderRecapCard(); renderHoroCard(); }

/* =========================================================
   84. ÇEVRİMDIŞI KUYRUK, TİKLER, ÇEVRİMİÇİ DURUMU
   ========================================================= */
const PENDING = new Set();
let BULK = false, bulkT = null, MSG_READY_RES = null;
const MSG_READY = new Promise(r => { MSG_READY_RES = r; });
function bulkRender(){ clearTimeout(bulkT); bulkT = setTimeout(() => { sortMsgs(); renderChatRow(); if (CHAT_OPEN) renderChat(false); }, 150); }
/* --- metin mesajları için kalıcı giden kutusu (sayfa yenilense bile) --- */
const OUTBOX_KEY = 'dh_outbox';
const outboxAll = () => { try { return JSON.parse(lsGet(OUTBOX_KEY, '[]')) || []; } catch(e) { return []; } };
const outboxSave = a => lsSet(OUTBOX_KEY, JSON.stringify(a));
const outboxAdd = it => { const a = outboxAll().filter(x => x.key !== it.key); a.push(it); outboxSave(a); };
const outboxDel = key => outboxSave(outboxAll().filter(x => x.key !== key));
function writeMsg(key, o, meta){
  PENDING.add(key); outboxAdd({ key, o, me:ME, meta });
  return MSG_REF.child(key).set(o).then(() => {
    PENDING.delete(key); outboxDel(key); refreshTicks(); renderChatRow();
    if (o.type !== 'system' && meta) pushForMessage(meta.f, meta.plain, meta.who, meta.enc);
    return MSG_REF.child(key);
  }).catch(e => {
    PENDING.delete(key); outboxDel(key); refreshTicks();
    toast('Gönderilemedi: ' + e.message, 4000);
  });
}
function flushOutbox(){ outboxAll().filter(x => x.me === ME && x.key && x.o).forEach(x => writeMsg(x.key, x.o, x.meta)); }
/* --- bağlantı çubuğu --- */
let netT = null;
function renderNetBar(){
  clearTimeout(netT);
  const show = () => { const off = S.connected === false; $$('.net-bar').forEach(b => b.classList.toggle('hidden', !off)); };
  if (S.connected === false) netT = setTimeout(show, 2500); else show();
}
addEventListener('online', () => { flushMediaOut(); });
addEventListener('offline', () => { S.connected = false; renderNetBar(); });
/* --- tikler --- */
const TK_SVG = {
  wait:'<svg viewBox="0 0 16 16" width="13" height="13"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.6V8l2.4 1.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  one:'<svg viewBox="0 0 16 11" width="15" height="11"><path d="M1.5 6l3.6 3.5L14.5 1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  two:'<svg viewBox="0 0 20 11" width="19" height="11"><path d="M1 6l3.4 3.4L12.6 1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.6 8.4l1 1L17.8 1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function tickState(m){
  if (m.pendingLocal || PENDING.has(m.key)) return 'wait';
  const rd = (S.reads || {})[PARTNER] || 0, dv = Math.max(+S.delivered || 0, rd);
  if (rd >= m.ts) return 'read';
  if (dv >= m.ts) return 'dlv';
  return 'sent';
}
const TK_TITLE = { wait:'Gönderilmeyi bekliyor', sent:'Gönderildi', dlv:'İletildi', read:'Okundu' };
function tickHTML(m){ const st = tickState(m); return `<span class="tk ${st}" title="${TK_TITLE[st]}">${st === 'wait' ? TK_SVG.wait : st === 'sent' ? TK_SVG.one : TK_SVG.two}</span>`; }
function refreshTicks(){
  if (!CHAT_OPEN) return;
  $$('#msgList .mrow.me').forEach(el => { const m0 = MSG_MAP.get(el.dataset.key), m = m0 && m0._gl || m0, t = el.querySelector('.tk'); if (!m || !t) return; const st = tickState(m); if (!t.classList.contains(st)) t.outerHTML = tickHTML(m); });
  updateSeen();
}
/* --- iletildi bilgisi: partnerin mesajı bu cihaza ulaşınca --- */
let delivMax = 0, delivT = null;
function markDelivered(ts){
  if (!ts || ts <= delivMax) return; delivMax = ts;
  clearTimeout(delivT); delivT = setTimeout(() => { const v = delivMax; R('delivered/' + ME).transaction(c => (+c || 0) < v ? v : undefined).catch(() => {}); }, 600);
}
/* --- bağlantı kesikken medya kuyruğu (IndexedDB'de saklanır) --- */
const IDB = {
  p:null,
  open(){ return this.p || (this.p = new Promise((res, rej) => { const r = indexedDB.open(IDB_NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('out', { keyPath:'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async run(mode, fn){ const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('out', mode), rq = fn(tx.objectStore('out')); tx.oncomplete = () => res(rq && rq.result); tx.onerror = () => rej(tx.error); }); },
  put(v){ return this.run('readwrite', s => s.put(v)).catch(() => {}); },
  del(id){ return this.run('readwrite', s => s.delete(id)).catch(() => {}); },
  all(){ return this.run('readonly', s => s.getAll()).catch(() => []); }
};
const MEDIA_OUT = new Map();
const isNetErr = e => !navigator.onLine || S.connected === false || /fetch|network|load failed|offline|internet/i.test(String(e && e.message || e));
function addLocalRow(it){
  const url = URL.createObjectURL(it.blob);
  const v = Object.assign({}, it.fields, { [it.urlField]:url, sender:ME, timestamp:it.ts });
  const m = normMsg(it.id, v); m.pendingLocal = true; m._i = insertIdx++;
  MSG_MAP.set(it.id, m); MSGS.push(m); sortMsgs();
  if (CHAT_OPEN) renderChat(true); renderChatRow();
}
async function sendMedia(file, rtype, urlField, fields){
  if (REPLY) { fields.replyTo = Object.assign({}, REPLY); clearReply(); }
  if (navigator.onLine && S.connected !== false) {
    try { const url = await cloudUpload(file, rtype); fields[urlField] = url; await sendMsg(fields, { noReply:true }); return 'sent'; }
    catch(e) { if (!isNetErr(e)) throw e; }
  }
  const it = { id:'local_' + Date.now().toString(36) + rid(), me:ME, blob:file, name:file.name, type:file.type, rtype, urlField, fields, ts:now() };
  MEDIA_OUT.set(it.id, it); IDB.put(it); addLocalRow(it);
  toast('📴 İnternet yok — bağlantı gelince otomatik gönderilecek', 3500);
  return 'queued';
}
function cancelMedia(id){ MEDIA_OUT.delete(id); IDB.del(id); onMsgRemoved(id); toast('Gönderim iptal edildi'); }
let mediaBusy = false;
async function flushMediaOut(){
  if (mediaBusy || !MEDIA_OUT.size || !navigator.onLine || S.connected === false || !MSG_REF) return; mediaBusy = true;
  try {
    for (const it of [...MEDIA_OUT.values()].sort((a, b) => a.ts - b.ts)) {
      try {
        const url = await cloudUpload(new File([it.blob], it.name || 'dosya', { type:it.type }), it.rtype);
        const f = Object.assign({}, it.fields, { [it.urlField]:url });
        MEDIA_OUT.delete(it.id); IDB.del(it.id); onMsgRemoved(it.id);
        await sendMsg(f, { noReply:true });
      } catch(e) { if (isNetErr(e)) break; MEDIA_OUT.delete(it.id); IDB.del(it.id); onMsgRemoved(it.id); toast('Gönderilemedi: ' + e.message); }
    }
  } finally { mediaBusy = false; }
}
async function restoreMediaOut(){ const all = await IDB.all(); (all || []).filter(it => it && it.me === ME).forEach(it => { if (MEDIA_OUT.has(it.id)) return; MEDIA_OUT.set(it.id, it); addLocalRow(it); }); flushMediaOut(); }
/* --- çevrimiçi: cihaz başına bağlantı kaydı --- */
function partnerOnline(p){
  const conns = Object.values((p && p.conns) || {});
  if (conns.length) return conns.some(c => c && c.vis && now() - (c.ts || 0) < 150000);
  return !!(p && p.online);
}
function applyPartnerPresence(){ const raw = S.presenceRaw || {}; const on = partnerOnline(raw); if (on === S.presence.online && S.presence._r === raw) return; S.presence = Object.assign({}, raw, { online:on, _r:raw }); renderChatRow(); renderChatHeader(); renderNotes(); }

/* =========================================================
   85. HIZLI AÇILIŞ: SON MESAJLAR + İSTEĞE BAĞLI TÜM GEÇMİŞ
   ========================================================= */
const PAGE_N = 500;
let FULL = false, FULL_P = null;
function msgTotal(){ return Math.max(MSGS.filter(m => !m.pendingLocal).length, +lsGet('dh_msgcount', '0') || 0); }
function ensureHistory(silent){
  if (FULL || !MSG_REF) return Promise.resolve(0);
  if (FULL_P) return FULL_P;
  const t = silent ? null : setTimeout(() => toast('📜 Tüm sohbet geçmişi yükleniyor…', 20000), 300);
  FULL_P = MSG_REF.once('value').then(snap => {
    clearTimeout(t);
    let added = 0;
    snap.forEach(c => {
      if (RESERVED.includes(c.key) || MSG_MAP.has(c.key)) return;
      const v = c.val(); if (!isMsgObj(v)) return;
      const m = normMsg(c.key, v); if (m.locked) queueDecrypt(m);
      m._i = insertIdx++; MSG_MAP.set(c.key, m); MSGS.push(m); added++;
    });
    FULL = true; sortMsgs();
    if (CHAT_OPEN && added) { renderFrom += added; renderChat(false); }
    afterFull();
    if (!silent && added) toast('📜 Geçmiş yüklendi', 1200); else if (!silent) closeToastSoon();
    return added;
  }).catch(e => { clearTimeout(t); FULL_P = null; if (!silent) toast('Geçmiş yüklenemedi: ' + e.message); return 0; });
  return FULL_P;
}
function closeToastSoon(){ const t = $('#toast'); if (t) setTimeout(() => t.classList.remove('show'), 200); }
function afterFull(){
  lsSet('dh_msgcount', String(MSGS.filter(m => !m.pendingLocal).length));
  lsSet('dh_fullday', ymd(new Date(now())));
  const days = { arda:new Set(), yagmur:new Set() };
  MSGS.forEach(m => { if (days[m.sender] && m.type !== 'system') days[m.sender].add(ymd(new Date(m.ts))); });
  lsSet('dh_bothdays', JSON.stringify([...days.arda].filter(d => days.yagmur.has(d)).sort().slice(-800)));
  STREAK_CACHE = { n:-1 };
  checkMilestones(); checkBadges(); if ($('#hub').classList.contains('active')) renderOnThisDay();
}
const bothDaysCache = () => { try { return new Set(JSON.parse(lsGet('dh_bothdays', '[]'))); } catch(e) { return new Set(); } };
const needAll = fn => function(...a){ if (FULL) return fn.apply(this, a); return ensureHistory().then(() => fn.apply(this, a)); };
openSearch = needAll(openSearch); openStats = needAll(openStats); openTimeline = needAll(openTimeline); openAlbum = needAll(openAlbum);
openDateJump = needAll(openDateJump); openBadges = needAll(openBadges); openRecap = needAll(openRecap); openRecapArchive = needAll(openRecapArchive);
openRelQuiz = needAll(openRelQuiz); openBackupSheet = needAll(openBackupSheet); openStarredSheet = needAll(openStarredSheet); openSaved = needAll(openSaved); openPinsSheet = needAll(openPinsSheet);
const _jump0 = jumpToMsg;
jumpToMsg = function(key){ if (!MSG_MAP.has(key) && !FULL) { ensureHistory().then(() => _jump0(key)); return; } _jump0(key); };
const _ms0 = checkMilestones; checkMilestones = function(){ if (FULL) _ms0(); };
const _cb0 = checkBadges; checkBadges = function(){ if (FULL) _cb0(); };
/* Geçmişte Bugün: tüm geçmişi indirmeden, yalnızca o günlerin mesajlarını getir */
const OTD_POOL = { day:null, list:null, busy:false };
function keyAt(t){ let k = ''; for (let i = 0; i < 8; i++) { k = PUSH_CHARS.charAt(t % 64) + k; t = Math.floor(t / 64); } return k; }
const _otd0 = renderOnThisDay;
renderOnThisDay = function(){
  if (FULL || !MSG_REF || !MSG_LOADED) return _otd0();
  const T = ymd(new Date(now()));
  if (OTD_POOL.day === T) return _otd0(OTD_POOL.list);
  if (OTD_POOL.busy) return; OTD_POOL.busy = true;
  const now0 = new Date(now());
  const ranges = [12, 6, 3, 1].map(mo => { const s2 = new Date(now0.getFullYear(), now0.getMonth() - mo, now0.getDate()).getTime(); return [s2, s2 + 864e5]; });
  Promise.all(ranges.map(([a, b]) => MSG_REF.orderByKey().startAt(keyAt(a)).endAt(keyAt(b)).limitToFirst(150).once('value').then(sn => {
    const out = []; sn.forEach(c => { const v = c.val(); if (isMsgObj(v)) { const m = normMsg(c.key, v); if (m.ts >= a && m.ts < b) out.push(m); } }); return out;
  }).catch(() => []))).then(lists => { OTD_POOL.day = T; OTD_POOL.list = [].concat(...lists, MSGS); OTD_POOL.busy = false; _otd0(OTD_POOL.list); });
};
/* =========================================================
   86. AYLIK YEDEK HATIRLATMASI & TAM YEDEK
   ========================================================= */
const SKIP_BACKUP = ['presence','typing','signals','call','callsig','p2p','voice','push','reads','delivered','board','games'];
async function downloadFullBackup(){
  toast('🗄️ Tüm veriler hazırlanıyor…', 30000);
  try {
    const all = (await R('').once('value')).val() || {};
    SKIP_BACKUP.forEach(k => { if (k !== 'games') delete all[k]; });
    if (all.private) delete all.private.chat;
    downloadFile(`lilyum-tam-yedek-${ymd(new Date(now()))}.json`, JSON.stringify(all, null, 1), 'application/json');
    lsSet('dh_lastbackup', String(Date.now())); toast('🗄️ Tam yedek indirildi'); renderBackupCard();
  } catch(e) { toast('Yedek alınamadı: ' + e.message); }
}
function renderBackupCard(){
  const el = $('#backupCard'); if (!el || !ME) return;
  const last = +lsGet('dh_lastbackup', '0') || 0, snooze = +lsGet('dh_backup_snooze', '0') || 0;
  const due = Date.now() - last > 30 * 864e5 && Date.now() > snooze && msgTotal() > 50;
  el.classList.toggle('hidden', !due);
  if (!due) return;
  el.innerHTML = `<div class="card-h"><span>💾 Aylık yedek zamanı</span><small>${last ? 'son yedek: ' + fmtShort(last) : 'hiç yedek alınmadı'}</small></div><p class="mut small">Tüm anılarınız tek bir veritabanında. Ayda bir yedeği telefonuna indirmen iyi olur.</p><div class="row2" style="margin-top:8px"><button class="btn pink" data-bk="full">🗄️ Yedeği indir</button><button class="btn sec" data-bk="later">Sonra</button></div>`;
}
$('#backupCard').addEventListener('click', e => { const b = e.target.closest('[data-bk]'); if (!b) return; if (b.dataset.bk === 'full') downloadFullBackup(); else { lsSet('dh_backup_snooze', String(Date.now() + 7 * 864e5)); renderBackupCard(); } });

/* =========================================================
   87. TAKMA ADLAR
   ========================================================= */
function openNickSheet(){
  const mine = (S.nick || {})[ME] || '', his = (S.nick || {})[PARTNER] || '';
  openSheet(`<h3>✏️ Takma Ad</h3><div class="stack">
    <p class="mut small center">${esc(USERS[PARTNER].name)} sitede senin ekranında bu adla görünür. O da görebilir 💞</p>
    <input id="nkI" maxlength="24" placeholder="ör. Güneşim, Bal Kabağım…" value="${esc(mine)}">
    <div class="ow-presets" id="nkP">${['Güneşim ☀️','Aşkım','Bebeğim','Canım','Hayatım','Prensesim 👑','Yakışıklım','Tatlım 🍯','Bitanem','Ayım 🌙'].map(x => `<button>${esc(x)}</button>`).join('')}</div>
    <button class="btn pink full" id="nkS">Kaydet</button>${mine ? '<button class="btn ghost full" id="nkX">Gerçek adına dön</button>' : ''}
    ${his ? `<div class="dq-note">💌 ${esc(USERS[PARTNER].name)} sana <b>${esc(his)}</b> diyor</div>` : ''}</div>`, b => {
    $('#nkP', b).onclick = e => { const x = e.target.closest('button'); if (x) $('#nkI', b).value = x.textContent; };
    $('#nkS', b).onclick = () => { const v = $('#nkI', b).value.trim().slice(0, 24); if (!v) return; R('nick/' + ME).set(v); if (v !== mine) sysMsg(`✏️ ${USERS[ME].name}, ${trSuffix(USERS[PARTNER].name, 'dat')} yeni bir takma ad verdi: “${v}” 💞`); closeSheet(); toast('Takma ad kaydedildi'); };
    const x = $('#nkX', b); if (x) x.onclick = () => { R('nick/' + ME).remove(); closeSheet(); };
  });
}

/* =========================================================
   88. ODAK SÜRESİ SEÇİMİ
   ========================================================= */
const focusMin = () => Math.max(1, Math.min(300, +lsGet('dh_focusmin', '45') || 45));
function focusDurPick(v){
  if (v === 'x') { const n = prompt('Kaç dakika? (1–300)', String(focusMin())); if (!n) return; const k = Math.round(+String(n).replace(',', '.')); if (!k || k < 1 || k > 300) { toast('1 ile 300 dakika arası yaz'); return; } lsSet('dh_focusmin', String(k)); }
  else lsSet('dh_focusmin', v);
  renderMood();
}

/* =========================================================
   89. ŞARKIMIZ
   ========================================================= */
let OS_OPEN = false;
function renderOurSong(force){
  const el = $('#ourSongCard'); if (!el || !ME) return;
  const s0 = S.oursong;
  if (OS_OPEN && !force && el.dataset.v === JSON.stringify(s0 || {})) return;
  el.dataset.v = JSON.stringify(s0 || {});
  if (!s0 || !s0.title) { OS_OPEN = false; el.innerHTML = `<div class="os-empty"><span>🎶</span><div><b>Şarkımız</b><small>İkinizin şarkısını seçin, burada hep dursun</small></div><button class="btn sm pink" data-os="edit">Seç</button></div>`; return; }
  const id = s0.yt ? ytId(s0.yt) : null;
  el.innerHTML = `<div class="os-card">${s0.art ? `<img class="os-art" src="${esc(s0.art)}" alt="">` : '<div class="os-art os-ph">🎶</div>'}<div class="os-mid"><small>💞 Bizim şarkımız</small><b>${esc(s0.title)}</b><span>${esc(s0.artist || '')}</span>${s0.note ? `<em>“${esc(s0.note)}”</em>` : ''}</div>
    <button class="os-play" data-os="play" aria-label="Çal">${OS_OPEN || (MUS.key === 'oursong' && !MUS.audio.paused) ? '❚❚' : '▶'}</button><button class="os-ed" data-os="edit" aria-label="Değiştir">✏️</button></div>
    ${OS_OPEN && id ? `<div class="os-yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Şarkımız"></iframe></div>` : ''}
    ${OS_OPEN && !id && s0.file ? `<audio class="os-audio" src="${esc(s0.file)}" controls autoplay playsinline></audio>` : ''}
    ${!id && !s0.file && s0.preview ? '<small class="mut" style="display:block;margin-top:6px">30 sn önizleme çalıyor — tam şarkı için ✏️ ile YouTube bağlantısı ekleyin</small>' : ''}`;
}
$('#ourSongCard').addEventListener('click', e => {
  const b = e.target.closest('[data-os]'); if (!b) return;
  if (b.dataset.os === 'edit') { openOurSongSheet(); return; }
  const s0 = S.oursong || {};
  if (s0.yt && ytId(s0.yt) || s0.file) { OS_OPEN = !OS_OPEN; if (OS_OPEN) { MUS.audio.pause(); if (VP && VP.audio) VP.audio.pause(); } renderOurSong(true); }
  else if (s0.preview) { musToggle('oursong', s0.preview); renderOurSong(true); }
});
MUS.audio.addEventListener('pause', () => { if (!OS_OPEN && (MUS.key === null || MUS.key === 'oursong')) renderOurSong(true); });
function openOurSongSheet(){
  const cur = S.oursong || {};
  let pick = cur.title ? { title:cur.title, artist:cur.artist || '', art:cur.art || null, preview:cur.preview || null } : null;
  openSheet(`<h3>🎶 Şarkımız</h3><div class="stack">
    <div id="osPick"></div>
    <input id="osQ" placeholder="🔎 Şarkı ya da sanatçı ara" autocomplete="off">
    <div id="osRes" class="mus-res"></div>
    <label class="mut small">Tam şarkı için YouTube bağlantısı</label>
    <div class="row"><input id="osYt" placeholder="https://youtu.be/…" value="${esc(cur.yt || '')}"><button class="btn sm sec" id="osFind">YouTube'da bul</button></div>
    <label class="btn sec full">🎵 Ya da ses dosyası yükle (mp3/m4a)<input type="file" id="osF" accept="audio/*" hidden></label>
    <small class="mut" id="osFileTxt">${cur.file ? '✅ Yüklenmiş bir ses dosyası var' : ''}</small>
    <input id="osN" maxlength="80" placeholder="Neden bizim şarkımız? (isteğe bağlı)" value="${esc(cur.note || '')}">
    <button class="btn pink full" id="osSave">Kaydet</button>${cur.title ? '<button class="btn ghost full" id="osDel">Kaldır</button>' : ''}</div>`, b => {
    let list = [], file = cur.file || null, t = null;
    const drawPick = () => { $('#osPick', b).innerHTML = pick ? `<div class="mus-item sel">${pick.art ? `<img src="${esc(pick.art)}" alt="">` : '<span class="mus-ph">🎶</span>'}<div><b>${esc(pick.title)}</b><small>${esc(pick.artist)}</small></div></div>` : '<p class="mut small center">Önce şarkıyı arayıp seç</p>'; };
    drawPick();
    $('#osQ', b).oninput = () => { clearTimeout(t); const q = $('#osQ', b).value.trim(); const out = $('#osRes', b); if (q.length < 2) { out.innerHTML = ''; return; }
      t = setTimeout(async () => { out.innerHTML = '<div class="mut small center" style="padding:8px">Aranıyor…</div>';
        try { list = await itunesSearch(q); } catch(e) { out.innerHTML = `<div class="mut small center" style="padding:8px">Arama yapılamadı. Elle ekle:</div><button class="btn sec full" id="osManual">“${esc(q)}” olarak kaydet</button>`; $('#osManual', b).onclick = () => { pick = { title:q, artist:'', art:null, preview:null }; drawPick(); out.innerHTML = ''; }; return; }
        out.innerHTML = list.map((r, i) => `<div class="mus-item" data-i="${i}"><img src="${esc(r.artworkUrl100 || '')}" alt=""><div><b>${esc(r.trackName)}</b><small>${esc(r.artistName || '')}</small></div></div>`).join('') || '<div class="mut small center">Sonuç yok</div>'; }, 350); };
    $('#osRes', b).onclick = e => { const it = e.target.closest('[data-i]'); if (!it) return; const r = list[+it.dataset.i]; pick = { title:r.trackName, artist:r.artistName || '', art:(r.artworkUrl100 || '').replace('100x100', '400x400') || null, preview:r.previewUrl || null }; $('#osRes', b).innerHTML = ''; $('#osQ', b).value = ''; drawPick(); };
    $('#osFind', b).onclick = () => { const q = pick ? pick.title + ' ' + pick.artist : $('#osQ', b).value; window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(q.trim() || 'şarkı'), '_blank'); toast('Videoyu açıp bağlantısını kopyala, buraya yapıştır'); };
    $('#osF', b).onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#osFileTxt', b).textContent = 'Yükleniyor…'; try { file = await cloudUpload(f, 'auto'); $('#osFileTxt', b).textContent = '✅ ' + f.name; if (!pick) { pick = { title:f.name.replace(/\.[^.]+$/, ''), artist:'', art:null, preview:null }; drawPick(); } } catch(err) { $('#osFileTxt', b).textContent = 'Yüklenemedi: ' + err.message; } };
    $('#osSave', b).onclick = () => {
      if (!pick) { toast('Önce bir şarkı seç'); return; }
      const yt = $('#osYt', b).value.trim(); if (yt && !ytId(yt)) { toast('YouTube bağlantısı geçersiz'); return; }
      const o = { title:pick.title, artist:pick.artist || '', art:pick.art, preview:pick.preview, yt:yt || null, file:yt ? null : file, note:$('#osN', b).value.trim() || null, by:ME, ts:TS };
      Object.keys(o).forEach(k => o[k] === null && delete o[k]);
      R('oursong').set(o); if (pick.title !== cur.title) sysMsg(`🎶 ${USERS[ME].name} şarkımızı “${pick.title}” yaptı 💞`);
      OS_OPEN = false; closeSheet(); toast('🎶 Şarkımız kaydedildi');
    };
    const d = $('#osDel', b); if (d) armConfirm(d, () => { R('oursong').remove(); OS_OPEN = false; closeSheet(); });
  });
}

/* =========================================================
   90. FOTOĞRAF GALERİSİ & 4+ FOTOĞRAFI GRUPLAMA
   ========================================================= */
let GROUP_OF = new Map();
const isGroupable = m => !!(m && m.img && !m.once && !m.text && !m.replyTo && !m.storyRef && !m.gif && m.type !== 'system');
const groupLink = (a, b) => isGroupable(a) && isGroupable(b) && a.sender === b.sender && Math.abs(b.ts - a.ts) < 3 * 60e3;
function computeGroups(from){
  GROUP_OF = new Map();
  for (let i = from; i < MSGS.length; i++) { const m = MSGS[i]; delete m._group; delete m._gl; delete m._inGroup; }
  let i = from;
  while (i < MSGS.length) {
    let j = i; while (j + 1 < MSGS.length && groupLink(MSGS[j], MSGS[j + 1])) j++;
    if (j - i + 1 >= 4 && isGroupable(MSGS[i])) {
      const run = MSGS.slice(i, j + 1), head = run[0];
      head._group = run; head._gl = run[run.length - 1];
      run.forEach((x, k) => { GROUP_OF.set(x.key, head.key); if (k) x._inGroup = head.key; });
    }
    i = j + 1;
  }
}
function groupHTML(g){
  const n = g.length, show = g.slice(0, 4);
  return `<div class="pgrid">${show.map((x, k) => `<div class="pg-c"><img class="m-img" data-k="${esc(x.key)}" src="${esc(cldThumb(x.img, 480))}" loading="lazy" alt="Fotoğraf">${k === 3 && n > 4 ? `<span class="pg-more">+${n - 4}</span>` : ''}</div>`).join('')}</div>`;
}
const chatPhotos = () => MSGS.filter(m => m.img && !m.once).map(m => ({ src:m.img, key:m.key, ts:m.ts, sender:m.sender }));
const LB = { list:[], i:0, active:false, z:1, x:0, y:0 };
(() => {
  const lb = $('#lightbox');
  lb.insertAdjacentHTML('beforeend', '<div class="lb-info" id="lbInfo"></div><button class="lb-nav lb-prev" aria-label="Önceki">‹</button><button class="lb-nav lb-next" aria-label="Sonraki">›</button><a class="lb-dl" id="lbDl" target="_blank" rel="noopener" aria-label="İndir">⬇</a>');
  const img = $('#lightbox img');
  const apply = () => { img.style.transform = LB.z > 1 ? `translate(${LB.x}px,${LB.y}px) scale(${LB.z})` : ''; lb.classList.toggle('zoomed', LB.z > 1); };
  LB.apply = apply;
  $('.lb-prev', lb).onclick = e => { e.stopPropagation(); lbGo(-1); };
  $('.lb-next', lb).onclick = e => { e.stopPropagation(); lbGo(1); };
  $('#lbDl').onclick = e => e.stopPropagation();
  let sx = 0, sy = 0, st = 0, lastTap = 0, drag = null;
  lb.addEventListener('touchstart', e => { if (e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); if (LB.z > 1) drag = { x:LB.x, y:LB.y }; }, { passive:true });
  lb.addEventListener('touchmove', e => { if (!drag || e.touches.length !== 1) return; LB.x = drag.x + e.touches[0].clientX - sx; LB.y = drag.y + e.touches[0].clientY - sy; apply(); }, { passive:true });
  lb.addEventListener('touchend', e => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; drag = null;
    if (!LB.active || LB.z > 1 || Date.now() - st > 600) return;
    if (Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx)) lbGo(dx < 0 ? 1 : -1);
    else if (dy > 110 && Math.abs(dx) < 80) closeLightbox();
  }, { passive:true });
  img.addEventListener('click', e => {
    if (!LB.active) return; e.stopPropagation();
    const now2 = Date.now();
    if (now2 - lastTap < 320) { if (LB.z > 1) { LB.z = 1; LB.x = LB.y = 0; } else { const r = img.getBoundingClientRect(); LB.z = 2.5; LB.x = (r.left + r.width / 2 - e.clientX) * 1.5; LB.y = (r.top + r.height / 2 - e.clientY) * 1.5; } apply(); lastTap = 0; }
    else lastTap = now2;
  });
  addEventListener('keydown', e => { if (!LB.active || !lb.classList.contains('show')) return; if (e.key === 'ArrowRight') lbGo(1); if (e.key === 'ArrowLeft') lbGo(-1); if (e.key === 'Escape') closeLightbox(); });
})();
function openGallery(list, i){
  if (!list.length) return;
  LB.list = list; LB.i = Math.max(0, Math.min(list.length - 1, i)); LB.active = true;
  const lb = $('#lightbox'); lb.classList.add('show', 'gal'); lbRender();
}
function lbRender(){
  const it = LB.list[LB.i], img = $('#lightbox img'); LB.z = 1; LB.x = LB.y = 0; LB.apply();
  img.style.display = ''; img.src = it.src;
  $('#lbInfo').innerHTML = `${it.sender ? `<b>${it.sender === ME ? 'Sen' : esc(nameOf(it.sender))}</b>` : ''}${it.ts ? `<small>${isToday(it.ts) ? 'Bugün' : fmtShort(it.ts)} ${fmtTime(it.ts)}</small>` : ''}${LB.list.length > 1 ? `<small>${LB.i + 1} / ${LB.list.length}</small>` : ''}`;
  $('.lb-prev').style.visibility = LB.i > 0 ? 'visible' : 'hidden'; $('.lb-next').style.visibility = LB.i < LB.list.length - 1 ? 'visible' : 'hidden';
  $('#lbDl').href = dlUrl(it.src); $('#lbDl').dataset.src = it.src;
}
function lbGo(d){ const n = LB.i + d; if (n < 0 || n >= LB.list.length) return; LB.i = n; lbRender(); vibrate(5); }
const dlUrl = u => isCld(u) ? u.replace('/upload/', '/upload/fl_attachment/') : u;
async function saveMedia(url, name){
  if (!url) return;
  toast('⬇️ Hazırlanıyor…', 20000);
  try {
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
    const blob = await r.blob(), ext = (blob.type.split('/')[1] || 'bin').replace('jpeg', 'jpg').replace('quicktime', 'mov').split(';')[0];
    const file = new File([blob], (name || 'lilyum-' + ymd(new Date(now()))) + '.' + ext, { type:blob.type });
    if (isTouch && navigator.canShare && navigator.canShare({ files:[file] })) { closeToastSoon(); await navigator.share({ files:[file] }).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    toast('⬇️ İndirildi', 1500);
  } catch(e) { closeToastSoon(); window.open(dlUrl(url), '_blank', 'noopener'); }
}
function openVideo(url){
  const lb = $('#lightbox'), img = $('#lightbox img'), vid = $('#lightbox video');
  img.style.display = 'none'; vid.style.display = ''; vid.src = url; vid.play().catch(() => {});
  $('#lbDl').href = dlUrl(url); $('#lbDl').dataset.src = url;
  lb.classList.add('show', 'dlv');
}
$('#lbDl').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const src = $('#lbDl').dataset.src || (LB.list[LB.i] || {}).src; saveMedia(src); });
const _closeLb0 = closeLightbox;
closeLightbox = function(){ LB.active = false; LB.z = 1; LB.x = LB.y = 0; if (LB.apply) LB.apply(); $('#lightbox').classList.remove('gal', 'zoomed', 'dlv'); delete $('#lbDl').dataset.src; _closeLb0(); };

/* =========================================================
   9. AÇILIŞ
   ========================================================= */
(function boot(){
  try { localStorage.removeItem('dh_user'); } catch(e){}
  $('#login').style.visibility = 'hidden';
  auth.onAuthStateChanged(user => {
    $('#login').style.visibility = '';
    if (!user) { if (APP_STARTED) location.reload(); return; }
    const u = userFromEmail(user.email);
    if (!u) { $('#lerr').textContent = 'Bu hesap bu uygulamada tanımlı değil.'; auth.signOut(); return; }
    startApp(u);
  });
})();

/* =========================================================
   2. AŞAMA — Instagram tarzı ana sayfa, profil, arşiv, etkinlik, uygulama temaları
   (Eski özelliklerin hepsi yerinde; yalnızca yeni yollar eklendi.)
   ========================================================= */
const ICO = {
  home:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/></svg>',
  homeF:'<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/></svg>',
  games:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".9" fill="currentColor"/><circle cx="18" cy="13.6" r=".9" fill="currentColor"/></svg>',
  add:'<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>',
  album:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/></svg>',
  heart:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-9-8.6A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 9 5c-2 4.2-9 8.6-9 8.6z"/></svg>',
  dm:'<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 4L3 11l7 3 3 7z"/><path d="M10 14l11-10"/></svg>',
  menu:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  link:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  note:'<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M9 17.5A2.5 2.5 0 1 1 6.5 15H9V4l11-2v13.5a2.5 2.5 0 1 1-2.5-2.5H20V6.2L11 8v9.5z"/></svg>',
  grid:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
  bolt:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  clock:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  lily:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-7"/><path d="M12 14c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10z"/><path d="M12 14c-2.5-2.5-6-3.5-9-3 1 3 4.5 4.5 9 3z"/><path d="M12 14c2.5-2.5 6-3.5 9-3-1 3-4.5 4.5-9 3z"/><path d="M9 21h6"/></svg>',
  archive:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10h14V9M10 13h4"/></svg>'
};
const safeLink = u => { try { const x = new URL(String(u || '').trim()); return x.protocol === 'https:' ? x.href : null; } catch(e) { return null; } };
const linkLabel = u => { try { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + x.pathname.replace(/\/$/, '')).slice(0, 40); } catch(e) { return u; } };
function showImg(url){
  const lb = $('#lightbox'), img = $('#lightbox img'), vid = $('#lightbox video');
  try { vid.pause(); } catch(e) {} vid.style.display = 'none'; img.style.display = ''; img.src = url;
  $('#lbDl').href = dlUrl(url); $('#lbDl').dataset.src = url; lb.classList.add('show', 'dlv');
}
function unreadCount(){
  const rd = (S.reads || {})[ME] || 0; let n = 0;
  for (let i = MSGS.length - 1; i >= 0; i--) { const m = MSGS[i]; if (m.ts <= rd) break; if (m.sender !== ME && m.type !== 'system') n++; }
  return n;
}

/* ---- Hikâye arşivi: süresi dolan hikâyeler silinmeden önce arşive taşınır ---- */
cleanupStories = function(){
  Object.entries(S.stories || {}).forEach(([id, v]) => {
    if (!v || v.by !== ME || !(v.exp < now())) return;
    const seen = Object.keys((S.storySeen || {})[id] || {}).filter(x => x !== ME);
    R('storyArchive/' + id).set(Object.assign({}, v, { seenBy:seen.length ? seen : null }))
      .then(() => { R('stories/' + id).remove(); R('storySeen/' + id).remove(); }).catch(() => {});
  });
};
function storyTile(id, v, extra = ''){
  if (v.kind === 'text') return `<button class="ar-it ar-text" data-sid="${esc(id)}" style="background:${esc(v.bg || '#333')}"><span>${esc(String(v.text || '').slice(0, 60))}</span>${extra}</button>`;
  return `<button class="ar-it" data-sid="${esc(id)}"><img loading="lazy" src="${esc(v.kind === 'video' ? cldPoster(v.url, 300) : cldThumb(v.url, 300))}" alt="">${v.kind === 'video' ? '<i class="ci-play">▶</i>' : ''}${extra}</button>`;
}
function openArchive(tab = 'story', who = null){
  openPage('Arşiv', (body, onClean) => {
    let arch = {}, ayn = {};
    const draw = () => {
      let h = `<div class="seg" id="arSeg"><button data-t="story" class="${tab === 'story' ? 'on' : ''}">Hikâyeler</button><button data-t="aynian" class="${tab === 'aynian' ? 'on' : ''}">Aynı An</button></div>`;
      if (tab === 'story') {
        const all = Object.entries(arch).concat(Object.entries(S.stories || {})).filter(([, v]) => v && (!who || v.by === who)).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
        const groups = {}; all.forEach(e => { const d = new Date(e[1].ts || 0); const k = d.toLocaleDateString('tr-TR', { month:'long', year:'numeric' }); (groups[k] = groups[k] || []).push(e); });
        h += all.length ? Object.entries(groups).map(([k, list]) => `<div class="ar-h">${esc(k)}</div><div class="ar-grid">${list.map(([id, v]) => storyTile(id, v, `<i class="ar-d">${new Date(v.ts).getDate()}</i>${v.by !== ME ? `<i class="ar-by">${esc(nameOf(v.by).slice(0, 1))}</i>` : ''}`)).join('')}</div>`).join('')
          : '<p class="mut center" style="padding:40px 10px">Henüz arşivde hikâye yok. Bundan sonra süresi dolan hikâyeler buraya gelecek.</p>';
      } else {
        const days = Object.keys(ayn).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().reverse();
        h += days.length ? days.map(k => { const x = ayn[k] || {}; const ph = ['arda', 'yagmur'].filter(u => x[u] && x[u].url && (!who || u === who));
          return ph.length ? `<div class="ar-h">${esc(fmtDate(parseD(k)))}</div><div class="ar-grid">${ph.map(u => `<button class="ar-it" data-img="${esc(x[u].url)}"><img loading="lazy" src="${esc(cldThumb(x[u].url, 300))}" alt=""><i class="ar-by">${esc(nameOf(u).slice(0, 1))}</i></button>`).join('')}</div>` : ''; }).join('')
          : '<p class="mut center" style="padding:40px 10px">Henüz Aynı An fotoğrafı yok.</p>';
      }
      body.innerHTML = h;
    };
    body.onclick = e => {
      const sg = e.target.closest('#arSeg [data-t]'); if (sg) { tab = sg.dataset.t; draw(); return; }
      const im = e.target.closest('[data-img]'); if (im) { showImg(im.dataset.img); return; }
      const st = e.target.closest('[data-sid]'); if (st) { const id = st.dataset.sid; const v = arch[id] || (S.stories || {})[id]; if (v) openArchivedStory(id, v, !!arch[id]); }
    };
    R('storyArchive').once('value').then(s => { arch = s.val() || {}; draw(); });
    R('aynian').once('value').then(s => { ayn = s.val() || {}; draw(); });
    draw(); body.classList.add('with-tabs'); renderTabbar();
  }, { back:() => openProfile(who || ME) });
}
function openArchivedStory(id, v, archived){
  const when = new Date(v.ts || 0).toLocaleString('tr-TR', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' });
  const prev = v.kind === 'text' ? `<div class="ar-big" style="background:${esc(v.bg || '#333')}"><span>${esc(v.text || '')}</span></div>` : v.kind === 'video' ? `<video class="ar-bigimg" src="${esc(v.url)}" controls playsinline></video>` : `<img class="ar-bigimg" src="${esc(cldThumb(v.url, 900))}" alt="" data-full="${esc(v.url)}">`;
  const mine = v.by === ME, hls = Object.entries((((S.profiles || {})[ME] || {}).hl) || {});
  openSheet(`<h3>${esc(nameOf(v.by))} · <small class="mut">${esc(when)}</small></h3>${prev}
    ${v.seenBy && v.seenBy.length ? `<p class="mut small center" style="margin-top:6px">👁️ ${esc(v.seenBy.map(nameOf).join(', '))} gördü</p>` : ''}
    <div class="stack" style="margin-top:12px">
      ${v.kind !== 'text' ? '<button class="sheet-item" data-ax="dl">⬇️ Kaydet (asıl kalite)</button>' : ''}
      ${mine ? `<button class="sheet-item" data-ax="hl">⭐ Öne çıkanlara ekle</button>${hls.length ? `<div class="hl-pick">${hls.map(([hid, x]) => `<button data-hl="${esc(hid)}">${esc(x.t || 'Öne çıkan')}</button>`).join('')}</div>` : ''}` : ''}
      ${mine && archived ? '<button class="sheet-item danger-txt" data-ax="del">🗑️ Arşivden sil</button>' : ''}
    </div>`, b => {
    const bi = $('.ar-bigimg', b); if (bi) bi.onclick = () => { closeSheet(); showImg(bi.dataset.full); };
    b.onclick = e => {
      const hp = e.target.closest('[data-hl]'); if (hp) { R(`profiles/${ME}/hl/${hp.dataset.hl}/items/${id}`).set(v.ts || now()); toast('⭐ Öne çıkanlara eklendi'); closeSheet(); return; }
      const x = e.target.closest('[data-ax]'); if (!x) return;
      if (x.dataset.ax === 'dl') saveMedia(v.url, 'lilyum-hikaye-' + ymd(new Date(v.ts || 0)));
      if (x.dataset.ax === 'hl') { const t = prompt('Öne çıkan başlığı (ör. Tatil, İlk buluşma):', ''); if (t && t.trim()) { const hid = R(`profiles/${ME}/hl`).push().key; R(`profiles/${ME}/hl/${hid}`).set({ t:t.trim().slice(0, 24), cover:v.kind === 'text' ? null : v.kind === 'video' ? cldPoster(v.url, 300) : v.url, coverBg:v.kind === 'text' ? (v.bg || null) : null, ts:TS, items:{ [id]:v.ts || now() } }); toast('⭐ Öne çıkan oluşturuldu'); closeSheet(); } }
      if (x.dataset.ax === 'del') { if (x.dataset.armed) { R('storyArchive/' + id).remove(); closeSheet(); toast('Arşivden silindi'); openArchive('story'); } else { x.dataset.armed = 1; x.textContent = '🗑️ Emin misin? Bir daha dokun'; } }
    };
  });
}
function openHighlight(u, hid){
  const h = ((((S.profiles || {})[u] || {}).hl) || {})[hid]; if (!h) return;
  R('storyArchive').once('value').then(s => {
    const arch = s.val() || {}, ids = Object.keys(h.items || {}).sort((a, b) => (h.items[a] || 0) - (h.items[b] || 0));
    const list = ids.map(id => [id, arch[id] || (S.stories || {})[id]]).filter(([, v]) => v);
    if (!list.length) { toast('Bu öne çıkan boş'); if (u === ME) armHlDelete(hid); return; }
    openStoryList(list, { u, title:h.t || 'Öne çıkan', hid });
  });
}
function armHlDelete(hid){ openSheet('<h3>Öne çıkan boş</h3><button class="sheet-item danger-txt" id="hlX">Öne çıkanı kaldır</button>', b => { $('#hlX', b).onclick = () => { R(`profiles/${ME}/hl/${hid}`).remove(); closeSheet(); }; }); }
// Öne çıkan / arşiv hikâyelerini tam ekran izle (Instagram gibi): üstte çubuklar, tarih; altta Hareketler · Kaydet · Daha fazla
function openStoryList(list, o){
  const ov = $('#storyView'); ov.classList.remove('hidden');
  const st = { i:0, t0:0, el:0, paused:false, raf:null, dur:6000 };
  const fdate = ts => new Date(ts || 0).toLocaleDateString('tr-TR', { day:'numeric', month:'long' });
  const reacts = v => MSGS.filter(m => m.storyRef && ((v.url && m.storyRef.url === v.url) || (!v.url && v.text && m.storyRef.text === String(v.text).slice(0, 60))));
  const close = () => { storySongPlay(null); cancelAnimationFrame(st.raf); ov.onclick = ov.onpointerdown = ov.onpointerup = ov.onpointercancel = null; ov.classList.add('hidden'); ov.innerHTML = ''; SV = null; };
  const show = () => {
    const [id, v] = list[st.i]; st.t0 = Date.now(); st.el = 0; st.dur = v.kind === 'video' ? Math.min(60, Math.max(3, v.dur || 15)) * 1000 : 6000;
    const mine = v.by === ME, rx = reacts(v).filter(m => m.sender !== v.by);
    ov.innerHTML = `<div class="sv-bars">${list.map((_, k) => `<i><b style="width:${k < st.i ? 100 : 0}%"></b></i>`).join('')}</div>
      <div class="sv-head">${avatar(v.by, 'sm')}<div class="sv-who"><div><b>${esc(o.title || nameOf(v.by))}</b><small>${esc(fdate(v.ts))}</small></div>${v.song ? `<div class="sv-song">${SV_EQ}<span><b>${esc(v.song.a || '')}</b>${v.song.a ? ' · ' : ''}${esc(v.song.t || '')}</span></div>` : ''}</div><button class="sv-x" data-k="x" aria-label="Kapat">✕</button></div>
      <div class="sv-body" style="${v.kind === 'text' ? 'background:' + esc(v.bg || '#333') : ''}">${v.kind === 'image' ? `<img src="${esc(v.url)}" alt="">` : v.kind === 'video' ? `<video src="${esc(v.url)}" autoplay playsinline></video>` : `<p>${esc(v.text || '')}</p>`}</div>
      ${rx.length ? `<div class="sl-rx">${avatar(rx[0].sender, 'xs')}${rx.slice(-6).map(m => `<span>${esc(String(m.text).slice(0, 2))}</span>`).join('')}</div>` : ''}
      <div class="sv-tap"><i data-k="prev"></i><i data-k="next"></i></div>
      <div class="sl-bar">${mine ? `<button data-k="act">${SL_ICO.act}<span>Hareketler</span></button>` : `<button data-k="heart">${SL_ICO.heart}<span>Beğen</span></button>`}
        ${v.kind !== 'text' ? `<button data-k="save">${SL_ICO.save}<span>Kaydet</span></button>` : ''}
        <button data-k="more">${SL_ICO.more}<span>Daha fazla</span></button></div>`;
    if (!mine) { R(`storySeen/${id}/${ME}`).set(TS).catch(() => {}); }
    storySongPlay(v.song);
  };
  const tick = () => { if (!ov.innerHTML) return; if (!st.paused) { st.el = Date.now() - st.t0; const bar = $$('.sv-bars i b', ov)[st.i]; if (bar) bar.style.width = Math.min(100, st.el / (st.dur / 100)) + '%';
      if (st.el > st.dur) { if (st.i < list.length - 1) { st.i++; show(); } else { close(); return; } } } st.raf = requestAnimationFrame(tick); };
  const pause = p => { st.paused = p; if (!p) st.t0 = Date.now() - st.el; const vd = $('video', ov); if (vd) { if (p) vd.pause(); else vd.play().catch(() => {}); } try { if (p) SV_AUDIO.pause(); else if (SV_AUDIO.src) SV_AUDIO.play().catch(() => {}); } catch(e) {} };
  ov.onclick = e => {
    if (st.held) { st.held = false; return; }
    const a = e.target.closest('[data-k]'); if (!a) return; const [id, v] = list[st.i], k = a.dataset.k;
    if (k === 'x') close();
    if (k === 'prev') { if (st.i > 0) { st.i--; show(); } else st.t0 = Date.now(); }
    if (k === 'next') { if (st.i < list.length - 1) { st.i++; show(); } else close(); }
    if (k === 'save') saveMedia(v.url, 'lilyum-hikaye-' + ymd(new Date(v.ts || 0)));
    if (k === 'heart') { sendMsg({ type:'text', text:'❤️', storyRef:{ kind:v.kind, url:v.url || null, text:v.kind === 'text' ? String(v.text).slice(0, 60) : null } }, { noReply:true }); toast('❤️ gönderildi'); }
    if (k === 'act') { pause(true); const seen = v.seenBy || Object.keys((S.storySeen || {})[id] || {}).filter(x => x !== ME), rx = reacts(v).filter(m => m.sender !== ME);
      openSheet(`<h3>Hareketler</h3>${seen.length ? seen.map(u2 => `<div class="act-it">${avatar(u2, 'sm')}<span class="act-t"><b>${esc(nameOf(u2))}</b> gördü</span></div>`).join('') : '<p class="mut center">Henüz kimse görmedi</p>'}
        ${rx.length ? '<div class="section-title" style="padding:12px 0 4px">Tepkiler ve yanıtlar</div>' + rx.map(m => `<div class="act-it">${avatar(m.sender, 'sm')}<span class="act-t">${esc(m.text)} <small class="mut">${fmtDate(new Date(m.ts))}</small></span></div>`).join('') : ''}`); }
    if (k === 'more') { pause(true); const inHl = o.hid && v.by === ME;
      openSheet(`<h3>Daha fazla</h3>${v.kind !== 'text' ? '<button class="sheet-item" data-m="save">⬇️ Kaydet (asıl kalite)</button>' : ''}${inHl ? '<button class="sheet-item" data-m="rm">➖ Öne çıkandan kaldır</button><button class="sheet-item" data-m="cover">🖼️ Kapak yap</button><button class="sheet-item" data-m="ren">✏️ Öne çıkanı yeniden adlandır</button>' : ''}<button class="sheet-item" data-m="arch">🗂️ Arşivde göster</button>`, b => {
        b.onclick = e2 => { const x = e2.target.closest('[data-m]'); if (!x) return; const m = x.dataset.m; closeSheet();
          if (m === 'save') saveMedia(v.url, 'lilyum-hikaye-' + ymd(new Date(v.ts || 0)));
          if (m === 'rm') { R(`profiles/${ME}/hl/${o.hid}/items/${id}`).remove(); toast('Öne çıkandan kaldırıldı'); close(); }
          if (m === 'cover') { R(`profiles/${ME}/hl/${o.hid}`).update({ cover:v.kind === 'text' ? null : v.kind === 'video' ? cldPoster(v.url, 300) : v.url, coverBg:v.kind === 'text' ? (v.bg || null) : null }); toast('Kapak güncellendi'); }
          if (m === 'ren') { const t = prompt('Yeni ad:', o.title || ''); if (t && t.trim()) { R(`profiles/${ME}/hl/${o.hid}/t`).set(t.trim().slice(0, 24)); o.title = t.trim(); show(); } }
          if (m === 'arch') { close(); openArchive('story'); } };
      }); }
  };
  let hold = null;
  ov.onpointerdown = e => { if (e.target.closest('button,input')) return; hold = { y:e.clientY, t:Date.now() }; pause(true); };
  ov.onpointerup = ov.onpointercancel = e => { if (!hold) return; const dy = e.clientY - hold.y, long = Date.now() - hold.t > 300; hold = null; if (dy > 90) { close(); return; } if (long) st.held = true; pause(false); };
  // sayfa kapanınca/ geri tuşunda temizle
  SV = { u:o.u, list, idx:0, raf:null, external:true };
  show(); tick();
}
const SL_ICO = {
  act:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/></svg>',
  save:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg>',
  more:'<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  heart:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-9-8.6A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 9 5c-2 4.2-9 8.6-9 8.6z"/></svg>'
};

/* ---- Profil (Instagram tarzı) ---- */
function openProfile(u = ME){
  const isMe = u === ME;
  openPage(esc(USERS[u] ? u : nameOf(u)), (body, onClean) => {
    if (isMe) { $('#pageRight').innerHTML = `<button class="icon-btn" id="pfMenu" aria-label="Ayarlar">${ICO.menu}</button>`; $('#pfMenu').onclick = openSettings; }
    let memN = null, stN = null, tab = 'posts', mem = {}, ayn = {};
    const days = (() => { const c = ((S.special || {}).core || {}).together; return c ? Math.max(0, dDiff(parseD(c), today0())) : null; })();
    const draw = () => {
      const p = (S.profiles || {})[u] || {}, link = safeLink(p.link), song = p.song || null, hls = Object.entries(p.hl || {}).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
      const ring = activeStories(u).length ? (u !== ME && storyUnseen(u) ? '' : 'seen') : 'plain';
      const posts = Object.entries(mem).filter(([, v]) => v && v.img && (!v.by || v.by === u)).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
      const aynList = Object.keys(ayn).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k) && ayn[k] && ayn[k][u] && ayn[k][u].url).sort().reverse();
      body.innerHTML = `<div class="pf-head">
          <div class="ring ${ring}" id="pfAv">${avatar(u, 'xl')}</div>
          <div class="pf-stats"><div><b>${days == null ? '–' : days.toLocaleString('tr-TR')}</b><span>gün</span></div><div><b>${memN == null ? '…' : memN.toLocaleString('tr-TR')}</b><span>anı</span></div><div><b>${stN == null ? '…' : stN.toLocaleString('tr-TR')}</b><span>hikâye</span></div></div>
        </div>
        <div class="pf-bio"><b>${esc(nameOf(u))}</b>
          ${p.bio ? `<p>${esc(p.bio)}</p>` : (isMe ? '<p class="mut">Kendinden bahset…</p>' : '')}
          ${link ? `<a class="pf-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${ICO.link}${esc(linkLabel(link))}</a>` : ''}
          ${song ? `<button class="pf-song" data-mus="pf-${u}">${ICO.note}<span><b>${esc(song.t || '')}</b>${song.a ? ' · ' + esc(song.a) : ''}</span><span class="mp">▶</span></button>` : ''}
        </div>
        <div class="pf-btns">${isMe ? '<button class="btn sec" id="pfEdit">Profili düzenle</button>' : '<button class="btn sec" id="pfMsg">Mesaj</button>'}<button class="btn sec" id="pfArch">Arşiv</button></div>
        <div class="pf-hl">${hls.map(([hid, x]) => `<button data-hl="${esc(hid)}"><span class="pf-hlc" style="${x.cover ? `background-image:url('${esc(cldThumb(x.cover, 160))}')` : `background:${esc(x.coverBg || '#444')}`}"></span><small>${esc(x.t || '')}</small></button>`).join('')}${isMe ? '<button id="pfHlNew"><span class="pf-hlc pf-hlplus">+</span><small>Yeni</small></button>' : ''}</div>
        <div class="pf-tabs"><button data-pt="posts" class="${tab === 'posts' ? 'on' : ''}" aria-label="Anılar">${ICO.grid}</button><button data-pt="aynian" class="${tab === 'aynian' ? 'on' : ''}" aria-label="Aynı An">${ICO.bolt}</button><button data-pt="story" class="${tab === 'story' ? 'on' : ''}" aria-label="Hikâyeler">${ICO.clock}</button></div>
        <div class="pf-grid">${tab === 'posts' ? (posts.length ? posts.map(([, v]) => `<button data-img="${esc(v.img)}"><img loading="lazy" src="${esc(cldThumb(v.img, 300))}" alt=""></button>`).join('') : '<p class="mut center pf-empty">Henüz anı yok</p>')
          : tab === 'aynian' ? (aynList.length ? aynList.map(k => `<button data-img="${esc(ayn[k][u].url)}"><img loading="lazy" src="${esc(cldThumb(ayn[k][u].url, 300))}" alt=""></button>`).join('') : '<p class="mut center pf-empty">Henüz Aynı An yok</p>')
          : '<p class="mut center pf-empty"><button class="btn sec" id="pfArch2">Hikâye arşivini aç</button></p>'}</div>
        `;
      musSync();
    };
    body.onclick = e => {
      const t = e.target;
      if (t.closest('#pfAv')) { if (activeStories(u).length) openStoryViewer(u); else if (isMe) openProfileSheet(); return; }
      if (t.closest('#pfEdit')) { openProfileEdit(); return; }
      if (t.closest('#pfMsg')) { openChat(); return; }
      if (t.closest('#pfArch') || t.closest('#pfArch2')) { openArchive('story', u === ME ? null : u); return; }
      if (t.closest('#pfHlNew')) { toast('Arşivden bir hikâye seç → "Öne çıkanlara ekle"', 3500); openArchive('story'); return; }
      if (t.closest('#pfOut')) { const lb = $('#logoutBtn'); if (lb) lb.click(); return; }
      const hl = t.closest('[data-hl]'); if (hl) { openHighlight(u, hl.dataset.hl); return; }
      const pt = t.closest('[data-pt]'); if (pt) { tab = pt.dataset.pt; draw(); return; }
      const im = t.closest('[data-img]'); if (im) { showImg(im.dataset.img); return; }
      const sg = t.closest('.pf-song'); if (sg) { const s = ((S.profiles || {})[u] || {}).song; if (s && s.p) musToggle('pf-' + u, s.p); else if (s) toast('🎵 Önizleme yok', 2000); }
    };
    body.classList.add('with-tabs'); body.classList.toggle('tb-me-on', isMe); renderTabbar();
    R('memories').once('value').then(s => { mem = s.val() || {}; memN = Object.values(mem).filter(v => v && (!v.by || v.by === u)).length; draw(); });
    R('storyArchive').once('value').then(s => { stN = Object.values(s.val() || {}).filter(v => v && v.by === u).length + activeStories(u).length; draw(); });
    R('aynian').once('value').then(s => { ayn = s.val() || {}; draw(); });
    const pr = R('profiles/' + u), cb = pr.on('value', () => draw()); onClean(() => pr.off('value', cb));
    draw();
  });
}
function openProfileEdit(){
  const p = (S.profiles || {})[ME] || {}; let song = p.song || null;
  openSheet(`<h3>Profili düzenle</h3><div class="stack">
    <button class="btn sec" id="peAv">📷 Profil fotoğrafını değiştir</button>
    <label class="mut small" for="peBio">Açıklama</label><textarea id="peBio" maxlength="150" rows="3" placeholder="Kendinden bahset…">${esc(p.bio || '')}</textarea>
    <label class="mut small" for="peLink">Bağlantı (https://…)</label><input id="peLink" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="https://open.spotify.com/…" value="${esc(p.link || '')}">
    <label class="mut small" for="peQ">Profil şarkısı</label>
    <div id="peSong"></div>
    <div class="row2"><input id="peQ" placeholder="Şarkı ya da sanatçı ara" autocomplete="off"><button class="btn sec" id="peGo">Ara</button></div>
    <div id="peRes" class="stack"></div>
    <button class="btn pink full" id="peSave">Kaydet</button></div>`, b => {
    const showSong = () => { $('#peSong', b).innerHTML = song ? `<div class="pe-cur">${song.art ? `<img src="${esc(song.art)}" alt="">` : ''}<span><b>${esc(song.t)}</b><br><small class="mut">${esc(song.a || '')}</small></span><button class="btn ghost sm" id="peSx">Kaldır</button></div>` : '<p class="mut small">Şarkı seçilmedi</p>'; const x = $('#peSx', b); if (x) x.onclick = () => { song = null; showSong(); }; };
    showSong();
    $('#peAv', b).onclick = () => { closeSheet(); openProfileSheet(); };
    const search = async () => { const q = $('#peQ', b).value.trim(); if (!q) return; const r = $('#peRes', b); r.innerHTML = '<p class="mut small">Aranıyor…</p>';
      try { const list = await itunesSearch(q); r.innerHTML = list.slice(0, 8).map((x, i) => `<button class="pe-r" data-i="${i}"><img src="${esc(x.artworkUrl60 || '')}" alt=""><span><b>${esc(x.trackName)}</b><br><small class="mut">${esc(x.artistName || '')}</small></span></button>`).join('') || '<p class="mut small">Sonuç yok</p>';
        r.onclick = e => { const it = e.target.closest('[data-i]'); if (!it) return; const x = list[+it.dataset.i]; song = { t:x.trackName, a:x.artistName || '', art:x.artworkUrl100 || x.artworkUrl60 || null, p:x.previewUrl || null, u:x.trackViewUrl || null }; r.innerHTML = ''; showSong(); };
      } catch(e) { r.innerHTML = `<p class="mut small">Arama yapılamadı: ${esc(e.message)}</p>`; } };
    $('#peGo', b).onclick = search; $('#peQ', b).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
    $('#peSave', b).onclick = async () => {
      const raw = $('#peLink', b).value.trim(), link = raw ? safeLink(/^https?:\/\//i.test(raw) ? raw.replace(/^http:/i, 'https:') : 'https://' + raw) : null;
      if (raw && !link) { toast('Bağlantı geçerli değil'); return; }
      await R('profiles/' + ME).update({ bio:$('#peBio', b).value.trim().slice(0, 150) || null, link, song });
      closeSheet(); toast('✅ Profil güncellendi');
    };
  });
}

/* ---- Etkinlik (♡) ---- */
const ACT_KEY = 'dh_act_seen';
function activityItems(){
  const out = [];
  activeStories(PARTNER).forEach(([id, v]) => out.push({ ts:v.ts, u:PARTNER, t:'yeni bir hikâye paylaştı', img:v.kind === 'text' ? null : v.kind === 'video' ? cldPoster(v.url, 120) : v.url, go:() => openStoryViewer(PARTNER) }));
  for (let i = MSGS.length - 1, n = 0; i >= 0 && n < 60; i--) { const m = MSGS[i]; if (m.type === 'system' && m.text) { n++; out.push({ ts:m.ts, u:null, t:m.text, go:openChat }); } }
  const ay = S.aynian || {}; Object.keys(ay).forEach(k => { const x = ay[k] || {}; ['arda', 'yagmur'].forEach(u => { if (u !== ME && x[u] && x[u].url) out.push({ ts:x[u].ts || 0, u, t:'Aynı An fotoğrafını paylaştı', img:x[u].url, go:() => openArchive('aynian') }); }); });
  return out.filter(x => x.ts).sort((a, b) => b.ts - a.ts).slice(0, 80);
}
function hasNewActivity(){ const seen = +lsGet(ACT_KEY, '0') || 0; return activityItems().some(x => x.ts > seen && x.u !== ME); }
function openActivity(){
  openPage('Etkinlik', body => {
    const items = activityItems(), seen = +lsGet(ACT_KEY, '0') || 0; lsSet(ACT_KEY, String(now())); renderHubTop();
    const day = ts => { const d = Math.floor((today0().getTime() - new Date(new Date(ts).toDateString()).getTime()) / 864e5); return d <= 0 ? 'Bugün' : d === 1 ? 'Dün' : d < 7 ? 'Bu hafta' : 'Daha önce'; };
    let last = '';
    body.innerHTML = items.length ? items.map((x, i) => { const g = day(x.ts), h = g !== last ? `<div class="ar-h">${g}</div>` : ''; last = g;
      return `${h}<button class="act-it ${x.ts > seen ? 'new' : ''}" data-i="${i}">${x.u ? avatar(x.u, 'sm') : '<span class="act-ic">✨</span>'}<span class="act-t">${x.u ? `<b>${esc(nameOf(x.u))}</b> ` : ''}${esc(x.t)} <small class="mut">${fmtTime(x.ts)}</small></span>${x.img ? `<img src="${esc(cldThumb(x.img, 120))}" alt="">` : ''}</button>`; }).join('')
      : '<p class="mut center" style="padding:40px 10px">Henüz bir hareket yok</p>';
    body.onclick = e => { const it = e.target.closest('[data-i]'); if (it) { const x = items[+it.dataset.i]; if (x && x.go) x.go(); } };
    body.classList.add('with-tabs'); renderTabbar();
  });
}

/* ---- Paylaş (+) ---- */
function openShareMenu(){
  openSheet(`<h3>Paylaş</h3>
    <button class="sheet-item" data-sh="story">📸 Hikâye</button>
    <button class="sheet-item" data-sh="note">💭 Not</button>
    <button class="sheet-item" data-sh="aynian">⚡ Aynı An</button>
    <button class="sheet-item" data-sh="mem">🖼️ Anı albümü</button>`, b => {
    b.onclick = e => { const x = e.target.closest('[data-sh]'); if (!x) return; const k = x.dataset.sh; closeSheet();
      if (k === 'story') openStoryAdd(); if (k === 'note') openNoteSheet(); if (k === 'mem') openAlbum();
      if (k === 'aynian') { const c = $('#aynianCard [data-act="aynian"]'); if (c) c.click(); else { const t = $('#aynianCard'); if (t) t.scrollIntoView({ behavior:'smooth' }); } } };
  });
}

/* ---- Ana sayfa: üst çubuk, sekmeler, alt çubuk ---- */
function renderHubTop(){
  let el = $('#igTop'); const ta = $('.top-actions'); if (!ta) return;
  if (!el) { el = document.createElement('span'); el.id = 'igTop'; el.className = 'ig-top'; ta.insertBefore(el, ta.firstChild); }
  const n = ME ? unreadCount() : 0;
  el.innerHTML = `<button class="icon-btn" data-top="act" aria-label="Etkinlik">${ICO.heart}${ME && hasNewActivity() ? '<i class="ig-dot"></i>' : ''}</button><button class="icon-btn" data-top="dm" aria-label="Sohbet">${ICO.dm}${n ? `<i class="ig-badge">${n > 99 ? '99+' : n}</i>` : ''}</button>`;
}
document.addEventListener('click', e => { const t = e.target.closest('#igTop [data-top]'); if (!t) return; if (t.dataset.top === 'act') openActivity(); else openChat(); });
function setHubTab(t){
  $('#hub').dataset.tab = t; const sc = $('.hub-scroll'); if (sc) sc.scrollTop = 0; renderTabbar();
}
renderTabbar = function(){
  const el = $('#tabbar'); if (!el || !ME) return;
  const tab = $('#hub').dataset.tab || 'home';
  const html = (t, me) => `<button data-nv="home" aria-label="Ana sayfa">${t === 'home' ? ICO.homeF : ICO.home}</button><button data-nv="games" aria-label="Oyunlar" class="${t === 'games' ? 'on' : ''}">${ICO.games}</button><button data-nv="add" aria-label="Paylaş">${ICO.add}</button><button data-nv="plant" aria-label="Lilyumumuz">${ICO.lily}</button><button data-nv="me" aria-label="Profil" class="tb-me ${me ? 'on' : ''}">${avatar(ME, 'xs')}</button>`;
  el.innerHTML = html(tab, false);
  const el2 = $('#tabbar2'); if (el2) el2.innerHTML = html('', $('#pageBody').classList.contains('tb-me-on'));
  renderHubTop();
};
function tabNav(e){
  const b = e.target.closest('[data-nv]'); if (!b) return; const k = b.dataset.nv;
  if (k === 'home' && !$('#hub').classList.contains('active')) { $('#hub').dataset.tab = 'home'; goHub(); renderTabbar(); return; }
  if (k === 'games' && !$('#hub').classList.contains('active')) { goHub(); setHubTab('games'); return; }
  if (k === 'home') { if (($('#hub').dataset.tab || 'home') === 'home') $('.hub-scroll').scrollTo({ top:0, behavior:'smooth' }); else setHubTab('home'); }
  if (k === 'games') setHubTab('games');
  if (k === 'add') openShareMenu();
  if (k === 'album') openAlbum();
  if (k === 'plant') openPlantPage();
  if (k === 'me') openProfile(ME);
}
$('#tabbar').addEventListener('click', tabNav);
$('#tabbar2').addEventListener('click', tabNav);
// Hikâye çubuğuna "Arşiv" halkası
const _renderNotes0 = renderNotes;
renderNotes = function(){ _renderNotes0(); const el = $('#notesBar'); if (el && ME && !$('.note-arch', el)) el.insertAdjacentHTML('beforeend', `<div class="note-arch" role="button" tabindex="0"><div class="note-bubble ph">.</div><div class="arch-ring">${ICO.archive}</div><div class="note-name">Arşiv</div></div>`); };
document.addEventListener('click', e => { if (e.target.closest('.note-arch')) openArchive('story'); });

/* ---- Uygulama temaları: tam ekran seçenekler (cihaza özel; sohbet temasından ayrı) ---- */
Object.assign(APP_THEMES, {
  kalplerfull:{ n:'Kalpler (tam)', a:'#ff6aa8', g:'linear-gradient(160deg,#f0468f,#c2185b,#7a0c3a)', full:{ dark:true, bg:'#8d0f42', s1:'rgba(255,255,255,.09)', s2:'rgba(255,255,255,.14)', s3:'rgba(255,255,255,.2)', line:'rgba(255,255,255,.14)', sheet:'#6e0a34', mut:'rgba(255,255,255,.72)', tx2:'#ffe3ef', img:THEMES.kalpler.bg } },
  gecefull:{ n:'Gece Mavisi (tam)', a:'#7aa2ff', g:'linear-gradient(160deg,#1b2a5c,#0b1230)', full:{ dark:true, bg:'#111c42', s1:'rgba(255,255,255,.07)', s2:'rgba(255,255,255,.12)', s3:'rgba(255,255,255,.18)', line:'rgba(255,255,255,.12)', sheet:'#16224d', mut:'rgba(220,228,255,.7)', tx2:'#dfe6ff', img:THEMES.gecemavisi.bg } },
  lavantafull:{ n:'Lavanta (tam)', a:'#ede4ff', g:'linear-gradient(160deg,#a78bfa,#5b3fb8)', full:{ dark:true, bg:'#5b3fb8', s1:'rgba(255,255,255,.1)', s2:'rgba(255,255,255,.15)', s3:'rgba(255,255,255,.22)', line:'rgba(255,255,255,.16)', sheet:'#4a2f9c', mut:'rgba(255,255,255,.75)', tx2:'#f1eaff', img:THEMES.lavantafull.bg } },
  lilyumfull:{ n:'Lilyum Beyaz (tam)', a:'#7b4bc4', g:'linear-gradient(160deg,#fbf8f4,#e9d5ff)', full:{ dark:false, bg:'#fbf8f4', s1:'#ffffff', s2:'#f3edf7', s3:'#ebe2f2', line:'#eadff0', sheet:'#ffffff', mut:'#6e6577', tx2:'#3a3140', img:THEMES.lilyumbeyaz.bg } }
});
const FULL_VARS = ['--bg', '--s1', '--s2', '--s3', '--line', '--sheet', '--mut', '--tx2', '--tx'];
const _applyAppearance0 = applyAppearance;
applyAppearance = function(){
  _applyAppearance0();
  const root = document.documentElement, th = APP_THEMES[lsGet(ATHEME_KEY, 'insta')] || {};
  FULL_VARS.concat('--app-img').forEach(k => root.style.removeProperty(k)); root.classList.remove('app-full');
  if (!th.full) return;
  const f = th.full; root.dataset.mode = f.dark ? 'dark' : 'light'; root.classList.add('app-full');
  root.style.setProperty('--bg', f.bg); root.style.setProperty('--s1', f.s1); root.style.setProperty('--s2', f.s2); root.style.setProperty('--s3', f.s3);
  root.style.setProperty('--line', f.line); root.style.setProperty('--sheet', f.sheet); root.style.setProperty('--mut', f.mut); root.style.setProperty('--tx2', f.tx2);
  root.style.setProperty('--tx', f.dark ? '#fff' : '#1d1d22');
  root.style.setProperty('--app-img', f.img);
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = f.bg;
};
applyAppearance();
if (!$('#hub').dataset.tab) $('#hub').dataset.tab = 'home';
renderTabbar(); renderNotes();

/* ---- "+" menüsü: araçlar başlıklar altında gruplu (hiçbiri kaldırılmadı) ---- */
(() => {
  const d = $('#drawer'); if (!d || d.dataset.grouped) return; d.dataset.grouped = '1';
  const G = [['Fotoğraf ve medya', ['camera', 'photo', 'gif', 'sticker', 'collage', 'vnote', 'music', 'loc']], ['Sürpriz ve gizli', ['once', 'blur', 'ghost', 'puzzle', 'think']], ['Araçlar', ['poll', 'schedule', 'vibrate']]];
  const all = $$('[data-tool]', d), used = new Set();
  const frag = document.createDocumentFragment();
  G.forEach(([t, keys]) => { const h = document.createElement('div'); h.className = 'dgrp'; h.textContent = t; frag.appendChild(h); keys.forEach(k => { const b = all.find(x => x.dataset.tool === k); if (b) { frag.appendChild(b); used.add(b); } }); });
  const rest = all.filter(b => !used.has(b)); if (rest.length) { const h = document.createElement('div'); h.className = 'dgrp'; h.textContent = 'Diğer'; frag.appendChild(h); rest.forEach(b => frag.appendChild(b)); }
  d.appendChild(frag);
})();

/* ---- Bildirim senkronu: uygulama açılınca bu cihazdaki eski bildirimler kapanır ---- */
function clearShownNotifs(){
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then(r => r.getNotifications ? r.getNotifications() : []).then(ns => ns.forEach(n => { if (n.tag !== 'call') n.close(); })).catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && ME) clearShownNotifs(); });
setTimeout(() => { if (ME) clearShownNotifs(); }, 3000);

/* ---- Sohbet bilgisi sayfası (profil balonuna dokununca; Instagram DM gibi) ---- */
const URL_RE = /https?:\/\/[^\s<>"']+/i;
function openChatInfo(){
  openPage('', (body, onClean) => {
    body.classList.add('ci-page');
    let tab = 'media';
    const muted = () => (pushPrefs(ME).muteUntil || 0) > now();
    const draw = () => {
      const ring = activeStories(PARTNER).length ? (storyUnseen(PARTNER) ? '' : 'seen') : 'plain';
      const media = [], links = [], voices = [];
      for (let i = MSGS.length - 1; i >= 0; i--) { const m = MSGS[i]; if (!m || m.deleted || m.type === 'once') continue;
        const iu = m.img || m.imageUrl, vu = m.videoUrl || (m.mediaType === 'video' ? m.img : null);
        if (vu && m.type !== 'vnote') media.push({ k:m.key, u:vu, v:true }); else if (iu && !/\.gif($|\?)/i.test(iu)) media.push({ k:m.key, u:iu, v:false });
        else if (m.audio || m.audioUrl) voices.push(m);
        if (m.text && URL_RE.test(m.text)) links.push(m); }
      const grid = tab === 'media' ? (media.length ? `<div class="pf-grid ci-grid">${media.slice(0, 300).map(x => `<button data-mu="${esc(x.u)}" data-v="${x.v ? 1 : ''}"><img loading="lazy" src="${esc(x.v ? cldPoster(x.u, 300) : cldThumb(x.u, 300))}" alt="">${x.v ? '<i class="ci-play">▶</i>' : ''}</button>`).join('')}</div>` : '<p class="mut center pf-empty">Henüz fotoğraf ya da video yok</p>')
        : tab === 'links' ? (links.length ? links.slice(0, 200).map(m => { const u = safeLink((m.text.match(URL_RE) || [])[0]); return u ? `<a class="ci-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span class="ci-li">${ICO.link}</span><span><b>${esc(linkLabel(u))}</b><small class="mut">${esc(nameOf(m.sender))} · ${fmtDate(new Date(m.ts))}</small></span></a>` : ''; }).join('') : '<p class="mut center pf-empty">Paylaşılan bağlantı yok</p>')
        : (voices.length ? voices.slice(0, 200).map(m => `<button class="ci-link" data-jump="${esc(m.key)}"><span class="ci-li">🎤</span><span><b>Sesli mesaj · ${esc(nameOf(m.sender))}</b><small class="mut">${fmtDate(new Date(m.ts))} ${fmtTime(m.ts)}</small></span></button>`).join('') : '<p class="mut center pf-empty">Sesli mesaj yok</p>');
      body.innerHTML = `<div class="ci-head"><div class="ring ${ring}" id="ciAv">${avatar(PARTNER, 'xl')}</div><b class="ci-name">${esc(nameOf(PARTNER))}</b><small class="mut">${msgTotal().toLocaleString('tr-TR')} mesaj</small></div>
        <div class="ci-acts">
          <button data-ci="profile"><span>${'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'}</span>Profil</button>
          <button data-ci="search"><span><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></span>Ara</button>
          <button data-ci="mute"><span>${muted() ? '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0M3 3l18 18"/></svg>' : '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/></svg>'}</span>${muted() ? 'Sesi aç' : 'Sessize al'}</button>
          <button data-ci="more"><span><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></span>Seçenekler</button>
        </div>
        <div class="ci-list">
          <button data-ci="theme"><span class="ci-ic ci-theme" style="background:${esc((THEMES[chatThemeKey()] || THEMES.klasik).me)}"></span><span><b>Özelleştir</b><small>Tema ve arka plan · ${esc((THEMES[chatThemeKey()] || {}).n || '')}</small></span></button>
          <button data-ci="song"><span class="ci-ic">♫</span><span><b>Şarkımız</b><small>${esc(((S.oursong || {}).title) || 'Seçilmedi')}</small></span></button>
          <button data-ci="stars"><span class="ci-ic">☆</span><span><b>Yıldızlı mesajlar</b></span></button>
          <button data-ci="pins"><span class="ci-ic">📌</span><span><b>Sabitlenen mesajlar</b></span></button>
          <button data-ci="privacy"><span class="ci-ic">🔒</span><span><b>Gizlilik ve güvenlik</b><small>Uçtan uca şifreleme, uygulama kilidi</small></span></button>
          <button data-ci="nick"><span class="ci-ic">Aa</span><span><b>Takma ad</b><small>${esc(myNick() || 'Kapalı')}</small></span></button>
          <button data-ci="tm"><span class="ci-ic">🕰️</span><span><b>Mesaj zaman makinesi</b><small>Geçmişte bir günün sohbeti</small></span></button>
          <button data-ci="cp"><span class="ci-ic">💌</span><span><b>Rastgele iltifat</b><small>Gün içinde sürpriz bildirim</small></span></button>
        </div>
        <div class="pf-tabs ci-tabs"><button data-ct="media" class="${tab === 'media' ? 'on' : ''}" aria-label="Fotoğraf ve videolar">${ICO.album}</button><button data-ct="voice" class="${tab === 'voice' ? 'on' : ''}" aria-label="Sesli mesajlar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button data-ct="links" class="${tab === 'links' ? 'on' : ''}" aria-label="Bağlantılar">${ICO.link.replace(/15/g, '22')}</button></div>
        ${grid}`;
    };
    body.onclick = e => {
      const t = e.target;
      if (t.closest('#ciAv')) { if (activeStories(PARTNER).length) openStoryViewer(PARTNER); else openProfile(PARTNER); return; }
      const ct = t.closest('[data-ct]'); if (ct) { tab = ct.dataset.ct; draw(); return; }
      const mu = t.closest('[data-mu]'); if (mu) { if (mu.dataset.v) openVideo(mu.dataset.mu); else showImg(mu.dataset.mu); return; }
      const jp = t.closest('[data-jump]'); if (jp) { openChat(); setTimeout(() => { jumpToMsg(jp.dataset.jump); }, 300); return; }
      const c = t.closest('[data-ci]'); if (!c) return;
      ({ profile:() => openProfile(PARTNER), search:() => { openChat(); setTimeout(openSearch, 150); }, more:() => { openChat(); setTimeout(openChatMenu, 150); },
         mute:() => { if (muted()) { R(`pushPrefs/${ME}/muteUntil`).remove(); toast('🔔 Bildirimler açık'); setTimeout(draw, 300); return; }
           openSheet(`<h3>Sessize al</h3><p class="mut small">${esc(nameOf(PARTNER))}'dan gelen mesaj bildirimleri gelmez. Aramalar ve "Sana ihtiyacım var" bildirimi yine gelir.</p>${[[1, '1 saat'], [8, '8 saat'], [24, '1 gün'], [168, '1 hafta']].map(([h, l]) => `<button class="sheet-item" data-h="${h}">${l}</button>`).join('')}`, b => { b.onclick = e2 => { const x = e2.target.closest('[data-h]'); if (!x) return; R(`pushPrefs/${ME}/muteUntil`).set(now() + (+x.dataset.h) * 3600e3); closeSheet(); toast('🔕 Sessize alındı'); setTimeout(draw, 300); }; }); },
         theme:() => openThemeSheet(), tm:() => openTimeMachine(), cp:() => openCompliments(), song:() => openOurSongSheet(), stars:() => openStarredSheet(), pins:() => openPinsSheet(), nick:() => openNickSheet(),
         privacy:() => openSheet('<h3>Gizlilik ve güvenlik</h3><button class="sheet-item" data-pv="e2e">🔐 Uçtan uca şifreleme</button><button class="sheet-item" data-pv="lock">🔒 Uygulama kilidi</button><button class="sheet-item" data-pv="pin">🔑 Gizli alan (PIN)</button>', b => { b.onclick = e2 => { const x = e2.target.closest('[data-pv]'); if (!x) return; if (x.dataset.pv === 'e2e') openE2ESheet(); if (x.dataset.pv === 'lock') openLockSheet(); if (x.dataset.pv === 'pin') { closeSheet(); openPrivateMenu(); } }; })
      })[c.dataset.ci]();
    };
    const pr = R('pushPrefs/' + ME), cb = pr.on('value', () => draw()); onClean(() => pr.off('value', cb));
    draw();
  }, { back:openChat, cls:'ci-body' });
}

/* ---- Sohbet başlığı mesajların üstünde yüzen balon (çizgi yok) ---- */
(() => {
  const ch = $('#chat'), top = $('#chat .chat-top'); if (!ch || !top) return;
  const bars = document.createElement('div'); bars.className = 'ct-bars';
  $$('#chat > .pin-bar').forEach(x => bars.appendChild(x)); top.after(bars);
  const fit = () => ch.style.setProperty('--cth', top.offsetHeight + 'px');
  ch.addEventListener('scroll', () => { if (ch.scrollTop) ch.scrollTop = 0; });
  const ap = $('#app'); if (ap) ap.addEventListener('scroll', () => { if (ap.scrollTop) ap.scrollTop = 0; });
  try { new ResizeObserver(fit).observe(top); } catch(e) { window.addEventListener('resize', fit); }
  fit();
})();

/* ---- Bağlantı önizlemesi (Instagram gibi, mesajın üstünde kart) ---- */
const LP = { mem:new Map(), busy:new Set() };
try { const o = JSON.parse(localStorage.getItem('dh_lp') || '{}'); Object.entries(o).forEach(([k, v]) => LP.mem.set(k, v)); } catch(e) {}
function lpSave(){ try { const e = [...LP.mem.entries()].slice(-150); localStorage.setItem('dh_lp', JSON.stringify(Object.fromEntries(e))); } catch(e) {} }
function lpCard(el, d){
  if (!d || (!d.title && !d.image)) { el.classList.add('lp-none'); return; }
  const host = (() => { try { return new URL(el.dataset.lp).hostname.replace(/^www\./, ''); } catch(e) { return ''; } })();
  el.innerHTML = `${d.image ? `<img src="${esc(d.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<span class="lp-t"><small>${esc(d.site || host)}</small><b>${esc(d.title || host)}</b>${d.desc ? `<em>${esc(d.desc)}</em>` : ''}</span>`;
  el.classList.add('lp-ok'); const im = el.querySelector('img'); if (im) im.addEventListener('error', () => im.remove());
}
async function lpFill(el){
  const u = el.dataset.lp; if (!u || el.dataset.done) return; el.dataset.done = '1';
  if (LP.mem.has(u)) { lpCard(el, LP.mem.get(u)); return; }
  if (LP.busy.has(u)) { setTimeout(() => { el.dataset.done = ''; lpFill(el); }, 1500); return; }
  LP.busy.add(u);
  try { const j = await workerCall('/og', { url:u }); const d = j && j.ok ? { title:j.title || '', image:j.image || '', site:j.site || '', desc:j.desc || '' } : {}; LP.mem.set(u, d); lpSave(); $$(`.lp[data-lp="${CSS.escape(u)}"]`).forEach(x => lpCard(x, d)); }
  catch(e) { el.classList.add('lp-none'); }
  finally { LP.busy.delete(u); }
}
(() => { const ml = $('#msgList'); if (!ml) return; const scan = () => $$('.lp:not([data-done])', ml).forEach(lpFill); try { new MutationObserver(scan).observe(ml, { childList:true, subtree:true }); } catch(e) {} scan(); })();

/* ---- Sola kaydırınca her mesajın saati (Instagram gibi); sağa kaydırma = yanıtla (eskisi gibi) ---- */
(() => {
  const ml = $('#msgList'); if (!ml) return;
  let st = null;
  const set = x => ml.style.setProperty('--stx', x + 'px');
  ml.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; st = { x:e.clientX, y:e.clientY, on:false }; }, { passive:true });
  ml.addEventListener('pointermove', e => {
    if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.on) { if (dx < -14 && Math.abs(dx) > Math.abs(dy) * 1.3) { st.on = true; ml.classList.add('st-on'); } else if (Math.abs(dy) > 14 || dx > 8) { st = null; return; } }
    if (st && st.on) set(Math.max(-70, Math.min(0, dx + 14)));
  }, { passive:true });
  const end = () => { if (st && st.on) { ml.classList.add('st-back'); set(0); setTimeout(() => ml.classList.remove('st-on', 'st-back'), 220); } st = null; };
  ml.addEventListener('pointerup', end); ml.addEventListener('pointercancel', end); ml.addEventListener('pointerleave', end);
})();

/* ---- Uygulama içinden içerik düzenleme (sorular, kelimeler, mesajlar…) ----
   Hazır içerik silinmez; istenen gizlenir, yenileri eklenir. Veritabanında: content/<küme> */
const CONTENT_SETS = {
  daily:{ t:'Günün Sorusu', d:'Her gün sorulan sorular', arr:DAILY_Q },
  hangimiz:{ t:'Hangimiz Daha…?', d:'Oyun soruları', arr:HANGIMIZ },
  bumu:{ t:'Bu mu O mu?', d:'İki seçenek: "Deniz | Dağ" şeklinde yaz', arr:BUMU, pair:true },
  draw:{ t:'Çiz-Bil', d:'Çizilecek kelimeler', arr:DRAW_WORDS },
  photo:{ t:'Günün Fotoğrafı', d:'Fotoğraf temaları', arr:PHOTO_THEMES },
  morning:{ t:'Günaydın mesajları', d:'Hazır günaydın cümleleri', arr:MORNING_MSGS },
  nudge:{ t:'Hatırlatma kısayolları', d:'"Su içtin mi?" gibi', arr:NUDGE_PRESETS },
  dare:{ t:'Cesaret fikirleri', d:'Doğruluk mu Cesaret mi için', arr:DARE_IDEAS },
  whisper:{ t:'Fısıltı görevleri', d:'Fısıltı oyunu için', arr:WHISPER },
  coupon:{ t:'Kupon fikirleri', d:'"💆 1 saatlik masaj" şeklinde: başta bir emoji', arr:COUPON_T, emoji:true }
};
Object.values(CONTENT_SETS).forEach(c => { c.base = c.arr.slice(); });
// Modüller kendi soru/fikir listelerini buraya kaydeder; İçerikleri düzenle ekranında görünür
const LAZY_SETS = { bilgi:'d-bilgi', cift:'d-cift', muzik:'m-muzik', bulmaca:'d-bulmaca' };
function registerContent(k, o){ if (CONTENT_SETS[k]) return CONTENT_SETS[k].arr; CONTENT_SETS[k] = Object.assign({ base:o.arr.slice() }, o); applyContent(); return o.arr; }
const cKey = x => Array.isArray(x) ? x.join(' | ') : String(x);
const cParse = (c, t) => { t = String(t).trim(); if (c.quiz) { const p = t.split('|').map(x => x.trim()).filter(Boolean); return p.length >= 3 ? p : null; } if (c.pair) { const [a, b] = t.split('|').map(x => x.trim()); return a && b ? [a, b] : null; } if (c.emoji) { const m = t.match(/^(\p{Extended_Pictographic}[‍️\p{Extended_Pictographic}\p{Emoji_Modifier}]*)\s*(.+)$/u); return m ? [m[1], m[2]] : ['🎟️', t]; } return t || null; };
function applyContent(){
  const all = S.content || {};
  Object.entries(CONTENT_SETS).forEach(([k, c]) => {
    const o = all[k] || {}, hide = o.hide || {}, add = Object.values(o.add || {}).sort((a, b) => (a.ts || 0) - (b.ts || 0)).map(x => cParse(c, x.v)).filter(Boolean);
    const next = c.base.filter(x => !hide[btoa(unescape(encodeURIComponent(cKey(x)))).replace(/[^A-Za-z0-9]/g, '').slice(0, 60)]).concat(add);
    if (next.length) { c.arr.length = 0; next.forEach(x => c.arr.push(x)); }
  });
}
const hideId = x => btoa(unescape(encodeURIComponent(cKey(x)))).replace(/[^A-Za-z0-9]/g, '').slice(0, 60);
let CONTENT_ON = false;
function watchContent(){ if (CONTENT_ON || !ME) return; CONTENT_ON = true; R('content').on('value', s => { S.content = s.val() || {}; applyContent(); }); }
setInterval(watchContent, 2000);
function openContentEditor(){
  const pend = Object.values(LAZY_SETS).filter(m => !MODS[m]);
  if (pend.length) { toast('Yükleniyor…', 1200); Promise.all(pend.map(m => loadMod(m).catch(() => {}))).then(openContentEditor); return; }
  openPage('✏️ İçerikleri düzenle', body => {
    body.innerHTML = `<p class="mut small" style="margin:0 2px 12px">Buradaki değişiklikler ikinizde de geçerli olur. Hazır içerikleri silmek yerine gizleyebilirsin; istediğin zaman geri açılır.</p>`
      + Object.entries(CONTENT_SETS).map(([k, c]) => { const o = (S.content || {})[k] || {}; const nA = Object.keys(o.add || {}).length, nH = Object.keys(o.hide || {}).length;
        return `<button class="ci-link" data-cs="${k}"><span class="ci-li">✏️</span><span><b>${esc(c.t)}</b><small class="mut">${c.arr.length} madde${nA ? ` · ${nA} sizden` : ''}${nH ? ` · ${nH} gizli` : ''}</small></span></button>`; }).join('');
    body.onclick = e => { const x = e.target.closest('[data-cs]'); if (x) openContentSet(x.dataset.cs); };
  });
}
function openContentSet(k){
  const c = CONTENT_SETS[k];
  openPage(esc(c.t), (body, onClean) => {
    const draw = () => {
      const o = (S.content || {})[k] || {}, hide = o.hide || {}, add = Object.entries(o.add || {}).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
      body.innerHTML = `<p class="mut small" style="margin:0 2px 10px">${esc(c.d)}</p>
        <div class="row2"><input id="csIn" maxlength="160" placeholder="Yeni ekle…" autocomplete="off"><button class="btn pink" id="csAdd">Ekle</button></div>
        ${add.length ? `<div class="section-title" style="padding:14px 2px 6px">Sizin ekledikleriniz</div>` + add.map(([id, x]) => `<div class="cs-it"><span>${esc(x.v)}</span><small class="mut">${esc(nameOf(x.by))}</small><button class="btn ghost sm" data-del="${esc(id)}">Sil</button></div>`).join('') : ''}
        <div class="section-title" style="padding:14px 2px 6px">Hazır olanlar</div>
        ${c.base.map(x => { const h = hideId(x), off = !!hide[h]; return `<div class="cs-it ${off ? 'off' : ''}"><span>${esc(cKey(x))}</span><button class="btn ghost sm" data-tg="${h}">${off ? 'Geri aç' : 'Gizle'}</button></div>`; }).join('')}`;
      const inp = $('#csIn', body), go = () => { const v = inp.value.trim(); if (!v) return; if (!cParse(c, v)) { toast(c.pair ? 'İki seçeneği | ile ayır: Deniz | Dağ' : 'Geçersiz'); return; } R(`content/${k}/add`).push({ v:v.slice(0, 160), by:ME, ts:TS }); inp.value = ''; };
      $('#csAdd', body).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
    };
    body.onclick = e => {
      const d = e.target.closest('[data-del]'); if (d) { R(`content/${k}/add/${d.dataset.del}`).remove(); return; }
      const t = e.target.closest('[data-tg]'); if (t) { const h = t.dataset.tg, on = !!(((S.content || {})[k] || {}).hide || {})[h];
        if (!on && c.arr.length <= 1) { toast('En az bir madde kalmalı'); return; } R(`content/${k}/hide/${h}`).set(on ? null : true); }
    };
    const r = R('content/' + k), cb = r.on('value', () => setTimeout(draw, 0)); onClean(() => r.off('value', cb));
    draw();
  }, { back:openContentEditor });
}
/* ---- İsimler ve şehirler (ikinizde de geçerli) ---- */
const USERS_BASE = JSON.parse(JSON.stringify(USERS));
function applyUserOverrides(){ const o = ((S.config || {}).users) || {}; ['arda', 'yagmur'].forEach(u => { const x = o[u] || {}; USERS[u].name = (x.name || USERS_BASE[u].name).slice(0, 20); USERS[u].city = (x.city || USERS_BASE[u].city).slice(0, 30);
  if (isFinite(x.lat) && isFinite(x.lng)) { USERS[u].lat = +x.lat; USERS[u].lng = +x.lng; } else { USERS[u].lat = USERS_BASE[u].lat; USERS[u].lng = USERS_BASE[u].lng; } }); }
// Şehri konumdan bul: yalnızca şehir adı ve ~1 km'ye yuvarlanmış koordinat saklanır (tam konum saklanmaz)
async function cityFromLocation(quiet){
  if (!navigator.geolocation) { if (!quiet) toast('Bu cihaz konum vermiyor'); return null; }
  const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy:false, timeout:12000, maximumAge:3600e3 })).catch(e => { if (!quiet) toast('Konum alınamadı: ' + (e.code === 1 ? 'izin verilmedi' : 'zaman aşımı')); return null; });
  if (!pos) return null;
  const lat = Math.round(pos.coords.latitude * 100) / 100, lng = Math.round(pos.coords.longitude * 100) / 100;
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=tr`); const j = await r.json();
    const city = (j.city || j.locality || j.principalSubdivision || '').replace(/\s*(İli|Province)$/i, '').trim();
    if (!city) { if (!quiet) toast('Şehir bulunamadı'); return null; }
    await R(`config/users/${ME}`).update({ city:city.slice(0, 30), lat, lng, auto:true });
    lsSet('dh_cityck', String(Date.now())); if (!quiet) toast('📍 Şehrin: ' + city);
    return city;
  } catch(e) { if (!quiet) toast('Şehir bulunamadı (internet?)'); return null; }
}
// Konum izni zaten verilmişse günde bir kez sessizce güncelle (yeni izin sormaz)
setTimeout(async () => { try { if (!ME || ((((S.config || {}).users || {})[ME] || {}).auto === false)) return; if (Date.now() - (+lsGet('dh_cityck', '0') || 0) < 864e5) return;
  const p = navigator.permissions && await navigator.permissions.query({ name:'geolocation' }); if (p && p.state === 'granted') cityFromLocation(true); } catch(e) {} }, 15000);
setInterval(() => { if (S.config) applyUserOverrides(); }, 3000);
function openNamesSheet(){
  const o = ((S.config || {}).users) || {};
  openSheet(`<h3>🏙️ İsimler ve şehirler</h3><div class="stack">${['arda', 'yagmur'].map(u => `<b>${USERS_BASE[u].sky} ${esc(USERS_BASE[u].name)}</b><input id="nm_${u}" maxlength="20" placeholder="İsim" value="${esc((o[u] || {}).name || USERS[u].name)}"><input id="ct_${u}" maxlength="30" placeholder="Şehir" value="${esc((o[u] || {}).city || USERS[u].city)}">${u === ME ? '<button class="btn sec" id="ctLoc">📍 Şehrimi konumdan bul</button>' : `<small class="mut">${(o[u] || {}).auto ? '📍 Konumundan otomatik' : ''}</small>`}`).join('')}
    <p class="mut small">Hava durumu ve mesafe kartları şehir koordinatlarını kullanır; şehir adı değişse de konumunuz ayrıca güncellenir.</p><button class="btn pink full" id="nmS">Kaydet</button></div>`, b => {
    $('#ctLoc', b).onclick = async () => { const c = await cityFromLocation(false); if (c) $('#ct_' + ME, b).value = c; };
    $('#nmS', b).onclick = async () => { const cur = ((S.config || {}).users) || {}, v = {}; ['arda', 'yagmur'].forEach(u => { const city = $('#ct_' + u, b).value.trim() || null, old = cur[u] || {}, same = city === old.city;
      v[u] = { name:$('#nm_' + u, b).value.trim() || null, city, lat:same ? (old.lat ?? null) : null, lng:same ? (old.lng ?? null) : null, auto:same ? (old.auto ?? null) : (u === ME ? false : null) }; }); await R('config/users').set(v); applyUserOverrides(); closeSheet(); toast('✅ Kaydedildi'); if (typeof renderChatHeader === 'function') renderChatHeader(); };
  });
}

/* =========================================================
   3. AŞAMA ALTYAPISI — modüller yalnızca açılınca yüklenir (açılış hızı değişmez)
   ========================================================= */
const MODS = {};
const LILY = window.LILY = { register(n, o){ MODS[n] = o; } };
function loadMod(n){
  if (MODS[n]) return Promise.resolve(MODS[n]);
  // Modüller ön eklerine göre paketlenmiş durumda (js/paket/a.js, c.js …); paket yüklenemezse tek tek dosyaya düşer
  const pre = String(n).split('-')[0];
  if (!loadMod.P) loadMod.P = {};
  if (!loadMod.P[pre]) loadMod.P[pre] = new Promise(r => { const s = document.createElement('script'); s.src = `js/paket/${pre}.js?v=${encodeURIComponent(APP_VERSION)}`; s.onload = () => r(true); s.onerror = () => { loadMod.P[pre] = null; r(false); }; document.head.appendChild(s); });
  return loadMod.P[pre].then(ok => { if (MODS[n]) return MODS[n]; return loadModFile(n); });
}
function loadModFile(n){
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = `js/mod/${n}.js?v=${encodeURIComponent(APP_VERSION)}`; s.onload = () => MODS[n] ? res(MODS[n]) : rej(new Error('modül bulunamadı')); s.onerror = () => rej(new Error('yüklenemedi (internet?)')); document.head.appendChild(s); });
}
function runMod(n, fn = 'open', ...a){ toast('Yükleniyor…', 900); return loadMod(n).then(m => m[fn](...a)).catch(e => toast('Açılamadı: ' + e.message, 3500)); }

/* Sıra tabanlı ikili oyun iskeleti: canlı, skorlu, "sıra sende" bildirimli */
const TB_PUSH = {};
function tbTurnPush(id, title){ if (TB_PUSH[id] && Date.now() - TB_PUSH[id] < 120000) return; TB_PUSH[id] = Date.now(); pushTo(PARTNER, { title, body:`Sıra sende — ${nameOf(ME)} hamlesini yaptı`, tag:'game', url:'./' }); }
function tbGame(o){
  if (!SCORE_GAMES.some(([g]) => g === o.id)) { SCORE_GAMES.push([o.id, o.title]); WIN_GAMES.push(o.id); }
  openPage(o.title, (body, onClean) => {
    const ref = R('games/' + o.id); let d = null;
    body.innerHTML = `<div class="scores" id="tbS"></div><div class="status-pill" id="tbP"></div><div id="tbB" class="tb-board ${o.cls || ''}"></div><div id="tbX" class="tb-x"></div>
      <button class="btn sec full" id="tbR" style="margin-top:14px">♻️ Yeni Oyun</button>${o.rules ? `<details class="tb-rules"><summary>Nasıl oynanır?</summary><p>${o.rules}</p></details>` : ''}`;
    const ctx = { body, el:$('#tbB', body), ex:$('#tbX', body), get d(){ return d; }, act, ref, redraw:() => draw() };
    const pill = () => { const p = $('#tbP', body); p.className = 'status-pill';
      const st = o.status && o.status(d); if (st) { p.textContent = st.t; if (st.c) p.classList.add(st.c); return; }
      if (d.winner) { p.classList.add('end'); p.textContent = `🏆 Kazanan: ${nameOf(d.winner)}`; }
      else if (d.draw) { p.classList.add('end'); p.textContent = '🤝 Berabere'; }
      else if (o.turnBased === false) p.textContent = o.live || 'Birlikte oynayın';
      else if (d.turn === ME) { p.classList.add('mine'); p.textContent = 'Sıra sende'; }
      else p.textContent = `Sıra ${nameOf(d.turn)}'da`; };
    function draw(){ if (!d) return; const sc = d.score || {};
      $('#tbS', body).innerHTML = ['arda', 'yagmur'].map(u => `<div class="score ${!d.winner && !d.draw && d.turn === u && o.turnBased !== false ? 'turn' : ''}">${o.chip ? o.chip(u, d) : avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${sc[u] || 0}</b></div>`).join('');
      pill(); o.render(ctx, d); }
    function act(fn, opt = {}){
      return ref.transaction(cur => {
        cur = cur || o.init('arda');
        if ((cur.winner || cur.draw) && !opt.any) return;
        if (o.turnBased !== false && !opt.any && cur.turn !== ME) return;
        if (fn(cur) === false) return;
        cur.ts = Date.now();
        if (cur.winner && !cur._sc) { cur._sc = 1; cur.score = cur.score || {}; cur.score[cur.winner] = (cur.score[cur.winner] || 0) + 1; }
        return cur;
      }).then(r => { if (!r.committed) return false; const v = r.snapshot.val() || {};
        vibrate(12);
        if (v.winner === ME && v._sc === 1 && !v._w) { confetti(['🏆', '✨', '💖'], 22); addWin(o.id, ME); ref.child('_w').set(1); }
        else if (o.turnBased !== false && v.turn === PARTNER && !v.winner && !v.draw) tbTurnPush(o.id, o.title);
        return true; });
    }
    armConfirm($('#tbR', body), () => { const nf = d && d.first === 'arda' ? 'yagmur' : 'arda'; const b = o.init(nf); b.first = nf; b.score = (d && d.score) || {}; ref.set(b); });
    const cb = ref.on('value', s => { d = s.val(); if (!d || !d.v) { const fresh = Object.assign(o.init('arda'), { first:'arda' }); d = fresh; ref.transaction(c => c && c.v ? undefined : fresh).catch(() => {}); } draw(); });
    onClean(() => { ref.off('value', cb); if (o.cleanup) o.cleanup(); });
  });
}

/* Oyunlar sekmesinde yeni oyunlar (modül olarak) */
const NEW_GAMES = [
  ['dama', '⚫', 'Dama', 'Türk daması değil, klasik çapraz dama'], ['reversi', '⚪', 'Reversi', 'Taşları çevir'], ['go', '◯', 'Go 9×9', 'Bölge kapma'],
  ['gomoku', '✖️', '5\'li Taş', 'Beşini yan yana diz'], ['dokuz', '⭕', 'Dokuz Taş', 'Değirmen kur, taş al'], ['hex', '⬡', 'Hex', 'Kıyıdan kıyıya yol'],
  ['kutu', '⬜', 'Nokta-Kutu', 'Kutuyu kapat'], ['superxox', '#️⃣', 'Süper XOX', 'XOX içinde XOX'], ['mayin', '💣', 'Mayın Tarlası', 'Birlikte temizleyin'],
  ['zarpoker', '🎲', 'Zar Poker', 'En iyi eli at'], ['yirmibir', '🂡', '21', 'Kasaya karşı ikiniz'], ['savas', '🃏', 'Savaş', 'Büyük kart alır'],
  ['renk', '🌈', 'Renk Kartları', 'Rengi ya da sayıyı eşle'], ['kizkacirma', '♥️', 'Kız Kaçırma', 'Kupa ve kızdan kaç'], ['kelimeavi', '🔎', 'Kelime Avı', 'Tabloda kelime bul'],
  ['anagram', '🔀', 'Anagram', 'Harfleri düzenle'], ['kelimekutu', '🔠', 'Kelime Kutusu', 'Komşu harflerden kelime'], ['matdue', '➗', 'Matematik Düellosu', 'Hızlı hesap'],
  ['baskent', '🏛️', 'Başkent Yarışı', 'Ülkenin başkenti?'], ['bayrak', '🏳️', 'Bayrak Bil', 'Bayrak kimin?'], ['domino', '🁫', 'Domino', 'Taşları eşle'],
  ['batak', '♠️', 'Batak (2 kişi)', 'İhaleyi tut'], ['tabu', '🚫', 'Tabu', 'Yasaklı kelime yok']
];
const NEW_ARCADE = [
  ['blok', '🧱', 'Blok Yerleştir', 'Satır doldur'], ['tugla', '🏓', 'Tuğla Kır', 'Topu kaçırma'], ['pong', '🏸', 'Pong (canlı)', 'İkiniz aynı anda'],
  ['uzay', '🚀', 'Uzay Savaşı', 'Kalpleri koru'], ['zipla', '🦘', 'Zıpla', 'Yükseğe çık'], ['kule', '🏗️', 'Kule Yap', 'Tam üstüne bırak'],
  ['kostebek', '🐹', 'Köstebek', 'Hızlı vur'], ['refleks', '⚡', 'Refleks Düellosu', 'İlk basan kazanır'], ['simon', '🔴', 'Renk Sırası', 'Sırayı hatırla'], ['yilan2', '🐍', 'Yılan İkili', 'Aynı tahtada ikiniz']
];
(() => {
  const gg = $('#gamesGrid'); if (!gg) return;
  const tile = ([k, e, t, s], pre) => `<button class="game-tile" data-mod="${pre}${k}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s)}</small></button>`;
  const NEW_TOGETHER = [['c-paket', '💞', 'Çift Aktiviteleri', '20 aktivite'], ['g-gunluk', '📅', 'Günlük Bulmacalar', '10 bulmaca'], ['g-bilgi', '🧠', 'Bilgi Yarışı', '10 kategori'],
    ['c-dokun', '🫴', 'Birlikte Dokun', 'Aynı anda dokunun'], ['c-hediye', '🎁', 'Hediye Kutusu', 'Zamanı gelince açılır'], ['c-harita', '🗺️', 'Haritamız', 'Gittiğimiz yerler'], ['c-dizi', '📺', 'Dizi Takibi', '3-2-1 birlikte oynat'],
    ['c-alis', '📈', 'Alışkanlıklar', 'Birlikte takip'], ['c-mektup', '✒️', 'El Yazısı Mektup', 'Mühürlü mektup'], ['c-ay', '🌕', 'Aynı Ay', 'İki şehirden ay'], ['c-ozledim', '🥺', 'Kim Daha Çok Özledi', 'Tek dokunuş'],
    ['c-defter', '📓', 'Defterlerimiz', 'Not, sözlük, söz, şiir, hikâye'], ['c-hazine', '🗝️', 'Hazine Avı', 'Zincirli ipuçları'], ['c-bulusma', '🎟️', 'Buluşma', 'Program, bilet, geri sayım'],
    ['g-sarkibil', '🎵', 'Şarkıyı Bil', 'Önizlemeden tahmin'], ['g-emojifilm', '🎬', 'Emojiyle Film', 'Emojilerden bul'], ['g-capraz', '✏️', 'Çapraz Bulmacamız', 'Kendi sorularınızla'], ['g-aynikelime', '🔁', 'Aynı Kelime', 'Aynı kelimede buluşun'],
    ['c-neredeyim', '📍', 'Bil Bakalım Neredeyim', 'Fotoğraftan tahmin'], ['c-sehrimden', '🏙️', 'Şehrimden Bir Şey', 'Haftalık öneri'], ['c-yazitura', '🪙', 'Yazı-Tura & Zar', 'Ortak karar'], ['c-kombin', '👗', 'Kombin Oylaması', 'Hangisi?'],
    ['c-sevgidili', '💗', 'Sevgi Dili Görevleri', 'Haftalık 3 görev'], ['c-yolculuk', '🚗', 'Yolculuk Takibi', 'Varışa ne kaldı?']];
  const NEW_PHOTO = [['p-studyo', '🎨', 'Fotoğraf Stüdyosu', '20 filtre, çerçeve, yazı'], ['p-araclar:kolaj', '🧩', 'Kolaj', '10 düzen'], ['p-araclar:gif', '🎞️', 'GIF Yap', 'Fotoğraflardan'], ['p-araclar:bumerang', '🔁', 'Bumerang', 'İleri-geri video'],
    ['p-araclar:kabin', '📸', 'Fotoğraf Kabini', '4 poz şerit'], ['p-anlik:anlik', '📲', 'Şu An Ne Yapıyorsun?', 'Anlık fotoğraf iste'], ['p-anlik:birsaniye', '🎥', '1 Saniye Her Gün', 'Yılın filmi'], ['p-anlik:aynipoz', '🤳', 'Aynı Poz Her Ay', 'Aylık karşılaştırma'],
    ['p-anlik:anikart', '🖼️', 'Anı Kartı', 'Paylaşılabilir kart'], ['p-yildiz', '✨', 'Yıldız Haritası', 'O gecenin gökyüzü']];
  const NEW_MUSIC = [['m-muzik:radyo', '📻', 'Bizim Radyomuz', 'Aynı anda aynı şarkı'], ['m-muzik:liste', '🎶', 'Ortak Çalma Listesi', 'Birlikte ekleyin'], ['m-muzik:karaoke', '🎤', 'Karaoke Odası', 'Söyle, kaydet'], ['m-muzik:ruh', '🌈', 'Ruh Hâline Göre', 'Şarkı önerisi'],
    ['m-muzik:duello', '⚔️', 'Şarkı Düellosu', 'Hangisi?'], ['m-muzik:hatirlat', '💭', 'Bana Seni Hatırlatıyor', 'Şarkı kartları'], ['m-muzik:anilar', '📔', 'Şarkı Anı Defteri', 'Şarkı + anı'], ['m-muzik:seri', '🔥', 'Dinleme Serisi', 'Her gün bir şarkı'],
    ['m-muzik:kesif', '🧭', 'Haftalık Keşif', 'Yeni sanatçı'], ['m-muzik:uyku', '😴', 'Uyku & Ders Listeleri', 'Sakin müzik'], ['m-muzik:ozet', '📊', 'Yıllık Müzik Özeti', 'Bizim yılımız'], ['m-muzik:sabah', '🌅', 'Sabah Sesi', 'Ona günaydın kaydı'], ['m-muzik:masal', '📖', 'Masal Saati', 'Uyku masalı oku']];
  const tiles = l => l.map(([m, e, t, s2]) => `<button class="game-tile" data-mod="${m}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s2)}</small></button>`).join('');
  const NEW_LIFE = [['c-sinav', '📝', 'Sınav & Ders', 'Geri sayım, bol şans, plan'], ['c-bahce', '🌻', 'Ortak Bahçe', 'Ek, sula, hasat et'], ['c-pet', '🐾', 'Evcil Dostumuz', 'Birlikte bakın'], ['c-ev', '🏡', 'Evimiz', 'Odayı döşeyin'],
    ['c-yasam', '🧺', 'Yaşam Paketi', 'Liste, harcama, beni tanı'], ['c-uyku', '😴', 'Uyku Günlüğü', 'Yattım / uyandım'], ['c-geri', '⏳', 'Geri Sayımlar', 'Ana sayfaya sabitle'], ['c-kasa', '🔐', 'Gizli Kasa', 'Parolalı şifreli kasa'],
    ['c-gece', '🌙', 'Gece Mektupları', 'Her gece bir mektup'], ['c-kutlama', '🎉', 'Kutlamalar', 'Kart gönder, yaklaşanlar'], ['c-pasaport', '🧭', 'Keşif Pasaportu', 'Haftalık keşif, damga'], ['g-gizem', '🕵️', 'Gizem Dosyaları', 'Birlikte dedektiflik'],
    ['c-seviye', '🏅', 'Seviye & Başarımlar', 'Çift seviyemiz']];
  gg.insertAdjacentHTML('afterend', `<div class="section-title" id="secLife">Hayatımız</div><div class="games-grid" id="lifeGrid">${tiles(NEW_LIFE)}</div>`);
  gg.insertAdjacentHTML('afterend', `<div class="section-title" id="secPho">Fotoğraf</div><div class="games-grid" id="phoGrid">${tiles(NEW_PHOTO)}</div><div class="section-title" id="secMus">Müzik</div><div class="games-grid" id="musGrid">${tiles(NEW_MUSIC)}</div>`);
  gg.insertAdjacentHTML('afterend', `<div class="section-title" id="secTog2">Birlikte+</div><div class="games-grid" id="togGrid2">${NEW_TOGETHER.map(([m, e, t, s2]) => `<button class="game-tile" data-mod="${m}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s2)}</small></button>`).join('')}</div><div class="section-title" id="secNew">Yeni Oyunlar</div><div class="games-grid" id="modGrid">${NEW_GAMES.map(x => tile(x, 'g-')).join('')}</div>
    <div class="section-title" id="secArc">Arcade</div><div class="games-grid" id="arcGrid">${NEW_ARCADE.map(x => tile(x, 'a-')).join('')}</div>`);
  document.addEventListener('click', e => { const t = e.target.closest('[data-mod]'); if (!t) return; const [m, f] = t.dataset.mod.split(':'); runMod(m, f || 'open'); });
})();

/* ---- Lilyumumuz: alt çubuktan açılan besleme sayfası (ana sayfadaki kart da yerinde) ---- */
function openPlantPage(){
  openPage('🌸 Lilyumumuz', (body, onClean) => {
    body.innerHTML = '<div class="card plant-page" id="plantPage"></div><p class="mut small center" style="margin-top:10px">Lilyumunuz ikinizin; biriniz suladığında diğerinde de görünür.</p>';
    $('#plantPage', body).addEventListener('click', plantClick);
    renderPlant(); body.classList.add('with-tabs'); renderTabbar();
  });
}

/* Kart yardımcıları (kart oyunları modülleri kullanır) */
const CARD = {
  S:['♠', '♥', '♦', '♣'], Rk:['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'],
  deck(){ const d = []; for (const s of this.S) for (const r of this.Rk) d.push(r + s); return d; },
  shuffle(a){ a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  suit: c => c.slice(-1), rank: c => c.slice(0, -1), val(c){ return this.Rk.indexOf(this.rank(c)); },
  red: c => /[♥♦]/.test(c),
  html(c, o = {}){ if (!c || o.back) return `<span class="pcard back"></span>`; return `<span class="pcard ${this.red(c) ? 'r' : ''} ${o.sel ? 'sel' : ''}" ${o.attr || ''}><span>${esc(this.rank(c))}<br>${this.suit(c)}</span></span>`; }
};
const DICE_F = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

/* ---- Sesli tepki: mesaja 3 saniyelik ses ---- */
async function recordVoiceReaction(key){
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio:audioCons() }); } catch(e) { toast('Mikrofon izni gerekli'); return; }
  const rec = hqRecorder(stream, 'audio'), parts = []; rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  openSheet('<h3>🎙️ Sesli tepki</h3><div class="vrx-rec"><i class="rdot"></i><b id="vrxT">3</b></div><p class="mut small center">Konuş… 3 saniye sonra otomatik gönderilir</p><button class="btn ghost full" id="vrxX">İptal</button>', b => { $('#vrxX', b).onclick = () => { rec.onstop = null; try { rec.stop(); } catch(e) {} stream.getTracks().forEach(t => t.stop()); closeSheet(); }; });
  rec.onstop = async () => { stream.getTracks().forEach(t => t.stop()); closeSheet(); const blob = new Blob(parts, { type:rec.mimeType || 'audio/webm' }); if (blob.size < 800) { toast('Ses alınamadı'); return; }
    toast('🎙️ Gönderiliyor…', 20000);
    try { const url = await cloudUpload(new File([blob], 'tepki.' + (/mp4/.test(blob.type) ? 'm4a' : 'webm'), { type:blob.type }), 'video'); await R(`vrx/${key}/${ME}`).set({ url, ts:TS }); toast('🎙️ Sesli tepki eklendi'); vibrate(15);
      const m = MSG_MAP.get(key); if (m && m.sender !== ME) pushTo(PARTNER, { title:nameOf(ME), body:'🎙️ Mesajına sesli tepki verdi', tag:'msg', url:'./' });
    } catch(e) { if (!e.cancelled) toast('Gönderilemedi: ' + e.message); } };
  rec.start(); let n = 3; const iv = setInterval(() => { n--; const t = $('#vrxT'); if (t) t.textContent = Math.max(0, n); if (n <= 0) { clearInterval(iv); try { rec.stop(); } catch(e) {} } }, 1000);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-vrx]'); if (!b) return; e.stopPropagation(); musToggle(b.dataset.mus, playableAudio(b.dataset.vrx)); }, true);

/* ---- Mesaj zaman makinesi: geçmişte bir günün sohbetini o güne özel görünümde aç ---- */
function openTimeMachine(dayStr){
  openPage('🕰️ Mesaj Zaman Makinesi', (body, onClean) => {
    let ds = dayStr || null, cache = {};
    const pickRandom = () => { const days = [...new Set(MSGS.filter(m => m.type !== 'system' && m.ts < today0().getTime()).map(m => ymd(new Date(m.ts))))]; return days.length ? days[Math.floor(Math.random() * days.length)] : null; };
    const load = async d => { if (cache[d]) return cache[d]; const t0 = parseD(d).getTime(), t1 = t0 + 864e5; let list = MSGS.filter(m => m.ts >= t0 && m.ts < t1);
      if (!list.length && MSG_REF) { try { const s = await MSG_REF.orderByChild('ts').startAt(t0).endAt(t1 - 1).once('value'); const v = s.val() || {}; list = Object.entries(v).map(([k, x]) => normMsg(k, x)).filter(Boolean).sort((a, b) => a.ts - b.ts); } catch(e) {} }
      return cache[d] = list; };
    const draw = async () => {
      if (!ds) ds = pickRandom(); if (!ds) { body.innerHTML = '<p class="mut center" style="padding:40px">Henüz geçmiş bir gün yok.</p>'; return; }
      body.innerHTML = '<p class="mut center">Açılıyor…</p>'; const list = await load(ds), d = parseD(ds), ago = Math.max(1, Math.round((today0() - d) / 864e5));
      const agoT = ago >= 365 ? Math.floor(ago / 365) + ' yıl önce' : ago >= 30 ? Math.floor(ago / 30) + ' ay önce' : ago + ' gün önce';
      const photos = list.filter(m => m.img && !m.once && !m.enc).slice(0, 12);
      body.innerHTML = `<div class="tm-head"><b>${esc(fmtDate(d))}</b><span class="mut">${agoT} bugün · ${list.filter(m => m.type !== 'system').length} mesaj</span>
          <div class="row2" style="margin-top:8px"><button class="btn sec" id="tmP">‹ Önceki gün</button><button class="btn sec" id="tmN">Sonraki gün ›</button></div>
          <div class="row2" style="margin-top:6px"><button class="btn ghost" id="tmR">🎲 Rastgele gün</button><input type="date" id="tmD" value="${ds}" max="${ymd(new Date(now()))}"></div></div>
        ${photos.length ? `<div class="tm-ph">${photos.map(m => `<button data-img="${esc(m.img)}"><img src="${esc(cldThumb(m.img, 200))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        <div class="tm-list">${list.filter(m => m.type !== 'system').map(m => `<div class="tm-m ${m.sender === ME ? 'me' : ''}"><span>${m.text ? esc(m.text) : esc(previewText(m))}</span><small>${fmtTime(m.ts)}</small></div>`).join('') || '<p class="mut center">O gün mesaj yok</p>'}</div>`;
      const go = n => { const x = parseD(ds); x.setDate(x.getDate() + n); if (x > today0()) return; ds = ymd(x); draw(); };
      $('#tmP', body).onclick = () => go(-1); $('#tmN', body).onclick = () => go(1); $('#tmR', body).onclick = () => { ds = pickRandom(); draw(); }; $('#tmD', body).onchange = e => { if (e.target.value) { ds = e.target.value; draw(); } };
      body.onclick = e => { const im = e.target.closest('[data-img]'); if (im) showImg(im.dataset.img); };
    };
    draw();
  }, { back:openChatInfo });
}

/* ---- Rastgele iltifat: havuz + gelen kutusu (zamanlanmış gönderimi sunucu yapar) ---- */
const COMPLIMENTS = ['Gülüşün bütün günümü güzelleştiriyor 💛', 'Seninle konuşmak en sevdiğim şey', 'Bugün de çok güzelsin, biliyorsun değil mi?', 'Varlığın bana iyi geliyor', 'Seni düşününce içim ısınıyor ☀️', 'Kalbimin en güzel yerindesin', 'Seninle her şey daha kolay', 'Gözlerin aklımdan çıkmıyor', 'Sesini duymak bile yetiyor', 'Seninle gurur duyuyorum', 'En sevdiğim bildirim sensin 💌', 'Bugün de seni seçiyorum'];
function openCompliments(){
  openPage('💌 Rastgele İltifat', (body, onClean) => {
    const ref = R('compliments'); let d = {};
    const draw = () => { const cfg = (d.cfg || {})[ME] || {}, inbox = Object.entries((d.inbox || {})[ME] || {}).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0)), mine = Object.entries((d.pool || {})[ME] || {});
      body.innerHTML = `<div class="card"><b>${esc(nameOf(PARTNER))}'a gün içinde rastgele iltifat gitsin</b><p class="mut small" style="margin:6px 0 10px">Sunucu, sessiz saatler (23:00–09:00) dışında rastgele saatlerde senin yazdığın iltifatlardan birini bildirim olarak gönderir.</p>
          <div class="seg" id="cpN">${[0, 1, 2, 3].map(n => `<button data-n="${n}" class="${(cfg.perDay || 0) === n ? 'on' : ''}">${n ? 'Günde ' + n : 'Kapalı'}</button>`).join('')}</div></div>
        <div class="section-title" style="padding:12px 2px 6px">Senin iltifatların</div>
        <div class="row2"><input id="cpIn" maxlength="140" placeholder="Yeni iltifat yaz…"><button class="btn pink" id="cpAdd">Ekle</button></div>
        ${mine.map(([id, x]) => `<div class="cs-it"><span>${esc(x.t)}</span><button class="btn ghost sm" data-del="${esc(id)}">Sil</button></div>`).join('') || '<p class="mut small">Kendi iltifatların yoksa hazır olanlardan biri gider.</p>'}
        <div class="section-title" style="padding:14px 2px 6px">Sana gelenler</div>
        ${inbox.map(([, x]) => `<div class="cp-in"><p>${esc(x.t)}</p><small class="mut">${fmtDate(new Date(x.ts))} ${fmtTime(x.ts)}</small></div>`).join('') || '<p class="mut small">Henüz gelen yok</p>'}`;
      const add = () => { const v = $('#cpIn', body).value.trim(); if (!v) return; ref.child(`pool/${ME}`).push({ t:v.slice(0, 140), ts:TS }); };
      $('#cpAdd', body).onclick = add; $('#cpIn', body).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
    };
    body.onclick = e => { const n = e.target.closest('[data-n]'); if (n) ref.child(`cfg/${ME}`).set({ perDay:+n.dataset.n, to:PARTNER, ts:TS }); const dl = e.target.closest('[data-del]'); if (dl) ref.child(`pool/${ME}/${dl.dataset.del}`).remove(); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
  });
}

/* =========================================================
   3. TESLİMAT — ortak eklemeler (mevcut hiçbir şeyi kaldırmaz)
   ========================================================= */
// Tıklama anında çağrılan "emin misin" (ilk dokunuş kurar, ikinci dokunuş yapar)
function armOnce(btn, fn, label = 'Emin misin? Tekrar dokun'){ if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; fn(); return; }
  btn.dataset.orig = btn.textContent; btn.dataset.armed = '1'; btn.textContent = label; setTimeout(() => { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; } }, 3000); }
// Sayaçtan güvenli düşme (ilk çağrıda yerel önbellek boşsa da doğru çalışır)
async function spendAt(path, n){ const r = await R(path).transaction(v => v === null ? null : (+v || 0) >= n ? (+v || 0) - n : undefined); return !!(r.committed && r.snapshot.val() !== null); }
async function takeOnce(path){ let had = null; const r = await R(path).transaction(v => { had = v; return null; }); return r.committed ? had : null; }
// ---- Gizlilik tercihleri (privacy/{ME}): yazıyor göstergesi, son görülme (karşılıklı) ----
const PRIV = () => (S.privacy || {})[ME] || {};
const _setTyping3 = setTyping;
setTyping = function(on){ if (on && PRIV().noTyping) return; return _setTyping3(on); };
const _fmtSeen3 = fmtSeen;
fmtSeen = function(ts){ const P = S.privacy || {}; if ((P[ME] || {}).hideSeen || (P[PARTNER] || {}).hideSeen) return ''; return _fmtSeen3(ts); };
// ---- Sessiz saatler: karşı tarafın sessiz saatlerinde arama/SOS dışındaki bildirimler gitmez ----
function inQuiet(q){ if (!q || !q.on || !q.from || !q.to) return false; const d = new Date(now()), m = d.getHours() * 60 + d.getMinutes(); const f = +q.from.slice(0, 2) * 60 + +q.from.slice(3, 5), t = +q.to.slice(0, 2) * 60 + +q.to.slice(3, 5); return f <= t ? (m >= f && m < t) : (m >= f || m < t); }
const _pushTo3 = pushTo;
pushTo = async function(user, payload, opt = {}){
  const tag = (payload || {}).tag;
  if (user === PARTNER && inQuiet(pushPrefs(user).quiet) && !['call', 'sos'].includes(tag)) return null;
  return _pushTo3(user, Object.assign({}, payload || {}, { ts:Date.now() }), opt);
};
// ---- Hata kaydı: son 30 hata bu cihazda, en fazla 10/oturum veritabanına (errlog/{ME}) ----
const ERRS = (() => { try { return JSON.parse(localStorage.getItem('dh_errlog') || '[]'); } catch(e) { return []; } })(); let ERR_N = 0;
function logErr(msg, src){ try { msg = String(msg || '').slice(0, 300); if (!msg || /ResizeObserver|Script error/.test(msg)) return; const e = { t:Date.now(), m:msg, s:String(src || '').slice(0, 120), v:APP_VERSION };
  ERRS.push(e); while (ERRS.length > 30) ERRS.shift(); localStorage.setItem('dh_errlog', JSON.stringify(ERRS));
  if (ME && ERR_N++ < 10) R('errlog/' + ME).push(Object.assign({ ua:navigator.userAgent.slice(0, 120) }, e)).catch(() => {}); } catch(x) {} }
addEventListener('error', e => logErr(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
addEventListener('unhandledrejection', e => logErr(e.reason && (e.reason.message || e.reason), 'promise'));
function openErrLog(){
  openSheet(`<h3>🪲 Hata kaydı</h3><p class="mut small">Bir şey ters giderse burası bana (ya da sana) neyin bozulduğunu söyler. Kişisel mesaj içermez.</p>
    <div class="err-l">${ERRS.slice().reverse().map(e => `<div class="cs-it" style="display:block"><small class="mut">${new Date(e.t).toLocaleString('tr-TR')} · ${esc(e.v)} · ${esc(e.s)}</small><div class="small">${esc(e.m)}</div></div>`).join('') || '<p class="center">✅ Kayıtlı hata yok</p>'}</div>
    <div class="row2"><button class="btn sec" id="elCp">📋 Kopyala</button><button class="btn sec" id="elClr">🧹 Temizle</button></div>`, b => {
    $('#elCp', b).onclick = () => { navigator.clipboard.writeText(ERRS.map(e => `${new Date(e.t).toISOString()} [${e.v}] ${e.s} ${e.m}`).join('\n')).then(() => toast('Kopyalandı')).catch(() => toast('Kopyalanamadı')); };
    $('#elClr', b).onclick = () => { ERRS.length = 0; localStorage.removeItem('dh_errlog'); R('errlog/' + ME).remove().catch(() => {}); closeSheet(); toast('Temizlendi'); };
  });
}
// ---- Gizlilik & sessiz saatler & cihazlardan çıkış sayfası ----
function openPrivacy3(){
  const P = PRIV(), q = pushPrefs(ME).quiet || {};
  openSheet(`<h3>🔕 Gizlilik & sessiz saatler</h3><div class="stack">
    <label class="sw-row"><span>Yazıyor… göstergesini gizle</span><input type="checkbox" id="pvT" ${P.noTyping ? 'checked' : ''}></label>
    <label class="sw-row"><span>Son görülmeyi gizle <small class="mut">(karşılıklı: sen de onunkini göremezsin)</small></span><input type="checkbox" id="pvS" ${P.hideSeen ? 'checked' : ''}></label>
    <hr><label class="sw-row"><span>Sessiz saatler <small class="mut">(arama ve SOS yine gelir)</small></span><input type="checkbox" id="qOn" ${q.on ? 'checked' : ''}></label>
    <div class="row2"><input type="time" id="qF" value="${esc(q.from || '23:30')}"><input type="time" id="qT" value="${esc(q.to || '08:00')}"></div>
    <hr><button class="btn danger full" id="pvOut">🚪 Tüm cihazlarımdan çıkış yap</button><p class="mut small">Kaybolan ya da başkasında kalan bir telefon varsa: bütün cihazlarındaki oturum kapanır, sonra yeniden giriş yaparsın.</p></div>`, b => {
    const save = () => { if (!$('#pvT', b)) return; R('privacy/' + ME).set({ noTyping:$('#pvT', b).checked || null, hideSeen:$('#pvS', b).checked || null }); R(`pushPrefs/${ME}/quiet`).set({ on:$('#qOn', b).checked || null, from:$('#qF', b).value || '23:30', to:$('#qT', b).value || '08:00' }); toast('Kaydedildi'); };
    b.onchange = save;
    armConfirm($('#pvOut', b), async () => { await R('forceOut/' + ME).set(TS); toast('Tüm cihazlardan çıkılıyor…'); }, 'Emin misin? Tekrar dokun');
  });
}
// ---- Yedekten geri yükle (eksik olanları ekler/aynı anahtarları günceller, hiçbir şeyi silmez) ----
function openRestore3(){
  openSheet(`<h3>♻️ Yedekten geri yükle</h3><p class="small">"🗄️ Her Şeyin Yedeği" ile indirdiğin .json dosyasını seç. Yedekteki veriler <b>mevcutların üstüne eklenir</b>; şu anki hiçbir şey silinmez.</p>
    <label class="btn full">📂 Yedek dosyası seç<input type="file" id="rsF" accept="application/json,.json" hidden></label><div id="rsP"></div>`, b => {
    $('#rsF', b).onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch(err) { return toast('Dosya okunamadı'); }
      if (!j || typeof j !== 'object') return toast('Geçersiz yedek');
      const OWN = ['presence', 'reads', 'delivered', 'typing', 'focus', 'sleep', 'mood', 'notes', 'live', 'locations', 'gifts', 'stars', 'devices', 'pushPrefs', 'privacy', 'forceOut', 'push'];
      const keys = Object.keys(j).filter(k => !/^[.$#\[\]\/]/.test(k) && !['call', 'callsig', 'typing', 'presence', 'push', 'forceOut', 'config'].includes(k));
      $('#rsP', b).innerHTML = `<p class="small">${keys.length} bölüm bulundu: ${keys.slice(0, 30).map(esc).join(', ')}${keys.length > 30 ? '…' : ''}</p><button class="btn pink full" id="rsGo">♻️ Geri yükle</button>`;
      armConfirm($('#rsGo', b), async () => { let ok = 0, bad = 0; toast('Geri yükleniyor…', 20000);
        for (const k of keys) { const v = j[k]; try {
            if (OWN.includes(k) && v && typeof v === 'object') { if (v[ME] !== undefined) { await R(`${k}/${ME}`).update(typeof v[ME] === 'object' ? v[ME] : { _v:v[ME] }).catch(() => R(`${k}/${ME}`).set(v[ME])); ok++; } continue; }
            if (v && typeof v === 'object') await R(k).update(v); else await R(k).set(v); ok++; } catch(err) { bad++; } }
        toast(`♻️ ${ok} bölüm geri yüklendi${bad ? ', ' + bad + ' atlandı' : ''}`, 4000); closeSheet(); }, 'Emin misin? Tekrar dokun');
    };
  });
}
// ---- İlk kullanım rehberi ----
const GUIDE3 = [['🌸', 'Lilyum\'a hoş geldin', 'Burası sadece ikinizin. Mesajlar, hikâyeler, oyunlar ve ortak hayatınız tek yerde.'], ['💬', 'Sohbet', 'Mesaja basılı tut: tepki, yanıt, sabitle, sesli tepki. Sola kaydır: saatler. Kamera ile hızlı fotoğraf, + ile her şey.'],
  ['🎮', 'Oyunlar sekmesi', 'Alt çubuktaki oyun simgesi: 60+ oyun, Birlikte+, Hayatımız, Fotoğraf ve Müzik bölümleri.'], ['🌻', 'Hayatımız', 'Ortak bahçe, evcil dost, Evimiz, sınav günleri, gece mektupları, kutlamalar ve seviyeniz.'],
  ['🔐', 'Güvenlik', 'Ayarlar (☰) → Uygulama kilidi, uçtan uca şifreleme, Gizli Kasa, gizlilik ve sessiz saatler.'], ['✏️', 'Her şeyi siz düzenleyin', 'Ayarlar → İçerikleri düzenle: sorular, kelimeler, görevler… Ayarlar → Hata kaydı: bir şey bozulursa.']];
function openGuide3(){ let i = 0;
  const draw = b => { const g = GUIDE3[i]; b.innerHTML = `<div class="center" style="padding:8px 4px"><div style="font-size:56px">${g[0]}</div><h3>${esc(g[1])}</h3><p>${esc(g[2])}</p><div class="gd-dots">${GUIDE3.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="row2"><button class="btn sec" id="gdP" ${i ? '' : 'disabled'}>Geri</button><button class="btn pink" id="gdN">${i === GUIDE3.length - 1 ? 'Başla 💖' : 'İleri'}</button></div></div>`;
    $('#gdP', b).onclick = () => { i--; draw(b); }; $('#gdN', b).onclick = () => { if (i === GUIDE3.length - 1) { lsSet('dh_guide3', '1'); closeSheet(); } else { i++; draw(b); } }; };
  openSheet('<div id="gd3"></div>', b => draw($('#gd3', b))); }
// ---- Ayarlar menüsüne yeni satırlar (eskiler yerinde) ----
const _openSettings3 = openSettings;
openSettings = function(){ _openSettings3();
  const lo = $('#sheet [data-s="logout"]'); if (!lo) return;
  lo.insertAdjacentHTML('beforebegin', `<button class="sheet-item" data-s3="privacy">🔕 Gizlilik & sessiz saatler <small>${(pushPrefs(ME).quiet || {}).on ? 'Sessiz saat açık' : ''}</small></button>
    <button class="sheet-item" data-s3="restore">♻️ Yedekten geri yükle</button><button class="sheet-item" data-s3="errlog">🪲 Hata kaydı <small>${ERRS.length || ''}</small></button><button class="sheet-item" data-s3="guide">📖 Kullanım rehberi</button>`);
};
document.addEventListener('click', e => { const x = e.target.closest('[data-s3]'); if (!x) return; e.stopPropagation(); const fn = ({ privacy:openPrivacy3, restore:openRestore3, errlog:openErrLog, guide:openGuide3, quota:openQuota3 })[x.dataset.s3]; if (fn) fn(); }, true);
// ---- Mesaj menüsü: "Benden sil" (sadece bu hesapta gizler) ve "Paylaş" ----
const HIDDEN3 = new Set();
const _openMsgActions3 = openMsgActions;
openMsgActions = function(key){ _openMsgActions3(key); const m = MSG_MAP.get(key); const sh = $('#sheet'); if (!m || !sh) return; const anchor = sh.querySelector('[data-a="del"]') || sh.querySelector('[data-a="vrx"]'); if (!anchor) return;
  const canShare = navigator.share && !m.once && !m.ghost && (m.text || m.img || m.videoUrl);
  anchor.insertAdjacentHTML(anchor.dataset.a === 'del' ? 'beforebegin' : 'afterend', `${canShare ? '<button class="sheet-item" data-a3="share">📤 Dışarı paylaş</button>' : ''}<button class="sheet-item" data-a3="hide">🙈 Benden sil <small>(sadece sende gizlenir)</small></button>`);
  sh.querySelectorAll('[data-a3]').forEach(bt => bt.onclick = ev => { ev.stopPropagation();
    if (bt.dataset.a3 === 'share') { closeSheet(); navigator.share(m.img || m.videoUrl ? { url:m.img || m.videoUrl, text:m.text || '' } : { text:m.text }).catch(() => {}); return; }
    armOnce(bt, () => { R(`hidden/${ME}/${key}`).set(TS); closeSheet(); toast('🙈 Senden silindi'); }, 'Sadece senden silinsin mi? Tekrar dokun'); }); };
function applyHidden3(){ if (!HIDDEN3.size) return; HIDDEN3.forEach(k => { const el = document.querySelector(`#msgList [data-key="${CSS.escape(k)}"]`); if (el) el.style.display = 'none'; }); }
new MutationObserver(() => applyHidden3()).observe(document.getElementById('msgList') || document.body, { childList:true, subtree:false });
// ---- Fotoğraf görüntüleyicide iki parmakla yakınlaştırma + çift dokunuşla 2.5× ----
(() => { const img = $('#lightbox img'); if (!img) return; let sc = 1, tx = 0, ty = 0, st = null, lastTap = 0;
  const ap = () => { img.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`; img.style.transition = st ? 'none' : 'transform .2s'; };
  const reset = () => { sc = 1; tx = ty = 0; st = null; ap(); };
  const _show = showImg; showImg = function(u){ reset(); return _show(u); };
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  img.addEventListener('touchstart', e => { if (e.touches.length === 2) st = { d:dist(e.touches), sc, tx, ty }; else if (e.touches.length === 1) { const n = Date.now(); if (n - lastTap < 280) { sc = sc > 1 ? 1 : 2.5; tx = ty = 0; st = null; ap(); lastTap = 0; e.preventDefault(); return; } lastTap = n; if (sc > 1) st = { x:e.touches[0].clientX, y:e.touches[0].clientY, tx, ty, pan:1 }; } }, { passive:false });
  img.addEventListener('touchmove', e => { if (!st) return; if (e.touches.length === 2 && st.d) { sc = Math.max(1, Math.min(5, st.sc * dist(e.touches) / st.d)); ap(); e.preventDefault(); } else if (st.pan && e.touches.length === 1) { tx = st.tx + e.touches[0].clientX - st.x; ty = st.ty + e.touches[0].clientY - st.y; ap(); e.preventDefault(); } }, { passive:false });
  img.addEventListener('touchend', e => { if (!e.touches.length) { st = null; if (sc <= 1.02) reset(); } });
})();
// ---- Bildirimden doğru ekrana: yeni etiketler ----
window.GO_EXTRA = { sinav:() => runMod('c-sinav'), bahce:() => runMod('c-bahce'), pet:() => runMod('c-pet'), yasam:() => runMod('c-yasam'), gece:() => runMod('c-gece'), kutlama:() => runMod('c-kutlama'), kesif:() => runMod('c-pasaport'),
  gift:() => runMod('c-hediye'), games:() => { goHub(); if (typeof setHubTab === 'function') setHubTab('games'); }, game:() => { goHub(); if (typeof setHubTab === 'function') setHubTab('games'); }, plant:() => openPlantPage() };
// ---- Ana sayfa: sabitlenmiş geri sayım kartı ----
function renderCdCard3(){ let el = $('#cdCard'); const sp = $('#specialCard'); if (!el && sp) { sp.insertAdjacentHTML('beforebegin', '<div class="card home-cd" id="cdCard" hidden></div>'); el = $('#cdCard'); el.onclick = () => runMod('c-geri'); } if (!el) return;
  const p = Object.values(S.geri || {}).find(x => x.pin && x.at > now()); if (!p) { el.hidden = true; return; }
  const g = Math.floor((p.at - now()) / 864e5), h = Math.floor((p.at - now()) % 864e5 / 36e5);
  el.hidden = false; el.innerHTML = `<span>${esc(p.e || '⏳')} <b>${esc(p.t)}</b><small class="mut" style="display:block">${new Date(p.at).toLocaleDateString('tr-TR', { day:'numeric', month:'long' })}</small></span><span><b class="n">${g}</b> gün <b class="n">${h}</b> sa</span>`; }
setInterval(() => { if (S.geri) renderCdCard3(); }, 60000);
// ---- Konum gizliliği: süresi dolan canlı konumu veritabanından da sil; eski hassas konum kaydını yuvarla ----
setInterval(() => { try { const lv = (S.live || {})[ME]; if (lv && lv.until && lv.until < now()) R('live/' + ME).remove(); const l = (S.locs || {})[ME];
  if (l && typeof l.lat === 'number' && (Math.round(l.lat * 1e3) / 1e3 !== l.lat || Math.round(l.lng * 1e3) / 1e3 !== l.lng)) R('locations/' + ME).update({ lat:Math.round(l.lat * 1e3) / 1e3, lng:Math.round(l.lng * 1e3) / 1e3 }); } catch(e) {} }, 60000);
// ---- Uygulama simgesinde okunmamış sayısı ----
let BADGE3 = -1;
function updateBadge3(){ try { if (!('setAppBadge' in navigator)) return; const n = typeof unreadCount === 'function' ? unreadCount() : 0; if (n === BADGE3) return; BADGE3 = n; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch(e) {} }
setInterval(updateBadge3, 5000); document.addEventListener('visibilitychange', updateBadge3);
// ---- Paylaşılan dinleyiciler ----
const _listenShared3 = listenShared;
listenShared = function(){ _listenShared3();
  R('privacy').on('value', s => { S.privacy = s.val() || {}; try { renderChatHeader(); renderChatRow(); } catch(e) {} });
  R('geri').on('value', s => { S.geri = s.val() || {}; renderCdCard3(); });
  R('hidden/' + ME).on('value', s => { HIDDEN3.clear(); Object.keys(s.val() || {}).forEach(k => HIDDEN3.add(k)); applyHidden3(); });
  const loginAt = Date.now();
  R('forceOut/' + ME).on('value', s => { const t = s.val(); if (t && t > (+lsGet('dh_loginAt', '0') || loginAt - 1) && t < Date.now() + 6e4 && +lsGet('dh_forceSeen', '0') < t) { lsSet('dh_forceSeen', String(t)); toast('🚪 Tüm cihazlardan çıkış yapıldı'); setTimeout(() => { const b = $('#logoutBtn'); if (b) b.click(); else auth.signOut(); }, 800); } });
  if (!lsGet('dh_loginAt', '')) lsSet('dh_loginAt', String(Date.now()));
  setTimeout(() => { runMod('c-kutlama', 'check'); if (!lsGet('dh_guide3', '')) openGuide3(); }, 4000);
};
// ---- Depolama kullanımı (Cloudinary): yüklenen her dosyanın boyutu sayılır; ücretsiz kotaya yaklaşınca uyarır (ücretsiz plan ücret kesmez, sadece durur) ----
const CLD_SOFT = 18 * 1073741824; // ~18 GB: ücretsiz ~25 kredinin güvenli payı
const _cloudUpload3 = cloudUpload;
cloudUpload = async function(file, rtype, opt){ const url = await _cloudUpload3(file, rtype, opt);
  try { const ym = ymd(new Date(now())).slice(0, 7), sz = +(file && file.size) || 0;
    R('quota/total').transaction(v => (+v || 0) + sz).then(r => { const t = +r.snapshot.val() || 0; if (t > CLD_SOFT && !sessionStorage.getItem('qw')) { sessionStorage.setItem('qw', '1'); toast('📦 Fotoğraf/video alanı dolmaya yaklaştı — Ayarlar → Depolama', 5000); } });
    R('quota/m/' + ym).transaction(v => ({ b:((v || {}).b || 0) + sz, n:((v || {}).n || 0) + 1 })); } catch(e) {}
  return url; };
function openQuota3(){ Promise.all([R('quota/total').once('value'), R('quota/m').limitToLast(6).once('value')]).then(([t, m]) => { const T = +t.val() || 0, M = m.val() || {}, gb = b => (b / 1073741824).toFixed(2) + ' GB';
  openSheet(`<h3>📦 Depolama</h3><p class="small">Bu uygulamadan yüklenen toplam: <b>${gb(T)}</b> <small class="mut">(sayım bu sürümden itibaren)</small></p><div class="sn-bar"><i style="width:${Math.min(100, T / CLD_SOFT * 100)}%"></i></div>
    ${Object.entries(M).reverse().map(([k, v]) => `<div class="uy-row"><span>${esc(k)}</span><span>${v.n || 0} dosya · ${gb(v.b || 0)}</span></div>`).join('')}
    <p class="mut small">Cloudinary ve Firebase ücretsiz planda; kota dolarsa ücret kesilmez, yalnızca yeni yükleme durur. Yer açmak için eski tek seferlik/kaybolan medya zaten otomatik silinir.</p>`); }); }
document.addEventListener('click', e => { const x = e.target.closest('[data-s3="quota"]'); if (!x) return; e.stopPropagation(); openQuota3(); }, true);
const _openSettings4 = openSettings;
openSettings = function(){ _openSettings4(); const g = $('#sheet [data-s3="guide"]'); if (g) g.insertAdjacentHTML('beforebegin', '<button class="sheet-item" data-s3="quota">📦 Depolama kullanımı</button>'); };
// ---- Arama sırasında uygulamayı kullanma: arama ekranını küçült (sohbete/oyunlara dön), dokununca geri büyüt ----
(() => { const cs = $('#callScreen'); if (!cs) return;
  cs.insertAdjacentHTML('afterbegin', '<button class="call-min-btn" id="callMinBtn" aria-label="Küçült">⌄</button>');
  $('#callMinBtn').onclick = e => { e.stopPropagation(); cs.classList.add('mini'); toast('📞 Arama sürüyor — geri dönmek için üstteki balona dokun'); };
  cs.addEventListener('click', e => { if (cs.classList.contains('mini') && !e.target.closest('#callActions button')) { cs.classList.remove('mini'); } });
})();
// ---- Oyunlar sekmesi: arama kutusu ve dokununca katlanan bölüm başlıkları (tercih bu cihazda saklanır) ----
(() => { const sc = $('.hub-scroll'), first = $('#secTogether'); if (!sc || !first) return;
  first.insertAdjacentHTML('beforebegin', '<label id="gSearch" style="display:none">🔍<input type="search" placeholder="Oyun / özellik ara" autocomplete="off"></label>');
  let closed = {}; try { closed = JSON.parse(localStorage.getItem('dh_gcoll') || '{}'); } catch(e) {}
  const GRIDS = ['togetherGrid', 'gamesGrid', 'togGrid2', 'modGrid', 'arcGrid', 'phoGrid', 'musGrid', 'lifeGrid'];
  const pairs = () => GRIDS.map(g => { const gr = document.getElementById(g); const t = gr && gr.previousElementSibling; return gr && t && t.classList.contains('section-title') ? [t, gr] : null; }).filter(Boolean);
  const apply = () => pairs().forEach(([t, g]) => { t.classList.add('coll-t'); const c = !!closed[g.id]; t.classList.toggle('closed', c); g.classList.toggle('coll-hid', c); });
  const mark = () => { ['gSearch', 'secTog2', 'togGrid2', 'secNew', 'modGrid', 'secArc', 'arcGrid', 'secPho', 'phoGrid', 'secMus', 'musGrid', 'secLife', 'lifeGrid'].forEach(i => { const el = document.getElementById(i); if (el) el.classList.add('g-sec'); }); };
  mark(); setTimeout(() => { mark(); apply(); }, 0); setTimeout(() => { mark(); apply(); }, 2000);
  sc.addEventListener('click', e => { const t = e.target.closest('.section-title.coll-t'); if (!t || $('#hub').dataset.tab !== 'games') return; const g = t.nextElementSibling; if (!g) return;
    closed[g.id] = !closed[g.id]; try { localStorage.setItem('dh_gcoll', JSON.stringify(closed)); } catch(err) {} apply(); });
  const inp = $('#gSearch input'); const norm = x => (x || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '');
  inp.addEventListener('input', () => { const q = norm(inp.value.trim());
    pairs().forEach(([t, g]) => { let any = false; [...g.children].forEach(c => { const hit = !q || norm(c.textContent).includes(q); c.classList.toggle('g-hid', !hit); any = any || hit; });
      if (q) { g.classList.toggle('coll-hid', !any); t.classList.toggle('g-hid', !any); } else { t.classList.remove('g-hid'); } });
    if (!q) apply(); });
})();
// ---- Gereksiz yeniden çizimleri azalt: aynı karede gelen çok sayıda güncelleme tek çizime iner ----
(() => { const coal = fn => { let q = false; return function(){ if (q) return; q = true; requestAnimationFrame(() => { q = false; try { fn(); } catch(e) { logErr(e.message, fn.name); } }); }; };
  renderTogetherGrid = coal(renderTogetherGrid); renderDist = coal(renderDist); renderNotes = coal(renderNotes); })();

/* =========================================================
   3.3 — Sohbet düzenlemeleri (kullanıcı istekleri)
   ========================================================= */
// ---- Yazarken soldaki büyüteç: yazdığın mesajı nasıl göndereceğini seç (efekt, hayalet, yapboz, bulanık, süreli, zamanla) ----
function openBubbleMenu(){
  const inp = $('#msgInput'), t = inp.value.trim(); if (!t) return;
  const done = () => { inp.value = ''; try { syncComposer(); saveDraft(); setTyping(false); } catch(e) {} closeSheet(); };
  const need = () => { if (e2eOn() && !e2eReady()) { openE2ESheet(); return true; } return false; };
  openSheet(`<h3>💬 Bu mesajı nasıl gönderelim?</h3><p class="mut small center" style="margin-bottom:8px">“${esc(t.slice(0, 70))}${t.length > 70 ? '…' : ''}”</p>
    <button class="sheet-item" data-bm="fx">✨ Efektle gönder <small>kalpler, konfeti…</small></button>
    <button class="sheet-item" data-bm="ghost">👻 Hayalet <small>açınca birkaç saniye görünür</small></button>
    <div class="seg" id="bmG" style="margin:-4px 0 8px"><button data-s="5">5 sn</button><button data-s="10" class="on">10 sn</button><button data-s="30">30 sn</button></div>
    <button class="sheet-item" data-bm="puzzle">🧩 Yapboz <small>dokundukça açılır</small></button>
    <button class="sheet-item" data-bm="blur">👁️‍🗨️ Bulanık kart <small>dokununca netleşir</small></button>
    <div class="sheet-item" style="display:block">⏳ Süreli mesaj <small>süre dolunca ikiniz için de silinir</small><div class="seg" style="margin-top:8px"><button data-van="3600000">1 saat</button><button data-van="86400000">24 saat</button><button data-van="604800000">7 gün</button></div></div>
    <button class="sheet-item" data-bm="schedule">⏰ Zamanla <small>ileri bir saatte gönderilir</small></button>
    <button class="sheet-item" data-bm="search">🔍 Sohbette bu kelimeyi ara</button>`, b => {
    let secs = 10;
    $('#bmG', b).onclick = e => { const x = e.target.closest('[data-s]'); if (!x) return; secs = +x.dataset.s; $$('#bmG button', b).forEach(y => y.classList.toggle('on', y === x)); };
    const bmClick = e => {
      const v = e.target.closest('[data-van]'); if (v) { if (need()) return; sendMsg({ type:'text', text:t, expireAt:now() + +v.dataset.van }); toast('⏳ Süreli mesaj gönderildi'); done(); return; }
      const x = e.target.closest('[data-bm]'); if (!x) return; const k = x.dataset.bm;
      if (k === 'fx') { closeSheet(); openFxSheet(); return; }
      if (k === 'search') { closeSheet(); openSearch(); setTimeout(() => { const si = document.querySelector('#sheet input[type=search], #sheet input'); if (si) { si.value = t; si.dispatchEvent(new Event('input', { bubbles:true })); } }, 150); return; }
      if (k === 'schedule') { closeSheet(); openScheduleSheet(); setTimeout(() => { const sc = $('#scT'); if (sc) sc.value = t; inp.value = ''; try { syncComposer(); saveDraft(); } catch(err) {} }, 120); return; }
      if (need()) return;
      const f = { type:k, text:t }; f[k] = true; if (k === 'ghost') f.ghostSecs = secs; sendMsg(f); done();
    };
    b.onclick = e => { if (e.target.closest('#bmG')) return; bmClick(e); };
  });
}
// "+" menüsü sadeleşti: mesaj biçimleri (hayalet, yapboz, bulanık, zamanla) yazarken büyüteçte; not/müzik notu ana sayfadaki notlarda
(() => { const st = document.createElement('style'); st.textContent = '#drawer [data-tool="ghost"],#drawer [data-tool="puzzle"],#drawer [data-tool="blur"],#drawer [data-tool="schedule"],#drawer [data-tool="music"]{display:none!important}'; document.head.appendChild(st); })();

// ---- Sohbete girince en alttan başla (fotoğraflar sonradan yüklense de); yukarıdayken yeni mesaj gelirse çekme, ↓ düğmesi göster ----
let STICK_UNTIL = 0, NEW_BELOW = 0;
const msgList3 = $('#msgList');
const distB = () => msgList3.scrollHeight - msgList3.scrollTop - msgList3.clientHeight;
const toBottom3 = smooth => { msgList3.scrollTo({ top:msgList3.scrollHeight, behavior:smooth ? 'smooth' : 'auto' }); NEW_BELOW = 0; updDown(); };
$('#chat').insertAdjacentHTML('beforeend', '<button id="downBtn" class="down-btn hidden" aria-label="En alta in">↓<i></i></button>');
const downBtn = $('#downBtn');
function updDown(){ const far = distB() > 220; downBtn.classList.toggle('hidden', !far); const i = downBtn.querySelector('i'); i.textContent = NEW_BELOW ? (NEW_BELOW > 9 ? '9+' : NEW_BELOW) : ''; i.style.display = NEW_BELOW ? '' : 'none'; if (!far) NEW_BELOW = 0; }
downBtn.onclick = () => toBottom3(true);
msgList3.addEventListener('scroll', () => updDown(), { passive:true });
msgList3.addEventListener('load', () => { if (now() < STICK_UNTIL) msgList3.scrollTop = msgList3.scrollHeight; }, true);
const _renderChat33 = renderChat;
renderChat = function(toBottom){ _renderChat33(toBottom); if (toBottom) { STICK_UNTIL = now() + 2500; requestAnimationFrame(() => { msgList3.scrollTop = msgList3.scrollHeight; requestAnimationFrame(() => msgList3.scrollTop = msgList3.scrollHeight); }); } updDown(); };
msgList3.addEventListener('touchstart', () => { STICK_UNTIL = 0; }, { passive:true }); msgList3.addEventListener('wheel', () => { STICK_UNTIL = 0; }, { passive:true });
const _appendMsg33 = appendMsg;
appendMsg = function(m){ const near = distB() < 220; _appendMsg33(m);
  if (m.sender === ME || near) { msgList3.scrollTop = msgList3.scrollHeight; } else if (m.type !== 'system') { NEW_BELOW++; }
  updDown(); };

// ---- Galeriden seçilen video ve çoklu fotoğraf: önce önizleme, sonra gönder ----
$('#fileInput').addEventListener('change', e => {
  const files = [...e.target.files]; if (!files.length || PENDING_ONCE) return;
  if (files.length === 1 && /^image\/(jpeg|png|webp|heic|heif)/.test(files[0].type)) return; // tek fotoğraf zaten düzenleyici/önizleme ile açılıyor
  e.stopImmediatePropagation(); e.target.value = '';
  const urls = files.slice(0, 30).map(f => ({ f, u:URL.createObjectURL(f) })); let keep = urls.map(() => true);
  const free = () => urls.forEach(x => URL.revokeObjectURL(x.u));
  openSheet(`<h3>Gönderilecekler (${urls.length})</h3><div class="pv-grid">${urls.map((x, i) => `<div class="pv-it" data-i="${i}">${/^video\//.test(x.f.type) ? `<video src="${x.u}" muted playsinline preload="metadata" controls></video>` : `<img src="${x.u}" alt="">`}<button class="pv-x" data-x="${i}">✕</button></div>`).join('')}</div>
    <div class="row2" style="margin-top:10px"><button class="btn sec" id="pvNo">Vazgeç</button><button class="btn pink" id="pvGo">Gönder</button></div>`, b => {
    b.onclick = async ev => { const x = ev.target.closest('[data-x]'); if (x) { keep[+x.dataset.x] = !keep[+x.dataset.x]; x.closest('.pv-it').classList.toggle('off', !keep[+x.dataset.x]); $('#pvGo', b).textContent = `Gönder (${keep.filter(Boolean).length})`; return; }
      if (ev.target.id === 'pvNo') { closeSheet(); free(); return; }
      if (ev.target.id === 'pvGo') { const list = urls.filter((_, i) => keep[i]).map(y => y.f); closeSheet(); if (list.length > 1) toast(`⬆️ ${list.length} dosya gönderiliyor…`, 3000);
        for (const f of list) { if (/^video\//.test(f.type)) await sendVideoFile(f); else if (f.type === 'image/gif') { try { await sendMsg({ type:'gif', gifUrl:await cloudUpload(f, 'image'), text:'' }); } catch(err) { if (!err.cancelled) toast('GIF yüklenemedi'); } } else if (/^image\//.test(f.type)) await sendImageFile(f); }
        setTimeout(free, 60000); } };
    $('#pvGo', b).textContent = `Gönder (${urls.length})`;
  });
}, true);
// Kameradan çekilen video da önizlemeyle gitsin
const _openCamera33 = openCamera;
openCamera = function(cb, opt){ if (opt && opt.onVideo === sendVideoFile) opt = Object.assign({}, opt, { onVideo:f => previewVideo3(f) }); return _openCamera33(cb, opt); };
function previewVideo3(f){ const u = URL.createObjectURL(f);
  openSheet(`<h3>🎬 Video önizleme</h3><video src="${u}" controls playsinline style="width:100%;max-height:60vh;border-radius:14px;background:#000"></video><div class="row2" style="margin-top:10px"><button class="btn sec" id="pvNo">Sil</button><button class="btn pink" id="pvGo">Gönder</button></div>`, b => {
    $('#pvNo', b).onclick = () => { closeSheet(); URL.revokeObjectURL(u); }; $('#pvGo', b).onclick = () => { closeSheet(); sendVideoFile(f); setTimeout(() => URL.revokeObjectURL(u), 60000); }; }); }
// ---- Notlardaki şarkı Instagram gibi not balonunun içinde, tek satır ----
const _renderNotes33 = renderNotes;
renderNotes = function(){ _renderNotes33(); requestAnimationFrame(() => $$('#notesBar .note-item').forEach(it => { const sg = it.querySelector(':scope > .song-tag'), nb = it.querySelector('.note-bubble'); if (!sg || !nb) return;
  if (nb.classList.contains('empty') || nb.classList.contains('ph')) { nb.textContent = ''; nb.classList.remove('empty', 'ph'); } nb.classList.add('has-song'); nb.prepend(sg); })); };
// ---- Ana sayfa sadeleşmesi: Lilyum yazısının altındaki isim/şehir ve ☀️🌙 kaldırıldı; Özetlerimiz en altta ----
(() => { const st = document.createElement('style'); st.textContent = '#hubWho{display:none!important}'; document.head.appendChild(st);
  const rc = $('#recapCard'), sc = $('.hub-scroll'); if (rc && sc) { const fin = () => { const last = [...sc.children].filter(x => !x.classList.contains('g-sec') && !['secTogether', 'togetherGrid', 'secGames', 'gamesGrid'].includes(x.id)).pop(); if (last && last !== rc) last.after(rc); }; setTimeout(fin, 0); setTimeout(fin, 2500); } })();
// ---- "Güneş & Ay Pusulası" yerine: haritada kuş bakışı aramızdaki çizgi ----
let DMAP = null, DMAP_EL = null, DMAP_LAYERS = null, LF_P = null;
let LF_FAIL = 0;
function leaflet3(){ if (!window.L && Date.now() - LF_FAIL < 120000) return Promise.reject(new Error('harita')); return LF_P || (LF_P = new Promise((res, rej) => { if (window.L) return res(window.L); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; l.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; l.crossOrigin = 'anonymous'; document.head.appendChild(l);
  const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; s.crossOrigin = 'anonymous'; s.onload = () => res(window.L); s.onerror = () => { LF_P = null; LF_FAIL = Date.now(); rej(new Error('harita')); }; document.head.appendChild(s); })); }
const _renderDist33 = renderDist;
renderDist = function(){ _renderDist33(); requestAnimationFrame(async () => {
  const el = $('#distCard'); if (!el) return; const h = el.querySelector('.card-h span'); if (h) h.textContent = '🗺️ Aramızdaki Mesafe';
  const sky = el.querySelector('.sky'); if (!sky) return;
  sky.querySelectorAll('.orb-ic').forEach((o, i) => { o.innerHTML = avatar(i ? 'yagmur' : 'arda', 'sm'); }); sky.querySelectorAll('.orb b').forEach((b, i) => b.textContent = nameOf(i ? 'yagmur' : 'arda'));
  const a = locOf('arda'), y = locOf('yagmur'); if (!a || !y || typeof a.lat !== 'number' || typeof y.lat !== 'number') return;
  let L; try { L = await leaflet3(); } catch(e) { return; }
  if (!DMAP_EL) { DMAP_EL = document.createElement('div'); DMAP_EL.className = 'dist-map'; }
  const km = haversine(a, y), kmTxt = km < 1 ? Math.round(km * 1000) + ' m' : (km < 10 ? km.toFixed(1) : Math.round(km)) + ' km';
  const wrap = document.createElement('div'); wrap.className = 'dist-wrap'; wrap.appendChild(DMAP_EL);
  wrap.insertAdjacentHTML('beforeend', `<div class="dist-lbl"><span>${esc(nameOf('arda'))}</span><b>${kmTxt}</b><span>${esc(nameOf('yagmur'))}</span></div>`);
  const cur = el.querySelector('.sky, .dist-wrap'); if (cur) cur.replaceWith(wrap);
  if (!DMAP) { DMAP = L.map(DMAP_EL, { zoomControl:false, attributionControl:true, dragging:false, scrollWheelZoom:false, doubleClickZoom:false, touchZoom:false, boxZoom:false, keyboard:false, tap:false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:12, attribution:'© OpenStreetMap' }).addTo(DMAP); DMAP_LAYERS = L.layerGroup().addTo(DMAP); }
  DMAP_LAYERS.clearLayers();
  const pin = u => L.divIcon({ className:'dm-pin', html:`<div>${avatar(u, 'sm')}</div>`, iconSize:[34, 34], iconAnchor:[17, 17] });
  const A = [a.lat, a.lng], Y = [y.lat, y.lng];
  L.polyline([A, Y], { color:'#ff5fa2', weight:3, dashArray:'7 8', opacity:.95 }).addTo(DMAP_LAYERS);
  L.marker(A, { icon:pin('arda'), interactive:false }).addTo(DMAP_LAYERS); L.marker(Y, { icon:pin('yagmur'), interactive:false }).addTo(DMAP_LAYERS);
  setTimeout(() => { DMAP.invalidateSize(); if (km < 0.3) DMAP.setView(A, 12); else DMAP.fitBounds([A, Y], { padding:[30, 30], maxZoom:12 }); }, 60);
}); };
// ☀️/🌙 kişi emojileri kaldırıldı (isimler yeterli)
['arda', 'yagmur'].forEach(u => { if (USERS[u]) USERS[u].sky = ''; if (USERS_BASE[u]) USERS_BASE[u].sky = ''; });
// ---- Tekrarlanan ayarlar kaldırıldı: profil fotoğrafı sadece Profili düzenle'de; şehir artık konumdan otomatik ----
const _openSettings5 = openSettings;
openSettings = function(){ _openSettings5(); const p = $('#sheet [data-s="profile"]'); if (p) p.remove(); const n = $('#sheet [data-s="names"]'); if (n) n.firstChild && (n.innerHTML = n.innerHTML.replace('İsimler ve şehirler', 'İsimler')); };

// =========================================================
//  3.3 — Alt menü: 2. sekme "Birlikte" (oyun dışı her şey), 4. sekme "Oyunlar" (Lilyumumuz yerine; tüm oyunlar kategorili)
// =========================================================
ICO.together = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 19.5 3.6 14.6a4.1 4.1 0 0 1 5.8-5.8l.6.6.6-.6a4.1 4.1 0 0 1 5.8 5.8z"/><path d="M15 6.5a3.4 3.4 0 0 1 5.4 4l-3.2 3.3"/><path d="M19 3v3M17.5 4.5h3"/></svg>';
const PLAY_CATS = [
  ['tanis', '💞', 'Tanışalım', [['game', 'quiz'], ['game', 'relquiz'], ['game', 'tod'], ['game', 'hangimiz'], ['game', 'bumu'], ['mod', 'g-emojifilm'], ['mod', 'g-aynikelime'], ['mod', 'g-sarkibil']]],
  ['canli', '⚡', 'Canlı 2 Kişilik', [['mod', 'a-yaris', '🏁', 'Araba Yarışı', 'Canlı · aynı pist'], ['mod', 'a-halat', '🪢', 'Halat Çekme', 'Hızlı dokun'], ['mod', 'a-bomba', '💣', 'Bomba Pası', 'Elinde patlamasın'], ['mod', 'a-renkavi', '🎨', 'Renk Avı', 'Anlamına bak'], ['mod', 'a-refleks'], ['mod', 'a-pong'], ['mod', 'a-yilan2'], ['game', 'draw']]],
  ['strateji', '♟️', 'Strateji', [['game', 'chess'], ['game', 'tavla'], ['game', 'c4'], ['game', 'bs'], ['game', 'mangala'], ['game', 'sos'], ['mod', 'g-dama'], ['mod', 'g-reversi'], ['mod', 'g-go'], ['mod', 'g-gomoku'], ['mod', 'g-dokuz'], ['mod', 'g-hex'], ['mod', 'g-kutu'], ['mod', 'g-superxox'], ['mod', 'g-mayin']]],
  ['kart', '🃏', 'Kart & Zar', [['game', 'pisti'], ['mod', 'g-batak'], ['mod', 'g-kizkacirma'], ['mod', 'g-yirmibir'], ['mod', 'g-savas'], ['mod', 'g-renk'], ['mod', 'g-domino'], ['mod', 'g-zarpoker'], ['game', 'tkm'], ['game', 'mem']]],
  ['kelime', '🔤', 'Kelime & Bilgi', [['mod', 'g-bilgi'], ['game', 'kelime'], ['game', 'word'], ['game', 'isim'], ['game', 'hang'], ['mod', 'g-kelimeavi'], ['mod', 'g-anagram'], ['mod', 'g-kelimekutu'], ['mod', 'g-tabu'], ['mod', 'g-baskent'], ['mod', 'g-bayrak'], ['mod', 'g-matdue']]],
  ['bulmaca', '🧩', 'Bulmaca & Gizem', [['mod', 'g-gizem'], ['mod', 'g-gunluk'], ['mod', 'g-capraz'], ['game', 'sudoku'], ['game', 'sayi']]],
  ['arcade', '🕹️', 'Arcade', [['mod', 'a-araba', '🏎️', 'Araba Yarışı', 'Şerit değiştir, kaç'], ['mod', 'a-blok'], ['mod', 'a-tugla'], ['mod', 'a-uzay'], ['mod', 'a-zipla'], ['mod', 'a-kule'], ['mod', 'a-kostebek'], ['mod', 'a-simon'], ['game', 'flappy'], ['game', 'snake'], ['game', 'g2048']]]];
(() => {
  const sc = $('.hub-scroll'); if (!sc) return;
  sc.insertAdjacentHTML('beforeend', `<div id="playPane"><div class="pl-head"><b>Oyunlar</b><button class="mini-btn" id="plBoard">🏆 Skor tablomuz</button></div>
    <label class="pl-search">🔍<input type="search" placeholder="Oyun ara" autocomplete="off"></label><div class="pl-cats"></div><div class="pl-grid"></div></div>`);
  const pane = $('#playPane'); let cat = lsGet('dh_plcat', 'tanis') || 'tanis'; if (!PLAY_CATS.some(c => c[0] === cat)) cat = 'tanis';
  const tileOf = it => { const [k, key, e, t, sub] = it;
    if (k === 'game') { const o = $(`#gamesGrid [data-game="${key}"]`); if (!o) return ''; return `<button class="game-tile pl-t" data-pgame="${key}"><span class="gi">${o.querySelector('.gi') ? o.querySelector('.gi').innerHTML : '🎮'}</span><b>${esc((o.querySelector('b') || {}).textContent || key)}</b></button>`; }
    const o = document.querySelector(`.hub-scroll [data-mod="${key}"]:not(.pl-t)`);
    const em = e || (o && o.querySelector('.gi') ? o.querySelector('.gi').innerHTML : '🎮'), tt = t || (o && o.querySelector('b') ? o.querySelector('b').textContent : key);
    return `<button class="game-tile pl-t" data-mod="${key}"><span class="gi">${em}</span><b>${esc(tt)}</b>${sub ? '' : ''}</button>`; };
  const norm = x => (x || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const draw = () => { const q = norm($('.pl-search input', pane).value.trim());
    $('.pl-cats', pane).innerHTML = PLAY_CATS.map(([id, e, t, L]) => `<button class="chip ${id === cat && !q ? 'on' : ''}" data-pc="${id}">${e} ${t} <small>${L.length}</small></button>`).join('');
    const items = q ? PLAY_CATS.flatMap(c => c[3]) : PLAY_CATS.find(c => c[0] === cat)[3];
    let html = items.map(tileOf).join(''); if (q) { const tmp = document.createElement('div'); tmp.innerHTML = html; html = [...tmp.children].filter(b => norm(b.textContent).includes(q)).map(b => b.outerHTML).join('') || '<p class="mut small">Bulunamadı</p>'; }
    $('.pl-grid', pane).innerHTML = html; };
  pane.addEventListener('click', e => { const c = e.target.closest('[data-pc]'); if (c) { cat = c.dataset.pc; lsSet('dh_plcat', cat); $('.pl-search input', pane).value = ''; draw(); return; }
    const g = e.target.closest('[data-pgame]'); if (g) { const o = $(`#gamesGrid [data-game="${g.dataset.pgame}"]`); if (o) o.click(); return; }
    if (e.target.closest('#plBoard')) { const o = $('#gamesGrid [data-game="board"]'); if (o) o.click(); } });
  $('.pl-search input', pane).addEventListener('input', draw);
  setTimeout(draw, 0);
  // Alt menü: 2. sekme Birlikte, 4. sekme Oyunlar
  const _rt = renderTabbar;
  renderTabbar = function(){ _rt(); const tab = $('#hub').dataset.tab || 'home';
    ['#tabbar', '#tabbar2'].forEach(sel => { const el = $(sel); if (!el) return;
      const g = el.querySelector('[data-nv="games"]'); if (g) { g.innerHTML = ICO.together; g.setAttribute('aria-label', 'Birlikte'); g.classList.toggle('on', sel === '#tabbar' && tab === 'games'); }
      const p = el.querySelector('[data-nv="plant"]'); if (p) { p.dataset.nv = 'play'; p.innerHTML = ICO.games; p.setAttribute('aria-label', 'Oyunlar'); }
      const pl = el.querySelector('[data-nv="play"]'); if (pl) pl.classList.toggle('on', sel === '#tabbar' && tab === 'play'); }); };
  const playNav = e => { const b = e.target.closest('[data-nv="play"]'); if (!b) return; e.stopImmediatePropagation(); if (!$('#hub').classList.contains('active')) goHub(); setHubTab('play'); draw(); };
  ['#tabbar', '#tabbar2'].forEach(s => { const el = $(s); if (el) el.addEventListener('click', playNav, true); });
  try { renderTabbar(); } catch(e) {}
  window.GO_EXTRA = Object.assign(window.GO_EXTRA || {}, { games:() => { goHub(); setHubTab('play'); }, game:() => { goHub(); setHubTab('play'); } });
})();
// ---- Sadece İkimiz: büyük paket (12 yeni oyun) — eskilerin hepsi yerinde ----
const _openPrivateMenu33 = openPrivateMenu;
openPrivateMenu = function(){ _openPrivateMenu33(); if (!PRIVATE_OPEN) return;
  loadMod('s-ikimiz').then(M => { const g = $('#pageBody .p-grid'); if (!g || g.dataset.more) return; g.dataset.more = '1';
    g.insertAdjacentHTML('beforebegin', '<div class="section-title">🔥 Yeni: Cilveli Oyunlar</div><div class="p-grid" id="pGrid3">' + M.ITEMS.map(([k, e, t, s2]) => `<button class="p-tile" data-p3="${k}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s2)}</small></button>`).join('') + '</div><div class="section-title">Klasikler</div>');
    $('#pGrid3').onclick = e => { const t = e.target.closest('[data-p3]'); if (t) M.run(t.dataset.p3); }; }).catch(() => {}); };

// =========================================================
//  3.5 — Büyük özellik paketi: Birlikte sekmesine yeni bölümler, Oyunlar'a yeni oyunlar, Sadece İkimiz'e yeni oyunlar
// =========================================================
(() => {
  const sc = $('.hub-scroll'), anchor = $('#secLife'); if (!sc || !anchor) return;
  const T = (m, e, t, s2) => `<button class="game-tile" data-mod="${m}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s2)}</small></button>`;
  const SEC = [
    ['secCanli', 'gCanli', 'Canlı Birlikte', [['y-canli:izle', '📺', 'Birlikte İzle', 'YouTube · canlı yorum'], ['y-canli:tahta', '🎨', 'Ortak Çizim Tahtası', 'Aynı anda çizin'], ['y-canli:nefes', '🫁', 'Birlikte Nefes', 'Aynı ritim'], ['y-canli:sesler', '🌧️', 'Uyku Sesleri', 'İkinizde aynı anda'], ['y-canli:mum', '🕯️', 'Ortak Mum', 'Birlikte üfleyin'], ['y-canli:elele', '🤲', 'Ele Ele', 'Kalp atışı'], ['y-canli:dilek', '🌠', 'Kayan Yıldız', 'Aynı anda dilek'], ['y-canli:yuruyus', '🚶', 'Uzaktan Yürüyüş', 'Canlı mesafe'], ['y-canli:spor', '🏋️', 'Birlikte Spor', 'Ortak zamanlayıcı'], ['y-canli:yemek', '🍳', 'Uzaktan Yemek', 'Adım adım'], ['y-canli:baris', '🕊️', 'Barış Butonu', 'İkiniz de basın']]],
    ['secRitual', 'gRitual', 'Ritüeller & Etkinlikler', [['y-motor:iyigeceler', '🌙', 'Sesli İyi Geceler', 'Seri 🔥'], ['y-motor:meydan30', '🗓️', '30 Gün Meydan Okuma', 'Her gün bir görev'], ['y-motor:renk', '🎨', 'Günün Rengi', 'Ruh hâli takvimi'], ['y-motor:sesgunluk', '🎙️', 'Ses Günlüğü', '30 sn'], ['y-motor:minnet', '🫙', 'Minnet Kavanozu', 'Haftalık'], ['y-motor:sabahaksam', '🌤️', 'Niyet & Sonuç', 'Sabah–akşam'], ['y-motor:kelimegun', '📝', 'Bir Kelime Bir Gün', 'Ortak şiir'], ['y-motor:mektuparkadas', '✉️', 'Mektup Arkadaşlığı', 'İkiniz yazınca açılır'], ['y-motor:ruya', '💤', 'Rüya Defteri', 'Eşleşen rüyalar'], ['y-motor:mevsim', '🍂', 'Mevsim Kapsülü', 'Mevsim sonunda açılır'], ['y-motor:gelecekbiz', '⏳', 'Gelecek Bize', '1 yıl sonra'], ['y-motor:kavusma', '🎁', 'Kavuşma Paketi', '7 günlük sürpriz'], ['y-motor:sarki', '🎼', 'Ortak Şarkı', 'Dize dize'], ['y-motor:emojihikaye', '📖', 'Emoji Hikâyesi', 'Sırayla emoji'], ['y-motor:ders', '🧑‍🏫', 'Birbirine Ders Ver', 'Öğret & sına'], ['y-motor:fotoduello', '📸', 'Fotoğraf Düellosu', 'Tema çek'], ['y-motor:addyours', '🔗', 'Senin Sıran Zinciri', 'Fotoğraf zinciri'], ['y-motor:hinge', '🪪', 'Profil Kartları', 'Kalp bırak']]],
    ['secKarar', 'gKarar', 'Kararlar & Listeler', [['y-motor:aksam', '🎡', 'Akşam Ne Yapalım?', 'Çark'], ['y-motor:randevukart', '🃏', 'Randevu Kartları', 'Gecenin teması'], ['y-motor:aylik', '📅', 'Aylık Randevu Çekilişi', 'Bu ay ne?'], ['y-motor:hakem', '⚖️', 'Kim Haklı?', 'Hakem çarkı'], ['y-motor:filmtinder', '🎬', 'Film Eşleştir', 'İkiniz de evet'], ['y-motor:yemektinder', '🍽️', 'Yemek Eşleştir', 'Bugün ne yesek'], ['y-motor:isim', '🐣', 'İsim Bulma', 'Evcil hayvan / bebek'], ['y-motor:gelecek', '🏡', 'İkimiz de Evet', 'Gelecek planları'], ['y-motor:haftasonu', '🗓️', 'Hafta Sonu Planı', 'Öner & oyla'], ['y-motor:filmgunluk', '🎞️', 'Film Günlüğümüz', 'Puan & yorum'], ['y-motor:okuma', '📚', 'Okuma Rafımız', 'Kitaplar'], ['y-motor:listeler', '📋', 'Ortak Listeler', 'Yapılacaklar'], ['y-motor:hedef', '🎯', 'Hedefler & Kumbara', 'Birlikte biriktir'], ['y-motor:pano', '📌', 'Hayal Panosu', 'Pinterest gibi'], ['y-motor:ngl', '🕵️', 'Gizli Soru Kutusu', 'Pazar açılır'], ['y-motor:barometre', '🌡️', 'Tahmin Barometresi', 'Kim yakın?']]],
    ['secTrend', 'gTrend', 'Akımlar', [['y-trend:dispo', '📷', 'Banyo Edilen Foto', 'Yarın 09:00'], ['y-trend:kare', '🟦', 'Canlı Kare', 'Ana sayfada'], ['y-trend:dokum', '🗂️', 'Haftanın Dökümü', 'Photo dump'], ['y-trend:yil', '🎁', 'Bizim Yılımız', 'Wrapped'], ['y-trend:slayt', '🎬', 'Fotoğraf Slaytı', 'Müzikli'], ['y-trend:durum', '📍', 'Durumum', 'Yola çıktım / vardım'], ['y-trend:dongu', '🌸', 'Döngü Takvimi', 'Yağmur\'a özel']]]];
  let html = ''; SEC.forEach(([sid, gid, t, L]) => { html += `<div class="section-title" id="${sid}">${t}</div><div class="games-grid" id="${gid}">${L.map(x => T(...x)).join('')}</div>`; });
  anchor.insertAdjacentHTML('beforebegin', html);
  const ids = SEC.flatMap(([s, g]) => [s, g]); const mark = () => ids.forEach(i => { const el = document.getElementById(i); if (el) el.classList.add('g-sec'); }); mark(); setTimeout(mark, 0);
  // katlanabilir başlıklar için kayıt
  setTimeout(() => { SEC.forEach(([s, g]) => { const t = document.getElementById(s), gr = document.getElementById(g); if (t && gr) { t.classList.add('coll-t'); t.onclick = () => { if ($('#hub').dataset.tab !== 'games') return; gr.classList.toggle('coll-hid'); t.classList.toggle('closed'); }; } }); }, 50);
  // Oyunlar sekmesine yeni oyunlar
  const add = (cat, items) => { const c = PLAY_CATS.find(x => x[0] === cat); if (c) c[3].push(...items); };
  add('tanis', [['mod', 'y-motor:uyum', '💯', 'Uyum Testi'], ['mod', 'y-motor:yalan', '🤥', 'İki Doğru Bir Yalan'], ['mod', 'y-motor:sirala', '🔢', 'Sıralama Oyunu'], ['mod', 'y-oyun:dedektif', '🕵️', 'Dedektif Mesajı']]);
  add('canli', [['mod', 'y-oyun:penalti', '⚽', 'Penaltı Atışı'], ['mod', 'y-oyun:hafiza', '🃏', 'Hafıza Düellosu'], ['mod', 'y-oyun:kafa', '🤳', 'Kafa Kafaya Bil'], ['mod', 'y-oyun:turnuva', '🏆', 'Haftalık Turnuva']]);
  add('bulmaca', [['mod', 'y-oyun:kelime', '🟩', 'Günün Kelimesi'], ['mod', 'y-oyun:sifre', '🗝️', 'Hazine Şifresi'], ['mod', 'y-oyun:sayi', '🔢', 'Sayı Düellosu']]);
  add('kelime', [['mod', 'y-oyun:zincir', '⛓️', 'Süreli Kelime Zinciri'], ['mod', 'y-oyun:milyoner', '💰', 'Çift Milyoner']]);
})();
// Haftalık turnuva: her galibiyet bu haftanın tablosuna da yazılır
const _addWin35 = addWin;
addWin = function(game, u){ _addWin35(game, u); try { if (game && USERS[u]) R(`y3/turnuva/${weekKey(new Date(now()))}/${u}/${game}`).transaction(c => (+c || 0) + 1).catch(() => {}); } catch(e) {} };
// Sadece İkimiz: ikinci yeni paket
const _openPrivateMenu35 = openPrivateMenu;
openPrivateMenu = function(){ _openPrivateMenu35(); if (!PRIVATE_OPEN) return;
  loadMod('y-ozel').then(M => { setTimeout(() => { const g = $('#pGrid3'); if (!g || $('#pGrid4')) return; g.insertAdjacentHTML('afterend', '<div class="section-title">💘 Daha Fazla</div><div class="p-grid" id="pGrid4">' + M.ITEMS.map(([k, e, t, s2]) => `<button class="p-tile" data-p4="${k}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s2)}</small></button>`).join('') + '</div>');
    $('#pGrid4').onclick = e => { const t = e.target.closest('[data-p4]'); if (t) M.run(t.dataset.p4); }; }, 300); }).catch(() => {}); };
// RealMoji: mesaj menüsünde + mesajların altında küçük yüzler
const RMOJI = {};
const _openMsgActions35 = openMsgActions;
openMsgActions = function(key){ _openMsgActions35(key); const sh = $('#sheet'); if (!sh || sh.querySelector('[data-a35]')) return; const anchor = sh.querySelector('[data-a3="hide"]') || sh.querySelector('[data-a="del"]'); if (!anchor) return;
  anchor.insertAdjacentHTML('beforebegin', '<button class="sheet-item" data-a35="rm">😊 RealMoji ile tepki ver <small>yüz ifadeni çek</small></button>');
  sh.querySelector('[data-a35]').onclick = ev => { ev.stopPropagation(); closeSheet(); loadMod('y-trend').then(M => M.realmoji(key)); }; };
function applyRmoji(){ Object.entries(RMOJI).forEach(([k, v]) => { const row = document.querySelector(`#msgList [data-key="${CSS.escape(k)}"]`); if (!row) return; let b = row.querySelector('.rmj'); const html = Object.entries(v).map(([u, x]) => `<img src="${esc(x.u)}" title="${esc(nameOf(u))}" alt="">`).join('');
  if (!b) { b = document.createElement('div'); b.className = 'rmj'; row.appendChild(b); } if (b.innerHTML !== html) b.innerHTML = html; }); }
new MutationObserver(() => applyRmoji()).observe(document.getElementById('msgList') || document.body, { childList:true });
// Canlı Kare: ana sayfanın üstünde (son 24 saat, ondan gelen)
function renderKare(k){ let el = $('#kareCard'); const nb = $('#notesBar'); if (!el && nb) { nb.insertAdjacentHTML('afterend', '<div class="lk-home" id="kareCard" hidden></div>'); el = $('#kareCard'); el.onclick = () => runMod('y-trend', 'kare'); } if (!el) return;
  const x = k && k.cur; if (!x || x.by === ME || now() - x.ts > 864e5) { el.hidden = true; return; } el.hidden = false; el.innerHTML = `<img src="${esc(cldThumb(x.u, 700))}" alt=""><span>🟦 ${esc(nameOf(x.by))} · ${fmtTime(x.ts)}</span>`; }
const _listenShared35 = listenShared;
listenShared = function(){ _listenShared35();
  R('rmoji').limitToLast(300).on('value', s => { Object.keys(RMOJI).forEach(k => delete RMOJI[k]); Object.assign(RMOJI, s.val() || {}); applyRmoji(); });
  R('kare').on('value', s => renderKare(s.val())); };
// ---- 3.6: kalan öneriler ----
(() => {
  const add = (cat, items) => { const c = PLAY_CATS.find(x => x[0] === cat); if (c) c[3].push(...items); };
  add('canli', [['mod', 'y-ek:sumo', '🥋', 'Sumo'], ['mod', 'y-ek:labirent', '🌀', 'Labirent Yarışı'], ['mod', 'y-ek:yagmur', '🌧️', 'Kelime Yağmuru'], ['mod', 'y-ek:kimcizdi', '🖍️', 'Kim Çizdi?'], ['mod', 'y-ek:pazarlik', '🤝', 'Pazarlık Oyunu']]);
  add('tanis', [['mod', 'y-ek:taklit', '🎭', 'Ses Taklidi'], ['mod', 'y-ek:nezaman', '📅', 'Bu Fotoğraf Ne Zaman?'], ['mod', 'y-ek:karaoke', '🎤', 'Karaoke Puanlama']]);
  add('bulmaca', [['mod', 'y-ek:yapboz', '🧩', 'Fotoğraf Yapbozu']]);
  const T = (m, e, t, s2) => `<button class="game-tile" data-mod="${m}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s2)}</small></button>`;
  const put = (gid, L) => { const g = document.getElementById(gid); if (g) g.insertAdjacentHTML('beforeend', L.map(x => T(...x)).join('')); };
  put('gCanli', [['y-ek:not', '📝', 'Ortak Not', 'Aynı anda yazın'], ['y-ek:kolaj', '🖼️', 'Canlı Kolaj', 'Birlikte doldurun'], ['y-ek:gunbatimi', '🌇', 'Gün Batımı Randevusu', 'İki gökyüzü']]);
  put('gRitual', [['y-ek:ada', '🏝️', 'Ortak Ada', 'Topla & kur'], ['y-ek:seri', '🧊', 'Seri Dondurucu', 'Ayda 2 hak']]);
  put('gKarar', [['y-ek:hediye', '🎁', 'Hediye Fikri Makinesi', 'Ona özel fikirler']]);
})();
const _listenShared36 = listenShared;
listenShared = function(){ _listenShared36(); R('streakFreeze').on('value', s => { window.FREEZE_DAYS = new Set(Object.keys(s.val() || {})); try { STREAK_CACHE = {}; renderChatHeader(); renderChatRow(); } catch(e) {} }); };

// ---- 3.6: Oyunlar kategorileri düzeni (yeni oyunlar doğru gruplarda) ----
(() => { const cat = id => PLAY_CATS.find(c => c[0] === id); const move = (key, to) => { let it = null; PLAY_CATS.forEach(c => { const i = c[3].findIndex(x => x[1] === key); if (i >= 0) it = c[3].splice(i, 1)[0]; }); if (it && to) cat(to)[3].push(it); };
  move('y-ek:pazarlik', 'strateji'); move('y-oyun:sayi', 'strateji'); move('y-oyun:sifre', 'strateji');
  move('y-oyun:hafiza', 'kart'); move('y-oyun:kafa', 'kelime'); move('y-ek:kimcizdi', 'tanis'); move('y-oyun:turnuva', null);
  const t = cat('tanis'); if (t) t[2] = 'Tanışalım & Eğlence';
  const b = document.getElementById('plBoard'); if (b) b.insertAdjacentHTML('beforebegin', '<button class="mini-btn" data-mod="y-oyun:turnuva">🏆 Turnuva</button> ');
})();
// ---- 3.6: Birlikte sekmesi de kategorili (üstte seçimler, tek bölüm görünür; arama hepsinde arar) ----
(() => { const B = [['secTogether', 'togetherGrid', '💞 Birlikte'], ['secTog2', 'togGrid2', '✨ Birlikte+'], ['secCanli', 'gCanli', '⚡ Canlı'], ['secRitual', 'gRitual', '🗓️ Ritüeller'], ['secKarar', 'gKarar', '🎡 Kararlar & Listeler'], ['secTrend', 'gTrend', '🔥 Akımlar'], ['secLife', 'lifeGrid', '🏡 Hayatımız'], ['secPho', 'phoGrid', '📸 Fotoğraf'], ['secMus', 'musGrid', '🎵 Müzik']];
  const gs = $('#gSearch'); if (!gs) return; let cur = lsGet('dh_bcat', 'secTogether') || 'secTogether';
  gs.insertAdjacentHTML('afterend', '<div class="pl-cats" id="bCats"></div>'); const bc = $('#bCats'); bc.classList.add('g-sec');
  const apply = () => { const q = ($('#gSearch input') || {}).value; bc.innerHTML = B.filter(([s]) => document.getElementById(s)).map(([s, , t]) => `<button class="chip ${s === cur && !q ? 'on' : ''}" data-bc="${s}">${t}</button>`).join('');
    B.forEach(([s, g]) => { const on = !!q || s === cur; [s, g].forEach(i => { const el = document.getElementById(i); if (el) el.classList.toggle('bc-hid', !on); }); const t = document.getElementById(s); if (t) t.classList.toggle('bc-title', !q); }); };
  bc.onclick = e => { const c = e.target.closest('[data-bc]'); if (!c) return; cur = c.dataset.bc; lsSet('dh_bcat', cur); apply(); const sc = $('.hub-scroll'); if (sc) sc.scrollTop = 0; };
  $('#gSearch input').addEventListener('input', apply); setTimeout(apply, 0); setTimeout(apply, 2500);
})();
// ---- Klavye açılınca son mesaj klavyenin hemen üstünde kalsın ----
// Klavye açılırken liste küçülür; küçülmeden ÖNCE en alttaysak, küçüldükten sonra da en alta sabitlenir.
(() => { const l = $('#msgList'); if (!l) return; let atBottom = true, lastH = l.clientHeight;
  const pin = () => { l.scrollTop = l.scrollHeight; };
  l.addEventListener('scroll', () => { if (l.clientHeight === lastH) atBottom = l.scrollHeight - l.scrollTop - l.clientHeight < 80; }, { passive:true });
  if (window.ResizeObserver) new ResizeObserver(() => { const h = l.clientHeight; if (h !== lastH) { const was = atBottom; lastH = h; if (was && CHAT_OPEN) { pin(); requestAnimationFrame(pin); setTimeout(pin, 120); } } }).observe(l);
  const inp = $('#msgInput'); if (inp) { inp.addEventListener('pointerdown', () => { atBottom = l.scrollHeight - l.scrollTop - l.clientHeight < 80; }, true);
    inp.addEventListener('focus', () => { if (!atBottom) return; [60, 180, 350, 600].forEach(t => setTimeout(pin, t)); }); }
})();

/* =========================================================
   3.6.2 — Android paylaşım menüsü: başka uygulamadan "Paylaş → Lilyum"
   (SoundCloud, YouTube, Spotify linki → çalma listesine; diğer her şey → sohbete)
   ========================================================= */
(() => {
  let sp; try { sp = new URLSearchParams(location.search); } catch(e) { return; }
  const parts = ['share_title', 'share_text', 'share_url'].map(k => sp.get(k) || '').filter(Boolean);
  if (!parts.length) return;
  try { history.replaceState(null, '', location.pathname); } catch(e) {}
  const all = parts.join(' ').trim(), m = all.match(/https?:\/\/[^\s<>"']+/i), link = m ? m[0] : '';
  const music = /(youtube\.com|youtu\.be|soundcloud\.com|open\.spotify\.com|spotify\.link|spoti\.fi)\//i.test(link);
  const iv = setInterval(() => { if (!ME) return; clearInterval(iv); setTimeout(() => {
    openSheet(`<h3>📤 Lilyum'a paylaşıldı</h3><p class="small mut" style="word-break:break-all">${esc(all.slice(0, 300))}</p><div class="stack">
      ${link ? `<button class="sheet-item" data-sh="pl">🎶 Ortak çalma listesine ekle${music ? '' : ' <small>(YouTube\'da aranır)</small>'}</button>` : ''}
      <button class="sheet-item" data-sh="chat">💬 Sohbete yapıştır</button></div>`, b => {
      b.onclick = e => { const x = e.target.closest('[data-sh]'); if (!x) return; closeSheet();
        if (x.dataset.sh === 'pl') runMod('m-muzik', 'liste', link);
        else { try { goTag('msg'); } catch(err) {} setTimeout(() => { const inp = $('#msgInput'); if (inp) { inp.value = (inp.value ? inp.value + ' ' : '') + all; inp.dispatchEvent(new Event('input', { bubbles:true })); inp.focus(); } }, 600); } };
    });
  }, 1200); }, 400);
  setTimeout(() => clearInterval(iv), 120000);
})();

/* =========================================================
   3.6.3 — MESAJ DÜĞÜMÜ TÜM CİHAZLARDA AYNI
   Sorun: yeni bir cihaz (ör. tablet) mesajların yerini kendisi tahmin ediyordu.
   Oda zamanla yeni bölümlerle dolunca tahmin yanlış düğüme düşebiliyor →
   o cihazın mesajları başka yere yazılıyor, karşı tarafınkiler görünmüyor.
   Çözüm: doğru yer config/msgPath'te ortak tutulur; yeni cihazlar onu kullanır.
   Karar "en çok mesajı olan düğüm" kuralıyla verilir, yanlış kayıtlı cihaz kendini düzeltir.
   ========================================================= */
function msgScore(root, path){
  let c;
  if (path === '') c = Object.fromEntries(Object.entries(root || {}).filter(([k]) => !RESERVED.includes(k)));
  else c = path.split('/').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), root);
  if (!c || typeof c !== 'object') return 0;
  let n = 0;
  for (const v of Object.values(c)) if (isMsgObj(v)) { const w = whoIs(v.sender ?? v.from ?? v.user ?? v.author ?? v.username ?? v.name ?? ''); if (w === 'arda' || w === 'yagmur') n++; }
  return n;
}
function bestMsgPath(root){
  const cands = new Set(['']);
  for (const [k, v] of Object.entries(root || {})) {
    if (RESERVED.includes(k) || !v || typeof v !== 'object' || isMsgObj(v)) continue;
    cands.add(k);
    for (const [k2, v2] of Object.entries(v)) if (v2 && typeof v2 === 'object' && !isMsgObj(v2)) cands.add(k + '/' + k2);
  }
  let best = null, bn = 0;
  for (const p of cands) { const n = msgScore(root, p); if (n > bn) { bn = n; best = p; } }
  return { path: best, n: bn };
}
const _detectPath363 = detectPath;
detectPath = function(root){ const b = bestMsgPath(root); return b.path !== null ? b.path : _detectPath363(root); };

const _initMessages363 = initMessages;
initMessages = async function(){
  const readCache = () => { try { return JSON.parse(lsGet('dh_msgpath', 'null')); } catch(e) { return null; } };
  let shared = null;
  try { shared = (await R('config/msgPath').once('value')).val(); } catch(e){}
  if (shared && typeof shared.path === 'string') {
    const cur = readCache();
    if (!cur || cur.path !== shared.path) {
      if (cur) console.warn('[Lilyum] Bu cihazın mesaj düğümü düzeltildi:', cur.path, '→', shared.path);
      lsSet('dh_msgpath', JSON.stringify({ path: shared.path, schema: shared.schema || {} }));
      if (cur) setTimeout(() => toast('🔧 Sohbet bağlantısı düzeltildi'), 2500);
    }
  } else {
    // Ortak kayıt yok: odayı bir kez tarayıp en çok mesajı olan düğümü seç
    try {
      const root = (await R('').once('value')).val() || {};
      const cur = readCache(), best = bestMsgPath(root);
      let pick = null;
      if (best.path !== null) pick = best.path;
      if (cur && typeof cur.path === 'string' && msgScore(root, cur.path) >= best.n) pick = cur.path;
      if (pick !== null) {
        const container = pick === '' ? Object.fromEntries(Object.entries(root).filter(([k]) => !RESERVED.includes(k))) : pick.split('/').reduce((o, k) => (o && o[k]), root);
        const sch = { text:'text', sender:'sender', time:'timestamp', senderVal:{} };
        const keep = Object.assign({}, SCHEMA, { senderVal: Object.assign({}, SCHEMA.senderVal) });
        detectSchema(container); Object.assign(sch, SCHEMA, { senderVal: Object.assign({}, SCHEMA.senderVal) });
        Object.assign(SCHEMA, keep);
        if (!cur || cur.path !== pick) lsSet('dh_msgpath', JSON.stringify({ path: pick, schema: sch }));
        await R('config/msgPath').transaction(x => x || { path: pick, schema: sch, by: ME, ts: Date.now() });
      }
    } catch(e) { console.warn('[Lilyum] Oda taranamadı, yerel kayıt kullanılıyor', e); }
  }
  return _initMessages363.apply(this, arguments);
};
