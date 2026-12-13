// Reversi (Othello) 8×8: arasında kalan taşları çevir; hamle yoksa pas; en çok taşı olan kazanır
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
