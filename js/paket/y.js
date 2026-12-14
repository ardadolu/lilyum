// Lilyum modül paketi: y-* (6 modül). tools/paketle.py ile üretildi.

// ---- y-canli.js ----
;// 3.5 — Canlı birlikte: YouTube odası (senkron + canlı yorum + tepkiler + izleme anısı), ortak çizim tahtası, birlikte nefes,
// uyku/ortam sesleri (senkron), ortak mum, ele ele ekranı, kayan yıldız dileği, uzaktan yürüyüş, birlikte spor, uzaktan yemek.
(() => {
  let OFF = 0; try { db.ref('.info/serverTimeOffset').on('value', s => { OFF = +s.val() || 0; }); } catch(e) {}
  const snow = () => Date.now() + OFF;
  const N = u => esc(nameOf(u));
  const ping = (t, b) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, { force:true });

  // ============ YouTube Odası ============
  function izle(){
    openPage('📺 Birlikte İzle', async (body, onClean) => {
      const ref = R('izle'); let st = {}, P = null, ready = false, applying = false, alive = true, chat = {}, sess = null;
      body.innerHTML = `<div class="row2"><input id="izQ" placeholder="YouTube linki ya da ara"><button class="btn pink" id="izGo">▶</button><button class="btn sec" id="izQA">＋ Sıra</button></div><div id="izQL" class="small mut"></div>
        <div class="iz-wrap"><div id="izP"></div><div class="iz-rx" id="izRx"></div></div>
        <div class="iz-bar"><span id="izSt" class="mut small">Video seç — ikinizde aynı anda oynar</span><span class="iz-emo">${['❤️', '😂', '😮', '😭', '🔥', '👏'].map(e => `<button data-rx="${e}">${e}</button>`).join('')}</span></div>
        <div class="iz-chat" id="izC"></div><div class="row2"><input id="izM" maxlength="200" placeholder="Canlı yorum…"><button class="btn sec" id="izS">Gönder</button></div>
        <div class="section-title">İzleme anıları</div><div id="izA"></div>`;
      onClean(() => { alive = false; try { P && P.destroy(); } catch(e) {} ref.off(); });
      const posNow = () => st.playing ? (st.pos || 0) + (snow() - (st.at || snow())) / 1000 : (st.pos || 0);
      const write = (playing, pos) => { if (applying) return; ref.update({ playing, pos, at:snow(), by:ME }); };
      const apply = () => { if (!P || !ready || !st.vid) return; applying = true;
        try { const cur = P.getVideoData ? P.getVideoData().video_id : null; if (cur !== st.vid) P.loadVideoById(st.vid, posNow()); else { if (Math.abs(P.getCurrentTime() - posNow()) > 1.5) P.seekTo(posNow(), true); st.playing ? P.playVideo() : P.pauseVideo(); } } catch(e) {}
        setTimeout(() => applying = false, 700); $('#izSt', body).textContent = st.title ? '🎬 ' + st.title : ''; };
      try { await loadYT(); } catch(e) { toast('YouTube yüklenemedi'); return; }
      if (!alive) return;
      P = new YT.Player($('#izP', body), { height:'100%', width:'100%', playerVars:{ playsinline:1, rel:0, modestbranding:1 }, events:{
        onReady:() => { ready = true; apply(); },
        onStateChange:e => { if (applying || !st.vid) return; if (e.data === 1) write(true, P.getCurrentTime()); else if (e.data === 2) write(false, P.getCurrentTime());
          else if (e.data === 0) { write(false, 0); ref.child('anilar').push({ vid:st.vid, title:st.title || '', n:Object.keys(chat).length, ts:Date.now() }); const q = Object.entries(st.q || {}).sort((x, y) => x[1].ts - y[1].ts)[0]; if (q) { ref.child('q/' + q[0]).remove(); ref.update({ vid:q[1].vid, title:q[1].title || '', pos:0, playing:true, at:snow(), by:ME, sess:q[1].vid + '_' + Date.now().toString(36) }); } } } } });
      const go = async () => { const q = $('#izQ', body).value.trim(); if (!q) return; const id = await resolveToYt(q); if (!id) return;
        let title = ''; try { const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); title = ((await r.json()) || {}).title || ''; } catch(e) {}
        sess = id + '_' + Date.now().toString(36); ref.update({ vid:id, title, pos:0, playing:true, at:snow(), by:ME, sess }); ping('📺 Birlikte izleyelim', `${nameOf(ME)} bir video açtı: ${title || 'YouTube'}`); $('#izQ', body).value = ''; };
      body.onclick = e => { const t = e.target;
        if (t.id === 'izGo') go();
        if (t.id === 'izQA') { (async () => { const q = $('#izQ', body).value.trim(); if (!q) return; const id = await resolveToYt(q); if (!id) return; let title = ''; try { title = ((await (await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))).json()) || {}).title || ''; } catch(e) {} ref.child('q').push({ vid:id, title, by:ME, ts:Date.now() }); $('#izQ', body).value = ''; toast('➕ Sıraya eklendi'); })(); }
        if (t.id === 'izS') { const v = $('#izM', body).value.trim(); if (!v || !st.sess) return; ref.child('chat/' + st.sess).push({ by:ME, v:v.slice(0, 200), t:Math.round(posNow()), ts:Date.now() }); $('#izM', body).value = ''; }
        const rx = t.closest('[data-rx]'); if (rx) { ref.child('rx').set({ e:rx.dataset.rx, by:ME, id:Math.random().toString(36).slice(2), ts:snow() }); vibrate(8); } };
      $('#izM', body).onkeydown = e => { if (e.key === 'Enter') $('#izS', body).click(); };
      const fly = e => { const el = document.createElement('span'); el.className = 'iz-fly'; el.textContent = e; el.style.left = (10 + Math.random() * 75) + '%'; $('#izRx', body).appendChild(el); setTimeout(() => el.remove(), 2200); };
      let lastRx = null, chatRef = null;
      ref.on('value', s => { const v = s.val() || {}; const newSess = v.sess !== st.sess; st = v; apply();
        if (v.rx && v.rx.id !== lastRx && snow() - v.rx.ts < 5000) { lastRx = v.rx.id; fly(v.rx.e); }
        if (newSess) { if (chatRef) chatRef.off(); chat = {}; if (v.sess) { chatRef = ref.child('chat/' + v.sess); chatRef.limitToLast(80).on('value', c => { chat = c.val() || {}; const C = $('#izC', body); if (!C) return;
          C.innerHTML = Object.values(chat).sort((a, b) => a.ts - b.ts).map(x => `<div class="iz-m ${x.by === ME ? 'me' : ''}"><small>${Math.floor(x.t / 60)}:${String(x.t % 60).padStart(2, '0')}</small> <b>${N(x.by)}</b> ${esc(x.v)}</div>`).join(''); C.scrollTop = C.scrollHeight; }); } }
        const QL = $('#izQL', body); if (QL) { const q = Object.values(v.q || {}).sort((x, y) => x.ts - y.ts); QL.innerHTML = q.length ? '🎶 Sırada: ' + q.map(x => esc(x.title || x.vid) + ' (' + N(x.by) + ')').join(' → ') : ''; }
        const A = $('#izA', body); if (A) A.innerHTML = Object.values(v.anilar || {}).sort((a, b) => b.ts - a.ts).slice(0, 15).map(x => `<div class="cs-it"><span>🎬 ${esc(x.title || x.vid)}</span><small class="mut">${x.n} yorum · ${new Date(x.ts).toLocaleDateString('tr-TR')}</small></div>`).join('') || '<p class="mut small">Video bitince burada anı olarak kalır</p>'; });
      onClean(() => { if (chatRef) chatRef.off(); });
    });
  }

  // ============ Ortak Çizim Tahtası ============
  function tahta(){
    openPage('🎨 Ortak Çizim Tahtası', (body, onClean) => {
      const ref = R('tahta/strokes'); const COL = ['#111', '#ff4f8b', '#2f7ae5', '#2e9d57', '#f5b301', '#7d5cff', '#fff']; let col = ME === 'arda' ? '#2f7ae5' : '#ff4f8b', w = 4, cur = null;
      body.innerHTML = `<div class="tt-tools">${COL.map(c => `<button data-c="${c}" style="background:${c}" class="${c === col ? 'on' : ''}"></button>`).join('')}<button data-w="3">•</button><button data-w="8">●</button><button id="ttClr">🧹</button><button id="ttSave">💾</button></div>
        <div class="arc-wrap" data-noswipe><canvas id="ttC" style="background:#fffdf7;touch-action:none"></canvas></div><p class="mut small center">İkiniz aynı anda çizin, her çizgi anında karşıda görünür.</p>`;
      const cv = $('#ttC', body), W = 360, H = 480, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = '100%'; cv.style.aspectRatio = W + '/' + H; const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr); ctx.lineCap = ctx.lineJoin = 'round';
      const drawS = s => { const p = s.p || []; if (!p.length) return; ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); if (p.length === 2) ctx.lineTo(p[0] + .1, p[1]); ctx.stroke(); };
      const redraw = all => { ctx.clearRect(0, 0, W, H); Object.values(all).forEach(drawS); if (cur) drawS(cur); };
      let all = {}; const pos = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)]; };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); cur = { c:col, w, p:pos(e), by:ME }; };
      cv.onpointermove = e => { if (!cur) return; const [x, y] = pos(e); const p = cur.p; if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < 2) return; p.push(x, y); drawS({ c:cur.c, w:cur.w, p:p.slice(-4) }); };
      cv.onpointerup = () => { if (!cur) return; if (cur.p.length > 600) cur.p = cur.p.slice(0, 600); ref.push(cur); cur = null; };
      body.onclick = e => { const t = e.target; const c = t.closest('[data-c]'); if (c) { col = c.dataset.c; body.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b === c)); }
        const ww = t.closest('[data-w]'); if (ww) w = +ww.dataset.w;
        if (t.id === 'ttClr') armOnce(t, () => ref.remove());
        if (t.id === 'ttSave') { const a = document.createElement('a'); const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; const tc = tmp.getContext('2d'); tc.fillStyle = '#fffdf7'; tc.fillRect(0, 0, tmp.width, tmp.height); tc.drawImage(cv, 0, 0); a.href = tmp.toDataURL('image/png'); a.download = 'cizimimiz.png'; a.click(); } };
      const cb = ref.limitToLast(400).on('value', s => { all = s.val() || {}; redraw(all); }); onClean(() => ref.off('value', cb));
    });
  }

  // ============ Birlikte Nefes ============
  function nefes(){
    openPage('🫁 Birlikte Nefes', (body, onClean) => {
      const ref = R('nefes/here'); let here = {}, raf = null;
      body.innerHTML = `<p class="mut small center">4 saniye al, 4 tut, 6 ver. İkinizde de aynı anda ilerler.</p><div class="nf-wrap"><div class="nf-c" id="nfC"></div><b id="nfT"></b></div><p class="center" id="nfW"></p>`;
      const me = R('nefes/here/' + ME); me.set(snow()); const hb = setInterval(() => me.set(snow()), 10000); me.onDisconnect().remove();
      const tick = () => { const t = (snow() / 1000) % 14; let ph, sc; if (t < 4) { ph = 'Nefes al'; sc = .55 + t / 4 * .45; } else if (t < 8) { ph = 'Tut'; sc = 1; } else { ph = 'Nefes ver'; sc = 1 - (t - 8) / 6 * .45; }
        const c = $('#nfC', body); if (!c) return; c.style.transform = `scale(${sc})`; $('#nfT', body).textContent = ph; raf = requestAnimationFrame(tick); };
      tick();
      const cb = ref.on('value', s => { here = s.val() || {}; const on = here[PARTNER] && snow() - here[PARTNER] < 25000; $('#nfW', body).innerHTML = on ? `💞 ${N(PARTNER)} da şu an seninle nefes alıyor` : `<button class="btn sec" id="nfCall">📣 ${N(PARTNER)}'ı çağır</button>`; const b = $('#nfCall', body); if (b) b.onclick = () => { ping('🫁 Birlikte nefes', `${nameOf(ME)} seninle nefes egzersizi yapmak istiyor`); toast('📣'); }; });
      onClean(() => { cancelAnimationFrame(raf); clearInterval(hb); me.remove(); ref.off('value', cb); });
    });
  }

  // ============ Ortam / Uyku Sesleri (sentez, senkron) ============
  let AC = null, NODES = null;
  function noise(kind){ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const len = AC.sampleRate * 4, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (kind === 'kahve' || kind === 'dalga' || kind === 'yagmur') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w * .5;
      if (kind === 'somine' && Math.random() < .0009) d[i] += (Math.random() - .5) * 2.5; if (kind === 'yagmur' && Math.random() < .002) d[i] += (Math.random() - .5) * .8; }
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; const g = AC.createGain(); g.gain.value = kind === 'beyaz' ? .12 : .5;
    const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = { yagmur:2800, dalga:900, somine:1600, beyaz:9000, kahve:700 }[kind] || 2000;
    src.connect(f); f.connect(g); g.connect(AC.destination);
    if (kind === 'dalga') { const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = .12; lg.gain.value = .35; lfo.connect(lg); lg.connect(g.gain); lfo.start(); NODES = { src, g, lfo }; } else NODES = { src, g };
    src.start(); }
  const stopNoise = () => { try { NODES && NODES.src.stop(); NODES && NODES.lfo && NODES.lfo.stop(); } catch(e) {} NODES = null; };
  function sesler(){
    openPage('🌧️ Uyku & Ortam Sesleri', (body, onClean) => {
      const ref = R('sesler'); let st = {}, playing = null; const S = [['yagmur', '🌧️', 'Yağmur'], ['dalga', '🌊', 'Dalga'], ['somine', '🔥', 'Şömine'], ['beyaz', '🌫️', 'Beyaz gürültü'], ['kahve', '☕', 'Uzak uğultu']];
      const draw = () => { body.innerHTML = `<p class="mut small center">Biriniz açınca ikinizde de çalar (uygulama açıkken). Uyku zamanlayıcısıyla birlikte kapanır.</p><div class="bh-seeds">${S.map(([k, e, t]) => `<button data-s="${k}" class="${st.k === k && st.on ? 'on' : ''}"><span>${e}</span><b>${t}</b></button>`).join('')}</div>
        <div class="row2" style="margin-top:10px">${[15, 30, 60].map(m => `<button class="btn sec" data-tm="${m}">⏲ ${m} dk</button>`).join('')}<button class="btn sec" id="ssOff">⏹ Kapat</button></div>
        <p class="center small">${st.on ? `${S.find(x => x[0] === st.k)?.[1] || ''} Çalıyor${st.until ? ' · ' + new Date(st.until).toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' }) + '\'de kapanır' : ''} (${N(st.by)} açtı)` : 'Kapalı'}</p>`; };
      const sync = () => { const want = st.on && (!st.until || snow() < st.until) ? st.k : null; if (want !== playing) { stopNoise(); playing = null; if (want) { try { noise(want); playing = want; } catch(e) {} } } };
      body.onclick = e => { const t = e.target; const s = t.closest('[data-s]'); if (s) { ref.set({ k:s.dataset.s, on:true, by:ME, until:st.until && st.until > snow() ? st.until : null }); ping('🌧️ Ortam sesi', `${nameOf(ME)} birlikte dinlemek için ses açtı`); }
        const tm = t.closest('[data-tm]'); if (tm) ref.update({ until:snow() + tm.dataset.tm * 60000 }); if (t.id === 'ssOff') ref.update({ on:false }); };
      const iv = setInterval(sync, 5000);
      const cb = ref.on('value', s => { st = s.val() || {}; draw(); sync(); }); onClean(() => { ref.off('value', cb); clearInterval(iv); stopNoise(); playing = null; });
    });
  }

  // ============ Ortak Mum / Ele Ele / Dilek ============
  function mum(){
    openPage('🕯️ Ortak Mum', (body, onClean) => { const ref = R('mum'); let st = {};
      const draw = () => { const lit = !!st.lit, bl = st.blow || {}; body.innerHTML = `<div class="mm-wrap ${lit ? 'lit' : ''}"><div class="mm-flame"></div><div class="mm-candle"></div></div>
        <p class="center">${lit ? `🕯️ ${N(st.by)} yaktı · ${new Date(st.ts).toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' })}` : 'Mum sönük'}</p>
        ${lit ? `<button class="btn sec full" id="mmB">${bl[ME] ? '✅ Üfledin — ' + N(PARTNER) + ' bekleniyor' : '🌬️ Üfle (ikiniz de üfleyince söner)'}</button>` : '<button class="btn pink full" id="mmL">🔥 Mumu yak (bir dilek tut)</button>'}`; };
      body.onclick = e => { if (e.target.id === 'mmL') { ref.set({ lit:true, by:ME, ts:Date.now() }); ping('🕯️ Mum yandı', `${nameOf(ME)} sizin için bir mum yaktı`); }
        if (e.target.id === 'mmB') { ref.child('blow/' + ME).set(Date.now()); if ((st.blow || {})[PARTNER]) { ref.set({ lit:false }); confetti(['✨', '💫'], 20); } } };
      const cb = ref.on('value', s => { st = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }
  function elele(){
    openPage('🤲 Ele Ele', (body, onClean) => { const ref = R('elele'); let st = {}, down = false, hb = null;
      body.innerHTML = `<p class="mut small center">Parmağını ekrana bas ve tut. ${N(PARTNER)} da aynı anda tutunca kalpleriniz atar 💓</p><div class="ee-pad" id="eeP" data-noswipe><span id="eeT">🤍</span></div>`;
      const pad = $('#eeP', body);
      const set = on => { down = on; ref.child(ME).set(on ? snow() : null); clearInterval(hb); if (on) hb = setInterval(() => ref.child(ME).set(snow()), 1500); };
      pad.onpointerdown = e => { e.preventDefault(); set(true); }; pad.onpointerup = pad.onpointercancel = pad.onpointerleave = () => set(false);
      let beat = null;
      const cb = ref.on('value', s => { st = s.val() || {}; const other = st[PARTNER] && snow() - st[PARTNER] < 3500, both = down && other; pad.classList.toggle('both', both); pad.classList.toggle('other', !!other && !down);
        $('#eeT', body).textContent = both ? '💓' : other ? '👆 ' + nameOf(PARTNER) + ' tutuyor' : down ? '🤍 bekleniyor…' : '🤍';
        clearInterval(beat); if (both) { vibrate([60, 120, 60]); beat = setInterval(() => vibrate([60, 120, 60]), 1000); } });
      onClean(() => { set(false); clearInterval(beat); ref.off('value', cb); }); }); }
  function dilek(){
    openPage('🌠 Aynı Gökyüzü Dileği', (body, onClean) => { const ref = R('dilek'); let st = {}, shown = null;
      const draw = () => { const cur = st.cur || {}, w = cur.w || {}; body.innerHTML = `<div class="dl-sky" id="dlS"></div>
        ${cur.at ? (w[ME] ? `<p class="center">✅ Dileğini tuttun${w[PARTNER] ? ' · İkiniz de tuttunuz 💫' : ' · ' + N(PARTNER) + ' bekleniyor'}</p>${w[ME] && w[PARTNER] ? '<p class="mut small center">Dilekler gizli kalır; gerçekleşince birbirinize anlatın 🤫</p>' : ''}` : '<textarea id="dlT" rows="2" maxlength="200" placeholder="Dileğin (sadece sen göreceksin)"></textarea><button class="btn pink full" id="dlW">Dileğimi tuttum ✨</button>') : ''}
        <button class="btn sec full" id="dlGo" style="margin-top:8px">🌠 Yıldız kaydır (ikinizde aynı anda)</button>`;
        if (cur.at && cur.at !== shown && snow() - cur.at < 8000) { shown = cur.at; const s = document.createElement('i'); s.className = 'dl-star'; $('#dlS', body).appendChild(s); vibrate(30); } };
      body.onclick = e => { if (e.target.id === 'dlGo') { ref.set({ cur:{ at:snow(), by:ME } }); ping('🌠 Kayan yıldız!', 'Hemen dilek tut ✨'); }
        if (e.target.id === 'dlW') { const v = $('#dlT', body).value.trim(); R('dilekGizli/' + ME).push({ v, ts:Date.now() }); ref.child('cur/w/' + ME).set(true); } };
      const cb = ref.on('value', s => { st = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ============ Uzaktan Yürüyüş / Birlikte Spor / Uzaktan Yemek ============
  function yuruyus(){
    openPage('🚶 Uzaktan Yürüyüş', (body, onClean) => { const ref = R('yuruyus'); let st = {}, wid = null, last = null, dist = 0, t0 = 0, iv = null;
      const draw = () => { body.innerHTML = `<p class="mut small center">Aynı anda yürüyüşe çıkın; süre ve mesafe canlı karşılaştırılır. Konum sadece mesafe için kullanılır, kaydedilmez.</p>
        ${['arda', 'yagmur'].map(u => { const x = st[u] || {}; const on = x.on && snow() - (x.ts || 0) < 60000; return `<div class="card"><div class="card-h"><b>${N(u)}</b><small class="${on ? '' : 'mut'}">${on ? '🟢 Yürüyor' : '⚪'}</small></div><div class="y-big">${((x.m || 0) / 1000).toFixed(2)} km</div><small class="mut">${Math.floor((x.s || 0) / 60)} dk</small></div>`; }).join('')}
        <button class="btn ${wid ? 'sec' : 'pink'} full" id="ywGo">${wid ? '⏹ Bitir' : '▶ Yürüyüşe başla'}</button>`; };
      const push = () => ref.child(ME).set({ on:!!wid, m:Math.round(dist), s:Math.round((Date.now() - t0) / 1000), ts:snow() });
      body.onclick = e => { if (e.target.id !== 'ywGo') return;
        if (wid) { navigator.geolocation.clearWatch(wid); wid = null; clearInterval(iv); push(); R('yuruyus/log').push({ by:ME, m:Math.round(dist), s:Math.round((Date.now() - t0) / 1000), ts:Date.now() }); toast(`🚶 ${(dist / 1000).toFixed(2)} km`); draw(); return; }
        if (!navigator.geolocation) return toast('Konum yok'); dist = 0; last = null; t0 = Date.now();
        wid = navigator.geolocation.watchPosition(p => { const c = { lat:p.coords.latitude, lng:p.coords.longitude }; if (last && p.coords.accuracy < 40) { const d = haversine(last, c) * 1000; if (d > 3 && d < 200) dist += d; } last = c; }, () => toast('Konum izni gerekli'), { enableHighAccuracy:true, maximumAge:5000 });
        iv = setInterval(push, 8000); push(); ping('🚶 Yürüyüş', `${nameOf(ME)} yürüyüşe çıktı, sen de gel!`); draw(); };
      const cb = ref.on('value', s => { st = s.val() || {}; draw(); }); onClean(() => { if (wid) navigator.geolocation.clearWatch(wid); clearInterval(iv); if (wid) push(); ref.off('value', cb); }); }); }
  const SPOR = [['Isınma: yerinde koşu', 40], ['Squat', 40], ['Dinlen', 20], ['Şınav (dizde olabilir)', 40], ['Dinlen', 20], ['Plank', 30], ['Dinlen', 20], ['Jumping jack', 40], ['Dinlen', 20], ['Lunge', 40], ['Dinlen', 20], ['Mekik', 40], ['Esneme', 60]];
  function spor(){
    openPage('🏋️ Birlikte Spor', (body, onClean) => { const ref = R('spor'); let st = {}, raf = null;
      const total = SPOR.reduce((a, x) => a + x[1], 0);
      const tick = () => { const el = $('#spT', body); if (!el) return; if (!st.t0) { el.innerHTML = '<p class="center">Hazır olunca başlatın — ikinizde aynı anda ilerler.</p>'; return; }
        let s = (snow() - st.t0) / 1000; if (s >= total) { el.innerHTML = '<div class="y-big">🏆</div><p class="center">Bitti! Harikasınız 💪</p>'; return; }
        let i = 0; while (s >= SPOR[i][1]) { s -= SPOR[i][1]; i++; } el.innerHTML = `<small class="mut">${i + 1}/${SPOR.length}</small><h2>${esc(SPOR[i][0])}</h2><div class="y-big">${Math.ceil(SPOR[i][1] - s)}</div><small class="mut">Sırada: ${esc((SPOR[i + 1] || ['Bitiş'])[0])}</small>`; raf = setTimeout(tick, 250); };
      body.innerHTML = `<div class="card center" id="spT"></div><div class="row2"><button class="btn pink" id="spGo">▶ Başlat (3 sn sonra)</button><button class="btn sec" id="spX">⏹ Durdur</button></div><p class="mut small center">${Math.round(total / 60)} dakikalık hafif bir program. Kendini zorlama; ağrı olursa dur.</p>`;
      body.onclick = e => { if (e.target.id === 'spGo') { ref.set({ t0:snow() + 3000, by:ME }); ping('🏋️ Birlikte spor', `${nameOf(ME)} antrenmanı başlattı!`); } if (e.target.id === 'spX') ref.remove(); };
      const cb = ref.on('value', s => { st = s.val() || {}; clearTimeout(raf); tick(); }); onClean(() => { clearTimeout(raf); ref.off('value', cb); }); }); }
  const TARIF = { 'Menemen':['Biber ve domatesi doğra', 'Tavada yağı ısıt, biberleri kavur', 'Domatesleri ekle, suyunu çeksin', 'Yumurtaları kır, hafifçe karıştır', 'Tuz-karabiber, sıcak servis'], 'Kek':['Fırını 175°C\'ye ısıt', '3 yumurta + 1 su bardağı şekeri çırp', '1 su bardağı süt + yarım su bardağı yağ ekle', '2,5 su bardağı un + kabartma tozu + vanilya ekle', 'Kalıba dök, 35-40 dk pişir'], 'Makarna':['Suyu kaynat, tuz ekle', 'Makarnayı at, paketteki süre kadar haşla', 'Sosu hazırla (domates/krema)', 'Süz, sosla karıştır', 'Peynir ve fesleğenle servis'], 'Pankek':['1 yumurta + 1 su bardağı süt + 1 yk şeker çırp', '1 su bardağı un + kabartma tozu ekle', 'Tavayı hafif yağla', 'Kepçeyle dök, kabarcıklar çıkınca çevir', 'Bal/meyveyle servis'] };
  function yemek(){
    openPage('🍳 Uzaktan Yemek', (body, onClean) => { const ref = R('yemekCanli'); let st = {};
      const draw = () => { const r = st.r, steps = TARIF[r] || []; body.innerHTML = r ? `<div class="card"><b>🍽️ ${esc(r)}</b>${steps.map((x, i) => `<div class="uy-row"><span>${i + 1}. ${esc(x)}</span><span>${['arda', 'yagmur'].map(u => ((st.p || {})[u] || 0) > i ? (u === 'arda' ? '🟦' : '🟪') : '⬜').join('')}</span></div>`).join('')}</div>
          <div class="row2"><button class="btn pink" id="ymN">✅ Adımı bitirdim</button><button class="btn sec" id="ymX">Başka tarif</button></div><p class="mut small center">${['arda', 'yagmur'].map(u => `${N(u)}: ${Math.min(steps.length, (st.p || {})[u] || 0)}/${steps.length}`).join(' · ')}</p>`
        : `<p class="mut small center">Aynı tarifi aynı anda pişirin; kimin hangi adımda olduğu canlı görünür.</p>${Object.keys(TARIF).map(t => `<button class="sheet-item" data-r="${esc(t)}">🍽️ ${esc(t)}</button>`).join('')}`; };
      body.onclick = e => { const r = e.target.closest('[data-r]'); if (r) { ref.set({ r:r.dataset.r, by:ME, p:{} }); ping('🍳 Uzaktan yemek', `${nameOf(ME)} ${r.dataset.r} yapmaya başladı, gel birlikte!`); }
        if (e.target.id === 'ymN') { ref.child('p/' + ME).transaction(v => (v || 0) + 1); const steps = TARIF[st.r]; if (((st.p || {})[ME] || 0) + 1 === steps.length) confetti(['🍽️', '🎉'], 20); }
        if (e.target.id === 'ymX') ref.remove(); };
      const cb = ref.on('value', s => { st = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ============ Barış Butonu ============
  function baris(){ openPage('🕊️ Barış Butonu', (body, onClean) => { const ref = R('baris'); let st = {};
    const draw = () => { const p = st.p || {}; const both = p.arda && p.yagmur && Math.abs(p.arda - p.yagmur) < 6 * 36e5;
      body.innerHTML = both ? `<div class="card center"><div style="font-size:70px">🕊️💞</div><h3>Barıştınız!</h3><p>Kazanan: aşk. Bir sarılma borcu otomatik yazıldı 🤗</p><button class="btn sec" id="brX">Sıfırla</button></div>`
        : `<p class="mut small center">Küslük mü var? İkiniz de basınca barış ilan edilir. Kimse ilk adımı attığını bilmez (karşı taraf basana kadar görünmez).</p><button class="btn pink full br-big" id="brB" ${p[ME] ? 'disabled' : ''}>${p[ME] ? '✅ Bastın, bekleniyor…' : '🕊️ Barışalım'}</button>`; };
    body.onclick = async e => { if (e.target.id === 'brB') { await ref.child('p/' + ME).set(snow()); const o = (st.p || {})[PARTNER]; if (o && snow() - o < 6 * 36e5) { confetti(['🕊️', '💞', '🤗'], 40); vibrate([80, 60, 80]); R('private3/kupon').push({ t:'🤗 Barış sarılması', by:ME, to:PARTNER, ts:Date.now() }); ping('🕊️ Barıştınız!', 'İkiniz de barış butonuna bastınız 💞'); } }
      if (e.target.id === 'brX') ref.remove(); };
    const cb = ref.on('value', s => { st = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  LILY.register('y-canli', { izle, tahta, nefes, sesler, mum, elele, dilek, yuruyus, spor, yemek, baris });
})();


// ---- y-ek.js ----
;// 3.6 — Kalanlar: Sumo, Labirent Yarışı, Kelime Yağmuru (canlı), Kim Çizdi?, Ses Taklidi, Fotoğraf Yapbozu, Ortak Not, Canlı Kolaj,
// Gün Batımı Randevusu, Hediye Fikri Makinesi, Karaoke Puanlama, Bu Fotoğraf Ne Zaman?, Pazarlık, Ortak Ada, Seri Dondurucu.
(() => {
  const N = u => esc(nameOf(u)); const OTHER = u => u === 'arda' ? 'yagmur' : 'arda';
  const ping = (t, b, f) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, f ? { force:true } : {});
  const live = async o => (await loadMod('a-live')).live(o);

  // ===== Canlı: Sumo =====
  async function sumo(){ let hostT = null, pushT = null, tap = 0;
    live({ id:'sumo', title:'🥋 Sumo', help:'Hızlı hızlı dokun, rakibini halkanın dışına it! 3 tur alan kazanır.', W:320, H:400,
      init:() => ({ x:0, s:{ arda:0, yagmur:0 }, taps:{ arda:0, yagmur:0 }, res:'' }),
      pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
      mount(a){ tap = 0; a.cv.onpointerdown = () => { if (a.st.phase === 'play') { tap++; vibrate(4); } };
        pushT = setInterval(() => { if (a.st.phase === 'play' && tap) { a.ref.child('taps/' + ME).transaction(v => (v || 0) + tap); tap = 0; } }, 120);
        if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const t = st.taps || {}; let x = (st.x || 0) + ((t.arda || 0) - (t.yagmur || 0)) * 3; a.upd({ taps:{ arda:0, yagmur:0 }, x });
          if (Math.abs(x) >= 110) { const w = x > 0 ? 'arda' : 'yagmur'; const s = Object.assign({ arda:0, yagmur:0 }, st.s); s[w]++; if (s[w] >= 3) { a.upd({ s, x:0, res:'' }); a.finish(w); } else a.upd({ s, x:0, res:`${nameOf(w)} turu aldı!` }); } }, 150); },
      frame(a, st){ const { W, H, ctx } = a; a.bg('#f4e4c1', '#e0c58f'); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, H / 2, 140, 0, 7); ctx.stroke();
        const x = st.x || 0; ctx.font = '60px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔵', W / 2 + x - 34, H / 2); ctx.fillText('🟣', W / 2 + x + 34, H / 2);
        a.text(nameOf('arda'), W / 2 + x - 34, H / 2 + 50, 13, '#2f7ae5'); a.text(nameOf('yagmur'), W / 2 + x + 34, H / 2 + 50, 13, '#7d5cff'); if (st.res) a.text(st.res, W / 2, 40, 18, '#5a3d1e'); if (st.phase === 'play') a.text('DOKUN!', W / 2, H - 30, 22, '#c8102e'); },
      cleanup(){ clearInterval(hostT); clearInterval(pushT); } }); }

  // ===== Canlı: Labirent Yarışı =====
  function maze(seed, n){ let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const W = Array.from({ length:n * n }, () => [1, 1, 1, 1]), vis = new Set([0]), st = [0];
    while (st.length) { const c = st[st.length - 1], x = c % n, y = Math.floor(c / n), nb = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]].filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < n && ny < n && !vis.has(ny * n + nx); });
      if (!nb.length) { st.pop(); continue; } const [dx, dy, w, ow] = nb[Math.floor(rnd() * nb.length)], nc = (y + dy) * n + x + dx; W[c][w] = 0; W[nc][ow] = 0; vis.add(nc); st.push(nc); } return W; }
  async function labirent(){ let loc = null, hostT = null;
    live({ id:'labirent', title:'🌀 Labirent Yarışı', help:'Aynı labirent ikinize birden. Kaydırarak ilerle; çıkışa (🏁) ilk varan kazanır.', W:320, H:360,
      init:() => ({ seed:1 + Math.floor(Math.random() * 2e9), pos:{ arda:0, yagmur:0 }, fin:null }),
      pill:st => '🌀 Çıkış sağ altta',
      mount(a){ let sx, sy; a.cv.onpointerdown = e => { sx = e.clientX; sy = e.clientY; };
        a.cv.onpointerup = e => { if (a.st.phase !== 'play' || !loc) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 15) return; const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
          const n = loc.n, c = loc.p; if (loc.W[c][dir]) { vibrate(20); return; } loc.p = c + [-n, 1, n, -1][dir]; a.set('pos/' + ME, loc.p); vibrate(5); if (loc.p === n * n - 1) a.ref.child('fin').transaction(v => v || ME); };
        if (a.isHost) hostT = setInterval(() => { if (a.st.phase === 'play' && a.st.fin) a.finish(a.st.fin); }, 200); },
      frame(a, st){ const { W, H, ctx } = a; a.bg('#1b1c2b', '#24263a'); if (st.phase !== 'play') return; const n = 10;
        if (!loc || loc.seed !== st.seed) loc = { seed:st.seed, n, W:maze(st.seed, n), p:0 }; const cs = 30, ox = (W - n * cs) / 2, oy = 20;
        ctx.strokeStyle = '#cfd8ff'; ctx.lineWidth = 2; loc.W.forEach((w, i) => { const x = ox + (i % n) * cs, y = oy + Math.floor(i / n) * cs; ctx.beginPath(); if (w[0]) { ctx.moveTo(x, y); ctx.lineTo(x + cs, y); } if (w[1]) { ctx.moveTo(x + cs, y); ctx.lineTo(x + cs, y + cs); } if (w[2]) { ctx.moveTo(x, y + cs); ctx.lineTo(x + cs, y + cs); } if (w[3]) { ctx.moveTo(x, y); ctx.lineTo(x, y + cs); } ctx.stroke(); });
        ctx.font = '18px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏁', ox + (n - .5) * cs, oy + (n - .5) * cs);
        const P = st.pos || {}; ['arda', 'yagmur'].forEach(u => { const p = u === ME ? loc.p : (P[u] || 0); ctx.fillStyle = u === 'arda' ? '#2f7ae5' : '#ff5fa2'; ctx.beginPath(); ctx.arc(ox + (p % n + .5) * cs + (u === 'arda' ? -5 : 5), oy + (Math.floor(p / n) + .5) * cs, 7, 0, 7); ctx.fill(); }); },
      cleanup(){ clearInterval(hostT); loc = null; } }); }

  // ===== Canlı: Kelime Yağmuru =====
  const KY = ['aşk', 'kalp', 'öpücük', 'sarıl', 'gül', 'yıldız', 'ay', 'güneş', 'deniz', 'kahve', 'çiçek', 'bulut', 'masal', 'şarkı', 'dans', 'gülüş', 'rüya', 'umut', 'mutlu', 'tatlı', 'sevgi', 'hayal', 'yağmur', 'kar', 'bahar'];
  async function yagmur(){ let hostT = null;
    live({ id:'kyagmur', title:'🌧️ Kelime Yağmuru', help:'Yağan kelimelerden en üstteki yere düşmeden önce yazıp yakalayan puanı alır. 10 puan kazanır.', W:320, H:380,
      init:() => ({ s:{ arda:0, yagmur:0 }, w:null }),
      pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
      mount(a){ if (!$('#kyI', a.body)) a.body.insertAdjacentHTML('beforeend', '<div class="row2" style="margin-top:8px"><input id="kyI" autocapitalize="none" autocomplete="off" placeholder="Kelimeyi yaz + Enter"></div>'); const inp = $('#kyI', a.body); if (inp) inp.onkeydown = e => { if (e.key !== 'Enter') return; const v = inp.value.trim().toLocaleLowerCase('tr'); inp.value = ''; const st = a.st, w = st.w; if (!w || w.v !== v) return;
          a.ref.child('w').transaction(x => x && x.id === w.id && !x.by ? Object.assign(x, { by:ME }) : undefined).then(r => { if (r.committed) { a.ref.child('s/' + ME).transaction(c => (c || 0) + 1); vibrate(15); } }); };
        if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const s = st.s || {}; if ((s.arda || 0) >= 10 || (s.yagmur || 0) >= 10) { a.finish((s.arda || 0) >= 10 ? 'arda' : 'yagmur'); return; }
          const w = st.w; if (!w || w.by || a.snow() - w.t0 > 6000) a.upd({ w:{ v:KY[Math.floor(Math.random() * KY.length)], x:30 + Math.random() * 260, t0:a.snow(), id:Math.random().toString(36).slice(2), by:null } }); }, 400); },
      frame(a, st){ const { W, H } = a; a.bg('#2b3a67', '#496a81'); const w = st.w; if (st.phase !== 'play' || !w) return; const y = Math.min(H - 20, (a.snow() - w.t0) / 6000 * (H - 40) + 20);
        a.text(w.by ? `✅ ${nameOf(w.by)}` : w.v, w.x, y, 26, w.by ? '#7ee08a' : '#fff'); },
      cleanup(){ clearInterval(hostT); } }); }

  // ===== Kim Çizdi? =====
  const CW = ['kedi', 'ev', 'güneş', 'ağaç', 'araba', 'balık', 'çiçek', 'kalp', 'pizza', 'robot', 'uçak', 'kale', 'gemi', 'dondurma', 'kelebek', 'bisiklet', 'şemsiye', 'gitar', 'kardan adam', 'penguen'];
  function kimcizdi(){ openPage('🖍️ Kim Çizdi?', (body, onClean) => { const ref = R('y4/kimcizdi'); let d = {}, pts = [];
    const draw = () => { const r = d.r || {}, mine = (r.d || {})[ME];
      if (!r.w) { body.innerHTML = '<p class="center">İkiniz aynı kelimeyi 30 sn\'de çizersiniz; çizimler karışık gösterilir, kim hangisini çizdi tahmin edin!</p><button class="btn pink full" id="kcN">Yeni tur</button>'; return; }
      if (!mine) { body.innerHTML = `<div class="card center"><small class="mut">Çiz:</small><h2>${esc(r.w)}</h2></div><div class="arc-wrap" data-noswipe><canvas id="kcC" style="background:#fff;touch-action:none"></canvas></div><button class="btn pink full" id="kcS">Bitti</button>`;
        const cv = $('#kcC', body); cv.width = 300; cv.height = 300; cv.style.width = '100%'; cv.style.aspectRatio = '1'; const c = cv.getContext('2d'); c.lineWidth = 4; c.lineCap = 'round'; pts = [];
        let dn = false; const P = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 300, (e.clientY - b.top) / b.height * 300]; };
        cv.onpointerdown = e => { dn = true; const p = P(e); c.beginPath(); c.moveTo(...p); }; cv.onpointermove = e => { if (!dn) return; const p = P(e); c.lineTo(...p); c.stroke(); }; cv.onpointerup = () => dn = false; return; }
      const both = r.d.arda && r.d.yagmur; if (!both) { body.innerHTML = `<p class="center mut">✅ Çizimin hazır. ${N(PARTNER)} çiziyor…</p>`; return; }
      const order = r.o || ['arda', 'yagmur']; const g = (r.g || {})[ME];
      body.innerHTML = `<div class="card center"><b>${esc(r.w)}</b> — hangisini kim çizdi?</div><div class="row2">${order.map((u, i) => `<div class="kc-it"><img src="${r.d[u]}" alt=""><small>${g !== undefined ? N(u) : (i ? 'B' : 'A')}</small></div>`).join('')}</div>
        ${g === undefined ? `<p class="center">A'yı kim çizdi?</p><div class="row2"><button class="btn sec" data-kg="arda">${N('arda')}</button><button class="btn sec" data-kg="yagmur">${N('yagmur')}</button></div>` : `<p class="center">${g === order[0] ? '✅ Bildin!' : '❌ Bilemedin'}</p><button class="btn pink full" id="kcN">Yeni tur</button>`}`; };
    body.onclick = e => { const t = e.target;
      if (t.id === 'kcN') { ref.child('r').set({ w:CW[Math.floor(Math.random() * CW.length)], o:Math.random() < .5 ? ['arda', 'yagmur'] : ['yagmur', 'arda'] }); ping('🖍️ Kim çizdi?', 'Yeni tur başladı, çiz!'); }
      if (t.id === 'kcS') { const cv = $('#kcC', body); ref.child('r/d/' + ME).set(cv.toDataURL('image/jpeg', .5)); }
      const g = t.closest('[data-kg]'); if (g) ref.child('r/g/' + ME).set(g.dataset.kg); };
    const cb = ref.on('value', s => { d = s.val() || {}; if (document.getElementById('kcC') && !((d.r || {}).d || {})[ME] && (d.r || {}).w) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ===== Ses Taklidi =====
  function taklit(){ openPage('🎭 Ses Taklidi', (body, onClean) => { const ref = R('y4/taklit'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">Bir ünlüyü, hayvanı ya da karakteri taklit et; o kimi taklit ettiğini tahmin etsin.</p><div class="card"><input id="tkA" maxlength="40" placeholder="Kimi taklit edeceksin? (cevap, o görmez)"><button class="btn pink full" id="tkR">🎙️ Kaydet (15 sn)</button></div>
        ${L.map(([id, x]) => `<div class="card"><div class="card-h"><b>${N(x.by)}'ın taklidi</b><button class="mini-btn" data-play="${esc(x.u)}" data-mus="tk-${esc(id)}">▶</button></div>${x.by !== ME && !x.g ? `<div class="row2"><input id="tg${esc(id)}" placeholder="Kim bu?"><button class="mini-btn" data-tg="${esc(id)}">Tahmin</button></div>` : x.g ? `<p>Tahmin: <b>${esc(x.g)}</b> · Cevap: <b>${esc(x.a)}</b> ${x.ok ? '✅' : x.ok === false ? '❌' : ''}</p>${x.by === ME && x.ok === undefined ? `<div class="row2"><button class="mini-btn" data-ok="${esc(id)}:1">✅ Bildi</button><button class="mini-btn" data-ok="${esc(id)}:0">❌ Bilemedi</button></div>` : ''}` : '<p class="mut small">Tahmin bekleniyor</p>'}</div>`).join('')}`;
      body.querySelectorAll('[data-play]').forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); };
    body.onclick = async e => { const t = e.target;
      if (t.id === 'tkR') { const a = $('#tkA', body).value.trim(); if (!a) return toast('Önce cevabı yaz'); const M = await loadMod('c-paket'); M.recordClip(15, u => { ref.push({ by:ME, a, u, ts:Date.now() }); ping('🎭 Ses taklidi', 'Bil bakalım kimi taklit ediyor?'); }); return; }
      const g = t.closest('[data-tg]'); if (g) { const v = $('#tg' + g.dataset.tg, body).value.trim(); if (v) ref.child(g.dataset.tg + '/g').set(v); return; }
      const ok = t.closest('[data-ok]'); if (ok) { const [id, v] = ok.dataset.ok.split(':'); ref.child(id + '/ok').set(v === '1'); if (v === '1') addWin('taklit', OTHER(ME)); } };
    const cb = ref.limitToLast(15).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ===== Fotoğraf Yapbozu (3×3, aynı fotoğraf ikinize; süre yarışı) =====
  function yapboz(){ openPage('🧩 Fotoğraf Yapbozu', (body, onClean) => { const ref = R('y4/yapboz'); let d = {}, order = null, sel = null, t0 = 0;
    const pool = () => (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => m.img && !m.once).map(m => m.img);
    const draw = () => { const r = d.r; if (!r) { body.innerHTML = '<p class="center">Sohbetinizden bir fotoğraf 9 parçaya bölünür; ikiniz de çözersiniz, süreler karşılaştırılır.</p><button class="btn pink full" id="ybN">Yeni yapboz</button>'; return; }
      const done = (r.t || {})[ME]; if (!order && !done) { order = [...Array(9).keys()].sort(() => Math.random() - .5); t0 = Date.now(); }
      body.innerHTML = `<div class="yb-grid">${(done ? [...Array(9).keys()] : order).map((p, i) => `<button class="yb-p ${sel === i ? 'sel' : ''}" data-yp="${i}" style="background-image:url('${esc(cldThumb(r.u, 600))}');background-position:${(p % 3) * 50}% ${Math.floor(p / 3) * 50}%"></button>`).join('')}</div>
        <p class="center">${['arda', 'yagmur'].map(u => `${N(u)}: ${(r.t || {})[u] ? (r.t[u] / 1000).toFixed(1) + ' sn' : '—'}`).join(' · ')}</p><p class="mut small center">İki parçaya sırayla dokunarak yerlerini değiştir.</p><button class="btn sec full" id="ybN">Yeni yapboz</button>`; };
    body.onclick = e => { const t = e.target;
      if (t.id === 'ybN') { const P = pool(); if (!P.length) return toast('Sohbette fotoğraf yok'); order = null; ref.child('r').set({ u:P[Math.floor(Math.random() * P.length)], ts:Date.now() }); ping('🧩 Yapboz', 'Yeni bir fotoğraf yapbozu var, süre tut!'); return; }
      const p = t.closest('[data-yp]'); if (!p || !order) return; const i = +p.dataset.yp; if (sel === null) { sel = i; draw(); return; } [order[sel], order[i]] = [order[i], order[sel]]; sel = null;
      if (order.every((x, k) => x === k)) { const ms = Date.now() - t0; ref.child('r/t/' + ME).set(ms); confetti(['🧩', '🎉'], 20); order = null; } draw(); };
    const cb = ref.on('value', s => { const old = (d.r || {}).ts; d = s.val() || {}; if ((d.r || {}).ts !== old) { order = null; sel = null; } draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ===== Ortak Not (canlı) =====
  function not(){ openPage('📝 Ortak Not', (body, onClean) => { const ref = R('y4/not'); let tm = null, typing = false;
    body.innerHTML = '<p class="mut small center">İkiniz aynı notu yazarsınız; değişiklikler anında görünür.</p><textarea id="onT" rows="16" maxlength="8000" placeholder="Liste, plan, mektup taslağı…"></textarea><small class="mut" id="onS"></small>';
    const ta = $('#onT', body);
    ta.oninput = () => { typing = true; clearTimeout(tm); tm = setTimeout(() => { ref.set({ t:ta.value, by:ME, ts:Date.now() }); typing = false; }, 400); };
    const cb = ref.on('value', s => { const v = s.val() || {}; if (!typing && v.by !== ME || ta.value === '') { const pos = ta.selectionStart; ta.value = v.t || ''; try { ta.setSelectionRange(pos, pos); } catch(e) {} } $('#onS', body).textContent = v.ts ? `Son düzenleme: ${nameOf(v.by)} · ${fmtTime(v.ts)}` : ''; });
    onClean(() => { clearTimeout(tm); if (typing) ref.set({ t:ta.value, by:ME, ts:Date.now() }); ref.off('value', cb); }); }); }

  // ===== Canlı Kolaj (2×2, ikiniz de doldurun) =====
  function kolaj(){ openPage('🖼️ Canlı Kolaj', (body, onClean) => { const ref = R('y4/kolaj'); let d = {}, slot = null;
    const draw = () => { body.innerHTML = `<p class="mut small center">Bir kareye dokun, fotoğraf koy; ikinizin koyduğu fotoğraflar tek kolajda anında birleşir.</p><div class="kj-grid">${[0, 1, 2, 3].map(i => { const x = d[i]; return `<button class="kj-c" data-kj="${i}">${x ? `<img src="${esc(cldThumb(x.u, 500))}" alt=""><small>${N(x.by)}</small>` : '＋'}</button>`; }).join('')}</div><input type="file" accept="image/*" id="kjF" hidden><button class="mini-btn" id="kjX">Temizle</button>`; };
    body.onclick = e => { const k = e.target.closest('[data-kj]'); if (k) { slot = +k.dataset.kj; $('#kjF', body).click(); } if (e.target.id === 'kjX') armOnce(e.target, () => ref.remove()); };
    body.onchange = async e => { if (e.target.id !== 'kjF' || !e.target.files[0] || slot === null) return; try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); ref.child(slot).set({ u, by:ME }); } catch(err) { toast('Yüklenemedi'); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ===== Gün Batımı Randevusu =====
  function gunbatimi(){ openPage('🌇 Gün Batımı Randevusu', async body => {
    body.innerHTML = '<p class="center mut">Gün batımı saatleri alınıyor…</p>';
    const pts = ['arda', 'yagmur'].map(u => { const l = (typeof locOf === 'function' && locOf(u)) || USERS[u]; return { u, lat:l.lat, lng:l.lng }; });
    try { const R2 = await Promise.all(pts.map(p => fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(2)}&longitude=${p.lng.toFixed(2)}&daily=sunset&timezone=auto&forecast_days=2`).then(r => r.json())));
      const ss = R2.map(j => (j.daily.sunset || []).map(x => new Date(x).getTime()).find(t => t > now()) || null);
      body.innerHTML = pts.map((p, i) => `<div class="card center"><b>${N(p.u)}</b><div class="y-big">${ss[i] ? new Date(ss[i]).toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' }) : '—'}</div><small class="mut">${ss[i] ? Math.round((ss[i] - now()) / 6e4) + ' dk sonra' : ''}</small></div>`).join('')
        + `<p class="small center">Gün batımında ikiniz de gökyüzünü çekip sohbete atın 🌇 İki şehrin gökyüzü yan yana!</p><button class="btn pink full" id="gbR">⏰ Ona hatırlat</button>`;
      $('#gbR', body).onclick = () => { ping('🌇 Gün batımı randevusu', `Bugün ${ss[1] ? new Date(ss[1]).toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' }) : ''} civarı gökyüzünü çekelim mi? 💞`, true); toast('Hatırlatıldı'); };
    } catch(e) { body.innerHTML = '<p class="center mut">Hava durumu servisine ulaşılamadı.</p>'; } }); }

  // ===== Hediye Fikri Makinesi =====
  function hediye(){ openPage('🎁 Hediye Fikri Makinesi', async body => {
    const k = ((await R('yasam/kart/' + PARTNER).once('value')).val()) || {};
    const ideas = []; if (k.renk) ideas.push(`${k.renk} renkte bir şal / atkı / kupa`); if (k.cicek) ideas.push(`Bir buket ${k.cicek}`); if (k.tatli) ideas.push(`Ev yapımı ${k.tatli} kutusu`); if (k.koku) ideas.push(`${k.koku} notalı bir parfüm ya da mum`); if (k.icecek) ideas.push(`Onun sevdiği ${k.icecek} için güzel bir fincan seti`); if (k.yemek) ideas.push(`${k.yemek} yapımı için bir yemek kursu / tarif kitabı`); if (k.beden) ideas.push(`Beden ${k.beden}: rahat bir pijama takımı`); if (k.ayak) ideas.push(`${k.ayak} numara peluş ev terliği`); if (k.yuzuk) ideas.push(`${k.yuzuk} ölçüsünde ince bir yüzük`); if (k.hediye) String(k.hediye).split(/[,;\n]/).forEach(x => x.trim() && ideas.push(x.trim()));
    const GEN = ['İkinizin fotoğraflarıyla bir albüm', 'Yıldız haritası posteri (Fotoğraf → Yıldız Haritası)', 'El yazısı 52 haftalık mektup kartları', 'Ortak şarkınızın plağı / çerçevesi', 'Kişiye özel isimli kolye', 'Bir deneyim: konser, atölye, spa', 'Kendi yaptığın kurabiyeler', 'Uzak mesafe dokunmatik bileklik', 'Polaroid kamera', 'Şehrinizin haritası çerçevede'];
    let cur = null; const roll = () => { const all = ideas.concat(GEN); cur = all[Math.floor(Math.random() * all.length)]; body.innerHTML = `<p class="mut small center">${ideas.length ? `"Beni Tanı" kartından ${ideas.length} kişisel fikir + genel fikirler` : `${N(PARTNER)}'ın "Beni Tanı" kartını doldurması fikirleri kişiselleştirir (Yaşam Paketi).`}</p><div class="card center y-kart"><div style="font-size:46px">🎁</div><h3>${esc(cur)}</h3></div><button class="btn pink full" id="hgR">🎲 Başka fikir</button><button class="btn sec full" id="hgS" style="margin-top:8px">💾 Listeme kaydet</button>`; };
    roll(); body.onclick = e => { if (e.target.id === 'hgR') roll(); if (e.target.id === 'hgS') { R('y4/hediyeFikir/' + ME).push({ t:cur, ts:Date.now() }); toast('💾 Kaydedildi (sadece sende)'); } }; }); }

  // ===== Karaoke Puanlama =====
  function karaoke(){ openPage('🎤 Karaoke Puanlama', (body, onClean) => { const ref = R('y4/karaoke'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts); const avg = u => { const s = L.filter(([, x]) => x.by === u && x.p); return s.length ? (s.reduce((a, [, x]) => a + x.p, 0) / s.length).toFixed(1) : '—'; };
      body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${avg(u)}</b></div>`).join('')}</div><div class="card"><input id="krS" maxlength="60" placeholder="Hangi şarkı?"><button class="btn pink full" id="krR">🎙️ Söyle ve kaydet (60 sn)</button></div>
        ${L.map(([id, x]) => `<div class="card"><div class="card-h"><b>🎵 ${esc(x.s)}</b><button class="mini-btn" data-play="${esc(x.u)}" data-mus="kr-${esc(id)}">▶</button></div><small class="mut">${N(x.by)}</small>${x.p ? `<p>⭐ ${x.p}/10</p>` : x.by !== ME ? `<div class="row2">${[...Array(10)].map((_, i) => `<button class="mini-btn" data-kp="${esc(id)}:${i + 1}">${i + 1}</button>`).join('')}</div>` : '<p class="mut small">Puan bekleniyor</p>'}</div>`).join('')}`;
      body.querySelectorAll('[data-play]').forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); };
    body.onclick = async e => { const t = e.target;
      if (t.id === 'krR') { const s = $('#krS', body).value.trim() || 'Şarkı'; const M = await loadMod('c-paket'); M.recordClip(60, u => { ref.push({ by:ME, s, u, ts:Date.now() }); ping('🎤 Karaoke', `${nameOf(ME)} "${s}" söyledi — puan ver!`); }); return; }
      const p = t.closest('[data-kp]'); if (p) { const [id, n] = p.dataset.kp.split(':'); ref.child(id + '/p').set(+n); if (+n >= 9) confetti(['🎤', '⭐'], 16); } };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'krS' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ===== Bu Fotoğraf Ne Zaman? =====
  function nezaman(){ openPage('📅 Bu Fotoğraf Ne Zaman?', (body, onClean) => { const ref = R('y4/nezaman'); let sc = {}, cur = null, ans = null;
    const pool = () => (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => m.img && !m.once && now() - m.ts > 7 * 864e5);
    const draw = () => { const P = pool(); if (!P.length) { body.innerHTML = '<p class="center mut">Sohbette 1 haftadan eski fotoğraf yok.</p>'; return; } if (!cur) cur = P[Math.floor(Math.random() * P.length)];
      const opts = [...new Set([0, 1, 2, 3].map(i => i ? ymd(new Date(cur.ts - (Math.random() * 240 - 120) * 864e5)).slice(0, 7) : ymd(new Date(cur.ts)).slice(0, 7)))].sort();
      body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div><img src="${esc(cldThumb(cur.img, 800))}" style="width:100%;border-radius:16px" alt="">
        ${ans ? `<p class="center">${ans}</p><button class="btn pink full" id="nzN">Sonraki</button>` : `<p class="center">Bu fotoğraf hangi ay paylaşıldı?</p>${opts.map(o => `<button class="sheet-item" data-nz="${o}">${new Date(o + '-01').toLocaleDateString('tr-TR', { month:'long', year:'numeric' })}</button>`).join('')}`}`; };
    body.onclick = e => { if (e.target.id === 'nzN') { cur = null; ans = null; draw(); return; } const o = e.target.closest('[data-nz]'); if (!o) return; const right = ymd(new Date(cur.ts)).slice(0, 7), ok = o.dataset.nz === right;
      ans = `${ok ? '✅ Doğru!' : '❌'} ${new Date(cur.ts).toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })} · ${N(cur.sender)} göndermiş`; if (ok) ref.child('sc/' + ME).transaction(v => (v || 0) + 1); draw(); };
    const cb = ref.child('sc').on('value', s => { sc = s.val() || {}; draw(); }); onClean(() => ref.child('sc').off('value', cb)); }); }

  // ===== Pazarlık Oyunu: 5 eşya, gizli değerler; teklif ver, kabul/ret; en kârlı kazanır =====
  const ITEMS = [['🎸', 'Eski gitar'], ['⌚', 'Antika saat'], ['🖼️', 'Tablo'], ['📻', 'Radyo'], ['💍', 'Yüzük'], ['🧸', 'Oyuncak ayı'], ['📚', 'Nadir kitap'], ['🏺', 'Vazo']];
  function pazarlik(){ openPage('🤝 Pazarlık Oyunu', (body, onClean) => { const ref = R('y4/pazar'); let d = {};
    const draw = () => { if (!d.items) { body.innerHTML = '<p class="center">Sırayla satıcı olursunuz. Satıcı eşyanın gizli değerini bilir; alıcı teklif verir, satıcı kabul ya da ret eder. 5 eşya sonunda en çok kâr eden kazanır.</p><button class="btn pink full" id="pzN">Başlat</button>'; return; }
      const i = d.i || 0; if (i >= d.items.length) { const p = d.p || {}; body.innerHTML = `<div class="card center"><h3>🏁 ${(p.arda || 0) === (p.yagmur || 0) ? 'Berabere' : '🏆 ' + N((p.arda || 0) > (p.yagmur || 0) ? 'arda' : 'yagmur')}</h3><p>${N('arda')} ${p.arda || 0} ₺ · ${N('yagmur')} ${p.yagmur || 0} ₺</p><button class="btn pink" id="pzN">Yeni oyun</button></div>`; return; }
      const it = d.items[i], seller = i % 2 ? 'yagmur' : 'arda', buyer = OTHER(seller), off = d.off; const p = d.p || {};
      body.innerHTML = `<p class="center small">${N('arda')} ${p.arda || 0} ₺ · ${N('yagmur')} ${p.yagmur || 0} ₺ · Eşya ${i + 1}/${d.items.length}</p><div class="card center"><div style="font-size:50px">${it.e}</div><h3>${esc(it.n)}</h3>${ME === seller ? `<p>Gizli değeri: <b>${it.v} ₺</b> (o bilmiyor)</p>` : '<p class="mut">Değeri gizli 🤫</p>'}</div>
        ${ME === buyer ? (off ? `<p class="center mut">${off} ₺ teklif ettin, bekleniyor…</p>` : '<div class="row2"><input id="pzO" type="number" placeholder="Teklifin ₺"><button class="btn pink" id="pzT">Teklif ver</button></div>') : (off ? `<p class="center">Teklif: <b>${off} ₺</b></p><div class="row2"><button class="btn pink" id="pzK">✅ Kabul</button><button class="btn sec" id="pzX">❌ Ret (pas)</button></div>` : '<p class="center mut">Teklif bekleniyor…</p>')}`; };
    body.onclick = e => { const t = e.target, i = d.i || 0;
      if (t.id === 'pzN') { const items = ITEMS.sort(() => Math.random() - .5).slice(0, 6).map(([e, n]) => ({ e, n, v:(5 + Math.floor(Math.random() * 20)) * 50 })); ref.set({ items, i:0, p:{ arda:0, yagmur:0 } }); return; }
      if (t.id === 'pzT') { const v = Math.round(+$('#pzO', body).value); if (!(v > 0)) return; ref.child('off').set(v); ping('🤝 Pazarlık', `${nameOf(ME)} ${v} ₺ teklif etti`); return; }
      if (t.id === 'pzK' || t.id === 'pzX') { const it = d.items[i], seller = i % 2 ? 'yagmur' : 'arda', buyer = OTHER(seller), p = Object.assign({ arda:0, yagmur:0 }, d.p);
        if (t.id === 'pzK') { p[seller] += d.off - it.v; p[buyer] += it.v - d.off; } ref.update({ p, i:i + 1, off:null }); if (i + 1 >= d.items.length) { const w = p.arda > p.yagmur ? 'arda' : p.yagmur > p.arda ? 'yagmur' : null; if (w) addWin('pazar', w); } } };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'pzO' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ===== Ortak Ada: her gün kaynak topla, birlikte yapılar kur =====
  const YAPI = [['⛺', 'Çadır', { o:5 }], ['🔥', 'Kamp ateşi', { o:3, t:2 }], ['🛖', 'Kulübe', { o:10, t:5 }], ['🎣', 'İskele', { o:8, b:3 }], ['🌴', 'Palmiye bahçesi', { o:6, b:4 }], ['⛵', 'Tekne', { o:15, b:5 }], ['🏠', 'Ev', { o:20, t:15 }], ['🗼', 'Deniz feneri', { t:25, o:10 }], ['🌉', 'Köprü', { o:20, t:20 }], ['🏰', 'Kale', { t:40, o:20 }], ['🎡', 'Dönme dolap', { o:30, t:30, b:10 }], ['💒', 'Ada şapeli', { o:25, t:30, b:15 }]];
  function ada(){ openPage('🏝️ Ortak Ada', (body, onClean) => { const ref = R('y4/ada'); let d = {}; const today = ymd(new Date(now()));
    const draw = () => { const k = d.k || {}, built = d.built || {}, got = ((d.daily || {})[today] || {})[ME];
      body.innerHTML = `<div class="card ada-top"><span>🪵 ${k.o || 0}</span><span>🪨 ${k.t || 0}</span><span>🐟 ${k.b || 0}</span></div>
        <div class="ada-map">${YAPI.map(([e], i) => `<span class="${built[i] ? 'on' : ''}">${built[i] ? e : '·'}</span>`).join('')}</div>
        ${got ? '<p class="center mut">Bugünkü kaynaklarını topladın ✅</p>' : '<button class="btn pink full" id="adT">🧺 Günlük kaynak topla</button>'}
        <div class="section-title">Yapılar</div>${YAPI.map(([e, n, c], i) => `<div class="cs-it"><span>${e} ${esc(n)} <small class="mut">${Object.entries(c).map(([r, v]) => ({ o:'🪵', t:'🪨', b:'🐟' })[r] + v).join(' ')}</small></span>${built[i] ? `<small class="mut">✅ ${N(built[i])}</small>` : `<button class="mini-btn" data-yb="${i}">Kur</button>`}</div>`).join('')}`; };
    body.onclick = async e => { if (e.target.id === 'adT') { const r = await ref.child(`daily/${today}/${ME}`).transaction(v => v ? undefined : Date.now()); if (!r.committed) return; const add = { o:2 + Math.floor(Math.random() * 4), t:1 + Math.floor(Math.random() * 3), b:Math.floor(Math.random() * 3) };
        ref.child('k').transaction(k => { k = k || {}; for (const x in add) k[x] = (k[x] || 0) + add[x]; return k; }); toast(`🧺 +🪵${add.o} +🪨${add.t} +🐟${add.b}`); return; }
      const b = e.target.closest('[data-yb]'); if (b) { const i = +b.dataset.yb, c = YAPI[i][2]; const r = await ref.child('k').transaction(k => { k = k || {}; for (const x in c) if ((k[x] || 0) < c[x]) return; for (const x in c) k[x] -= c[x]; return k; });
        if (!r.committed || !r.snapshot.exists()) return toast('Kaynak yetmiyor'); ref.child('built/' + i).set(ME); confetti([YAPI[i][0], '✨'], 18); ping('🏝️ Ortak Ada', `${nameOf(ME)} ${YAPI[i][1]} kurdu!`); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ===== Seri Dondurucu: ayda 2 hak, dünkü kopmayı kurtarır =====
  function seri(){ openPage('🧊 Seri Dondurucu', (body, onClean) => { const ref = R('streakFreeze'); let d = {};
    const draw = () => { const m = ymd(new Date(now())).slice(0, 7), used = Object.keys(d).filter(x => x.startsWith(m)).length, s = typeof streakInfo === 'function' ? streakInfo() : { n:0 };
      const y = ymd(new Date(now() - 864e5)); body.innerHTML = `<div class="card center"><div class="y-big">🔥 ${s.n}</div><small class="mut">günlük mesajlaşma serisi</small></div>
        <div class="card"><b>🧊 Dondurucu hakkı: ${Math.max(0, 2 - used)}/2 (bu ay)</b><p class="small">Bir gün ikinizden biri yazamazsa dünkü günü dondurup seriyi kurtarabilirsiniz.</p>${d[y] ? `<p>✅ Dün dondurulmuş (${N(d[y])})</p>` : used >= 2 ? '<p class="mut">Bu ayın hakları bitti</p>' : '<button class="btn pink full" id="szF">🧊 Dünü dondur</button>'}</div>
        ${Object.keys(d).length ? `<small class="mut">Dondurulan günler: ${Object.keys(d).sort().reverse().slice(0, 10).join(', ')}</small>` : ''}`; };
    body.onclick = e => { if (e.target.id === 'szF') { ref.child(ymd(new Date(now() - 864e5))).set(ME); toast('🧊 Seri kurtarıldı'); ping('🧊 Seri dondurucu', `${nameOf(ME)} serinizi kurtardı 🔥`); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  LILY.register('y-ek', { sumo, labirent, yagmur, kimcizdi, taklit, yapboz, not, kolaj, gunbatimi, hediye, karaoke, nezaman, pazarlik, ada, seri });
})();


// ---- y-motor.js ----
;// 3.5 — Veriyle çalışan özellik motorları: kart çek, eşleşme (ikimiz de evet), ikili cevap, günlük kayıt/seri, ortak liste, zaman kapsülü.
// Her özellik aşağıdaki F tablosunda tanımlı; tıklanınca runMod('y-motor', anahtar) ile açılır. Veriler y/<anahtar> altında.
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const today = () => ymd(new Date(now()));
  const ping = (t, b, force) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, force ? { force:true } : {});
  const N = u => esc(nameOf(u));
  const F = {
    // ---------- KART ÇEK ----------
    aksam:{ e:'🎡', t:'Akşam Ne Yapalım?', m:'kart', send:true, d:'Çarkı çevir, bu akşamın planı belli olsun.', L:['🎬 Aynı anda film', '🎮 Oyunlar sekmesinden bir oyun', '📞 Görüntülü sohbet + çay', '🍳 Aynı tarifi pişirelim', '🎤 Karaoke gecesi', '🃏 Doğruluk mu Cesaret mi', '📚 Birbirimize kitap okuyalım', '🎨 Ortak çizim tahtası', '🌙 Gece yürüyüşü + telefonda konuşma', '🧘 Birlikte nefes ve rahatlama', '📺 YouTube odası', '💌 Birbirimize mektup', '🧩 Bilgi yarışması gecesi', '🔥 Sadece İkimiz oyunları', '🎶 Ortak çalma listesi yapalım', '📸 Fotoğraf düellosu', '😴 Erken uyuyup sabah konuşalım', '🌌 Yıldız izleme randevusu'] },
    randevukart:{ e:'🃏', t:'Randevu Kartları', m:'kart', send:true, d:'Her gece bir kart çek; o akşamın teması olsun.', L:['💡 Tema: "İlk buluşmamızı canlandıralım"', '🍝 Tema: İtalyan gecesi (ikimiz de makarna)', '🎞️ Tema: 2000\'ler şarkıları', '🌧️ Tema: Yağmur sesi eşliğinde sohbet', '🧳 Tema: Hayali bir tatil planı', '👗 Tema: Şık giyinip görüntülü yemek', '🕯️ Tema: Mum ışığı ve itiraflar', '🎲 Tema: Sadece oyun gecesi', '📷 Tema: Eski fotoğraflarımız', '🎧 Tema: Aynı şarkıyı tekrar tekrar', '✍️ Tema: Birbirimize şiir', '🍿 Tema: Korku filmi (sarılarak)', '🌅 Tema: Gün batımı konuşması', '🗺️ Tema: Gelecekteki evimiz', '💃 Tema: Dans gecesi', '🤫 Tema: Sırlar gecesi'] },
    hakem:{ e:'⚖️', t:'Kim Haklı? Hakem Çarkı', m:'kart', send:true, d:'Küçük tartışmalarda eğlenceli hakem. Kaybeden bir sarılma borçlanır 🤗', L:['🏆 Arda haklı! (Yağmur bir sarılma borçlu)', '🏆 Yağmur haklı! (Arda bir sarılma borçlu)', '🤝 İkiniz de haklısınız, öpüşüp barışın', '😅 İkiniz de haksızsınız, dondurma ısmarlayın birbirinize', '🎲 Karar: Taş-kâğıt-makas ile belirlenecek', '💤 Hakem karar veremedi: önce uyuyun, sabah konuşun', '🫶 Kazanan: Aşk. Konu kapandı.'] },
    aylik:{ e:'📅', t:'Aylık Randevu Çekilişi', m:'kart', send:true, d:'Ay başında bir randevu kartı çekin, o ay yapılsın.', L:['🎡 Lunapark günü', '🖼️ Müze + kahve', '🏞️ Doğa yürüyüşü', '🍣 Yeni bir mutfak denemesi', '🎭 Tiyatro gecesi', '🎤 Konser', '🛶 Kano / tekne turu', '🎳 Bowling', '🧁 Birlikte pasta yapma', '🌄 Gün doğumu kahvaltısı', '🚲 Bisiklet turu', '🧺 Piknik', '♨️ Termal / spa', '🎨 Seramik atölyesi', '⛸️ Buz pateni', '📸 Fotoğraf yürüyüşü'] },
    ders:{ e:'🧑‍🏫', t:'Birbirine Ders Ver', m:'kart', send:true, d:'Biriniz öğretir, diğeri sınav olur.', L:['Bana 5 kelime yabancı dil öğret', 'Bana en sevdiğin yemeğin tarifini öğret', 'Bana bir kart oyunu öğret', 'Bana bir dans adımı öğret', 'Bana telefonunda bilmediğim bir özellik öğret', 'Bana bir şarkının nakaratını öğret', 'Bana bir sihirbazlık numarası öğret', 'Bana bir egzersiz öğret', 'Bana bir çizim tekniği öğret', 'Bana bir bilmece öğret', 'Bana kendi meslek/okul alanından bir şey öğret', 'Bana bir origami öğret'] },
    fotoduello:{ e:'📸', t:'Fotoğraf Düellosu', m:'kart', send:true, d:'Tema çek, ikiniz de çekip sohbete gönderin, birbirinizi 1-10 puanlayın.', L:['Gölge', 'Simetri', 'Kırmızı', 'Yansıma', 'Yukarıdan bakış', 'Çok yakın çekim', 'Gökyüzü', 'Mutfak', 'Sokak', 'Eski bir eşya', 'Işık', 'Doku', 'Hareket', 'Yalnızlık', 'Mutluluk', 'Biz'] },
    meydan30:{ e:'🗓️', t:'30 Günlük Çift Meydan Okuması', m:'gunluk', seq:true, d:'Her gün bir görev; ikiniz de işaretleyin, takvim dolsun.', L:['Ona sebepsiz bir iltifat et', 'Bir çocukluk fotoğrafını gönder', 'Ona sesli bir günaydın at', 'Ortak bir şarkı seç', 'Birbirinize 3 soru sorun', 'Ona bir anını anlat', 'Gün batımını çek gönder', 'Ona el yazısı bir not yaz', 'Birlikte bir oyun oynayın', 'Ona bir sırrını söyle', 'Bugün telefonsuz 1 saat, sonra anlat', 'Ona en sevdiğin özelliğini söyle', 'Bir film önerisinde anlaşın', 'Ona bir şiir dizesi yaz', 'Birlikte 10 dk nefes egzersizi', 'Ona gülen bir selfie at', 'Gelecek için bir hayal paylaş', 'Ona teşekkür et', 'Bir ilki birlikte deneyin', 'Ona bir kupon hediye et', 'Bir anı fotoğrafını yeniden paylaş', 'Görüntülü arama yapın', 'Ona bir şarkı söyle', 'Birlikte bir yemek tarifi seçin', 'Ona 5 sebep yaz: neden o?', 'Birbirinize çizim yapın', 'Ortak bir hedef belirleyin', 'Bir mektup yazın', 'Ona bir sürpriz hazırla', 'Bu ayın en güzel anını seçin'] },
    // ---------- EŞLEŞME ----------
    filmtinder:{ e:'🎬', t:'Film Eşleştir', m:'esles', add:true, d:'İkiniz de sağa kaydırırsanız eşleşir; izlenecekler listesine girer.', L:['Titanik', 'Yüzüklerin Efendisi', 'Harry Potter', 'Interstellar', 'La La Land', 'Notebook (Not Defteri)', 'Pride & Prejudice', 'Inception', 'Coco', 'Up (Yukarı Bak)', 'Amelie', 'Before Sunrise', 'Babam ve Oğlum', 'Vizontele', 'G.O.R.A.', 'Kış Uykusu', 'Ayla', 'Hababam Sınıfı', 'Ratatouille', 'Inside Out', 'The Proposal', 'Crazy Rich Asians', '500 Days of Summer', 'About Time', 'Me Before You', 'Forrest Gump', 'Shrek', 'Toy Story', 'Avatar', 'Joker', 'Parasite', 'Spirited Away', 'Your Name', 'Mamma Mia', 'Dune', 'Barbie', 'Oppenheimer', 'Mucize', 'Eşkıya', 'Kelebeğin Rüyası'] },
    yemektinder:{ e:'🍽️', t:'Yemek Eşleştir', m:'esles', add:true, d:'Bugün ne yiyelim? İkinizin de evet dediği kazanır.', L:['Pizza', 'Hamburger', 'Döner', 'Lahmacun', 'Mantı', 'Sushi', 'Makarna', 'Köfte', 'İskender', 'Kumpir', 'Çiğ köfte', 'Tavuk wrap', 'Menemen', 'Balık', 'Pide', 'Mercimek çorbası', 'Ev yemeği', 'Salata', 'Tost', 'Kahvaltı tabağı', 'Waffle', 'Dondurma', 'Künefe', 'Tantuni', 'Çin yemeği'] },
    isim:{ e:'🐣', t:'İsim Bulma', m:'esles', add:true, d:'Gelecekteki evcil hayvanımız ya da bebeğimiz için isimler. İkiniz de beğenirseniz eşleşir.', L:['Pamuk', 'Fıstık', 'Bulut', 'Duman', 'Tarçın', 'Zeytin', 'Mia', 'Leo', 'Luna', 'Milo', 'Defne', 'Ada', 'Ela', 'Deniz', 'Kuzey', 'Ege', 'Aras', 'Rüzgar', 'Lina', 'Zeynep', 'Elif', 'Yusuf', 'Mira', 'Atlas', 'Toprak', 'Nil', 'Masal', 'Lavin', 'Asel', 'Kayra'] },
    haftasonu:{ e:'🗓️', t:'Hafta Sonu Planlayıcı', m:'esles', add:true, d:'İkiniz de 3 öneri ekleyin, sonra oylayın; ikinizin de evet dediği hafta sonu planı olur.', L:['Uzun görüntülü kahvaltı', 'Aynı filmi izlemek', 'Oyun maratonu', 'Birlikte yürüyüş (uzaktan)', 'Yeni bir tarif', 'Mektup yazma günü', 'Erken uyuyup erken kalkmak', 'Karaoke gecesi'] },
    gelecek:{ e:'🏡', t:'İkimiz de Evet: Gelecek', m:'esles', add:true, d:'Gelecek planları; sadece ikinizin de evet dediği görünür.', L:['Deniz kenarında ev', 'Şehir merkezinde daire', 'Kedi sahiplenmek', 'Köpek sahiplenmek', 'Küçük bir düğün', 'Büyük bir düğün', 'Yurt dışında yaşamak', 'Bahçeli ev', 'İki çocuk', 'Karavanla dünya turu', 'Ortak bir iş kurmak', 'Her yıl yeni bir ülke', 'Yılbaşlarını hep birlikte', 'Kendi kitaplığımız', 'Evde müzik odası', 'Hafta sonu kahvaltı geleneği', 'Bir yıl dağ evinde yaşamak', 'Gönüllülük yapmak', 'Bir dil öğrenmek', 'Tandem paraşüt atlamak'] },
    // ---------- İKİLİ CEVAP ----------
    uyum:{ e:'💯', t:'Uyum Testi', m:'ikili', mode:'opt', d:'30 soru. İkiniz de cevaplayın; uyum yüzdeniz çıksın.', L:[['Tatil', 'Deniz', 'Dağ'], ['Sabah', 'Erken kalkarım', 'Geç kalkarım'], ['Kavga', 'Hemen konuşalım', 'Önce sakinleşeyim'], ['Hediye', 'Eşya', 'Deneyim'], ['Akşam', 'Evde', 'Dışarıda'], ['Film', 'Komedi', 'Dram'], ['Para', 'Biriktiririm', 'Harcarım'], ['Ev', 'Düzenli', 'Rahat'], ['Yemek', 'Evde pişir', 'Dışarıda ye'], ['Müzik', 'Yüksek sesle', 'Arka planda'], ['Hayvan', 'Kedi', 'Köpek'], ['Sosyal', 'Kalabalık', 'Az kişi'], ['Plan', 'Planlı', 'Spontane'], ['Hava', 'Sıcak', 'Soğuk'], ['Sevgi dili', 'Söz', 'Dokunuş'], ['Sürpriz', 'Severim', 'Sevmem'], ['Uyku', 'Erken yat', 'Geç yat'], ['Telefon', 'Hep yanımda', 'Uzak dururum'], ['Spor', 'Severim', 'Pek değil'], ['Kitap', 'Basılı', 'E-kitap'], ['Yolculuk', 'Uçak', 'Araba'], ['Çay/Kahve', 'Çay', 'Kahve'], ['Tatlı/Tuzlu', 'Tatlı', 'Tuzlu'], ['Mesaj', 'Kısa', 'Uzun'], ['Şehir', 'Büyük şehir', 'Küçük kasaba'], ['Gelecek', 'Erken evlilik', 'Acele yok'], ['Doğum günü', 'Büyük kutlama', 'Sade'], ['Hafta sonu', 'Dinlenme', 'Macera'], ['Dizi', 'Bir seferde bitir', 'Yavaş yavaş'], ['Fotoğraf', 'Çok çekerim', 'Az çekerim']] },
    yalan:{ e:'🤥', t:'İki Doğru Bir Yalan', m:'yalan', d:'3 cümle yaz, biri yalan olsun. O yalanı bulsun.' },
    sirala:{ e:'🔢', t:'Sıralama Oyunu', m:'sirala', d:'5 şeyi kendine göre sırala; o senin sıralamanı tahmin etsin.', L:[['En sevdiğim yemekler', ['Pizza', 'Mantı', 'Döner', 'Sushi', 'Menemen']], ['En sevdiğim mevsimler', ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış', 'Yağmurlu günler']], ['Tatil hayalim', ['Deniz', 'Dağ', 'Şehir', 'Kamp', 'Yurt dışı']], ['Hediye', ['Çiçek', 'Mektup', 'Takı', 'Deneyim', 'Kitap']], ['Akşam aktivitesi', ['Film', 'Oyun', 'Sohbet', 'Yürüyüş', 'Müzik']], ['Tatlılar', ['Baklava', 'Sütlaç', 'Dondurma', 'Çikolata', 'Pasta']], ['Sevgi dili', ['Söz', 'Zaman', 'Hediye', 'Dokunuş', 'Yardım']]] },
    ngl:{ e:'🕵️', t:'Gizli Soru Kutusu', m:'ngl', d:'Ona gizlice sorular bırak; haftada bir (pazar) açılır.' },
    mektuparkadas:{ e:'✉️', t:'Mektup Arkadaşlığı', m:'mutual', d:'Haftanın mektubu: ikiniz de yazmadan hiçbiri açılmaz.' },
    ruya:{ e:'💤', t:'Rüya Defteri', m:'gunluk', text:true, d:'Sabah rüyanı yaz. Aynı gece benzer kelimeler geçerse eşleşme çıkar ✨' },
    barometre:{ e:'🌡️', t:'Tahmin Barometresi', m:'barometre', d:'Her gün bir tahmin sorusu; ertesi gün cevap girilir, en yakın tahmin puan alır.', L:['Yarın İzmir\'de en yüksek sıcaklık kaç derece?', 'Yarın Kırıkkale\'de en yüksek sıcaklık kaç derece?', 'Bu hafta kaç mesajlaşacağız (yüz olarak)?', 'Yarın kaç adım atacaksın (bin)?', 'Bu akşam kaç dakika telefonda konuşacağız?', 'Yarın kaç fincan çay/kahve içeceksin?', 'Bir sonraki buluşmamıza kaç gün var?', 'Bu hafta kaç oyun oynayacağız?'] },
    // ---------- GÜNLÜK KAYIT / SERİ ----------
    renk:{ e:'🎨', t:'Günün Rengi', m:'gunluk', color:true, d:'Her gün o günü anlatan bir renk seç; ay sonunda ruh hâli takvimin çıksın.' },
    sesgunluk:{ e:'🎙️', t:'Ses Günlüğü', m:'gunluk', audio:30, d:'Her gün 30 saniyelik "bugün nasıldım" kaydı.' },
    iyigeceler:{ e:'🌙', t:'Sesli İyi Geceler', m:'gunluk', audio:10, streak:true, d:'Her gece birbirinize 10 saniyelik ses bırakın; seri bozulmasın 🔥' },
    minnet:{ e:'🫙', t:'Minnet Kavanozu', m:'gunluk', text:true, week:true, d:'Her hafta "bu hafta sana minnettarım çünkü…" notu. Yıl sonunda kavanoz açılır.' },
    sabahaksam:{ e:'🌤️', t:'Sabah Niyet – Akşam Sonuç', m:'gunluk', text:true, two:true, d:'Sabah niyetini yaz, akşam sonucunu. Birbirinize tezahürat edin.' },
    kelimegun:{ e:'📝', t:'Bir Kelime Bir Gün', m:'zincir', word:true, d:'Her gün sırayla bir kelime; yıl sonunda ortak şiiriniz çıksın.' },
    // ---------- ORTAK LİSTE ----------
    filmgunluk:{ e:'🎞️', t:'Film Günlüğümüz', m:'liste', rate:true, d:'İzlediklerinizi puanlayın, kısa yorum yazın. Yıl sonu en iyiler listesi.' },
    okuma:{ e:'📚', t:'Okuma Rafımız', m:'liste', rate:true, shelf:['Okuyacaklarımız', 'Okuyoruz', 'Okuduk'], d:'Kitaplarınız, ilerleme ve sevdiğiniz alıntılar.' },
    listeler:{ e:'📋', t:'Ortak Liste Defteri', m:'liste', shelf:['İzlenecek filmler', 'Gidilecek kafeler', 'Söylenecek şarkılar', 'Gidilecek yerler', 'Denenecek yemekler'], d:'Maddeyi bitirince ✅ ve tarih.' },
    hedef:{ e:'🎯', t:'Ortak Hedefler & Kumbara', m:'hedef', d:'"Tatil için 5.000 ₺" gibi hedefler; ikiniz de ekledikçe çubuk dolsun.' },
    pano:{ e:'📌', t:'Hayal Panosu', m:'liste', img:true, shelf:['Evimiz', 'Düğün', 'Tatil', 'Stil', 'Yemek'], d:'Pinterest gibi: görsel ve fikirleri birlikte toplayın.' },
    sarki:{ e:'🎼', t:'Ortak Şarkı Yazma', m:'zincir', d:'Sırayla birer dize ekleyin; sonunda bir şarkınız olsun.' },
    emojihikaye:{ e:'📖', t:'Emoji Hikâyesi', m:'zincir', emoji:true, d:'Sırayla birer emoji ekleyin; 10 emojide ikiniz de hikâyeyi yazıp karşılaştırın.' },
    addyours:{ e:'🔗', t:'"Senin Sıran" Zinciri', m:'liste', img:true, chain:true, shelf:['Bugünkü kahven', 'Pencereden manzara', 'Ayakkabıların', 'Masan', 'Akşam yemeği', 'En sevdiğin köşe', 'Gökyüzü'], d:'Biriniz temayı başlatır, diğeri ekler; zincir uzasın.' },
    hinge:{ e:'🪪', t:'Profil Kartları', m:'liste', prompt:true, d:'"Beni en çok güldüren şey…" gibi kartlar; karşı taraf kalp ya da yorum bırakır.', L:['Beni en çok güldüren şey…', 'Benimle ilgili şaşırtıcı bir gerçek…', 'İdeal pazar günüm…', 'Asla vazgeçemeyeceğim şey…', 'Bana yazınca hemen cevap verdiren şey…', 'Birlikte yapmak istediğim ilk şey…', 'En tuhaf yeteneğim…', 'En sevdiğim anımız…'] },
    // ---------- ZAMAN KAPSÜLÜ ----------
    mevsim:{ e:'🍂', t:'Mevsim Kapsülü', m:'kapsul', season:true, d:'Mevsim başında birbirinize yazın; mevsim bitince açılır.' },
    gelecekbiz:{ e:'⏳', t:'Gelecek Bize Mektup', m:'kapsul', days:365, d:'1 yıl sonra açılacak ortak mektup.' },
    kavusma:{ e:'🎁', t:'Kavuşma Paketi', m:'kavusma', d:'Buluşmaya 7 gün kala her gün açılan küçük sürpriz kutuları; içini o hazırlar.' }
  };

  // ======== MOTORLAR ========
  function kart(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let last = null, d = {};
    const draw = () => { body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card center y-kart ${last ? 'show' : ''}"><div style="font-size:46px">${c.e}</div><h3>${last ? esc(last) : 'Kart çekmeye hazır'}</h3></div>
      <button class="btn pink full" id="yK">🎲 ${last ? 'Tekrar çek' : 'Kart çek'}</button>${c.send && last ? '<button class="btn sec full" id="yS" style="margin-top:8px">💌 Ona gönder</button>' : ''}
      ${Object.keys(d.log || {}).length ? `<div class="section-title">Son çekilenler</div>${Object.values(d.log).sort((a, b) => b.ts - a.ts).slice(0, 10).map(x => `<div class="small">${N(x.by)}: ${esc(x.v)} <span class="mut">${new Date(x.ts).toLocaleDateString('tr-TR')}</span></div>`).join('')}` : ''}`; };
    body.onclick = e => { if (e.target.id === 'yK') { const el = $('.y-kart', body); el && el.classList.add('spin'); vibrate(15); setTimeout(() => { last = pick(c.L); ref.child('log').push({ by:ME, v:last, ts:Date.now() }); draw(); }, 350); }
      if (e.target.id === 'yS') { ping(c.e + ' ' + c.t, `${nameOf(ME)}: ${last}`, true); toast('💌 Gönderildi'); } };
    const cb = ref.child('log').limitToLast(10).on('value', s => { d.log = s.val() || {}; draw(); }); onClean(() => ref.child('log').off('value', cb)); }); }

  function esles(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, tab = 'kart';
    const all = () => c.L.concat(Object.values(d.extra || {}).map(x => x.t)).filter((x, i, a) => a.indexOf(x) === i);
    const vote = (u, t) => ((d.v || {})[u] || {})[btoa(unescape(encodeURIComponent(t))).replace(/[^A-Za-z0-9]/g, '').slice(0, 40)];
    const kk = t => btoa(unescape(encodeURIComponent(t))).replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
    const draw = () => { const L = all(), left = L.filter(t => vote(ME, t) === undefined), match = L.filter(t => vote(ME, t) === 1 && vote(PARTNER, t) === 1);
      body.innerHTML = `<div class="seg"><button class="${tab === 'kart' ? 'on' : ''}" data-tb="kart">Kartlar (${left.length})</button><button class="${tab === 'es' ? 'on' : ''}" data-tb="es">💞 Eşleşmeler (${match.length})</button></div>
        ${tab === 'es' ? (match.map(t => `<div class="cs-it"><span>💞 ${esc(t)}</span></div>`).join('') || '<p class="mut center">Henüz eşleşme yok</p>')
        : left.length ? `<p class="mut small center">${esc(c.d)}</p><div class="card center y-sw"><h2>${esc(left[0])}</h2></div><div class="row2"><button class="btn sec" data-yv="0">👎 Hayır</button><button class="btn pink" data-yv="1" data-t="${esc(left[0])}">💗 Evet</button></div>`
        : '<p class="center">Hepsini oyladın ✅ Eşleşmelere bak!</p>'}
        ${c.add ? '<div class="row2" style="margin-top:12px"><input id="yA" maxlength="40" placeholder="Yeni ekle"><button class="btn sec" id="yAd">Ekle</button></div>' : ''}`; };
    body.onclick = e => { const t = e.target; const tb = t.closest('[data-tb]'); if (tb) { tab = tb.dataset.tb; draw(); return; }
      const v = t.closest('[data-yv]'); if (v) { const L = all().filter(x => vote(ME, x) === undefined); const it = L[0]; if (!it) return; const yes = v.dataset.yv === '1';
        ref.child(`v/${ME}/${kk(it)}`).set(yes ? 1 : 0); if (yes && vote(PARTNER, it) === 1) { confetti(['💞', '✨'], 22); toast('💞 Eşleşme: ' + it); ping('💞 Eşleşme!', `${c.t}: ${it}`); } return; }
      if (t.id === 'yAd') { const x = $('#yA', body).value.trim(); if (x) ref.child('extra').push({ t:x.slice(0, 40), by:ME }); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function ikili(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const a = d.a || {}, me = a[ME] || {}, ot = a[PARTNER] || {}, i = c.L.findIndex((_, j) => me[j] === undefined);
      const both = c.L.filter((_, j) => me[j] !== undefined && ot[j] !== undefined), same = both.filter((_, j0) => { const j = c.L.indexOf(both[j0]); return me[j] === ot[j]; });
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p>${i >= 0 ? `<div class="card center"><small class="mut">${i + 1}/${c.L.length}</small><h3>${esc(c.L[i][0])}</h3></div><div class="row2"><button class="btn pink" data-o="0">${esc(c.L[i][1])}</button><button class="btn pink" data-o="1">${esc(c.L[i][2])}</button></div>` : '<p class="center">✅ Hepsini cevapladın</p>'}
        <div class="card center"><small class="mut">Uyum</small><div class="y-big">${both.length ? Math.round(same.length / both.length * 100) : 0}%</div><small class="mut">${both.length} ortak cevap</small></div>
        ${both.length ? c.L.map((q, j) => me[j] !== undefined && ot[j] !== undefined ? `<div class="uy-row"><span>${esc(q[0])}</span><span>${me[j] === ot[j] ? '💞 ' + esc(q[1 + me[j]]) : `${esc(q[1 + me[j]])} / ${esc(q[1 + ot[j]])}`}</span></div>` : '').join('') : ''}
        <button class="mini-btn" id="yR" style="margin-top:10px">Benim cevaplarımı sıfırla</button>`; };
    body.onclick = e => { const o = e.target.closest('[data-o]'); if (o) { const me = ((d.a || {})[ME]) || {}; const i = c.L.findIndex((_, j) => me[j] === undefined); if (i >= 0) ref.child(`a/${ME}/${i}`).set(+o.dataset.o); if (i === c.L.length - 1) ping('💯 Uyum testi', `${nameOf(ME)} uyum testini bitirdi!`); return; }
      if (e.target.id === 'yR') armOnce(e.target, () => ref.child('a/' + ME).remove()); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function yalan(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const r = d.cur;
      if (!r || r.done) body.innerHTML = `${r && r.done ? `<div class="card center"><b>${r.g === r.lie ? '🎯 Buldu!' : '😏 Kandırdın!'}</b><p>Yalan: ${esc(r.s[r.lie])}</p></div>` : ''}<div class="card"><b>3 cümle yaz</b>${[0, 1, 2].map(i => `<label class="sn-it"><input type="radio" name="yl" value="${i}" ${i === 2 ? 'checked' : ''}> <input id="yl${i}" maxlength="120" placeholder="${i + 1}. cümle"></label>`).join('')}<p class="mut small">Yalan olanı işaretle.</p><button class="btn pink full" id="ylGo">Gönder</button></div>`;
      else if (r.by === ME) body.innerHTML = `<div class="card"><p class="mut">${N(PARTNER)} tahmin ediyor…</p>${r.s.map((x, i) => `<div>${i === r.lie ? '🤥' : '✅'} ${esc(x)}</div>`).join('')}</div>`;
      else body.innerHTML = `<div class="card"><b>Hangisi yalan?</b>${r.s.map((x, i) => `<button class="sheet-item" data-g="${i}">${esc(x)}</button>`).join('')}</div>`; };
    body.onclick = e => { if (e.target.id === 'ylGo') { const s = [0, 1, 2].map(i => $('#yl' + i, body).value.trim()); if (s.some(x => !x)) return toast('3 cümle de gerekli'); const lie = +body.querySelector('[name=yl]:checked').value;
        ref.child('cur').set({ by:ME, s, lie }); ping('🤥 İki doğru bir yalan', `${nameOf(ME)} sana 3 cümle gönderdi, yalanı bul!`); return; }
      const g = e.target.closest('[data-g]'); if (g) { const r = d.cur; ref.child('cur').update({ g:+g.dataset.g, done:true }); if (+g.dataset.g === r.lie) { confetti(['🎯'], 16); addWin('yalan', ME); } else addWin('yalan', r.by); } };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && /^yl/.test(ae.id) && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function sirala(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, order = [];
    const draw = () => { const r = d.cur;
      if (!r || r.done) { const [t, items] = r && !r.done ? [r.t, r.items] : (order.length ? [d._t, d._items] : pick(c.L)); d._t = t; d._items = items;
        body.innerHTML = `${r && r.done ? `<div class="card center"><b>${r.score}/5 doğru</b><p class="small">${r.items.map((x, i) => `${i + 1}. ${esc(r.order[i])} ${r.order[i] === r.guess[i] ? '✅' : '❌'}`).join('<br>')}</p></div>` : ''}
          <div class="card"><b>${esc(t)}</b><p class="mut small">Kendine göre sıraya dizmek için sırayla dokun:</p>${items.map(x => `<button class="sheet-item" data-it="${esc(x)}">${order.includes(x) ? order.indexOf(x) + 1 + '. ' : '○ '}${esc(x)}</button>`).join('')}
          <div class="row2"><button class="btn sec" id="srX">Sıfırla</button><button class="btn pink" id="srGo" ${order.length < 5 ? 'disabled' : ''}>Ona gönder</button></div></div>`; return; }
      if (r.by === ME) { body.innerHTML = `<p class="mut center">${N(PARTNER)} sıralamanı tahmin ediyor…</p>`; return; }
      body.innerHTML = `<div class="card"><b>${esc(r.t)}</b><p class="mut small">${N(r.by)} bunları nasıl sıraladı? Sırayla dokun:</p>${r.items.map(x => `<button class="sheet-item" data-it="${esc(x)}">${order.includes(x) ? order.indexOf(x) + 1 + '. ' : '○ '}${esc(x)}</button>`).join('')}
        <div class="row2"><button class="btn sec" id="srX">Sıfırla</button><button class="btn pink" id="srT" ${order.length < 5 ? 'disabled' : ''}>Tahmin et</button></div></div>`; };
    body.onclick = e => { const t = e.target, it = t.closest('[data-it]');
      if (it) { const x = it.dataset.it; if (!order.includes(x)) order.push(x); draw(); return; }
      if (t.id === 'srX') { order = []; draw(); return; }
      if (t.id === 'srGo') { ref.child('cur').set({ by:ME, t:d._t, items:d._items, order:order.slice() }); order = []; ping('🔢 Sıralama oyunu', `${nameOf(ME)} sıralamasını tahmin etmeni istiyor`); return; }
      if (t.id === 'srT') { const r = d.cur, score = r.order.filter((x, i) => order[i] === x).length; ref.child('cur').update({ guess:order.slice(), score, done:true }); order = []; if (score >= 3) confetti(['🔢', '🎉'], 16); } };
    const cb = ref.on('value', s => { const keep = { _t:d._t, _items:d._items }; d = Object.assign(s.val() || {}, keep); draw(); }); onClean(() => ref.off('value', cb)); }); }

  function ngl(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const sunday = () => new Date(now()).getDay() === 0;
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), mine = L.filter(([, x]) => x.to === ME);
      body.innerHTML = `<div class="card"><b>🕵️ Ona gizli bir soru bırak</b><textarea id="ngT" rows="3" maxlength="300" placeholder="Merak ettiğin ama sormaya çekindiğin şey…"></textarea><button class="btn pink full" id="ngS">Kutuya at</button><p class="mut small">Sorular pazar günü açılır. "Kimden geldiği" yazmaz 😄</p></div>
        <div class="section-title">Sana gelenler (${mine.length})</div>${sunday() ? mine.map(([id, x]) => `<div class="card"><b>❓ ${esc(x.q)}</b>${x.a ? `<p>💬 ${esc(x.a)}</p>` : `<div class="row2"><input id="na${esc(id)}" maxlength="300" placeholder="Cevabın"><button class="btn sec" data-na="${esc(id)}">Cevapla</button></div>`}</div>`).join('') : `<p class="mut center">🔒 ${mine.length} soru pazar günü açılacak</p>`}
        ${L.filter(([, x]) => x.by === ME && x.a).map(([, x]) => `<div class="card"><small class="mut">Senin sorun</small><b>${esc(x.q)}</b><p>💬 ${esc(x.a)}</p></div>`).join('')}`; };
    body.onclick = e => { if (e.target.id === 'ngS') { const q = $('#ngT', body).value.trim(); if (!q) return; ref.push({ by:ME, to:PARTNER, q:q.slice(0, 300), ts:Date.now() }); toast('🕵️ Kutuya atıldı'); $('#ngT', body).value = ''; return; }
      const a = e.target.closest('[data-na]'); if (a) { const v = $('#na' + a.dataset.na, body).value.trim(); if (v) { ref.child(a.dataset.na + '/a').set(v.slice(0, 300)); ping('🕵️ Gizli sorun cevaplandı', 'Kutuya bak 👀'); } } };
    const cb = ref.limitToLast(60).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'TEXTAREA' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function mutual(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}; const wk = weekKey(new Date(now()));
    const draw = () => { const W = (d[wk] || {}), me = W[ME], ot = W[PARTNER], both = me && ot;
      body.innerHTML = `<p class="mut small center">${esc(c.d)} · Hafta ${esc(wk)}</p>
        ${both ? ['arda', 'yagmur'].map(u => `<div class="gc-letter"><small>${N(u)}</small><div class="gc-tx">${esc(W[u].t).replace(/\n/g, '<br>')}</div></div>`).join('')
          : me ? `<p class="center">✅ Mektubun hazır. ${N(PARTNER)} yazınca ikisi birden açılacak.</p>` : `<textarea id="mfT" rows="8" maxlength="4000" placeholder="Bu haftanın mektubu…"></textarea><button class="btn pink full" id="mfS">Mühürle ✉️</button>${ot ? `<p class="mut small center">${N(PARTNER)} yazdı, seni bekliyor!</p>` : ''}`}
        ${Object.keys(d).filter(x => x !== wk && d[x][ME] && d[x][PARTNER]).sort().reverse().map(x => `<details class="card"><summary>📬 ${esc(x)}</summary>${['arda', 'yagmur'].map(u => `<p><b>${N(u)}:</b> ${esc(d[x][u].t)}</p>`).join('')}</details>`).join('')}`; };
    body.onclick = e => { if (e.target.id === 'mfS') { const t = $('#mfT', body).value.trim(); if (t.length < 3) return; ref.child(`${wk}/${ME}`).set({ t, ts:Date.now() }); ping('✉️ Mektup arkadaşın yazdı', 'Sen de yaz ki ikisi birden açılsın'); } };
    const cb = ref.limitToLast(30).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'mfT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function barometre(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}; const t = today();
    const qOf = day => c.L[[...day].reduce((a, ch) => a + ch.charCodeAt(0), 0) % c.L.length];
    const draw = () => { const T = d[t] || {}; const days = Object.keys(d).sort().reverse().slice(0, 14); let sc = { arda:0, yagmur:0 };
      Object.values(d).forEach(x => { if (x.real === undefined || !x.g) return; const g = x.g; if (g.arda === undefined || g.yagmur === undefined) return; const da = Math.abs(g.arda - x.real), dy = Math.abs(g.yagmur - x.real); if (da < dy) sc.arda++; else if (dy < da) sc.yagmur++; });
      body.innerHTML = `<div class="card center"><small class="mut">Bugünün sorusu</small><h3>${esc(qOf(t))}</h3>${((T.g || {})[ME] !== undefined) ? `<p>Tahminin: <b>${T.g[ME]}</b></p>` : '<div class="row2"><input id="brG" type="number" inputmode="decimal" placeholder="Tahminin"><button class="btn pink" id="brS">Kaydet</button></div>'}</div>
        <div class="card center"><b>Skor</b><p>${N('arda')} ${sc.arda} – ${sc.yagmur} ${N('yagmur')}</p></div>
        ${days.filter(x => x !== t).map(x => { const D = d[x], g = D.g || {}; return `<div class="card"><small class="mut">${esc(x)}</small><div>${esc(qOf(x))}</div><div class="small">${N('arda')}: ${g.arda ?? '—'} · ${N('yagmur')}: ${g.yagmur ?? '—'} · Gerçek: ${D.real ?? `<input id="br${x}" type="number" style="width:90px"><button class="mini-btn" data-real="${x}">Gir</button>`}</div></div>`; }).join('')}`; };
    body.onclick = e => { if (e.target.id === 'brS') { const v = parseFloat($('#brG', body).value); if (isNaN(v)) return; ref.child(`${t}/g/${ME}`).set(v); return; }
      const r = e.target.closest('[data-real]'); if (r) { const v = parseFloat($('#br' + r.dataset.real, body).value); if (!isNaN(v)) ref.child(r.dataset.real + '/real').set(v); } };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const COLORS = ['#ff5a5f', '#ff9f43', '#feca57', '#1dd1a1', '#48dbfb', '#2e86de', '#9b59b6', '#ff6aa8', '#8395a7', '#222f3e'];
  function gunluk(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const key = () => c.week ? weekKey(new Date(now())) : today();
    const streak = () => { let n = 0; for (let i = 0; i < 400; i++) { const x = ymd(new Date(now() - i * 864e5)), D = d[x] || {}; if (D.arda && D.yagmur) n++; else if (i) break; } return n; };
    const draw = () => { const K = key(), T = d[K] || {}, me = T[ME], ot = T[PARTNER]; const days = Object.keys(d).sort().reverse();
      let top = `<p class="mut small center">${esc(c.d)}</p>`;
      if (c.seq) { const idx = Object.keys(d).length - (d[K] ? 1 : 0), task = c.L[Math.min(idx, c.L.length - 1)];
        top += `<div class="card center"><small class="mut">Gün ${Math.min(idx + 1, 30)}/30</small><h3>${esc(task)}</h3>${me ? '<p>✅ Yaptın</p>' : '<button class="btn pink full" id="gdOk">✅ Yaptım</button>'}<p class="mut small">${ot ? N(PARTNER) + ' de yaptı ✅' : N(PARTNER) + ' henüz yapmadı'}</p></div>
          <div class="y-cal">${c.L.map((_, i) => { const x = Object.keys(d).sort()[i]; const D = x ? d[x] : {}; return `<i class="${D && D.arda && D.yagmur ? 'full' : D && (D.arda || D.yagmur) ? 'half' : ''}">${i + 1}</i>`; }).join('')}</div>`; }
      else if (c.color) top += `<div class="card"><b>Bugünün rengi</b><div class="y-colors">${COLORS.map(x => `<button data-col="${x}" style="background:${x}" class="${me && me.v === x ? 'on' : ''}"></button>`).join('')}</div></div>
          <div class="y-cal">${[...Array(30)].map((_, i) => { const x = ymd(new Date(now() - (29 - i) * 864e5)), D = d[x] || {}; return `<i style="background:linear-gradient(90deg,${(D.arda || {}).v || 'var(--s3)'} 50%,${(D.yagmur || {}).v || 'var(--s3)'} 50%)" title="${x}"></i>`; }).join('')}</div><p class="mut small center">Sol yarı ${N('arda')}, sağ yarı ${N('yagmur')}</p>`;
      else if (c.audio) top += `<div class="card center">${c.streak ? `<div class="y-big">🔥 ${streak()}</div><small class="mut">günlük seri</small>` : ''}${me ? '<p>✅ Bugünkü kaydın hazır</p>' : `<button class="btn pink full" id="gdRec">🎙️ ${c.audio} sn kaydet</button>`}${ot ? `<button class="btn sec full" data-play="${esc(ot.u)}" data-mus="y-${k}-${K}" style="margin-top:8px">▶ ${N(PARTNER)}'ın kaydı</button>` : `<p class="mut small">${N(PARTNER)} henüz kaydetmedi</p>`}</div>`;
      else top += `<div class="card">${c.two ? `<b>🌅 Niyet</b>${me && me.n ? `<p>${esc(me.n)}</p>` : '<textarea id="gdN" rows="2" maxlength="300" placeholder="Bugün şunu yapacağım…"></textarea>'}<b>🌙 Sonuç</b>${me && me.s ? `<p>${esc(me.s)}</p>` : '<textarea id="gdS" rows="2" maxlength="300" placeholder="Akşam doldur"></textarea>'}` : (me ? `<p>${esc(me.v)}</p>` : `<textarea id="gdT" rows="4" maxlength="1500" placeholder="Yaz…"></textarea>`)}<button class="btn pink full" id="gdSave">Kaydet</button></div>
          ${ot && !c.week ? `<div class="card"><small class="mut">${N(PARTNER)}</small><p>${c.two ? `🌅 ${esc(ot.n || '—')}<br>🌙 ${esc(ot.s || '—')}` : esc(ot.v || '')}</p>${c.two ? '<button class="mini-btn" id="gdCheer">📣 Tezahürat</button>' : ''}</div>` : ''}`;
      if (k === 'ruya' && me && ot) { const w = x => new Set(String(x.v || '').toLocaleLowerCase('tr').split(/[^a-zçğıöşü]+/).filter(z => z.length > 3)); const A = w(me), B = w(ot), common = [...A].filter(x => B.has(x)); if (common.length) top += `<div class="card center">✨ Rüyalarınız eşleşti: <b>${common.slice(0, 5).map(esc).join(', ')}</b></div>`; }
      const hist = c.seq || c.color ? '' : days.filter(x => x !== K).slice(0, c.week ? 52 : 14).map(x => { const D = d[x]; return `<details class="card"><summary>${esc(x)}</summary>${['arda', 'yagmur'].map(u => D[u] ? `<p><b>${N(u)}:</b> ${c.audio ? `<button class="mini-btn" data-play="${esc(D[u].u)}" data-mus="y-${k}-${x}-${u}">▶</button>` : c.two ? `🌅 ${esc(D[u].n || '')} · 🌙 ${esc(D[u].s || '')}` : esc(D[u].v || '')}</p>` : '').join('')}</details>`; }).join('');
      body.innerHTML = top + (c.week && k === 'minnet' ? `<p class="mut small center">🫙 Kavanozda ${Object.values(d).reduce((a, D) => a + (D.arda ? 1 : 0) + (D.yagmur ? 1 : 0), 0)} not var. ${new Date(now()).getMonth() === 11 ? 'Aralık: kavanoz açık!' : 'Aralıkta açılacak.'}</p>` : '') + (c.week && k === 'minnet' && new Date(now()).getMonth() !== 11 ? '' : hist);
      body.querySelectorAll('[data-play]').forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); };
    body.onclick = async e => { const t = e.target, K = key();
      if (t.id === 'gdOk') { ref.child(`${K}/${ME}`).set({ v:1, ts:Date.now() }); if ((d[K] || {})[PARTNER]) confetti(['🗓️', '✨'], 16); else ping(c.e + ' ' + c.t, `${nameOf(ME)} bugünkü görevi yaptı, sıra sende!`); return; }
      const col = t.closest('[data-col]'); if (col) { ref.child(`${K}/${ME}`).set({ v:col.dataset.col, ts:Date.now() }); return; }
      if (t.id === 'gdRec') { const P = await loadMod('c-paket'); P.recordClip(c.audio, url => { ref.child(`${K}/${ME}`).set({ u:url, ts:Date.now() }); ping(c.e + ' ' + c.t, `${nameOf(ME)} sana bir ses bıraktı 💗`); }); return; }
      if (t.id === 'gdSave') { const cur = (d[K] || {})[ME] || {}; const o = c.two ? { n:(($('#gdN', body) || {}).value || cur.n || '').trim() || null, s:(($('#gdS', body) || {}).value || cur.s || '').trim() || null, ts:Date.now() } : { v:(($('#gdT', body) || {}).value || '').trim(), ts:Date.now() };
        if (!c.two && !o.v) return; ref.child(`${K}/${ME}`).set(o); toast('Kaydedildi'); return; }
      if (t.id === 'gdCheer') { ping('📣 Tezahürat!', `${nameOf(ME)}: Bugün harikasın, devam! 💪`, true); toast('📣'); } };
    const cb = ref.limitToLast(60).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'TEXTAREA' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function zincir(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const L = Object.values(d.items || {}).sort((a, b) => a.ts - b.ts), last = L[L.length - 1], myTurn = !last || last.by !== ME, todayDone = c.word && L.some(x => x.by === ME && ymd(new Date(x.ts)) === today());
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card y-chain">${L.map(x => `<span class="y-${x.by}">${esc(x.v)}</span>`).join(c.emoji ? ' ' : c.word ? ' ' : '<br>') || '<span class="mut">Henüz boş</span>'}</div>
        ${myTurn && !todayDone ? `<div class="row2"><input id="zcI" maxlength="${c.emoji ? 8 : c.word ? 24 : 120}" placeholder="${c.emoji ? 'Bir emoji' : c.word ? 'Bugünün kelimesi' : 'Bir dize'}"><button class="btn pink" id="zcS">Ekle</button></div>` : `<p class="mut center">${todayDone ? 'Bugünkü kelimeni ekledin ✨' : 'Sıra ' + N(PARTNER) + "'da"}</p>`}
        ${c.emoji && L.length >= 10 ? `<div class="card"><b>Hikâyeyi sen yaz</b><textarea id="zcH" rows="3" placeholder="Bu emojiler ne anlatıyor?">${esc(((d.h || {})[ME]) || '')}</textarea><button class="btn sec full" id="zcHS">Kaydet</button>${(d.h || {})[ME] && (d.h || {})[PARTNER] ? `<p><b>${N(PARTNER)}:</b> ${esc(d.h[PARTNER])}</p>` : ''}</div>` : ''}
        ${L.length ? '<button class="mini-btn" id="zcN">🆕 Yeni başlat (eskisi arşive)</button>' : ''}${Object.keys(d.arsiv || {}).length ? `<div class="section-title">Arşiv</div>${Object.values(d.arsiv).map(a => `<div class="card small">${esc(a)}</div>`).join('')}` : ''}`; };
    body.onclick = e => { const t = e.target;
      if (t.id === 'zcS') { const v = $('#zcI', body).value.trim(); if (!v) return; ref.child('items').push({ by:ME, v:v.slice(0, 120), ts:Date.now() }); ping(c.e + ' ' + c.t, `${nameOf(ME)} ekledi — sıra sende`); return; }
      if (t.id === 'zcHS') { ref.child('h/' + ME).set($('#zcH', body).value.trim().slice(0, 600)); return; }
      if (t.id === 'zcN') armOnce(t, () => { const L = Object.values(d.items || {}).sort((a, b) => a.ts - b.ts); ref.child('arsiv').push(L.map(x => x.v).join(c.emoji ? ' ' : c.word ? ' ' : ' / ')); ref.update({ items:null, h:null }); }); };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id && ae.id.startsWith('zc') && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function liste(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, sh = (c.shelf || [''])[0];
    const draw = () => { const L = Object.entries(d).filter(([, x]) => !c.shelf || (x.sh || c.shelf[0]) === sh).sort((a, b) => (!!a[1].done - !!b[1].done) || b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p>${c.shelf ? `<div class="pl-cats">${c.shelf.map(x => `<button class="chip ${x === sh ? 'on' : ''}" data-sh="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
        <div class="card">${c.prompt ? `<select id="lsP">${c.L.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : ''}<input id="lsT" maxlength="120" placeholder="${c.prompt ? 'Cevabın' : c.img ? 'Başlık / not' : 'Ekle'}">${c.img ? '<label class="btn sec full">🖼️ Görsel seç<input type="file" id="lsF" accept="image/*" hidden></label>' : ''}<button class="btn pink full" id="lsA">Ekle</button></div>
        ${c.img ? `<div class="y-pins">${L.map(([id, x]) => `<div class="y-pin">${x.img ? `<img src="${esc(cldThumb(x.img, 400))}" data-big="${esc(x.img)}" alt="">` : ''}<small>${esc(x.t || '')} · ${N(x.by)}</small><button class="mini-btn" data-del="${esc(id)}">✕</button></div>`).join('')}</div>`
        : L.map(([id, x]) => `<div class="card y-li ${x.done ? 'done' : ''}">${c.prompt ? `<small class="mut">${esc(x.p)}</small>` : ''}<div class="card-h"><b>${esc(x.t)}</b><small class="mut">${N(x.by)}</small></div>
          ${c.rate ? `<div class="y-rate">${['arda', 'yagmur'].map(u => `<span>${N(u)}: ${'★'.repeat((x.r || {})[u] || 0)}${'☆'.repeat(5 - ((x.r || {})[u] || 0))}</span>`).join(' ')}</div><div class="row2">${[1, 2, 3, 4, 5].map(n => `<button class="mini-btn" data-rt="${esc(id)}:${n}">${n}★</button>`).join('')}</div>${(x.c || {})[ME] ? '' : `<div class="row2"><input id="lc${esc(id)}" maxlength="200" placeholder="Kısa yorum"><button class="mini-btn" data-cm="${esc(id)}">💬</button></div>`}${Object.entries(x.c || {}).map(([u, v]) => `<div class="small">💬 ${N(u)}: ${esc(v)}</div>`).join('')}` : ''}
          ${c.prompt ? `<div class="row2"><button class="mini-btn" data-hrt="${esc(id)}">${(x.h || {})[ME] ? '💗' : '🤍'} ${Object.keys(x.h || {}).length || ''}</button></div>` : ''}
          <div class="row2">${!c.prompt ? `<button class="mini-btn" data-dn="${esc(id)}">${x.done ? '↩️' : '✅'} ${x.done ? new Date(x.done).toLocaleDateString('tr-TR') : 'Bitti'}</button>` : ''}${c.shelf && c.rate ? `<select data-mv="${esc(id)}">${c.shelf.map(s => `<option ${s === (x.sh || c.shelf[0]) ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}<button class="mini-btn" data-del="${esc(id)}">✕</button></div></div>`).join('') || '<p class="mut center">Boş</p>'}`; };
    body.onclick = async e => { const t = e.target;
      const s = t.closest('[data-sh]'); if (s) { sh = s.dataset.sh; draw(); return; }
      if (t.id === 'lsA') { const v = $('#lsT', body).value.trim(), f = c.img && $('#lsF', body).files[0]; if (!v && !f) return; t.disabled = true; let img = null;
        try { if (f) img = await cloudUpload(await shrinkImage(f)); } catch(err) { toast('Yüklenemedi'); }
        ref.push({ t:v.slice(0, 120), p:c.prompt ? $('#lsP', body).value : null, img, sh:c.shelf ? sh : null, by:ME, ts:Date.now() }); if (c.chain) ping('🔗 Senin sıran!', `${nameOf(ME)} "${sh}" zincirine ekledi`); t.disabled = false; return; }
      const dn = t.closest('[data-dn]'); if (dn) { const x = d[dn.dataset.dn]; ref.child(dn.dataset.dn + '/done').set(x.done ? null : Date.now()); return; }
      const rt = t.closest('[data-rt]'); if (rt) { const [id, n] = rt.dataset.rt.split(':'); ref.child(`${id}/r/${ME}`).set(+n); return; }
      const cm = t.closest('[data-cm]'); if (cm) { const v = $('#lc' + cm.dataset.cm, body).value.trim(); if (v) ref.child(`${cm.dataset.cm}/c/${ME}`).set(v.slice(0, 200)); return; }
      const h = t.closest('[data-hrt]'); if (h) { const x = d[h.dataset.hrt]; ref.child(`${h.dataset.hrt}/h/${ME}`).set((x.h || {})[ME] ? null : true); if (!(x.h || {})[ME] && x.by !== ME) ping('💗 Profil kartın beğenildi', x.p); return; }
      const dl = t.closest('[data-del]'); if (dl) { armOnce(dl, () => ref.child(dl.dataset.del).remove()); return; }
      const bg = t.closest('[data-big]'); if (bg) showImg(bg.dataset.big); };
    body.onchange = e => { const mv = e.target.closest('[data-mv]'); if (mv) ref.child(mv.dataset.mv + '/sh').set(mv.value); };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae.type !== 'file' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function hedef(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card"><input id="hdT" maxlength="50" placeholder="Hedef (ör. Yaz tatili)"><div class="row2"><input id="hdN" type="number" inputmode="decimal" placeholder="Hedef tutar / sayı"><input id="hdU" maxlength="6" placeholder="Birim (₺, gün…)" value="₺"></div><button class="btn pink full" id="hdA">Hedef ekle</button></div>
      ${Object.entries(d).map(([id, x]) => { const sum = Object.values(x.add || {}).reduce((a, y) => a + (+y.n || 0), 0), p = Math.min(100, sum / (x.goal || 1) * 100);
        return `<div class="card"><div class="card-h"><b>${p >= 100 ? '🏆' : '🎯'} ${esc(x.t)}</b><small class="mut">${sum.toLocaleString('tr-TR')} / ${(+x.goal).toLocaleString('tr-TR')} ${esc(x.u || '')}</small></div><div class="sn-bar" style="height:12px"><i style="width:${p}%"></i></div>
          <small class="mut">${['arda', 'yagmur'].map(u => `${N(u)}: ${Object.values(x.add || {}).filter(y => y.by === u).reduce((a, y) => a + (+y.n || 0), 0).toLocaleString('tr-TR')}`).join(' · ')}</small>
          <div class="row2"><input id="hd${esc(id)}" type="number" inputmode="decimal" placeholder="Ekle"><button class="btn sec" data-ad="${esc(id)}">＋</button><button class="mini-btn" data-del="${esc(id)}">✕</button></div></div>`; }).join('') || '<p class="mut center">Henüz hedef yok</p>'}`; };
    body.onclick = e => { const t = e.target;
      if (t.id === 'hdA') { const tt = $('#hdT', body).value.trim(), n = parseFloat($('#hdN', body).value); if (!tt || !(n > 0)) return toast('Ad ve tutar gerekli'); ref.push({ t:tt, goal:n, u:$('#hdU', body).value.trim().slice(0, 6), by:ME, ts:Date.now() }); return; }
      const a = t.closest('[data-ad]'); if (a) { const n = parseFloat($('#hd' + a.dataset.ad, body).value); if (!n) return; ref.child(a.dataset.ad + '/add').push({ by:ME, n, ts:Date.now() }); const x = d[a.dataset.ad]; const sum = Object.values(x.add || {}).reduce((s, y) => s + (+y.n || 0), 0) + n; if (sum >= x.goal) { confetti(['🏆', '🎉', '💰'], 30); ping('🏆 Hedefe ulaştınız!', x.t, true); } else ping('🎯 ' + x.t, `${nameOf(ME)} ${n} ${x.u || ''} ekledi`); return; }
      const dl = t.closest('[data-del]'); if (dl) armOnce(dl, () => ref.child(dl.dataset.del).remove()); };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const seasonEnd = () => { const t = new Date(now()), y = t.getFullYear(), m = t.getMonth(); const ends = [[2, 1], [5, 1], [8, 1], [11, 1]].map(([mm]) => new Date(y, mm, 1)); let e = ends.find(x => x > t) || new Date(y + 1, 2, 1); return e.getTime(); };
  function kapsul(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card"><textarea id="kpT" rows="5" maxlength="3000" placeholder="Mektubun…"></textarea><button class="btn pink full" id="kpS">Mühürle 🔒</button><p class="mut small">${new Date(c.season ? seasonEnd() : now() + c.days * 864e5).toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })} tarihinde açılır. İçerik zamanı gelene kadar kimse göremez.</p></div>
        ${L.map(([id, x]) => `<div class="card"><div class="card-h"><b>${N(x.by)}</b><small class="mut">${new Date(x.at).toLocaleDateString('tr-TR')}</small></div>${x.text ? `<p>${esc(x.text).replace(/\n/g, '<br>')}</p>` : now() >= x.at ? `<button class="btn pink full" data-op="${esc(id)}">🔓 Aç</button>` : '<p class="mut">🔒 Mühürlü</p>'}</div>`).join('')}`; };
    body.onclick = async e => { const t = e.target;
      if (t.id === 'kpS') { const v = $('#kpT', body).value.trim(); if (!v) return; const at = c.season ? seasonEnd() : now() + c.days * 864e5; let o = { by:ME, at, ts:Date.now() };
        try { const r = await workerCall('/tl', { op:'seal', data:v, at }); if (r && r.sealed) o.sealed = r.sealed; else o.late = v; } catch(err) { o.late = v; }
        await ref.push(o); toast('🔒 Mühürlendi'); ping(c.e + ' ' + c.t, `${nameOf(ME)} bir kapsül mühürledi`); return; }
      const op = t.closest('[data-op]'); if (op) { const x = d[op.dataset.op]; let txt = x.late || '';
        if (x.sealed) { try { const r = await workerCall('/tl', { op:'open', sealed:x.sealed, at:x.at }); if (!r || !r.ok) throw new Error(r && r.error); txt = r.data; } catch(err) { return toast('Açılamadı'); } }
        ref.child(op.dataset.op).update({ text:txt, sealed:null, late:null }); confetti(['💌', '✨'], 20); } };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'kpT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function kavusma(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, meet = null;
    const draw = () => { const md = meet ? parseD(meet) : null, left = md ? dDiff(today0(), md) : null; const mine = (d[PARTNER] || {}), forMe = (d[ME] || {});
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p>${!md ? '<p class="center">📅 Önce ana sayfadaki "Kavuşma" tarihini gir.</p>' : `<div class="card center"><div class="y-big">${Math.max(0, left)}</div><small class="mut">gün kaldı</small></div>`}
        <div class="section-title">Senin için kutular</div><div class="y-boxes">${[7, 6, 5, 4, 3, 2, 1].map(n => { const x = forMe[n]; const open = md && left !== null && left <= n; return `<button class="y-box ${open ? 'open' : ''}" ${open && x ? `data-show="${n}"` : ''}>${open ? (x ? '🎁' : '📭') : '🔒'}<small>${n}. gün</small></button>`; }).join('')}</div>
        <div class="section-title">${N(PARTNER)} için hazırla</div>${[7, 6, 5, 4, 3, 2, 1].map(n => `<div class="row2"><input id="kv${n}" maxlength="300" placeholder="${n} gün kala: küçük bir sürpriz mesaj" value="${esc((mine[n] || {}).t || '')}"><button class="mini-btn" data-sv="${n}">💾</button></div>`).join('')}`; };
    body.onclick = e => { const s = e.target.closest('[data-sv]'); if (s) { const v = $('#kv' + s.dataset.sv, body).value.trim(); R(`y/${k}/${PARTNER}/${s.dataset.sv}`).set(v ? { t:v, by:ME } : null); toast('💾'); return; }
      const sh = e.target.closest('[data-show]'); if (sh) { const x = (d[ME] || {})[sh.dataset.show]; confetti(['🎁', '💞'], 20); openSheet(`<div class="kt-card"><div class="kt-e">🎁</div><h3>${sh.dataset.show} gün kaldı!</h3><p>${esc(x.t)}</p><small>— ${N(x.by)}</small></div>`); } };
    R('meet').once('value').then(s => { meet = (s.val() || {}).date || null; draw(); });
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id && ae.id.startsWith('kv')) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const ENG = { kart, esles, ikili, yalan, sirala, ngl, mutual, barometre, gunluk, zincir, liste, hedef, kapsul, kavusma };
  const API = { F, ENG };
  Object.entries(F).forEach(([k, c]) => { API[k] = () => ENG[c.m](k, c); });
  LILY.register('y-motor', API);
})();


// ---- y-oyun.js ----
;// 3.5 — Yeni oyunlar: Penaltı, Sayı Düellosu, Hazine Şifresi, Günün Kelimesi (Wordle), Hafıza Düellosu, Süreli Kelime Zinciri,
// Kafa Kafaya Bil, Çift Milyoner, Dedektif Mesajı, Haftalık Turnuva.
(() => {
  const N = u => esc(nameOf(u)); const OTHER = u => u === 'arda' ? 'yagmur' : 'arda';
  const ping = (t, b) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' });
  const page = (t, fn) => openPage(t, (body, onClean) => { const ref = R('y3/' + fn.id); let d = {}; const api = { ref, body, get d(){ return d; } };
    body.onclick = e => fn.click && fn.click(e, api); const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae.value && body.contains(ae)) return; fn.draw(api); }); onClean(() => { ref.off('value', cb); fn.clean && fn.clean(); }); });

  // ---- Penaltı: atan yön seçer, kaleci yön seçer; 5'er atış ----
  const DIR = ['↖️ Sol üst', '⬅️ Sol alt', '⬆️ Orta', '↗️ Sağ üst', '➡️ Sağ alt'];
  const penalti = { id:'penalti', draw(a){ const d = a.d, r = d.r || [], n = r.length, shooter = n % 2 ? 'yagmur' : 'arda', keeper = OTHER(shooter), sc = { arda:0, yagmur:0 }; r.forEach((x, i) => { if (x.goal) sc[i % 2 ? 'yagmur' : 'arda']++; });
      const over = n >= 10 && sc.arda !== sc.yagmur, cur = d.cur || {};
      a.body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc[u]}</b></div>`).join('')}</div>
        <div class="pn-goal">${r.slice(-1).map(x => `<div class="pn-res">${x.goal ? '⚽ GOL!' : '🧤 Kurtardı!'}</div>`).join('')}</div>
        ${over ? `<div class="card center"><h3>🏆 ${N(sc.arda > sc.yagmur ? 'arda' : 'yagmur')} kazandı!</h3><button class="btn pink" id="pnN">Yeni maç</button></div>`
        : `<p class="center">Atış ${n + 1} · Atan: <b>${N(shooter)}</b> · Kaleci: <b>${N(keeper)}</b></p>${cur[ME] !== undefined ? `<p class="mut center">Seçimin yapıldı, ${N(PARTNER)} bekleniyor…</p>` : `<div class="pn-grid">${DIR.map((x, i) => `<button class="btn sec" data-pd="${i}">${x}</button>`).join('')}</div><p class="mut small center">${ME === shooter ? 'Şutu nereye çekiyorsun?' : 'Hangi köşeye atlıyorsun?'}</p>`}`}
        <p class="mut small center">${r.map((x, i) => (i % 2 ? '🟪' : '🟦') + (x.goal ? '⚽' : '❌')).join(' ')}</p>`; },
    click(e, a){ const t = e.target; if (t.id === 'pnN') { a.ref.set({}); return; } const p = t.closest('[data-pd]'); if (!p) return;
      a.ref.transaction(v => { v = v || {}; v.cur = v.cur || {}; if (v.cur[ME] !== undefined) return; v.cur[ME] = +p.dataset.pd; const r = v.r || [], sh = r.length % 2 ? 'yagmur' : 'arda';
        if (v.cur.arda !== undefined && v.cur.yagmur !== undefined) { const s = v.cur[sh], k = v.cur[OTHER(sh)]; r.push({ s, k, goal:s !== k }); v.r = r; v.cur = null; } return v; })
        .then(r => { const v = r.snapshot.val() || {}; const rr = v.r || []; if (!v.cur) { const L = rr[rr.length - 1]; if (L) vibrate(L.goal ? [40, 30, 80] : 30); } else ping('⚽ Penaltı', 'Sıra sende!'); }); } };

  // ---- Sayı Düellosu: herkes 1-100 arası gizli sayı; sırayla tahmin, büyük/küçük ----
  const sayi = { id:'sayi', draw(a){ const d = a.d, s = d.s || {}, g = d.g || [], turn = g.length % 2 ? 'yagmur' : 'arda', win = d.win;
      a.body.innerHTML = win ? `<div class="card center"><h3>🏆 ${N(win)} buldu!</h3><p>Sayılar: ${N('arda')} ${s.arda} · ${N('yagmur')} ${s.yagmur}</p><button class="btn pink" id="syN">Yeni oyun</button></div>`
        : s[ME] === undefined ? `<div class="card"><b>1–100 arası gizli sayını seç</b><div class="row2"><input id="syS" type="number" min="1" max="100"><button class="btn pink" id="sySet">Kilitle</button></div></div>`
        : s[PARTNER] === undefined ? `<p class="center mut">Senin sayın ${s[ME]} 🔒 · ${N(PARTNER)} sayısını seçiyor…</p>`
        : `<p class="center">Sıra: <b>${N(turn)}</b> · Onun sayısını bul!</p>${turn === ME ? '<div class="row2"><input id="syG" type="number" min="1" max="100" placeholder="Tahmin"><button class="btn pink" id="syT">Tahmin et</button></div>' : ''}
          ${['arda', 'yagmur'].map(u => `<div class="card"><b>${N(u)}'ın tahminleri</b><div class="small">${g.filter(x => x.by === u).map(x => `${x.v} ${x.r}`).join(' · ') || '—'}</div></div>`).join('')}`; },
    click(e, a){ const t = e.target, d = a.d;
      if (t.id === 'syN') a.ref.set({});
      if (t.id === 'sySet') { const v = Math.round(+$('#syS', a.body).value); if (!(v >= 1 && v <= 100)) return toast('1–100'); a.ref.child('s/' + ME).set(v); ping('🔢 Sayı düellosu', `${nameOf(ME)} sayısını seçti`); }
      if (t.id === 'syT') { const v = Math.round(+$('#syG', a.body).value); if (!(v >= 1 && v <= 100)) return; const target = (d.s || {})[PARTNER]; const r = v === target ? '🎯' : v < target ? '⬆️' : '⬇️';
        const g = (d.g || []).concat({ by:ME, v, r }); a.ref.update(Object.assign({ g }, r === '🎯' ? { win:ME } : {})); if (r === '🎯') { confetti(['🎯', '🎉'], 20); addWin('sayi', ME); } else ping('🔢 Sayı düellosu', 'Sıra sende'); } } };

  // ---- Hazine Şifresi: 4 haneli şifre (rakamlar farklı), ipucu: 🟢 doğru yer, 🟡 var ama yeri yanlış ----
  const sifre = { id:'sifre', draw(a){ const d = a.d, c = d.c, tries = d.t || [];
      if (!c || c.done) { a.body.innerHTML = `${c && c.done ? `<div class="card center"><h3>${c.win ? '🗝️ Sandık açıldı!' : '🔒 Açılamadı'}</h3><p>Şifre: <b>${esc(c.code)}</b></p>${c.msg ? `<p>💌 ${esc(c.msg)}</p>` : ''}</div>` : ''}
        <div class="card"><b>🗝️ Hazine sandığı hazırla</b><input id="sfC" maxlength="4" inputmode="numeric" placeholder="4 haneli şifre (rakamlar farklı)"><input id="sfM" maxlength="200" placeholder="Sandığın içindeki mesaj"><button class="btn pink full" id="sfGo">Kilitle</button></div>`; return; }
      if (c.by === ME) { a.body.innerHTML = `<p class="center mut">${N(PARTNER)} sandığı açmaya çalışıyor (${tries.length}/10)…</p>${tries.map(x => `<div class="sf-row">${esc(x.g)} ${x.h}</div>`).join('')}`; return; }
      a.body.innerHTML = `<p class="center">🗝️ ${N(c.by)}'ın sandığı · 10 hakkın var</p><div class="row2"><input id="sfG" maxlength="4" inputmode="numeric" placeholder="4 rakam"><button class="btn pink" id="sfT">Dene</button></div>${tries.map(x => `<div class="sf-row">${esc(x.g)} ${x.h}</div>`).join('')}<p class="mut small">🟢 doğru rakam doğru yerde · 🟡 rakam var ama yeri yanlış</p>`; },
    click(e, a){ const t = e.target, d = a.d;
      if (t.id === 'sfGo') { const code = $('#sfC', a.body).value.trim(); if (!/^\d{4}$/.test(code) || new Set(code).size !== 4) return toast('4 farklı rakam'); a.ref.set({ c:{ by:ME, code, msg:$('#sfM', a.body).value.trim().slice(0, 200) }, t:[] }); ping('🗝️ Hazine sandığı', `${nameOf(ME)} sana şifreli bir sandık hazırladı!`); }
      if (t.id === 'sfT') { const g = $('#sfG', a.body).value.trim(); if (!/^\d{4}$/.test(g)) return; const code = d.c.code; let h = ''; for (let i = 0; i < 4; i++) h += g[i] === code[i] ? '🟢' : code.includes(g[i]) ? '🟡' : '⚪';
        const tr = (d.t || []).concat({ g, h }); const win = g === code; a.ref.update({ t:tr }); if (win || tr.length >= 10) { a.ref.child('c').update({ done:true, win }); if (win) { confetti(['🗝️', '💰', '✨'], 26); addWin('sifre', ME); } } } } };

  // ---- Günün Kelimesi (Wordle): her gün aynı 5 harfli kelime, 6 hak, sonuçlar karşılaştırılır ----
  const W5 = ['kalem', 'kitap', 'deniz', 'güneş', 'bulut', 'çiçek', 'sevgi', 'masal', 'şarkı', 'dolap', 'kapak', 'tatlı', 'ekmek', 'limon', 'çilek', 'kiraz', 'armut', 'balık', 'kuzey', 'güney', 'orman', 'nehir', 'şehir', 'sokak', 'köprü', 'kulak', 'dudak', 'mutlu', 'hayal', 'bahar', 'tavla', 'resim', 'müzik', 'kahve', 'tabak', 'kaşık', 'çatal', 'bıçak', 'fırın', 'salon', 'perde', 'yatak', 'lamba', 'radyo', 'vapur', 'araba', 'gölge', 'sabah', 'akşam', 'öğlen', 'yarın', 'dünya', 'çadır', 'bavul', 'valiz', 'kumru', 'serçe', 'tilki', 'geyik', 'koyun', 'zebra', 'panda', 'koala', 'tavuk', 'hindi', 'ördek', 'pasta', 'börek', 'simit', 'çorba', 'kalbi', 'duvar', 'kapı'.padEnd(5, 'k'), 'yüzük', 'kolye', 'saçak', 'boyun', 'omuz'.padEnd(5, 'a')].filter(w => w.length === 5 && !['kapık', 'omuza'].includes(w));
  const wordOfDay = () => W5[[...ymd(new Date(now()))].reduce((x, c) => x * 31 + c.charCodeAt(0) >>> 0, 7) % W5.length];
  const kelime = { id:'wordle', draw(a){ const day = ymd(new Date(now())), D = (a.d[day] || {}), me = D[ME] || [], ot = D[PARTNER] || [], w = wordOfDay(), done = me.includes(w) || me.length >= 6;
      const row = g => [...g].map((ch, i) => `<i class="${ch === w[i] ? 'g' : w.includes(ch) ? 'y' : 'x'}">${done ? esc(ch.toLocaleUpperCase('tr')) : ''}</i>`).join('');
      a.body.innerHTML = `<p class="mut small center">Günün 5 harfli kelimesini 6 denemede bul. İkinize aynı kelime gelir.</p><div class="wd-grid">${me.map(g => `<div class="wd-row">${[...g].map((ch, i) => `<i class="${ch === w[i] ? 'g' : w.includes(ch) ? 'y' : 'x'}">${esc(ch.toLocaleUpperCase('tr'))}</i>`).join('')}</div>`).join('')}${[...Array(Math.max(0, 6 - me.length))].map(() => '<div class="wd-row">' + '<i></i>'.repeat(5) + '</div>').join('')}</div>
        ${done ? `<p class="center"><b>${me.includes(w) ? `🎉 ${me.length}/6` : '😔 Kelime: ' + esc(w.toLocaleUpperCase('tr'))}</b></p>` : '<div class="row2"><input id="wdG" maxlength="5" autocapitalize="none" placeholder="5 harf"><button class="btn pink" id="wdT">Dene</button></div>'}
        <div class="card"><b>${N(PARTNER)}</b>${ot.length ? ot.map(g => `<div class="wd-row sm">${row(g).replace(/>[^<]+</g, '><')}</div>`).join('') : '<p class="mut small">Henüz oynamadı</p>'}${ot.includes(w) ? `<p class="small">✅ ${ot.length}/6</p>` : ''}</div>`; },
    click(e, a){ if (e.target.id !== 'wdT') return; const g = $('#wdG', a.body).value.trim().toLocaleLowerCase('tr'); if (g.length !== 5 || !/^[a-zçğıöşü]+$/.test(g)) return toast('5 harfli bir kelime yaz');
      const day = ymd(new Date(now())); const me = ((a.d[day] || {})[ME] || []).concat(g); a.ref.child(`${day}/${ME}`).set(me); if (g === wordOfDay()) { confetti(['🟩', '🎉'], 20); ping('🟩 Günün kelimesi', `${nameOf(ME)} ${me.length}/6 ile buldu!`); } } };

  // ---- Hafıza Düellosu: sırayla iki kart aç, eşleşen puan ----
  const EMO = ['🌸', '🐱', '🍓', '⭐', '🌙', '🎈', '🍀', '🦋', '🎵', '💎', '🍩', '🐢'];
  const hafiza = { id:'hafiza', draw(a){ const d = a.d; if (!d.cards) { a.body.innerHTML = '<p class="center">Sırayla iki kart açın; eşleşen kartlar puan.</p><button class="btn pink full" id="hfN">Başlat</button>'; return; }
      const sc = d.sc || {}, turn = d.turn || 'arda', open = d.open || [], won = d.won || {}; const over = Object.keys(won).length === d.cards.length;
      a.body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div><p class="center small">${over ? '🏁 Bitti!' : 'Sıra: <b>' + N(turn) + '</b>'}</p>
        <div class="hf-grid">${d.cards.map((c, i) => `<button class="hf-c ${won[i] ? 'won ' + won[i] : ''} ${open.includes(i) ? 'open' : ''}" data-hc="${i}">${won[i] || open.includes(i) ? c : ''}</button>`).join('')}</div>${over ? '<button class="btn pink full" id="hfN">Yeni oyun</button>' : ''}`; },
    click(e, a){ const t = e.target; if (t.id === 'hfN') { const c = EMO.concat(EMO).sort(() => Math.random() - .5); a.ref.set({ cards:c, turn:'arda', sc:{ arda:0, yagmur:0 } }); return; }
      const h = t.closest('[data-hc]'); if (!h) return; const i = +h.dataset.hc;
      a.ref.transaction(v => { if (!v || v.turn !== ME) return; const open = v.open || [], won = v.won || {}; if (open.length >= 2 || open.includes(i) || won[i]) return; open.push(i); v.open = open;
        if (open.length === 2) { const [x, y] = open; if (v.cards[x] === v.cards[y]) { won[x] = won[y] = ME; v.won = won; v.sc[ME] = (v.sc[ME] || 0) + 1; v.open = []; } else v.pend = Date.now(); } return v; })
        .then(r => { const v = r.snapshot.val(); if (v && v.pend && (v.open || []).length === 2) setTimeout(() => a.ref.transaction(w => { if (!w || !w.pend) return; w.open = []; w.pend = null; w.turn = OTHER(w.turn); return w; }).then(() => ping('🃏 Hafıza düellosu', 'Sıra sende')), 1100); }); } };

  // ---- Süreli Kelime Zinciri: son harfle başlayan kelime, 10 sn ----
  const zincir = { id:'kzincir', draw(a){ const d = a.d, L = d.w || [], last = L[L.length - 1], turn = L.length % 2 ? OTHER(d.first || 'arda') : (d.first || 'arda'), left = d.at ? Math.max(0, 10 - (Date.now() - d.at) / 1000) : 10;
      a.body.innerHTML = d.lose ? `<div class="card center"><h3>⏰ ${N(d.lose)} süreyi kaçırdı!</h3><p>${L.length} kelimelik zincir</p><button class="btn pink" id="kzN">Yeni tur</button></div>`
        : !L.length ? `<p class="center">Biri bir kelimeyle başlasın; diğeri son harfle devam etsin. Her sıra 10 saniye!</p><div class="row2"><input id="kzW" placeholder="İlk kelime"><button class="btn pink" id="kzS">Başla</button></div>`
        : `<div class="card center"><small class="mut">Son kelime</small><h2>${esc(last.v)}</h2><p>Sıra: <b>${N(turn)}</b> · <b id="kzT">${left.toFixed(0)}</b> sn · "${esc(last.v.slice(-1).toLocaleUpperCase('tr'))}" ile başla</p></div>${turn === ME ? '<div class="row2"><input id="kzW" placeholder="Kelime"><button class="btn pink" id="kzS">Gönder</button></div>' : ''}<p class="small mut">${L.map(x => esc(x.v)).join(' → ')}</p>`;
      clearInterval(zincir.iv); if (L.length && !d.lose) zincir.iv = setInterval(() => { const el = $('#kzT', a.body); const l = Math.max(0, 10 - (Date.now() - d.at) / 1000); if (el) el.textContent = l.toFixed(0); if (l <= 0) { clearInterval(zincir.iv); if (turn === ME) a.ref.update({ lose:ME }); } }, 300); },
    clean(){ clearInterval(zincir.iv); },
    click(e, a){ const t = e.target, d = a.d; if (t.id === 'kzN') { a.ref.set({ first:ME }); return; }
      if (t.id === 'kzS') { const v = $('#kzW', a.body).value.trim().toLocaleLowerCase('tr'); if (v.length < 2) return; const L = d.w || []; const last = L[L.length - 1];
        if (last && v[0] !== last.v.slice(-1)) return toast('Son harfle başlamalı'); if (L.some(x => x.v === v)) return toast('Bu kelime kullanıldı');
        a.ref.update({ w:L.concat({ v, by:ME }), at:Date.now(), first:d.first || ME }); ping('⛓️ Kelime zinciri', `"${v}" — 10 saniyen var!`); } } };

  // ---- Kafa Kafaya Bil: kelime ekranda, karşı taraf görüntülü aramada anlatır; 60 sn ----
  const HU = ['Aslan', 'Pizza', 'Doktor', 'Uçak', 'Futbol', 'Gitar', 'Penguen', 'Dondurma', 'Öğretmen', 'Kar', 'Deniz', 'Telefon', 'Robot', 'Prenses', 'Süper kahraman', 'Kamp', 'Dans', 'Kahve', 'Ayı', 'Bisiklet', 'Doğum günü', 'Tatil', 'Sinema', 'Balık', 'Yağmur', 'Kitap', 'Ressam', 'Astronot', 'Fil', 'Muz', 'Saat', 'Ayna', 'Uyku', 'Şarkıcı', 'Hayalet', 'Korsan', 'Lunapark', 'Kek', 'Kar topu', 'Gözlük', 'Şemsiye', 'Hamburger', 'Tavşan', 'Kedi', 'Köpek', 'Polis', 'İtfaiye', 'Ambulans', 'Satranç', 'Tavla'];
  const kafa = { id:'kafa', draw(a){ const d = a.d; const left = d.t0 ? Math.max(0, 60 - (Date.now() - d.t0) / 1000) : 0;
      a.body.innerHTML = d.t0 && left > 0 ? `<div class="hu-card" id="huW">${esc(d.w || '')}</div><p class="center"><b id="huT">${Math.ceil(left)}</b> sn · ✅ ${d.ok || 0}</p><div class="row2"><button class="btn pink" id="huOk">✅ Bildim</button><button class="btn sec" id="huP">⏭ Pas</button></div><p class="mut small center">Telefonu alnına tut 😄 ${N(PARTNER)} görüntülü aramada anlatsın.</p>`
        : `<div class="card center">${d.t0 ? `<h3>⏰ Süre bitti! ${d.ok || 0} doğru</h3>` : '<h3>🤳 Kafa Kafaya Bil</h3>'}<button class="btn pink full" id="huGo">60 saniye başlat</button><button class="btn sec full" id="huC" style="margin-top:8px">📞 Görüntülü ara</button></div>`;
      clearInterval(kafa.iv); if (d.t0 && left > 0) kafa.iv = setInterval(() => { const el = $('#huT', a.body); const l = Math.max(0, 60 - (Date.now() - d.t0) / 1000); if (el) el.textContent = Math.ceil(l); if (l <= 0) { clearInterval(kafa.iv); kafa.draw(a); } }, 250); },
    clean(){ clearInterval(kafa.iv); },
    click(e, a){ const t = e.target, nx = () => HU[Math.floor(Math.random() * HU.length)];
      if (t.id === 'huGo') a.ref.set({ t0:Date.now(), w:nx(), ok:0, by:ME }); if (t.id === 'huOk') { a.ref.update({ w:nx(), ok:(a.d.ok || 0) + 1 }); vibrate(20); } if (t.id === 'huP') a.ref.update({ w:nx() }); if (t.id === 'huC') startCall('video'); } };

  // ---- Çift Milyoner: bilgi sorularıyla 10 basamak; jokerler: yarı yarıya, partneri ara ----
  const PRIZE = ['1.000', '2.000', '5.000', '10.000', '25.000', '50.000', '100.000', '250.000', '500.000', '1.000.000'];
  const milyoner = { id:'milyoner', async draw(a){ const d = a.d, me = (d[ME] || {});
      if (!me.q) { a.body.innerHTML = `<div class="card center"><h3>💰 Çift Milyoner</h3><p class="small">10 soru, 2 joker. Rekorlar: ${['arda', 'yagmur'].map(u => `${N(u)} ${(d.best || {})[u] ? PRIZE[(d.best || {})[u] - 1] : '—'}`).join(' · ')}</p><button class="btn pink full" id="mlGo">Başla</button></div>${(d.call || {})[ME] && !(d.call[ME].ans) ? `<div class="card"><b>📞 ${N(PARTNER)} seni aradı!</b><p>${esc(d.call[ME].q[0])}</p>${d.call[ME].q.slice(1).map((o, i) => `<button class="sheet-item" data-ca="${i}">${esc(o)}</button>`).join('')}</div>` : ''}`; return; }
      const q = me.q, step = me.step || 0; const call = (d.call || {})[PARTNER];
      a.body.innerHTML = `<div class="ml-ladder">${PRIZE.map((p, i) => `<span class="${i === step ? 'on' : i < step ? 'ok' : ''}">${p}</span>`).join('')}</div><div class="card"><h3>${esc(q[0])}</h3></div>
        ${q.slice(1).map((o, i) => (me.hide || []).includes(i) ? '<button class="sheet-item" disabled>—</button>' : `<button class="sheet-item" data-ml="${i}">${'ABCD'[i]}) ${esc(o)}</button>`).join('')}
        <div class="row2"><button class="btn sec" id="ml50" ${me.j50 ? 'disabled' : ''}>½ Yarı yarıya</button><button class="btn sec" id="mlTel" ${me.jtel ? 'disabled' : ''}>📞 ${N(PARTNER)}'ı ara</button><button class="btn sec" id="mlStop">💼 Çekil</button></div>
        ${call && call.ans !== undefined ? `<p class="center">📞 ${N(PARTNER)}: "Bence <b>${esc(q[1 + call.ans])}</b>"</p>` : me.jtel ? `<p class="mut center">📞 ${N(PARTNER)} düşünüyor…</p>` : ''}`; },
    click(e, a){ const t = e.target, d = a.d, me = d[ME] || {};
      const newQ = async () => { const B = await loadMod('d-bilgi'); const banks = Object.values(B.banks || B).filter(x => x && x.arr); const all = banks.flatMap(b => b.arr); const q = all[Math.floor(Math.random() * all.length)]; const o = q.slice(1).map((x, i) => [x, i]).sort(() => Math.random() - .5); return { q:[q[0], ...o.map(x => x[0])], c:o.findIndex(x => x[1] === 0) }; };
      if (t.id === 'mlGo') { newQ().then(({ q, c }) => a.ref.child(ME).set({ q, c, step:0 })); return; }
      const o = t.closest('[data-ml]'); if (o) { const ok = +o.dataset.ml === me.c; if (!ok) { toast('❌ Yanlış! Doğru: ' + me.q[1 + me.c], 3000); a.ref.child(ME).remove(); return; }
        const step = (me.step || 0) + 1; vibrate(20); if (step >= 10) { confetti(['💰', '🏆'], 40); a.ref.child('best/' + ME).set(10); a.ref.child(ME).remove(); ping('💰 Milyoner!', `${nameOf(ME)} 1.000.000'u kazandı!`); return; }
        if (step > ((d.best || {})[ME] || 0)) a.ref.child('best/' + ME).set(step); newQ().then(({ q, c }) => a.ref.child(ME).update({ q, c, step, hide:null })); a.ref.child('call/' + ME).remove(); return; }
      if (t.id === 'ml50') { const wrong = [0, 1, 2, 3].filter(i => i !== me.c).sort(() => Math.random() - .5).slice(0, 2); a.ref.child(ME).update({ hide:wrong, j50:true }); return; }
      if (t.id === 'mlTel') { a.ref.child(ME + '/jtel').set(true); a.ref.child('call/' + PARTNER).set({ q:me.q }); ping('📞 Milyoner joker!', `${nameOf(ME)} seni arıyor, bir soruya yardım et!`); return; }
      const ca = t.closest('[data-ca]'); if (ca) { a.ref.child(`call/${ME}/ans`).set(+ca.dataset.ca); a.ref.child(`call/${PARTNER}`).set({ ans:+ca.dataset.ca }); toast('📞 Cevabın iletildi'); return; }
      if (t.id === 'mlStop') { toast('💼 ' + PRIZE[(me.step || 1) - 1] + ' ile çekildin'); a.ref.child(ME).remove(); } } };

  // ---- Dedektif Mesajı: sohbetten bir mesaj; kim yazdı, ne zaman? ----
  const dedektif = { id:'dedektif', draw(a){ const d = a.d, sc = d.sc || {};
      const pool = (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => m.type === 'text' && m.text && !m.enc && m.text.length > 12 && m.text.length < 160);
      if (!pool.length) { a.body.innerHTML = '<p class="center mut">Önce sohbeti açıp mesajların yüklenmesini bekle.</p>'; return; }
      if (!dedektif.cur) dedektif.cur = pool[Math.floor(Math.random() * pool.length)]; const m = dedektif.cur;
      a.body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>
        <div class="card"><small class="mut">🕵️ Bu mesajı kim yazdı?</small><h3>"${esc(m.text)}"</h3></div>${dedektif.ans ? `<p class="center">${dedektif.ans}</p><button class="btn pink full" id="ddN">Sonraki</button>` : `<div class="row2"><button class="btn pink" data-dw="arda">${N('arda')}</button><button class="btn pink" data-dw="yagmur">${N('yagmur')}</button></div>`}`; },
    clean(){ dedektif.cur = null; dedektif.ans = null; },
    click(e, a){ const t = e.target; if (t.id === 'ddN') { dedektif.cur = null; dedektif.ans = null; dedektif.draw(a); return; }
      const w = t.closest('[data-dw]'); if (!w) return; const m = dedektif.cur, ok = w.dataset.dw === m.sender; dedektif.ans = `${ok ? '✅ Doğru!' : '❌ Yanlış!'} ${N(m.sender)} yazmış · ${new Date(m.ts).toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })}`;
      if (ok) a.ref.child('sc/' + ME).transaction(v => (v || 0) + 1); else dedektif.draw(a); } };

  // ---- Haftalık Turnuva: bu hafta kazanılan oyunlardan puan ----
  const turnuva = { id:'turnuva', draw(a){ const d = a.d, wk = weekKey(new Date(now())), W = d[wk] || {}; const sc = u => Object.values(W[u] || {}).reduce((x, y) => x + y, 0);
      const prev = Object.keys(d).filter(x => x !== wk).sort().reverse().slice(0, 6);
      a.body.innerHTML = `<p class="mut small center">Bu hafta kazandığınız her oyun 1 puan. Pazar gecesi kazanan belli olur; kaybeden bir kupon öder 😏</p>
        <div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc(u)}</b></div>`).join('')}</div>
        <div class="card"><b>Bu haftanın oyunları</b>${[...new Set([...Object.keys(W.arda || {}), ...Object.keys(W.yagmur || {})])].map(g => `<div class="uy-row"><span>${esc((typeof SCORE_GAMES !== 'undefined' && (SCORE_GAMES.find(x => x[0] === g) || [])[1]) || g)}</span><span>${(W.arda || {})[g] || 0} – ${(W.yagmur || {})[g] || 0}</span></div>`).join('') || '<p class="mut small">Henüz kazanılan oyun yok</p>'}</div>
        ${prev.length ? `<div class="section-title">Geçmiş haftalar</div>${prev.map(x => { const P = d[x] || {}, A = Object.values(P.arda || {}).reduce((s, y) => s + y, 0), Y = Object.values(P.yagmur || {}).reduce((s, y) => s + y, 0); return `<div class="uy-row"><span>${esc(x)}</span><span>${A > Y ? '🏆 ' + N('arda') : Y > A ? '🏆 ' + N('yagmur') : '🤝'} ${A}–${Y}</span></div>`; }).join('')}` : ''}`; } };

  const G = { penalti, sayi, sifre, kelime, hafiza, zincir, kafa, milyoner, dedektif, turnuva };
  const T = { penalti:'⚽ Penaltı Atışı', sayi:'🔢 Sayı Düellosu', sifre:'🗝️ Hazine Şifresi', kelime:'🟩 Günün Kelimesi', hafiza:'🃏 Hafıza Düellosu', zincir:'⛓️ Süreli Kelime Zinciri', kafa:'🤳 Kafa Kafaya Bil', milyoner:'💰 Çift Milyoner', dedektif:'🕵️ Dedektif Mesajı', turnuva:'🏆 Haftalık Turnuva' };
  const API = {}; Object.keys(G).forEach(k => API[k] = () => page(T[k], G[k]));
  LILY.register('y-oyun', API);
})();


// ---- y-ozel.js ----
;// 3.5 — Sadece İkimiz ek paket: Kazı-Kazan Mesaj, Yavaş Açılan Fotoğraf, Ateşli Bingo, Ateşli Tabu, Fısıltı Zinciri, Gece Yarısı Soru Kutusu,
// Gizli Hayranlık Mektubu (sadece 00:00–01:00), Romantik Senaryo Zarı, Gece Görevi Kartları, Bakış Kartları, Gizli İstek Kutusu, Ateşli Sıralama.
(() => {
  const N = u => esc(nameOf(u));
  const P = (t, r) => openPage(t, r, { back:openPrivateMenu });
  const ping = (t, b) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, { force:true });
  const CFG = {
    senaryo:{ e:'🎬', t:'Romantik Senaryo Zarı', m:'kart', send:true, d:'Mekân + ruh hâli + ilk cümle: bu geceki görüntülü aramanın oyunu.', L:['📍 Paris\'te bir otel balkonu · 😏 Cilveli · "Seni burada bulacağımı bilmiyordum…"', '📍 Yağmurlu bir kafe · 🥰 Romantik · "Şemsiyeni paylaşır mısın?"', '📍 Gece yarısı bir sahil · 🌙 Gizemli · "Yıldızları saymaya geldim, seni buldum."', '📍 Kar yağan bir dağ evi · 🔥 Sıcak · "Şömineyi yakmamda yardım eder misin?"', '📍 Bir maskeli balo · 🎭 Gizemli · "Maskenin altında kim var?"', '📍 Bir kütüphanenin arka rafı · 🤫 Fısıltılı · "Bu kitabı ben de arıyordum…"', '📍 Bir konser kalabalığı · 💃 Eğlenceli · "Bu şarkıda benimle dans eder misin?"', '📍 Bir tren kompartımanı · 🌄 Nostaljik · "Bu koltuk boş mu?"'] },
    gorev:{ e:'🌙', t:'Gece Görevi Kartları', m:'kart', send:true, d:'Her gece bir romantik görev; ikiniz de yapınca tamam.', L:['Ona 3 cümlelik bir aşk itirafı yaz', 'Ona uyumadan önce fısıltılı bir sesli mesaj at', 'En sevdiğin fotoğrafını "neden bu?" notuyla gönder', 'Ona yarın için tatlı bir söz ver', 'Görüntülü aramada 1 dakika sadece gözlerine bak', 'Ona en çekici bulduğun 3 şeyi söyle', 'Ona bir şarkı ithaf et ve nedenini anlat', 'Bu gece ona bir masal başlat', 'Ona bir "iyi geceler öpücüğü" sesli mesajı gönder', 'Ona seni en çok neyin heyecanlandırdığını söyle'] },
    bakis:{ e:'👀', t:'Bakış Kartları', m:'kart', send:true, d:'Görüntülü aramada yapılacak romantik bakış görevleri.', L:['30 saniye konuşmadan göz göze bakın', 'Sadece gözlerinle "seni seviyorum" de', 'Göz kırpmadan en uzun kim bakacak?', 'Gülmeden 20 saniye bakın — gülen öpücük borçlu', 'Göz göze bakarken birbirinize bir iltifat fısıldayın', 'Bakışınla onu güldürmeye çalış', 'Gözlerini kapat, onu tarif et; sonra aç ve bak'] },
    istek:{ e:'📮', t:'Gizli İstek Kutusu', m:'esles', add:true, d:'İsteğini yaz; o da aynı şeyi isterse ikinize birden açılır, istemezse hiç görünmez.', L:['Bu hafta uzun bir görüntülü gece', 'Bir sonraki buluşmada sürpriz', 'Birbirimize masaj', 'Bir gece kaçamağı', 'Birlikte banyo köpüğü', 'Kahvaltıyı yatakta yapmak', 'Bütün gün sarılarak film', 'Yeni bir şey denemek (romantik)'] },
    sira:{ e:'🔥', t:'Ateşli Sıralama', m:'sirala', d:'Listeyi kendine göre sırala; o tahmin etsin.', L:[['Senin en çekici özelliklerin', ['Gözlerin', 'Gülüşün', 'Sesin', 'Kokun', 'Ellerin']], ['En sevdiğim dokunuşun', ['Saçımla oynaman', 'Elimi tutman', 'Sarılman', 'Yanağıma öpücük', 'Sırtımı okşaman']], ['En romantik an', ['Gün batımı', 'Yağmur altında', 'Mum ışığında', 'Sabah yatakta', 'Yıldızların altında']]] }
  };
  const run = async k => { const M = await loadMod('y-motor'); M.ENG[CFG[k].m]('oz_' + k, CFG[k]); };

  function kazi(){ P('🪙 Kazı-Kazan Mesaj', (body, onClean) => { const ref = R('private3/kazi'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), mine = L.filter(([, x]) => x.to === ME);
      body.innerHTML = `<div class="card"><b>Ona gizli bir mesaj yaz</b><input id="kzT" maxlength="120" placeholder="Parmağıyla kazıyınca açılacak…"><button class="btn pink full" id="kzS">Kazı-kazan yap</button></div>
        ${mine.map(([id, x]) => `<div class="kz-card"><div class="kz-msg">${esc(x.t)}</div>${x.open ? '' : `<canvas class="kz-cv" data-k="${esc(id)}" width="300" height="110"></canvas>`}<small>${N(x.by)}</small></div>`).join('') || '<p class="mut center">Sana gelen kazı-kazan yok</p>'}`;
      body.querySelectorAll('.kz-cv').forEach(cv => { const c = cv.getContext('2d'); const g = c.createLinearGradient(0, 0, 300, 110); g.addColorStop(0, '#c0c0c0'); g.addColorStop(1, '#8e8e8e'); c.fillStyle = g; c.fillRect(0, 0, 300, 110); c.fillStyle = '#555'; c.font = 'bold 18px system-ui'; c.textAlign = 'center'; c.fillText('🪙 Kazı!', 150, 60);
        c.globalCompositeOperation = 'destination-out'; let n = 0; const sc = e => { const r = cv.getBoundingClientRect(); c.beginPath(); c.arc((e.clientX - r.left) / r.width * 300, (e.clientY - r.top) / r.height * 110, 16, 0, 7); c.fill(); if (++n === 60) ref.child(cv.dataset.k + '/open').set(Date.now()); };
        cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); sc(e); cv.onpointermove = sc; }; cv.onpointerup = () => cv.onpointermove = null; }); };
    body.onclick = e => { if (e.target.id !== 'kzS') return; const t = $('#kzT', body).value.trim(); if (!t) return; ref.push({ by:ME, to:PARTNER, t, ts:Date.now() }); ping('🪙 Kazı-kazan!', 'Sana kazıyınca açılan bir mesaj var 😏'); toast('Gönderildi'); };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'kzT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function yavas(){ P('🌫️ Yavaş Açılan Fotoğraf', (body, onClean) => { const ref = R('private3/yavas'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">Gönderdiğin fotoğraf onun her dokunuşunda biraz daha netleşir (10 dokunuş).</p><label class="btn pink full">📸 Fotoğraf gönder<input type="file" accept="image/*" id="yvF" hidden></label>
        ${L.map(([id, x]) => { const n = x.n || 0, bl = Math.max(0, 28 - n * 2.8); return `<div class="yv-it" ${x.to === ME && n < 10 ? `data-tap="${esc(id)}"` : ''}><img src="${esc(cldThumb(x.u, 700))}" style="filter:blur(${x.to === ME ? bl : 0}px)" alt=""><small>${x.to === ME ? (n < 10 ? `👆 ${10 - n} dokunuş kaldı` : '✨ Tamamen açıldı') : `${N(PARTNER)} ${n}/10 açtı`}</small></div>`; }).join('')}`; };
    body.onclick = e => { const t = e.target.closest('[data-tap]'); if (t) { ref.child(t.dataset.tap + '/n').transaction(v => Math.min(10, (v || 0) + 1)); vibrate(8); } };
    body.onchange = async e => { if (e.target.id !== 'yvF' || !e.target.files[0]) return; try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); ref.push({ by:ME, to:PARTNER, u, n:0, ts:Date.now() }); ping('🌫️ Yavaş açılan fotoğraf', 'Dokundukça netleşecek 😉'); } catch(err) { toast('Yüklenemedi'); } };
    const cb = ref.limitToLast(12).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const BINGO = ['Gece yarısı "seni seviyorum"', 'Sürpriz sesli mesaj', 'Uzun görüntülü arama', 'Cilveli bir fotoğraf', 'Birlikte uykuya dalmak (telefonda)', 'Bir iltifat yağmuru', 'Ortak şarkıyla dans', 'Bir kıskançlık itirafı', 'Kupon kullanmak', 'Fısıltı sesli mesaj', 'Mum ışığında konuşma', 'Bir sır paylaşmak', 'Ateş Ölçer 90°+', 'Göz göze 1 dakika', 'Bir öpücük borcu', 'Gece mektubu', 'Yeni bir lakap', 'Tatlı bir kavga ve barışma', 'Sabaha kadar mesajlaşma', 'Birlikte film', 'Bir hayal planı', 'Fotoğraf cesareti', 'Romantik senaryo', 'Sarılma görüntüsü 🤗', 'Serbest kare ⭐'];
  function bingo(){ P('🎯 Ateşli Bingo', (body, onClean) => { const ref = R('private3/bingo'); let d = {}; const m = ymd(new Date(now())).slice(0, 7);
    const draw = () => { const M = d[m] || {}, card = M.card || BINGO.slice(0, 25), mark = M.mark || {}; const lines = []; for (let i = 0; i < 5; i++) { lines.push([0, 1, 2, 3, 4].map(j => i * 5 + j)); lines.push([0, 1, 2, 3, 4].map(j => j * 5 + i)); } lines.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
      const done = lines.filter(l => l.every(i => mark[i])).length;
      body.innerHTML = `<p class="mut small center">Bu ay yaşadığınız romantik anları işaretleyin. Bir sıra tamamlanınca BİNGO! (${m})</p><div class="bg-grid">${card.map((t, i) => `<button class="bg-c ${mark[i] ? 'on ' + mark[i] : ''}" data-b="${i}">${esc(t)}</button>`).join('')}</div><p class="center"><b>${done ? `🎉 ${done} BİNGO!` : 'Henüz bingo yok'}</b></p>`; };
    body.onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; const M = d[m] || {}; if (!M.card) ref.child(m + '/card').set(BINGO.slice(0, 24).sort(() => Math.random() - .5).concat([BINGO[24]]).slice(0, 25)); const cur = (M.mark || {})[b.dataset.b]; ref.child(`${m}/mark/${b.dataset.b}`).set(cur ? null : ME); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const TABU = [['Öpücük', ['dudak', 'öpmek', 'yanak', 'sevgili']], ['Sarılmak', ['kol', 'sıkı', 'kucak', 'sevgi']], ['Randevu', ['buluşma', 'akşam', 'yemek', 'sevgili']], ['Mum', ['ışık', 'ateş', 'romantik', 'yakmak']], ['Fısıltı', ['kulak', 'sessiz', 'konuşmak', 'gizli']], ['Masaj', ['sırt', 'yağ', 'el', 'rahatlamak']], ['Göz kırpmak', ['göz', 'kapak', 'işaret', 'flört']], ['Kalp', ['aşk', 'organ', 'atış', 'sevgi']], ['Parfüm', ['koku', 'şişe', 'sıkmak', 'boyun']], ['Dans', ['müzik', 'ayak', 'sallanmak', 'ritim']], ['Yanak', ['yüz', 'öpücük', 'kızarmak', 'pembe']], ['Gül', ['çiçek', 'kırmızı', 'diken', 'sevgililer']], ['Balayı', ['evlilik', 'tatil', 'yeni evli', 'otel']], ['Flört', ['kur', 'sevgili', 'ilgi', 'cilve']], ['Sevgililer Günü', ['şubat', '14', 'hediye', 'aşk']]];
  function tabu(){ P('🚫 Ateşli Tabu', (body, onClean) => { let i = Math.floor(Math.random() * TABU.length), t0 = 0, iv = null, ok = 0;
    const draw = () => { const [w, ban] = TABU[i % TABU.length]; const left = t0 ? Math.max(0, 60 - (Date.now() - t0) / 1000) : 60;
      body.innerHTML = `<p class="mut small center">Görüntülü aramada anlat; yasak kelimeleri kullanma!</p><div class="card center tb-card"><h2>${esc(w)}</h2>${ban.map(b => `<div class="tb-ban">🚫 ${esc(b)}</div>`).join('')}</div>
        <p class="center"><b id="tbT">${Math.ceil(left)}</b> sn · ✅ ${ok}</p><div class="row2">${t0 && left > 0 ? '<button class="btn pink" id="tbOk">✅ Bildi</button><button class="btn sec" id="tbP">⏭ Pas</button>' : '<button class="btn pink" id="tbGo">60 sn başlat</button>'}</div>`; };
    draw(); body.onclick = e => { if (e.target.id === 'tbGo') { t0 = Date.now(); ok = 0; clearInterval(iv); iv = setInterval(() => { const el = $('#tbT', body); const l = Math.max(0, 60 - (Date.now() - t0) / 1000); if (el) el.textContent = Math.ceil(l); if (l <= 0) { clearInterval(iv); toast(`⏰ ${ok} doğru!`); draw(); } }, 300); draw(); }
      if (e.target.id === 'tbOk') { ok++; i++; vibrate(15); draw(); } if (e.target.id === 'tbP') { i++; draw(); } };
    onClean(() => clearInterval(iv)); }); }

  function fisilti(){ P('🌬️ Fısıltı Zinciri', (body, onClean) => { const ref = R('private3/fisilti'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => a[1].ts - b[1].ts), last = L[L.length - 1], turn = !last || last[1].by !== ME;
      body.innerHTML = `<p class="mut small center">Sadece fısıltıyla sesli mesaj; sırayla. Zincir kopmasın 🔗 (${L.length} halka)</p>${L.slice(-12).map(([, x]) => `<div class="cs-it"><span>${N(x.by)}</span><button class="mini-btn" data-play="${esc(x.u)}" data-mus="fs-${x.ts}">▶ Dinle</button></div>`).join('')}
        ${turn ? '<button class="btn pink full" id="fsR">🎙️ Fısılda (15 sn)</button>' : `<p class="mut center">Sıra ${N(PARTNER)}'da 🤫</p>`}`;
      body.querySelectorAll('[data-play]').forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); };
    body.onclick = async e => { if (e.target.id !== 'fsR') return; const M = await loadMod('c-paket'); M.recordClip(15, u => { ref.push({ by:ME, u, ts:Date.now() }); ping('🌬️ Fısıltı', `${nameOf(ME)} kulağına fısıldadı 🤫`); }); };
    const cb = ref.limitToLast(30).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const isMidnightHour = () => new Date(now()).getHours() === 0;
  const nextMidnight = () => { const t = new Date(now()); t.setHours(24, 0, 0, 0); return t.getTime(); };
  function hayranlik(){ P('💘 Gizli Hayranlık Mektubu', (body, onClean) => { const ref = R('private3/hayranlik'); let d = {}, opened = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">Sadece gece 00:00–01:00 arası açılabilen cilveli mektuplar. Saat 01:00'de yine kilitlenir 🌙</p>
        <div class="card"><textarea id="hyT" rows="4" maxlength="2000" placeholder="Gizli hayranından…"></textarea><button class="btn pink full" id="hyS">Mühürle</button></div>
        ${L.map(([id, x]) => `<div class="card"><div class="card-h"><b>${x.to === ME ? '💘 Bir hayranın var' : 'Senin mektubun'}</b><small class="mut">${new Date(x.ts).toLocaleDateString('tr-TR')}</small></div>${opened[id] ? `<p style="font-family:'Dancing Script',cursive;font-size:20px">${esc(opened[id])}</p>` : x.to === ME ? (isMidnightHour() && now() >= x.at ? `<button class="btn pink full" data-op="${esc(id)}">🌙 Aç</button>` : '<p class="mut">🔒 Gece 00:00–01:00 arası açılır</p>') : '<p class="mut">🔒 Mühürlü</p>'}</div>`).join('')}`; };
    body.onclick = async e => { const t = e.target;
      if (t.id === 'hyS') { const v = $('#hyT', body).value.trim(); if (!v) return; const at = nextMidnight(); let o = { by:ME, to:PARTNER, at, ts:Date.now() };
        try { const r = await workerCall('/tl', { op:'seal', data:v, at }); if (r && r.sealed) o.sealed = r.sealed; else return toast('Mühür servisine ulaşılamadı'); } catch(err) { return toast('Mühür servisine ulaşılamadı'); }
        await ref.push(o); toast('💘 Mühürlendi'); ping('💘 Gizli hayranın var', 'Gece 00:00\'da açabilirsin 🌙'); return; }
      const op = t.closest('[data-op]'); if (op) { const x = d[op.dataset.op]; try { const r = await workerCall('/tl', { op:'open', sealed:x.sealed, at:x.at }); if (!r || !r.ok) throw new Error(r && r.error); opened[op.dataset.op] = r.data; setTimeout(() => { delete opened[op.dataset.op]; draw(); }, Math.max(1000, (() => { const e1 = new Date(now()); e1.setHours(1, 0, 0, 0); return e1 - now(); })())); draw(); } catch(err) { toast('Açılamadı'); } } };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'hyT' && ae.value) return; draw(); }); onClean(() => { ref.off('value', cb); opened = {}; }); }); }

  function gyKutu(){ P('🌙 Gece Yarısı Soru Kutusu', (body, onClean) => { const ref = R('private3/gykutu'); let d = {}; const night = () => { const h = new Date(now()).getHours(); return h >= 23 || h < 3; };
    const Q = ['Bu gece aklından geçen ama söylemediğin şey?', 'Şu an yanımda olsan ilk ne yapardın?', 'Benimle ilgili en son kurduğun hayal?', 'Bu gece rüyanda ne görmek istersin?', 'Bana en çok ne zaman sarılmak istedin bugün?', 'Seni en çok baştan çıkaran hâlim?', 'Bir gece kaçamağında nereye giderdik?', 'Bana fısıldamak istediğin tek cümle?'];
    const draw = () => { const k = ymd(new Date(now() - (new Date(now()).getHours() < 3 ? 864e5 : 0))), D = d[k] || {}, q = Q[[...k].reduce((a, c) => a + c.charCodeAt(0), 0) % Q.length];
      body.innerHTML = night() ? `<div class="card center gc-hero"><small>Bu gecenin sorusu</small><h3>${esc(q)}</h3></div>${D[ME] ? `<p class="center">✅ Cevabın kilitlendi</p>` : '<textarea id="gyA" rows="3" maxlength="500"></textarea><button class="btn pink full" id="gyS">Cevapla ve kilitle</button>'}${D[ME] && D[PARTNER] ? ['arda', 'yagmur'].map(u => `<div class="card"><b>${N(u)}:</b> ${esc(D[u])}</div>`).join('') : D[PARTNER] ? '<p class="mut center">O cevapladı — sen de cevaplayınca görürsün</p>' : ''}`
        : '<div class="card center gc-hero"><div style="font-size:44px">🌙</div><b>Kutu sadece gece 23:00–03:00 arası açık</b></div>'; };
    body.onclick = e => { if (e.target.id !== 'gyS') return; const v = $('#gyA', body).value.trim(); if (!v) return; const k = ymd(new Date(now() - (new Date(now()).getHours() < 3 ? 864e5 : 0))); ref.child(`${k}/${ME}`).set(v.slice(0, 500)); ping('🌙 Gece yarısı kutusu', `${nameOf(ME)} bu gecenin sorusunu cevapladı 😏`); };
    const cb = ref.limitToLast(10).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'gyA' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const ITEMS = [['kazi', '🪙💌', 'Kazı-Kazan Mesaj', 'Kazıyınca açılır'], ['yavas', '🌫️📸', 'Yavaş Açılan Foto', 'Dokundukça netleşir'], ['bingo', '🎯🔥', 'Ateşli Bingo', 'Aylık romantik anlar'], ['tabu', '🚫😏', 'Ateşli Tabu', 'Yasak kelime yok!'],
    ['fisilti', '🌬️🔗', 'Fısıltı Zinciri', 'Sadece fısıltı'], ['hayranlik', '💘🌙', 'Gizli Hayranlık', '00:00–01:00 arası'], ['gykutu', '🌙❓', 'Gece Yarısı Kutusu', 'Gece açılan soru'], ['senaryo', '🎬🎲', 'Senaryo Zarı', 'Mekân + ruh hâli'],
    ['gorev', '🌙🃏', 'Gece Görevleri', 'Her gece bir görev'], ['bakis', '👀💓', 'Bakış Kartları', 'Göz göze'], ['istek', '📮🤫', 'Gizli İstek Kutusu', 'Eşleşirse açılır'], ['sira', '🔥🔢', 'Ateşli Sıralama', 'Tahmin et']];
  const API = { ITEMS, kazi, yavas, bingo, tabu, fisilti, hayranlik, gykutu:gyKutu };
  Object.keys(CFG).forEach(k => API[k] = () => run(k));
  API.run = k => (API[k] || (() => {}))();
  LILY.register('y-ozel', API);
})();


// ---- y-trend.js ----
;// 3.5 — Akımlardan esinlenenler: Banyo Edilen Fotoğraflar (Dispo), Canlı Kare (Locket), RealMoji, Haftanın Fotoğraf Dökümü,
// Bizim Yılımız (Wrapped), Fotoğraf Slaytı (CapCut tarzı), Döngü Takvimi (sadece Yağmur yönetir), Durum (Yola çıktım / Vardım / Dinliyorum).
(() => {
  const N = u => esc(nameOf(u));
  const ping = (t, b, f) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, f ? { force:true } : {});
  const next9 = ts => { const d = new Date(ts); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.getTime(); };

  // ---- Dispo: çektiğin foto ertesi sabah 09:00'da "banyo" olur ----
  function dispo(){ openPage('📷 Banyo Edilen Fotoğraflar', (body, onClean) => { const ref = R('dispo'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), ready = L.filter(([, x]) => now() >= x.dev), wait = L.filter(([, x]) => now() < x.dev);
      body.innerHTML = `<p class="mut small center">Eski film kamerası gibi: çektiğin kare hemen görünmez, ertesi sabah 09.00'da ikinize birden banyo edilmiş olarak açılır.</p>
        <label class="btn pink full">📷 Çek / seç<input type="file" accept="image/*" capture="environment" id="dpF" hidden></label>
        ${wait.length ? `<div class="card center">🎞️ Banyoda ${wait.length} kare · yarın 09.00</div>` : ''}<div class="dp-grid">${ready.map(([, x]) => `<div class="dp-it"><img src="${esc(cldThumb(x.u, 500))}" data-big="${esc(x.u)}" alt=""><small>${N(x.by)} · ${new Date(x.ts).toLocaleDateString('tr-TR')}</small></div>`).join('')}</div>`; };
    body.onclick = e => { const b = e.target.closest('[data-big]'); if (b) showImg(b.dataset.big); };
    body.onchange = async e => { if (e.target.id !== 'dpF' || !e.target.files[0]) return; toast('🎞️ Banyoya gönderiliyor…', 20000);
      try { const f = await shrinkImage(e.target.files[0]); const u = await cloudUpload(f); const film = u.replace('/upload/', '/upload/e_vignette:30,e_sepia:25/'); ref.push({ by:ME, u:film, ts:Date.now(), dev:next9(Date.now()) }); toast('🎞️ Yarın 09.00\'da banyo edilecek'); ping('📷 Film çekildi', 'Yarın sabah banyo edilecek 🎞️'); } catch(err) { toast('Yüklenemedi'); } };
    const cb = ref.limitToLast(60).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ---- Locket: Canlı Kare (ana sayfanın en üstünde son anlık foto) ----
  function kare(){ openPage('🟦 Canlı Kare', (body, onClean) => { const ref = R('kare'); let d = {};
    const draw = () => { const x = d.cur; body.innerHTML = `<p class="mut small center">Attığın kare ${N(PARTNER)}'ın ana sayfasının en üstünde büyük görünür. Tek dokunuşla cevap verilir.</p>
      ${x ? `<div class="lk-big"><img src="${esc(cldThumb(x.u, 900))}" alt=""><span>${N(x.by)} · ${fmtTime(x.ts)}</span></div>` : ''}<label class="btn pink full">📸 Canlı kare gönder<input type="file" accept="image/*" capture="user" id="lkF" hidden></label>`; };
    body.onchange = async e => { if (e.target.id !== 'lkF' || !e.target.files[0]) return; try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); await ref.child('cur').set({ u, by:ME, ts:Date.now() }); ping('🟦 Canlı kare', `${nameOf(ME)} sana bir kare gönderdi`, true); toast('Gönderildi'); } catch(err) { toast('Yüklenemedi'); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ---- RealMoji: mesaja yüz ifadeni çekip tepki bırak ----
  function realmoji(key){ const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'user';
    inp.onchange = async () => { const f = inp.files[0]; if (!f) return; toast('📸 RealMoji…', 10000);
      try { const u = await cloudUpload(await shrinkImage(f)); const sq = u.replace('/upload/', '/upload/c_thumb,g_face,w_160,h_160,r_max/'); await R(`rmoji/${key}/${ME}`).set({ u:sq, ts:Date.now() }); toast('😊 RealMoji bırakıldı'); } catch(e) { toast('Yüklenemedi'); } };
    inp.click(); }

  // ---- Haftanın Fotoğraf Dökümü ----
  function dokum(){ openPage('🗂️ Haftanın Fotoğraf Dökümü', body => {
    const wk0 = now() - 7 * 864e5; const L = (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => m.ts > wk0 && (m.img || m.gifUrl) && !m.once).slice(-30);
    body.innerHTML = L.length ? `<p class="mut small center">Son 7 günde paylaştığınız ${L.length} kare — kaydır 👉</p><div class="pd-car">${L.map(m => `<div class="pd-it"><img src="${esc(cldThumb(m.img || m.gifUrl, 900))}" data-big="${esc(m.img || m.gifUrl)}" alt=""><small>${N(m.sender)} · ${new Date(m.ts).toLocaleDateString('tr-TR', { weekday:'long' })}</small></div>`).join('')}</div>` : '<p class="center mut">Bu hafta fotoğraf paylaşılmamış 📷</p>';
    body.onclick = e => { const b = e.target.closest('[data-big]'); if (b) showImg(b.dataset.big); }; }); }

  // ---- Bizim Yılımız (Wrapped) ----
  async function yil(){ let st = null; try { st = await (await loadMod('c-seviye')).stats(); } catch(e) {}
    const y = new Date(now()).getFullYear(), M = (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => new Date(m.ts).getFullYear() === y && m.type !== 'system');
    const by = u => M.filter(m => m.sender === u).length, days = {}; M.forEach(m => { const k = ymd(new Date(m.ts)); days[k] = (days[k] || 0) + 1; });
    const topDay = Object.entries(days).sort((a, b) => b[1] - a[1])[0]; const hours = Array(24).fill(0); M.forEach(m => hours[new Date(m.ts).getHours()]++); const topH = hours.indexOf(Math.max(...hours));
    const words = {}; M.forEach(m => String(m.text || '').toLocaleLowerCase('tr').split(/[^a-zçğıöşü]+/).filter(w => w.length > 3 && !['için', 'bence', 'şimdi', 'sonra', 'çünkü', 'zaten', 'bugün', 'yarın', 'evet', 'hayır', 'tamam', 'neden', 'nasıl', 'olsun', 'benim', 'senin'].includes(w)).forEach(w => words[w] = (words[w] || 0) + 1));
    const topW = Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 5), em = {}; M.forEach(m => (String(m.text || '').match(/\p{Extended_Pictographic}/gu) || []).forEach(e => em[e] = (em[e] || 0) + 1)); const topE = Object.entries(em).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const slides = [['🎉', `${y}: Bizim Yılımız`, 'Kaydır ve hatırla 💞'], ['💬', `${M.length.toLocaleString('tr-TR')} mesaj`, `${N('arda')} ${by('arda').toLocaleString('tr-TR')} · ${N('yagmur')} ${by('yagmur').toLocaleString('tr-TR')}`],
      ['📅', 'En çok konuştuğunuz gün', topDay ? `${new Date(topDay[0]).toLocaleDateString('tr-TR', { day:'numeric', month:'long' })} — ${topDay[1]} mesaj` : '—'], ['🕐', 'En sevdiğiniz saat', `${String(topH).padStart(2, '0')}:00 civarı`],
      ['🔤', 'En çok kullandığınız kelimeler', topW.map(([w, n]) => `${esc(w)} (${n})`).join(' · ') || '—'], ['😍', 'En sevdiğiniz emojiler', topE.map(([e]) => e).join(' ') || '—'],
      ['🏆', 'Oyunlar', st ? `${st.wins} galibiyet · ${st.harv} hasat · ${st.stamp} keşif damgası` : '—'], ['📸', 'Hikâyeler', st ? `${st.story} hikâye paylaştınız` : '—'], ['💞', 'Seneye daha çok!', 'Bu yıl birlikte harikaydınız 🫶']];
    openPage('🎁 Bizim Yılımız', (body, onClean) => { let i = 0; const show = () => { const s = slides[i]; body.innerHTML = `<div class="wr-slide wr-${i % 4}" id="wrS"><div class="wr-e">${s[0]}</div><h2>${s[1]}</h2><p>${s[2]}</p><div class="wr-dots">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div></div><p class="mut small center">Dokun: ileri · Sola dokun: geri</p>`; };
      show(); body.onclick = e => { const r = body.getBoundingClientRect(); i = e.clientX - r.left < r.width / 3 ? Math.max(0, i - 1) : Math.min(slides.length - 1, i + 1); if (i === slides.length - 1) confetti(['💞', '🎉'], 30); show(); }; }); }

  // ---- Fotoğraf Slaytı (CapCut tarzı): seç, müzikli, geçişli, otomatik oynar ----
  function slayt(){ openPage('🎬 Fotoğraf Slaytı', (body, onClean) => { let pics = [], i = 0, iv = null, song = null;
    const run = () => { clearInterval(iv); const v = $('#slV', body); if (!v || !pics.length) return; i = 0; const step = () => { v.innerHTML = `<img src="${pics[i % pics.length]}" class="sl-kb" alt="">`; i++; }; step(); iv = setInterval(step, 2600); if (song) musToggle('slayt', song); };
    body.innerHTML = `<p class="mut small center">5–20 fotoğraf seç, bir şarkı ekle; Ken Burns efektiyle oynar. Ekran kaydıyla video yapabilirsin.</p><div class="sl-view" id="slV"></div>
      <label class="btn sec full">🖼️ Fotoğrafları seç<input type="file" accept="image/*" multiple id="slF" hidden></label><div class="row2"><input id="slQ" placeholder="Şarkı ara (isteğe bağlı)"><button class="btn sec" id="slS">🎵</button></div><button class="btn pink full" id="slGo">▶ Oynat</button>`;
    body.onchange = e => { if (e.target.id !== 'slF') return; pics.forEach(u => URL.revokeObjectURL(u)); pics = [...e.target.files].slice(0, 20).map(f => URL.createObjectURL(f)); toast(`${pics.length} fotoğraf`); };
    body.onclick = async e => { if (e.target.id === 'slGo') run(); if (e.target.id === 'slS') { try { const r = (await itunesSearch($('#slQ', body).value)).find(x => x.previewUrl); if (r) { song = r.previewUrl; toast('🎵 ' + r.trackName); } } catch(err) { toast('Bulunamadı'); } } };
    onClean(() => { clearInterval(iv); pics.forEach(u => URL.revokeObjectURL(u)); try { musToggle('slayt', null); } catch(e) {} }); }); }

  // ---- Döngü Takvimi: sadece Yağmur girer; isterse Arda'ya nazik hatırlatma paylaşır ----
  function dongu(){ openPage('🌸 Döngü Takvimi', (body, onClean) => { const ref = R('dongu'); let d = {};
    const draw = () => { const owner = 'yagmur', L = Object.keys(d.starts || {}).sort(), last = L[L.length - 1], len = +(d.len || 28), per = +(d.per || 5);
      const nextS = last ? new Date(parseD(last).getTime() + len * 864e5) : null, inPer = last && dDiff(parseD(last), today0()) < per && dDiff(parseD(last), today0()) >= 0, daysTo = nextS ? dDiff(today0(), nextS) : null;
      if (ME !== owner && !d.share) { body.innerHTML = `<p class="center mut">Bu alan ${N(owner)}'a özel 🌸 İsterse sana nazik hatırlatmalar paylaşabilir.</p>`; return; }
      body.innerHTML = ME === owner ? `<p class="mut small center">Sadece sen girersin. "Paylaş" açıksa ${N('arda')} yalnızca "bu günlerde biraz daha nazik ol 💗" gibi bir hatırlatma görür, tarihleri görmez.</p>
        <div class="card center">${inPer ? '<b>🌸 Dönemdesin</b><p class="small">Kendine iyi bak, sıcak su torbası ve çikolata zamanı 🍫</p>' : nextS ? `<b>Sonraki tahmini başlangıç</b><div class="y-big">${Math.max(0, daysTo)}</div><small class="mut">gün sonra</small>` : '<b>Henüz kayıt yok</b>'}</div>
        <button class="btn pink full" id="dgS">🌸 Bugün başladı</button><div class="row2"><label class="small">Döngü <input id="dgL" type="number" value="${len}" style="width:70px"> gün</label><label class="small">Süre <input id="dgP" type="number" value="${per}" style="width:60px"> gün</label></div>
        <label class="sw-row"><span>${N('arda')}'ya nazik hatırlatma paylaş</span><input type="checkbox" id="dgSh" ${d.share ? 'checked' : ''}></label><div class="small mut">${L.slice(-6).reverse().map(x => fmtDate(parseD(x))).join(' · ')}</div>`
        : `<div class="card center">${inPer ? `<b>💗 Bu günlerde ${N(owner)}'a biraz daha nazik ol</b><p class="small">Sıcak bir mesaj, sevdiği bir atıştırmalık, uzun bir görüntülü sohbet iyi gelebilir.</p>` : daysTo !== null && daysTo <= 3 && daysTo >= 0 ? `<b>💗 Birkaç gün içinde ${N(owner)} biraz yorgun hissedebilir</b><p class="small">Ekstra ilgi zamanı 🫶</p>` : `<b>🌸 Her şey yolunda</b>`}</div>`; };
    body.onclick = e => { if (e.target.id === 'dgS') { ref.child('starts/' + ymd(new Date(now()))).set(true); toast('🌸 Kaydedildi'); } };
    body.onchange = e => { if (e.target.id === 'dgL') ref.child('len').set(+e.target.value || 28); if (e.target.id === 'dgP') ref.child('per').set(+e.target.value || 5); if (e.target.id === 'dgSh') ref.child('share').set(e.target.checked || null); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ---- Durum: Yola çıktım / Vardım / Şu an dinliyorum ----
  function durum(){ openPage('📍 Durumum', (body, onClean) => { const ref = R('durum'); let d = {};
    const Q = [['yol', '🚗 Yola çıktım'], ['vardim', '🏠 Vardım'], ['okul', '📚 Derste/İşte'], ['uyku', '😴 Uyuyorum'], ['yemek', '🍽️ Yemekteyim'], ['spor', '🏃 Spordayım'], ['dizi', '📺 Dizi izliyorum'], ['musait', '💬 Müsaitim']];
    const draw = () => { body.innerHTML = `${['arda', 'yagmur'].map(u => { const x = d[u] || {}; return `<div class="card"><div class="card-h"><b>${N(u)}</b><small class="mut">${x.ts ? fmtTime(x.ts) : ''}</small></div><div>${esc(x.s || '—')}</div>${x.song ? `<div class="pf-song">🎵 <span>${esc(x.song)}</span></div>` : ''}</div>`; }).join('')}
      <div class="opts">${Q.map(([k, t]) => `<button class="chip" data-q="${k}">${t}</button>`).join('')}</div><div class="row2"><input id="drSong" placeholder="🎵 Şu an dinlediğin şarkı"><button class="btn sec" id="drS">Paylaş</button></div>`; };
    body.onclick = async e => { const q = e.target.closest('[data-q]'); if (q) { const t = Q.find(x => x[0] === q.dataset.q)[1]; ref.child(ME).update({ s:t, ts:Date.now() }); if (['yol', 'vardim'].includes(q.dataset.q)) ping(t, `${nameOf(ME)}: ${t}`, true); toast(t); }
      if (e.target.id === 'drS') { const v = $('#drSong', body).value.trim(); if (!v) return; let song = v; try { const r = (await itunesSearch(v))[0]; if (r) song = `${r.trackName} – ${r.artistName}`; } catch(err) {} ref.child(ME).update({ song, songTs:Date.now() }); } };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'drSong' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  LILY.register('y-trend', { dispo, kare, realmoji, dokum, yil, slayt, dongu, durum });
})();

