// Kelime Avı: 10×10 tabloda 8 kelime saklı. İlk harfe sonra son harfe dokun. Bulduğun kelime senin sayılır.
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
