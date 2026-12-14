// Lilyum modül paketi: g-* (31 modül). tools/paketle.py ile üretildi.

// ---- g-anagram.js ----
;(() => { const go = async () => { const [Y, K] = await Promise.all([loadMod('g-yaris'), loadMod('d-kelime')]); const pool = K.all.filter(w => w.length >= 5 && w.length <= 8);
  const mix = w => { let s; do { s = CARD.shuffle(w.split('')).join(''); } while (s === w && w.length > 1); return s; };
  Y.race({ id:'anagram', title:'🔀 Anagram', rounds:10, rules:'Karışık harflerden doğru kelimeyi ilk yazan puanı alır. Yanlış tahmin o soruda seni kilitler, dikkatli yaz.', intro:'Harfleri doğru sıraya koy!',
    gen:() => { const w = pool[Math.floor(Math.random() * pool.length)]; return { q:mix(w).toLocaleUpperCase('tr').split('').join(' '), ans:w, hint:`${w.length} harf`, show:w.toLocaleUpperCase('tr') }; },
    check:(q, v) => Y.trN(v) === Y.trN(q.ans) || (K.has(Y.trN(v)) && Y.trN(v).split('').sort().join('') === Y.trN(q.ans).split('').sort().join('')) }); };
  LILY.register('g-anagram', { open:go }); })();


// ---- g-aynikelime.js ----
;// Aynı Kelime: ikiniz aynı anda bir kelime yazarsınız (yazılanlar ikiniz de gönderince açılır). Farklıysa iki kelimenin "ortası" için yeni tur; aynı kelimede biter.
(() => { LILY.register('g-aynikelime', { open(){
  openPage('🔁 Aynı Kelime', (body, onClean) => {
    const ref = R('aynikelime'); let d = {};
    const norm = s => String(s || '').trim().toLocaleLowerCase('tr');
    const draw = () => { const rounds = d.rounds || [], cur = d.cur || {}, mine = cur[ME], his = cur[PARTNER], last = rounds[rounds.length - 1], won = last && norm(last.arda) === norm(last.yagmur);
      body.innerHTML = `<p class="mut small">İkiniz aynı anda bir kelime yazın. Farklı çıkarsa, iki kelimenin arasındaki ortak bir kelimeyi bulmaya çalışın. Aynı kelimeyi yazınca kazanırsınız!</p>
        <div class="ak">${rounds.map((r, i) => `<div class="ak-r"><span>${esc(r.arda)}</span><b>${i + 1}</b><span>${esc(r.yagmur)}</span></div>`).join('')}</div>
        ${won ? `<p class="center qbig">🎉 ${rounds.length}. turda aynı kelime!</p><button class="btn pink full" id="akNew">Yeni oyun</button>`
          : mine ? `<p class="center mut">Kelimen gizli kaydedildi ✓ — ${his ? 'açılıyor…' : esc(nameOf(PARTNER)) + ' bekleniyor'}</p>`
          : `<div class="row2"><input id="akIn" maxlength="24" autocomplete="off" placeholder="${rounds.length ? 'Ortadaki kelime?' : 'İlk kelimen'}"><button class="btn pink" id="akOk">Gönder</button></div>`}
        ${(d.hist || []).length ? `<div class="section-title" style="padding:12px 2px 6px">Geçmiş zincirler</div>${(d.hist || []).slice(-5).reverse().map(h => `<p class="small">${esc(h)}</p>`).join('')}` : ''}`;
      const ok = $('#akOk', body); if (ok) { const inp = $('#akIn', body); inp.focus(); const go = () => { const v = inp.value.trim(); if (!v) return; ref.transaction(c => { c = c || {}; c.cur = c.cur || {}; c.cur[ME] = v.slice(0, 24); if (c.cur.arda && c.cur.yagmur) { c.rounds = (c.rounds || []).concat({ arda:c.cur.arda, yagmur:c.cur.yagmur }); c.cur = {}; const r = c.rounds[c.rounds.length - 1]; if (norm(r.arda) === norm(r.yagmur)) c.hist = (c.hist || []).concat(c.rounds.map(x => x.arda + '/' + x.yagmur).join(' → ') + ` (${c.rounds.length} tur)`).slice(-20); } return c; }).then(() => pushTo(PARTNER, { title:'🔁 Aynı Kelime', body:`${nameOf(ME)} kelimesini yazdı`, tag:'game', url:'./' })); }; ok.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; }
      const nw = $('#akNew', body); if (nw) nw.onclick = () => ref.update({ rounds:null, cur:null });
      if (won && !draw._c) { draw._c = 1; confetti(['🎉', '💞'], 20); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
  });
} }); })();


// ---- g-baskent.js ----
;(() => { const pick = (a, n) => CARD.shuffle(a).slice(0, n);
  const go = async () => { const [Y, U] = await Promise.all([loadMod('g-yaris'), loadMod('d-ulke')]); const L = U.list;
    Y.race({ id:'baskent', title:'🏛️ Başkent Yarışı', rounds:10, rules:'Ülkenin başkentini ilk doğru seçen puanı alır. Yanlış seçim o soruda seni kilitler.', intro:'10 ülke, 4 şık. Hızlı olan kazanır.',
      gen:() => { const [c, ...w] = pick(L, 1).concat(pick(L.filter(x => x[1] !== '' ), 6)); const others = [...new Set(w.map(x => x[1]).filter(x => x !== c[1]))].slice(0, 3); const opts = CARD.shuffle([c[1], ...others]); return { q:`${c[2]} ${c[0]}`, opts, a:opts.indexOf(c[1]), show:c[1] }; },
      check:(q, v) => +v === q.a }); };
  LILY.register('g-baskent', { open:go }); })();


// ---- g-batak.js ----
;// Batak (2 kişilik): 13'er kart. İhale (en az 5), ihaleyi alan kozu seçer. Renge uy, yoksa koz at (koz zorunlu), ihaleyi tutturan ihale kadar puan alır, tutamayan o kadar kaybeder. 3 elde toplam puanı yüksek olan kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const sortH = h => h.slice().sort((a, b) => CARD.S.indexOf(CARD.suit(a)) - CARD.S.indexOf(CARD.suit(b)) || CARD.val(a) - CARD.val(b));
  const deal = (first, base) => { const dk = CARD.shuffle(CARD.deck()); return Object.assign(base || {}, { hands:{ arda:sortH(dk.slice(0, 13)), yagmur:sortH(dk.slice(13, 26)) }, phase:'bid', bid:{}, bidder:null, koz:null, trick:{}, tricks:{ arda:0, yagmur:0 }, kozOpen:false, turn:first, lead:null, dealer:first }); };
  const init = first => deal(first, { v:1, hand:1, tot:{ arda:0, yagmur:0 }, log:'' });
  const legal = (d, u) => { const h = d.hands[u] || [], led = (d.trick || {})[opp(u)];
    if (led) { const s = CARD.suit(led), f = h.filter(c => CARD.suit(c) === s); if (f.length) { const hi = f.filter(c => CARD.val(c) > CARD.val(led)); return hi.length ? hi : f; } const k = h.filter(c => CARD.suit(c) === d.koz); return k.length ? k : h; }
    const nk = h.filter(c => CARD.suit(c) !== d.koz); return d.kozOpen || !nk.length ? h : nk; };
  const beats = (a, b, koz) => CARD.suit(b) === CARD.suit(a) ? CARD.val(b) > CARD.val(a) : CARD.suit(b) === koz;
  function open(){
    tbGame({ id:'batak', title:'♠️ Batak (2 kişi)', init,
      rules:'Her ele 13\'er kart dağıtılır. Önce ihale: kaç el alacağını söyle (5–13) ya da pas. İhaleyi alan kozu seçer ve ilk kartı atar. Açılan renge uymak zorunlu, uyabiliyorsan yükseltmek zorunlu; o renk yoksa koz atmak zorunlu. Koz kırılmadan kozla el açılmaz. İhaleyi tutturan ihale kadar puan alır, tutturamayan o kadar kaybeder; diğerinin aldığı her el 1 puan. 3 elin sonunda toplamı yüksek olan kazanır.',
      status:d => { if (d.winner || d.draw) return null; const t = d.tot || {}; return { t:`El ${d.hand}/3 · Toplam ${nameOf('arda')} ${t.arda || 0} – ${t.yagmur || 0} ${nameOf('yagmur')}${d.koz ? ' · Koz ' + d.koz : ''}${d.bidder ? ' · İhale ' + nameOf(d.bidder) + ' ' + d.bid[d.bidder] : ''}`, c:d.turn === ME ? 'mine' : '' }; },
      render(ctx, d){
        const my = d.turn === ME && !d.winner && !d.draw, o = opp(ME), h = (d.hands || {})[ME] || [];
        let top = '';
        if (d.phase === 'bid') top = my ? `<p class="center">İhalen?</p><div class="opts" style="grid-template-columns:repeat(5,minmax(0,1fr))">${[5,6,7,8,9,10,11,12,13].map(n => `<button data-bid="${n}" ${n <= Math.max(4, ...Object.values(d.bid || {}).map(Number).filter(Boolean)) ? 'disabled' : ''}>${n}</button>`).join('')}<button data-bid="0">Pas</button></div>` : `<p class="center mut">${esc(nameOf(d.turn))} ihale veriyor…</p>`;
        else if (d.phase === 'koz') top = my ? `<p class="center">Kozu seç</p><div class="opts">${CARD.S.map(s => `<button data-koz="${s}" style="font-size:26px;${/[♥♦]/.test(s) ? 'color:#d61f3c' : ''}">${s}</button>`).join('')}</div>` : `<p class="center mut">${esc(nameOf(d.turn))} kozu seçiyor…</p>`;
        else { const t = d.trick || {}; top = `<p class="mut small">${esc(nameOf(o))} · ${(d.hands[o] || []).length} kart · aldığı el: ${(d.tricks || {})[o] || 0}</p><div class="trick"><div>${t[o] ? CARD.html(t[o]) : '<span class="pcard ghost"></span>'}</div><div>${t[ME] ? CARD.html(t[ME]) : '<span class="pcard ghost"></span>'}</div></div><p class="mut small center">Senin aldığın: ${(d.tricks || {})[ME] || 0}</p>`; }
        const lg = new Set(d.phase === 'play' && my ? legal(d, ME) : []);
        ctx.el.innerHTML = top + (d.log ? `<p class="small center">${esc(d.log)}</p>` : '') + `<div class="hand">${h.map(c => `<button class="hcard ${d.phase === 'play' && !lg.has(c) ? 'dim' : ''}" data-c="${esc(c)}">${CARD.html(c)}</button>`).join('')}</div>`;
        ctx.el.onclick = e => {
          const bd = e.target.closest('[data-bid]'); if (bd && my) { const n = +bd.dataset.bid; ctx.act(cur => { cur.bid = cur.bid || {}; cur.bid[ME] = n; const o2 = opp(ME);
              if (cur.bid[o2] !== undefined) { const a = cur.bid.arda || 0, y = cur.bid.yagmur || 0; if (!a && !y) { cur.bid[cur.dealer] = 5; }
                const b = (cur.bid.arda || 0) >= (cur.bid.yagmur || 0) ? 'arda' : 'yagmur'; cur.bidder = b; cur.phase = 'koz'; cur.turn = b; } else cur.turn = o2; }); return; }
          const kz = e.target.closest('[data-koz]'); if (kz && my) { ctx.act(cur => { cur.koz = kz.dataset.koz; cur.phase = 'play'; cur.lead = ME; cur.turn = ME; }); return; }
          const b = e.target.closest('[data-c]'); if (!b || !my || d.phase !== 'play') return; const c = b.dataset.c; if (!lg.has(c)) { toast('Bu kartı atamazsın (renge uy / yükselt / koz)'); return; }
          ctx.act(cur => { if (!legal(cur, ME).includes(c)) return false; cur.hands[ME] = cur.hands[ME].filter(x => x !== c); cur.trick = cur.trick || {}; cur.trick[ME] = c; if (CARD.suit(c) === cur.koz) cur.kozOpen = true;
            const o2 = opp(ME); if (!cur.trick[o2]) { cur.turn = o2; return; }
            const ld = cur.lead, a = cur.trick[ld], f = cur.trick[opp(ld)], w = beats(a, f, cur.koz) ? opp(ld) : ld;
            cur.tricks[w] = (cur.tricks[w] || 0) + 1; cur.trick = {}; cur.lead = w; cur.turn = w;
            if (!cur.hands.arda.length && !cur.hands.yagmur.length) { const bdr = cur.bidder, need = cur.bid[bdr], got = cur.tricks[bdr], oth = opp(bdr);
              cur.tot[bdr] = (cur.tot[bdr] || 0) + (got >= need ? need : -need); cur.tot[oth] = (cur.tot[oth] || 0) + (cur.tricks[oth] || 0);
              cur.log = `${cur.hand}. el: ${nameOf(bdr)} ${need} ihale, ${got} el aldı → ${got >= need ? 'tuttu ✅' : 'battı ❌'}`;
              if (cur.hand >= 3) { const x = cur.tot.arda, y = cur.tot.yagmur; if (x === y) cur.draw = true; else cur.winner = x > y ? 'arda' : 'yagmur'; return; }
              cur.hand++; deal(opp(cur.dealer), cur); } }); };
      }
    });
  }
  LILY.register('g-batak', { open, _t:{ legal, beats } });
})();


// ---- g-bayrak.js ----
;(() => { const pick = (a, n) => CARD.shuffle(a).slice(0, n);
  const go = async () => { const [Y, U] = await Promise.all([loadMod('g-yaris'), loadMod('d-ulke')]); const L = U.list.filter(x => x[0] !== 'Kosova');
    Y.race({ id:'bayrak', title:'🏳️ Bayrak Bil', rounds:10, rules:'Bayrağın hangi ülkeye ait olduğunu ilk doğru seçen puanı alır. Yanlış seçim o soruda seni kilitler.', intro:'10 bayrak, 4 şık.',
      gen:() => { const c = pick(L, 1)[0], others = pick(L.filter(x => x[0] !== c[0] && x[2] !== c[2]), 3).map(x => x[0]); const opts = CARD.shuffle([c[0], ...others]);
        return { q:c[2], html:`<span style="font-size:84px;line-height:1">${c[2]}</span>`, opts, a:opts.indexOf(c[0]), show:c[0] }; },
      check:(q, v) => +v === q.a }); };
  LILY.register('g-bayrak', { open:go }); })();


// ---- g-bilgi.js ----
;// Bilgi paketi: 10 kategori, ikili canlı yarış (ilk doğru cevap puanı alır)
(() => {
  async function open(){
    const B = (await loadMod('d-bilgi')).banks;
    openSheet(`<h3>🧠 Bilgi Yarışı</h3><p class="mut small">Kategori seç; ikiniz aynı soruya aynı anda cevap verirsiniz.</p><div class="opts">${Object.entries(B).map(([k, v]) => `<button data-k="${k}">${esc(v.t)}</button>`).join('')}<button data-k="karisik">🎲 Karışık</button></div>`, b => {
      b.onclick = async e => { const x = e.target.closest('[data-k]'); if (!x) return; closeSheet(); const k = x.dataset.k, Y = await loadMod('g-yaris');
        const pool = () => k === 'karisik' ? Object.values(B).flatMap(v => v.arr) : B[k].arr, title = k === 'karisik' ? 'Karışık' : B[k].t;
        Y.race({ id:'bilgi_' + k, title:'🧠 ' + title, rounds:10, intro:`${title}: 10 soru, 4 şık.`, rules:'Aynı soruyu ikiniz aynı anda görürsünüz; ilk doğru şıkkı seçen puanı alır. Yanlış seçim o soruda seni kilitler. Sorular Ayarlar → İçerikleri düzenle\'den değiştirilebilir.',
          gen:() => { const P = pool(), q = P[Math.floor(Math.random() * P.length)], wrong = CARD.shuffle(q.slice(2)).slice(0, 3), opts = CARD.shuffle([q[1], ...wrong]); return { q:q[0], opts, a:opts.indexOf(q[1]), show:q[1] }; },
          check:(q, v) => +v === q.a }); };
    });
  }
  LILY.register('g-bilgi', { open });
})();


// ---- g-capraz.js ----
;// Kişisel Çapraz Bulmaca: kendi kelime–ipucu çiftlerinizden otomatik bulmaca kurulur; ikiniz birlikte doldurursunuz.
(() => {
  const gen = (pairs, N = 13) => { const ws = pairs.map(([w, c]) => [String(w).toLocaleUpperCase('tr').replace(/[^A-ZÇĞIİÖŞÜ]/g, ''), c]).filter(([w]) => w.length >= 2 && w.length <= N).sort((a, b) => b[0].length - a[0].length);
    let best = null;
    for (let t = 0; t < 30; t++) { const g = Array(N * N).fill(''), placed = [], order = t ? CARD.shuffle(ws.slice(1)) : ws.slice(1);
      const fits = (w, r, c, dr, dc) => { let cross = 0; if (r < 0 || c < 0 || r + dr * (w.length - 1) >= N || c + dc * (w.length - 1) >= N) return -1;
        const pr = r - dr, pc = c - dc, er = r + dr * w.length, ec = c + dc * w.length; if (pr >= 0 && pc >= 0 && g[pr * N + pc]) return -1; if (er < N && ec < N && g[er * N + ec]) return -1;
        for (let i = 0; i < w.length; i++) { const rr = r + dr * i, cc = c + dc * i, x = g[rr * N + cc]; if (x) { if (x !== w[i]) return -1; cross++; } else { const a1 = dr ? [rr, cc - 1] : [rr - 1, cc], a2 = dr ? [rr, cc + 1] : [rr + 1, cc]; for (const [ar, ac] of [a1, a2]) if (ar >= 0 && ac >= 0 && ar < N && ac < N && g[ar * N + ac]) return -1; } } return cross; };
      const put = (w, c0, r, c, dr, dc) => { for (let i = 0; i < w.length; i++) g[(r + dr * i) * N + c + dc * i] = w[i]; placed.push({ w, clue:c0, r, c, d:dr ? 'a' : 'y' }); };
      if (!ws.length) return null; const f0 = ws[0]; put(f0[0], f0[1], Math.floor(N / 2), Math.floor((N - f0[0].length) / 2), 0, 1);
      for (const [w, c0] of order) { let opt = null; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) { const s = fits(w, r, c, dr, dc); if (s > 0 && (!opt || s > opt[0])) opt = [s, r, c, dr, dc]; } if (opt) put(w, c0, opt[1], opt[2], opt[3], opt[4]); }
      if (!best || placed.length > best.placed.length) best = { g:g.slice(), placed:placed.slice() }; if (best.placed.length === ws.length) break; }
    return best; };
  function open(){
    const PAIRS = registerContent('capraz', { t:'Çapraz bulmacamız kelimeleri', d:'kelime | ipucu  (ör. lilyum | Bizim çiçeğimiz)', pair:true, arr:[['lilyum', 'Uygulamamızın adı, bir çiçek'], ['izmir', 'Arda\'nın şehri'], ['kırıkkale', 'Yağmur\'un şehri'], ['güneş', 'Arda\'nın simgesi'], ['ay', 'Yağmur\'un simgesi'], ['kalp', 'Sevginin simgesi'], ['mektup', 'Elle yazılıp gönderilir'], ['buluşma', 'Uzun bekleyişin sonu'], ['özlem', 'Uzaktayken hissedilen'], ['şarkı', 'Haftanın … özelliğimiz']] });
    openPage('✏️ Çapraz Bulmacamız', (body, onClean) => {
      const ref = R('capraz'); let d = {}, sel = null;
      const draw = () => { if (!d.p) { body.innerHTML = `<p class="mut small">Bulmaca, Ayarlar → İçerikleri düzenle → "Çapraz bulmacamız kelimeleri"ndeki kendi kelime ve ipuçlarınızdan kurulur.</p><button class="btn pink full" id="cpNew">Yeni bulmaca kur</button>`; $('#cpNew', body).onclick = make; return; }
        const P = JSON.parse(d.p), N = 13, fill = d.f || {}, cells = {}; P.placed.forEach((x, k) => { for (let i = 0; i < x.w.length; i++) { const id = (x.r + (x.d === 'a' ? i : 0)) * N + x.c + (x.d === 'y' ? i : 0); cells[id] = cells[id] || { ch:x.w[i], n:null, ws:[] }; cells[id].ws.push(k); if (!i) cells[id].n = (cells[id].n || '') + (k + 1); } });
        const keys = Object.keys(cells).map(Number), rows = keys.map(i => Math.floor(i / N)), cols = keys.map(i => i % N), r0 = Math.min(...rows), r1 = Math.max(...rows), c0 = Math.min(...cols), c1 = Math.max(...cols);
        const ok = keys.every(i => (fill[i] || '') === cells[i].ch), selCells = sel !== null ? (() => { const x = P.placed[sel], o = []; for (let i = 0; i < x.w.length; i++) o.push((x.r + (x.d === 'a' ? i : 0)) * N + x.c + (x.d === 'y' ? i : 0)); return o; })() : [];
        let h = `<div class="cw" style="grid-template-columns:repeat(${c1 - c0 + 1},minmax(0,1fr))">`; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const i = r * N + c, x = cells[i]; h += x ? `<button data-i="${i}" class="${selCells.includes(i) ? 'hl' : ''} ${fill[i] && fill[i] !== x.ch && d.check ? 'bad' : ''}">${x.n ? `<i>${x.n.slice(0, 2)}</i>` : ''}${esc(fill[i] || '')}</button>` : '<span></span>'; } h += '</div>';
        body.innerHTML = h + (ok ? '<p class="center qbig">🎉 Tamamladınız!</p>' : '') + `<div class="cw-clues">${['y', 'a'].map(dd => `<b>${dd === 'y' ? 'Soldan sağa' : 'Yukarıdan aşağı'}</b>${P.placed.map((x, k) => x.d === dd ? `<button data-w="${k}" class="${sel === k ? 'on' : ''}">${k + 1}. ${esc(x.clue)} (${x.w.length})</button>` : '').join('')}`).join('')}</div>
          ${sel !== null && !ok ? `<div class="row2" style="margin-top:8px"><input id="cwIn" maxlength="${P.placed[sel].w.length}" autocomplete="off" placeholder="${sel + 1}. cevap"><button class="btn pink" id="cwOk">Yaz</button></div>` : ''}
          <div class="row2" style="margin-top:8px"><button class="btn ghost" id="cwChk">${d.check ? 'Kontrolü kapat' : 'Hataları göster'}</button><button class="btn ghost" id="cwNew">Yeni bulmaca</button></div>`;
        if (ok && !draw._d) { draw._d = 1; confetti(['✏️', '🎉', '💖'], 20); }
        const inp = $('#cwIn', body); if (inp) { inp.focus(); const go = () => { const v = inp.value.toLocaleUpperCase('tr').replace(/[^A-ZÇĞIİÖŞÜ]/g, ''), up = {}; selCells.forEach((id, j) => { if (v[j]) up['f/' + id] = v[j]; }); ref.update(up); }; $('#cwOk', body).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; }
        $('#cwChk', body).onclick = () => ref.child('check').set(d.check ? null : true); const nw = $('#cwNew', body); armConfirm(nw, make); };
      const make = () => { const P = gen(PAIRS); if (!P || P.placed.length < 2) { toast('En az 2 kelime gerekli'); return; } ref.set({ p:JSON.stringify(P), ts:TS, by:ME }); draw._d = 0; };
      body.onclick = e => { const w = e.target.closest('[data-w]'); if (w) { sel = +w.dataset.w; draw(); return; } const c = e.target.closest('[data-i]'); if (c && d.p) { const P = JSON.parse(d.p), N = 13, i = +c.dataset.i; const k = P.placed.findIndex(x => { for (let j = 0; j < x.w.length; j++) if ((x.r + (x.d === 'a' ? j : 0)) * N + x.c + (x.d === 'y' ? j : 0) === i) return true; return false; }); if (k >= 0) { sel = k; draw(); } } };
      const cb = ref.on('value', s => { d = s.val() || {}; if (document.activeElement && document.activeElement.id === 'cwIn') return; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('g-capraz', { open, _t:{ gen } });
})();


// ---- g-dama.js ----
;// Dama (klasik çapraz dama, 8×8): yeme zorunlu, çoklu yeme, son sıraya varan dama olur
(() => {
  const N = 8, own = (c, u) => u === 'arda' ? (c === 'a' || c === 'A') : (c === 'y' || c === 'Y');
  const king = c => c === 'A' || c === 'Y', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  function init(first){
    let b = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) b += (r + c) % 2 === 1 ? (r < 3 ? 'y' : r > 4 ? 'a' : '.') : '.';
    return { v:1, b, turn:first, chain:-1, last:-1 };
  }
  function moves(b, u, only){
    const caps = [], steps = [], fwd = u === 'arda' ? -1 : 1;
    for (let i = 0; i < 64; i++) {
      if (only >= 0 && i !== only) continue;
      const p = b[i]; if (!own(p, u)) continue;
      const r = i >> 3, c = i & 7, dirs = king(p) ? [[1,1],[1,-1],[-1,1],[-1,-1]] : [[fwd,1],[fwd,-1]];
      for (const [dr, dc] of dirs) {
        const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
        if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
        const t1 = b[r1 * 8 + c1];
        if (t1 === '.') steps.push([i, r1 * 8 + c1, -1]);
        else if (!own(t1, u) && r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r2 * 8 + c2] === '.') caps.push([i, r2 * 8 + c2, r1 * 8 + c1]);
      }
    }
    return caps.length ? caps : (only >= 0 ? [] : steps);
  }
  let sel = -1;
  function open(){
    sel = -1;
    tbGame({ id:'dama', title:'⚫ Dama', init,
      chip:u => `<span class="stone ${u === 'arda' ? 'w' : 'b'}" style="width:22px;height:22px;display:inline-block;position:relative"></span>`,
      rules:'Taşlar çapraz ve ileri gider. Yeme zorunludur; yedikten sonra yine yiyebiliyorsan aynı taşla devam edersin. Karşı son sıraya varan taş dama olur ve her yöne gider. Hamlesi kalmayan kaybeder.',
      render(ctx, d){
        const flip = ME === 'yagmur', ms = d.turn === ME && !d.winner ? moves(d.b, ME, d.chain) : [];
        const from = new Set(ms.map(m => m[0])), to = new Set(ms.filter(m => m[0] === sel).map(m => m[1]));
        if (!from.has(sel)) sel = d.chain >= 0 ? d.chain : -1;
        let h = '';
        for (let k = 0; k < 64; k++) {
          const i = flip ? 63 - k : k, p = d.b[i], dark = ((i >> 3) + (i & 7)) % 2 === 1;
          const st = p !== '.' ? `<span class="stone ${p.toLowerCase() === 'a' ? 'w' : 'b'} ${king(p) ? 'k' : ''} ${d.last === i ? 'last' : ''}"></span>` : '';
          h += `<button data-i="${i}" class="${i === sel ? 'hl' : ''} ${to.has(i) ? 'mv' : ''}" style="background:${dark ? '#8b5a3c' : '#e9d3b4'}">${st}</button>`;
        }
        ctx.el.innerHTML = `<div class="tb-grid" style="grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr))">${h}</div>`;
        ctx.el.onclick = e => {
          const b = e.target.closest('[data-i]'); if (!b || d.winner) return; const i = +b.dataset.i;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          if (from.has(i)) { sel = i; ctx.redraw(); return; }
          if (sel < 0 || !to.has(i)) { if (ms.length && ms[0][2] >= 0) toast('Yeme zorunlu'); return; }
          const mv = ms.find(m => m[0] === sel && m[1] === i);
          ctx.act(cur => {
            const all = moves(cur.b, ME, cur.chain), m = all.find(x => x[0] === mv[0] && x[1] === mv[1]); if (!m) return false;
            const a = cur.b.split(''); let p = a[m[0]]; a[m[0]] = '.'; if (m[2] >= 0) a[m[2]] = '.';
            const rr = m[1] >> 3; let promoted = false;
            if (!king(p) && ((ME === 'arda' && rr === 0) || (ME === 'yagmur' && rr === 7))) { p = p.toUpperCase(); promoted = true; }
            a[m[1]] = p; cur.b = a.join(''); cur.last = m[1];
            if (m[2] >= 0 && !promoted && moves(cur.b, ME, m[1]).length) { cur.chain = m[1]; return; }
            cur.chain = -1; cur.turn = opp(ME);
            if (!moves(cur.b, cur.turn, -1).length) cur.winner = ME;
          }).then(ok => { sel = ok && d && d.chain >= 0 ? d.chain : -1; });
        };
      }
    });
  }
  LILY.register('g-dama', { open, _t:{ init, moves } });
})();


// ---- g-dokuz.js ----
;// Dokuz Taş (Nine Men's Morris): taş koy → oynat → 3 taş kalınca uç. Değirmen (3'lü) kuran rakipten taş alır.
(() => {
  // 24 nokta: 3 iç içe kare. Koordinatlar 7×7 ızgarada.
  const P = [[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]];
  const ADJ = [[1,9],[0,2,4],[1,14],[4,10],[1,3,5,7],[4,13],[7,11],[4,6,8],[7,12],[0,10,21],[3,9,11,18],[6,10,15],[8,13,17],[5,12,14,20],[2,13,23],[11,16],[15,17,19],[12,16],[10,19],[16,18,20,22],[13,19],[9,22],[19,21,23],[14,22]];
  const MILLS = [[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]];
  const ch = u => u === 'arda' ? 'a' : 'y', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => ({ v:1, b:'.'.repeat(24), turn:first, hand:{ arda:9, yagmur:9 }, take:false, last:-1 });
  const inMill = (b, i) => MILLS.some(m => m.includes(i) && m.every(k => b[k] === b[i]));
  const cnt = (b, u) => [...b].filter(x => x === ch(u)).length;
  const canMove = (d, u) => { if ((d.hand || {})[u] > 0) return true; if (cnt(d.b, u) <= 3) return d.b.includes('.'); for (let i = 0; i < 24; i++) if (d.b[i] === ch(u) && ADJ[i].some(j => d.b[j] === '.')) return true; return false; };
  let sel = -1;
  function open(){
    sel = -1;
    tbGame({ id:'dokuz', title:'⭕ Dokuz Taş', init,
      chip:u => `<span class="stone ${u === 'arda' ? 'w' : 'b'}" style="width:22px;height:22px;display:inline-block;position:relative"></span>`,
      rules:'Önce dokuzar taşınızı sırayla boş noktalara koyarsınız. Sonra taşları çizgi boyunca komşu boş noktaya kaydırırsınız; 3 taşı kalan her yere uçabilir. Bir çizgide 3 taşını dizen (değirmen) rakibinin bir taşını alır (mümkünse değirmende olmayanı). Rakibini 2 taşa düşüren ya da hamlesiz bırakan kazanır.',
      status:d => { if (d.winner) return null; const h = d.hand || {}; const ph = d.take ? (d.turn === ME ? 'Değirmen! Rakipten bir taş al' : `${nameOf(d.turn)} taş alıyor`) : (d.turn === ME ? ((h[ME] || 0) > 0 ? `Taş koy (${h[ME]} kaldı)` : cnt(d.b, ME) <= 3 ? 'Uçabilirsin: taş seç' : 'Taş seç ve kaydır') : `Sıra ${nameOf(d.turn)}'da`); return { t:ph, c:d.turn === ME ? 'mine' : '' }; },
      render(ctx, d){
        const lines = [[0,2],[3,5],[6,8],[9,11],[12,14],[15,17],[18,20],[21,23],[0,21],[3,18],[6,15],[1,7],[16,22],[8,17],[5,20],[2,23]];
        const xy = i => [8 + P[i][0] * 14, 8 + P[i][1] * 14];
        let svg = `<svg viewBox="0 0 100 100" class="nm">${lines.map(([a, b]) => { const [x1, y1] = xy(a), [x2, y2] = xy(b); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('')}`;
        svg += P.map((_, i) => { const [x, y] = xy(i), p = d.b[i]; return `<g data-i="${i}" class="${i === sel ? 'sel' : ''}"><circle class="hit" cx="${x}" cy="${y}" r="6"/>${p === '.' ? `<circle cx="${x}" cy="${y}" r="1.8" class="dot"/>` : `<circle cx="${x}" cy="${y}" r="5" class="pc ${p} ${d.last === i ? 'last' : ''}"/>`}</g>`; }).join('') + '</svg>';
        ctx.el.innerHTML = svg + `<p class="mut small center">Elde: ${nameOf('arda')} ${(d.hand || {}).arda || 0} · ${nameOf('yagmur')} ${(d.hand || {}).yagmur || 0}</p>`;
        ctx.el.onclick = e => { const g = e.target.closest('[data-i]'); if (!g) return; const i = +g.dataset.i;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          const me = ch(ME), them = ch(opp(ME));
          if (d.take) { ctx.act(cur => { if (!cur.take || cur.b[i] !== them) return false; const all = [...cur.b].map((x, k) => x === them ? k : -1).filter(k => k >= 0); if (inMill(cur.b, i) && all.some(k => !inMill(cur.b, k))) return false;
              cur.b = cur.b.slice(0, i) + '.' + cur.b.slice(i + 1); cur.take = false; const o = opp(ME); if (cnt(cur.b, o) + ((cur.hand || {})[o] || 0) < 3 || !canMove(cur, o)) cur.winner = ME; else cur.turn = o; }).then(ok => { if (!ok) toast('Değirmendeki taş alınamaz (başka taş varken)'); }); return; }
          if ((d.hand || {})[ME] > 0) { ctx.act(cur => { if (cur.b[i] !== '.') return false; cur.b = cur.b.slice(0, i) + me + cur.b.slice(i + 1); cur.hand[ME]--; cur.last = i; if (inMill(cur.b, i)) cur.take = true; else { const o = opp(ME); if (!canMove(cur, o)) cur.winner = ME; else cur.turn = o; } }); return; }
          if (d.b[i] === me) { sel = i; ctx.redraw(); return; }
          if (sel < 0 || d.b[i] !== '.') return; const fly = cnt(d.b, ME) <= 3;
          if (!fly && !ADJ[sel].includes(i)) { toast('Yalnızca komşu noktaya'); return; }
          const from = sel; sel = -1;
          ctx.act(cur => { if (cur.b[from] !== me || cur.b[i] !== '.') return false; const a = cur.b.split(''); a[from] = '.'; a[i] = me; cur.b = a.join(''); cur.last = i; if (inMill(cur.b, i)) cur.take = true; else { const o = opp(ME); if (!canMove(cur, o)) cur.winner = ME; else cur.turn = o; } });
        };
      }
    });
  }
  LILY.register('g-dokuz', { open, _t:{ inMill, MILLS } });
})();


// ---- g-domino.js ----
;// Domino (çekmeli): 7'şer taş. Zincirin iki ucundan birine uyan taşı koy; yoksa yığından çek. Elini bitiren (ya da kilitlenince az puanlı) kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const set = () => { const t = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) t.push(a + '' + b); return CARD.shuffle(t); };
  const sum = h => (h || []).reduce((s, t) => s + +t[0] + +t[1], 0);
  const init = first => { const s = set(); return { v:1, turn:first, hands:{ arda:s.slice(0, 7), yagmur:s.slice(7, 14) }, pile:s.slice(14), chain:[], L:-1, R:-1, pass:0, log:'' }; };
  const fits = (t, d) => !d.chain || !d.chain.length || +t[0] === d.L || +t[1] === d.L || +t[0] === d.R || +t[1] === d.R;
  const pip = n => { const P = { 0:[], 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8] }[n]; return `<i class="dh">${Array.from({ length:9 }, (_, k) => `<b class="${P.includes(k) ? 'on' : ''}"></b>`).join('')}</i>`; };
  const tile = (t, o = '') => `<span class="dmn ${o}">${pip(+t[0])}${pip(+t[1])}</span>`;
  function open(){
    tbGame({ id:'domino', title:'🁫 Domino', init,
      rules:'Sıran gelince elindeki bir taşı zincirin sol ya da sağ ucuna, uyan sayıyla koy. Koyacak taşın yoksa yığından çek; yığın bitmişse pas geç. Elini ilk bitiren kazanır. İkiniz de koyamazsanız elindeki noktaları az olan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`Yığın: ${(d.pile || []).length} · ${nameOf(opp(ME))}: ${((d.hands || {})[opp(ME)] || []).length} taş · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const my = d.turn === ME && !d.winner && !d.draw, h = (d.hands || {})[ME] || [], any = h.some(t => fits(t, d));
        ctx.el.innerHTML = `<div class="dchain">${(d.chain || []).map(t => tile(t)).join('') || '<span class="mut small">İlk taşı koy</span>'}</div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}
          <div class="dhand">${h.map((t, i) => `<button data-i="${i}" ${!my || !fits(t, d) ? 'class="dim"' : ''}>${tile(t, 'v')}</button>`).join('')}</div>
          ${my && !any ? `<button class="btn sec full" id="dmD" style="margin-top:8px">${(d.pile || []).length ? 'Yığından çek' : 'Pas geç'}</button>` : ''}`;
        const place = (i, side) => ctx.act(cur => { const t = cur.hands[ME][i]; if (!t) return false; let a = +t[0], b = +t[1]; cur.chain = cur.chain || [];
          if (!cur.chain.length) { cur.chain = [t]; cur.L = a; cur.R = b; }
          else if (side === 'L' && (a === cur.L || b === cur.L)) { if (b !== cur.L) [a, b] = [b, a]; cur.chain = [a + '' + b].concat(cur.chain); cur.L = a; }
          else if (side === 'R' && (a === cur.R || b === cur.R)) { if (a !== cur.R) [a, b] = [b, a]; cur.chain = cur.chain.concat(a + '' + b); cur.R = b; }
          else return false;
          cur.hands[ME] = cur.hands[ME].filter((_, k) => k !== i); cur.pass = 0; cur.log = '';
          if (!cur.hands[ME].length) { cur.winner = ME; return; } cur.turn = opp(ME); });
        ctx.el.onclick = e => {
          const b = e.target.closest('[data-i]');
          if (b && my) { const i = +b.dataset.i, t = h[i]; if (!fits(t, d)) { toast('Bu taş uymuyor'); return; }
            if (!(d.chain || []).length) { place(i, 'R'); return; }
            const L = +t[0] === d.L || +t[1] === d.L, Rr = +t[0] === d.R || +t[1] === d.R;
            if (L && Rr && d.L !== d.R) openSheet('<h3>Nereye?</h3><div class="opts"><button data-s="L">⬅️ Sol uç</button><button data-s="R">Sağ uç ➡️</button></div>', s => { s.onclick = e2 => { const x = e2.target.closest('[data-s]'); if (x) { closeSheet(); place(i, x.dataset.s); } }; });
            else place(i, L ? 'L' : 'R'); return; }
          if (e.target.closest('#dmD') && my) ctx.act(cur => { if ((cur.hands[ME] || []).some(t => fits(t, cur))) return false;
            if ((cur.pile || []).length) { cur.hands[ME] = cur.hands[ME].concat(cur.pile[0]); cur.pile = cur.pile.slice(1); cur.log = `${nameOf(ME)} yığından çekti`; return; }
            cur.pass = (cur.pass || 0) + 1; cur.log = `${nameOf(ME)} pas geçti`;
            if (cur.pass >= 2) { const a = sum(cur.hands.arda), y = sum(cur.hands.yagmur); if (a === y) cur.draw = true; else cur.winner = a < y ? 'arda' : 'yagmur'; cur.log = `Kilitlendi: ${a} – ${y} nokta`; return; }
            cur.turn = opp(ME); });
        };
      }
    });
  }
  LILY.register('g-domino', { open });
})();


// ---- g-emojifilm.js ----
;// Emojiyle Film: emojilerden filmi bul (ikili yarış) + kendi emoji bulmacanı yazıp gönderebilirsin.
(() => { LILY.register('g-emojifilm', { async open(){
  const L = registerContent('emojifilm', { t:'Emojiyle Film', d:'emojiler | film adı | (kabul edilen başka yazım)', quiz:true, arr:[
    ['🚢🧊💔', 'Titanik', 'titanic'], ['🦁👑', 'Aslan Kral', 'the lion king'], ['🧙‍♂️⚡👓', 'Harry Potter', 'harry potter'], ['💍🌋🧝', 'Yüzüklerin Efendisi', 'lord of the rings'], ['🐠🔍', 'Kayıp Balık Nemo', 'nemo'],
    ['🎈🏠👴', 'Yukarı Bak', 'up'], ['❄️👸⛄', 'Karlar Ülkesi', 'frozen'], ['🐀👨‍🍳', 'Ratatuy', 'ratatouille'], ['🚀👨‍🚀🥔', 'Marslı', 'the martian'], ['🦖🏝️', 'Jurassic Park', 'jurassic park'],
    ['🤖❤️🌱', 'Wall-E', 'walle'], ['🧸🤠🚀', 'Oyuncak Hikâyesi', 'toy story'], ['🕷️🧑', 'Örümcek Adam', 'spiderman'], ['🦇🃏', 'Kara Şövalye', 'batman'], ['🏫😈📚', 'Hababam Sınıfı', 'hababam'],
    ['🐒👨‍👩‍👧', 'Orman Kitabı', 'jungle book'], ['👻🔫', 'Hayalet Avcıları', 'ghostbusters'], ['🍫🏭', 'Charlie\'nin Çikolata Fabrikası', 'çikolata fabrikası']] });
  const Y = await loadMod('g-yaris');
  Y.race({ id:'emojifilm', title:'🎬 Emojiyle Film', rounds:8, intro:'Emojilerden filmin adını ilk yazan kazanır.', rules:'Emojiler bir filmi anlatıyor. Adını ilk doğru yazan puanı alır (büyük/küçük harf önemli değil). Yanlış tahmin o soruda seni kilitler. Listeye Ayarlar → İçerikleri düzenle\'den kendi bulmacalarınızı ekleyebilirsiniz.',
    gen:() => { const q = L[Math.floor(Math.random() * L.length)]; return { q:q[0], html:`<span style="font-size:48px">${esc(q[0])}</span>`, ans:q.slice(1), show:q[1] }; },
    check:(q, v) => q.ans.some(a => Y.trN(a) === Y.trN(v)) });
} }); })();


// ---- g-gizem.js ----
;// Gizem Dosyaları: birlikte dedektiflik. Her vakada ipuçları sırayla açılır; ikiniz de şüpheli tahmini yaparsınız; sonunda ortak suçlama. Doğru bilirseniz vaka çözülür.
(() => {
  const CASES = [
    { id:'kolye', t:'Kayıp İnci Kolye', e:'📿', intro:'Konak sahibesi Leyla Hanım\'ın inci kolyesi doğum günü yemeğinden sonra kayboldu. Kapılar kilitliydi; içeride 4 kişi vardı.',
      sus:[['Aşçı Remzi', '👨‍🍳'], ['Yeğen Selin', '👩'], ['Bahçıvan Kemal', '🧑‍🌾'], ['Komşu Nermin', '👵']],
      clues:['Kolye, yemekten sonra salondaki şifonyerin üstünde bırakılmıştı.', 'Bahçıvan Kemal yemek boyunca serada çalıştığını söylüyor; serada çamurlu ayak izleri var ama salonda yok.', 'Komşu Nermin\'in gözlükleri kırıktı, akşam boyunca okuyamadığını söyledi.', 'Selin\'in çantasında bir kuyumcu kartviziti bulundu.', 'Aşçı Remzi tatlıyı salona tam 21.40\'ta getirdi; kolye 21.45\'te yoktu ve salona o arada sadece tatlı tabağını almaya biri girdi.', 'Tatlı tabaklarını Selin topladı.'],
      ans:1, sol:'Tabakları toplamak bahanesiyle salona giren Selin kolyeyi aldı; kuyumcu kartviziti de bozdurmayı planladığını gösteriyor.' },
    { id:'tren', t:'Gece Treni', e:'🚂', intro:'İstanbul–Ankara gece treninde bir yolcunun dizüstü bilgisayarı kompartımandan çalındı. Tren hiç durmadı.',
      sus:[['Kondüktör Ali', '🧑‍✈️'], ['Öğrenci Deniz', '🧑‍🎓'], ['İş insanı Murat', '🧑‍💼'], ['Gezgin Ece', '🎒']],
      clues:['Bilgisayar gece 02.00 ile 03.00 arasında kayboldu.', 'Kondüktör 02.00–03.00 arası yemekli vagonda kamera kaydında görünüyor.', 'Deniz, kulaklıkla uyuduğunu söylüyor; kulaklığının şarjı 01.00\'de bitmişti.', 'Murat\'ın çantası sabah normalden çok daha ağırdı.', 'Ece sabah 02.30\'da koridorda yürürken görüldü, elinde sadece su şişesi vardı.', 'Murat\'ın aynı model bir bilgisayarı olduğunu söyledi ama şarj aleti yoktu.'],
      ans:2, sol:'Murat bilgisayarı çantasına koydu; "benimkisi aynı model" diyerek gizlemeye çalıştı ama şarj aleti yoktu.' },
    { id:'pasta', t:'Pastayı Kim Yedi?', e:'🎂', intro:'Yarışmaya girecek pastanın yarısı yenmiş halde bulundu! Pastanede 4 kişi vardı.',
      sus:[['Usta Hüsnü', '👨‍🍳'], ['Çırak Can', '🧒'], ['Kasiyer Zeynep', '👩‍💼'], ['Kurye Barış', '🛵']],
      clues:['Pastanın üstünde çikolata parçacıkları ve küçük bir parmak izi var.', 'Usta Hüsnü şekere alerjisi olduğu için hiç tatlı yemez.', 'Zeynep bütün gün kasadan ayrılmadı, kamerada görünüyor.', 'Barış sadece 5 dakika içeride kaldı ve eldiven takıyordu.', 'Can\'ın önlüğünde çikolata lekesi var.', 'Can "ben sadece tadına baktım" dedi.'],
      ans:1, sol:'Önlüğünde çikolata lekesi olan ve eldivensiz çalışan çırak Can "tadına bakarken" pastanın yarısını yedi.' },
    { id:'tablo', t:'Kaybolan Tablo', e:'🖼️', intro:'Küçük bir galeriden gece değerli bir tablo kayboldu. Alarm çalmadı.',
      sus:[['Bekçi Rıza', '💂'], ['Ressam Melis', '👩‍🎨'], ['Müdür Okan', '👔'], ['Temizlikçi Sema', '🧹']],
      clues:['Alarm sadece şifreyle kapatılabiliyor.', 'Şifreyi müdür ve bekçi biliyor.', 'Bekçi Rıza gece 01.00\'de nöbet defterine imza atmış; o saatte alarm hâlâ açıktı.', 'Alarm 01.20\'de kapatılıp 01.35\'te yeniden açılmış.', 'Müdür Okan o gece "evdeydim" diyor ama arabası 01.10\'da galerinin otoparkına giriş yapmış.', 'Galerinin sigortası geçen ay iki katına çıkarılmış.'],
      ans:2, sol:'Şifreyi bilen müdür Okan, sigortayı artırdıktan sonra alarmı kapatıp tabloyu kendisi aldı.' },
    { id:'kahve', t:'Zehirli Kahve Değil, Tuzlu Kahve', e:'☕', intro:'Ofiste patronun kahvesine şeker yerine tuz konmuş! Patron fena halde sinirli. Mutfağa sabah 4 kişi girdi.',
      sus:[['Stajyer Efe', '🧑‍💻'], ['Muhasebeci Gül', '👩‍💼'], ['Güvenlik Ahmet', '💂'], ['Tasarımcı Defne', '👩‍🎨']],
      clues:['Kahve 09.00\'da hazırlandı ve tepsiyle patrona 09.10\'da götürüldü.', 'Güvenlik Ahmet 08.30–09.30 arası giriş kapısında kamera kaydında.', 'Gül 09.05\'te mutfaktaydı ama şekerliği hiç açmadığını söylüyor; kendisi kahvesini sade içer.', 'Şekerlik ile tuzluk aynı model; tuzluğun kapağında renkli kalem izi var.', 'Defne o sabah masasında renkli kalemlerle çalışıyordu ve elleri boyalıydı.', 'Efe, patrona kahveyi götüren kişiydi ama tepsiyi Defne hazırlamıştı.'],
      ans:3, sol:'Tuzluğun kapağındaki renkli kalem izi Defne\'nin boyalı ellerinden. Tepsiyi o hazırladı; Efe sadece götürdü. Bir şaka yapmak istemiş!' },
    { id:'kedi', t:'Kayıp Kedi Pamuk', e:'🐈', intro:'Apartmanın sevimli kedisi Pamuk bir sabah ortadan kayboldu. Akşam bir dairede miyavladığı duyuldu.',
      sus:[['3 numaradan Tülin', '👩‍🦳'], ['5 numaradan Kaan', '🧔'], ['Kapıcı Hasan', '🧹'], ['7 numaradan Ece', '👧']],
      clues:['Pamuk en son sabah 08.00\'de merdivenlerde görüldü.', 'Kaan kedilere alerjisi olduğunu ve hep hapşırdığını söylüyor.', 'Kapıcı Hasan bütün gün bahçede çalıştı, Pamuk bahçeye hiç çıkmadı.', 'Tülin\'in kapısının önünde kedi maması paketi çöpe atılmış.', 'Ece annesine "bir kedimiz olsa" diye yalvarıyormuş; odasından sabah tırmalama sesi gelmiş.', 'Tülin\'in kızı yurtdışında, mama torbası kızının eski kedisinden kalmış ve tarihi geçmiş.'],
      ans:3, sol:'Ece Pamuk\'u odasına saklamış; tırmalama sesi oradan geliyordu. Tülin\'in mama paketi eski ve tarihi geçmişti, ipucu değildi.' },
    { id:'mektup', t:'İmzasız Aşk Mektubu', e:'💌', intro:'Ofiste Selin\'in masasına imzasız bir aşk mektubu bırakılmış. Kimin yazdığını bulun!',
      sus:[['Mert', '👨‍💼'], ['Burak', '🧑‍🔧'], ['Can', '👨‍🏫'], ['Ozan', '👨‍🍳']],
      clues:['Mektup yeşil mürekkeple yazılmış.', 'Mektupta "salı günü öğle yemeğinde gülüşün" deniyor.', 'Salı günü öğle yemeğinde Selin\'le aynı masada Mert, Can ve Ozan vardı.', 'Ofiste yeşil kalemi sadece öğretmen olan Can ve aşçı Ozan kullanıyor.', 'Ozan salı günü mutfakta çalıştığı için masaya oturmadı, sadece servis yaptı.', 'Mektupta "kelimelerin doğru yazımı kadar sen de güzelsin" cümlesi var.'],
      ans:2, sol:'Yeşil kalem kullanan ve salı masada oturan tek kişi Can. Yazım vurgusu da öğretmen olduğunu ele veriyor.' },
    { id:'bisiklet', t:'Çalınan Bisiklet', e:'🚲', intro:'Okul bahçesindeki kırmızı bisiklet teneffüste kayboldu. Bahçede 4 öğrenci vardı.',
      sus:[['Ayşe', '👧'], ['Kerem', '👦'], ['Zeynep', '🧒'], ['Mert', '🧑']],
      clues:['Bisiklet zinciri kesilmeden, şifreli kilidi açılarak alındı.', 'Kilidin şifresi sahibinin doğum tarihiydi: 1204.', 'Kerem ve Zeynep teneffüste basketbol oynuyordu, öğretmen gördü.', 'Ayşe bisikletin sahibiyle aynı gün doğduğunu her yerde anlatıyor.', 'Mert\'in pantolonunda zincir yağı lekesi var ama o sabah kendi bisikletini tamir ettiğini söylüyor; tamirci bunu doğruladı.', 'Ayşe teneffüs bitince geç geldi, nefes nefeseydi.'],
      ans:0, sol:'Doğum günleri aynı olan Ayşe şifreyi (1204) biliyordu; zincir kesilmemişti. Teneffüs sonu nefes nefese gelmesi de bisikletle gittiğini gösteriyor.' },
    { id:'yildonumu', t:'Yıl Dönümü Sürprizi', e:'🎈', intro:'Bir çiftin yıl dönümü sürprizi önceden duyuldu ve sürpriz bozuldu! Sürprizi 4 arkadaş biliyordu.',
      sus:[['Deniz', '🧑‍🦱'], ['Elif', '👩'], ['Arda (arkadaş)', '🧑'], ['Naz', '👩‍🦰']],
      clues:['Sürpriz cumartesi akşamı yapılacaktı ve sadece bir mesaj grubunda konuşuldu.', 'Bozulduğu gün, çift bir sesli mesaj dinlemişti.', 'Deniz sesli mesaj göndermez, hep yazar.', 'Elif o gün telefonunu kaybetmişti, akşama kadar bulamadı.', 'Naz\'ın sesli mesajı yanlışlıkla çiftin olduğu gruba gitti; içinde "cumartesi balonlar hazır" diyordu.', 'Arda arkadaş grubunu sessize almıştı ve mesajları görmemişti.'],
      ans:3, sol:'Naz sesli mesajı yanlış gruba gönderdi. Kötü niyet yok — sadece büyük bir kaza! 🎈' },
    { id:'kar', t:'Kardan Adamın Havucu', e:'⛄', intro:'Bahçedeki kardan adamın havuç burnu sabah kaybolmuş! Ama karda bazı izler var.',
      sus:[['Komşu çocuğu Ali', '🧒'], ['Tavşan', '🐇'], ['Kar küreyen Ömer amca', '👴'], ['Kuzen Elif', '👧']],
      clues:['Gece kar yağmadı; izler bozulmadan duruyor.', 'Kardan adamın etrafında küçük, ikili ikili zıplayan izler var.', 'Ali\'nin botlarının izi bahçe kapısına kadar gelip geri dönüyor.', 'Ömer amca sadece kaldırımı kürüyor, bahçeye girmiyor.', 'Elif bütün gece uyuyordu ve kardan adamı yapan oydu.', 'Çitin altında küçük bir delik ve yanında havuç kırıntıları var.'],
      ans:1, sol:'İkili ikili zıplayan izler ve çitin altındaki havuç kırıntıları: suçlu aç bir tavşan! 🐇🥕' }];
  function open(){
    openPage('🕵️ Gizem Dosyaları', (body, onClean) => {
      const ref = R('gizem'); let d = {}, cur = null;
      const draw = () => {
        if (!cur) { body.innerHTML = `<p class="mut small">Birlikte çözün: ipuçlarını sırayla açın, sohbette tartışın, ikiniz de tahminini yapsın.</p>${CASES.map(c => { const s = d[c.id] || {};
            return `<button class="cs-it" data-case="${c.id}" style="width:100%"><span>${c.e} <b>${esc(c.t)}</b></span><small class="mut">${s.done ? (s.win ? '✅ Çözüldü' : '❌ Kaçtı') : s.n ? `${s.n}/${c.clues.length} ipucu` : 'Yeni'}</small></button>`; }).join('')}`; return; }
        const c = CASES.find(x => x.id === cur), s = d[cur] || {}, n = s.n || 0, v = s.v || {};
        body.innerHTML = `<div class="card"><b>${c.e} ${esc(c.t)}</b><p>${esc(c.intro)}</p></div>
          <div class="gz-sus">${c.sus.map(([nm, e], i) => `<button data-v="${i}" class="${v[ME] === i ? 'on' : ''}" ${s.done ? 'disabled' : ''}><span>${e}</span><b>${esc(nm)}</b><small>${['arda', 'yagmur'].filter(u => v[u] === i).map(u => u === ME ? 'Sen' : esc(nameOf(u))).join(' + ')}</small></button>`).join('')}</div>
          ${c.clues.slice(0, n).map((x, i) => `<div class="card gz-cl"><small class="mut">İpucu ${i + 1}</small><p>${esc(x)}</p></div>`).join('')}
          ${s.done ? `<div class="card center"><h3>${s.win ? '🎉 Vaka çözüldü!' : '😶 Suçlu kaçtı…'}</h3><p>Suçlu: <b>${esc(c.sus[c.ans][0])}</b></p><p class="small">${esc(c.sol)}</p><button class="btn sec" data-reset="1">Baştan oyna</button></div>`
            : `${n < c.clues.length ? `<button class="btn sec full" id="gzN">🔎 Sonraki ipucu (${n}/${c.clues.length})</button>` : ''}
               ${v.arda !== undefined && v.yagmur !== undefined ? (v.arda === v.yagmur ? `<button class="btn pink full" id="gzA">⚖️ ${esc(c.sus[v.arda][0])}'i suçla</button>` : '<p class="mut small center">Suçlamak için aynı şüphelide anlaşmalısınız</p>') : '<p class="mut small center">Bir şüpheli seç; ikiniz de seçince suçlayabilirsiniz</p>'}`}
          <button class="btn sec full" id="gzBack" style="margin-top:8px">← Vakalar</button>`;
      };
      body.onclick = e => { const t = e.target;
        const cs = t.closest('[data-case]'); if (cs) { cur = cs.dataset.case; draw(); return; }
        if (t.id === 'gzBack') { cur = null; draw(); return; }
        const c = CASES.find(x => x.id === cur); if (!c) return;
        const v = t.closest('[data-v]'); if (v) { ref.child(`${cur}/v/${ME}`).set(+v.dataset.v); return; }
        if (t.id === 'gzN') { ref.child(cur + '/n').transaction(x => Math.min(c.clues.length, (x || 0) + 1)); return; }
        if (t.id === 'gzA') { const s = d[cur]; const win = s.v.arda === c.ans; ref.child(cur).update({ done:true, win }); if (win) { confetti(['🕵️', '🎉', '⭐'], 30); addWin('gizem', 'arda'); addWin('gizem', 'yagmur'); }
          pushTo(PARTNER, { title:'🕵️ ' + c.t, body:win ? 'Vakayı birlikte çözdünüz! 🎉' : 'Suçlu kaçtı… 😶', tag:'game', url:'./' }); return; }
        if (t.closest('[data-reset]')) { ref.child(cur).remove(); return; }
      };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('g-gizem', { open });
})();


// ---- g-go.js ----
;// Go 9×9: yakala, intihar yasak, basit ko kuralı; iki pas = oyun biter, alan sayımı (+6,5 komi ikinci oyuncuya)
(() => {
  const N = 9, ch = u => u === 'arda' ? 'a' : 'y', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => ({ v:1, b:'.'.repeat(N * N), turn:first, first, prev:'', passes:0, cap:{ arda:0, yagmur:0 }, last:-1 });
  const nb = i => { const r = Math.floor(i / N), c = i % N, o = []; if (r) o.push(i - N); if (r < N - 1) o.push(i + N); if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
  const group = (b, i) => { const p = b[i], g = new Set([i]), st = [i]; let lib = 0; const ls = new Set();
    while (st.length) { const k = st.pop(); for (const j of nb(k)) { if (b[j] === '.') ls.add(j); else if (b[j] === p && !g.has(j)) { g.add(j); st.push(j); } } } return { g, lib:ls.size }; };
  const play = (b, i, u) => { if (b[i] !== '.') return null; const a = b.split(''), me = ch(u), them = me === 'a' ? 'y' : 'a'; a[i] = me; let caps = 0;
    for (const j of nb(i)) if (a[j] === them) { const { g, lib } = group(a.join(''), j); if (!lib) { g.forEach(k => a[k] = '.'); caps += g.size; } }
    const s = a.join(''); if (!group(s, i).lib) return null; return { b:s, caps }; };
  const score = (b, first) => { const sc = { a:0, y:0 }, seen = new Set();
    for (let i = 0; i < N * N; i++) { if (b[i] !== '.') { sc[b[i]]++; continue; } if (seen.has(i)) continue;
      const reg = [i], st = [i], border = new Set(); seen.add(i); while (st.length) { const k = st.pop(); for (const j of nb(k)) { if (b[j] === '.') { if (!seen.has(j)) { seen.add(j); reg.push(j); st.push(j); } } else border.add(b[j]); } }
      if (border.size === 1) sc[[...border][0]] += reg.length; }
    const komi = 6.5; if (first === 'arda') sc.y += komi; else sc.a += komi; return sc; };
  function open(){
    tbGame({ id:'go', title:'◯ Go 9×9', init,
      chip:u => `<span class="stone ${u === 'arda' ? 'w' : 'b'}" style="width:22px;height:22px;display:inline-block;position:relative"></span>`,
      rules:'Kesişim noktalarına sırayla taş koyun. Etrafı tamamen sarılan (nefesi kalmayan) taşlar alınır. Kendi taşını nefessiz bırakan hamle ve aynı konumu hemen tekrarlayan hamle (ko) yasak. İkiniz art arda pas geçince oyun biter: taşlarınız + çevirdiğiniz boş alan sayılır; ikinci başlayan 6,5 puan komi alır.',
      status:d => { if (d.winner || d.draw) return { t:`🏆 ${nameOf(d.winner)} kazandı · ${d.final || ''}`, c:'end' }; return { t:`${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"} · esir: ${(d.cap || {}).arda || 0}–${(d.cap || {}).yagmur || 0}${d.passes ? ' · pas geçildi' : ''}`, c:d.turn === ME ? 'mine' : '' }; },
      render(ctx, d){
        ctx.el.innerHTML = `<div class="tb-grid go-grid" style="grid-template-columns:repeat(${N},minmax(0,1fr));grid-template-rows:repeat(${N},minmax(0,1fr));gap:0;background:#e2b873">${[...d.b].map((x, i) => `<button data-i="${i}" class="gx">${x !== '.' ? `<span class="stone ${x === 'a' ? 'w' : 'b'} ${d.last === i ? 'last' : ''}"></span>` : ''}</button>`).join('')}</div>`;
        ctx.ex.innerHTML = !d.winner ? '<button class="btn ghost full" id="goPass">Pas geç</button>' : '';
        const pass = $('#goPass', ctx.ex); if (pass) pass.onclick = () => { if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { cur.passes = (cur.passes || 0) + 1; cur.last = -1; if (cur.passes >= 2) { const sc = score(cur.b, cur.first || 'arda'); cur.final = `${sc.a} – ${sc.y}`; cur.winner = sc.a > sc.y ? 'arda' : 'yagmur'; } else cur.turn = opp(ME); }); };
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; const i = +bt.dataset.i;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { const r = play(cur.b, i, ME); if (!r || r.b === cur.prev) return false; cur.prev = cur.b; cur.b = r.b; cur.last = i; cur.passes = 0; cur.cap = cur.cap || {}; cur.cap[ME] = (cur.cap[ME] || 0) + r.caps; cur.turn = opp(ME); })
            .then(ok => { if (!ok && d.b[i] === '.') toast('Bu hamle yasak (nefessiz ya da ko)'); }); };
      }
    });
  }
  LILY.register('g-go', { open, _t:{ play, score, init } });
})();


// ---- g-gomoku.js ----
;// 5'li Taş (Gomoku) 13×13: yatay, dikey ya da çapraz beşini yan yana dizen kazanır
(() => {
  const N = 13, ch = u => u === 'arda' ? 'a' : 'y', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => ({ v:1, b:'.'.repeat(N * N), turn:first, last:-1, line:'' });
  const win = (b, i) => { const p = b[i], r = Math.floor(i / N), c = i % N;
    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) { const cells = [i];
      for (const s of [1, -1]) { let rr = r + dr * s, cc = c + dc * s; while (rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr * N + cc] === p) { cells.push(rr * N + cc); rr += dr * s; cc += dc * s; } }
      if (cells.length >= 5) return cells; } return null; };
  function open(){
    tbGame({ id:'gomoku', title:"✖️ 5'li Taş", init,
      chip:u => `<span class="stone ${u === 'arda' ? 'w' : 'b'}" style="width:22px;height:22px;display:inline-block;position:relative"></span>`,
      rules:'Sırayla boş bir noktaya taş koyun. Yatay, dikey ya da çapraz beş taşını yan yana ilk dizen kazanır.',
      render(ctx, d){
        const line = new Set(String(d.line || '').split(',').filter(Boolean).map(Number));
        ctx.el.innerHTML = `<div class="tb-grid go-grid" style="grid-template-columns:repeat(${N},minmax(0,1fr));grid-template-rows:repeat(${N},minmax(0,1fr));gap:0;background:#e2b873">${[...d.b].map((x, i) => `<button data-i="${i}" class="gx ${line.has(i) ? 'hl' : ''}">${x !== '.' ? `<span class="stone ${x === 'a' ? 'w' : 'b'} ${d.last === i ? 'last' : ''}"></span>` : ''}</button>`).join('')}</div>`;
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; const i = +bt.dataset.i;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { if (cur.b[i] !== '.') return false; cur.b = cur.b.slice(0, i) + ch(ME) + cur.b.slice(i + 1); cur.last = i;
            const w = win(cur.b, i); if (w) { cur.winner = ME; cur.line = w.join(','); } else if (!cur.b.includes('.')) cur.draw = true; else cur.turn = opp(ME); }); };
      }
    });
  }
  LILY.register('g-gomoku', { open, _t:{ win, init } });
})();


// ---- g-gunluk.js ----
;// Günlük Bulmacalar: her gün ikinize aynı bulmaca; çözme sürelerinizi karşılaştırın. Mevcut Kelimece ve Sudoku aynen yerinde.
(() => {
  const hash = s => { let h = 1779033703; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; };
  const rng = seed => { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtMs = ms => { const s = Math.round(ms / 1000); return s < 60 ? s + ' sn' : Math.floor(s / 60) + ' dk ' + (s % 60) + ' sn'; };
  const PUZ = [['baglanti', '🧩', 'Bağlantılar', '16 kelime, 4 grup'], ['kelime6', '🟩', 'Kelimece 6', '6 harfli kelime'], ['merdiven', '🪜', 'Kelime Merdiveni', 'Harf harf değiştir'], ['nonogram', '⬛', 'Nonogram', 'Sayılara göre boya'],
    ['toplam', '➕', 'Toplam Kutusu', 'Satır/sütun toplamları'], ['sifre', '🔐', 'Şifreli Atasözü', 'Harfleri çöz'], ['zincir', '🔢', 'Sayı Zinciri', '1\'den sona yol'], ['izgara', '🔤', 'Harf Izgarası', 'Saklı 4 kelime'],
    ['isik', '💡', 'Işıkları Söndür', 'Mantık bulmacası'], ['bilmece', '❓', 'Günün Bilmecesi', 'Tahmin et']];
  function hub(){
    openPage('📅 Günlük Bulmacalar', (body, onClean) => {
      const day = ymd(new Date(now())), ref = R('dailyp'); let d = {};
      const draw = () => { body.innerHTML = `<p class="mut small" style="margin:0 2px 10px">${esc(fmtDate(new Date(now())))} · her gün ikinize aynı bulmacalar, süreleriniz yarışır.</p><div class="games-grid">${PUZ.map(([k, e, t, s2]) => { const r = ((d[k] || {})[day]) || {}, m = r[ME], h = r[PARTNER];
          return `<button class="game-tile" data-p="${k}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${m ? '✅ ' + fmtMs(m.ms) : esc(s2)}${h ? ` · ${esc(nameOf(PARTNER))}: ${h.ok === false ? '✗' : fmtMs(h.ms)}` : ''}</small></button>`; }).join('')}</div>`; };
      body.onclick = e => { const x = e.target.closest('[data-p]'); if (x) play(x.dataset.p); };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  async function play(k){
    const day = ymd(new Date(now())), r = rng(hash(day + ':' + k)), D = await loadMod('d-bulmaca'), K = await loadMod('d-kelime');
    const meta = PUZ.find(p => p[0] === k), res = R(`dailyp/${k}/${day}/${ME}`);
    const prev = (await res.once('value')).val();
    openPage(meta[1] + ' ' + meta[2], (body, onClean) => {
      const t0 = Date.now(); let done = !!prev, tmr = null;
      body.innerHTML = `<div class="status-pill" id="dpP"></div><div id="dpB" class="tb-board"></div><div id="dpX"></div>`;
      const pill = $('#dpP', body), B = $('#dpB', body), X = $('#dpX', body);
      const tick = () => { if (!done) pill.textContent = '⏱️ ' + fmtMs(Date.now() - t0); }; tmr = setInterval(tick, 1000); tick(); onClean(() => clearInterval(tmr));
      if (prev) pill.textContent = prev.ok === false ? 'Bugün denedin — yarın yeni bulmaca' : `✅ Bugün ${fmtMs(prev.ms)}'de çözdün`;
      const win = (ok = true) => { if (done) return; done = true; clearInterval(tmr); const ms = Date.now() - t0; res.set({ ms, ok, ts:TS }); pill.textContent = ok ? `✅ Çözdün: ${fmtMs(ms)}` : 'Olmadı — yarın yeni bulmaca'; if (ok) { confetti(['🧩', '✨', '💖'], 18); pushTo(PARTNER, { title:'📅 Günlük bulmaca', body:`${nameOf(ME)} "${meta[2]}" bulmacasını ${fmtMs(ms)}'de çözdü`, tag:'game', url:'./' }); } };
      ({
        baglanti(){ const G = shuf(D.groups, r).slice(0, 4), words = shuf(G.flatMap((g, i) => g.slice(1, 5).map(w => [w, i])), r); let sel = [], found = [], miss = 0;
          const draw = () => { B.innerHTML = found.map(i => `<div class="bg-done c${found.indexOf(i)}"><b>${esc(G[i][0])}</b><span>${G[i].slice(1, 5).map(esc).join(', ')}</span></div>`).join('') + `<div class="bg-grid">${words.filter(([, i]) => !found.includes(i)).map(([w]) => `<button data-w="${esc(w)}" class="${sel.includes(w) ? 'on' : ''}">${esc(w.toLocaleUpperCase('tr'))}</button>`).join('')}</div>`;
            X.innerHTML = done ? '' : `<p class="mut small center">Hata hakkı: ${'●'.repeat(4 - miss)}${'○'.repeat(miss)}</p><button class="btn pink full" id="bgOk" ${sel.length === 4 ? '' : 'disabled'}>Gönder</button>`; };
          B.onclick = e => { const b = e.target.closest('[data-w]'); if (!b || done) return; const w = b.dataset.w; sel = sel.includes(w) ? sel.filter(x => x !== w) : sel.length < 4 ? sel.concat(w) : sel; draw(); };
          X.onclick = e => { if (!e.target.closest('#bgOk')) return; const gi = sel.map(w => words.find(x => x[0] === w)[1]); if (gi.every(x => x === gi[0])) { found.push(gi[0]); sel = []; if (found.length === 4) win(); } else { const cnt = Math.max(...[0, 1, 2, 3].map(i => gi.filter(x => x === i).length)); toast(cnt === 3 ? 'Bir kelime eksik/fazla!' : 'Olmadı'); miss++; sel = []; if (miss >= 4) { found = [0, 1, 2, 3].filter(i => !found.includes(i)).concat(found); win(false); } } draw(); };
          draw(); },
        kelime6(){ const ans = shuf(D.W6, r)[0], rows = []; const AL = 'ertyuıopğüasdfghjklşizcvbnmöç';
          const col = g => { const a = [...ans], res2 = Array(6).fill('x'), left = {}; a.forEach((c, i) => { if (g[i] === c) res2[i] = 'g'; else left[c] = (left[c] || 0) + 1; }); [...g].forEach((c, i) => { if (res2[i] !== 'g' && left[c]) { res2[i] = 'y'; left[c]--; } }); return res2; };
          let cur = '';
          const draw = () => { B.innerHTML = `<div class="k6">${Array.from({ length:7 }, (_, i) => { const g = rows[i] || (i === rows.length ? cur.padEnd(6) : '      '), c = rows[i] ? col(rows[i]) : []; return `<div class="k6r">${[...g].map((ch, j) => `<span class="${c[j] || ''}">${ch.trim().toLocaleUpperCase('tr')}</span>`).join('')}</div>`; }).join('')}</div>`;
            const st = {}; rows.forEach(g => col(g).forEach((c, j) => { const ch = g[j]; if (c === 'g' || (c === 'y' && st[ch] !== 'g') || (!st[ch])) st[ch] = c === 'x' && st[ch] ? st[ch] : c; }));
            X.innerHTML = done ? `<p class="center">Kelime: <b>${esc(ans.toLocaleUpperCase('tr'))}</b></p>` : `<div class="kb6">${[...AL].map(ch => `<button data-k="${ch}" class="${st[ch] || ''}">${ch.toLocaleUpperCase('tr')}</button>`).join('')}<button data-k="del" class="wide">⌫</button><button data-k="ent" class="wide">Tamam</button></div>`; };
          X.onclick = e => { const b = e.target.closest('[data-k]'); if (!b || done) return; const k2 = b.dataset.k; if (k2 === 'del') cur = cur.slice(0, -1); else if (k2 === 'ent') { if (cur.length < 6) { toast('6 harf'); return; } rows.push(cur); cur = ''; if (rows[rows.length - 1] === ans) win(); else if (rows.length >= 7) win(false); } else if (cur.length < 6) cur += k2; draw(); };
          draw(); },
        merdiven(){ const LAD = [['kar', 'kaz', 'saz', 'saç'], ['göz', 'güz', 'gül', 'gün'], ['bal', 'baş', 'taş', 'kaş'], ['ata', 'ada', 'adı', 'adi'], ['kız', 'kış', 'kaş', 'kar'], ['yol', 'kol', 'kor', 'kar'], ['ses', 'sel', 'bel', 'ben'], ['dal', 'dağ', 'bağ', 'baş'], ['kum', 'kul', 'kol', 'sol'], ['gel', 'gez', 'göz', 'söz'], ['nar', 'kar', 'kan', 'can'], ['taş', 'tat', 'kat', 'kap'], ['saz', 'sar', 'ser', 'sel'], ['yaz', 'yaş', 'baş', 'bal']];
          const lad = LAD[Math.floor(r() * LAD.length)], a = lad[0], z = lad[lad.length - 1], vocab = new Set(LAD.flat().concat(K.all.filter(w => w.length === 3))), chain = [a]; let hints = 0;
          const draw = () => { B.innerHTML = `<p class="center">Her adımda <b>tek harf</b> değiştir: <b>${esc(a.toLocaleUpperCase('tr'))}</b> → <b>${esc(z.toLocaleUpperCase('tr'))}</b> (${lad.length - 1} adımda)</p><div class="lad">${chain.map(w => `<span>${esc(w.toLocaleUpperCase('tr'))}</span>`).join('')}${done ? '' : '<span class="ghost">?</span>'}<span class="end">${esc(z.toLocaleUpperCase('tr'))}</span></div>`;
            X.innerHTML = done ? '' : '<div class="row2"><input id="ldIn" maxlength="3" autocomplete="off" autocapitalize="none" placeholder="Sonraki kelime"><button class="btn pink" id="ldOk">Ekle</button></div><div class="row2" style="margin-top:6px"><button class="btn ghost" id="ldBack">Geri al</button><button class="btn ghost" id="ldHint">💡 İpucu</button></div>'; const i2 = $('#ldIn', X); if (i2) { i2.focus(); i2.onkeydown = e => { if (e.key === 'Enter') $('#ldOk', X).click(); }; } };
          X.onclick = e => { if (e.target.closest('#ldBack')) { if (chain.length > 1) chain.pop(); draw(); return; } if (e.target.closest('#ldHint')) { const nx = lad[chain.length]; if (nx) { hints++; toast('💡 Sıradaki: ' + nx.toLocaleUpperCase('tr'), 3000); } return; } if (!e.target.closest('#ldOk')) return; const w = $('#ldIn', X).value.trim().toLocaleLowerCase('tr'), last = chain[chain.length - 1];
            if (w.length !== 3 || [...w].filter((c, i) => c !== last[i]).length !== 1) { toast('Tek harf değişmeli'); return; } if (!vocab.has(w)) { toast('Bu kelime listede yok — ipucu alabilirsin'); return; } chain.push(w); if (w === z) win(); draw(); };
          draw(); },
        nonogram(){ const N = 6, sol = Array.from({ length:N * N }, () => r() < .55 ? 1 : 0), cl = a => { const o = []; let c = 0; a.forEach(x => { if (x) c++; else if (c) { o.push(c); c = 0; } }); if (c) o.push(c); return o.length ? o : [0]; };
          const rowC = [...Array(N)].map((_, i) => cl(sol.slice(i * N, i * N + N))), colC = [...Array(N)].map((_, j) => cl([...Array(N)].map((_, i) => sol[i * N + j]))), g = Array(N * N).fill(0); let mark = false;
          const ok = () => [...Array(N)].every((_, i) => cl(g.slice(i * N, i * N + N).map(x => x === 1 ? 1 : 0)).join() === rowC[i].join()) && [...Array(N)].every((_, j) => cl([...Array(N)].map((_, i) => g[i * N + j] === 1 ? 1 : 0)).join() === colC[j].join());
          const draw = () => { B.innerHTML = `<div class="ng" style="--n:${N}"><i></i>${colC.map(c => `<b class="cc">${c.join('<br>')}</b>`).join('')}${[...Array(N)].map((_, i) => `<b class="rc">${rowC[i].join(' ')}</b>${[...Array(N)].map((_, j) => `<button data-i="${i * N + j}" class="${g[i * N + j] === 1 ? 'on' : g[i * N + j] === 2 ? 'x' : ''}"></button>`).join('')}`).join('')}</div>`;
            X.innerHTML = done ? '' : `<div class="seg" style="margin-top:10px"><button data-m="0" class="${mark ? '' : 'on'}">⬛ Boya</button><button data-m="1" class="${mark ? 'on' : ''}">✕ İşaretle</button></div>`; };
          B.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || done) return; const i = +b.dataset.i; g[i] = mark ? (g[i] === 2 ? 0 : 2) : (g[i] === 1 ? 0 : 1); if (ok()) win(); draw(); };
          X.onclick = e => { const m = e.target.closest('[data-m]'); if (m) { mark = m.dataset.m === '1'; draw(); } }; draw(); },
        toplam(){ const nums = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9], r), rs = [0, 1, 2].map(i => nums[i * 3] + nums[i * 3 + 1] + nums[i * 3 + 2]), cs = [0, 1, 2].map(j => nums[j] + nums[3 + j] + nums[6 + j]), give = shuf([0, 1, 2, 3, 4, 5, 6, 7, 8], r).slice(0, 2), g = Array(9).fill(0); give.forEach(i => g[i] = nums[i]); let sel = -1;
          const draw = () => { B.innerHTML = `<p class="center small">1–9 rakamlarını birer kez kullan; satır ve sütun toplamlarını tuttur.</p><div class="tp">${[0, 1, 2].map(i => [0, 1, 2].map(j => { const k2 = i * 3 + j; return `<button data-i="${k2}" class="${give.includes(k2) ? 'giv' : ''} ${sel === k2 ? 'on' : ''}">${g[k2] || ''}</button>`; }).join('') + `<b>${rs[i]}</b>`).join('')}${cs.map(c => `<b>${c}</b>`).join('')}<i></i></div>`;
            X.innerHTML = done ? '' : `<div class="tp-k">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}" ${g.includes(n) ? 'class="used"' : ''}>${n}</button>`).join('')}<button data-n="0">⌫</button></div>`; };
          B.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || done || give.includes(+b.dataset.i)) return; sel = +b.dataset.i; draw(); };
          X.onclick = e => { const b = e.target.closest('[data-n]'); if (!b || sel < 0 || done) return; const n = +b.dataset.n; const ex = g.indexOf(n); if (n && ex >= 0 && ex !== sel && !give.includes(ex)) g[ex] = 0; g[sel] = n; if (g.every(Boolean) && [0, 1, 2].every(i => g[i * 3] + g[i * 3 + 1] + g[i * 3 + 2] === rs[i]) && [0, 1, 2].every(j => g[j] + g[3 + j] + g[6 + j] === cs[j])) win(); draw(); };
          draw(); },
        sifre(){ const pr = shuf(['damlaya damlaya göl olur', 'sakla samanı gelir zamanı', 'ağaç yaşken eğilir', 'bugünün işini yarına bırakma', 'tatlı dil yılanı deliğinden çıkarır', 'az veren candan çok veren maldan', 'sabreden derviş muradına ermiş', 'gülme komşuna gelir başına', 'ayağını yorganına göre uzat', 'bir elin nesi var iki elin sesi var'], r)[0];
          const AB = [...'abcçdefgğhıijklmnoöprsştuüvyz'], key = shuf(AB, r), enc = {}; AB.forEach((c, i) => enc[c] = key[i]); const letters = [...new Set(pr.replace(/ /g, ''))], guess = {}, hint = letters[Math.floor(r() * letters.length)]; guess[enc[hint]] = hint; let sel = null;
          const draw = () => { B.innerHTML = `<div class="cy">${pr.split(' ').map(w => `<span class="cy-w">${[...w].map(c => `<button data-c="${enc[c]}" class="${sel === enc[c] ? 'on' : ''}"><b>${(guess[enc[c]] || '').toLocaleUpperCase('tr')}</b><small>${enc[c].toLocaleUpperCase('tr')}</small></button>`).join('')}</span>`).join('')}</div>`;
            X.innerHTML = done ? '' : `<div class="kb6">${AB.map(c => `<button data-k="${c}">${c.toLocaleUpperCase('tr')}</button>`).join('')}<button data-k="" class="wide">Sil</button></div>`; };
          B.onclick = e => { const b = e.target.closest('[data-c]'); if (b && !done) { sel = b.dataset.c; draw(); } };
          X.onclick = e => { const b = e.target.closest('[data-k]'); if (!b || !sel || done) return; const v = b.dataset.k; Object.keys(guess).forEach(k2 => { if (guess[k2] === v && v) delete guess[k2]; }); if (v) guess[sel] = v; else delete guess[sel]; if (letters.every(c => guess[enc[c]] === c)) win(); draw(); };
          draw(); },
        zincir(){ const N = 5; let path = null; const nbs = i => { const x = i % N, y = Math.floor(i / N), o = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < N && ny >= 0 && ny < N) o.push(ny * N + nx); } return o; };
          const dfs = (p, used) => { if (p.length === N * N) return p; const ns = shuf(nbs(p[p.length - 1]).filter(j => !used.has(j)), r).sort((a, b) => nbs(a).filter(j => !used.has(j)).length - nbs(b).filter(j => !used.has(j)).length); for (const j of ns) { used.add(j); p.push(j); const res2 = dfs(p, used); if (res2) return res2; p.pop(); used.delete(j); } return null; };
          for (let t = 0; t < 20 && !path; t++) { const s0 = Math.floor(r() * N * N); path = dfs([s0], new Set([s0])); }
          const num = Array(N * N).fill(0); path.forEach((c, i) => num[c] = i + 1); const shown = new Set([1, N * N, ...shuf([...Array(N * N - 2)].map((_, i) => i + 2), r).slice(0, 9)]); const g = num.map(n => shown.has(n) ? n : 0); let sel = -1;
          const valid = () => { const pos = {}; for (let i = 0; i < N * N; i++) { if (!g[i] || pos[g[i]] !== undefined) return false; pos[g[i]] = i; } for (let n = 1; n < N * N; n++) if (!nbs(pos[n]).includes(pos[n + 1])) return false; return true; };
          const draw = () => { B.innerHTML = `<p class="center small">1'den ${N * N}'e kadar sayıları, ardışık sayılar yan yana ya da çapraz komşu olacak şekilde yerleştir.</p><div class="tb-grid zc" style="grid-template-columns:repeat(${N},minmax(0,1fr));grid-template-rows:repeat(${N},minmax(0,1fr))">${g.map((n, i) => `<button data-i="${i}" class="${shown.has(num[i]) ? 'giv' : ''} ${sel === i ? 'hl' : ''}">${n || ''}</button>`).join('')}</div>`;
            X.innerHTML = done ? '' : `<div class="row2"><input id="zcIn" type="number" inputmode="numeric" min="1" max="${N * N}" placeholder="Seçili kareye sayı"><button class="btn pink" id="zcOk">Yaz</button></div>`; const i2 = $('#zcIn', X); if (i2) i2.onkeydown = e => { if (e.key === 'Enter') $('#zcOk', X).click(); }; };
          B.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || done || shown.has(num[+b.dataset.i])) return; sel = +b.dataset.i; draw(); const i2 = $('#zcIn', X); if (i2) i2.focus(); };
          X.onclick = e => { if (!e.target.closest('#zcOk') || sel < 0) return; const v = +$('#zcIn', X).value; if (v < 0 || v > N * N) return; g[sel] = v || 0; if (valid()) win(); draw(); };
          draw(); },
        async izgara(){ const KV = await loadMod('g-kelimeavi'), pool = K.all.filter(w => w.length >= 4 && w.length <= 6); let b2 = null; const N0 = 10; for (let t = 0; t < 20 && !b2; t++) b2 = KV._t.build(shuf(pool, r).slice(0, 4));
          if (!b2) { B.innerHTML = '<p class="mut center">Bugünkü ızgara kurulamadı.</p>'; return; } const found = new Set(); let sel = -1;
          const draw = () => { const fc = {}; b2.words.forEach(([w, a, z], k2) => { if (!found.has(k2)) return; const r1 = Math.floor(a / N0), c1 = a % N0, r2 = Math.floor(z / N0), c2 = z % N0, n = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)), dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1); for (let i = 0; i <= n; i++) fc[(r1 + dr * i) * N0 + c1 + dc * i] = 1; });
            B.innerHTML = `<div class="tb-grid wsg" style="grid-template-columns:repeat(${N0},minmax(0,1fr));grid-template-rows:repeat(${N0},minmax(0,1fr))">${[...b2.g].map((x, i) => `<button data-i="${i}" class="${i === sel ? 'hl' : ''} ${fc[i] ? 'f-arda' : ''}">${x.toLocaleUpperCase('tr')}</button>`).join('')}</div><div class="ws-list">${b2.words.map(([w], k2) => `<span class="${found.has(k2) ? 'f-arda' : ''}">${found.has(k2) ? esc(w.toLocaleUpperCase('tr')) : '•'.repeat(w.length)}</span>`).join('')}</div>`; };
          B.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || done) return; const i = +b.dataset.i; if (sel < 0) { sel = i; draw(); return; } const a = sel; sel = -1; const k2 = b2.words.findIndex(([, x, z], kk) => !found.has(kk) && ((x === a && z === i) || (x === i && z === a))); if (k2 >= 0) { found.add(k2); if (found.size === b2.words.length) win(); } draw(); };
          draw(); },
        isik(){ const N = 5, g = Array(N * N).fill(0), flip = i => { const x = i % N, y = Math.floor(i / N); [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < N && ny >= 0 && ny < N) g[ny * N + nx] ^= 1; }); };
          for (let t = 0; t < 7; t++) flip(Math.floor(r() * N * N)); if (!g.some(Boolean)) flip(12); let moves = 0;
          const draw = () => { B.innerHTML = `<p class="center small">Bir kareye dokununca kendisi ve 4 komşusu değişir. Bütün ışıkları söndür! · ${moves} hamle</p><div class="tb-grid lo" style="grid-template-columns:repeat(${N},minmax(0,1fr));grid-template-rows:repeat(${N},minmax(0,1fr))">${g.map((v, i) => `<button data-i="${i}" class="${v ? 'on' : ''}"></button>`).join('')}</div>`; };
          B.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || done) return; flip(+b.dataset.i); moves++; vibrate(5); if (!g.some(Boolean)) win(); draw(); }; draw(); },
        bilmece(){ const q = shuf(D.riddles, r)[0]; let tries = 0;
          B.innerHTML = `<div class="dq-card"><p>${esc(q[0])}</p></div>`;
          const draw = () => { X.innerHTML = done ? `<p class="center" style="margin-top:12px">Cevap: <b>${esc(q[1])}</b></p>` : `<div class="row2" style="margin-top:12px"><input id="bmIn" autocomplete="off" placeholder="Cevabın"><button class="btn pink" id="bmOk">Tahmin</button></div><p class="mut small center">${3 - tries} hakkın var</p>`; const i = $('#bmIn', X); if (i) i.onkeydown = e => { if (e.key === 'Enter') $('#bmOk', X).click(); }; };
          X.onclick = e => { if (!e.target.closest('#bmOk')) return; const v = $('#bmIn', X).value.trim().toLocaleLowerCase('tr'); if (!v) return; if (q.slice(1).some(a => v === String(a).toLocaleLowerCase('tr') || v.replace(/\s/g, '') === String(a).toLocaleLowerCase('tr').replace(/\s/g, ''))) win(); else { tries++; toast('Olmadı'); if (tries >= 3) win(false); } draw(); }; draw(); }
      })[k]();
    });
  }
  LILY.register('g-gunluk', { open:hub, play });
})();


// ---- g-hex.js ----
;// Hex 9×9: Arda soldan sağa, Yağmur yukarıdan aşağıya kesintisiz yol kurmaya çalışır. Berabere biten oyun yoktur.
(() => {
  const N = 9, ch = u => u === 'arda' ? 'a' : 'y', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => ({ v:1, b:'.'.repeat(N * N), turn:first, last:-1 });
  const nb = i => { const r = Math.floor(i / N), c = i % N; return [[r-1,c],[r-1,c+1],[r,c-1],[r,c+1],[r+1,c-1],[r+1,c]].filter(([a, b]) => a >= 0 && a < N && b >= 0 && b < N).map(([a, b]) => a * N + b); };
  const won = (b, u) => { const p = ch(u), seen = new Set(), st = [];
    for (let k = 0; k < N; k++) { const i = u === 'arda' ? k * N : k; if (b[i] === p) { st.push(i); seen.add(i); } }
    while (st.length) { const i = st.pop(); if ((u === 'arda' && i % N === N - 1) || (u === 'yagmur' && Math.floor(i / N) === N - 1)) return true; for (const j of nb(i)) if (!seen.has(j) && b[j] === p) { seen.add(j); st.push(j); } }
    return false; };
  function open(){
    tbGame({ id:'hex', title:'⬡ Hex', init,
      chip:u => `<i style="display:inline-block;width:18px;height:18px;border-radius:4px;background:${u === 'arda' ? '#3797f0' : '#ff3d7f'}"></i>`,
      rules:'Mavi (Arda) sol kenardan sağ kenara, pembe (Yağmur) üst kenardan alt kenara kesintisiz bir yol kurmaya çalışır. Altıgenler altı komşuya bağlanır. Beraberlik olmaz.',
      render(ctx, d){
        let h = '<div class="hex" style="--n:' + N + '">';
        for (let r = 0; r < N; r++) { h += `<div class="hex-r" style="margin-left:calc(${r} * var(--hw) / 2)">`; for (let c = 0; c < N; c++) { const i = r * N + c, x = d.b[i]; h += `<button data-i="${i}" class="hx ${x === 'a' ? 'a' : x === 'y' ? 'y' : ''} ${d.last === i ? 'last' : ''}"></button>`; } h += '</div>'; }
        ctx.el.innerHTML = h + '</div><p class="mut small center">Mavi: sol ↔ sağ · Pembe: üst ↕ alt</p>';
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; const i = +bt.dataset.i;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { if (cur.b[i] !== '.') return false; cur.b = cur.b.slice(0, i) + ch(ME) + cur.b.slice(i + 1); cur.last = i; if (won(cur.b, ME)) cur.winner = ME; else cur.turn = opp(ME); }); };
      }
    });
  }
  LILY.register('g-hex', { open, _t:{ won } });
})();


// ---- g-kelimeavi.js ----
;// Kelime Avı: 10×10 tabloda 8 kelime saklı. İlk harfe sonra son harfe dokun. Bulduğun kelime senin sayılır.
(() => {
  const N = 10, AB = 'abcçdefgğhıijklmnoöprsştuüvyz', DIRS = [[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
  const build = words => { for (let t = 0; t < 60; t++) { const g = Array(N * N).fill(''), used = [];
      for (const w of words) { let ok = false; for (let k = 0; k < 200 && !ok; k++) { const [dr, dc] = DIRS[Math.floor(Math.random() * (k < 120 ? 4 : 8))], r = Math.floor(Math.random() * N), c = Math.floor(Math.random() * N); const cells = [];
          for (let i = 0; i < w.length; i++) { const rr = r + dr * i, cc = c + dc * i; if (rr < 0 || rr >= N || cc < 0 || cc >= N) { cells.length = 0; break; } const x = g[rr * N + cc]; if (x && x !== w[i]) { cells.length = 0; break; } cells.push(rr * N + cc); }
          if (cells.length === w.length) { cells.forEach((p, i) => g[p] = w[i]); used.push([w, cells[0], cells[cells.length - 1]]); ok = true; } } if (!ok) break; }
      if (used.length === words.length) return { g:g.map(x => x || AB[Math.floor(Math.random() * AB.length)]).join(''), words:used }; } return null; };
  async function open(){
    const K = await loadMod('d-kelime'); const pool = K.all.filter(w => w.length >= 4 && w.length <= 7);
    let sel = -1;
    tbGame({ id:'kelimeavi', title:'🔎 Kelime Avı', turnBased:false, live:'Birlikte arayın — bulan puanı alır',
      init:() => { let b = null; while (!b) b = build(CARD.shuffle(pool).slice(0, 8)); return { v:1, turn:'arda', g:b.g, words:b.words.map(([w, a, z]) => ({ w, a, z })), found:{} }; },
      rules:'Tabloda 8 kelime saklı: yatay, dikey ya da çapraz, ters de olabilir. Kelimenin ilk harfine sonra son harfine dokun. Bulduğun kelime senin puanın. Hepsi bulununca çok bulan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`Bulunan: ${Object.keys(d.found || {}).length}/8 · ${nameOf('arda')} ${Object.values(d.found || {}).filter(x => x === 'arda').length} – ${Object.values(d.found || {}).filter(x => x === 'yagmur').length} ${nameOf('yagmur')}`, c:'' },
      render(ctx, d){
        const fc = {}; (d.words || []).forEach((x, k) => { const by = (d.found || {})[k]; if (!by) return; const r1 = Math.floor(x.a / N), c1 = x.a % N, r2 = Math.floor(x.z / N), c2 = x.z % N, n = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)), dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1); for (let i = 0; i <= n; i++) fc[(r1 + dr * i) * N + c1 + dc * i] = by; });
        ctx.el.innerHTML = `<div class="tb-grid wsg" style="grid-template-columns:repeat(${N},minmax(0,1fr));grid-template-rows:repeat(${N},minmax(0,1fr))">${[...d.g].map((x, i) => `<button data-i="${i}" class="${i === sel ? 'hl' : ''} ${fc[i] ? 'f-' + fc[i] : ''}">${x.toLocaleUpperCase('tr')}</button>`).join('')}</div>
          <div class="ws-list">${(d.words || []).map((x, k) => `<span class="${(d.found || {})[k] ? 'f-' + d.found[k] : ''}">${(d.found || {})[k] ? esc(x.w.toLocaleUpperCase('tr')) : '•'.repeat(x.w.length)}</span>`).join('')}</div>`;
        ctx.el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; if (sel < 0) { sel = i; ctx.redraw(); return; } const a = sel; sel = -1;
          const k = (d.words || []).findIndex((x, kk) => !(d.found || {})[kk] && ((x.a === a && x.z === i) || (x.a === i && x.z === a)));
          if (k < 0) { ctx.redraw(); if (a !== i) toast('Orada kelime yok'); return; }
          ctx.act(cur => { cur.found = cur.found || {}; if (cur.found[k]) return false; cur.found[k] = ME; if (Object.keys(cur.found).length >= cur.words.length) { const m = Object.values(cur.found).filter(x => x === 'arda').length, y = cur.words.length - m; if (m === y) cur.draw = true; else cur.winner = m > y ? 'arda' : 'yagmur'; } }, { any:true }).then(okk => { if (okk) toast('✅ ' + d.words[k].w.toLocaleUpperCase('tr')); }); };
      }
    });
  }
  LILY.register('g-kelimeavi', { open, _t:{ build } });
})();


// ---- g-kelimekutu.js ----
;// Kelime Kutusu: 4×4 harf, 2 dakika. Komşu harfleri (çapraz dahil) birleştirerek en az 3 harfli kelimeler bul. Bilinmeyen kelimeleri rakibin onaylar.
(() => {
  const N = 4, BAG = 'aaaaaaeeeeeeiiiııınnnnrrrrllllkkkdddmmmyyyttssuuoobbüşzgçğcphvföj';
  const nb = (i, j) => { const r1 = i >> 2, c1 = i & 3, r2 = j >> 2, c2 = j & 3; return i !== j && Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1; };
  const traceable = (g, w) => { const L = [...w]; const dfs = (k, i, used) => { if (g[i] !== L[k]) return false; if (k === L.length - 1) return true; used.add(i); for (let j = 0; j < 16; j++) if (!used.has(j) && nb(i, j) && dfs(k + 1, j, used)) { used.delete(i); return true; } used.delete(i); return false; };
    for (let i = 0; i < 16; i++) if (dfs(0, i, new Set())) return true; return false; };
  const pts = w => w.length <= 3 ? 1 : w.length === 4 ? 2 : w.length === 5 ? 3 : w.length === 6 ? 5 : 8;
  const DUR = 120000;
  let tm = null;
  async function open(){
    const K = await loadMod('d-kelime'), trN = s => String(s).toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '');
    tbGame({ id:'kelimekutu', title:'🔠 Kelime Kutusu', turnBased:false, live:'2 dakikada en çok kelimeyi bulun',
      init:() => ({ v:1, turn:'arda', g:'', t0:0, words:{}, rej:{}, done:{} }),
      cleanup(){ clearInterval(tm); },
      rules:'Başlat\'a basınca 2 dakika başlar. Yan yana, alt alta ya da çapraz komşu harfleri sırayla kullanarak en az 3 harfli kelime yaz (aynı kutu bir kelimede bir kez). Süre bitince listeler açılır; sözlükte olmayan kelimeleri rakibin reddedebilir. Puan: 3 harf 1, 4 harf 2, 5 harf 3, 6 harf 5, 7+ harf 8. İkinizin de bulduğu kelime puan vermez.',
      status:d => { if (d.winner || d.draw) return null; if (!d.t0) return { t:'Hazır olunca başlat', c:'' }; const left = Math.max(0, DUR - (Date.now() - d.t0)); return { t:left ? `⏱️ ${Math.ceil(left / 1000)} sn` : 'Süre bitti — kelimeleri kontrol edin', c:left ? 'mine' : 'end' }; },
      render(ctx, d){
        clearInterval(tm);
        if (!d.g) { ctx.el.innerHTML = '<button class="btn pink full" id="kkGo">▶ Başlat</button>'; $('#kkGo', ctx.el).onclick = () => ctx.act(cur => { if (cur.g) return false; cur.g = Array.from({ length:16 }, () => BAG[Math.floor(Math.random() * BAG.length)]).join(''); cur.t0 = Date.now(); }, { any:true }); return; }
        const left = DUR - (Date.now() - d.t0), mineW = Object.keys((d.words || {})[ME] || {}), o = ME === 'arda' ? 'yagmur' : 'arda', hisW = Object.keys((d.words || {})[o] || {});
        if (left > 0) {
          ctx.el.innerHTML = `<div class="tb-grid kk" style="grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr))">${[...d.g].map(x => `<button>${x.toLocaleUpperCase('tr')}</button>`).join('')}</div>
            <div class="row2" style="margin-top:10px"><input id="kkIn" autocomplete="off" autocapitalize="none" placeholder="Kelime yaz"><button class="btn pink" id="kkAdd">Ekle</button></div>
            <p class="small" style="margin-top:8px">${mineW.length ? mineW.map(w => esc(w.toLocaleUpperCase('tr'))).join(' · ') : '<span class="mut">Henüz kelime yok</span>'}</p><p class="mut small">${esc(nameOf(o))}: ${hisW.length} kelime</p>`;
          const inp = $('#kkIn', ctx.el), add = () => { const w = trN(inp.value); inp.value = ''; inp.focus(); if (w.length < 3) { toast('En az 3 harf'); return; } if (!traceable(d.g, [...w])) { toast('Bu kelime tabloda kurulamıyor'); return; } if (mineW.includes(w)) return; ctx.act(cur => { cur.words = cur.words || {}; cur.words[ME] = cur.words[ME] || {}; cur.words[ME][w] = 1; }, { any:true }); };
          $('#kkAdd', ctx.el).onclick = add; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }; setTimeout(() => inp.focus(), 30);
          tm = setInterval(() => { if (Date.now() - d.t0 >= DUR) { clearInterval(tm); ctx.redraw(); } else { const p = $('.status-pill', ctx.body); if (p) p.textContent = `⏱️ ${Math.ceil((DUR - (Date.now() - d.t0)) / 1000)} sn`; } }, 1000);
          return;
        }
        const both = new Set(mineW.filter(w => hisW.includes(w))), rej = d.rej || {};
        const valid = (u, w) => !both.has(w) && !(rej[u] || {})[w], score = u => Object.keys((d.words || {})[u] || {}).filter(w => valid(u, w)).reduce((t, w) => t + pts(w), 0);
        const list = u => Object.keys((d.words || {})[u] || {}).map(w => { const known = K.has(w), r = (rej[u] || {})[w]; return `<span class="kk-w ${both.has(w) ? 'dup' : ''} ${r ? 'rej' : ''}">${esc(w.toLocaleUpperCase('tr'))} <small>${pts(w)}</small>${!known && u !== ME && !both.has(w) ? `<button class="mini-btn" data-rj="${esc(w)}">${r ? 'Geri al' : 'Reddet'}</button>` : ''}</span>`; }).join('') || '<span class="mut">—</span>';
        ctx.el.innerHTML = `<p><b>${esc(nameOf(ME))}</b> · ${score(ME)} puan</p><div class="kk-l">${list(ME)}</div><p style="margin-top:10px"><b>${esc(nameOf(o))}</b> · ${score(o)} puan</p><div class="kk-l">${list(o)}</div>
          <p class="mut small" style="margin-top:8px">Üstü çizili: ikinizin de bulduğu. Sözlükte olmayan kelimeleri reddedebilirsin.</p>${(d.done || {})[ME] ? '<p class="small center">Onayladın — rakibini bekle</p>' : '<button class="btn pink full" id="kkOk">Onayla ve sonucu gör</button>'}`;
        ctx.el.onclick = e => { const rj = e.target.closest('[data-rj]'); if (rj) { const w = rj.dataset.rj; ctx.act(cur => { cur.rej = cur.rej || {}; cur.rej[o] = cur.rej[o] || {}; cur.rej[o][w] = cur.rej[o][w] ? null : 1; }, { any:true }); }
          if (e.target.closest('#kkOk')) ctx.act(cur => { cur.done = cur.done || {}; cur.done[ME] = 1; if (cur.done.arda && cur.done.yagmur) { const a = score('arda'), y = score('yagmur'); if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; } }, { any:true }); };
      }
    });
  }
  LILY.register('g-kelimekutu', { open, _t:{ traceable } });
})();


// ---- g-kizkacirma.js ----
;// Kız Kaçırma (2 kişilik): bütün deste dağıtılır (26'şar). Renge uymak zorunlu. Her kupa 1, maça kızı 13 ceza. Kupa kırılmadan kupayla açılmaz. Az cezalı kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const sortH = h => h.slice().sort((a, b) => CARD.S.indexOf(CARD.suit(a)) - CARD.S.indexOf(CARD.suit(b)) || CARD.val(a) - CARD.val(b));
  const pen = cs => cs.reduce((t, c) => t + (CARD.suit(c) === '♥' ? 1 : c === 'Q♠' ? 13 : 0), 0);
  const init = first => { const dk = CARD.shuffle(CARD.deck()); return { v:1, turn:first, lead:first, hands:{ arda:sortH(dk.slice(0, 26)), yagmur:sortH(dk.slice(26)) }, trick:{}, pen:{ arda:0, yagmur:0 }, broken:false, last:null, log:'' }; };
  const legal = (d, u) => { const h = d.hands[u] || [], t = d.trick || {}, led = t[opp(u)];
    if (led) { const s = CARD.suit(led), f = h.filter(c => CARD.suit(c) === s); return f.length ? f : h; }
    const nh = h.filter(c => CARD.suit(c) !== '♥'); return d.broken || !nh.length ? h : nh; };
  function open(){
    tbGame({ id:'kizkacirma', title:'♥️ Kız Kaçırma', init,
      rules:'Eli açan bir kart atar, diğeri aynı renkten atmak zorunda (yoksa istediğini atar). Açılan renkteki büyük kart eli alır ve sonraki eli açar. Aldığın her kupa 1, maça kızı (Q♠) 13 ceza puanı. Kupa atılmadan kupayla el açılamaz. Kartlar bitince cezası az olan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`Ceza: ${nameOf('arda')} ${(d.pen || {}).arda || 0} · ${(d.pen || {}).yagmur || 0} ${nameOf('yagmur')} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const my = d.turn === ME && !d.winner && !d.draw, lg = new Set(my ? legal(d, ME) : []), t = d.trick || {}, o = opp(ME);
        ctx.el.innerHTML = `<p class="mut small">${esc(nameOf(o))} · ${((d.hands || {})[o] || []).length} kart</p>
          <div class="trick"><div>${t[o] ? CARD.html(t[o]) : '<span class="pcard ghost"></span>'}</div><div>${t[ME] ? CARD.html(t[ME]) : '<span class="pcard ghost"></span>'}</div></div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}
          <div class="hand">${((d.hands || {})[ME] || []).map((c, i) => `<button class="hcard ${lg.has(c) ? '' : 'dim'}" data-c="${esc(c)}">${CARD.html(c)}</button>`).join('')}</div>`;
        ctx.el.onclick = e => { const b = e.target.closest('[data-c]'); if (!b || !my) return; const c = b.dataset.c; if (!lg.has(c)) { toast('Aynı renkten atmalısın'); return; }
          ctx.act(cur => { if (!legal(cur, ME).includes(c)) return false; cur.hands[ME] = (cur.hands[ME] || []).filter(x => x !== c); cur.trick = cur.trick || {}; cur.trick[ME] = c; if (CARD.suit(c) === '♥') cur.broken = true;
            const o2 = opp(ME); if (!cur.trick[o2]) { cur.turn = o2; return; }
            const led = cur.lead === ME ? c : cur.trick[o2], fol = cur.lead === ME ? cur.trick[o2] : c, ledBy = cur.lead;
            const w = CARD.suit(fol) === CARD.suit(led) && CARD.val(fol) > CARD.val(led) ? opp(ledBy) : ledBy, p = pen([led, fol]);
            cur.pen = cur.pen || { arda:0, yagmur:0 }; cur.pen[w] += p; cur.log = `${nameOf(w)} eli aldı${p ? ' (+' + p + ' ceza)' : ''}`; cur.trick = {}; cur.lead = w; cur.turn = w;
            if (!(cur.hands.arda || []).length && !(cur.hands.yagmur || []).length) { const a = cur.pen.arda, y = cur.pen.yagmur; if (a === y) cur.draw = true; else cur.winner = a < y ? 'arda' : 'yagmur'; } }); };
      }
    });
  }
  LILY.register('g-kizkacirma', { open, _t:{ legal, pen } });
})();


// ---- g-kutu.js ----
;// Nokta-Kutu 5×5 kutu: çizgi çek; kutuyu kapatan puan alır ve bir daha oynar
(() => {
  const B = 5, H = (B + 1) * B, V = B * (B + 1), opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => ({ v:1, h:'0'.repeat(H), vv:'0'.repeat(V), box:'.'.repeat(B * B), turn:first, pts:{ arda:0, yagmur:0 } });
  const closed = (d, r, c) => d.h[r * B + c] !== '0' && d.h[(r + 1) * B + c] !== '0' && d.vv[r * (B + 1) + c] !== '0' && d.vv[r * (B + 1) + c + 1] !== '0';
  function open(){
    tbGame({ id:'kutu', title:'⬜ Nokta-Kutu', init,
      rules:'Sırayla iki nokta arasına çizgi çekin. Bir kutunun dördüncü kenarını çizen kutuyu alır ve bir kez daha oynar. Tüm kutular dolunca çok kutusu olan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`${nameOf('arda')} ${(d.pts || {}).arda || 0} · ${(d.pts || {}).yagmur || 0} ${nameOf('yagmur')} — ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const col = u => u === 'a' ? '#3797f0' : '#ff3d7f'; let h = '<div class="dots" style="--b:' + B + '">';
        for (let r = 0; r <= B; r++) {
          for (let c = 0; c <= B; c++) { h += `<i class="dt" style="grid-row:${r * 2 + 1};grid-column:${c * 2 + 1}"></i>`;
            if (c < B) { const k = r * B + c, x = d.h[k]; h += `<button data-h="${k}" class="ln hz ${x !== '0' ? 'on' : ''}" style="grid-row:${r * 2 + 1};grid-column:${c * 2 + 2};${x !== '0' ? 'background:' + col(x) : ''}"></button>`; }
            if (r < B) { const k = r * (B + 1) + c, x = d.vv[k]; h += `<button data-v="${k}" class="ln vt ${x !== '0' ? 'on' : ''}" style="grid-row:${r * 2 + 2};grid-column:${c * 2 + 1};${x !== '0' ? 'background:' + col(x) : ''}"></button>`;
              if (c < B) { const bx = d.box[r * B + c]; h += `<span class="bx" style="grid-row:${r * 2 + 2};grid-column:${c * 2 + 2};${bx !== '.' ? 'background:' + col(bx) + '55' : ''}">${bx !== '.' ? (bx === 'a' ? nameOf('arda')[0] : nameOf('yagmur')[0]) : ''}</span>`; } } }
        }
        ctx.el.innerHTML = h + '</div>';
        ctx.el.onclick = e => { const bt = e.target.closest('[data-h],[data-v]'); if (!bt) return;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          const isH = bt.dataset.h !== undefined, k = +(isH ? bt.dataset.h : bt.dataset.v);
          ctx.act(cur => { const key = isH ? 'h' : 'vv'; if (cur[key][k] !== '0') return false; const me = ME === 'arda' ? 'a' : 'y';
            cur[key] = cur[key].slice(0, k) + me + cur[key].slice(k + 1); let got = 0; cur.pts = cur.pts || { arda:0, yagmur:0 };
            for (let r = 0; r < B; r++) for (let c = 0; c < B; c++) if (cur.box[r * B + c] === '.' && closed(cur, r, c)) { cur.box = cur.box.slice(0, r * B + c) + me + cur.box.slice(r * B + c + 1); got++; }
            cur.pts[ME] = (cur.pts[ME] || 0) + got;
            if (!cur.box.includes('.')) { const a = cur.pts.arda || 0, y = cur.pts.yagmur || 0; if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; }
            else if (!got) cur.turn = opp(ME); }); };
      }
    });
  }
  LILY.register('g-kutu', { open });
})();


// ---- g-matdue.js ----
;(() => { const go = async () => { const Y = await loadMod('g-yaris');
  Y.race({ id:'matdue', title:'➗ Matematik Düellosu', rounds:10, rules:'Ekrana gelen işlemi ilk doğru çözen puanı alır. Yanlış cevap o soruda seni kilitler. 10 soru sonunda çok puanı olan kazanır.', intro:'10 işlem, en hızlı olan kazanır.',
    gen:n => { const lv = Math.min(3, Math.floor((n - 1) / 3)), r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); let a, b, op, ans;
      const t = r(0, lv >= 2 ? 3 : lv >= 1 ? 2 : 1);
      if (t === 0) { a = r(5, 30 + lv * 40); b = r(5, 30 + lv * 40); op = '+'; ans = a + b; } else if (t === 1) { a = r(20, 60 + lv * 40); b = r(2, a); op = '−'; ans = a - b; } else if (t === 2) { a = r(2, 9 + lv * 3); b = r(2, 9 + lv); op = '×'; ans = a * b; } else { b = r(2, 12); ans = r(2, 12); a = b * ans; op = '÷'; }
      return { q:`${a} ${op} ${b} = ?`, ans, num:true, show:String(ans) }; },
    check:(q, v) => +String(v).replace(',', '.') === q.ans });
}; LILY.register('g-matdue', { open:go }); })();


// ---- g-mayin.js ----
;// Mayın Tarlası (birlikte): aynı tahtayı ikiniz birlikte temizlersiniz. Uzun bas = bayrak.
(() => {
  const R0 = 12, C0 = 9, M = 16;
  const nbrs = i => { const r = Math.floor(i / C0), c = i % C0, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < R0 && cc >= 0 && cc < C0) o.push(rr * C0 + cc); } return o; };
  const init = () => ({ v:1, mines:'', open:'0'.repeat(R0 * C0), flag:'0'.repeat(R0 * C0), state:'new', turn:'arda', t0:0 });
  const place = safe => { const ban = new Set([safe, ...nbrs(safe)]), m = new Set(); while (m.size < M) { const i = Math.floor(Math.random() * R0 * C0); if (!ban.has(i)) m.add(i); } return [...m].sort((a, b) => a - b).join(','); };
  function open(){
    tbGame({ id:'mayin', title:'💣 Mayın Tarlası', init, turnBased:false, live:'Birlikte temizleyin — dokun: aç · uzun bas: bayrak',
      rules:'Tahta ikinizde aynı. Dokunarak kare açın; sayı, çevresindeki mayın sayısıdır. Mayın olduğunu düşündüğünüz kareye uzun basıp bayrak koyun. Tüm güvenli kareler açılınca ikiniz birden kazanırsınız.',
      status:d => d.state === 'lost' ? { t:`💥 Mayına basıldı (${nameOf(d.by || ME)}) — Yeni Oyun'a bas`, c:'end' } : d.state === 'won' ? { t:`🎉 Temizlediniz! ${Math.round((d.tEnd - d.t0) / 1000)} sn`, c:'end' } : { t:`💣 ${M - [...d.flag].filter(x => x === '1').length} mayın kaldı`, c:'' },
      render(ctx, d){
        const mines = new Set(String(d.mines || '').split(',').filter(Boolean).map(Number)), cnt = i => nbrs(i).filter(j => mines.has(j)).length;
        const colors = ['', '#3797f0', '#2e9d57', '#e0453b', '#6a4cf0', '#b5651d', '#0aa', '#333', '#999'];
        ctx.el.innerHTML = `<div class="tb-grid ms" style="grid-template-columns:repeat(${C0},minmax(0,1fr));grid-template-rows:repeat(${R0},minmax(0,1fr));aspect-ratio:${C0}/${R0}">${[...d.open].map((o, i) => {
          const end = d.state === 'lost' && mines.has(i);
          if (o === '1' || end) { const n = mines.has(i) ? -1 : cnt(i); return `<button data-i="${i}" class="op">${n < 0 ? '💣' : n ? `<b style="color:${colors[n]}">${n}</b>` : ''}</button>`; }
          return `<button data-i="${i}" class="cl">${d.flag[i] === '1' ? '🚩' : ''}</button>`; }).join('')}</div>`;
        let lp = null, fired = false;
        const tap = (i, flag) => ctx.act(cur => {
          if (cur.state === 'lost' || cur.state === 'won') return false;
          if (flag) { if (cur.open[i] === '1') return false; cur.flag = cur.flag.slice(0, i) + (cur.flag[i] === '1' ? '0' : '1') + cur.flag.slice(i + 1); return; }
          if (cur.flag[i] === '1' || cur.open[i] === '1') return false;
          if (!cur.mines) { cur.mines = place(i); cur.state = 'play'; cur.t0 = Date.now(); }
          const ms = new Set(cur.mines.split(',').map(Number));
          if (ms.has(i)) { cur.state = 'lost'; cur.by = ME; return; }
          const a = cur.open.split(''), st = [i];
          while (st.length) { const k = st.pop(); if (a[k] === '1') continue; a[k] = '1'; if (!nbrs(k).some(j => ms.has(j))) nbrs(k).forEach(j => { if (a[j] !== '1' && cur.flag[j] !== '1') st.push(j); }); }
          cur.open = a.join('');
          if (a.filter(x => x === '1').length === R0 * C0 - M) { cur.state = 'won'; cur.tEnd = Date.now(); }
        }, { any:true }).then(() => { const v = ctx.d; if (v && v.state === 'won') confetti(['🎉', '💖'], 24); });
        ctx.el.onpointerdown = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; fired = false; lp = setTimeout(() => { fired = true; vibrate(25); tap(+bt.dataset.i, true); }, 450); };
        ctx.el.onpointerup = ctx.el.onpointerleave = () => clearTimeout(lp);
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt || fired) return; tap(+bt.dataset.i, false); };
        ctx.el.oncontextmenu = e => e.preventDefault();
      }
    });
  }
  LILY.register('g-mayin', { open });
})();


// ---- g-renk.js ----
;// Renk Kartları (özgün tasarım): rengi ya da sayıyı eşle. ⊘ = rakip atlar, ⇄ = (2 kişide) rakip atlar, +2, 🌈 renk seç, 🌈+4. Elini ilk bitiren kazanır.
(() => {
  const COL = { k:'#e5484d', s:'#f5b301', y:'#2e9d57', m:'#2f7ae5' }, CN = { k:'Kırmızı', s:'Sarı', y:'Yeşil', m:'Mavi' };
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const deck = () => { const d = []; for (const c of 'ksym') { d.push(c + '0'); for (let n = 1; n <= 9; n++) d.push(c + n, c + n); for (const x of ['S', 'R', 'D']) d.push(c + x, c + x); } for (let i = 0; i < 4; i++) d.push('wW', 'w4'); return CARD.shuffle(d); };
  const lbl = c => ({ S:'⊘', R:'⇄', D:'+2', W:'🌈', 4:'+4' })[c[1]] || c[1];
  const ok = (c, top, col) => c[0] === 'w' || c[0] === col || (top[0] !== 'w' && c[1] === top[1]);
  const init = first => { const d = deck(); let i = 14; while (d[i][0] === 'w' || /[SRD]/.test(d[i][1])) i++; const top = d[i]; const rest = d.filter((_, k) => k >= 14 && k !== i);
    return { v:1, turn:first, hands:{ arda:d.slice(0, 7), yagmur:d.slice(7, 14) }, deck:rest, disc:[top], col:top[0], drew:false, log:'' }; };
  const cardH = (c, o = {}) => `<button class="uc" style="--c:${c[0] === 'w' ? 'conic-gradient(#e5484d 0 25%,#f5b301 0 50%,#2e9d57 0 75%,#2f7ae5 0)' : COL[c[0]]}" ${o.attr || ''} ${o.dis ? 'disabled' : ''}><b>${lbl(c)}</b></button>`;
  function open(){
    tbGame({ id:'renk', title:'🌈 Renk Kartları', init,
      rules:'Ortadaki kartla aynı renkte ya da aynı sayıda/simgede bir kart at. ⊘ ve ⇄ rakibin sırasını atlatır, +2 rakibe 2 kart çektirir ve sırası geçer, 🌈 ile renk seçersin, 🌈+4 rakibe 4 kart çektirir. Atacak kartın yoksa desteden çek; çektiğin kart uyuyorsa atabilir, yoksa "Pas" dersin. Elinde tek kart kalınca "Tek!" yazar. Elini ilk bitiren kazanır.',
      status:d => d.winner ? null : { t:`Renk: ${CN[d.col] || ''} · ${nameOf(opp(ME))}: ${((d.hands || {})[opp(ME)] || []).length} kart${((d.hands || {})[opp(ME)] || []).length === 1 ? ' — Tek!' : ''} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const top = (d.disc || []).slice(-1)[0] || 'k0', mine = (d.hands || {})[ME] || [], my = d.turn === ME && !d.winner;
        ctx.el.innerHTML = `<div class="uc-mid"><button class="uc back" id="ucD" ${!my || d.drew ? 'disabled' : ''}><b>Çek</b></button>${cardH(top)}<i class="uc-col" style="background:${COL[d.col]}"></i></div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}
          <div class="uc-hand">${mine.map((c, i) => cardH(c, { attr:`data-i="${i}"`, dis:!my || !ok(c, top, d.col) })).join('')}</div>
          ${my && d.drew ? '<button class="btn sec full" id="ucP" style="margin-top:8px">Pas</button>' : ''}`;
        const playIdx = (i, col) => ctx.act(cur => { const h = cur.hands[ME] || [], c = h[i], tp = cur.disc[cur.disc.length - 1]; if (!c || !ok(c, tp, cur.col)) return false;
          cur.hands[ME] = h.filter((_, k) => k !== i); cur.disc = cur.disc.concat(c).slice(-20); cur.col = c[0] === 'w' ? col : c[0]; cur.drew = false;
          const o = opp(ME), draw = n => { for (let k = 0; k < n; k++) { if (!cur.deck.length) cur.deck = CARD.shuffle(cur.disc.slice(0, -1)), cur.disc = cur.disc.slice(-1); if (cur.deck.length) { cur.hands[o] = (cur.hands[o] || []).concat(cur.deck[0]); cur.deck = cur.deck.slice(1); } } };
          let again = false; if ('SR'.includes(c[1]) && c[0] !== 'w') again = true; if (c[1] === 'D' && c[0] !== 'w') { draw(2); again = true; } if (c === 'w4') { draw(4); again = true; }
          cur.log = `${nameOf(ME)} ${c[0] === 'w' ? '🌈 ' + CN[col] + (c === 'w4' ? ' +4' : '') : CN[c[0]] + ' ' + lbl(c)} attı`;
          if (!cur.hands[ME].length) { cur.winner = ME; return; } cur.turn = again ? ME : o; });
        ctx.el.onclick = e => {
          const b = e.target.closest('[data-i]');
          if (b && my) { const i = +b.dataset.i, c = mine[i]; if (c[0] === 'w') openSheet(`<h3>Renk seç</h3><div class="opts">${Object.keys(COL).map(k => `<button data-cc="${k}" style="background:${COL[k]};color:#fff">${CN[k]}</button>`).join('')}</div>`, s => { s.onclick = e2 => { const x = e2.target.closest('[data-cc]'); if (x) { closeSheet(); playIdx(i, x.dataset.cc); } }; }); else playIdx(i); return; }
          if (e.target.closest('#ucD') && my) ctx.act(cur => { if (cur.drew) return false; if (!cur.deck.length) { cur.deck = CARD.shuffle(cur.disc.slice(0, -1)); cur.disc = cur.disc.slice(-1); } if (!cur.deck.length) return false; cur.hands[ME] = (cur.hands[ME] || []).concat(cur.deck[0]); cur.deck = cur.deck.slice(1); cur.drew = true; });
          if (e.target.closest('#ucP') && my) ctx.act(cur => { cur.drew = false; cur.turn = opp(ME); cur.log = `${nameOf(ME)} pas geçti`; });
        };
      }
    });
  }
  LILY.register('g-renk', { open, _t:{ ok, deck } });
})();


// ---- g-reversi.js ----
;// Reversi (Othello) 8×8: arasında kalan taşları çevir; hamle yoksa pas; en çok taşı olan kazanır
(() => {
  const D = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]], ch = u => u === 'arda' ? 'a' : 'y', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => { const a = Array(64).fill('.'); a[27] = a[36] = 'y'; a[28] = a[35] = 'a'; return { v:1, b:a.join(''), turn:first, last:-1 }; };
  const flips = (b, i, u) => { if (b[i] !== '.') return []; const me = ch(u), out = []; const r = i >> 3, c = i & 7;
    for (const [dr, dc] of D) { const run = []; let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const k = rr * 8 + cc; if (b[k] === '.') break; if (b[k] === me) { out.push(...run); break; } run.push(k); rr += dr; cc += dc; } if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; }
    return out; };
  const legal = (b, u) => { const o = []; for (let i = 0; i < 64; i++) if (flips(b, i, u).length) o.push(i); return o; };
  const count = (b, u) => [...b].filter(x => x === ch(u)).length;
  function open(){
    tbGame({ id:'reversi', title:'⚪ Reversi', init,
      chip:u => `<span class="stone ${u === 'arda' ? 'w' : 'b'}" style="width:22px;height:22px;display:inline-block;position:relative"></span>`,
      rules:'Taşını öyle koy ki rakibin taşları senin iki taşın arasında kalsın; aradakiler senin rengine döner. Hamlen yoksa sıra rakibe geçer. Tahta dolunca çok taşı olan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`⚪ ${count(d.b, 'arda')} · ⚫ ${count(d.b, 'yagmur')} — ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const lg = new Set(d.turn === ME && !d.winner && !d.draw ? legal(d.b, ME) : []);
        ctx.el.innerHTML = `<div class="tb-grid" style="grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));background:#0b5a33">${[...d.b].map((x, i) => `<button data-i="${i}" class="${lg.has(i) ? 'mv' : ''}" style="background:#1f8a4c">${x !== '.' ? `<span class="stone ${x === 'a' ? 'w' : 'b'} ${d.last === i ? 'last' : ''}"></span>` : ''}</button>`).join('')}</div>`;
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; const i = +bt.dataset.i;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; } if (!lg.has(i)) return;
          ctx.act(cur => { const f = flips(cur.b, i, ME); if (!f.length) return false; const a = cur.b.split(''); a[i] = ch(ME); f.forEach(k => a[k] = ch(ME)); cur.b = a.join(''); cur.last = i;
            const o = opp(ME); if (legal(cur.b, o).length) cur.turn = o; else if (legal(cur.b, ME).length) { cur.turn = ME; cur.pass = o; }
            else { const x = count(cur.b, 'arda'), y = count(cur.b, 'yagmur'); if (x === y) cur.draw = true; else cur.winner = x > y ? 'arda' : 'yagmur'; } }); };
      }
    });
  }
  LILY.register('g-reversi', { open, _t:{ init, legal, flips } });
})();


// ---- g-sarkibil.js ----
;// Şarkıyı Bil: iTunes önizlemesinden 5 saniye dinle, 4 şıktan doğru şarkıyı ilk seçen puanı alır. Tür/sanatçı ile karışık liste.
(() => { LILY.register('g-sarkibil', { async open(){
  const POOL = registerContent('sarkibil', { t:'Şarkıyı Bil arama listesi', d:'iTunes araması (sanatçı adı ya da tür)', arr:['Tarkan', 'Sezen Aksu', 'Duman', 'mor ve ötesi', 'Sertab Erener', 'Teoman', 'Mabel Matiz', 'Sıla', 'Kenan Doğulu', 'Ajda Pekkan', 'Barış Manço', 'Hadise', 'Gripin', 'Manga', 'Hande Yener', 'Simge', 'Edis', 'Zeynep Bastık', 'Ezhel', 'Model'] });
  const Y = await loadMod('g-yaris');
  let pool = []; toast('🎵 Şarkılar hazırlanıyor…', 5000);
  for (const a of CARD.shuffle(POOL).slice(0, 5)) { try { pool = pool.concat((await itunesSearch(a)).filter(x => x.previewUrl)); } catch(e) {} }
  if (pool.length < 8) { toast('Şarkı listesi alınamadı (internet?)'); return; }
  const au = new Audio(); let stopT = null;
  const play = u => { clearTimeout(stopT); au.src = u; au.currentTime = 0; au.play().catch(() => {}); stopT = setTimeout(() => au.pause(), 6000); };
  Y.race({ id:'sarkibil', title:'🎵 Şarkıyı Bil', rounds:8, intro:'Şarkının ilk saniyelerini dinleyin, adını ilk bilen kazanır.', rules:'Her soruda 6 saniyelik önizleme çalar (▶ ile tekrar dinleyebilirsin). 4 şıktan doğru şarkıyı ilk seçen puanı alır. Arama listesi Ayarlar → İçerikleri düzenle\'den değiştirilebilir.',
    gen:() => { const c = pool[Math.floor(Math.random() * pool.length)], w = CARD.shuffle(pool.filter(x => x.trackName !== c.trackName)).slice(0, 3), opts = CARD.shuffle([c, ...w]).map(x => `${x.trackName} – ${x.artistName}`);
      return { q:'♪', html:`<button class="btn pink" data-sb="${esc(c.previewUrl)}" style="font-size:26px;padding:14px 28px">▶ Dinle</button>`, opts, a:opts.indexOf(`${c.trackName} – ${c.artistName}`), show:`${c.trackName} – ${c.artistName}`, u:c.previewUrl }; },
    check:(q, v) => +v === q.a });
  let last = null; const iv = setInterval(() => { const b = document.querySelector('[data-sb]'); if (!b) { if (!document.querySelector('#tbB')) { clearInterval(iv); au.pause(); } return; } if (b.dataset.sb !== last) { last = b.dataset.sb; play(last); } b.onclick = () => play(b.dataset.sb); }, 400);
} }); })();


// ---- g-savas.js ----
;// Savaş: deste ikiye bölünür. İkiniz de kartını açar, büyük olan iki kartı alır. Eşitlikte savaş: 3 kapalı + 1 açık. Bütün kartları toplayan (ya da 60 elde öndeki) kazanır.
(() => {
  const init = first => { const dk = CARD.shuffle(CARD.deck()); return { v:1, turn:first, pile:{ arda:dk.slice(0, 26), yagmur:dk.slice(26) }, up:{}, pot:[], n:0, log:'' }; };
  function open(){
    tbGame({ id:'savas', title:'🃏 Savaş', init, turnBased:false, live:'İkiniz de kartınızı açın',
      rules:'Kartını açmak için desteye dokun. İkiniz de açınca büyük kart iki kartı alır (As en büyük). Eşitse savaş: ikiniz de 3 kapalı, 1 açık kart koyar, büyük olan hepsini alır. 60 elde ya da biri bütün kartları toplayınca oyun biter.',
      status:d => d.winner || d.draw ? null : { t:`${nameOf('arda')} ${(d.pile || {}).arda ? d.pile.arda.length : 0} kart · ${(d.pile || {}).yagmur ? d.pile.yagmur.length : 0} kart ${nameOf('yagmur')} · el ${d.n || 0}/60`, c:(d.up || {})[ME] ? '' : 'mine' },
      render(ctx, d){
        const o = ME === 'arda' ? 'yagmur' : 'arda', up = d.up || {};
        ctx.el.innerHTML = `<div class="war"><div><small class="mut">${esc(nameOf(o))}</small><div>${up[o] ? CARD.html(up[o]) : CARD.html(null, { back:true })}</div></div>
          <div class="war-mid">${(d.pot || []).length ? `🔥 Ortada ${(d.pot || []).length} kart` : ''}</div>
          <div><button class="war-me" id="wrF" ${up[ME] ? 'disabled' : ''}>${up[ME] ? CARD.html(up[ME]) : CARD.html(null, { back:true })}</button><small class="mut">${up[ME] ? 'Açtın' : 'Dokun ve aç'}</small></div></div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}`;
        ctx.el.onclick = e => { if (!e.target.closest('#wrF')) return;
          ctx.act(cur => { cur.up = cur.up || {}; cur.pot = cur.pot || []; if (cur.up[ME] || !(cur.pile[ME] || []).length) return false;
            cur.up[ME] = cur.pile[ME][0]; cur.pile[ME] = cur.pile[ME].slice(1); const o2 = ME === 'arda' ? 'yagmur' : 'arda';
            if (!cur.up[o2]) return;
            const a = CARD.val(cur.up.arda), y = CARD.val(cur.up.yagmur); cur.pot = cur.pot.concat(cur.up.arda, cur.up.yagmur); cur.n = (cur.n || 0) + 1;
            if (a === y) { ['arda', 'yagmur'].forEach(u => { const t = (cur.pile[u] || []).slice(0, 3); cur.pot = cur.pot.concat(t); cur.pile[u] = (cur.pile[u] || []).slice(3); }); cur.log = '⚔️ Savaş! İkiniz de 3 kart koydunuz'; }
            else { const w = a > y ? 'arda' : 'yagmur'; cur.pile[w] = (cur.pile[w] || []).concat(CARD.shuffle(cur.pot)); cur.log = `${nameOf(w)} ${cur.pot.length} kart aldı`; cur.pot = []; }
            cur.up = {};
            const la = (cur.pile.arda || []).length, ly = (cur.pile.yagmur || []).length;
            if (!la || !ly || cur.n >= 60) { if (la === ly) cur.draw = true; else cur.winner = la > ly ? 'arda' : 'yagmur'; }
          }, { any:true }); };
      }
    });
  }
  LILY.register('g-savas', { open });
})();


// ---- g-superxox.js ----
;// Süper XOX: 9 küçük XOX. Oynadığın kare, rakibin hangi küçük tahtada oynayacağını belirler. Büyük tahtada 3'ü dizen kazanır.
(() => {
  const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]], ch = u => u === 'arda' ? 'X' : 'O', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const w3 = a => { for (const [p, q, r] of L) if (a[p] !== '.' && a[p] !== '-' && a[p] === a[q] && a[q] === a[r]) return a[p]; return a.includes('.') ? null : '-'; };
  const init = first => ({ v:1, b:'.'.repeat(81), big:'.'.repeat(9), turn:first, next:-1, last:-1 });
  function open(){
    tbGame({ id:'superxox', title:'#️⃣ Süper XOX', init,
      chip:u => `<b style="font-size:20px;color:${u === 'arda' ? '#3797f0' : '#ff3d7f'}">${ch(u)}</b>`,
      rules:'Her büyük kare küçük bir XOX tahtası. Küçük tahtada hangi kareye oynarsan, rakibin büyük tahtada o konumdaki küçük tahtada oynamak zorunda. O tahta bitmişse istediği yere oynar. Küçük tahtaları kazanarak büyük tahtada 3\'ü diz.',
      render(ctx, d){
        const act = d.next >= 0 && d.big[d.next] === '.' ? d.next : -1;
        let h = '<div class="sx">';
        for (let g = 0; g < 9; g++) { const done = d.big[g] !== '.', on = !d.winner && !d.draw && d.turn === ME && !done && (act < 0 || act === g);
          h += `<div class="sx-g ${on ? 'on' : ''} ${done ? 'done' : ''}" data-w="${d.big[g]}">`;
          for (let k = 0; k < 9; k++) { const i = g * 9 + k, x = d.b[i]; h += `<button data-i="${i}" class="${d.last === i ? 'last' : ''}" style="color:${x === 'X' ? '#3797f0' : '#ff3d7f'}">${x === '.' ? '' : x}</button>`; }
          h += done && d.big[g] !== '-' ? `<i class="sx-big" style="color:${d.big[g] === 'X' ? '#3797f0' : '#ff3d7f'}">${d.big[g]}</i>` : ''; h += '</div>'; }
        ctx.el.innerHTML = h + '</div>';
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; const i = +bt.dataset.i, g = Math.floor(i / 9), k = i % 9;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { const a = cur.next >= 0 && cur.big[cur.next] === '.' ? cur.next : -1;
            if (cur.b[i] !== '.' || cur.big[g] !== '.' || (a >= 0 && a !== g)) return false;
            cur.b = cur.b.slice(0, i) + ch(ME) + cur.b.slice(i + 1); cur.last = i;
            const sw = w3(cur.b.slice(g * 9, g * 9 + 9).split('')); if (sw) cur.big = cur.big.slice(0, g) + sw + cur.big.slice(g + 1);
            const bw = w3(cur.big.split('')); if (bw === ch(ME)) cur.winner = ME; else if (bw) cur.draw = true; else { cur.next = k; cur.turn = opp(ME); } }).then(ok => { if (ok === false) toast('Burada oynayamazsın — parlayan tahtaya oyna'); }); };
      }
    });
  }
  LILY.register('g-superxox', { open, _t:{ w3 } });
})();


// ---- g-tabu.js ----
;// Tabu: anlatan kartı görür, yasaklı kelimeleri kullanmadan ipucu yazar; diğeri tahmin eder. 60 sn'lik turlar, 2'şer tur. Çok kart anlatan kazanır.
(() => {
  const CARDS = [['Deniz',['su','mavi','dalga','tuzlu','plaj']],['Kahve',['içecek','fincan','türk','kafein','sabah']],['Telefon',['aramak','mesaj','ekran','cep','şarj']],['Kitap',['okumak','sayfa','yazar','roman','kütüphane']],['Yağmur',['su','bulut','şemsiye','ıslak','hava']],
    ['Doğum günü',['pasta','mum','hediye','yaş','kutlama']],['Sinema',['film','perde','patlamış mısır','bilet','koltuk']],['Uçak',['uçmak','pilot','havalimanı','kanat','yolcu']],['Dondurma',['soğuk','külah','tatlı','yaz','çikolata']],['Kar',['beyaz','kış','soğuk','kardan adam','yağmak']],
    ['Öpücük',['dudak','sevgili','yanak','aşk','öpmek']],['Gitar',['müzik','tel','çalmak','enstrüman','akor']],['Kedi',['miyav','hayvan','tüy','fare','pati']],['Okul',['öğretmen','ders','sınıf','öğrenci','teneffüs']],['Saat',['zaman','dakika','kol','akrep','yelkovan']],
    ['Futbol',['top','gol','maç','takım','kale']],['Hastane',['doktor','hemşire','hasta','ameliyat','ilaç']],['Pizza',['italyan','peynir','dilim','hamur','fırın']],['Aşk',['sevgi','kalp','sevgili','romantik','duygu']],['Ay',['gece','gökyüzü','dolunay','yıldız','dünya']],
    ['Tatil',['deniz','otel','izin','yaz','gezi']],['Rüya',['uyku','gece','görmek','kâbus','yatak']],['Diş fırçası',['macun','ağız','temizlik','banyo','sabah']],['Bisiklet',['pedal','tekerlek','sürmek','zincir','iki']],['Çay',['bardak','demlik','sıcak','şeker','içecek']],
    ['Selfie',['fotoğraf','telefon','kendi','poz','kamera']],['Yastık',['uyku','yatak','baş','yumuşak','kılıf']],['Mektup',['zarf','yazmak','posta','kağıt','pul']],['Piknik',['çimen','örtü','sepet','doğa','yemek']],['Balon',['şişirmek','hava','uçmak','renkli','patlamak']],
    ['Sınav',['soru','test','not','ders','kopya']],['Ayna',['yansıma','bakmak','cam','görüntü','duvar']],['Ateş',['yanmak','sıcak','alev','duman','kamp']],['Pasta',['doğum günü','krema','tatlı','dilim','mum']],['Köpek',['havlamak','hayvan','sadık','kuyruk','mama']],
    ['Kış',['kar','soğuk','mevsim','aralık','mont']],['Gelin',['düğün','beyaz','damat','gelinlik','evlenmek']],['Yüzük',['parmak','evlilik','altın','takmak','nişan']],['Otobüs',['şoför','durak','yolcu','bilet','araç']],['Ekmek',['fırın','un','dilim','kahvaltı','buğday']],
    ['Güneş',['sıcak','sarı','yaz','gökyüzü','ışık']],['Şemsiye',['yağmur','açmak','ıslak','sap','korumak']],['Kalem',['yazmak','kağıt','uç','silgi','kurşun']],['Market',['alışveriş','kasa','raf','sepet','para']],['Battaniye',['örtü','sıcak','yatak','kış','sarınmak']],
    ['Çikolata',['tatlı','kakao','sütlü','bitter','şeker']],['Penguen',['kuş','buz','kutup','siyah beyaz','yüzmek']],['Fotoğraf',['çekmek','kamera','anı','poz','albüm']],['Müze',['tarih','eser','sergi','gezmek','eski']],['Bebek',['küçük','ağlamak','anne','emzik','doğmak']]];
  const opp = u => u === 'arda' ? 'yagmur' : 'arda', DUR = 60000, ROUNDS = 4;
  const norm = s => String(s).toLocaleLowerCase('tr').replace(/[^a-zçğıöşü ]/g, '').trim();
  const newCard = used => { const free = CARDS.map((_, i) => i).filter(i => !(used || []).includes(i)); return free.length ? free[Math.floor(Math.random() * free.length)] : Math.floor(Math.random() * CARDS.length); };
  let tm = null;
  function open(){
    tbGame({ id:'tabu', title:'🚫 Tabu', turnBased:false, live:'Anlatan ipucu yazar, diğeri tahmin eder',
      init:first => ({ v:1, turn:first, desc:first, round:0, t0:0, card:-1, used:[], pts:{ arda:0, yagmur:0 }, clues:[], passes:0, guesses:[] }),
      cleanup(){ clearInterval(tm); },
      rules:'Anlatan, kartın üstündeki kelimeyi yasaklı kelimeleri ve kelimenin kendisini kullanmadan ipucu yazarak anlatır (aranızda sesli de anlatabilirsiniz!). Diğeri tahminini yazar. Bilinen her kart anlatana 1 puan. Her tur 60 saniye, toplam 4 tur (ikişer kez anlatırsınız). Turda en fazla 3 pas.',
      status:d => { if (d.winner || d.draw) return null; const left = d.t0 ? Math.max(0, DUR - (Date.now() - d.t0)) : 0; return { t:`Tur ${Math.max(1, d.round)}/${ROUNDS} · Anlatan: ${nameOf(d.desc)} · ${nameOf('arda')} ${(d.pts || {}).arda || 0} – ${(d.pts || {}).yagmur || 0} ${nameOf('yagmur')}${left ? ' · ⏱️ ' + Math.ceil(left / 1000) : ''}`, c:d.desc === ME ? 'mine' : '' }; },
      render(ctx, d){
        clearInterval(tm);
        const running = d.t0 && Date.now() - d.t0 < DUR, isD = d.desc === ME;
        const finishRound = cur => { cur.t0 = 0; cur.card = -1; cur.clues = []; cur.guesses = []; if (cur.round >= ROUNDS) { const a = cur.pts.arda || 0, y = cur.pts.yagmur || 0; if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; } else cur.desc = opp(cur.desc); };
        if (!running) {
          ctx.el.innerHTML = (d.round && d.t0 ? '<p class="center">⏱️ Süre doldu!</p>' : '') + (d.round && !d.t0 ? `<p class="center mut">Sıradaki anlatıcı: <b>${esc(nameOf(d.desc))}</b></p>` : `<p class="center mut">İlk anlatan: <b>${esc(nameOf(d.desc))}</b></p>`)
            + (d.t0 ? '<button class="btn sec full" id="tbEnd">Turu bitir</button>' : (isD ? '<button class="btn pink full" id="tbGo">▶ Turu başlat (60 sn)</button>' : `<p class="center small">${esc(nameOf(d.desc))} turu başlatınca tahmin kutusu açılır.</p>`));
          ctx.el.onclick = e => { if (e.target.closest('#tbGo')) ctx.act(cur => { if (cur.t0 && Date.now() - cur.t0 < DUR) return false; cur.round = (cur.round || 0) + 1; cur.t0 = Date.now(); cur.card = newCard(cur.used); cur.used = (cur.used || []).concat(cur.card).slice(-45); cur.passes = 0; cur.clues = []; cur.guesses = []; }, { any:true });
            if (e.target.closest('#tbEnd')) ctx.act(cur => { if (!cur.t0 || Date.now() - cur.t0 < DUR) return false; finishRound(cur); }, { any:true }); };
          if (d.t0 && !running && isD) ctx.act(cur => { if (!cur.t0 || Date.now() - cur.t0 < DUR) return false; finishRound(cur); }, { any:true });
          return;
        }
        const c = CARDS[d.card] || ['?', []], clues = d.clues || [], gs = d.guesses || [];
        ctx.el.innerHTML = (isD ? `<div class="tabu-card"><b>${esc(c[0])}</b>${c[1].map(x => `<span>${esc(x)}</span>`).join('')}</div>` : `<div class="tabu-card hidden-c"><b>?</b><span>${esc(nameOf(d.desc))} anlatıyor</span></div>`)
          + `<div class="tabu-log">${clues.map(x => `<p>💬 ${esc(x)}</p>`).join('')}${gs.map(x => `<p class="mut">🤔 ${esc(x)}</p>`).join('')}</div>`
          + (isD ? `<div class="row2"><input id="tbIn" autocomplete="off" placeholder="İpucu yaz"><button class="btn pink" id="tbClue">Gönder</button></div><button class="btn ghost full" id="tbPass" ${d.passes >= 3 ? 'disabled' : ''} style="margin-top:6px">Pas (${3 - (d.passes || 0)} kaldı)</button>`
            : `<div class="row2"><input id="tbIn" autocomplete="off" placeholder="Tahminin"><button class="btn pink" id="tbGuess">Tahmin et</button></div>`);
        const inp = $('#tbIn', ctx.el); setTimeout(() => inp && inp.focus(), 30);
        const send = () => { const v = inp.value.trim(); if (!v) return; inp.value = '';
          if (isD) { const n = norm(v), bad = [c[0], ...c[1]].map(norm).find(w => n.includes(w)); if (bad) { toast(`🚫 Yasaklı kelime: "${bad}"`); return; } ctx.act(cur => { cur.clues = (cur.clues || []).concat(v.slice(0, 80)).slice(-8); }, { any:true }); }
          else ctx.act(cur => { if (!cur.t0 || Date.now() - cur.t0 > DUR) return false; const card = CARDS[cur.card]; if (card && norm(v) === norm(card[0])) { cur.pts[cur.desc] = (cur.pts[cur.desc] || 0) + 1; cur.card = newCard(cur.used); cur.used = (cur.used || []).concat(cur.card).slice(-45); cur.clues = []; cur.guesses = []; } else cur.guesses = (cur.guesses || []).concat(v.slice(0, 40)).slice(-6); }, { any:true }).then(() => { const d2 = ctx.d; if (d2 && !(d2.guesses || []).length) { toast('✅ Bildin!'); vibrate(20); } }); };
        ctx.el.onclick = e => { if (e.target.closest('#tbClue,#tbGuess')) send(); if (e.target.closest('#tbPass')) ctx.act(cur => { if ((cur.passes || 0) >= 3) return false; cur.passes = (cur.passes || 0) + 1; cur.card = newCard(cur.used); cur.used = (cur.used || []).concat(cur.card).slice(-45); cur.clues = []; cur.guesses = []; }, { any:true }); };
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
        tm = setInterval(() => { const left = DUR - (Date.now() - d.t0); const p = $('.status-pill', ctx.body); if (left <= 0) { clearInterval(tm); ctx.redraw(); } else if (p) p.textContent = p.textContent.replace(/⏱️ \d+/, '⏱️ ' + Math.ceil(left / 1000)); }, 1000);
      }
    });
  }
  LILY.register('g-tabu', { open });
})();


// ---- g-yaris.js ----
;// Yarış oyunları altyapısı: aynı soru ikinizde aynı anda; ilk doğru cevap puanı alır, yanlış cevap o soruda seni kilitler.
(() => {
  function race(o){
    const R0 = o.rounds || 10;
    const init = () => ({ v:1, turn:'arda', n:0, q:null, pts:{ arda:0, yagmur:0 }, lock:{}, solved:null });
    let timer = null;
    tbGame({ id:o.id, title:o.title, init, turnBased:false, rules:o.rules, cls:'race',
      status:d => d.winner || d.draw ? null : { t:d.q ? `Soru ${d.n}/${R0} · ${nameOf('arda')} ${(d.pts || {}).arda || 0} – ${(d.pts || {}).yagmur || 0} ${nameOf('yagmur')}` : 'Hazır olunca başlat', c:'' },
      cleanup(){ clearTimeout(timer); },
      render(ctx, d){
        const q = d.q, lock = d.lock || {};
        const next = () => ctx.act(cur => { if (cur.q && !cur.solved && !(cur.lock && cur.lock.arda && cur.lock.yagmur)) return false; if (cur.n >= R0) { const a = cur.pts.arda || 0, y = cur.pts.yagmur || 0; if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; return; }
          cur.n = (cur.n || 0) + 1; cur.q = o.gen(cur.n); cur.lock = {}; cur.solved = null; cur.t = Date.now(); }, { any:true });
        if (!q) { ctx.el.innerHTML = `<p class="center mut" style="margin:24px 0">${esc(o.intro || 'İkiniz de bu ekranda olunca başlayın.')}</p><button class="btn pink full" id="rcGo">▶ Başlat</button>`; $('#rcGo', ctx.el).onclick = next; return; }
        const done = d.solved || (lock.arda && lock.yagmur);
        ctx.el.innerHTML = `<div class="qbig">${q.html || esc(q.q)}</div>${q.hint ? `<p class="mut small center">${esc(q.hint)}</p>` : ''}
          ${q.opts ? `<div class="opts">${q.opts.map((x, i) => `<button data-o="${i}" class="${done && i === q.a ? 'ok' : ''} ${lock[ME] === String(i) ? 'no' : ''}" ${lock[ME] || done ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div>`
            : `<div class="row2"><input id="rcIn" autocomplete="off" autocapitalize="none" placeholder="Cevabın" ${lock[ME] || done ? 'disabled' : ''} inputmode="${q.num ? 'numeric' : 'text'}"><button class="btn pink" id="rcSend" ${lock[ME] || done ? 'disabled' : ''}>Gönder</button></div>`}
          <p class="center small" style="margin-top:10px">${d.solved ? `✅ ${nameOf(d.solved)} bildi${q.show ? ': <b>' + esc(q.show) + '</b>' : ''}` : done ? `İkiniz de bilemediniz${q.show ? ': <b>' + esc(q.show) + '</b>' : ''}` : lock[ME] ? 'Yanlış — rakibini bekle' : ''}</p>`;
        const answer = v => ctx.act(cur => { if (!cur.q || cur.solved || (cur.lock || {})[ME]) return false; cur.lock = cur.lock || {};
          if (o.check(cur.q, v)) { cur.solved = ME; cur.pts[ME] = (cur.pts[ME] || 0) + 1; } else cur.lock[ME] = String(v); }, { any:true }).then(okk => { const v2 = ctx.d; if (okk && v2 && v2.solved === ME) { vibrate(20); } });
        ctx.el.onclick = e => { const b = e.target.closest('[data-o]'); if (b) answer(+b.dataset.o); if (e.target.closest('#rcSend')) { const v = $('#rcIn', ctx.el).value.trim(); if (v) answer(v); } };
        const inp = $('#rcIn', ctx.el); if (inp && !inp.disabled) { inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const v = inp.value.trim(); if (v) answer(v); } }; setTimeout(() => inp.focus(), 50); }
        clearTimeout(timer); if (done) timer = setTimeout(next, 1800);
      }
    });
  }
  const trN = s => String(s).toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '');
  LILY.register('g-yaris', { race, trN });
})();


// ---- g-yirmibir.js ----
;// 21: her tur ikiniz de kart çekersiniz; 21'i geçmeden 21'e en yakın olan turu alır. 5 turu ilk alan kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const pts = h => { let t = 0, a = 0; (h || []).forEach(c => { const r = CARD.rank(c); if (r === 'A') { a++; t += 11; } else t += ['J', 'Q', 'K'].includes(r) ? 10 : +r; }); while (t > 21 && a) { t -= 10; a--; } return t; };
  const deal = first => { const dk = CARD.shuffle(CARD.deck()); return { deck:dk.slice(4), hands:{ arda:[dk[0], dk[2]], yagmur:[dk[1], dk[3]] }, done:{}, turn:first }; };
  const init = first => Object.assign({ v:1, wins:{ arda:0, yagmur:0 }, starter:first, log:'' }, deal(first));
  function open(){
    tbGame({ id:'yirmibir', title:'🂡 21', init,
      rules:'İkiniz de 2 kartla başlarsınız. Sıran gelince "Kart çek" ya da "Dur" de. 21\'i geçen turu kaybeder. İkiniz de durunca 21\'e en yakın olan turu alır. As 1 ya da 11, resimli kartlar 10 sayılır. Rakibin ilk kartını görürsün, ikincisi tur bitince açılır.',
      status:d => d.winner ? null : { t:`${nameOf('arda')} ${(d.wins || {}).arda || 0} – ${(d.wins || {}).yagmur || 0} ${nameOf('yagmur')} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const o = opp(ME), mine = (d.hands || {})[ME] || [], his = (d.hands || {})[o] || [], my = d.turn === ME && !d.winner && !(d.done || {})[ME];
        ctx.el.innerHTML = `<p class="mut small">${esc(nameOf(o))}${(d.done || {})[o] ? ' · durdu' : ''}</p><div class="hand">${his.map((c, i) => CARD.html(c, { back:i > 0 })).join('')}</div>
          <p class="mut small" style="margin-top:12px">Sen · <b>${pts(mine)}</b>${pts(mine) > 21 ? ' — battın' : ''}</p><div class="hand">${mine.map(c => CARD.html(c)).join('')}</div>
          ${d.log ? `<p class="small center" style="margin-top:10px">${esc(d.log)}</p>` : ''}
          ${my ? '<div class="row2" style="margin-top:12px"><button class="btn pink" id="bjH">Kart çek</button><button class="btn sec" id="bjS">Dur</button></div>' : ''}`;
        const finish = cur => { const a = pts(cur.hands.arda), y = pts(cur.hands.yagmur); let w = null;
          if (a > 21 && y > 21) w = null; else if (a > 21) w = 'yagmur'; else if (y > 21) w = 'arda'; else if (a !== y) w = a > y ? 'arda' : 'yagmur';
          cur.wins = cur.wins || { arda:0, yagmur:0 }; if (w) cur.wins[w]++;
          cur.log = `Son tur: ${nameOf('arda')} ${a} · ${nameOf('yagmur')} ${y} → ${w ? nameOf(w) + ' aldı' : 'berabere'}`;
          if (w && cur.wins[w] >= 5) { cur.winner = w; return; }
          cur.starter = opp(cur.starter || 'arda'); Object.assign(cur, deal(cur.starter)); };
        const stand = cur => { cur.done = cur.done || {}; cur.done[ME] = true; const o2 = opp(ME); if (cur.done[o2]) finish(cur); else cur.turn = o2; };
        ctx.el.onclick = e => {
          if (e.target.closest('#bjH')) ctx.act(cur => { if ((cur.done || {})[ME]) return false; cur.hands[ME] = (cur.hands[ME] || []).concat(cur.deck[0]); cur.deck = cur.deck.slice(1); if (pts(cur.hands[ME]) >= 21) stand(cur); });
          if (e.target.closest('#bjS')) ctx.act(cur => { stand(cur); });
        };
      }
    });
  }
  LILY.register('g-yirmibir', { open, _t:{ pts } });
})();


// ---- g-zarpoker.js ----
;// Zar Poker: 5 zar, en fazla 3 atış, istediğin zarı tut. Her tur ikiniz de atar, iyi el kazanır. 3 tur alan oyunu alır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const NAMES = ['Hiçbir şey', 'Çift', 'İki çift', 'Üçlü', 'Küçük kent', 'Büyük kent', 'Full', 'Dörtlü', 'Beşli'];
  const rank = ds => { const c = [0,0,0,0,0,0,0]; ds.forEach(x => c[x]++); const k = c.slice(1).filter(Boolean).sort((a, b) => b - a), s = ds.slice().sort().join('');
    let r = 0; if (k[0] === 5) r = 8; else if (k[0] === 4) r = 7; else if (k[0] === 3 && k[1] === 2) r = 6; else if (s === '23456') r = 5; else if (s === '12345') r = 4; else if (k[0] === 3) r = 3; else if (k[0] === 2 && k[1] === 2) r = 2; else if (k[0] === 2) r = 1;
    const tb = [6,5,4,3,2,1].map(v => c[v]).join(''), byCount = [6,5,4,3,2,1].sort((a, b) => c[b] - c[a] || b - a).join('');
    return { r, key:r * 1e7 + +byCount, n:NAMES[r] }; };
  const roll = n => Array.from({ length:n }, () => 1 + Math.floor(Math.random() * 6));
  const init = first => ({ v:1, turn:first, starter:first, dice:[0,0,0,0,0], hold:'00000', rolls:0, hands:{}, wins:{ arda:0, yagmur:0 }, round:1, log:'' });
  function open(){
    tbGame({ id:'zarpoker', title:'🎲 Zar Poker', init,
      rules:'Sıran gelince 5 zarı at. En fazla 3 kez atabilirsin; tutmak istediğin zarlara dokun, kalanları yeniden at. "Elimi bitir" deyince sıra geçer. İkiniz de atınca daha iyi el turu kazanır (Beşli > Dörtlü > Full > Büyük kent > Küçük kent > Üçlü > İki çift > Çift). 3 turu ilk alan kazanır.',
      status:d => d.winner ? null : { t:`Tur ${d.round} · ${nameOf('arda')} ${(d.wins || {}).arda || 0} – ${(d.wins || {}).yagmur || 0} ${nameOf('yagmur')} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const my = d.turn === ME && !d.winner, held = String(d.hold || '00000'), dice = d.dice || [];
        const hs = d.hands || {}, other = hs[opp(d.turn)];
        ctx.el.innerHTML = `<div class="dice-row">${dice.map((x, i) => `<button class="die ${held[i] === '1' ? 'held' : ''}" data-i="${i}" ${!my || !d.rolls ? 'disabled' : ''}>${x ? DICE_F[x] : '·'}</button>`).join('')}</div>
          <p class="center" style="margin:8px 0">${d.rolls ? `<b>${rank(dice).n}</b> · ${3 - d.rolls} atış hakkı` : (my ? 'Zarları at!' : `${nameOf(d.turn)} atıyor…`)}</p>
          ${other ? `<p class="mut small center">${nameOf(opp(d.turn))}: ${other.d.map(x => DICE_F[x]).join(' ')} — ${rank(other.d).n}</p>` : ''}
          ${d.log ? `<p class="small center" style="margin-top:6px">${esc(d.log)}</p>` : ''}
          ${my ? `<div class="row2" style="margin-top:10px"><button class="btn pink" id="zpR" ${d.rolls >= 3 ? 'disabled' : ''}>🎲 ${d.rolls ? 'Tekrar at' : 'At'}</button><button class="btn sec" id="zpS" ${!d.rolls ? 'disabled' : ''}>Elimi bitir</button></div>` : ''}`;
        ctx.el.onclick = e => {
          const die = e.target.closest('[data-i]');
          if (die && my && d.rolls) { const i = +die.dataset.i; ctx.act(cur => { const h = String(cur.hold || '00000'); cur.hold = h.slice(0, i) + (h[i] === '1' ? '0' : '1') + h.slice(i + 1); }); return; }
          if (e.target.closest('#zpR')) ctx.act(cur => { if ((cur.rolls || 0) >= 3) return false; const h = String(cur.hold || '00000'), r = roll(5); cur.dice = (cur.dice || [0,0,0,0,0]).map((x, k) => h[k] === '1' && cur.rolls ? x : r[k]); cur.rolls = (cur.rolls || 0) + 1; });
          if (e.target.closest('#zpS')) ctx.act(cur => { if (!cur.rolls) return false; cur.hands = cur.hands || {}; cur.hands[ME] = { d:cur.dice };
            const o = opp(ME);
            if (cur.hands[o]) { const a = rank(cur.hands[ME].d), b = rank(cur.hands[o].d); let w = null; if (a.key > b.key) w = ME; else if (b.key > a.key) w = o;
              cur.wins = cur.wins || { arda:0, yagmur:0 }; if (w) cur.wins[w]++; cur.log = `${cur.round}. tur: ${w ? nameOf(w) + ' kazandı (' + (w === ME ? a : b).n + ')' : 'berabere'}`;
              if (w && cur.wins[w] >= 3) { cur.winner = w; return; }
              cur.round++; cur.hands = {}; cur.starter = opp(cur.starter || 'arda'); cur.turn = cur.starter; }
            else cur.turn = o;
            cur.dice = [0,0,0,0,0]; cur.hold = '00000'; cur.rolls = 0; });
        };
      }
    });
  }
  LILY.register('g-zarpoker', { open, _t:{ rank } });
})();

