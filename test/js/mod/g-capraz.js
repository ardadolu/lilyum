// Kişisel Çapraz Bulmaca: kendi kelime–ipucu çiftlerinizden otomatik bulmaca kurulur; ikiniz birlikte doldurursunuz.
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
