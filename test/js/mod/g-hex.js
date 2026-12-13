// Hex 9×9: Arda soldan sağa, Yağmur yukarıdan aşağıya kesintisiz yol kurmaya çalışır. Berabere biten oyun yoktur.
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
