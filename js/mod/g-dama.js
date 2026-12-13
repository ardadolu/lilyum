// Dama (klasik çapraz dama, 8×8): yeme zorunlu, çoklu yeme, son sıraya varan dama olur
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
