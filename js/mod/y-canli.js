// 3.5 — Canlı birlikte: YouTube odası (senkron + canlı yorum + tepkiler + izleme anısı), ortak çizim tahtası, birlikte nefes,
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
      body.innerHTML = `<div class="row2"><input id="izQ" placeholder="YouTube linki ya da ara"><button class="btn pink" id="izGo">▶</button></div>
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
          else if (e.data === 0) { write(false, 0); ref.child('anilar').push({ vid:st.vid, title:st.title || '', n:Object.keys(chat).length, ts:Date.now() }); } } } });
      const go = async () => { const q = $('#izQ', body).value.trim(); if (!q) return; const id = await resolveToYt(q); if (!id) return;
        let title = ''; try { const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); title = ((await r.json()) || {}).title || ''; } catch(e) {}
        sess = id + '_' + Date.now().toString(36); ref.update({ vid:id, title, pos:0, playing:true, at:snow(), by:ME, sess }); ping('📺 Birlikte izleyelim', `${nameOf(ME)} bir video açtı: ${title || 'YouTube'}`); $('#izQ', body).value = ''; };
      body.onclick = e => { const t = e.target;
        if (t.id === 'izGo') go();
        if (t.id === 'izS') { const v = $('#izM', body).value.trim(); if (!v || !st.sess) return; ref.child('chat/' + st.sess).push({ by:ME, v:v.slice(0, 200), t:Math.round(posNow()), ts:Date.now() }); $('#izM', body).value = ''; }
        const rx = t.closest('[data-rx]'); if (rx) { ref.child('rx').set({ e:rx.dataset.rx, by:ME, id:Math.random().toString(36).slice(2), ts:snow() }); vibrate(8); } };
      $('#izM', body).onkeydown = e => { if (e.key === 'Enter') $('#izS', body).click(); };
      const fly = e => { const el = document.createElement('span'); el.className = 'iz-fly'; el.textContent = e; el.style.left = (10 + Math.random() * 75) + '%'; $('#izRx', body).appendChild(el); setTimeout(() => el.remove(), 2200); };
      let lastRx = null, chatRef = null;
      ref.on('value', s => { const v = s.val() || {}; const newSess = v.sess !== st.sess; st = v; apply();
        if (v.rx && v.rx.id !== lastRx && snow() - v.rx.ts < 5000) { lastRx = v.rx.id; fly(v.rx.e); }
        if (newSess) { if (chatRef) chatRef.off(); chat = {}; if (v.sess) { chatRef = ref.child('chat/' + v.sess); chatRef.limitToLast(80).on('value', c => { chat = c.val() || {}; const C = $('#izC', body); if (!C) return;
          C.innerHTML = Object.values(chat).sort((a, b) => a.ts - b.ts).map(x => `<div class="iz-m ${x.by === ME ? 'me' : ''}"><small>${Math.floor(x.t / 60)}:${String(x.t % 60).padStart(2, '0')}</small> <b>${N(x.by)}</b> ${esc(x.v)}</div>`).join(''); C.scrollTop = C.scrollHeight; }); } }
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
