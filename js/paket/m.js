// Lilyum modül paketi: m-* (1 modül). tools/paketle.py ile üretildi.

// ---- m-muzik.js ----
;// Müzik paketi: Bizim Radyomuz, ortak çalma listesi, karaoke odası, ruh hâline göre öneri, şarkı düellosu, "bana seni hatırlatıyor" kartları, şarkı anı defteri, dinleme serisi, haftalık keşif, uyku/ders listeleri, yıllık özet, sabah sesi, masal saati.
(() => {
  let OFF = 0; try { db.ref('.info/serverTimeOffset').on('value', s => { OFF = +s.val() || 0; }); } catch(e) {}
  const snow = () => Date.now() + OFF, M = k => R('muzik/' + k), day = () => ymd(new Date(now()));
  const MOODS = registerContent('muzik_ruh', { t:'Müzik: ruh hâli → arama', d:'ruh hâli | iTunes araması', pair:true, arr:[['😊 Mutlu', 'mutlu pop türkçe'], ['🥺 Özlemiş', 'özlem şarkıları'], ['😌 Sakin', 'akustik sakin'], ['💪 Enerjik', 'dans pop'], ['🌧️ Hüzünlü', 'hüzünlü türkçe'], ['💞 Aşık', 'aşk şarkıları türkçe'], ['📚 Odak', 'lofi study'], ['😴 Uykulu', 'piano sleep']] });
  const pick = async q => (await itunesSearch(q)).filter(x => x.previewUrl).map(x => ({ t:x.trackName, a:x.artistName || '', p:x.previewUrl, art:x.artworkUrl100 || x.artworkUrl60 || null }));
  const songRow = (s, extra = '', key = '') => `<div class="sg-r">${s.art ? `<img src="${esc(s.art)}" alt="">` : '<span class="sg-n">🎵</span>'}<span><b>${esc(s.t)}</b><small class="mut">${esc(s.a || '')}</small></span><button class="mini-btn" data-pv="${esc(s.p || '')}" data-mus="${esc(key || 'sg-' + (s.p || '').slice(-16))}"><span class="mp">▶</span></button>${extra}</div>`;
  const bindPlay = el => { $$('[data-pv]', el).forEach(b => b.onclick = () => b.dataset.pv && musToggle(b.dataset.mus, b.dataset.pv)); musSync(); };
  const searchBox = (el, onPick, ph = 'Şarkı ya da sanatçı ara') => { el.innerHTML = `<div class="row2"><input class="sgQ" placeholder="${ph}"><button class="btn sec sgGo">Ara</button></div><div class="sgR"></div>`; const go = async () => { const q = $('.sgQ', el).value.trim(); if (!q) return; const r = $('.sgR', el); r.innerHTML = '<p class="mut small">Aranıyor…</p>'; try { const L = (await pick(q)).slice(0, 8); r.innerHTML = L.map((s, i) => `<button class="pe-r" data-si="${i}">${s.art ? `<img src="${esc(s.art)}" alt="">` : ''}<span><b>${esc(s.t)}</b><br><small class="mut">${esc(s.a)}</small></span></button>`).join('') || '<p class="mut small">Sonuç yok</p>'; r.onclick = e => { const b = e.target.closest('[data-si]'); if (b) { onPick(L[+b.dataset.si]); r.innerHTML = ''; $('.sgQ', el).value = ''; } }; } catch(e) { r.innerHTML = '<p class="mut small">Arama yapılamadı</p>'; } }; $('.sgGo', el).onclick = go; $('.sgQ', el).onkeydown = e => { if (e.key === 'Enter') go(); }; };
  const page = (title, fn, key) => openPage(title, (body, onClean) => { const ref = M(key); let d = {}; const api = { body, ref, get d(){ return d; } }; const cb = ref.on('value', s => { d = s.val() || {}; if (document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('sgQ')) return; fn(api); bindPlay(body); }); onClean(() => { ref.off('value', cb); }); });
  // ---- 3.6.2: Ortak Çalma Listesi + Bizim Radyomuz — 4 kaynak: iTunes (30 sn önizleme), YouTube, SoundCloud, Spotify linki ----
  // Eski kayıtlar ({t,a,p,art}) iTunes şarkısı sayılır ve aynen çalışır. Yeni alanlar: src ('it'|'yt'|'sc'|'sp'), yt (video kimliği), sc (SoundCloud adresi), sp (Spotify adresi), d (süre, sn).
  // Spotify şarkıyı tam çalmayı yalnız kendi girişli hesabına izin verir; bu yüzden Spotify linkindeki şarkı YouTube'da bulunup oradan tam çalınır.
  const SRC_IC = { it:'🍎', yt:'▶️', sc:'☁️', sp:'🟢' }, SRC_NM = { it:'iTunes · 30 sn', yt:'YouTube', sc:'SoundCloud', sp:'Spotify → YouTube' };
  const srcOf = s => (s && s.src) || (s && s.p ? 'it' : 'yt');
  const durOf = s => srcOf(s) === 'it' ? 30 : (+s.d > 0 ? +s.d : 210);
  const playable = s => { const k = srcOf(s); return k === 'it' ? !!s.p : k === 'sc' ? !!s.sc : !!s.yt; };
  let SC_API = null;
  const loadSC = () => SC_API || (SC_API = new Promise(res => { if (window.SC && window.SC.Widget) return res(true); const s = document.createElement('script'); s.src = 'https://w.soundcloud.com/player/api.js'; s.onload = () => res(!!(window.SC && window.SC.Widget)); s.onerror = () => { SC_API = null; res(false); }; document.head.appendChild(s); }));
  const isUrl = x => /^https?:\/\//i.test(x) || /^(www\.|m\.)?(youtube\.com|youtu\.be|open\.spotify\.com|spotify\.link|soundcloud\.com|on\.soundcloud\.com)\//i.test(x);
  const firstUrl = x => { const m = String(x || '').match(/https?:\/\/[^\s<>"']+/i); return m ? m[0] : ''; };
  // Tek çalar: kaynağa göre YouTube oynatıcısı, SoundCloud çubuğu ya da ses dosyası. Biri çalarken diğerleri durur.
  function mkPlayer(host, ev){
    host.innerHTML = '<div class="pl-yt" hidden><div class="pl-ytin"></div></div><div class="pl-sc" hidden></div>';
    const ytBox = host.querySelector('.pl-yt'), scBox = host.querySelector('.pl-sc'), au = new Audio();
    let yt = null, ytOk = false, ytPend = null, sc = null, scFrame = null, cur = null, alive = true, tok = 0;
    au.addEventListener('ended', () => cur && cur.k === 'it' && ev.end());
    au.addEventListener('error', () => cur && cur.k === 'it' && au.src && ev.fail());
    const stopAll = except => { if (except !== 'it') try { au.pause(); } catch(e) {} if (except !== 'yt' && yt && ytOk) try { yt.pauseVideo(); } catch(e) {} if (except !== 'sc' && sc) try { sc.pause(); } catch(e) {} };
    const show = k => { ytBox.hidden = k !== 'yt'; scBox.hidden = k !== 'sc'; host.classList.toggle('on', k === 'yt' || k === 'sc'); };
    async function play(s, off = 0){
      const k = srcOf(s), my = ++tok; off = Math.max(0, +off || 0); cur = { k, s }; stopAll(k === 'sp' ? 'yt' : k);
      try { if (MUS.audio && !MUS.audio.paused) { MUS.audio.pause(); MUS.key = null; musSync(); } } catch(e) {}
      if (k === 'it') { show('it'); au.src = s.p; au.onloadedmetadata = () => { if (my === tok) { try { au.currentTime = Math.min(off, (au.duration || 30) - .5); } catch(e) {} } }; au.play().catch(() => ev.blocked && ev.blocked()); return; }
      if (k === 'sc') {
        show('sc'); if (!(await loadSC())) { toast('SoundCloud çalar yüklenemedi'); ev.fail(); return; } if (my !== tok || !alive) return;
        const opts = { auto_play:true, visual:false, show_comments:false, hide_related:true, show_teaser:false, show_user:true, buying:false, sharing:false, download:false };
        const after = () => { if (my !== tok) return; if (off > 1) try { sc.seekTo(off * 1000); } catch(e) {} try { sc.getDuration(ms => ms > 0 && ev.dur && ev.dur(s, ms / 1000)); } catch(e) {} };
        if (!sc) {
          scFrame = document.createElement('iframe'); scFrame.allow = 'autoplay; encrypted-media'; scFrame.title = 'SoundCloud';
          scFrame.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(s.sc) + '&' + Object.entries(opts).map(([a, b]) => a + '=' + b).join('&');
          scBox.appendChild(scFrame); sc = window.SC.Widget(scFrame); const E = window.SC.Widget.Events;
          sc.bind(E.READY, () => { try { sc.play(); } catch(e) {} after(); });
          sc.bind(E.FINISH, () => { if (cur && cur.k === 'sc') { cur.scOn = false; ev.end(); } });
          sc.bind(E.PLAY, () => { if (cur && cur.k === 'sc') cur.scOn = true; }); sc.bind(E.PAUSE, () => { if (cur && cur.k === 'sc') cur.scOn = false; });
          sc.bind(E.ERROR, () => cur && cur.k === 'sc' && ev.fail());
        } else sc.load(s.sc, Object.assign({}, opts, { callback:after }));
        return;
      }
      // yt ve sp (Spotify linkinin YouTube karşılığı)
      show('yt'); if (!s.yt) { ev.fail(); return; }
      if (!(await loadYT())) { toast('YouTube çalar yüklenemedi'); ev.fail(); return; } if (my !== tok || !alive) return;
      if (!yt) {
        ytPend = { id:s.yt, off };
        yt = new YT.Player(ytBox.querySelector('.pl-ytin'), { width:'100%', height:'100%', videoId:s.yt, playerVars:{ autoplay:1, playsinline:1, rel:0, modestbranding:1, start:Math.floor(off) },
          events:{ onReady:e => { ytOk = true; const pd = ytPend; ytPend = null; try { if (pd && pd.changed) e.target.loadVideoById({ videoId:pd.id, startSeconds:Math.floor(pd.off) }); else e.target.playVideo(); } catch(x) {} },
            onStateChange:e => { if (!cur || (cur.k !== 'yt' && cur.k !== 'sp')) return; if (e.data === 0) ev.end(); if (e.data === 1) { const d = yt.getDuration && yt.getDuration(); if (d > 0 && ev.dur) ev.dur(cur.s, d); } },
            onError:() => { if (cur && (cur.k === 'yt' || cur.k === 'sp')) ev.fail(); } } });
      } else if (ytOk) yt.loadVideoById({ videoId:s.yt, startSeconds:Math.floor(off) });
      else ytPend = { id:s.yt, off, changed:true };
    }
    const pause = () => { stopAll(); };
    const resume = () => { if (!cur) return; const k = cur.k; if (k === 'it') au.play().catch(() => {}); else if (k === 'sc' && sc) sc.play(); else if (yt && ytOk) yt.playVideo(); };
    const isPlaying = () => { if (!cur) return false; const k = cur.k; if (k === 'it') return !au.paused; if (k === 'sc') return cur.scOn !== false; try { return yt && ytOk && yt.getPlayerState() === 1; } catch(e) { return false; } };
    const destroy = () => { alive = false; tok++; stopAll(); try { yt && yt.destroy(); } catch(e) {} au.src = ''; host.innerHTML = ''; };
    return { play, pause, resume, isPlaying, destroy, get cur(){ return cur; } };
  }
  // Link ya da yazıdan çalma listesi kaydı üret
  async function itemFromUrl(url){
    if (/(^|[\/.])soundcloud\.com\//i.test(url)) {
      let j = {}; try { j = await (await fetch('https://noembed.com/embed?url=' + encodeURIComponent(url))).json(); } catch(e) {}
      const t = String(j.title || '').replace(/\s+by\s+[^]*$/i, '') || 'SoundCloud şarkısı';
      return { src:'sc', sc:url.split('#')[0], t, a:j.author_name || '', art:j.thumbnail_url || null };
    }
    if (/open\.spotify\.com\/(intl-[a-z]+\/)?(track|episode)\//i.test(url) || /spotify\.link\//i.test(url) || /spoti\.fi\//i.test(url)) {
      toast('🟢 Spotify şarkısı okunuyor…', 6000);
      let t = '', a = '', art = null;
      try { const o = await workerCall('/og', { url }); if (o && o.ok) { t = o.title || ''; art = o.image || null; let d = String(o.desc || '').replace(/^Listen to .*? on Spotify\.?\s*/i, '').replace(/^.*?Spotify'da dinle\.?\s*/i, ''); const ps = d.split(/\s+·\s+/).map(x => x.trim()).filter(Boolean); a = ps[0] && ps[0] !== t ? ps[0] : (ps[1] || ''); if (/^(song|şarkı)$/i.test(a)) a = ps[1] || ''; } } catch(e) {}
      if (!t) { try { const j = await (await fetch('https://noembed.com/embed?url=' + encodeURIComponent(url))).json(); t = j.title || ''; art = art || j.thumbnail_url || null; } catch(e) {} }
      if (!t) { toast('Bu Spotify linkinden şarkı adı okunamadı', 4000); return null; }
      let yt = null; try { const j = await workerCall('/yt', { q:(t + ' ' + a).trim() }); const it = j && j.items && j.items[0]; if (it && it.id) yt = it.id; else if (j && j.limit) toast("Bugünkü YouTube arama sınırı doldu; şarkı listeye eklendi ama yarın çalınabilir hâle gelir", 5000); } catch(e) {}
      return { src:'sp', sp:url, yt, t:t.slice(0, 160), a:a.slice(0, 100), art };
    }
    const id = /youtu\.?be/i.test(url) ? ytId(url) : null;
    if (id) { const t = await ytTitle(id); return { src:'yt', yt:id, t:t || 'YouTube şarkısı', a:'', art:`https://i.ytimg.com/vi/${id}/mqdefault.jpg` }; }
    const vid = await resolveToYt(url); if (!vid) return null;
    const t = await ytTitle(vid); return { src:'yt', yt:vid, t:t || 'YouTube şarkısı', a:'', art:`https://i.ytimg.com/vi/${vid}/mqdefault.jpg` };
  }
  function liste(pre){ if (typeof pre !== 'string') pre = ''; openPage('🎶 Ortak Çalma Listesi', (body, onClean) => {
    const ref = M('liste'); let L = [], mode = 'yt', seq = false;
    try { mode = localStorage.getItem('dh_pl_mode') || 'yt'; } catch(e) {}
    body.innerHTML = `<div class="pl-host" id="plHost"></div><div class="pl-now" id="plNow" hidden></div>
      <div class="pl-seg" id="plSeg"><button data-m="yt">▶️ YouTube</button><button data-m="it">🍎 iTunes · 30 sn</button></div>
      <div class="row2"><input id="plQ" placeholder="Şarkı ara ya da link yapıştır" autocomplete="off" autocapitalize="none"><button class="btn sec" id="plGo">Ekle</button></div>
      <div id="plR"></div>
      <p class="mut small" style="margin:4px 2px 8px">Link yapıştırabilirsin: YouTube, SoundCloud ya da Spotify. Spotify şarkıları YouTube'da bulunup tam çalar. YouTube araması günde 90 ile sınırlı (Birlikte İzle ile ortak); YouTube ve SoundCloud linki sınırı harcamaz.</p>
      <div id="plAllW"></div><div id="plList"></div>`;
    const host = $('#plHost', body), now_ = $('#plNow', body), list = $('#plList', body), R_ = $('#plR', body), Q = $('#plQ', body);
    const idxOf = id => L.findIndex(x => x[0] === id);
    let curId = null;
    const P = mkPlayer(host, {
      end:() => { if (!seq) { curId = null; draw(); return; } next(); },
      fail:() => { const it = L[idxOf(curId)]; toast(it && srcOf(it[1]) === 'sp' && !it[1].yt ? 'Bu Spotify şarkısının YouTube karşılığı yok; "Spotify\'da aç"ı kullan' : 'Bu şarkı burada çalınamadı, sıradakine geçiyorum', 3500); if (seq) setTimeout(next, 800); else { curId = null; draw(); } },
      dur:(s, d) => { const it = L.find(x => x[1] === s) || L[idxOf(curId)]; if (it && srcOf(it[1]) !== 'it' && !(+it[1].d > 0)) ref.child('items/' + it[0] + '/d').set(Math.round(d)).catch(() => {}); },
      blocked:() => toast('Çalmak için ▶ düğmesine bir kez dokun')
    });
    onClean(() => P.destroy());
    const playAt = (i, keepSeq) => { const it = L[i]; if (!it) { curId = null; seq = false; draw(); return; } if (!playable(it[1])) { if (keepSeq) return playAt(i + 1, true); toast('Bu şarkı çalınamıyor'); return; } curId = it[0]; P.play(it[1]); draw(); };
    const next = () => { const i = idxOf(curId); playAt(i + 1, true); };
    const prev = () => { const i = idxOf(curId); if (i > 0) playAt(i - 1, true); };
    const segDraw = () => $$('#plSeg button', body).forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    segDraw();
    $('#plSeg', body).onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; try { localStorage.setItem('dh_pl_mode', mode); } catch(x) {} segDraw(); R_.innerHTML = ''; };
    const add = it => { if (!it) return; ref.child('items').push(Object.assign({ by:ME, ts:TS }, it)).then(() => toast(`${SRC_IC[it.src] || '🎵'} Listeye eklendi`)); };
    let busy = false;
    const go = async () => {
      const raw = Q.value.trim(); if (!raw || busy) return; busy = true; $('#plGo', body).disabled = true;
      try {
        const u = firstUrl(raw) || (isUrl(raw) ? 'https://' + raw.replace(/^https?:\/\//i, '') : '');
        if (u) { R_.innerHTML = '<p class="mut small">Bağlantı okunuyor…</p>'; const it = await itemFromUrl(u); R_.innerHTML = ''; if (it) { add(it); Q.value = ''; } return; }
        R_.innerHTML = '<p class="mut small">Aranıyor…</p>';
        let res = [];
        if (mode === 'it') res = (await pick(raw)).slice(0, 8).map(s => Object.assign({ src:'it' }, s));
        else { const j = await workerCall('/yt', { q:raw }); if (j && j.limit) { R_.innerHTML = '<p class="mut small">Bugünkü YouTube arama sınırı doldu. YouTube linki yapıştırabilir ya da iTunes\'tan arayabilirsin.</p>'; return; } if (j && j.ok === false) throw new Error(j.error || 'arama hatası'); res = ((j && j.items) || []).map(x => ({ src:'yt', yt:x.id, t:x.title, a:x.ch || '', art:`https://i.ytimg.com/vi/${x.id}/mqdefault.jpg` })); }
        R_.innerHTML = res.map((s, i) => `<button class="pe-r" data-si="${i}">${s.art ? `<img src="${esc(s.art)}" alt="">` : ''}<span><b>${esc(s.t)}</b><br><small class="mut">${SRC_IC[s.src]} ${esc(s.a)}</small></span></button>`).join('') || '<p class="mut small">Sonuç yok</p>';
        R_.onclick = e => { const b = e.target.closest('[data-si]'); if (b) { add(res[+b.dataset.si]); R_.innerHTML = ''; Q.value = ''; } };
      } catch(e) { R_.innerHTML = `<p class="mut small">Arama yapılamadı: ${esc(e.message || e)}</p>`; }
      finally { busy = false; const g = $('#plGo', body); if (g) g.disabled = false; }
    };
    $('#plGo', body).onclick = go; Q.onkeydown = e => { if (e.key === 'Enter') go(); };
    if (pre) { Q.value = pre; setTimeout(go, 300); }
    const draw = () => {
      const on = curId && P.isPlaying(), cur = L[idxOf(curId)];
      now_.hidden = !cur;
      if (cur) now_.innerHTML = `<span class="pl-nt"><small class="mut">${SRC_IC[srcOf(cur[1])]} Çalıyor</small><b>${esc(cur[1].t)}</b></span><button class="mini-btn" data-c="prev">⏮</button><button class="mini-btn" data-c="tog">${on ? '❚❚' : '▶'}</button><button class="mini-btn" data-c="next">⏭</button><button class="mini-btn" data-c="stop">⏹</button>`;
      $('#plAllW', body).innerHTML = L.length ? `<button class="btn pink full" id="plAll" style="margin:8px 0">▶ Hepsini sırayla çal</button>` : '';
      list.innerHTML = L.length ? L.map(([id, s]) => { const k = srcOf(s), me = id === curId;
        return `<div class="sg-r ${me ? 'pl-cur' : ''}">${s.art ? `<img src="${esc(s.art)}" alt="" loading="lazy">` : '<span class="sg-n">🎵</span>'}<span><b>${esc(s.t)}</b><small class="mut">${SRC_IC[k]} ${esc(s.a || SRC_NM[k])} · ${esc(nameOf(s.by))}</small></span>${k === 'sp' && s.sp ? `<a class="mini-btn pl-sp" href="${esc(s.sp)}" target="_blank" rel="noopener" title="Spotify'da aç">🟢</a>` : ''}<button class="mini-btn" data-pl="${esc(id)}"><span class="mp">${me && on ? '❚❚' : '▶'}</span></button><button class="mini-btn" data-rm="${esc(id)}">✕</button></div>`; }).join('')
        : '<p class="mut center" style="padding:20px 0">Liste boş. Yukarıdan ilk şarkıyı ekleyin 🎶</p>';
    };
    body.addEventListener('click', e => {
      const rm = e.target.closest('[data-rm]'); if (rm) { if (rm.dataset.rm === curId) { P.pause(); curId = null; } ref.child('items/' + rm.dataset.rm).remove(); return; }
      const pl = e.target.closest('[data-pl]'); if (pl) { const id = pl.dataset.pl; if (id === curId) { if (P.isPlaying()) P.pause(); else P.resume(); setTimeout(draw, 250); } else { seq = true; playAt(idxOf(id)); } return; }
      if (e.target.closest('#plAll')) { seq = true; playAt(0, true); return; }
      const c = e.target.closest('[data-c]'); if (!c) return; const k = c.dataset.c;
      if (k === 'tog') { if (P.isPlaying()) P.pause(); else P.resume(); setTimeout(draw, 250); }
      else if (k === 'next') next(); else if (k === 'prev') prev();
      else if (k === 'stop') { P.pause(); curId = null; seq = false; draw(); }
    });
    const tm = setInterval(() => { if (curId) { const on = P.isPlaying(); const b = now_.querySelector('[data-c="tog"]'); if (b && b.textContent !== (on ? '❚❚' : '▶')) draw(); } }, 1500); onClean(() => clearInterval(tm));
    const cb = ref.child('items').on('value', s => { L = Object.entries(s.val() || {}).filter(([, v]) => v && v.t).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0)); if (curId && idxOf(curId) < 0) curId = null; draw(); });
    onClean(() => ref.child('items').off('value', cb));
  }); }
  // Radyo: listedeki bütün şarkılar sunucu saatine göre sırayla; ikinizde aynı şarkı, aynı saniye. Süresi bilinmeyen şarkı ilk çalınışta öğrenilip kaydedilir.
  function radyo(){ openPage('📻 Bizim Radyomuz', (body, onClean) => {
    let L = [], on = false, curKey = null, tm = null;
    body.innerHTML = '<div class="pl-host" id="rdHost"></div><div id="rdUi"></div>';
    const ui = $('#rdUi', body);
    const P = mkPlayer($('#rdHost', body), { end:() => {}, fail:() => {}, dur:(s, d) => { const it = L.find(x => x[1] === s); if (it && srcOf(it[1]) !== 'it' && !(+it[1].d > 0)) M('liste/items/' + it[0] + '/d').set(Math.round(d)).catch(() => {}); }, blocked:() => toast('Radyoyu başlatmak için bir kez dokun') });
    const at = () => { const tot = L.reduce((n, x) => n + durOf(x[1]), 0); if (!tot) return null; let t = (snow() / 1000) % tot; for (let i = 0; i < L.length; i++) { const d = durOf(L[i][1]); if (t < d) return { i, off:t }; t -= d; } return { i:0, off:0 }; };
    const draw = () => {
      if (!L.length) { ui.innerHTML = '<p class="mut center">Radyo ortak çalma listesindeki şarkıları çalar. Önce listeye şarkı ekleyin.</p><button class="btn pink full" data-mod="m-muzik:liste">🎶 Çalma listesine git</button>'; return; }
      const p = at(), s = L[p.i][1], k = srcOf(s);
      ui.innerHTML = `<div class="radio"><div class="rd-disc ${on ? 'spin' : ''}">${s.art ? `<img src="${esc(s.art)}" alt="">` : '📻'}</div><b>${esc(s.t)}</b><small class="mut">${SRC_IC[k]} ${esc(s.a || SRC_NM[k])}</small><button class="btn pink" id="rdOn">${on ? '⏸ Radyoyu kapat' : '▶ Radyoyu aç'}</button><p class="mut small center">İkiniz de açınca aynı anda aynı şarkıyı, aynı saniyede dinlersiniz.</p></div>
        <div class="section-title" style="padding:10px 2px 6px">Sıradakiler</div>${[1, 2, 3].filter(n => n < L.length || L.length === 1 && n === 1).map(n => L[(p.i + n) % L.length][1]).map(x => `<p class="small">${SRC_IC[srcOf(x)]} ${esc(x.t)} · <span class="mut">${esc(x.a || '')}</span></p>`).join('')}`;
      $('#rdOn', ui).onclick = () => { on = !on; if (on) { curKey = null; tune(); pushTo(PARTNER, { title:'📻 Bizim Radyomuz', body:`${nameOf(ME)} radyoyu açtı, sen de dinle`, tag:'muzik', url:'./' }); } else { P.pause(); curKey = null; } draw(); };
    };
    const tune = () => { if (!on || !L.length) return; const p = at(); const [id, s] = L[p.i], key = id + ':' + Math.floor(snow() / 1000 / L.reduce((n, x) => n + durOf(x[1]), 0));
      if (key !== curKey) { curKey = key; if (playable(s)) P.play(s, p.off); else P.pause(); draw(); } };
    const ref = M('liste/items'), cb = ref.on('value', sn => { L = Object.entries(sn.val() || {}).filter(([, v]) => v && v.t && playable(v)).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0)); draw(); });
    tm = setInterval(tune, 1000); onClean(() => { clearInterval(tm); P.destroy(); ref.off('value', cb); }); }); }
  function karaoke(){ page('🎤 Karaoke Odası', ({ body, ref, d }) => { const L = Object.entries(d.rec || {}).sort((a, b) => b[1].ts - a[1].ts);
    body.innerHTML = `<p class="mut small">Şarkıyı seç; önizleme hoparlörden çalarken sen söyle, kayıt ikinize kalsın. (Şarkı sözleri gösterilmez.)</p><div id="kaS"></div>${L.map(([id, x]) => `<div class="card">${songRow(x.song, '', 'ks-' + id)}<button class="btn sec full" data-pv="${esc(x.u)}" data-mus="kr-${esc(id)}" style="margin-top:6px"><span class="mp">▶</span> ${esc(nameOf(x.by))}'ın sesi</button></div>`).join('')}`;
    searchBox($('#kaS', body), async s => { let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio:Object.assign(audioCons(), { echoCancellation:true }) }); } catch(e) { toast('Mikrofon izni gerekli'); return; }
      const au = new Audio(s.p), rec = hqRecorder(stream, 'audio'), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
      openSheet(`<h3>🎤 ${esc(s.t)}</h3><div class="vrx-rec"><i class="rdot"></i><b>Söyle!</b></div><button class="btn pink full" id="kaStop">Bitir</button>`, b => { $('#kaStop', b).onclick = () => { au.pause(); rec.stop(); }; });
      au.onended = () => { try { rec.stop(); } catch(e) {} };
      rec.onstop = async () => { stream.getTracks().forEach(t => t.stop()); closeSheet(); const bl = new Blob(parts, { type:rec.mimeType || 'audio/webm' }); toast('Yükleniyor…', 30000);
        try { const u = await cloudUpload(new File([bl], 'karaoke.' + (/mp4/.test(bl.type) ? 'm4a' : 'webm'), { type:bl.type }), 'video'); ref.child('rec').push({ by:ME, song:s, u, ts:TS }); toast('🎤 Kaydedildi'); pushTo(PARTNER, { title:'🎤 Karaoke', body:`${nameOf(ME)} "${s.t}" söyledi — dinle!`, tag:'muzik', url:'./' }); } catch(e) { toast('Yüklenemedi'); } };
      rec.start(); au.play().catch(() => {}); }, 'Söyleyeceğin şarkıyı ara'); }, 'karaoke'); }
  function ruh(){ openPage('🌈 Ruh Hâline Göre', body => { body.innerHTML = `<div class="opts">${MOODS.map(([m], i) => `<button data-m="${i}">${esc(m)}</button>`).join('')}</div><div id="rhO" style="margin-top:10px"></div>`;
    body.onclick = async e => { const b = e.target.closest('[data-m]'); if (!b) return; const [m, q] = MOODS[+b.dataset.m], o = $('#rhO', body); o.innerHTML = '<p class="mut">Şarkılar bulunuyor…</p>'; try { const L = CARD.shuffle(await pick(q)).slice(0, 8); o.innerHTML = `<b>${esc(m)}</b>` + L.map((s, i) => songRow(s, `<button class="mini-btn" data-send="${i}">💌</button>`, 'rh-' + i)).join(''); bindPlay(o);
        o.onclick = e2 => { const sd = e2.target.closest('[data-send]'); if (sd) { const s = L[+sd.dataset.send]; sendMsg({ type:'text', text:`🎵 ${m} hâlimde bunu dinliyorum: ${s.t} – ${s.a}` }); toast('💌 Gönderildi'); } }; } catch(err) { o.innerHTML = '<p class="mut">Bulunamadı</p>'; } }; }); }
  function duello(){ page('⚔️ Şarkı Düellosu', ({ body, ref, d }) => { const c = d.cur || {};
    body.innerHTML = `${c.a && c.b ? `<p class="center">${esc(nameOf(c.by))} soruyor: hangisi?</p><div class="du">${['a', 'b'].map(k => `<div class="card">${songRow(c[k], '', 'du-' + k)}${c.vote ? (c.vote === k ? '<p class="center">🏆 Seçildi</p>' : '') : c.by !== ME ? `<button class="btn pink full" data-v="${k}">Bunu seç</button>` : ''}</div>`).join('')}</div>${c.vote ? '<button class="btn sec full" id="duN">Yeni düello</button>' : ''}` : '<p class="mut small">İki şarkı seç, o hangisini daha çok sevdiğini söylesin.</p><div id="duA"></div><div id="duPick"></div>'}
      ${Object.values(d.hist || {}).slice(-6).reverse().map(h => `<p class="small">🏆 ${esc(h.w)} <span class="mut">vs ${esc(h.l)}</span></p>`).join('')}`;
    const A = $('#duA', body); if (A) { const tmp = c.tmp || []; $('#duPick', body).innerHTML = tmp.map(s => songRow(s)).join(''); searchBox(A, s => { const nt = tmp.concat(s).slice(-2); if (nt.length === 2) { ref.child('cur').set({ a:nt[0], b:nt[1], by:ME, ts:TS }); pushTo(PARTNER, { title:'⚔️ Şarkı düellosu', body:`${nameOf(ME)} soruyor: hangisi?`, tag:'muzik', url:'./' }); } else ref.child('cur/tmp').set(nt); }); }
    body.onclick = e => { const v = e.target.closest('[data-v]'); if (v) { const k = v.dataset.v, o = k === 'a' ? 'b' : 'a'; ref.child('cur/vote').set(k); ref.child('hist').push({ w:c[k].t, l:c[o].t, ts:TS }); confetti(['🎵', '🏆'], 12); } if (e.target.closest('#duN')) ref.child('cur').remove(); }; }, 'duello'); }
  const cardsPage = (title, key, intro, withNote) => page(title, ({ body, ref, d }) => { const L = Object.entries(d.items || {}).sort((a, b) => b[1].ts - a[1].ts);
    body.innerHTML = `<p class="mut small">${intro}</p><div id="cpS"></div>${L.map(([id, x]) => `<div class="card">${songRow(x, '', key + id)}${x.note ? `<p class="small" style="margin:6px 0 0;white-space:pre-line">${esc(x.note)}</p>` : ''}<small class="mut">${esc(nameOf(x.by))} · ${fmtDate(new Date(x.ts))}</small></div>`).join('')}`;
    searchBox($('#cpS', body), s => { const note = withNote ? (prompt(withNote, '') || '').trim().slice(0, 400) : ''; ref.child('items').push(Object.assign({ by:ME, note:note || null, ts:TS }, s)); pushTo(PARTNER, { title:title, body:`${nameOf(ME)}: ${s.t}`, tag:'muzik', url:'./' }); }); }, key);
  const hatirlat = () => cardsPage('💭 Bana Seni Hatırlatıyor', 'hatirlat', 'Duyduğunda onu hatırlatan şarkıları kart olarak bırak.', 'Neden bu şarkı onu hatırlatıyor?');
  const anilar = () => cardsPage('📔 Şarkı Anı Defteri', 'anilar', 'Bir şarkı ve ona bağlı bir anınızı yazın.', 'Bu şarkıyla ilgili anınız:');
  const kesif = () => page('🧭 Haftalık Ortak Keşif', ({ body, ref, d }) => { const wk = weekKey(new Date(now())), w = (d.w || {})[wk] || {};
    body.innerHTML = `<p class="mut small">Her hafta ikiniz de diğerine daha önce dinlemediği bir sanatçı/şarkı önerin.</p>${['arda', 'yagmur'].map(u => `<div class="card"><b>${esc(nameOf(u))}'ın önerisi</b>${w[u] ? songRow(w[u], w[u].liked ? '<small>💞</small>' : u !== ME ? `<button class="mini-btn" data-lk="${u}">💞</button>` : '', 'kf-' + u) : '<p class="mut small">Henüz yok</p>'}</div>`).join('')}${w[ME] ? '' : '<div id="kfS"></div>'}
      <div class="section-title" style="padding:10px 2px 6px">Önceki haftalar</div>${Object.keys(d.w || {}).filter(k => k !== wk).sort().reverse().slice(0, 6).map(k => `<p class="small">${esc(k)}: ${['arda', 'yagmur'].map(u => ((d.w[k] || {})[u] || {}).t).filter(Boolean).map(esc).join(' · ')}</p>`).join('')}`;
    const S2 = $('#kfS', body); if (S2) searchBox(S2, s => ref.child(`w/${wk}/${ME}`).set(Object.assign({ ts:TS }, s)));
    body.onclick = e => { const lk = e.target.closest('[data-lk]'); if (lk) ref.child(`w/${wk}/${lk.dataset.lk}/liked`).set(TS); }; }, 'kesif');
  function seri(){ page('🔥 Dinleme Serisi', ({ body, ref, d }) => { const t = (d.days || {})[day()] || {}; let n = 0, dt = new Date(now()); if (!((d.days || {})[ymd(dt)] || {}).arda || !((d.days || {})[ymd(dt)] || {}).yagmur) dt = new Date(now() - 864e5); while (((d.days || {})[ymd(dt)] || {}).arda && ((d.days || {})[ymd(dt)] || {}).yagmur) { n++; dt = new Date(dt.getTime() - 864e5); }
    body.innerHTML = `<div class="oz"><div class="oz-s"><b>🔥 ${n}</b><span>günlük seri</span></div></div><p class="mut small center">Her gün ikiniz de birbirinize bir şarkı bırakın; ikiniz de bırakınca seri uzar.</p>${['arda', 'yagmur'].map(u => `<div class="card"><b>${esc(nameOf(u))} bugün</b>${t[u] ? songRow(t[u], '', 'sr-' + u) : '<p class="mut small">Henüz yok</p>'}</div>`).join('')}${t[ME] ? '' : '<div id="srS"></div>'}`;
    const S2 = $('#srS', body); if (S2) searchBox(S2, s => { ref.child(`days/${day()}/${ME}`).set(Object.assign({ ts:TS }, s)); pushTo(PARTNER, { title:'🔥 Dinleme serisi', body:`${nameOf(ME)} bugünün şarkısını bıraktı: ${s.t}`, tag:'muzik', url:'./' }); }); }, 'seri'); }
  function uyku(){ openPage('😴 Uyku & Ders Listeleri', body => { const LISTS = [['😴 Uyku', 'sleep piano'], ['🌧️ Yağmur sesi', 'rain sounds sleep'], ['📚 Ders (lofi)', 'lofi study'], ['🎻 Klasik odak', 'classical focus'], ['🌊 Doğa sesleri', 'nature sounds']];
    body.innerHTML = `<div class="opts">${LISTS.map(([n], i) => `<button data-l="${i}">${n}</button>`).join('')}</div><div id="uyO" style="margin-top:10px"></div>`;
    body.onclick = async e => { const b = e.target.closest('[data-l]'); if (!b) return; const o = $('#uyO', body); o.innerHTML = '<p class="mut">Yükleniyor…</p>'; try { const L = (await pick(LISTS[+b.dataset.l][1])).slice(0, 12); o.innerHTML = `<button class="btn pink full" id="uyAll">▶ Sırayla çal</button>` + L.map((s, i) => songRow(s, '', 'uy-' + i)).join(''); bindPlay(o);
        $('#uyAll', o).onclick = () => { let i = 0; const nx = () => { if (i >= L.length) { MUS.audio.onended = null; return; } musToggle('uy-' + i, L[i].p); i++; }; MUS.audio.onended = nx; nx(); }; } catch(err) { o.innerHTML = '<p class="mut">Yüklenemedi</p>'; } }; }); }
  async function ozet(){ openPage('📊 Yıllık Müzik Özeti', async body => { body.innerHTML = '<p class="mut center">Hesaplanıyor…</p>'; const y = String(new Date(now()).getFullYear());
    const [mz, ws] = await Promise.all([R('muzik').once('value'), R('weeksong').once('value')]); const all = [], m = mz.val() || {};
    const push = (s, u, ts) => { if (s && (s.t || s.title) && (!ts || new Date(ts).getFullYear() == y)) all.push({ t:s.t || s.title, a:s.a || '', by:u || s.by }); };
    Object.values(((m.liste || {}).items) || {}).forEach(s => push(s, s.by, s.ts)); ['hatirlat', 'anilar'].forEach(k => Object.values(((m[k] || {}).items) || {}).forEach(s => push(s, s.by, s.ts))); Object.values((m.seri || {}).days || {}).forEach(dd => ['arda', 'yagmur'].forEach(u => dd[u] && push(dd[u], u, dd[u].ts)));
    Object.values(ws.val() || {}).forEach(w => ['arda', 'yagmur'].forEach(u => w[u] && push({ title:w[u].title }, u, w[u].ts)));
    const cnt = {}; all.forEach(s => { const k = s.a || (s.t.split('–')[1] || '').trim(); if (k) cnt[k] = (cnt[k] || 0) + 1; }); const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5), by = u => all.filter(s => s.by === u).length;
    body.innerHTML = `<div class="dq-card"><small>${y}</small><p>Bu yıl birbirinize <b>${all.length}</b> şarkı paylaştınız 🎶</p></div><div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${by(u)}</b></div>`).join('')}</div>
      <div class="section-title" style="padding:12px 2px 6px">En çok paylaşılan sanatçılar</div>${top.map(([a, n], i) => `<p>${i + 1}. <b>${esc(a)}</b> <span class="mut">· ${n} şarkı</span></p>`).join('') || '<p class="mut">Henüz veri yok</p>'}`; }); }
  function sabah(){ page('🌅 Sabah Sesi', ({ body, ref, d }) => { const to = d[PARTNER] || {}, mine = d[ME] || {};
    body.innerHTML = `${mine.u && !mine.heard ? `<div class="dq-card"><small>${esc(nameOf(PARTNER))}'dan sabah sesi</small><p>Günaydın sesi seni bekliyor ☀️</p></div><button class="btn pink full" data-pv="${esc(mine.u)}" data-mus="sab-me" id="sbHear"><span class="mp">▶</span> Dinle</button>` : mine.u ? `<button class="btn sec full" data-pv="${esc(mine.u)}" data-mus="sab-me"><span class="mp">▶</span> Son sabah sesi (${esc(nameOf(PARTNER))})</button>` : ''}
      <div class="card" style="margin-top:10px"><b>${esc(nameOf(PARTNER))}'a yarın sabah için ses bırak</b><p class="mut small">Seçtiğin saatte ona bildirim gider (sunucu zamanlayıcısı açıksa), uygulamayı açınca da burada çalar.</p><input type="time" id="sbT" value="08:00"><button class="btn pink full" id="sbRec" style="margin-top:6px">🎙️ Kaydet (en fazla 60 sn)</button>${to.u ? `<p class="small">✓ Bıraktığın ses ${new Date(to.at).toLocaleString('tr-TR', { weekday:'long', hour:'2-digit', minute:'2-digit' })}${to.heard ? ' · dinlendi 💞' : ''}</p>` : ''}</div>`;
    const h = $('#sbHear', body); if (h) h.addEventListener('click', () => ref.child(ME + '/heard').set(TS));
    $('#sbRec', body).onclick = async () => { const tv = $('#sbT', body).value || '08:00', [hh, mm] = tv.split(':').map(Number), at = new Date(now()); at.setHours(hh, mm, 0, 0); if (at.getTime() < now()) at.setDate(at.getDate() + 1);
      (await loadMod('c-paket')).recordClip(60, u => ref.child(PARTNER).set({ u, at:at.getTime(), by:ME, ts:TS, sent:null, heard:null })); }; }, 'sabah'); }
  function masal(){ page('📖 Masal Saati', ({ body, ref, d }) => { const L = Object.entries(d.items || {}).sort((a, b) => b[1].ts - a[1].ts);
    body.innerHTML = `<p class="mut small">Uyumadan önce birbirinize masal ya da kitap okuyun; kayıtlar burada birikir.</p><input id="msT" maxlength="50" placeholder="Masalın/kitabın adı"><button class="btn pink full" id="msRec" style="margin-top:6px">🎙️ Okumaya başla (en fazla 5 dk)</button>
      ${L.map(([id, x]) => `<div class="card"><b>📖 ${esc(x.title || 'Masal')}</b><small class="mut"> · ${esc(nameOf(x.by))} · ${fmtDate(new Date(x.ts))}</small><button class="btn sec full" data-pv="${esc(x.u)}" data-mus="ms-${esc(id)}" style="margin-top:6px"><span class="mp">▶</span> Dinle</button></div>`).join('')}`;
    $('#msRec', body).onclick = async () => { const title = $('#msT', body).value.trim().slice(0, 50) || 'Masal'; (await loadMod('c-paket')).recordClip(300, u => { ref.child('items').push({ u, title, by:ME, ts:TS }); pushTo(PARTNER, { title:'📖 Masal saati', body:`${nameOf(ME)} sana "${title}" okudu 🌙`, tag:'muzik', url:'./' }); }); }; }, 'masal'); }
  LILY.register('m-muzik', { open:liste, liste, radyo, karaoke, ruh, duello, hatirlat, anilar, seri, kesif, uyku, ozet, sabah, masal });
})();

