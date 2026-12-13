// 5'li Taş (Gomoku) 13×13: yatay, dikey ya da çapraz beşini yan yana dizen kazanır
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
