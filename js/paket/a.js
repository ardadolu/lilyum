// Lilyum modül paketi: a-* (17 modül). tools/paketle.py ile üretildi.

// ---- a-araba.js ----
;// 2D Araba Yarışı (tek kişilik, rekor): 3 şerit, sola/sağa dokun ya da kaydır; arabalardan kaç, ⛽ topla. Hız giderek artar.
(() => { LILY.register('a-araba', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'araba', title:'🏎️ Araba Yarışı', intro:'Ekranın soluna/sağına dokun: şerit değiştir', help:'Arabalara çarpma, ⛽ topla. Rekorunuz ikinize de görünür.', W:320, H:480,
    start(a){ const { W, H, ctx } = a; const LW = W / 3, lx = l => LW * l + LW / 2;
      let lane = 1, x = lx(1), dist = 0, speed = 4, objs = [], spawn = 0, fuel = 0, dash = 0, dead = false;
      const go = d => { lane = Math.max(0, Math.min(2, lane + d)); vibrate(6); };
      a.cv.onpointerdown = e => { const p = a.pos(e); go(p.x < W / 2 ? -1 : 1); };
      const car = (cx, cy, col, me) => { a.rr(cx - 20, cy - 34, 40, 68, 10, col); a.rr(cx - 15, cy - 20, 30, 18, 5, 'rgba(255,255,255,.75)'); a.rr(cx - 15, cy + 8, 30, 12, 4, 'rgba(0,0,0,.25)');
        ctx.fillStyle = '#111'; [[-23, -22], [17, -22], [-23, 12], [17, 12]].forEach(([dx, dy]) => ctx.fillRect(cx + dx, cy + dy, 6, 14)); if (me) { ctx.fillStyle = '#ffe066'; ctx.fillRect(cx - 14, cy - 36, 8, 4); ctx.fillRect(cx + 6, cy - 36, 8, 4); } };
      const COLS = ['#2f7ae5', '#2e9d57', '#f5b301', '#7d5cff', '#e5484d'];
      a.loop(dt => { if (dead) return false; speed = Math.min(13, 4 + dist / 1500); dist += speed * dt; x += (lx(lane) - x) * Math.min(1, .35 * dt);
        spawn -= dt * speed / 4; if (spawn <= 0) { const l = Math.floor(Math.random() * 3); objs.push({ l, y:-60, k:Math.random() < .2 ? 'f' : 'c', col:COLS[Math.floor(Math.random() * COLS.length)], v:Math.random() * 1.5 }); spawn = 38 - Math.min(20, dist / 400); }
        objs.forEach(o => o.y += (speed - (o.k === 'c' ? 2 + o.v : 0)) * dt); objs = objs.filter(o => o.y < H + 80);
        for (const o of objs) { if (o.hit) continue; if (Math.abs(lx(o.l) - x) < 34 && Math.abs(o.y - (H - 90)) < 60) { if (o.k === 'f') { o.hit = true; fuel++; dist += 150; vibrate(10); } else { dead = true; vibrate([80, 40, 160]); a.over(Math.round(dist / 10) + fuel * 5, '💥 Kaza!'); return false; } } }
        // çizim
        ctx.fillStyle = '#3b3f46'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#58b368'; ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H);
        dash = (dash + speed * dt) % 60; ctx.fillStyle = '#fff'; for (let i = 1; i < 3; i++) for (let y = -60 + dash; y < H; y += 60) ctx.fillRect(LW * i - 3, y, 6, 30);
        objs.forEach(o => { if (o.hit) return; if (o.k === 'f') { ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⛽', lx(o.l), o.y); } else car(lx(o.l), o.y, o.col); });
        car(x, H - 90, '#ff4f8b', true);
        a.text(Math.round(dist / 10) + fuel * 5, W / 2, 30, 26); ctx.font = '13px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(Math.round(speed * 18) + ' km/s', 14, 28); }); } }); } }); })();


// ---- a-base.js ----
;// Arcade altyapısı: tuval, rekor tablosu (ikinizin en iyi skoru), başla/bitti ekranı
(() => {
  function arc(o){
    ARCADE[o.id] = ARCADE[o.id] || [o.title, o.sub || ''];
    openPage(o.title, (body, onClean) => {
      const ref = R('arcade/' + o.id); let best = {};
      body.innerHTML = `<div class="scores" id="arcS"></div><div class="arc-wrap" data-noswipe><canvas id="arcC"></canvas><div class="arc-ov" id="arcO"></div></div>${o.below || ''}<p class="mut small center" style="margin-top:8px">${esc(o.help || '')}</p>`;
      const drawS = () => $('#arcS', body).innerHTML = ['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${best[u] || 0}</b></div>`).join('');
      const cb = ref.on('value', s => { best = s.val() || {}; drawS(); }); drawS();
      const cv = $('#arcC', body), ctx = cv.getContext('2d'), ov = $('#arcO', body), W = o.W || 320, H = o.H || 440, dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.aspectRatio = W + '/' + H; ctx.scale(dpr, dpr);
      let raf = null, alive = true, last = 0;
      const api = { W, H, ctx, cv, body, ov, best:() => best,
        over(score, msg){ api.stop(); if (score > 0) saveBest(o.id, score); ov.innerHTML = `<div><b>${esc(msg || 'Oyun bitti')}</b><span>${score}</span><button class="btn pink" id="arcR">↻ Tekrar</button></div>`; ov.classList.add('show'); $('#arcR', ov).onclick = e => { e.stopPropagation(); start(); }; },
        msg(t, btn = 'Başla'){ ov.innerHTML = `<div><b>${esc(t)}</b><button class="btn pink" id="arcGo">${esc(btn)}</button></div>`; ov.classList.add('show'); return new Promise(r => { $('#arcGo', ov).onclick = e => { e.stopPropagation(); ov.classList.remove('show'); r(); }; }); },
        loop(step){ cancelAnimationFrame(raf); last = performance.now(); const f = t => { if (!alive) return; const dt = Math.min(50, t - last) / 16.67; last = t; if (step(dt) === false) return; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); },
        stop(){ cancelAnimationFrame(raf); },
        pos(e){ const r = cv.getBoundingClientRect(); return { x:(e.clientX - r.left) / r.width * W, y:(e.clientY - r.top) / r.height * H }; },
        bg(c1, c2){ const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
        text(t, x, y, size = 30, col = '#fff'){ ctx.font = `800 ${size}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); },
        rr(x, y, w, h, r, col){ ctx.fillStyle = col; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill(); },
        alive:() => alive, onClean };
      const start = () => { ov.classList.remove('show'); o.start(api); };
      onClean(() => { alive = false; cancelAnimationFrame(raf); ref.off('value', cb); if (o.cleanup) o.cleanup(api); });
      if (o.intro === false) start(); else api.msg(o.intro || o.title).then(() => o.start(api));
    });
  }
  LILY.register('a-base', { arc });
})();


// ---- a-blok.js ----
;(() => { LILY.register('a-blok', { open:async () => { const { arc } = await loadMod('a-base');
  const SH = [[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]];
  const COL = ['#ff6aa8', '#7d5cff', '#22b8cf', '#f5b301', '#2e9d57', '#e5484d'];
  arc({ id:'blok', title:'🧱 Blok Yerleştir', W:320, H:440, intro:'Parçayı seç, sonra tahtaya dokun', help:'Dolan satır ve sütunlar silinir. Hiçbir parça sığmazsa oyun biter.',
    start(a){ const { W, ctx } = a, N = 8, S = 36, ox = 16, oy = 16; let g = Array(N * N).fill(0), hand, sel = -1, score = 0;
      const deal = () => { hand = [0, 1, 2].map(() => ({ s:SH[Math.floor(Math.random() * SH.length)], c:1 + Math.floor(Math.random() * COL.length) })); };
      const fits = (s, r, c) => s.every(([x, y]) => r + y < N && c + x < N && r + y >= 0 && c + x >= 0 && !g[(r + y) * N + c + x]);
      const canAny = () => hand.some(h => h && Array.from({ length:N * N }).some((_, k) => fits(h.s, Math.floor(k / N), k % N)));
      const draw = () => { a.bg('#141428', '#1f1f3a'); for (let k = 0; k < N * N; k++) a.rr(ox + (k % N) * S + 1, oy + Math.floor(k / N) * S + 1, S - 2, S - 2, 6, g[k] ? COL[g[k] - 1] : 'rgba(255,255,255,.07)');
        hand.forEach((h, i) => { if (!h) return; const bx = 22 + i * 100, by = 330; if (i === sel) a.rr(bx - 8, by - 8, 92, 96, 12, 'rgba(255,255,255,.14)'); h.s.forEach(([x, y]) => a.rr(bx + x * 18, by + y * 18, 16, 16, 4, COL[h.c - 1])); });
        a.text(score, W / 2, 308, 20); };
      deal(); draw();
      a.cv.onpointerdown = e => { const p = a.pos(e);
        if (p.y > 315) { const i = Math.floor((p.x - 12) / 100); if (hand[i]) { sel = i; draw(); } return; }
        if (sel < 0) { a.ov.innerHTML; return; } const c = Math.floor((p.x - ox) / S), r = Math.floor((p.y - oy) / S), h = hand[sel];
        if (!fits(h.s, r, c)) { vibrate(30); return; }
        h.s.forEach(([x, y]) => g[(r + y) * N + c + x] = h.c); score += h.s.length; hand[sel] = null; sel = -1;
        const rows = [], cols = []; for (let i = 0; i < N; i++) { if ([...Array(N)].every((_, j) => g[i * N + j])) rows.push(i); if ([...Array(N)].every((_, j) => g[j * N + i])) cols.push(i); }
        rows.forEach(i => { for (let j = 0; j < N; j++) g[i * N + j] = 0; }); cols.forEach(i => { for (let j = 0; j < N; j++) g[j * N + i] = 0; });
        const n = rows.length + cols.length; if (n) { score += n * 10 * n; vibrate(25); }
        if (hand.every(x => !x)) deal(); draw(); if (!canAny()) a.over(score); }; } }); } }); })();


// ---- a-bomba.js ----
;// Bomba Pası (canlı): bomba sendeyken dokun, ona geçsin! Ne zaman patlayacağı gizli. Patladığında elinde tutan turu kaybeder. 3 tur alan kazanır.
(() => { LILY.register('a-bomba', { open:async () => { const { live } = await loadMod('a-live'); let hostT = null;
  live({ id:'bomba', title:'💣 Bomba Pası', help:'Bomba sendeyken ekrana dokun, karşıya geçsin. Patlama anı gizli! Elinde patlayan turu kaybeder.', W:320, H:400,
    init:() => ({ s:{ arda:0, yagmur:0 }, h:null, boom:0, last:0, res:'' }),
    pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){ a.cv.onpointerdown = () => { const st = a.st; if (st.phase !== 'play' || st.h !== ME) return; const now = a.snow(); if (now - (st.last || 0) < 250) return;
        a.ref.transaction(v => { if (!v || v.h !== ME || v.phase !== 'play') return; v.h = ME === 'arda' ? 'yagmur' : 'arda'; v.last = now; return v; }); vibrate(12); };
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const now = a.snow();
        if (!st.h) { a.upd({ h:Math.random() < .5 ? 'arda' : 'yagmur', boom:now + 6000 + Math.random() * 12000, last:now, res:'' }); return; }
        if (st.boom && now >= st.boom) { const loser = st.h, w = loser === 'arda' ? 'yagmur' : 'arda'; const s = Object.assign({ arda:0, yagmur:0 }, st.s); s[w]++;
          if (s[w] >= 3) { a.upd({ s, res:`💥 ${nameOf(loser)}'in elinde patladı!`, h:null, boom:0 }); a.finish(w); return; }
          a.upd({ s, res:`💥 ${nameOf(loser)}'in elinde patladı!`, h:null, boom:0 }); setTimeout(() => { if (a.st.phase === 'play' && !a.st.h) a.upd({ h:loser, boom:a.snow() + 6000 + Math.random() * 12000, last:a.snow(), res:'' }); }, 1800); } }, 100);
    },
    frame(a, st){ const { W, H, ctx } = a; const mine = st.h === ME; a.bg(mine ? '#5c1a1a' : '#1a2e5c', mine ? '#8b2323' : '#23408b');
      if (st.phase === 'play' && st.h) { const t = performance.now() / 1000, sh = mine ? Math.sin(t * 40) * 4 : 0; ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💣', W / 2 + sh, H / 2 - 10);
        a.text(mine ? 'SENDE! DOKUN!' : `${nameOf(st.h)}'de…`, W / 2, 60, 26); }
      if (st.res) a.text(st.res, W / 2, H - 40, 18); },
    cleanup(){ clearInterval(hostT); } }); } }); })();


// ---- a-halat.js ----
;// Halat Çekme (canlı): olabildiğince hızlı dokun! Halat kendi tarafına 30 birim geldiğinde kazanırsın.
(() => { LILY.register('a-halat', { open:async () => { const { live } = await loadMod('a-live');
  let mine = 0, sendT = null, hostT = null;
  live({ id:'halat', title:'🪢 Halat Çekme', help:'Ekrana olabildiğince hızlı dokun. Halat senin tarafına 30 çekilince kazanırsın.', W:320, H:360,
    init:() => ({ taps:{ arda:0, yagmur:0 } }),
    pill:st => `${nameOf('arda')} ${((st.taps || {}).arda || 0)} – ${((st.taps || {}).yagmur || 0)} ${nameOf('yagmur')}`,
    mount(a){ mine = 0; a.cv.onpointerdown = () => { if (a.st.phase !== 'play') return; mine++; vibrate(4); };
      sendT = setInterval(() => { if (a.st.phase === 'play') { const cur = ((a.st.taps || {})[ME] || 0); if (mine > cur) a.set('taps/' + ME, mine); } else mine = 0; }, 120);
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const t = st.taps || {}, d = (t.arda || 0) - (t.yagmur || 0); if (d >= 30) a.finish('arda'); else if (d <= -30) a.finish('yagmur'); }, 100);
    },
    frame(a, st){ const { W, H, ctx } = a; a.bg('#8fd3ff', '#e8f6ff'); ctx.fillStyle = '#7ccf6b'; ctx.fillRect(0, H * .62, W, H);
      const t = st.taps || {}, mineT = Math.max(mine, t[ME] || 0), other = t[PARTNER] || 0; const d = (ME === 'arda' ? mineT - other : other - mineT); // + ise Arda tarafına (sol)
      const off = Math.max(-30, Math.min(30, d)) / 30 * (W * .32); const cx = W / 2 - off;
      ctx.fillStyle = '#c8102e'; ctx.fillRect(W / 2 - 2, H * .35, 4, H * .3); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(20, H * .5); ctx.lineTo(W - 20, H * .5); ctx.stroke();
      ctx.fillStyle = '#e5484d'; ctx.fillRect(cx - 5, H * .5 - 16, 10, 32);
      ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💪', 40 - off * .3, H * .5 - 34); ctx.fillText('💪', W - 40 - off * .3, H * .5 - 34);
      a.text(nameOf('arda'), 60, H * .78, 16, '#1b4332'); a.text(nameOf('yagmur'), W - 60, H * .78, 16, '#1b4332');
      if (st.phase === 'play') a.text('DOKUN! DOKUN!', W / 2, 40, 24, '#c8102e'); },
    cleanup(){ clearInterval(sendT); clearInterval(hostT); } }); } }); })();


// ---- a-kostebek.js ----
;(() => { LILY.register('a-kostebek', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'kostebek', title:'🐹 Köstebek', intro:'30 saniye: çıkan köstebeklere vur!', help:'💣 çıkarsa dokunma: -3 puan.', W:320, H:400,
    start(a){ const { W, H, ctx } = a; const holes = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) holes.push({ x:60 + c * 100, y:110 + r * 100, t:0, up:0, kind:'m' });
      let score = 0, t0 = performance.now(), next = 0;
      a.cv.onpointerdown = e => { const p = a.pos(e); for (const h of holes) if (h.up > .5 && Math.hypot(p.x - h.x, p.y - h.y) < 40) { if (h.kind === 'b') { score = Math.max(0, score - 3); vibrate(60); } else { score++; vibrate(10); } h.up = 0; h.t = 0; } };
      a.loop(dt => { const el = (performance.now() - t0) / 1000; if (el >= 30) { a.over(score); return false; }
        next -= dt; if (next <= 0) { const free = holes.filter(h => !h.t); if (free.length) { const h = free[Math.floor(Math.random() * free.length)]; h.t = 60 - Math.min(35, el); h.kind = Math.random() < .15 ? 'b' : 'm'; } next = 22 - Math.min(14, el * .5); }
        holes.forEach(h => { if (h.t > 0) { h.t -= dt; h.up = Math.min(1, h.up + .15 * dt); if (h.t <= 0) h.t = 0; } else h.up = Math.max(0, h.up - .2 * dt); });
        a.bg('#9be37a', '#4caf50'); holes.forEach(h => { ctx.fillStyle = '#3e2a1a'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 22, 38, 14, 0, 0, Math.PI * 2); ctx.fill();
          if (h.up > 0) { ctx.save(); ctx.beginPath(); ctx.rect(h.x - 45, h.y - 60, 90, 82); ctx.clip(); ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h.kind === 'b' ? '💣' : '🐹', h.x, h.y + 30 - h.up * 38); ctx.restore(); } });
        a.text(score, W / 2, 34, 30); ctx.font = '14px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(Math.ceil(30 - el) + ' sn', W - 12, 30); }); } }); } }); })();


// ---- a-kule.js ----
;(() => { LILY.register('a-kule', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'kule', title:'🏗️ Kule Yap', intro:'Dokununca blok düşer — tam üstüne bırak', help:'Taşan kısım kesilir. Blok bitene kadar devam!',
    start(a){ const { W, H, ctx } = a; let stack = [{ x:W / 2 - 60, w:120 }], cur, dir = 1, sp = 2.2, score = 0, cam = 0;
      const nx = () => { const t = stack[stack.length - 1]; cur = { x:dir > 0 ? -t.w : W, w:t.w }; };
      nx();
      a.cv.onpointerdown = () => { const t = stack[stack.length - 1], l = Math.max(cur.x, t.x), r = Math.min(cur.x + cur.w, t.x + t.w);
        if (r - l <= 2) { a.over(score); return; } const perfect = Math.abs(cur.x - t.x) < 4; stack.push({ x:perfect ? t.x : l, w:perfect ? t.w : r - l }); score++; vibrate(perfect ? 20 : 6); dir = -dir; sp = Math.min(6, sp + .12); nx(); };
      a.loop(dt => { cur.x += dir * sp * dt; if (cur.x > W) dir = -1; if (cur.x + cur.w < 0) dir = 1;
        const top = H - 30 - stack.length * 22; cam += ((top < 160 ? 160 - top : 0) - cam) * .1;
        a.bg('#ffd6e5', '#b9c8ff'); ctx.save(); ctx.translate(0, cam);
        stack.forEach((b, i) => a.rr(b.x, H - 30 - i * 22, b.w, 20, 4, `hsl(${(330 + i * 9) % 360},75%,60%)`));
        a.rr(cur.x, H - 30 - stack.length * 22, cur.w, 20, 4, '#7d5cff'); ctx.restore(); a.text(score, W / 2, 40, 34); }); } }); } }); })();


// ---- a-live.js ----
;// Canlı ikili arcade altyapısı: hazır olma odası, ev sahibi (Arda) oyunu yönetir, diğer cihaz çizer. Veri: arcadeLive/<oyun>
(() => {
  let OFF = 0; try { db.ref('.info/serverTimeOffset').on('value', s => { OFF = +s.val() || 0; }); } catch(e) {}
  const snow = () => Date.now() + OFF;
  function live(o){
    ARCADE[o.id] = ARCADE[o.id] || [o.title, o.sub || ''];
    openPage(o.title, (body, onClean) => {
      const ref = R('arcadeLive/' + o.id), host = 'arda', isHost = ME === host;
      body.innerHTML = `<div class="scores" id="lvS"></div><div class="status-pill" id="lvP">Hazır olunca başlayın</div><div class="arc-wrap" data-noswipe><canvas id="lvC"></canvas><div class="arc-ov show" id="lvO"></div></div><p class="mut small center" style="margin-top:8px">${esc(o.help || '')}</p>`;
      const W = o.W || 320, H = o.H || 440, cv = $('#lvC', body), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), ov = $('#lvO', body);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.aspectRatio = W + '/' + H; ctx.scale(dpr, dpr);
      let st = {}, raf = null, alive = true, wins = {};
      const wref = R('arcade/' + o.id), wcb = wref.on('value', s => { wins = s.val() || {}; $('#lvS', body).innerHTML = ['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${wins[u] || 0}</b></div>`).join(''); });
      const api = { W, H, ctx, cv, isHost, snow, ref, body,
        get st(){ return st; }, set:(k, v) => ref.child(k).set(v), upd:v => ref.update(v),
        pos(e){ const r = cv.getBoundingClientRect(); return { x:(e.clientX - r.left) / r.width * W, y:(e.clientY - r.top) / r.height * H }; },
        bg(c1, c2){ const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
        text(t, x, y, size = 28, col = '#fff'){ ctx.font = `800 ${size}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); },
        rr(x, y, w, h, r, col){ ctx.fillStyle = col; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill(); },
        finish(w){ if (!isHost) return; ref.update({ phase:'over', winner:w || null, ready:null }); if (w) R(`arcade/${o.id}/${w}`).transaction(c => (+c || 0) + 1); }
      };
      const lobby = () => { const rd = st.ready || {}, me = rd[ME] && snow() - rd[ME] < 60000, him = rd[PARTNER] && snow() - rd[PARTNER] < 60000;
        ov.innerHTML = `<div>${st.phase === 'over' ? `<b>${st.winner ? (st.winner === ME ? '🏆 Kazandın!' : esc(nameOf(st.winner)) + ' kazandı') : 'Berabere'}</b>` : `<b>${esc(o.title)}</b>`}
          <span style="font-size:15px">${me ? '✅ Sen hazırsın' : ''}${me && him ? ' · ' : ''}${him ? '✅ ' + esc(nameOf(PARTNER)) + ' hazır' : (me ? ' · ' + esc(nameOf(PARTNER)) + ' bekleniyor' : '')}</span>
          ${me ? '' : '<button class="btn pink" id="lvR">Hazırım</button>'}${me && !him ? '<button class="btn sec" id="lvI">📣 Çağır</button>' : ''}</div>`; ov.classList.add('show');
        const r = $('#lvR', ov); if (r) r.onclick = () => ref.child('ready/' + ME).set(snow());
        const i = $('#lvI', ov); if (i) i.onclick = () => { pushTo(PARTNER, { title:o.title, body:`${nameOf(ME)} seni oyuna çağırıyor 🎮`, tag:'game', url:'./' }, { force:true }); toast('📣 Çağrıldı'); };
        if (me && him && isHost) { const init = o.init(); ref.update(Object.assign({ phase:'play', t0:snow(), winner:null, ready:null }, init)); } };
      const cb = ref.on('value', s => { st = s.val() || {}; if (st.phase === 'play') { ov.classList.remove('show'); $('#lvP', body).textContent = o.pill ? o.pill(st) : 'Oyun sürüyor'; } else { $('#lvP', body).textContent = 'Hazır olunca başlayın'; lobby(); } if (o.onState) o.onState(api, st); });
      let last = performance.now();
      const frame = t => { if (!alive) return; const dt = Math.min(50, t - last) / 16.67; last = t; o.frame(api, st, dt); raf = requestAnimationFrame(frame); };
      raf = requestAnimationFrame(frame);
      if (o.mount) o.mount(api);
      onClean(() => { alive = false; cancelAnimationFrame(raf); ref.off('value', cb); wref.off('value', wcb); ref.child('ready/' + ME).remove(); if (o.cleanup) o.cleanup(api); });
    });
  }
  LILY.register('a-live', { live, snow });
})();


// ---- a-pong.js ----
;// Pong (canlı): ikiniz aynı anda. Ev sahibi topu yönetir; herkes kendi raketini altta görür. 7 sayı alan kazanır.
(() => { LILY.register('a-pong', { open:async () => { const { live } = await loadMod('a-live');
  let hostT = null, myX = 160, sentX = -1, sendT = null, loc = null;
  live({ id:'pong', title:'🏸 Pong (canlı)', help:'Raketini parmağınla kaydır. Topu kaçıran sayı verir. 7 sayı alan kazanır.', W:320, H:460,
    init:() => ({ ball:{ x:160, y:230, vx:2.6, vy:3.4 }, s:{ arda:0, yagmur:0 }, pad:{ arda:160, yagmur:160 } }),
    pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){
      a.cv.onpointermove = a.cv.onpointerdown = e => { myX = Math.max(34, Math.min(a.W - 34, a.pos(e).x)); };
      sendT = setInterval(() => { if (a.st.phase !== 'play') return; const x = ME === 'yagmur' ? a.W - myX : myX; if (Math.abs(x - sentX) > 1) { sentX = x; a.set('pad/' + ME, Math.round(x)); } }, 50);
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') { loc = null; return; } if (!loc) loc = JSON.parse(JSON.stringify(st.ball || { x:160, y:230, vx:2.6, vy:3.4 }));
        const b = loc, pad = st.pad || {}, s = Object.assign({ arda:0, yagmur:0 }, st.s), W = a.W, H = a.H;
        for (let k = 0; k < 3; k++) { b.x += b.vx; b.y += b.vy; if (b.x < 8 || b.x > W - 8) { b.vx = -b.vx; b.x = Math.max(8, Math.min(W - 8, b.x)); }
          if (b.y > H - 34 && b.y < H - 20 && Math.abs(b.x - (pad.arda || 160)) < 40 && b.vy > 0) { b.vy = -Math.min(9, Math.abs(b.vy) * 1.05); b.vx = (b.x - (pad.arda || 160)) / 40 * 5; }
          if (b.y < 34 && b.y > 20 && Math.abs(b.x - (pad.yagmur || 160)) < 40 && b.vy < 0) { b.vy = Math.min(9, Math.abs(b.vy) * 1.05); b.vx = (b.x - (pad.yagmur || 160)) / 40 * 5; }
          if (b.y > H + 10 || b.y < -10) { const w = b.y < 0 ? 'arda' : 'yagmur'; s[w]++; Object.assign(b, { x:W / 2, y:H / 2, vx:(Math.random() < .5 ? -1 : 1) * 2.6, vy:w === 'arda' ? -3.4 : 3.4 }); if (s[w] >= 7) { a.upd({ s, ball:b }); a.finish(w); loc = null; return; } a.upd({ s }); } }
        a.set('ball', { x:Math.round(b.x * 10) / 10, y:Math.round(b.y * 10) / 10, vx:b.vx, vy:b.vy }); }, 50);
    },
    frame(a, st, dt){ const { W, H, ctx } = a, flip = ME === 'yagmur', b = (a.isHost && loc) || st.ball || { x:W / 2, y:H / 2 }, pad = st.pad || {};
      const tx = x => flip ? W - x : x, ty = y => flip ? H - y : y;
      a.bg('#0d2b45', '#163b5c'); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke(); ctx.setLineDash([]);
      const mineY = H - 27, hisY = 27, me = myX, him = tx(pad[PARTNER] || W / 2);
      a.rr(me - 34, mineY - 5, 68, 10, 5, '#ff6aa8'); a.rr(him - 34, hisY - 5, 68, 10, 5, '#7aa2ff');
      ctx.font = '18px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💗', tx(b.x), ty(b.y));
      const s = st.s || {}; a.text(s[PARTNER] || 0, W - 24, H / 2 - 30, 22, '#7aa2ff'); a.text(s[ME] || 0, W - 24, H / 2 + 30, 22, '#ff6aa8'); },
    cleanup(){ clearInterval(hostT); clearInterval(sendT); loc = null; } }); } }); })();


// ---- a-refleks.js ----
;// Refleks Düellosu (canlı): "ŞİMDİ!" yazınca ilk dokunan turu alır; erken dokunan turu kaybeder. 5 tur, 3 alan kazanır.
(() => { LILY.register('a-refleks', { open:async () => { const { live } = await loadMod('a-live');
  let hostT = null;
  live({ id:'refleks', title:'⚡ Refleks Düellosu', help:'Ekran yeşile dönüp "ŞİMDİ!" yazınca hemen dokun. Erken dokunursan tur rakibine gider.', W:320, H:360,
    init:() => ({ round:1, go:0, tap:null, s:{ arda:0, yagmur:0 }, res:'' }),
    pill:st => `Tur ${st.round || 1} · ${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){
      a.cv.onpointerdown = () => { const st = a.st; if (st.phase !== 'play' || !st.go || (st.tap || {})[ME]) return; a.set('tap/' + ME, a.snow()); vibrate(15); };
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const now = a.snow(), tap = st.tap || {};
        if (!st.go) { a.upd({ go:now + 1800 + Math.random() * 3200, tap:null, res:'' }); return; }
        const early = ['arda', 'yagmur'].filter(u => tap[u] && tap[u] < st.go), valid = ['arda', 'yagmur'].filter(u => tap[u] && tap[u] >= st.go).sort((x, y) => tap[x] - tap[y]);
        let w = null, why = '';
        if (early.length === 1) { w = early[0] === 'arda' ? 'yagmur' : 'arda'; why = `${nameOf(early[0])} erken dokundu!`; }
        else if (early.length === 2) { w = null; why = 'İkiniz de erken dokundunuz'; }
        else if (valid.length === 2 || (valid.length === 1 && now - st.go > 1500)) { w = valid[0]; why = `${nameOf(w)} ${tap[w] - st.go} ms`; }
        else if (now - st.go > 4000) { why = 'Kimse dokunmadı'; }
        else return;
        const s = Object.assign({ arda:0, yagmur:0 }, st.s); if (w) s[w]++;
        if (s.arda >= 3 || s.yagmur >= 3) { a.upd({ s, res:why }); a.finish(s.arda >= 3 ? 'arda' : 'yagmur'); return; }
        a.upd({ s, res:why, round:(st.round || 1) + 1, go:a.snow() + 2600 + Math.random() * 3000, tap:null }); }, 120);
    },
    frame(a, st){ const { W, H } = a; const now = a.snow(), on = st.phase === 'play' && st.go && now >= st.go, tap = st.tap || {};
      if (on && !(tap.arda && tap.yagmur)) { a.bg('#1f9d55', '#167a40'); a.text('ŞİMDİ!', W / 2, H / 2, 54); }
      else { a.bg('#3a1f5c', '#5a2a7c'); a.text(st.phase === 'play' ? (tap[ME] ? 'Bekle…' : 'Hazır ol…') : '', W / 2, H / 2, 30); }
      if (st.res) a.text(st.res, W / 2, H - 40, 18); },
    cleanup(){ clearInterval(hostT); } }); } }); })();


// ---- a-renkavi.js ----
;// Renk Avı (canlı): yazının ANLAMI hangi renkse o kutuya ilk dokunan puanı alır (yazının boyası seni kandırmaya çalışır!). Yanlış dokunuş -1. 5 puan kazanır.
(() => { LILY.register('a-renkavi', { open:async () => { const { live } = await loadMod('a-live');
  const C = [['KIRMIZI', '#e5484d'], ['MAVİ', '#2f7ae5'], ['YEŞİL', '#2e9d57'], ['SARI', '#f5b301']]; let hostT = null;
  live({ id:'renkavi', title:'🎨 Renk Avı', help:'Yazının anlamına bak, boyasına değil! Doğru kutuya ilk dokunan +1, yanlış dokunan -1. 5 puan kazanır.', W:320, H:420,
    init:() => ({ s:{ arda:0, yagmur:0 }, q:null, r:0, ans:null }),
    pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){ a.cv.onpointerdown = e => { const st = a.st; if (st.phase !== 'play' || !st.q || st.ans) return; const p = a.pos(e); const W = a.W, i = (p.y > 230 ? 2 : 0) + (p.x > W / 2 ? 1 : 0); if (p.y < 130) return;
        a.ref.child('ans').transaction(v => v ? undefined : { u:ME, ok:i === st.q.m, t:a.snow() }); vibrate(8); };
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const now = a.snow();
        if (!st.q || (st.ans && now - st.ans.t > 1200) || (!st.ans && now - (st.q.at || 0) > 5000)) {
          if (st.ans && !st.ans.done) { const s = Object.assign({ arda:0, yagmur:0 }, st.s); s[st.ans.u] = Math.max(0, s[st.ans.u] + (st.ans.ok ? 1 : -1)); a.upd({ s, 'ans/done':true }); if (s.arda >= 5 || s.yagmur >= 5) { a.finish(s.arda >= 5 ? 'arda' : 'yagmur'); return; } return; }
          const m = Math.floor(Math.random() * 4); let ink = Math.floor(Math.random() * 4); if (ink === m && Math.random() < .7) ink = (ink + 1 + Math.floor(Math.random() * 3)) % 4;
          a.upd({ q:{ m, ink, at:now }, ans:null, r:(st.r || 0) + 1 }); } }, 150);
    },
    frame(a, st){ const { W, H, ctx } = a; a.bg('#1d1b2f', '#2d2547');
      if (st.phase !== 'play' || !st.q) return; a.text(C[st.q.m][0], W / 2, 70, 44, C[st.q.ink][1]);
      C.forEach(([, col], i) => { const x = (i % 2) * W / 2 + 10, y = 140 + Math.floor(i / 2) * 135; a.rr(x, y, W / 2 - 20, 120, 18, col); });
      if (st.ans) a.text(st.ans.ok ? `✅ ${nameOf(st.ans.u)} +1` : `❌ ${nameOf(st.ans.u)} -1`, W / 2, H - 14, 18); },
    cleanup(){ clearInterval(hostT); } }); } }); })();


// ---- a-simon.js ----
;(() => { LILY.register('a-simon', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'simon', title:'🔴 Renk Sırası', intro:'Yanan renkleri aynı sırayla tekrarla', help:'Her turda sıra bir renk uzar.', W:320, H:340,
    start(a){ const { W, H, ctx } = a; const C = ['#e5484d', '#2f7ae5', '#2e9d57', '#f5b301'], pad = [[20, 30], [170, 30], [20, 180], [170, 180]]; let seq = [], i = 0, lit = -1, showing = true, score = 0;
      const tone = k => { try { const ac = a._ac || (a._ac = new (window.AudioContext || window.webkitAudioContext)()); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = [330, 392, 494, 587][k]; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.15, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35); o.start(); o.stop(ac.currentTime + .36); } catch(e) {} };
      const draw = () => { a.bg('#1d1d22', '#2b2b33'); pad.forEach(([x, y], k) => { ctx.globalAlpha = lit === k ? 1 : .35; a.rr(x, y, 130, 130, 26, C[k]); }); ctx.globalAlpha = 1; a.text(score, W / 2, 175, 26); };
      const play = async () => { showing = true; await new Promise(r => setTimeout(r, 500)); for (const k of seq) { if (!a.alive()) return; lit = k; tone(k); draw(); await new Promise(r => setTimeout(r, 420)); lit = -1; draw(); await new Promise(r => setTimeout(r, 170)); } showing = false; i = 0; };
      const add = () => { seq.push(Math.floor(Math.random() * 4)); play(); };
      a.cv.onpointerdown = e => { if (showing) return; const p = a.pos(e), k = pad.findIndex(([x, y]) => p.x > x && p.x < x + 130 && p.y > y && p.y < y + 130); if (k < 0) return;
        lit = k; tone(k); draw(); setTimeout(() => { lit = -1; draw(); }, 180);
        if (k !== seq[i]) { vibrate(80); a.over(score); return; } i++; if (i === seq.length) { score = seq.length; vibrate(15); add(); } };
      draw(); add(); } }); } }); })();


// ---- a-tugla.js ----
;(() => { LILY.register('a-tugla', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'tugla', title:'🏓 Tuğla Kır', intro:'Raketi parmağınla kaydır, topu kaçırma', help:'Raketi sürükle. Tuğlalar bitince yeni seviye gelir. 3 canın var.',
    start(a){ const { W, H, ctx } = a; let px = W / 2, bx, by, vx, vy, lives = 3, score = 0, lvl = 1, bricks = [], stuck = true;
      const mk = () => { bricks = []; const cols = 7, rows = 4 + Math.min(4, lvl), bw = (W - 20) / cols; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) bricks.push({ x:10 + c * bw, y:50 + r * 20, w:bw - 4, h:15, hp:r < lvl - 1 ? 2 : 1, col:`hsl(${330 - r * 22},85%,${62 - r * 3}%)` }); };
      const reset = () => { bx = px; by = H - 46; const sp = 4 + lvl * .4; vx = sp * .6 * (Math.random() < .5 ? -1 : 1); vy = -sp; stuck = true; };
      mk(); reset();
      a.cv.onpointermove = a.cv.onpointerdown = e => { px = Math.max(30, Math.min(W - 30, a.pos(e).x)); if (e.type === 'pointerdown') stuck = false; };
      a.loop(dt => {
        if (stuck) { bx = px; by = H - 46; } else { bx += vx * dt; by += vy * dt; }
        if (bx < 7 || bx > W - 7) { vx = -vx; bx = Math.max(7, Math.min(W - 7, bx)); } if (by < 7) { vy = Math.abs(vy); }
        if (by > H - 40 && by < H - 28 && Math.abs(bx - px) < 36 && vy > 0) { vy = -Math.abs(vy); vx = (bx - px) / 36 * 6; vibrate(4); }
        if (by > H + 10) { lives--; vibrate(40); if (!lives) { a.over(score); return false; } reset(); }
        for (const b of bricks) if (b.hp > 0 && bx > b.x - 6 && bx < b.x + b.w + 6 && by > b.y - 6 && by < b.y + b.h + 6) { b.hp--; score += 10; vy = -vy; break; }
        if (bricks.every(b => b.hp <= 0)) { lvl++; mk(); reset(); }
        a.bg('#1b1035', '#3b1a5c'); bricks.forEach(b => { if (b.hp > 0) a.rr(b.x, b.y, b.w, b.h, 4, b.hp > 1 ? '#fff' : b.col); });
        a.rr(px - 34, H - 30, 68, 10, 5, '#ff6aa8'); ctx.font = '16px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💗', bx, by);
        a.text(score, W / 2, 24, 20); ctx.font = '13px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('❤'.repeat(lives) + '  Sv ' + lvl, 8, 24);
      }); } }); } }); })();


// ---- a-uzay.js ----
;(() => { LILY.register('a-uzay', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'uzay', title:'🚀 Uzay Savaşı', intro:'Gemiyi kaydır, ateş otomatik', help:'Kalp toplarsan can kazanırsın. 3 kez vurulursan biter.',
    start(a){ const { W, H, ctx } = a; let sx = W / 2, shots = [], foes = [], hearts = [], stars = Array.from({ length:40 }, () => ({ x:Math.random() * W, y:Math.random() * H, s:Math.random() * 2 + .5 })), t = 0, score = 0, lives = 3, inv = 0;
      a.cv.onpointermove = a.cv.onpointerdown = e => { sx = Math.max(16, Math.min(W - 16, a.pos(e).x)); };
      a.loop(dt => { t += dt; if (inv > 0) inv -= dt;
        if (Math.floor(t) % 9 === 0 && Math.floor(t - dt) % 9 !== 0) shots.push({ x:sx, y:H - 50 });
        if (Math.random() < .025 * dt + Math.min(.03, score / 8000)) foes.push({ x:20 + Math.random() * (W - 40), y:-20, v:1.2 + Math.random() * 1.4 + Math.min(2, score / 600), e:['👾', '🛸', '☄️'][Math.floor(Math.random() * 3)] });
        if (Math.random() < .002 * dt) hearts.push({ x:20 + Math.random() * (W - 40), y:-20 });
        shots.forEach(s => s.y -= 8 * dt); foes.forEach(f => f.y += f.v * dt); hearts.forEach(h => h.y += 1.6 * dt); stars.forEach(s => { s.y += s.s * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
        for (const f of foes) for (const s of shots) if (!f.dead && !s.dead && Math.abs(f.x - s.x) < 18 && Math.abs(f.y - s.y) < 18) { f.dead = s.dead = true; score += 10; }
        for (const f of foes) if (!f.dead && Math.abs(f.x - sx) < 22 && Math.abs(f.y - (H - 40)) < 22 && inv <= 0) { f.dead = true; lives--; inv = 60; vibrate(60); if (!lives) { a.over(score); return false; } }
        for (const h of hearts) if (!h.dead && Math.abs(h.x - sx) < 24 && Math.abs(h.y - (H - 40)) < 24) { h.dead = true; lives = Math.min(5, lives + 1); vibrate(15); }
        foes.forEach(f => { if (!f.dead && f.y > H + 20) f.dead = true; });
        shots = shots.filter(s => !s.dead && s.y > -10); foes = foes.filter(f => !f.dead); hearts = hearts.filter(h => !h.dead && h.y < H + 20);
        a.bg('#05051a', '#1a0b33'); ctx.fillStyle = '#fff'; stars.forEach(s => ctx.fillRect(s.x, s.y, s.s, s.s));
        ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; foes.forEach(f => ctx.fillText(f.e, f.x, f.y)); hearts.forEach(h => ctx.fillText('💗', h.x, h.y));
        ctx.fillStyle = '#ffd23f'; shots.forEach(s => ctx.fillRect(s.x - 2, s.y - 8, 4, 12));
        if (!(inv > 0 && Math.floor(inv / 5) % 2)) ctx.fillText('🚀', sx, H - 40);
        a.text(score, W / 2, 26, 22); ctx.font = '14px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#ff6aa8'; ctx.fillText('❤'.repeat(lives), 8, 26); }); } }); } }); })();


// ---- a-yaris.js ----
;// Canlı Araba Yarışı: ikiniz aynı pisti (aynı engeller) sürersiniz; çarpınca yavaşlarsınız. 3000 m'yi ilk bitiren kazanır. Rakibin ilerlemesi üstte görünür.
(() => { LILY.register('a-yaris', { open:async () => { const { live } = await loadMod('a-live');
  const FIN = 3000; let loc = null, sendT = null, hostT = null;
  live({ id:'yaris', title:'🏁 Canlı Araba Yarışı', help:'Soluna/sağına dokunarak şerit değiştir. Çarpınca 1,5 sn yavaşlarsın. 3000 m\'yi ilk geçen kazanır.', W:320, H:480,
    init:() => ({ seed:Math.floor(Math.random() * 1e9), pos:{ arda:0, yagmur:0 }, fin:null }),
    pill:st => `🏁 ${nameOf('arda')} ${Math.round(((st.pos || {}).arda || 0))} m · ${nameOf('yagmur')} ${Math.round(((st.pos || {}).yagmur || 0))} m`,
    mount(a){ loc = { lane:1, x:a.W / 2, dist:0, slow:0, seed:null, objs:[], done:false };
      a.cv.onpointerdown = e => { if (a.st.phase !== 'play') return; const p = a.pos(e); loc.lane = Math.max(0, Math.min(2, loc.lane + (p.x < a.W / 2 ? -1 : 1))); vibrate(5); };
      sendT = setInterval(() => { if (a.st.phase === 'play' && loc && !loc.done) a.set('pos/' + ME, Math.round(loc.dist)); }, 250);
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const p = st.pos || {}; const f = ['arda', 'yagmur'].filter(u => (p[u] || 0) >= FIN); if (f.length) a.finish(f.length === 2 ? ((st.fin || {}).arda <= (st.fin || {}).yagmur ? 'arda' : 'yagmur') : f[0]); }, 200);
    },
    frame(a, st){ const { W, H, ctx } = a, LW = W / 3, lx = l => LW * l + LW / 2;
      if (st.phase !== 'play') { a.bg('#2b2d42', '#1b1c2b'); return; }
      if (loc.seed !== st.seed) { loc = Object.assign(loc, { seed:st.seed, dist:0, objs:[], done:false, lane:1, x:W / 2 }); let s = st.seed; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
        for (let d = 300; d < FIN; d += 110 + rnd() * 120) loc.objs.push({ d, l:Math.floor(rnd() * 3) }); }
      const now = performance.now(), dt = loc.lt ? Math.min(50, now - loc.lt) / 16.67 : 1; loc.lt = now;
      if (!loc.done) { const sp = loc.slow > now ? 2.5 : Math.min(9, 5 + loc.dist / 700); loc.dist += sp * dt * 1.6; loc.x += (lx(loc.lane) - loc.x) * Math.min(1, .35 * dt);
        for (const o of loc.objs) if (!o.hit && Math.abs(o.d - loc.dist - 90) < 40 && Math.abs(lx(o.l) - loc.x) < 34) { o.hit = true; loc.slow = now + 1500; vibrate([60, 30, 60]); }
        if (loc.dist >= FIN) { loc.done = true; a.set('pos/' + ME, FIN); a.set('fin/' + ME, a.snow()); } }
      ctx.fillStyle = '#3b3f46'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#58b368'; ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H);
      const off = (loc.dist * 1.6) % 60; ctx.fillStyle = '#fff'; for (let i = 1; i < 3; i++) for (let y = -60 + off; y < H; y += 60) ctx.fillRect(LW * i - 3, y, 6, 30);
      loc.objs.forEach(o => { const y = H - 90 - (o.d - loc.dist - 90) * 1.6 - 90; if (y < -60 || y > H + 60 || o.hit) return; a.rr(lx(o.l) - 18, y - 30, 36, 60, 9, '#8a8f98'); });
      if (FIN - loc.dist < 500) { const y = H - 180 - (FIN - loc.dist) * 1.6; for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#000' : '#fff'; ctx.fillRect(i * 20, y, 20, 12); } }
      a.rr(loc.x - 20, H - 124, 40, 68, 10, loc.slow > now ? '#999' : (ME === 'arda' ? '#ff8c00' : '#7d5cff'));
      const p = st.pos || {}; ['arda', 'yagmur'].forEach((u, i) => { a.rr(14, 14 + i * 16, W - 28, 10, 5, 'rgba(255,255,255,.2)'); a.rr(14, 14 + i * 16, (W - 28) * Math.min(1, (u === ME ? loc.dist : p[u] || 0) / FIN), 10, 5, u === 'arda' ? '#ff8c00' : '#7d5cff'); });
      ctx.font = '11px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(nameOf('arda') + ' / ' + nameOf('yagmur'), 16, 52);
      if (loc.done) a.text('Bitirdin! 🏁', W / 2, H / 2, 30);
    },
    cleanup(){ clearInterval(sendT); clearInterval(hostT); loc = null; } }); } }); })();


// ---- a-yilan2.js ----
;// Yılan İkili (canlı): aynı tahtada iki yılan. Duvara, kendine ya da diğer yılana çarpan kaybeder; 12 elma yiyen kazanır.
(() => { LILY.register('a-yilan2', { open:async () => { const { live } = await loadMod('a-live');
  const C = 16, Rr = 22, S = 20; let hostT = null, loc = null, sx = 0, sy = 0;
  const D = { u:[0, -1], d:[0, 1], l:[-1, 0], r:[1, 0] }, OPP = { u:'d', d:'u', l:'r', r:'l' };
  live({ id:'yilan2', title:'🐍 Yılan İkili', help:'Kaydırarak yön ver. Duvara, kendine ya da rakibine çarpma! 12 elma yiyen kazanır.', W:C * S, H:Rr * S,
    init:() => ({ sn:{ arda:[[3, 17], [3, 18], [3, 19]], yagmur:[[12, 4], [12, 3], [12, 2]] }, dir:{ arda:'u', yagmur:'d' }, food:[8, 11], eat:{ arda:0, yagmur:0 } }),
    pill:st => `🍎 ${nameOf('arda')} ${(st.eat || {}).arda || 0} – ${(st.eat || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){
      const setDir = d => { const cur = (a.st.dir || {})[ME]; if (d && d !== OPP[cur]) a.set('dir/' + ME, d); };
      a.cv.onpointerdown = e => { sx = e.clientX; sy = e.clientY; }; a.cv.onpointerup = e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); };
      a.cv.style.touchAction = 'none';
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') { loc = null; return; } if (!loc) loc = JSON.parse(JSON.stringify({ sn:st.sn, food:st.food, eat:st.eat || { arda:0, yagmur:0 } }));
        const dir = st.dir || {}, heads = {}; let dead = [];
        ['arda', 'yagmur'].forEach(u => { const s = loc.sn[u], [dx, dy] = D[dir[u] || 'u'], h = [s[0][0] + dx, s[0][1] + dy]; heads[u] = h; });
        ['arda', 'yagmur'].forEach(u => { const h = heads[u], o = u === 'arda' ? 'yagmur' : 'arda'; if (h[0] < 0 || h[0] >= C || h[1] < 0 || h[1] >= Rr) dead.push(u);
          else if (loc.sn[u].slice(0, -1).some(p => p[0] === h[0] && p[1] === h[1]) || loc.sn[o].some(p => p[0] === h[0] && p[1] === h[1]) || (heads[o][0] === h[0] && heads[o][1] === h[1])) dead.push(u); });
        if (dead.length) { a.upd({ sn:loc.sn }); a.finish(dead.length === 2 ? null : (dead[0] === 'arda' ? 'yagmur' : 'arda')); loc = null; return; }
        ['arda', 'yagmur'].forEach(u => { const s = loc.sn[u]; s.unshift(heads[u]); if (heads[u][0] === loc.food[0] && heads[u][1] === loc.food[1]) { loc.eat[u]++; let f; do { f = [Math.floor(Math.random() * C), Math.floor(Math.random() * Rr)]; } while ([...loc.sn.arda, ...loc.sn.yagmur].some(p => p[0] === f[0] && p[1] === f[1])); loc.food = f; } else s.pop(); });
        a.upd({ sn:loc.sn, food:loc.food, eat:loc.eat });
        const w = ['arda', 'yagmur'].find(u => loc.eat[u] >= 12); if (w) { a.finish(w); loc = null; } }, 160);
    },
    frame(a, st){ const { ctx, W, H } = a; a.bg('#10261a', '#16361f'); ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < C; x++) for (let y = 0; y < Rr; y++) if ((x + y) % 2) ctx.fillRect(x * S, y * S, S, S);
      const sn = st.sn || {}; [['arda', '#7aa2ff'], ['yagmur', '#ff6aa8']].forEach(([u, c]) => (sn[u] || []).forEach((p, i) => a.rr(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2, i ? 5 : 8, i ? c : '#fff')));
      if (st.food) { ctx.font = '16px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🍎', st.food[0] * S + S / 2, st.food[1] * S + S / 2 + 1); } },
    cleanup(){ clearInterval(hostT); loc = null; } }); } }); })();


// ---- a-zipla.js ----
;(() => { LILY.register('a-zipla', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'zipla', title:'🦘 Zıpla', intro:'Ekranın soluna/sağına basılı tut', help:'Platformlara zıplayarak yüksel. Düşersen biter.',
    start(a){ const { W, H, ctx } = a; let x = W / 2, y = H - 80, vy = -9, vx = 0, plats = [], cam = 0, score = 0, dir = 0;
      for (let i = 0; i < 9; i++) plats.push({ x:i ? Math.random() * (W - 60) : W / 2 - 40, y:H - 20 - i * 55, w:i ? 60 : 80, m:0 });
      a.cv.onpointerdown = e => { dir = a.pos(e).x < W / 2 ? -1 : 1; }; a.cv.onpointerup = a.cv.onpointerleave = () => { dir = 0; };
      a.loop(dt => { vx += (dir * .55 - vx * .12) * dt; x += vx * dt; if (x < -10) x = W + 10; if (x > W + 10) x = -10; vy += .32 * dt; y += vy * dt;
        if (vy > 0) for (const p of plats) if (x > p.x - 8 && x < p.x + p.w + 8 && y > p.y - 14 && y < p.y + 4) { vy = -9.6; vibrate(4); }
        plats.forEach(p => { if (p.m) { p.x += p.m * dt; if (p.x < 0 || p.x > W - p.w) p.m = -p.m; } });
        if (y < H / 2 - cam) { const d = H / 2 - cam - y; cam += d; score = Math.max(score, Math.floor(cam / 10)); }
        plats = plats.filter(p => p.y + cam < H + 20); while (plats.length < 9) { const top = Math.min(...plats.map(p => p.y)); plats.push({ x:Math.random() * (W - 60), y:top - 50 - Math.random() * Math.min(40, score / 20), w:Math.max(38, 60 - score / 50), m:Math.random() < Math.min(.4, score / 600) ? 1.2 : 0 }); }
        if (y + cam > H + 30) { a.over(score); return false; }
        a.bg('#b9e6ff', '#fff3f8'); ctx.save(); ctx.translate(0, cam); plats.forEach(p => a.rr(p.x, p.y, p.w, 10, 5, p.m ? '#7d5cff' : '#2e9d57'));
        ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('🐰', x, y + 4); ctx.restore(); a.text(score, W / 2, 30, 26); }); } }); } }); })();

