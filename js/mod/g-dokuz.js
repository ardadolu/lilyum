// Dokuz Taş (Nine Men's Morris): taş koy → oynat → 3 taş kalınca uç. Değirmen (3'lü) kuran rakipten taş alır.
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
